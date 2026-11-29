// node analyze-k5.mjs <base.jsonl> <cure.jsonl>: per rendered town, the owner's and the shared page's lines gained and lost
import { readFileSync } from 'node:fs';
const read = (p) => new Map(readFileSync(p, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).map((x) => [x.seed, x]));
const [A, B] = [read(process.argv[2]), read(process.argv[3])];
let towns = 0, rendered = 0, shaMoved = 0, errors = 0; const gain = []; let lost = 0; const views = {};
for (const [seed, b] of B) {
  const a = A.get(seed); if (!a) continue; towns += 1;
  if (a.error || b.error) { errors += 1; continue; }
  if (a.bornSha !== b.bornSha) shaMoved += 1;
  if (!b.hits) continue; rendered += 1;
  let g = 0; const ex = [];
  for (const side of ['owner', 'share']) for (const k of new Set([...Object.keys(a[side] || {}), ...Object.keys(b[side] || {})])) {
    const SA = new Set(a[side]?.[k] || []); const SB = new Set(b[side]?.[k] || []);
    const came = [...SB].filter((l) => !SA.has(l)); const gone = [...SA].filter((l) => !SB.has(l));
    if (came.length) { g += came.length; views[`${side}:${k}`] = (views[`${side}:${k}`] || 0) + came.length; if (ex.length < 3) ex.push(`${side}:${k}: ${came[0].slice(0, 150)}`); }
    lost += gone.length;
  }
  if (g) gain.push({ seed, name: b.name, gained: g, ex });
}
console.log(JSON.stringify({ towns, rendered, recordsMoved: shaMoved, errors, townsGaining: gain.length, linesGained: gain.reduce((s, x) => s + x.gained, 0), linesLost: lost }));
console.log('BY VIEW', JSON.stringify(Object.entries(views).sort((x, y) => y[1] - x[1]).slice(0, 20)));
for (const x of gain) console.log(x.seed, x.name, x.gained, '|', x.ex.join(' || '));
