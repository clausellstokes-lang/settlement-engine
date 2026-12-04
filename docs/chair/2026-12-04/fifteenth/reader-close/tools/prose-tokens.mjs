// READER CLOSE (1): which planted born texts the composed public prose carries (owner-side composition).
// node --import ./register2.mjs prose-tokens.mjs <treeRoot> <records.json>
import { readFileSync } from 'node:fs';
const [ROOT, RECS] = process.argv.slice(2);
const { records } = JSON.parse(readFileSync(RECS, 'utf8'));
const { composePublicProse } = await import(`${ROOT}/src/components/new/publicProseCompose.js`);
const out = {};
let total = 0;
for (const r of records) {
  const prose = composePublicProse(r.record);
  const s = JSON.stringify(prose ?? null);
  for (const m of s.match(/⟦O\d+⟧/g) || []) {
    total++;
    const plant = (r.plants || []).find((p) => p.tok === m) || (r.plantHomes || []).find((p) => p.tok === m);
    const key = plant ? `${plant.kind || '?'} :: ${String(plant.path || '').replace(/\.\d+(?=\.|$)/g, '[]')} :: homes ${(plant.homes || []).map((h) => h.replace(/\.\d+(?=\.|$)/g, '[]')).join(' | ')}` : `unmapped ${m}`;
    out[key] = (out[key] || 0) + 1;
  }
}
console.log('prose tokens', total);
for (const [k, n] of Object.entries(out)) console.log(n, k);
