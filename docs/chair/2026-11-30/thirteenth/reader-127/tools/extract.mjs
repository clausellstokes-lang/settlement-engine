// READER 127 Q2: every card of the rendered tip pages (60 title towns + 45 gov towns): culture, size, sex, face, stored title,
// the honorific the tip resolves, and where each is printed on the rendered owner page (and the players' page)
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const { cardHonorificOf } = await import('/home/user/tip/src/domain/people/cardDoor.js');
const { resolveSettlementCulture } = await import('/home/user/tip/src/domain/resolveCulture.js');
const renders = [...readFileSync('/home/user/scratch/render/title.jsonl', 'utf8').trim().split('\n'), ...readFileSync('/home/user/scratch/render/gov.jsonl', 'utf8').trim().split('\n')]
  .map((l) => JSON.parse(l)).filter((r) => r.id.startsWith('tip/') || r.id.startsWith('new/'));
const out = [];
for (const r of renders) {
  const key = r.id.replace(/^(tip|new)\//, '');
  const t = JSON.parse(gunzipSync(readFileSync(`/home/user/scratch/births/tip/${key}.json.gz`)).toString('utf8'));
  const culture = resolveSettlementCulture(t); const size = t.tier;
  const own = Object.entries(r.views || {}).flatMap(([tab, ls]) => ls.map((l) => [tab, l]));
  const pl = Object.entries(r.shareViews || {}).flatMap(([tab, ls]) => ls.map((l) => [tab, l]));
  for (const n of t.npcs || []) {
    if (!n?.name || !n?.institution?.title) continue;
    const hon = cardHonorificOf(n, t);
    const ownHon = own.filter(([, l]) => hon && (l.includes(`${hon} ${n.name}`) || l === hon)).map(([tab]) => tab);
    const ownTitle = own.filter(([, l]) => l.includes(`${n.name}, ${n.title}`) || l.includes(`${n.name} (${n.title})`)).map(([tab]) => tab);
    const plHon = pl.filter(([, l]) => hon && l.includes(`${hon} ${n.name}`)).map(([tab]) => tab);
    out.push({ town: key, culture, size, name: n.name, sex: n.gender, face: n.institution.title, house: n.institution.key, title: n.title, role: n.role, hon, ownHon: [...new Set(ownHon)], ownTitle: [...new Set(ownTitle)], plHon: [...new Set(plHon)] });
  }
}
writeFileSync('/home/user/scratch/q2/cards.json', JSON.stringify(out));
const printed = out.filter((c) => c.ownHon.length || c.ownTitle.length);
console.log('cards', out.length, 'printed on the owner page (honorific or stored title):', printed.length, 'towns', new Set(out.map((c) => c.town)).size);
const by = {}; for (const c of printed) { const k = `${c.culture}`; by[k] = (by[k] || 0) + 1; } console.log(JSON.stringify(by));
const sx = {}; for (const c of printed) sx[c.sex] = (sx[c.sex] || 0) + 1; console.log(JSON.stringify(sx));
const sz = {}; for (const c of printed) sz[c.size] = (sz[c.size] || 0) + 1; console.log(JSON.stringify(sz));
