/**
 * The history's lines that declare a condition, asked again at the print (round 2 of 2026-12-25, again-place.md class 2).
 */
import { describe, expect, test } from 'vitest';
import { HISTORY_DESC_SIBLINGS } from '../../../src/data/historyData.js';
import { historyLineToday } from '../../../src/domain/display/historySiblingsShown.js';
import { withHistoryShown } from '../../../src/domain/display/historyShown.js';

/** @param {string} tier @param {string[]} [houses] @param {string} [crisis] */
const town = (tier, houses = [], crisis) => ({ tier, population: { village: 300, town: 2200, city: 14000 }[tier], config: {}, institutions: houses.map((name) => ({ name })), ...(crisis ? { stress: [{ type: crisis }] } : {}) });
const FIRE = 'A fire that began in the lower districts consumed wooden buildings and merchant stalls across whole districts before it could be checked';

describe('a line of the history beside the record of today', () => {
  test('a city made a village says the fire at the size it has, with the birth\'s own words in it', () => {
    expect(historyLineToday(FIRE, town('city'))).toBe(FIRE);
    expect(historyLineToday(FIRE, town('village'))).toBe('A fire that began in the lower districts burned through the houses and their outbuildings before it could be checked');
  });
  test('a place that grows gains nothing in its past: a twin stays', () => {
    for (const set of Object.values(HISTORY_DESC_SIBLINGS)) for (const row of set) {
      if (!('twinOf' in row) || /\{/.test(row.text)) continue;
      expect(historyLineToday(row.text, town('city', ['Craft guilds (30-80)', 'Great cathedral', 'Town hall']))).toBe(row.text);
    }
  });
  test('a maker\'s own sentence is no line of the sets', () => {
    expect(historyLineToday('My fire took whole districts', town('village'))).toBe('My fire took whole districts');
  });
  test('the occupiers of the past are other ones only while an occupier rules', () => {
    const event = { name: 'The Occupation', type: 'political', templateType: 'occupation_legacy', yearsAgo: 107, lastingEffects: [], plotHooks: [],
      description: 'The last occupiers left, and when the new occupation came the people who had helped them still lived beside the people who had fought them' };
    const said = (/** @type {string} */ description, /** @type {string | undefined} */ crisis) => /** @type {any} */ (withHistoryShown(/** @type {any} */ ({ ...town('town', [], crisis), history: { age: 200, historicalEvents: [{ ...event, description }] } }))).history.historicalEvents[0].description;
    expect(said(event.description, undefined)).toMatch(/^Occupiers held the settlement for a time/);
    expect(said(event.description, 'occupied')).toMatch(/^Other occupiers held the settlement for a time/);
    expect(said('The occupiers left, and the people who had helped them still had to live beside the people who had fought them', 'occupied')).toMatch(/^Other occupiers held/);
  });
});
