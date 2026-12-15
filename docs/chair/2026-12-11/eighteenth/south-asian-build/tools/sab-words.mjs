#!/usr/bin/env node
/**
 * sab-words.mjs (SOUTH ASIAN BUILD 1; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-11/eighteenth/south-asian-build/tools/sab-words.mjs <renderDir> <family> [--lines=N]
 *
 * Reads the dossiers sa-render.mjs wrote (<renderDir>/rows/*.json) and counts, by culture, the towns and printed lines
 * (every view, screen and print, repeats across views counted) that hold a word of the family named:
 *   church   church, parish, chapel, cathedral, abbey, abbot, abbess, bishop, tithe, confession, godparent, pulpit,
 *            chaplain, indulgence, sacrament, druid, archdruid, grove-warden
 *   meat     beef, pork
 *   estate   castellan, alderman, reeve, duke, ducal, serf, noble fief, manor
 * Then prints the distinct lines (digits masked) printed in the five cultures that are not European, most towns first.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const FAMILIES = {
  church: /\b(church(es)?|parish(es|ioners?)?|chapels?|cathedrals?|abbe(y|ys)|abbots?|abbess(es)?|bishops?|tithes?|confess(ion|ed)|godparents?|pulpit|chaplains?|indulgences?|sacrament(s|al)?|druid(s|ic)?|archdruid|grove-warden)\b/i,
  meat: /\b(beef|pork)\b/i,
  estate: /\b(castellans?|aldermen|alderman|reeves?|duke|duchess|ducal|serfs?|noble fief|manor)\b/i,
};
const FIVE = ['arabic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe'];
const [dir, family, ...flags] = process.argv.slice(2);
const re = FAMILIES[family];
if (!re) { console.error(`family: one of ${Object.keys(FAMILIES).join(', ')}`); process.exit(2); }
const LINES = Number((flags.find((f) => f.startsWith('--lines=')) || '--lines=60').split('=')[1]);
const rows = readdirSync(join(dir, 'rows')).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(dir, 'rows', f), 'utf8')));
/** @type {Map<string, { towns: number, hit: number, lines: number }>} */
const byCulture = new Map();
/** @type {Map<string, { towns: Set<string>, views: Set<string>, seed: string }>} */
const distinct = new Map();
for (const t of rows) {
  const c = byCulture.get(t.culture) || { towns: 0, hit: 0, lines: 0 }; byCulture.set(t.culture, c); c.towns += 1;
  let hit = 0;
  for (const [view, lines] of Object.entries(t.views || {})) {
    for (const line of Array.isArray(lines) ? lines : []) {
      if (typeof line !== 'string' || !re.test(line)) continue;
      hit += 1;
      if (!FIVE.includes(t.culture)) continue;
      const key = line.replace(/\d+/g, '#').slice(0, 220);
      const d = distinct.get(key) || { towns: new Set(), views: new Set(), seed: t.seed }; distinct.set(key, d);
      d.towns.add(t.seed); d.views.add(view);
    }
  }
  c.lines += hit; if (hit) c.hit += 1;
}
console.log(`## sab-words ${family} over ${rows.length} dossiers (${dir})\n\n| culture | towns | towns printing | printed lines |\n|---|---|---|---|`);
for (const [cu, c] of [...byCulture].sort()) console.log(`| ${cu} | ${c.towns} | ${c.hit} | ${c.lines} |`);
console.log(`\n### distinct lines in the five, most towns first\n\n| towns | line | views | one seed |\n|---|---|---|---|`);
for (const [line, d] of [...distinct].sort((a, b) => b[1].towns.size - a[1].towns.size).slice(0, LINES)) {
  console.log(`| ${d.towns.size} | ${line.replace(/\|/g, '/')} | ${[...d.views].slice(0, 4).join(', ')} | ${d.seed} |`);
}
