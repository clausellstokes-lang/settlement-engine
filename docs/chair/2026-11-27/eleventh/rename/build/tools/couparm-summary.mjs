// node couparm-summary.mjs <run.jsonl...>: the coup arm's counts; the second coup canonicalised (the first coup's seat -> the renamed name)
import { readFileSync } from 'node:fs';
const R = { arms: 0, kept: 0, none: 0, errors: 0, second: { same: 0, differs: 0, none: 0 }, differ: [] };
for (const F of process.argv.slice(2)) for (const l of readFileSync(F, 'utf8').split('\n')) { if (!l) continue; const j = JSON.parse(l); const c = j.coupArm; if (!c) continue;
  if (c.none === 'kept') { R.kept++; continue; } if (c.none) { R.none++; continue; } R.arms++;
  const a = c.second.coupOnly, b = c.second.renamed; if (!a || !b) { R.second.none++; continue; }
  const canon = (x) => (x === c.to ? 'The Grey Lantern' : x);
  if (canon(a[0]) === b[0] && canon(a[1]) === b[1]) R.second.same++; else { R.second.differs++; R.differ.push([j.seed, a, b]); } }
console.log(JSON.stringify(R));
