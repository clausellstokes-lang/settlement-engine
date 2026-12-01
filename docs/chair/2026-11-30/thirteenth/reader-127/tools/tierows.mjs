// every stored tie row (relationships[].npc1Role / npc2Role) naming a woman whose STORED title is a woman's form, where the row
// prints an office or a word in the man's form; tip births (and the same rows at e0b8 and the line)
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const ld = (t, k) => JSON.parse(gunzipSync(readFileSync(`/home/user/scratch/births/${t}/${k}.json.gz`)).toString('utf8'));
const FEM = /\b(priestess|abbess|lady|chief priestess|senior priestess|elder priestess|high priestess)$/;
const res = {}; const ex = {};
for (const c of ['C', 'V']) for (const f of readdirSync(`/home/user/scratch/births/tip/${c}`).filter((x) => x.endsWith('.json.gz'))) {
  const key = `${c}/${f.replace('.json.gz', '')}`; const rec = ld('tip', key);
  const byId = new Map((rec.npcs || []).map((n) => [n.id, n]));
  for (const rel of rec.relationships || []) for (const [idK, roleK] of [['from', 'npc1Role'], ['to', 'npc2Role']]) {
    const p = byId.get(rel[idK]); if (!p || p.gender !== 'female') continue;
    const role = rel[roleK]; if (typeof role !== 'string') continue;
    if (role !== p.title && p.role === role) { // the row prints her ROLE (an office), not her title
      const k = `${p.institution?.title} | title "${p.title}" | row "${role}"`;
      res[k] = (res[k] || 0) + 1; (ex[k] ||= new Set()).add(`${key} ${p.name}`);
    }
  }
}
for (const [k, n] of Object.entries(res).sort((a, b) => b[1] - a[1])) console.log(n, '\t', k, '\t', [...ex[k]].slice(0, 9).join(' | '));
