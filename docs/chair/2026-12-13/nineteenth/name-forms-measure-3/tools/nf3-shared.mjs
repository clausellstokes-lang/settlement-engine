#!/usr/bin/env node
/**
 * nf3-shared.mjs (NAME FORMS MEASURE 3; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-13/nineteenth/name-forms-measure-3/tools/nf3-shared.mjs <cast.jsonl from nf-cast.mjs>
 *
 * For the three cultures of this seat (east_asian, south_asian, mesoamerican), over every birth of the file (the banked
 * 720 and the fresh 360 as nf-cast.mjs wrote them): by tier, the births, the people, the towns where two people drew
 * one whole name (the bracket qualifier and the veiled card's age epithet set aside, as nf-read.mjs sets them aside),
 * and the people so drawn. For east_asian alone: each person's given name and second name read against the list's
 * three language blocks (the blocks are the list's own runs, by index, in `src/data/namingData.js`), and the people
 * whose two names share no block.
 */
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const { NAMING_DATA } = await import(resolve(ROOT, 'src/data/namingData.js'));
const [path] = process.argv.slice(2);
const births = readFileSync(path, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const MINE = ['east_asian', 'south_asian', 'mesoamerican'];
const base = (n) => String(n).replace(/\s*\([^)]*\)\s*$/, '').replace(/\s+the (Eldest|Elder|Younger)( [IVXL]+)?$/, '').trim();

console.log('## whole names shared by two people of one town, by culture and tier (the qualifier set aside)');
console.log('| culture | tier | births | people | towns where two drew one whole name | people so drawn |');
console.log('|---|---|---|---|---|---|');
for (const c of MINE) {
  for (const t of TIERS) {
    const bs = births.filter((b) => b.culture === c && b.tier === t);
    let people = 0; let towns = 0; let drawn = 0;
    for (const b of bs) {
      people += b.people.length;
      const seen = new Map();
      for (const p of b.people) { const k = base(p.n); seen.set(k, (seen.get(k) || 0) + 1); }
      const twice = [...seen.values()].filter((v) => v > 1);
      if (twice.length) { towns++; drawn += twice.reduce((a, v) => a + v, 0); }
    }
    console.log(`| ${c} | ${t} | ${bs.length} | ${people} | ${towns} | ${drawn} |`);
  }
}

// THE EAST ASIAN BLOCKS: the list's own runs, by index (asserted against the list's lengths).
const d = NAMING_DATA.east_asian;
const runs = (arr, cuts) => { const out = { Chinese: new Set(), Japanese: new Set(), Korean: new Set() }; let i = 0; for (const [block, n] of cuts) { for (const x of arr.slice(i, i + n)) out[block].add(x); i += n; } if (i !== arr.length) throw new Error(`runs: ${i} of ${arr.length}`); return out; };
const MALE = runs(d.maleNames, [['Chinese', 44], ['Japanese', 15], ['Korean', 21], ['Chinese', 22], ['Japanese', 8]]);
const FEMALE = runs(d.femaleNames, [['Chinese', 23], ['Japanese', 19], ['Korean', 13], ['Chinese', 19], ['Japanese', 10]]);
const SUR = runs(d.surnames, [['Chinese', 32], ['Japanese', 19], ['Korean', 21], ['Chinese', 12]]);
const blocksOf = (sets, x) => Object.keys(sets).filter((k) => sets[k].has(x));
console.log('\n## east_asian: the given name and the second name against the list\'s three blocks');
console.log('| tier | people | two names of no common block | of them: a Chinese surname with a Japanese or Korean given name |');
console.log('|---|---|---|---|');
let all = 0; let allMixed = 0;
for (const t of TIERS) {
  let people = 0; let mixed = 0; let chSur = 0;
  for (const b of births.filter((x) => x.culture === 'east_asian' && x.tier === t)) {
    for (const p of b.people) {
      const parts = base(p.n).split(/\s+/); if (parts.length !== 2) continue;
      const g = blocksOf(p.g === 'female' ? FEMALE : MALE, parts[0]); const s = blocksOf(SUR, parts[1]);
      people++;
      if (!g.some((x) => s.includes(x))) { mixed++; if (s.includes('Chinese') && !g.includes('Chinese')) chSur++; }
    }
  }
  all += people; allMixed += mixed;
  console.log(`| ${t} | ${people} | ${mixed} (${(100 * mixed / Math.max(1, people)).toFixed(1)}%) | ${chSur} |`);
}
console.log(`| all | ${all} | ${allMixed} (${(100 * allMixed / all).toFixed(1)}%) | |`);
console.log(`\nblock sizes (distinct): men's ${Object.entries(MALE).map(([k, v]) => `${k} ${v.size}`).join(', ')}; women's ${Object.entries(FEMALE).map(([k, v]) => `${k} ${v.size}`).join(', ')}; second names ${Object.entries(SUR).map(([k, v]) => `${k} ${v.size}`).join(', ')}`);
