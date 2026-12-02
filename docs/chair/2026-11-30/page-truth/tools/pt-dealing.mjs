// PAGE-TRUTH 128 (2026-11-30): node pt-dealing.mjs <repo root> <run dir>: the "How they deal" line held word for word by two
// people of one town, on the born record (pt.measure.jsx's `dealing`), share of towns by corpus and by size, and each repeated
// line's SOURCE pool: (A) npcData.js :: dealingLineFor (NPC_DEALING_BY_TRAIT + the disposition's base line), (B) a title's
// own presentations (people/poolMap.js :: titleLinesFor), (C) narrativeGenerator.js's overlay (NPC_PRESENTATION_MODES).
import fs from 'node:fs';
const [ROOT, RUN] = process.argv.slice(2);
const npcData = await import(`${ROOT}/src/data/npcData.js`);
const A = new Set([...Object.values(npcData.NPC_DEALING_BY_TRAIT).flatMap((o) => Object.values(o)), ...Object.values(npcData.NPC_PLOT_HOOKS_DATA || {})].filter((x) => typeof x === 'string'));
const C = new Set(Object.values(npcData.NPC_PRESENTATION_MODES).flat().map((p) => p.behaviour));
const rows = fs.readdirSync(RUN).filter((f) => /^pt\.\d+\.jsonl$/.test(f)).flatMap((f) => fs.readFileSync(`${RUN}/${f}`, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)));
const by = {}; const src = { A: 0, B: 0, C: 0 }; const mixed = {};
for (const r of rows) {
  const k = r.corpus; const ks = `${r.corpus} ${r.size}`;
  for (const key of [k, ks]) { by[key] ||= { n: 0, rep: 0 }; by[key].n++; }
  const count = new Map(); for (const d of r.dealing || []) if (d) count.set(d, (count.get(d) || 0) + 1);
  const reps = [...count].filter(([, c]) => c > 1).map(([d]) => d);
  if (reps.length) { by[k].rep++; by[ks].rep++; for (const d of reps) { const s = A.has(d) ? 'A' : C.has(d) ? 'C' : 'B'; src[s]++; } }
}
console.log(`towns ${rows.length}`);
for (const [k, v] of Object.entries(by).sort()) console.log(`${k}: ${v.rep}/${v.n} = ${(100 * v.rep / v.n).toFixed(1)}%`);
console.log('repeated lines by source', JSON.stringify(src));
