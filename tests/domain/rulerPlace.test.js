/**
 * tests/domain/rulerPlace.test.js: the ruler's place among the open powers and the cut a place carries
 * (POWER LAW 1, unit 1; src/domain/factions/rulerPlace.js).
 */
import { describe, expect, test } from 'vitest';
import {
  RULER_PLACE_CUTS, RULER_PLACE_NEAR_TIE, legitimacyCutForPlace, rulerPlaceOf,
} from '../../src/domain/factions/rulerPlace.js';

const gov = (power) => ({ faction: 'Town Council', category: 'government', isGoverning: true, power });
const town = (...factions) => ({ powerStructure: { factions } });
const power = (faction, category, p, extra = {}) => ({ faction, category, power: p, ...extra });

describe('rulerPlaceOf', () => {
  test('a ruler with the largest share is first, and first costs nothing', () => {
    const s = town(gov(40), power('Merchant Guilds', 'economy', 30), power('Temple of the Dawn', 'religious', 20));
    expect(rulerPlaceOf(s)).toBe(1);
    expect(legitimacyCutForPlace(rulerPlaceOf(s))).toBe(0);
  });

  test('each place lost costs more than the last', () => {
    const s2 = town(gov(20), power('Merchant Guilds', 'economy', 40));
    const s3 = town(gov(20), power('Merchant Guilds', 'economy', 40), power('Temple of the Dawn', 'religious', 30));
    expect(rulerPlaceOf(s2)).toBe(2);
    expect(rulerPlaceOf(s3)).toBe(3);
    for (let place = 2; place <= RULER_PLACE_CUTS.length; place += 1) {
      expect(legitimacyCutForPlace(place)).toBeGreaterThan(legitimacyCutForPlace(place - 1));
    }
    expect(legitimacyCutForPlace(99)).toBe(RULER_PLACE_CUTS[RULER_PLACE_CUTS.length - 1]);
  });

  test('a near tie keeps the place, and one point more loses it', () => {
    expect(rulerPlaceOf(town(gov(30), power('Merchant Guilds', 'economy', 30 + RULER_PLACE_NEAR_TIE)))).toBe(1);
    expect(rulerPlaceOf(town(gov(30), power('Merchant Guilds', 'economy', 30 + RULER_PLACE_NEAR_TIE + 1)))).toBe(2);
  });

  test('a hidden power and a power of the criminal kind never count', () => {
    const s = town(gov(20),
      power('Silent Hand', 'religious', 50, { hidden: true }),
      power("Thieves' Guild", 'criminal', 60));
    expect(rulerPlaceOf(s)).toBe(1);
  });

  test('a town with no governing row has no place to read', () => {
    expect(rulerPlaceOf(town(power('Merchant Guilds', 'economy', 40)))).toBeNull();
    expect(rulerPlaceOf({})).toBeNull();
    expect(legitimacyCutForPlace(null)).toBe(0);
  });

  test('a roster of one power is first', () => {
    expect(rulerPlaceOf(town(gov(100)))).toBe(1);
  });
});
