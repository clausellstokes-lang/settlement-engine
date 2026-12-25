/**
 * round1VoicesRite.test.js: A HOUSE'S NAME ON THE PAGE DECIDES WHAT IS DONE WITH THE DEAD. A place whose own house is a cremation ground buries nobody
 * in any line it prints, a place with a burial ground burns nobody, and every people of the forge is read, at every size. The words are found
 * by this file's own list.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { buildJournalPages } from '../../../src/foundry/journalPages.js';
import { buildViewModel } from '../../../src/pdf/lib/viewModel.js';
import { printRecordOf } from '../../../src/domain/display/printRecord.js';
import { institutionHouseLabelShownIn } from '../../../src/domain/display/institutionDisplayNameShown.js';
import { institutionDescShown } from '../../../src/domain/display/institutionDescShown.js';
import { powerSaysOf } from '../../../src/domain/display/powerSays.js';
import { voicePlanOf } from '../../../src/domain/voices/voicePlan.js';
import { POWER_LINES } from '../../../src/data/powerSays/index.js';
import { INSTITUTION_DESC_VARIANTS } from '../../../src/data/institutionDescVariants.js';
import { institutionalCatalog } from '../../../src/data/institutionalCatalog.js';
import { HOUSE_NAMES_BY_CULTURE } from '../../../src/data/houseNamesByCulture.js';
import { bornAs, bornUnder, loadGenerationLawPayloads, SIZES } from '../../helpers/round1Births.js';
import { changedInTurns } from '../../helpers/round1Changes.js';

/** Of people laid in the ground. What is buried and is no person (a keepsake, a box, a secret), and a killing hidden in the ground, is another matter. */
const GRAVES = /\b(?:bur(?:y|ied|ies|ying|ials?)|graves?|gravedigger|graveyard|coffins?|who lies where)\b/i;
const NO_PERSON = /buried (?:something for a friend|a keepsake|the survey|the body without telling)|pay to bury it|burying their money|what was buried where/i;
/** Who stands against whom is another builder's page (Active conflicts and their hooks). */
const ANOTHERS = /^\W*[A-Z][^:]* against [^:]+:/;
const PEOPLES = [...new Set(['germanic', 'latin', 'celtic', 'arabic', 'norse', 'slavic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe', 'greek', 'west_african', ...Object.values(HOUSE_NAMES_BY_CULTURE).flatMap((row) => Object.keys(row))])].filter((c) => c !== 'plain');
const DEAD_HOUSES = ['Burial ground', 'Graveyard', 'Parish burial grounds', 'Cemetery network', 'Burial grounds and charnel house'];

const strings = (/** @type {any} */ v, /** @type {string[]} */ out = []) => { if (typeof v === 'string') out.push(v); else if (v && typeof v === 'object') Object.values(v).forEach((x) => strings(x, out)); return out; };
/** Every line of a settlement's document, its quotes and what its powers say. @param {any} s */
const linesOf = (s) => {
  const p = printRecordOf(s, { audience: 'owner' });
  return [...strings(buildJournalPages(buildViewModel({ settlement: p, phase: 'canon' }), { variant: 'canon_dossier', faithUnlocked: true, settlement: p })).flatMap((x) => x.split('\n')),
    ...[...voicePlanOf(s, { audience: 'owner' }).quotes.values()].map((q) => q.text), ...[...powerSaysOf(s, POWER_LINES).values()].flat().map((r) => r.text)];
};
const deadHousesOf = (/** @type {any} */ s) => s.institutions.filter((/** @type {any} */ i) => DEAD_HOUSES.includes(i.name)).map((/** @type {any} */ i) => institutionHouseLabelShownIn(i, s));

/** @type {any[]} */ let burning = [];
/** @type {any[]} */ let burying = [];
/** @type {any[]} */ let changed = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const small = SIZES.slice(0, 4);
  burning = [...small.flatMap((size) => Array.from({ length: 9 }, (_, i) => bornAs(size, `rite-${size}-${i}`, { culture: 'south_asian' }))),
    ...['plague_onset', 'famine', 'under_siege', 'wartime', 'mass_migration', 'religious_conversion', 'monster_pressure', 'insurgency'].flatMap((crisis) => ['thorp', 'village', 'town'].map((size) => bornUnder(size, `rite-${crisis}-${size}`, crisis, { culture: 'south_asian' })))];
  burying = ['norse', 'greek', 'celtic', 'germanic'].flatMap((culture) => ['hamlet', 'village', 'town'].map((size) => bornAs(size, `rite-${culture}-${size}`, { culture })));
  changed = changedInTurns(burning.filter((_, i) => i % 2)).map((x) => x.s);
}, 120000);

describe('a place that burns its dead', () => {
  test('there is something to read: sixty of them, each with a house named for burning and none for burial', () => {
    expect(burning.length).toBe(60);
    const named = burning.map(deadHousesOf).filter((names) => names.length);
    expect(named.length).toBeGreaterThan(50);
    expect(named.flat().filter((name) => !/cremation|burning/i.test(name))).toEqual([]);
  });
  test('no line of its document, no quote and nothing a power says puts anybody in a grave', () => {
    expect(changed.filter((s) => deadHousesOf(s).length).length).toBeGreaterThan(20);
    expect([...burning, ...changed].filter((s) => deadHousesOf(s).length).flatMap((s) => linesOf(s).filter((l) => GRAVES.test(l) && !NO_PERSON.test(l) && !ANOTHERS.test(l.replaceAll('*', ''))).map((l) => `${s._seed}: ${l.slice(0, 240)}`))).toEqual([]);
  });
});

describe('every people, every house for the dead, every line written for it', () => {
  test('the description does what the name says, for its maker and for a reader', () => {
    expect(PEOPLES.length).toBeGreaterThan(8);
    const wrong = [];
    let read = 0;
    for (const culture of PEOPLES) for (const [tier, shelves] of Object.entries(institutionalCatalog)) for (const [category, houses] of Object.entries(shelves)) for (const [name, row] of Object.entries(houses)) {
      if (!DEAD_HOUSES.includes(name)) continue;
      const lines = [/** @type {any} */ (row).desc, ...(/** @type {any} */ (INSTITUTION_DESC_VARIANTS)[`${tier}|${category}|${name}`] || [])].map((l) => (typeof l === 'string' ? l : l?.text)).filter(Boolean);
      // a house stays when its place grows or shrinks, and its line is said in the new size's words
      for (const desc of lines) for (const audience of /** @type {const} */ (['owner', 'reader'])) for (const here of SIZES) {
        const s = { id: 'x', name: 'Holm', tier: here, config: { culture }, institutions: [{ name, category, desc }], npcs: [], powerStructure: { factions: [] } };
        const label = institutionHouseLabelShownIn(s.institutions[0], s); const said = institutionDescShown(s.institutions[0], s, { audience });
        read += 1;
        const burns = /cremation|burning/i.test(label); const buries = /burial|grave|cemetery|charnel/i.test(label);
        if (burns && !buries && GRAVES.test(said)) wrong.push(`${culture} ${here} ${label}: ${said}`);
        if (buries && !burns && /\b(?:pyres?|cremat\w+|burn(?:s|ed|ing)?)\b/i.test(said)) wrong.push(`${culture} ${here} ${label}: ${said}`);
      }
    }
    expect(read).toBeGreaterThan(200);
    expect(wrong).toEqual([]);
  });
  test('a water named for its wells and tanks tells of no fountain', () => {
    const wrong = [];
    for (const [tier, shelves] of Object.entries(institutionalCatalog)) for (const [category, houses] of Object.entries(shelves)) for (const [name, row] of Object.entries(houses)) {
      if (name !== 'Multiple water sources') continue;
      for (const l of [/** @type {any} */ (row).desc, .../** @type {any} */ (INSTITUTION_DESC_VARIANTS)[`${tier}|${category}|${name}`] || []]) {
        const s = { id: 'x', name: 'Holm', tier, config: { culture: 'south_asian' }, institutions: [{ name, category, desc: l }], npcs: [], powerStructure: { factions: [] } };
        const said = institutionDescShown(s.institutions[0], s, { audience: 'owner' });
        if (/tanks/i.test(institutionHouseLabelShownIn(s.institutions[0], s)) && /fountain/i.test(said)) wrong.push(said);
      }
    }
    expect(wrong).toEqual([]);
  });
});

describe('a place that buries its dead', () => {
  test('burns nobody: its lines are told of graves as before, and none of a pyre', () => {
    const lines = burying.flatMap(linesOf);
    expect(lines.filter((l) => /\b(?:pyres?|cremat\w+|burning ground)\b/i.test(l))).toEqual([]);
    expect(lines.filter((l) => GRAVES.test(l)).length).toBeGreaterThan(5);
  });
});
