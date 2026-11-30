import { readFileSync } from 'node:fs';
const load = (f) => new Map(readFileSync(f, 'utf8').trim().split('\n').map(JSON.parse).filter((r) => !r.skip).map((r) => [r.seed, r]));
const [base, cure, label] = [load(process.argv[2]), load(process.argv[3]), process.argv[4]];
let towns = 0, errs = 0, dBase = 0, dCure = 0, gone = 0, came = 0, movedTowns = 0, mismatch = [];
const byView = {}; const ex = [];
for (const [seed, b] of base) {
  const c = cure.get(seed); towns++;
  if (!c || b.error || c.error) { errs++; continue; }
  dBase += b.doubled; dCure += c.doubled;
  const doubledLines = new Set(b.hits.filter((h) => h.kind === 'doubled').map((h) => `${h.view}\u0000${h.line}`)).size;
  let g = 0, k = 0;
  for (const v of new Set([...Object.keys(b.lineHashes), ...Object.keys(c.lineHashes)])) {
    const A = new Set(b.lineHashes[v] || []), B = new Set(c.lineHashes[v] || []);
    const gv = [...A].filter((x) => !B.has(x)).length, cv = [...B].filter((x) => !A.has(x)).length;
    g += gv; k += cv; if (gv || cv) { const kk = v.replace(/^(owner|share):/, '$1 '); byView[kk] = (byView[kk] || 0) + gv; }
  }
  gone += g; came += k; if (g || k) movedTowns++;
  if (g !== doubledLines || k !== doubledLines) mismatch.push(`${seed}: doubled ${doubledLines}, gone ${g}, came ${k}`);
  for (const h of b.hits.filter((x) => x.kind === 'doubled').slice(0, 1)) {
    const after = (c.namedText[h.view] || []).find((l) => l.includes(h.person) && !b.namedText[h.view]?.includes(l));
    if (ex.length < 6) ex.push(`${seed} ${h.view}\n   - ${h.line.slice(0, 150)}\n   + ${(after || '?').slice(0, 150)}`);
  }
}
console.log(`== ${label}: towns ${towns} (errors ${errs}); doubled base ${dBase} -> cure ${dCure}; distinct doubled lines gone ${gone}, lines come ${came}, towns moved ${movedTowns}; towns where moved != doubled: ${mismatch.length}`);
for (const m of mismatch.slice(0, 10)) console.log(`   MISMATCH ${m}`);
console.log(`   by view (lines gone): ${JSON.stringify(byView)}`);
for (const e of ex) console.log(`   ${e}`);
