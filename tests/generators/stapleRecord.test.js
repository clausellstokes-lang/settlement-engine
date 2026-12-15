/**
 * THE STAPLE'S RECORD (STAPLE BUILD 1, unit U2): the food writer stores the reader's output at `foodRecord.staple`; an
 * old town, with no staple stored, reads as bread grain, farmed, exactly as today, and nothing stored moves for it.
 */
import { describe, expect, it } from 'vitest';
import { deriveFoodRecord } from '../../src/generators/economy/foodBalance.js';
import { generateFoodSecurity } from '../../src/generators/foodGenerator.js';
import { STAPLE_OF_AN_OLD_TOWN, storedStapleOf } from '../../src/generators/stapleOf.js';

const NUMBERS = { dailyNeed: 100, dailyProduction: 110, deficitPct: 0, surplusPct: 10, stressFamine: false, storageMonths: 1.5, hasGranary: false };

describe('the record carries the staple', () => {
  it('stores the staple handed to it, and an old record has no staple key at all', () => {
    const staple = { need: 'substitute', substitute: 'game', mix: { bread_grain: 1, rice: 0, maize: 0 } };
    expect(deriveFoodRecord({ ...NUMBERS, staple }).staple).toEqual(staple);
    expect(Object.keys(deriveFoodRecord(NUMBERS)), 'an old record keeps its numbers').toContain('gapPct');
    expect(Object.keys(deriveFoodRecord(NUMBERS))).not.toContain('staple'); // anchored: the same record's keys hold gapPct on the line above
  });
  it('reads an old town, with no staple stored, as bread grain, farmed', () => {
    expect(storedStapleOf(undefined)).toEqual(STAPLE_OF_AN_OLD_TOWN);
    expect(storedStapleOf(deriveFoodRecord(NUMBERS))).toEqual(STAPLE_OF_AN_OLD_TOWN);
    const staple = { need: 'farmed', substitute: null, mix: { bread_grain: 0.2, rice: 0.8, maize: 0 } };
    expect(storedStapleOf({ staple })).toBe(staple);
  });
});

describe('the food writer stores the reader\'s output', () => {
  const thorp = (over = {}) => generateFoodSecurity('thorp', [{ name: 'Subsistence farming', category: 'Economy' }], {
    terrainType: 'plains', nearbyResources: ['hunting_grounds'], tradeRouteAccess: 'road', cultureProfileKey: 'germanic', _population: 40, ...over,
  });
  it('a thorp that hunts on land that grows its need lives on game, a substitute', () => {
    const { foodRecord } = thorp();
    expect(foodRecord.foodSources).toEqual(['game']);
    expect(foodRecord.staple).toMatchObject({ need: 'substitute', substitute: 'game', mix: { bread_grain: 1, rice: 0, maize: 0 } });
  });
  it('a thorp with grain land farms its staple', () => {
    expect(thorp({ nearbyResources: ['grain_fields', 'hunting_grounds'] }).foodRecord.staple).toMatchObject({ need: 'farmed', substitute: null });
  });
  it('the mix follows the culture and the wet ground', () => {
    expect(thorp({ terrainType: 'riverside', cultureProfileKey: 'east_asian' }).foodRecord.staple.mix).toEqual({ bread_grain: 0.2, rice: 0.8, maize: 0 });
    // PINNED AGAIN 2026-12-13 (STAPLE BUILD 4, U5's first cut; N-12 point 5 (c), signed by the nineteenth chair, N-16):
    // the maize key reads maize alone on any ground. Old: bread .2, maize .8; new: maize 1.
    expect(thorp({ cultureProfileKey: 'mesoamerican' }).foodRecord.staple.mix).toEqual({ bread_grain: 0, rice: 0, maize: 1 });
  });
  it('the kinds and the expectation ride with it', () => {
    expect(thorp().foodRecord.staple).toMatchObject({ kinds: { starch: true, animal: true, plants: true, bought: [] }, expected: 1, short: 0, lean: false });
  });
});
