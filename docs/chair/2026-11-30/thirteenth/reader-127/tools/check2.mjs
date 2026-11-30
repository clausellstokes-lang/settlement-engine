// READER 127 Q3: per card, the title words each surface prints beside the name (tip-born towns), against the stored title and the honorific
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const { cardHonorificOf } = await import('/home/user/tip2/src/domain/people/cardDoor.js');
const rows = readFileSync('/home/user/scratch/render/surf2.jsonl', 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const plan = new Map(JSON.parse(readFileSync('/home/user/scratch/render/plan-surf2.json', 'utf8')).map((p) => [p.id, p]));
const OLDT = /, the (dean|bishop|hospitaller|reeve|granary reeve|peat-reeve)\b|\(the (dean|bishop|hospitaller|reeve|granary reeve|peat-reeve)\)/i;
const OLDH = /\b(Dean|Bishop|Lord Bishop|Hospitaller|Brother Hospitaller|Sister Hospitaller|Reeve|Peat-Reeve|Granary Reeve|Pastor|Vicar|Reverend|Goodman|Goodwife|Lord Abbot|Lady Abbess|Father Abbot|Mother Abbess) [A-Z]/;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const res = { towns: 0, cardsChecked: 0, oldTitleBesideName: {}, oldHonorific: {}, otherTitleBesideName: {}, plants: [] };
const SURF = ['foundry', 'pdf', 'tonight', 'grounding', 'voices', 'session'];
for (const r of rows) {
  const p = plan.get(r.id); const t = JSON.parse(gunzipSync(readFileSync(p.file)).toString('utf8'));
  if (p.plant) { for (const n of t.npcs || []) if (n?.name === p.plant.name) Object.assign(n, p.plant.set); }
  if (r.id.startsWith('s/')) res.towns++;
  const texts = Object.fromEntries(SURF.map((s) => [s, (r[s] || []).join('\n')]));
  texts.search = Object.values(r.search || {}).flat().join('\n');
  for (const n of t.npcs || []) {
    if (!n?.name || !n?.institution?.title) continue; res.cardsChecked++;
    const hon = cardHonorificOf(n, t); const nm = esc(n.name);
    for (const [s, txt] of Object.entries(texts)) {
      // a title written beside the name: "Name, the X" or "Name (the X)" or "Honorific Name"
      for (const m of txt.matchAll(new RegExp(`${nm}(?:, | \\()(the [a-z' -]+?)(?=[).,;:\\n]| and | who | is | has )`, 'g'))) {
        const w = m[1].trim();
        if (OLDT.test(`, ${w}`)) { const k = `${s}: "${w}"`; (res.oldTitleBesideName[k] ||= []).push(`${r.id} ${n.name} (stored "${n.title}")`); }
        else if (w !== n.title && w !== n.role && !w.startsWith(n.title)) { const k = `${s}: stored "${n.title}" printed "${w}"`; (res.otherTitleBesideName[k] ||= []).push(`${r.id} ${n.name}`); }
      }
      for (const m of txt.matchAll(new RegExp(`\\b([A-Z][A-Za-z'-]+(?: [A-Z][a-z'-]+)?) ${nm}\\b`, 'g'))) {
        if (OLDH.test(`${m[1]} X`)) { const k = `${s}: "${m[1]}"`; (res.oldHonorific[k] ||= []).push(`${r.id} ${n.name}`); }
      }
    }
    if (p.plant && n.name === p.plant.name) {
      const where = Object.fromEntries(Object.entries(texts).map(([s, txt]) => [s, { edit: (txt.match(new RegExp(`${nm}[^\\n]{0,4}the lamp-warden`, 'g')) || []).length, form: (txt.match(new RegExp(`${nm}, the (senior priest|chief priest|keeper of the sick|overseer|granary keeper|peat-master)`, 'g')) || []).length, face: (txt.match(new RegExp(`${nm}, ${esc(p.face)}`, 'g')) || []).length, hon: hon ? (txt.match(new RegExp(`${esc(hon)} ${nm}`, 'g')) || []).length : 0 }]));
      res.plants.push({ id: r.id, name: n.name, face: p.face, hon, where });
    }
  }
}
const short = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, `${v.length}: ${v.slice(0, 3).join(' | ')}`]));
console.log(JSON.stringify({ towns: res.towns, cardsChecked: res.cardsChecked, oldTitleBesideName: short(res.oldTitleBesideName), oldHonorific: short(res.oldHonorific), otherTitleBesideName: short(res.otherTitleBesideName) }, null, 1));
for (const pl of res.plants) console.log('PLANT', pl.id, pl.name, pl.face, 'hon=', pl.hon, JSON.stringify(pl.where));
