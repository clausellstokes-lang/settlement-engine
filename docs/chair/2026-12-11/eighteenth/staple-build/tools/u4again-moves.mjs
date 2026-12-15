#!/usr/bin/env node
/**
 * u4again-moves.mjs (STAPLE BUILD 3, U4 again; a measure, it changes nothing under src or tests).
 *   node docs/chair/2026-12-11/eighteenth/staple-build/tools/u4again-moves.mjs <old.json> <new.json>
 * Reads two dumps of tools/u4-kinds-720.mjs and lists every birth whose stored kinds moved, by cause: the siege (a bought
 * kind lost), the grown starch (the starch gained), or both; old beside new.
 */
// usage: node u4again-moves.mjs old.json new.json : every birth whose stored kinds moved, by cause, old beside new
import { readFileSync } from 'node:fs';
const [a, b] = process.argv.slice(2);
const old = new Map(JSON.parse(readFileSync(a, 'utf8')).map((x) => [x.seed, x]));
const rows = JSON.parse(readFileSync(b, 'utf8'));
const k = (x) => `${['starch', 'animal', 'plants'].filter((q) => x.kinds?.[q]).join('+') || 'none'}; bought ${(x.kinds?.bought || []).join('+') || 'none'}`;
const out = { siege: [], grows: [], both: [] };
for (const y of rows) {
  const x = old.get(y.seed);
  if (JSON.stringify(x.kinds) === JSON.stringify(y.kinds)) continue;
  const lostBought = (x.kinds.bought || []).some((q) => !(y.kinds.bought || []).includes(q));
  const gainedStarch = !x.kinds.starch && y.kinds.starch;
  const cause = lostBought && gainedStarch ? 'both' : lostBought ? 'siege' : 'grows';
  out[cause].push(`| ${y.seed} | ${y.tier} | ${y.terrain} | ${y.route} | ${k(x)} | ${k(y)} | ${x.short} -> ${y.short} | ${x.band} -> ${y.band} |`);
}
for (const [c, r] of Object.entries(out)) {
  console.log(`\n${c}: ${r.length}\n\n| birth | tier | terrain | route | kinds, old | kinds, new | short | band |\n|---|---|---|---|---|---|---|---|`);
  console.log(r.join('\n'));
}
