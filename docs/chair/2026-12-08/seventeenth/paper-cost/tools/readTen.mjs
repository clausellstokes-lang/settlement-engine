#!/usr/bin/env node
// readTen.mjs (PAPER COST 2): reads a sitting of the Create lane's scrollPasses.mjs (one JSON line a measure) by the
// chair's rule of ten runs. For each set against the reference set (default `base`): the runs in order, mean (sd),
// the difference of means and its standard error sqrt(va/n + vb/n), and the verdict: REAL when the mean is above the
// reference's by more than twice that error; then the paired differences (run k of the set minus run k of the
// reference, the runs being turn about): their mean, its standard error sd/sqrt(n), and how many of n are above zero.
//   node readTen.mjs <sitting.jsonl> [--ref base] [--field rasterMsPerFrame]
import { readFileSync } from 'node:fs';
const argv = process.argv.slice(2);
const file = argv[0];
const ref = argv.includes('--ref') ? argv[argv.indexOf('--ref') + 1] : 'base';
const field = argv.includes('--field') ? argv[argv.indexOf('--field') + 1] : 'rasterMsPerFrame';
const by = new Map(); const order = [];
for (const line of readFileSync(file, 'utf8').trim().split('\n')) {
  const j = JSON.parse(line);
  if (j.set === undefined || j[field] === undefined) continue;
  if (!by.has(j.set)) { by.set(j.set, []); order.push(j.set); }
  by.get(j.set)[j.run - 1] = j[field];
}
const mean = (a) => a.reduce((t, x) => t + x, 0) / a.length;
const vr = (a) => { const m = mean(a); return a.reduce((t, x) => t + (x - m) ** 2, 0) / (a.length - 1); };
const f = (x, d = 3) => x.toFixed(d);
const R = by.get(ref);
console.log(`| set | the runs, ${field} | mean (sd) | diff, SE | verdict | paired: mean diff, SE, runs above |`);
console.log('|---|---|---|---|---|---|');
for (const s of order) {
  const a = by.get(s); const n = a.length;
  const row = [s, a.map((x) => f(x)).join(' '), `${f(mean(a))} (${f(Math.sqrt(vr(a)))})`];
  if (s === ref) { row.push('', 'reference', ''); }
  else {
    const d = mean(a) - mean(R); const se = Math.sqrt(vr(a) / n + vr(R) / R.length);
    const pd = a.map((x, i) => x - R[i]); const pse = Math.sqrt(vr(pd) / n);
    row.push(`${d >= 0 ? '+' : ''}${f(d)}, ${f(se)}`, d > 2 * se ? 'REAL' : (d < -2 * se ? 'below (real)' : 'no real difference'),
      `${pd[0] !== undefined ? (mean(pd) >= 0 ? '+' : '') + f(mean(pd)) : ''}, ${f(pse)}, ${pd.filter((x) => x > 0).length}/${n}`);
  }
  console.log(`| ${row.join(' | ')} |`);
}
