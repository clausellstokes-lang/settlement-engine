#!/usr/bin/env node
/**
 * u3-rosters.mjs (STAPLE BUILD 1, unit U3; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/u3-rosters.mjs <old.jsonl> <new.jsonl>
 *
 * Reads two runs of the engine step's field-digest.mjs and compares each birth's roster (catalogue id or name, and
 * source): which rows left and which came, by tier.
 */
import { readFileSync } from 'node:fs';
const read = (f) => new Map(readFileSync(f, 'utf8').trim().split('\n').map((l) => { const x = JSON.parse(l); return [x.seed, x]; }));
const a = read(process.argv[2]); const b = read(process.argv[3]);
const tally = new Map(); let moved = 0;
for (const [seed, x] of a) {
  const y = b.get(seed); if (!y) continue;
  const left = x.roster.filter((r) => !y.roster.includes(r)); const came = y.roster.filter((r) => !x.roster.includes(r));
  if (!left.length && !came.length) continue;
  moved += 1;
  const key = `${x.tier} | left: ${left.join(', ') || '-'} | came: ${came.join(', ') || '-'}`;
  tally.set(key, (tally.get(key) || 0) + 1);
}
console.log(`rosters moved: ${moved}`);
console.log('| tier and change | births |'); console.log('|---|---|');
for (const [k, v] of [...tally].sort()) console.log(`| ${k} | ${v} |`);
