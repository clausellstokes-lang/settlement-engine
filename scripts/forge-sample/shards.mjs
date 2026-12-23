/** forge-sample/shards.mjs: large-run.json cut into shards for the workflow: { from, to, shard, print, changes }, at most 256 of them. */
import { readFileSync } from 'node:fs';

const run = JSON.parse(readFileSync(new URL('./large-run.json', import.meta.url), 'utf8')); const whole = (/** @type {any} */ n) => Number.isInteger(n) && n >= 0 && n <= 1e7;
if (![run.from, run.to, run.shard, run.print, run.changes].every(whole) || run.shard < 1 || run.to < run.from) throw new Error('large-run.json: whole numbers for from, to, shard, print and changes');
const out = []; for (let from = run.from; from <= run.to; from += run.shard) out.push({ from, to: Math.min(run.to, from + run.shard - 1), print: run.print, changes: run.changes });
if (out.length > 256) throw new Error('more than 256 shards');
console.log(`shards=${JSON.stringify(out)}`);
