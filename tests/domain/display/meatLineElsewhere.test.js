/**
 * meatLineElsewhere.test.js - THE BUTCHER'S MEATS BY CULTURE (U2; drafted by SOUTH ASIAN BUILD 1, built by SOUTH ASIAN BUILD
 * 4 on the chair's N-8 point 7 (b), N-12 point 5 (a) and N-24 point 3 (d); the East-Asian-inspired line is the owner's own).
 *
 * REDS WHEN: the butcher's service, as the services leaf prints it, is not the culture's own line in a town of the five
 * cultures outside the six; names beef in any of the five, or pork outside the East-Asian-inspired, or an Old World herd in
 * a Mesoamerican-inspired town; or the line moves in a town of the six, in a blend, in a record that names no culture, or
 * under hunger (its stored twin).
 */
import { describe, expect, test } from 'vitest';
import { servicesShownOf } from '../../../src/domain/display/townOffers.js';
import { INSTITUTION_SERVICES } from '../../../src/data/institutionServices.js';

const STORED = INSTITUTION_SERVICES['Butchers (3-8)']['Fresh meat'].desc;
const HUNGER = 'Whatever meat can be had, slaughtered and dressed on premises or nearby.';
/** @param {Record<string, unknown>} config @param {string} [desc] */
const butcher = (config, desc = STORED) => {
  const shown = /** @type {Record<string, Array<{ desc: string }>>} */ (servicesShownOf({ config, availableServices: { food: [{ name: 'Fresh meat', desc, institution: 'Butchers (3-8)' }] } }, { audience: 'owner' }));
  return shown.food[0].desc;
};

describe('U2: the butcher prints its culture\'s meats', () => {
  test('the stored line names beef and pork (the measure is not vacuous)', () => {
    expect(STORED).toMatch(/\bbeef\b/i);
    expect(STORED).toMatch(/\bpork\b/i);
  });
  test.each([
    ['south_asian', 'Goat, mutton, fowl. Slaughtered and dressed on premises or nearby.'],
    ['arabic', 'Mutton, goat, fowl. Slaughtered and dressed on premises or nearby.'],
    ['east_asian', 'Pork, fowl and fish. Dressed on premises or nearby.'],
    ['mesoamerican', 'Turkey, game and fish. Dressed on premises or nearby.'],
    ['steppe', 'Mutton, horse and goat. Slaughtered and dressed on premises or nearby.'],
  ])('%s', (culture, line) => {
    expect(butcher({ culture })).toBe(line);
    expect(butcher({ culture })).not.toMatch(/\bbeef\b/i);
    if (culture !== 'east_asian') expect(butcher({ culture })).not.toMatch(/\bpork\b/i);
  });
  test('the Mesoamerican-inspired butcher names none of the Old World\'s herds', () => {
    expect(butcher({ culture: 'mesoamerican' })).not.toMatch(/\b(beef|pork|mutton|goat|horse|lamb|veal)\b/i);
  });
  test.each(['germanic', 'latin', 'celtic', 'norse', 'slavic', 'greek', 'mixed'])('%s keeps today\'s line', (culture) => {
    expect(butcher({ culture })).toBe(STORED);
  });
  test('a record with no culture keeps today\'s line; the hunger twin prints as stored', () => {
    expect(butcher({})).toBe(STORED);
    for (const culture of ['south_asian', 'arabic', 'east_asian', 'mesoamerican', 'steppe']) expect(butcher({ culture }, HUNGER)).toBe(HUNGER);
  });
});
