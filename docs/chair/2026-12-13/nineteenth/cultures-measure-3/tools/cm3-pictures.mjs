#!/usr/bin/env node
/**
 * cm3-pictures.mjs (CULTURES MEASURE 5, on CULTURES MEASURE 3's lane; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-13/nineteenth/cultures-measure-3/tools/cm3-pictures.mjs <renderDir> <culture>
 *
 * Question (7): over the render's rows of one culture, which of the families a reader would show the owner each town prints
 * (a house's printed name, or a face's word), and the towns that print the most of them, first.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const [dir, culture] = process.argv.slice(2);
const FAMILIES = {
  'houses of worship': /^(House of worship|Houses of worship)$/, 'cathedral rungs': /^(Great temple|Grand temple)$/,
  'monastery rungs': /^(Monastic house|Multiple monasteries|Major monasteries)$/, 'charnel house': /^Burial grounds and charnel house$/,
  "gladiators' school": /^Gladiatorial school$/, colosseum: /^Colosseum\/arena$/, vintner: /^Vintner$/, castellan: /castellan/i,
  manor: /\bmanor/i, 'Druid Circle': /^Druid Circle$/, 'Elder Grove Council': /^Elder Grove Council$/, 'Bardic college': /^Bardic college$/,
};
const out = [];
for (const f of readdirSync(join(dir, 'rows'))) {
  const r = JSON.parse(readFileSync(join(dir, 'rows', f), 'utf8'));
  if (r.culture !== culture) continue;
  const all = Object.values(r.views).flat();
  const has = Object.entries(FAMILIES).filter(([, re]) => all.some((l) => re.test(l))).map(([k]) => k);
  out.push([r.seed, r.size || r.tier, has.length, has.join(', ')]);
}
out.sort((a, b) => b[2] - a[2] || String(a[0]).localeCompare(String(b[0])));
for (const o of out.slice(0, 10)) console.log(o.join(' | '));
