#!/usr/bin/env node
/**
 * sa-naming.mjs (SOUTH ASIAN MEASURE 1; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/south-asian-measure/tools/sa-naming.mjs <renderDir>
 *
 * Questions (2) and (3): over the rendered South Asian dossiers (sa-render.mjs), the towns and printed lines that carry
 * (a) a town name with the Slavic suffix "-grad" (namingData.js south_asian.settlementSuffixes), (b) the surname "Kaur"
 * (a Sikh woman's name) after a man's given name from the South Asian male list, (c) the title words "Chapri" (a modern
 * slur) and "Kshatriya" (a varna, as the templar's title), and (d) the European-origin houses of the shared catalogue
 * (druidic words, colosseum or gladiators, opera, bardic) as printed.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const { NAMING_DATA } = await import(resolve(ROOT, 'src/data/namingData.js'));
const dir = process.argv[2];
const male = NAMING_DATA.south_asian.maleNames.filter((n) => !NAMING_DATA.south_asian.femaleNames.includes(n));
const W = {
  'town name ending -grad': /\b[A-Z][a-z]+grad\b/, 'Kaur after a man\'s given name': new RegExp(`\\b(${male.join('|')}) Kaur\\b`),
  'Chapri': /\bChapri\b/, 'Kshatriya': /\bKshatriya\b/,
  'druidic words (druid, Grove-Warden)': /\bdruid(ic|s)?\b|grove-warden/i, 'colosseum or gladiator': /colosseum|gladiat/i, 'opera': /\bopera\b/i, 'bard or bardic': /\bbard(ic|s)?\b/i,
};
const towns = readdirSync(join(dir, 'rows')).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(dir, 'rows', f), 'utf8'))).filter((t) => t.culture === 'south_asian');
console.log(`## sa-naming over ${towns.length} South Asian dossiers\n`);
console.log('| what | towns | printed lines |'); console.log('|---|---|---|');
for (const [k, re] of Object.entries(W)) { let tw = 0; let n = 0; for (const t of towns) { const h = Object.values(t.views).flat().filter((l) => re.test(l)).length; if (h) { tw += 1; n += h; } } console.log(`| ${k} | ${tw} | ${n} |`); }
