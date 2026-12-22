/** seatTitles.test.js: THE TITLES BY CULTURE, one case a rule: the order of the words, the pairs, the crown's words, and who is told nothing. */
import { describe, expect, test, vi } from 'vitest';

vi.mock('../../src/data/cultureSeatTitles.js', async (importOriginal) => {
  const { CULTURE_SEAT_TITLES } = await importOriginal();
  return { CULTURE_SEAT_TITLES: { ...CULTURE_SEAT_TITLES, west_african: { 'mages.crown': { large: 'the culture' }, 'military.crown': { large: 'the culture, this box' }, '*.crown': { large: 'the culture, any crown' } }, hausa: { 'mages.crown': { large: 'the people' }, '*.crown': { large: 'the people, any crown' }, '*.office': { town: 'the people, any office' } } } };
});
import { seatTitleOf } from '../../src/data/seatTitles.js';
import { CULTURE_OFFICE_TITLES } from '../../src/data/cultureOfficeTitles.js';
import { peopleKeyOf } from '../../src/generators/people/peopleKeyOf.js';
import { NAME_FORM_ROWS } from '../../src/data/people/nameFormRows.js';
import { rowOfTown } from '../../src/generators/people/nameMaker.js';
import { GOVERNMENT_BOXES, boxFor } from '../../src/data/governmentGrid.js';

const at = (kind, tier, way, more = {}) => seatTitleOf(boxFor({ kind, tier, way }), { tier, ...more });

describe('the title of the seat by culture', () => {
  test('the people\'s word, then the culture\'s, then the older table\'s, then the grid\'s', () => {
    expect(at('arcane', 'city', 'crown', { culture: 'west_african', people: 'hausa' })).toBe('the people');
    expect(at('arcane', 'city', 'crown', { culture: 'west_african', people: 'yoruba' })).toBe('the culture');
    // the people's general word for the way before the culture's own word for the box
    expect(at('military', 'city', 'crown', { culture: 'west_african', people: 'hausa' })).toBe('the people, any crown');
    expect(at('military', 'city', 'crown', { culture: 'west_african', people: 'yoruba' })).toBe('the culture, this box');
    expect(at('merchant', 'city', 'crown', { culture: 'west_african', people: 'yoruba' })).toBe('the culture, any crown');
    expect(at('arcane', 'city', 'office', { culture: 'latin' })).toBe('Archmagister');
    expect(at('arcane', 'city', 'office', { culture: 'west_african' })).toBe(boxFor({ kind: 'arcane', tier: 'city', way: 'office' }).ruler);
    expect(at('arcane', 'city', 'crown')).toBe('Wizard King');
  });
  test('an occupier\'s officer wears no word of the people they hold', () => {
    expect(at('occupation', 'town', 'office', { culture: 'west_african', people: 'hausa' })).toBe('Occupation Governor');
    expect(at('occupation', 'town', 'office', { culture: 'steppe' })).toBe(boxFor({ kind: 'occupation', tier: 'town', way: 'office' }).ruler);
  });
  test('a word that names a sex is the ruler\'s', () => {
    expect([null, 'male', 'female'].map((sex) => at('arcane', 'city', 'crown', { culture: 'steppe', sex }))).toEqual(['Khan', 'Khan', 'Khatun']);
    expect(at('arcane', 'city', 'crown', { sex: 'female' })).toBe('Wizard Queen');
  });
  test('a crown\'s word under a crown alone, and no emperor', () => {
    const words = (cell) => (cell && typeof cell === 'object' ? Object.values(cell) : [cell]);
    for (const [culture, rows] of Object.entries(CULTURE_OFFICE_TITLES)) {
      const others = new Set(Object.entries(rows).filter(([family]) => family !== 'sovereign').flatMap(([, rungs]) => Object.values(rungs).flatMap(words)));
      const crowns = Object.values(rows.sovereign).flatMap(words).filter((w) => !others.has(w));
      for (const box of GOVERNMENT_BOXES) for (const tier of box.tiers) for (const sex of ['male', 'female']) {
        const title = seatTitleOf(box, { tier, culture, sex });
        if (box.way !== 'crown') expect(crowns.includes(title) && title !== box.ruler, `${culture} ${box.key}: ${title}`).toBe(false);
        expect(title).not.toMatch(/^(?:Kaiser|Kaiserin|Imperator|Imperatrix|Tsar|Tsaritsa|Khagan)$/);
      }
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
    for (const culture of ['germanic', 'celtic', 'latin', null, 'no_such']) expect(keys(culture), String(culture)).toEqual([null]);
    for (const seed of seeds) for (const culture of ['slavic', 'west_african']) {
      expect(rowOfTown(NAME_FORM_ROWS[culture], seed).pools).toBe(NAME_FORM_ROWS[culture].blocks[peopleKeyOf(culture, seed)].pools);
    }
  });
});
