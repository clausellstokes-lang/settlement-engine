#!/usr/bin/env node
/**
 * sa-food-words.mjs (SOUTH ASIAN MEASURE 1; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/south-asian-measure/tools/sa-food-words.mjs <renderDir>
 *
 * Question (4)'s input: over the rendered South Asian dossiers, the foodways line each prints (the Economics tab's
 * composed line, src/domain/foodways.js :: foodwaysLineOf) read for which source phrases it uses and whether the
 * profile's own foodways sentence stands beside it; then every printed line on every surface that names a starch
 * food word (bread, loaf, flour, porridge, pottage, rice, flatbread, millet, wheat, lentil/pulses, dal), counted by word
 * and surface. Markdown out.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2];
const towns = readdirSync(join(dir, 'rows')).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(dir, 'rows', f), 'utf8'))).filter((t) => t.culture === 'south_asian');
const FRAME = /(anchor the table|^Its own food is|^What it puts on the table itself|^The table is|^Its own fields give it grain|^Each holding grows|^What each holding grows|^Meals follow the season)/;
const PHRASES = ['bread from the home fields', 'the field grain', 'porridge and bread of the local grain', 'meat and milk from the herds', 'cheese and smoked meat from the grazing herds', "the herds' milk and mutton", 'fish from the local waters', "the day's catch", 'salted fish', 'flour from the mill', "the mill's flour", 'game from the woods', "the hunters' game"];
const SA1 = 'Rice, wheat or millet, pulses';
const SA2 = 'Irrigation, tanks, street kitchens';
const phrase = {}; let withLine = 0; let sa1 = 0; let sa2 = 0; let breadAndRice = 0; const noLine = [];
for (const t of towns) {
  const econ = Object.entries(t.views).filter(([v]) => v.startsWith('Systems/Economics')).flatMap(([, ls]) => ls);
  const line = econ.find((l) => FRAME.test(l) || l.startsWith(SA1) || l.startsWith(SA2));
  if (!line) { noLine.push(`${t.seed}`); continue; }
  withLine += 1;
  for (const p of PHRASES) if (line.toLowerCase().includes(p.toLowerCase())) phrase[p] = (phrase[p] || 0) + 1;
  if (line.includes(SA1)) sa1 += 1; if (line.includes(SA2)) sa2 += 1;
  if (/bread|porridge|flour/i.test(line) && line.includes(SA1)) breadAndRice += 1;
}
console.log(`## sa-food-words over ${towns.length} South Asian dossiers\n`);
console.log(`- foodways line found on the Economics tab: ${withLine}; not found: ${noLine.length} (${noLine.slice(0, 8).join(', ')}${noLine.length > 8 ? ', ...' : ''})`);
console.log(`- the profile's "${SA1}..." beside it: ${sa1}; "${SA2}..." beside it: ${sa2}`);
console.log(`- the line names bread, porridge or flour AND the profile's rice sentence in the same line: ${breadAndRice}\n`);
console.log('| source phrase (foodways.js SOURCE_PHRASES) | towns printing it |'); console.log('|---|---|');
for (const p of PHRASES) console.log(`| ${p} | ${phrase[p] || 0} |`);
const WORDS = { bread: /\bbread\b/i, loaf: /\bloa(f|ves)\b/i, flour: /\bflour\b/i, 'porridge/pottage': /\b(porridge|pottage)\b/i, 'bakers/bakehouse/baking': /\bbak(er|ers|ery|ehouses?|ing|ed)\b/i, rice: /\brice\b/i, 'flatbread/roti/chapati': /\b(flatbreads?|roti|chapatis?)\b/i, millet: /\bmillet\b/i, wheat: /\bwheat\b/i, 'pulses/lentils/dal': /\b(pulses|lentils?|dal|dhal)\b/i, grain: /\bgrains?\b/i };
console.log('\n| starch word | towns printing it anywhere | printed lines | on the Economics tab | elsewhere (top surfaces) |'); console.log('|---|---|---|---|---|');
for (const [w, re] of Object.entries(WORDS)) {
  let tw = 0; let n = 0; let econ = 0; const surf = {};
  for (const t of towns) { let hit = false; for (const [v, ls] of Object.entries(t.views)) for (const l of ls) if (re.test(l)) { hit = true; n += 1; const s = v; if (s.startsWith('Systems/Economics')) econ += 1; else surf[s] = (surf[s] || 0) + 1; } if (hit) tw += 1; }
  console.log(`| ${w} | ${tw} | ${n} | ${econ} | ${Object.entries(surf).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([s, k]) => `${s} ${k}`).join('; ')} |`);
}
