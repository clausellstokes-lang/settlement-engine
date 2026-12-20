/**
 * tests/domain/houseState.test.js: a house's state as a factor on its weight (POWER LAW 1, unit 1;
 * src/domain/institutions/houseState.js).
 */
import { describe, expect, test } from 'vitest';
import { REMNANT_HOUSE_WEIGHT, houseStateFactor } from '../../src/domain/institutions/houseState.js';

describe('houseStateFactor', () => {
  test('a working house and an impaired one count whole', () => {
    expect(houseStateFactor({ name: 'Granary', status: 'active' })).toBe(1);
    expect(houseStateFactor({ name: 'Granary', status: 'impaired' })).toBe(1);
  });

  test('a remnant counts one tenth, whether its close was economic or by abolition', () => {
    expect(REMNANT_HOUSE_WEIGHT).toBe(0.1);
    expect(houseStateFactor({ status: 'remnant', _worldPulseInactive: true, _worldPulseEconomyClosed: true })).toBe(REMNANT_HOUSE_WEIGHT);
    expect(houseStateFactor({ status: 'remnant', _worldPulseInactive: true, _worldPulseMorallyAbolished: true })).toBe(REMNANT_HOUSE_WEIGHT);
  });

  test('a ruined, a destroyed and a removed house count nothing', () => {
    for (const status of ['ruined', 'destroyed', 'removed']) {
      expect(houseStateFactor({ status, _worldPulseInactive: true })).toBe(0);
    }
  });

  test('a house marked inactive under any other status counts nothing', () => {
    expect(houseStateFactor({ status: 'active', _worldPulseInactive: true })).toBe(0);
    expect(houseStateFactor({ status: 'sealed', _worldPulseInactive: true })).toBe(0);
  });

  test('a record with no status is working', () => {
    expect(houseStateFactor({ name: 'Granary' })).toBe(1);
  });
});
