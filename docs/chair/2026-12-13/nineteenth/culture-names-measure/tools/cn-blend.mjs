#!/usr/bin/env node
/**
 * cn-blend.mjs (CULTURE NAMES MEASURE 1; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-13/nineteenth/culture-names-measure/tools/cn-blend.mjs <table.tsv> <scan.json>
 *
 * N-11 point 5 (f): over the blended births of a scan (`cn-scan.mjs` on a plan of culture `mixed`), the births by source
 * pair (`culturalIdentity.sourceKeys`, unordered); and, for every pair of the eleven, the renamed houses whose two
 * sources print one name (both cells changed in the table, one proposed name). Prints markdown.
 */
import { readFileSync } from 'node:fs';

const [tsv, scan] = process.argv.slice(2);
if (!tsv || !scan) throw new Error('usage: cn-blend.mjs <table.tsv> <scan.json>');
const lines = readFileSync(tsv, 'utf8').trim().split('\n');
const head = lines[0].split('\t');
const rows = lines.slice(1).map((l) => Object.fromEntries(l.split('\t').map((v, i) => [head[i], v])));
const cell = new Map(rows.filter((r) => r.kind === 'house').map((r) => [`${r.culture}|${r.stored}`, r]));
const houses = [...new Set(rows.filter((r) => r.kind === 'house').map((r) => r.stored))];
const K = ['germanic', 'latin', 'celtic', 'arabic', 'norse', 'slavic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe', 'greek'];
const changedIn = (k, h) => { const r = cell.get(`${k}|${h}`); return r && (r.cell === 'PROPOSED' || r.cell === 'RULED') ? r : null; };
const agree = (a, b) => houses.filter((h) => { const x = changedIn(a, h); const y = changedIn(b, h); return x && y && x.proposed_label === y.proposed_label; })
  .map((h) => `${h} -> ${changedIn(a, h).proposed_label}`);

const r = JSON.parse(readFileSync(scan, 'utf8'));
const pairs = {};
for (const b of r.mixed || []) { const k = [...(b.sourceKeys || ['?', '?'])].sort().join('+'); pairs[k] = (pairs[k] || 0) + 1; }
const out = [`# cn-blend: ${Object.values(pairs).reduce((x, y) => x + y, 0)} blended births, ${Object.keys(pairs).length} source pairs of 55`, '', '| source pair | births | renamed houses whose two sources print one name |', '|---|---|---|'];
for (const [k, n] of Object.entries(pairs).sort((a, b) => b[1] - a[1])) { const [a, b] = k.split('+'); const ag = agree(a, b); out.push(`| ${k} | ${n} | ${ag.length ? ag.join('; ') : 'none'} |`); }
let withAny = 0; const all = [];
for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) { const ag = agree(K[i], K[j]); if (ag.length) { withAny += 1; all.push(`${K[i]}+${K[j]}: ${ag.length}`); } }
out.push('', `Over all 55 pairs of the eleven: ${withAny} pairs share at least one renamed name (${all.join(', ')}).`);
console.log(out.join('\n'));
