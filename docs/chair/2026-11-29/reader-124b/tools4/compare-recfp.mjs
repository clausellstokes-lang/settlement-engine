// READER 124b 2: node compare-recfp.mjs <RECFP-tip.jsonl> <RECFP-merge.jsonl>: the record fingerprints of one tree against another's,
// birth by birth. R = every power renamed; K = the pulse's coup on R; D = a demoting coup on R. raw = as stored; canon = keys sorted;
// canonNF = keys sorted and every form of a row that does not govern removed.
import { readFileSync } from 'node:fs';
const [A, B] = process.argv.slice(2);
const read = (f) => new Map(readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => { const j = JSON.parse(l); return [j.seed, j]; }));
const a = read(A); const b = read(B);
const T = { births: 0, errors: 0, bornDiffer: 0 }; const D = {}; const ex = []; const orders = {};
for (const [seed, x] of a) { const y = b.get(seed); if (!y) continue; if (x.error || y.error) { T.errors += 1; continue; } T.births += 1;
  if (x.born !== y.born) T.bornDiffer += 1;
  orders[`tip ${x.govKeys}`] = (orders[`tip ${x.govKeys}`] || 0) + 1; orders[`other ${y.govKeys}`] = (orders[`other ${y.govKeys}`] || 0) + 1;
  for (const arm of ['R', 'K', 'D']) { const p = x[arm]; const q = y[arm]; if (!p || !q) { if (!!p !== !!q) { D[`${arm} present on one tree only`] = (D[`${arm} present on one tree only`] || 0) + 1; } continue; }
    D[`${arm} compared`] = (D[`${arm} compared`] || 0) + 1;
    for (const k of ['raw', 'canon', 'canonNF', 'served', 'servedNF', 'dm', 'dmNF']) if (p[k] !== q[k]) { D[`${arm}.${k} differs`] = (D[`${arm}.${k} differs`] || 0) + 1; if (k !== 'raw' && !/NF$/.test(k) && ex.length < 8) ex.push(`${seed} ${arm}.${k}`); if (/NF$/.test(k) && ex.length < 16) ex.push(`!! ${seed} ${arm}.${k}`); } }
}
console.log(JSON.stringify(T)); console.log(JSON.stringify(D, null, 1));
console.log('the governing row\'s kind keys, in stored order (count of births):'); for (const [k, v] of Object.entries(orders).sort((p, q) => q[1] - p[1]).slice(0, 12)) console.log(`  ${String(v).padStart(4)} ${k}`);
console.log(ex.join('\n'));
