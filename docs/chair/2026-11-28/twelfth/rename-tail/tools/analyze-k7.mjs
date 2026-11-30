// node analyze-k7.mjs <line.jsonl> <x.jsonl>
import { readFileSync } from 'node:fs';
const read = (p) => new Map(readFileSync(p, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).map((x) => [x.seed, x]));
const [L, X] = [read(process.argv[2]), read(process.argv[3])];
let towns = 0, withGroup = 0, groupsMovedLine = 0, groupsMovedX = 0, shaMoved = 0, errors = 0, bornPageDiff = 0;
let causeLines = 0, causeTowns = 0, beyondLine = 0, beyondTowns = 0; const ex = []; const exB = []; const byView = {};
const putBack = (lines, map) => lines.map((l) => Object.entries(map).reduce((t, [o, n]) => t.split(n).join(o), l));
for (const [seed, a] of L) {
  const b = X.get(seed); if (!b) continue; towns += 1;
  if (a.error || b.error) { errors += 1; continue; }
  if (a.bornSha !== b.bornSha) shaMoved += 1;
  if (a.groupsMoved.length) groupsMovedLine += 1; if (b.groupsMoved.length) groupsMovedX += 1;
  if (!a.renamedPage) continue; withGroup += 1;
  // born page: the two trees agree (the answer at birth is the same by id and by name)
  for (const k of Object.keys(a.bornPage)) if (JSON.stringify(a.bornPage[k]) !== JSON.stringify(b.bornPage[k] || [])) { bornPageDiff += 1; break; }
  // K7's own lines: the renamed page by name against the renamed page by id
  let c = 0;
  for (const k of new Set([...Object.keys(a.renamedPage), ...Object.keys(b.renamedPage)])) {
    const A = new Set(a.renamedPage[k] || []); const B = new Set(b.renamedPage[k] || []);
    const d = [...A].filter((l) => !B.has(l)); c += d.length; if (d.length) byView[k] = (byView[k] || 0) + d.length;
    if (d.length && ex.length < 6) ex.push(`${seed} ${k}: BY NAME "${d[0].slice(0, 120)}"`);
  }
  if (c) { causeTowns += 1; causeLines += c; }
  // beyond the name on the line: the renamed page, names put back, against the born page
  let bl = 0;
  for (const k of Object.keys(a.bornPage)) {
    const A = new Set(a.bornPage[k] || []); const R = putBack(a.renamedPage[k] || [], a.map);
    const d = R.filter((l) => !A.has(l) && !/Greywater/i.test(l) && !Object.keys(a.map).some((o) => l.toLowerCase().includes(o.toLowerCase()))); bl += d.length; if (d.length && exB.length < 4) exB.push(`${seed} ${k}: "${d[0].slice(0, 120)}"`);
  }
  if (bl) { beyondTowns += 1; beyondLine += bl; }
}
console.log(JSON.stringify({ towns, errors, recordsMovedBetweenTrees: shaMoved, townsWithAGroupAtBirth: withGroup, groupAnswerMovedByRename: { byName: groupsMovedLine, byId: groupsMovedX }, bornPagesDiffer: bornPageDiff, k7: { towns: causeTowns, lines: causeLines }, beyondTheNameOnTheLine: { towns: beyondTowns, lines: beyondLine } }));
console.log('K7 BY VIEW', JSON.stringify(byView));
for (const e of ex) console.log('  ', e);
for (const e of exB) console.log(' beyond', e);
