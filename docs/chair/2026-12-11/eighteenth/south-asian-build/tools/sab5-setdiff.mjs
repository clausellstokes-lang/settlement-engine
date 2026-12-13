// sab5-setdiff.mjs (SOUTH ASIAN BUILD 5; a measure): per view, the printed lines one render holds and the other does not
// (as multisets, so a line that only shifts is not counted), summed over the plan; the distinct lines old beside new.
//   node sab5-setdiff.mjs <aOut> <bOut> [--n=N]
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const [a, b, ...fl] = process.argv.slice(2);
const N = Number((fl.find((f) => f.startsWith('--n=')) || '--n=40').split('=')[1]);
const only = new Map(); let towns = 0, lines = 0;
const bump = (k, f, v) => { const e = only.get(k) || { towns: new Set(), lines: 0, views: new Set() }; only.set(k, e); e.towns.add(f); e.lines++; e.views.add(v); };
for (const f of readdirSync(join(a, 'rows')).filter((x) => x.endsWith('.json')).sort()) {
  const A = JSON.parse(readFileSync(join(a, 'rows', f), 'utf8')), B = JSON.parse(readFileSync(join(b, 'rows', f), 'utf8'));
  let t = 0;
  for (const v of new Set([...Object.keys(A.views || {}), ...Object.keys(B.views || {})])) {
    const cnt = new Map(); for (const l of A.views?.[v] || []) cnt.set(l, (cnt.get(l) || 0) + 1);
    for (const l of B.views?.[v] || []) cnt.set(l, (cnt.get(l) || 0) - 1);
    for (const [l, n] of cnt) if (n !== 0) { t++; lines += Math.abs(n); bump(`${n > 0 ? 'A ONLY' : 'B ONLY'} | ${v.split('/')[0]}/${(v.split('/')[1] || '').slice(0, 24)} | ${l.replace(/\d+/g, '#').slice(0, 200)}`, f, v); }
  }
  if (t) towns++;
}
console.log(`towns differing: ${towns}; lines in one and not the other: ${lines}; distinct: ${only.size}`);
for (const [k, e] of [...only].sort((x, y) => y[1].towns.size - x[1].towns.size).slice(0, N)) console.log(`${e.towns.size}t ${e.lines}l | ${k}`);
