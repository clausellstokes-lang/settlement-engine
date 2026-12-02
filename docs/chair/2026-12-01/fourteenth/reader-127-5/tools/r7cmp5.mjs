// READER 127-5 (3): production master's saves rendered at the LINE and at the TIP (harness3 pages, every tab walked).
// Per town and page: the lines, 127's words masked (mask5.mjs), compared as multisets. usage: node r7cmp5.mjs <line.jsonl> <tip.jsonl> <out>
import { readFileSync, writeFileSync } from 'node:fs';
import { mask127 } from './mask5.mjs';
const [A, B, OUT] = process.argv.slice(2);
const rd = (f) => new Map(readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)).map((j) => [j.id, j]));
const L = rd(A), T = rd(B);
const res = { towns: 0, errors: [], rawDiffTowns: 0, maskedDiffTowns: 0, rawDiffLines: 0, maskedDiffLines: 0, ex: [], rawEx: [] };
const ms = (arr) => { const m = new Map(); for (const x of arr) m.set(x, (m.get(x) || 0) + 1); return m; };
const diff = (a, b) => { const ma = ms(a), mb = ms(b); const out = []; for (const [k, v] of ma) if ((mb.get(k) || 0) !== v) out.push(`- ${k}`); for (const [k, v] of mb) if ((ma.get(k) || 0) !== v) out.push(`+ ${k}`); return out; };
for (const [id, l] of L) {
  const t = T.get(id); res.towns++;
  if (!t || l.error || t.error) { res.errors.push(`${id}: ${l.error || ''} ${t?.error || 'missing'}`); continue; }
  let rawD = 0, mD = 0;
  for (const k of ['views', 'shareViews', 'dmShareViews']) {
    const keys = new Set([...Object.keys(l[k] || {}), ...Object.keys(t[k] || {})]);
    for (const tab of keys) {
      const la = (l[k]?.[tab] || []).map(String), ta = (t[k]?.[tab] || []).map(String);
      const d = diff(la, ta); rawD += d.length; if (d.length && res.rawEx.length < 30) res.rawEx.push(`${id} [${k}/${tab}] ${d.slice(0, 2).join(' || ').slice(0, 300)}`);
      const dm = diff(la.map(mask127), ta.map(mask127)); mD += dm.length; if (dm.length && res.ex.length < 30) res.ex.push(`${id} [${k}/${tab}] ${dm.slice(0, 4).join(' || ').slice(0, 400)}`);
    }
  }
  if (rawD) { res.rawDiffTowns++; res.rawDiffLines += rawD; } if (mD) { res.maskedDiffTowns++; res.maskedDiffLines += mD; }
}
writeFileSync(OUT, JSON.stringify(res, null, 1));
console.log(JSON.stringify({ towns: res.towns, errors: res.errors.length, rawDiffTowns: res.rawDiffTowns, rawDiffLines: res.rawDiffLines, maskedDiffTowns: res.maskedDiffTowns, maskedDiffLines: res.maskedDiffLines }));
