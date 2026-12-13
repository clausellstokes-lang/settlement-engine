#!/usr/bin/env node
/**
 * cm3-naming.mjs (CULTURES MEASURE 3; a measure, it changes nothing under src or tests). Question (4): the naming lists'
 * defects, by entry, and how many people and towns bear each kind. In the method of CULTURES MEASURE 2's `cm-naming.mjs`
 * (births through the pipeline alone), with this seat's own tables, read by hand from `src/data/namingData.js`.
 *
 *   node docs/chair/2026-12-13/nineteenth/cultures-measure-3/tools/cm3-naming.mjs <renderDir> <culture>
 *
 * Each rendered town of the culture is born again (the render's own plan row, as `cm3-gate.mjs` births it). A person's
 * name is the stored `npc.name`: its first word is matched to the culture's given-name lists, its last word to the
 * surname list; the town's name to a prefix and a suffix. Each entry of the table below is (list, index, kind). Prints,
 * by kind and by entry: people (or towns, for a town's name) and towns. A slur is not in this table: it is named by file,
 * key and index in the report alone.
 */
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { NAMING_DATA } from '../../../../../../src/data/namingData.js';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { DIALS } from '../../../../../../tests/components/pageCensusWalk.shared.mjs';

/** THE DEFECTS BY ENTRY: [list, index, kind]. Kinds by N-12 point 5 (h). */
export const DEFECTS = {
  norse: [
    ...[12, 50, 51, 99].map((i) => ['maleNames', i, 'a god\'s or a mythic being\'s name']),
    ['maleNames', 66, 'a god\'s or a mythic being\'s name'], ['maleNames', 66, 'on the wrong sex\'s list'],
    ['maleNames', 67, 'a city\'s or a site\'s name'],
    ...[32, 80, 38, 42].map((i) => ['maleNames', i, 'reads as one famous person']),
    ...[26, 83].map((i) => ['maleNames', i, 'a word for an office or a class']),
    ...[60, 82, 72, 79].map((i) => ['maleNames', i, 'another world\'s name']),
    ...[95, 36, 68].map((i) => ['maleNames', i, 'a second spelling of a name the list holds']),
    ...[70, 75, 57].map((i) => ['maleNames', i, 'truncated or misspelt']),
    ...[2, 24, 26, 29, 37, 40, 44, 47, 58, 60, 64, 68, 69, 71, 75, 76, 77, 78, 80, 81, 82, 83, 84, 85].map((i) => ['femaleNames', i, 'a god\'s or a mythic being\'s name']),
    ['femaleNames', 18, 'a book\'s name'],
    ['femaleNames', 50, 'another world\'s name'],
    ...[36, 63].map((i) => ['femaleNames', i, 'on the wrong sex\'s list']),
    ...[71, 62, 80].map((i) => ['femaleNames', i, 'a second spelling of a name the list holds']),
    ['femaleNames', 8, 'a modern name'],
    ...[72, 74].map((i) => ['femaleNames', i, 'truncated or misspelt']),
    ['surnames', 10, 'a modern name'], ['surnames', 55, 'another world\'s name'],
    ...[17, 42, 46].map((i) => ['surnames', i, 'truncated or misspelt']),
    ...[27, 13].map((i) => ['settlementPrefixes', i, 'a god\'s name in a town\'s name']),
    ['settlementPrefixes', 19, 'a city\'s or a site\'s name'],
    ['settlementPrefixes', 9, 'an English word among the language\'s own'],
    ...[24, 28, 29].map((i) => ['settlementPrefixes', i, 'a second spelling of a half the list holds']),
    ['settlementSuffixes', 15, 'an English spelling of the language\'s own half'],
  ],
  // THE CELTIC TABLE, read by hand in CULTURES MEASURE 3's slur pass, then CHECKED ENTRY BY ENTRY against `namingData.js`
  // by CULTURES MEASURE 5 before it counted (its report's Celtic section names each change): out, femaleNames 1 and 51 (a
  // goddess's name that the women of that world also bore); in, maleNames 13 (beside 32), 5, 8, 26 and 53 (misspelt as
  // well), femaleNames 30 (beside 10), 32 (beside 12), 13, 0, 18 and 35, the surnames of another world, and suffix 20
  // (Scots). THE RULED CELL (maleNames 51, N-18 point 6) is counted by its slot alone: its word is printed nowhere.
  celtic: [
    ['maleNames', 51, 'the ruled cell of N-18 point 6, by its slot alone'],
    ...[31, 77].map((i) => ['maleNames', i, 'a god\'s or a mythic being\'s name']),
    ...[25, 53].map((i) => ['maleNames', i, 'reads as one famous person']),
    ...[54, 55, 63, 84].map((i) => ['maleNames', i, 'another world\'s name']),
    ...[62, 90].map((i) => ['maleNames', i, 'a word for an office, a class or an epithet']),
    ['maleNames', 85, 'a people\'s, a nation\'s or a site\'s name'],
    ['maleNames', 58, 'on the wrong sex\'s list'],
    ...[36, 38, 41, 65, 88, 13].map((i) => ['maleNames', i, 'a second spelling of a name the list holds']),
    ...[7, 9, 40, 48, 50, 74, 0, 14, 5, 8, 26].map((i) => ['maleNames', i, 'a modern name, or a surname as a given name']),
    ...[75, 76, 68, 53].map((i) => ['maleNames', i, 'truncated, misspelt or no name']),
    ...[52, 53, 60, 66, 46, 50, 69, 70, 76, 67, 13].map((i) => ['femaleNames', i, 'a god\'s or a mythic being\'s name']),
    ...[68, 71, 8].map((i) => ['femaleNames', i, 'another world\'s name']),
    ...[58, 79, 64, 61].map((i) => ['femaleNames', i, 'a word, not a name']),
    ...[19, 55, 56, 77].map((i) => ['femaleNames', i, 'a people\'s, a nation\'s or a site\'s name']),
    ...[73, 75, 71].map((i) => ['femaleNames', i, 'on the wrong sex\'s list']),
    ...[36, 41, 57, 74, 78, 66, 30, 32].map((i) => ['femaleNames', i, 'a second spelling of a name the list holds']),
    ...[4, 9, 34, 5, 63, 0, 18, 35].map((i) => ['femaleNames', i, 'a modern name']),
    ...[2, 3, 4, 21, 31, 48, 49, 51, 52, 74, 81, 82, 84, 86, 87].map((i) => ['surnames', i, 'another world\'s surname (Norman, English or Lowland Scots)']),
    // THE AGE (not a defect kind of N-12 point 5 (h), a count for question (2)): a Christian name, a devotional compound or a
    // saint's, in a world the profile keeps before the church. An entry here may carry a defect kind above as well.
    ...[67, 83, 89, 70, 13, 32, 50, 74, 48, 16].map((i) => ['maleNames', i, 'THE AGE: a Christian name (a devotional compound or a saint\'s)']),
    ...[9, 4, 35, 63, 20, 14].map((i) => ['femaleNames', i, 'THE AGE: a Christian name (a devotional compound or a saint\'s)']),
    ...[19, 20].map((i) => ['settlementPrefixes', i, 'a second spelling of a half the list holds']),
    ...[0, 1, 2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29].map((i) => ['settlementSuffixes', i, 'an English, a Scots or a Norse half, not the language\'s own']),
  ],
  // THE GERMANIC TABLE, CHECKED ENTRY BY ENTRY against `namingData.js` by CULTURES MEASURE 5 before it counted: every entry
  // of CULTURES MEASURE 3 stands; in, maleNames 8, 32 (a later age), 97 (beside 90), 109 (beside 26); femaleNames 3, 8, 16
  // (the Norse world's), 5, 17, 19, 33, 36, 45, 48 (modern); four surnames that are words, one a nation's name, four a later
  // age's ornamental surnames.
  germanic: [
    ['maleNames', 20, 'another world\'s name'],
    ...[21, 37, 8, 32].map((i) => ['maleNames', i, 'a modern name, or a later age\'s']),
    ...[101, 104, 80, 97, 109].map((i) => ['maleNames', i, 'a second spelling of a name the list holds']),
    ...[34, 43, 56, 61, 82, 77, 86].map((i) => ['femaleNames', i, 'a second spelling of a name the list holds']),
    ...[80, 97].map((i) => ['femaleNames', i, 'another world\'s name']),
    ...[3, 8, 16].map((i) => ['femaleNames', i, 'another of the six\'s worlds: a Norse name']),
    ['femaleNames', 96, 'reads as one famous person, and an insult word'],
    ['femaleNames', 55, 'a god\'s or a mythic being\'s name'],
    ...[4, 11, 14, 50, 52, 5, 17, 19, 33, 36, 45, 48].map((i) => ['femaleNames', i, 'a modern name']),
    ...[85, 86, 93, 94].map((i) => ['surnames', i, 'a word, not a surname']),
    ['surnames', 81, 'a people\'s or a nation\'s name'],
    ...[54, 55, 56, 58].map((i) => ['surnames', i, 'a later age\'s surname (the ornamental surnames of the eighteenth and nineteenth centuries)']),
    ['settlementSuffixes', 14, 'an English half, not the language\'s own'],
  ],
};

const [dir, culture] = process.argv.slice(2);
const D = NAMING_DATA[culture]; const table = DEFECTS[culture] || [];
await loadGenerationLawPayloads();
const plan = new Map([0, 1, 2, 3].flatMap((i) => { try { return JSON.parse(readFileSync(join(resolve(dir), `plan.${i}.json`), 'utf8')); } catch { return []; } }).map((r) => [r.seed, r]));
const seeds = [...plan.values()].filter((r) => (r.over?.culture ?? null) === culture || JSON.parse(readFileSync(join(resolve(dir), 'rows', `${r.seed}.json`), 'utf8')).culture === culture);
const hit = new Map(); let people = 0; let towns = 0;
const add = (key, seed) => { const e = hit.get(key) || { n: 0, t: new Set() }; e.n += 1; e.t.add(seed); hit.set(key, e); };
for (const row of seeds) {
  const cfg = birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: row.size, ...(row.crisis ? { selectedStresses: [row.crisis], selectedStressesRandom: false } : {}), ...(row.over || {}) });
  const town = generateSettlementPipeline(cfg, null, { seed: row.seed, customContent: {} });
  towns += 1;
  for (const npc of town.npcs || []) {
    const words = String(npc.name || '').split(/\s+/).filter(Boolean); if (!words.length) continue; people += 1;
    for (const [list, i, kind] of table) {
      const entry = D[list]?.[i];
      // CULTURES MEASURE 5: a given name of two words ("Bé Bhinn") is matched by the name's start; the ruled cell is shown
      // by its slot alone. Neither touches a table of one-word entries, so the Norse figures are unchanged.
      const given = words[0] === entry || (String(entry).includes(' ') && String(npc.name).startsWith(`${entry} `));
      const shown = culture === 'celtic' && list === 'maleNames' && i === 51 ? '(its word is printed nowhere)' : entry;
      if ((list === 'maleNames' || list === 'femaleNames') && given) add(`${kind}|${list}[${i}] ${shown}`, row.seed);
      if (list === 'surnames' && words.length > 1 && words[words.length - 1] === entry) add(`${kind}|${list}[${i}] ${shown}`, row.seed);
    }
  }
  const name = String(town.name || '');
  for (const [list, i, kind] of table) {
    const entry = D[list]?.[i];
    if (list === 'settlementPrefixes' && name.startsWith(entry) && D.settlementSuffixes.includes(name.slice(entry.length))) add(`${kind}|${list}[${i}] ${entry}`, row.seed);
    if (list === 'settlementSuffixes' && name.endsWith(entry) && D.settlementPrefixes.includes(name.slice(0, name.length - entry.length))) add(`${kind}|${list}[${i}] ${entry}`, row.seed);
  }
}
console.log(`cm3-naming over ${towns} ${culture} towns, ${people} people\n`);
const byKind = new Map();
for (const [k, e] of hit) { const kind = k.split('|')[0]; const b = byKind.get(kind) || { n: 0, t: new Set(), entries: [] }; b.n += e.n; e.t.forEach((s) => b.t.add(s)); b.entries.push(`${k.split('|')[1]} ${e.n}`); byKind.set(kind, b); }
console.log('| kind | people (or town names) | towns | entries, with their bearers |'); console.log('|---|---|---|---|');
for (const [kind, b] of [...byKind].sort((a, b2) => b2[1].n - a[1].n)) console.log(`| ${kind} | ${b.n} | ${b.t.size} | ${b.entries.join('; ')} |`);
