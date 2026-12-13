#!/usr/bin/env node
/**
 * cm-food-words.mjs (CULTURES MEASURE 2; a measure, it changes nothing under src or tests). ASIAN MEASURE 1's
 * am-food-words.mjs with the Mesoamerican-inspired profile's own foodways sentences added, and the words of a maize
 * world (maize, tortillas, tamales, atole, beans, squash, chile, cacao, pulque, turkey, the grinding stone) beside the
 * starch, drink and herd words it already counts.
 *
 *   node docs/chair/2026-12-13/nineteenth/cultures-measure-2/tools/cm-food-words.mjs <renderDir> --culture=<key> [--prefix=r2]
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const [dir, ...flags] = process.argv.slice(2);
const flag = (n, d) => { const f = flags.find((x) => x.startsWith(`--${n}=`)); return f ? f.split('=')[1] : d; };
const CULTURE = flag('culture', 'mesoamerican'); const PREFIX = flag('prefix', null);
const towns = readdirSync(join(dir, 'rows')).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(dir, 'rows', f), 'utf8'))).filter((t) => t.culture === CULTURE && (!PREFIX || t.seed.startsWith(PREFIX)));
const FRAME = /(anchor the table|^Its own food is|^What it puts on the table itself|^The table is|^Its own fields give it grain|^Each holding grows|^What each holding grows|^Meals follow the season)/;
const PHRASES = ['bread from the home fields', 'the field grain', 'porridge and bread of the local grain', 'meat and milk from the herds', 'cheese and smoked meat from the grazing herds', "the herds' milk and mutton", 'fish from the local waters', "the day's catch", 'salted fish', 'flour from the mill', "the mill's flour", 'game from the woods', "the hunters' game"];
const OWN = {
  mesoamerican: ['Maize, beans, squash, chile', 'Maize and other grain, grown intensively'],
  east_asian: ['Rice or millet, wheat foods', 'Fermentation, careful use of water'],
  steppe: ['Meat, dairy, fermented drinks', 'Herd cycles and winter fodder'],
  arabic: ['Flatbreads, grains, pulses, dates', 'Water access and preservation skill'],
  south_asian: ['Rice, wheat or millet, pulses', 'Irrigation, tanks, street kitchens'],
}[CULTURE] || [];
/** The Mesoamerican-inspired list's given names that are food words in English ("Maize Ox", "Yellow Corn Tun"): a person, not the food. */
const NAMES = CULTURE === 'mesoamerican' ? /(Yellow Corn|Maize|Jade|Flint|Reed|Snake|Rain|Owl|Flower|Water Lily)(?= [A-Z])/g : null;
const unnamed = (l) => (NAMES ? l.replace(NAMES, '<name>') : l);
const phrase = {}; let withLine = 0; const own = OWN.map(() => 0); let breadAndOwn = 0; const noLine = [];
for (const t of towns) {
  const econ = Object.entries(t.views).filter(([v]) => v.startsWith('Systems/Economics')).flatMap(([, ls]) => ls);
  const line = econ.find((l) => FRAME.test(l) || OWN.some((o) => l.startsWith(o)));
  if (!line) { noLine.push(t.seed); continue; }
  withLine += 1;
  for (const p of PHRASES) if (line.toLowerCase().includes(p.toLowerCase())) phrase[p] = (phrase[p] || 0) + 1;
  OWN.forEach((o, i) => { if (line.includes(o)) own[i] += 1; });
  if (/bread|porridge|flour/i.test(line) && OWN[0] && line.includes(OWN[0])) breadAndOwn += 1;
}
console.log(`## cm-food-words over ${towns.length} ${CULTURE} dossiers${PREFIX ? ` (seeds ${PREFIX}*)` : ''}\n`);
console.log(`- the food line found on the Economics tab: ${withLine}; not found: ${noLine.length}`);
OWN.forEach((o, i) => console.log(`- the profile's "${o}..." in that line: ${own[i]}`));
console.log(`- the line names bread, porridge or flour AND the profile's first foodways sentence: ${breadAndOwn}\n`);
console.log('| source phrase (foodways.js) | towns printing it |'); console.log('|---|---|');
for (const p of PHRASES) console.log(`| ${p} | ${phrase[p] || 0} |`);
const WORDS = {
  bread: /\bbread\b/i, loaf: /\bloa(f|ves)\b/i, flour: /\bflour\b/i, 'porridge/pottage': /\b(porridge|pottage)\b/i, 'bakers/bakehouse/baking': /\bbak(er|ers|ery|ehouses?|ing|ed)\b/i,
  mill: /\b(?<!(?:[Ll]umber|[Ss]aw|[Pp]aper|[Ff]ulling|[Oo]re|[Ss]tamp|[Pp]owder) )(mills?|millers?|milling)\b/i, 'ale/beer/brewery': /\b(ale|ales|alehouses?|beer|brew\w*)\b/i,
  rice: /\brice\b/i, 'flatbread': /\bflatbreads?\b/i, millet: /\bmillet\b/i, wheat: /\bwheat\b/i, barley: /\bbarley\b/i, rye: /\brye\b/i, oats: /\boats?\b/i,
  'maize/corn': /\b(maize|corn)\b/i, 'tortilla/tamale/atole/maize cake': /\b(tortillas?|tamales?|atole|maize cakes?|maize gruel)\b/i, 'beans/pulses': /\b(beans?|pulses|lentils?)\b/i, squash: /\bsquash(es)?\b/i, chile: /\bchil(e|i|li|es)\b/i,
  'cacao/chocolate': /\b(cacao|chocolate|cocoa)\b/i, 'pulque/agave': /\b(pulque|agave)\b/i, turkey: /\bturkeys?\b/i, 'grinding stone/metate/quern': /\b(metates?|grinding stones?|querns?|hand-?mills?)\b/i,
  dates: /\bdates\b(?! back)/i, tea: /\btea\b/i,
  'dairy (milk, cheese, butter, curds, yogurt)': /\b(milk|cheeses?|butter|curds?|yogh?urt)\b/i, "fermented mare's milk / kumis": /\b(kumis|koumiss|mare'?s milk|fermented (milk|drinks?))\b/i,
  'mutton/lamb/goat/sheep': /\b(mutton|lamb|goats?|sheep)\b/i, 'horse meat': /\bhorse ?(meat|flesh)\b/i, 'pork/pig': /\b(pork|pigs?(?! iron)|swine|hogs?|bacon|ham)\b/i, 'beef/cattle': /\b(beef|cattle|cows?|oxen)\b/i,
  'wine/vintner': /\b(wines?|vintners?|vineyards?)\b/i, grain: /\bgrains?\b/i, fish: /\bfish\b/i, game: /\bgame\b/i,
};
console.log('\n| food word | towns printing it anywhere | printed lines | on the Economics tab | elsewhere (top surfaces) |'); console.log('|---|---|---|---|---|');
for (const [w, re] of Object.entries(WORDS)) {
  let tw = 0; let n = 0; let econ = 0; const surf = {};
  for (const t of towns) { let hit = false; for (const [v, ls] of Object.entries(t.views)) for (const l of ls.map(unnamed)) if (re.test(l)) { hit = true; n += 1; if (v.startsWith('Systems/Economics')) econ += 1; else surf[v] = (surf[v] || 0) + 1; } if (hit) tw += 1; }
  console.log(`| ${w} | ${tw} | ${n} | ${econ} | ${Object.entries(surf).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([s, k]) => `${s} ${k}`).join('; ')} |`);
}
