/** seatTitles.test.js: THE TITLES BY CULTURE, one case a rule: the order of the words, the pairs, the crown's words, and who is told nothing. */
import { describe, expect, test, vi } from 'vitest';

vi.mock('../../src/data/cultureSeatTitles.js', async (importOriginal) => {
  const { CULTURE_SEAT_TITLES } = await importOriginal();
  return { WHOLE: CULTURE_SEAT_TITLES, CULTURE_SEAT_TITLES: { mongol: CULTURE_SEAT_TITLES.mongol, west_african: { 'mages.crown': { large: 'the culture' }, 'military.crown': { large: 'the culture, this box' }, '*.crown': { large: 'the culture, any crown' } }, hausa: { 'mages.crown': { large: 'the people' }, '*.crown': { large: 'the people, any crown' }, '*.office': { town: 'the people, any office' } } } };
});
import { seatTitleOf } from '../../src/data/seatTitles.js';
import { CULTURE_OFFICE_TITLES } from '../../src/data/cultureOfficeTitles.js';
import { WHOLE } from '../../src/data/cultureSeatTitles.js';
import { peopleKeyOf } from '../../src/generators/people/peopleKeyOf.js';
import { NAME_FORM_ROWS } from '../../src/data/people/nameFormRows.js';
import { rowOfTown } from '../../src/generators/people/nameMaker.js';
import { GOVERNMENT_BOXES, boxFor } from '../../src/data/governmentGrid.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const MONGOL = ((c) => (typeof c === 'string' ? [c, c, c] : [c.male, c.male, c.female]))(WHOLE.mongol['mages.crown'].large);
const at = (kind, tier, way, more = {}) => seatTitleOf(boxFor({ kind, tier, way }), { tier, ...more });

describe('the title of the seat by culture', () => {
  test('the people\'s word, then the culture\'s, then the older table\'s, then the grid\'s', () => {
    expect(at('arcane', 'city', 'crown', { culture: 'west_african', people: 'hausa' })).toBe('the people');
    expect(at('arcane', 'city', 'crown', { culture: 'west_african', people: 'yoruba' })).toBe('the culture');
    // the culture's own word for the box before the people's general word for the way
    expect(at('military', 'city', 'crown', { culture: 'west_african', people: 'hausa' })).toBe('the culture, this box');
    expect(at('merchant', 'city', 'crown', { culture: 'west_african', people: 'hausa' })).toBe('the people, any crown');
    expect(at('military', 'city', 'crown', { culture: 'west_african', people: 'yoruba' })).toBe('the culture, this box');
    expect(at('merchant', 'city', 'crown', { culture: 'west_african', people: 'yoruba' })).toBe('the culture, any crown');
    expect(at('arcane', 'city', 'office', { culture: 'latin' })).toBe('Archmagister');
    expect(at('arcane', 'city', 'office', { culture: 'west_african' })).toBe(boxFor({ kind: 'arcane', tier: 'city', way: 'office' }).ruler);
    expect(at('arcane', 'city', 'crown')).toBe('Wizard King');
  });
  test('an occupier\'s officer reads their own row alone, no general word and none of the older table', () => {
    expect(at('occupation', 'town', 'office', { culture: 'steppe', people: 'mongol' })).toBe(WHOLE.mongol['occupiers.office'].town);
    expect(at('occupation', 'town', 'office', { culture: 'west_african', people: 'hausa' })).toBe('Occupation Governor');
    expect(at('occupation', 'town', 'office', { culture: 'steppe' })).toBe(boxFor({ kind: 'occupation', tier: 'town', way: 'office' }).ruler);
  });
  test('a word that names a sex is the ruler\'s', () => {
    expect([null, 'male', 'female'].map((sex) => at('arcane', 'city', 'crown', { culture: 'steppe', people: 'mongol', sex }))).toEqual(MONGOL);
    expect(at('arcane', 'city', 'crown', { sex: 'female' })).toBe('Wizard Queen');
  });
  test('of the older table\'s words, a crown\'s under a crown alone, and no emperor', () => {
    const words = (cell) => (cell && typeof cell === 'object' ? Object.values(cell) : [cell]);
    for (const [culture, rows] of Object.entries(CULTURE_OFFICE_TITLES)) {
      const others = new Set(Object.entries(rows).filter(([family]) => family !== 'sovereign').flatMap(([, rungs]) => Object.values(rungs).flatMap(words)));
      const crowns = Object.values(rows.sovereign).flatMap(words).filter((w) => !others.has(w));
      for (const box of GOVERNMENT_BOXES) for (const tier of box.tiers) for (const sex of ['male', 'female']) {
        const title = seatTitleOf(box, { tier, culture, sex });
        if (box.way !== 'crown') expect(crowns.includes(title) && title !== box.ruler, `${culture} ${box.key}: ${title}`).toBe(false);
        expect(title, `${culture} ${box.key}`).toBeTruthy();
        expect(title).not.toMatch(/^(?:Kaiser|Kaiserin|Imperator|Imperatrix|Tsar|Tsaritsa|Khagan)$/); // anchored: the same title is found to be a word on the line above
      }
    }
  });
  test('the whole table: every key a box of the grid or a way; a crown\'s word under no other way', () => {
    const boxes = new Set(GOVERNMENT_BOXES.map((b) => `${b.power}.${b.way}`));
    const ways = new Set(GOVERNMENT_BOXES.map((b) => `*.${b.way}`));
    const words = (cells) => Object.values(cells).flatMap((c) => (typeof c === 'string' ? [c] : Object.values(c)));
    expect(Object.keys(WHOLE)).toHaveLength(21);
    for (const [people, rows] of Object.entries(WHOLE)) {
      for (const [key, cells] of Object.entries(rows)) {
        expect(boxes.has(key) || ways.has(key), `${people} ${key}`).toBe(true);
        expect(Object.keys(cells).every((s) => ['small', 'town', 'large'].includes(s)), `${people} ${key}`).toBe(true);
      }
      const of = (crown) => Object.entries(rows).filter(([key]) => key.endsWith('.crown') === crown).flatMap(([, cells]) => words(cells));
      const others = new Set(of(false));
      expect(of(true).filter((w) => others.has(w)), people).toEqual([]);
    }
  });
  test('Organized Crime reads the folk\'s word, so its title tells nobody whose seat it is', () => {
    for (const culture of Object.keys(CULTURE_OFFICE_TITLES)) for (const box of GOVERNMENT_BOXES.filter((b) => b.power === 'crime')) for (const tier of box.tiers) {
      const folk = GOVERNMENT_BOXES.find((b) => b.power === 'folk' && b.way === box.way && b.name === box.name && b.tiers.includes(tier));
      if (folk) expect(seatTitleOf(box, { tier, culture }), `${culture} ${box.key}`).toBe(seatTitleOf(folk, { tier, culture }));
    }
  });
});

describe('the people a town is', () => {
  test('the key of the block its names are made from, one of each culture\'s own, and the same at every asking', () => {
    const seeds = Array.from({ length: 200 }, (_, i) => `people-${i}`);
    const keys = (culture) => [...new Set(seeds.map((seed) => peopleKeyOf(culture, seed)))].sort();
    expect(['slavic', 'mesoamerican', 'west_african', 'east_african'].map(keys)).toEqual([['east', 'south'], ['day', 'maya', 'nahua'], ['hausa', 'yoruba'], ['highland']]);
    for (const culture of ['germanic', 'greek', 'latin', null, 'no_such']) expect(keys(culture), String(culture)).toEqual([null]);
    expectNoSeedFailures(collectSeedFailures(seeds.flatMap((seed) => ['slavic', 'west_african'].map((culture) => ({ seed, culture }))), ({ seed, culture }) => {
      expect(rowOfTown(NAME_FORM_ROWS[culture], seed).pools).toBe(NAME_FORM_ROWS[culture].blocks[peopleKeyOf(culture, seed)].pools);
    }), 'the row of a town holds its people\'s pools');
  });
  test('over the twelve cultures every people of the table is reached by some town, but those whose names no town is made from yet', () => {
    const CULTURE_OF = { gaelic: 'celtic', brittonic: 'celtic', east: 'slavic', south: 'slavic', mongol: 'steppe', turkic: 'steppe', chinese: 'east_asian', japanese: 'east_asian', korean: 'east_asian',
      hausa: 'west_african', yoruba: 'west_african', nahua: 'mesoamerican', maya: 'mesoamerican', day: 'mesoamerican', highland: 'east_african' };
    // these wait for a town that is made from their names; the list may only get shorter
    const WAITING = ['brittonic', 'chinese', 'gaelic', 'japanese', 'korean', 'mongol', 'turkic'];
    const cultures = Object.keys(CULTURE_OFFICE_TITLES).filter((c) => c !== 'mixed');
    const reached = new Set();
    for (const culture of cultures) for (let i = 0; i < 60; i += 1) {
      const people = peopleKeyOf(culture, `reach-${i}`);
      const key = people && WHOLE[people] ? people : culture;
      if (!WHOLE[key]) continue;
      expect(CULTURE_OF[key] ?? key, `${culture} answers a people of its own`).toBe(culture);
      reached.add(key);
    }
    expect(new Set([...cultures, ...Object.values(CULTURE_OF)]).size, 'every culture of the table is walked').toBe(cultures.length);
    const missing = Object.keys(WHOLE).filter((people) => !reached.has(people)).sort();
    expect(missing.filter((people) => !WAITING.includes(people))).toEqual([]);
    // one that waits has no block in its culture's row: the day it has one, it must be reached
    for (const people of missing) {
      const rows = Object.keys(NAME_FORM_ROWS[CULTURE_OF[people]]?.blocks ?? {});
      expect(rows.length, people).toBeGreaterThan(0);
      expect(rows, people).not.toContain(people); // anchored: the same rows are found to hold other peoples on the line above
    }
  });
});
