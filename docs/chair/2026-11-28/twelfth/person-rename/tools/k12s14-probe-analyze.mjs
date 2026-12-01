// PERSON-RENAME 3, K12-S14: sums of tools/k12s14-probe.test.js.txt per tree, and each reference leaf set beside the line's.
// usage: node k12s14-probe-analyze.mjs <line.jsonl> <tree.jsonl> [<tree.jsonl> ...]
import { readFileSync } from 'node:fs';
const read = (f) => readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
const [lineF, ...trees] = process.argv.slice(2);
const line = new Map(read(lineF).map((r) => [`${r.plan} ${r.seed} ${r.name}`, r]));
const sums = (rows) => { const o = {}; for (const r of rows) for (const [a, x] of Object.entries(r.acts)) { const s = (o[a] ||= { people: 0, refs: 0, followed: 0, leftHeldByAnother: 0, wrong: 0, sharedNotAsRecord: 0, otherNamesMoved: 0 }); s.people += 1; s.refs += x.refs.length; for (const v of x.refs) { if (v === x.card) s.followed += 1; else if (x.heldByAnother) s.leftHeldByAnother += 1; else s.wrong += 1; } s.sharedNotAsRecord += x.shared; s.otherNamesMoved += x.others; } return o; };
console.log(JSON.stringify({ tree: lineF, sums: sums([...line.values()]) }));
for (const f of trees) {
  const rows = read(f);
  // a reference leaf WORSE than the line's: the tree's does not name the person as the card does while the line's does
  const worse = [];
  for (const r of rows) { const l = line.get(`${r.plan} ${r.seed} ${r.name}`); for (const [a, x] of Object.entries(r.acts)) x.refs.forEach((v, k) => { const lv = l?.acts?.[a]?.refs?.[k]; if (v !== x.card && lv === l.acts[a].card) worse.push(`${r.plan} ${r.seed} ${a} ${r.name}: ${r.refs[k]} tree "${v}", line "${lv}" (the card "${x.card}")`); }); }
  console.log(JSON.stringify({ tree: f, sums: sums(rows), refLeavesWorseThanTheLine: worse.length, worse: worse.slice(0, 12) }));
}
