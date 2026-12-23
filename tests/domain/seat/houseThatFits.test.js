/**
 * tests/domain/seat/houseThatFits.test.js: a government house gives way only where its own words deny the government (TWO 8).
 */
import { describe, expect, test } from 'vitest';
import { houseFits, houseThatGivesWay } from '../../../src/domain/seat/houseThatFits.js';
import { GOVERNMENT_BOXES, GOVERNMENT_HOUSES, KIND_OF_POWER } from '../../../src/data/governmentGrid.js';

const gov = (kind, way, name) => ({ kind, way, name });

describe('the house that fits', () => {
  test('every house fits the governments that name it, and the plain houses fit them all', () => {
    for (const b of GOVERNMENT_BOXES) {
      const g = gov(KIND_OF_POWER[b.power], b.way, b.name);
      for (const h of b.houses ?? []) expect([b.name, h, houseFits(h, g)]).toEqual([b.name, h, true]);
      for (const h of ['Town council', 'City administration', 'Mayor and council', 'Village reeve', 'Village elder', 'Tavern']) expect(houseFits(h, g)).toBe(true);
    }
  });

  test('a house whose words deny the government gives way to the one that speaks for it, else to the plain house of the size', () => {
    expect(houseThatGivesWay([{ name: 'Merchant oligarchy' }], gov('arcane', 'crown', 'Wizard Queen'), 'city')).toEqual({ leaves: 'Merchant oligarchy', comes: 'Royal seat' });
    expect(houseThatGivesWay([{ name: 'Guild governance' }], gov('military', 'office', 'Garrison Command'), 'town')).toEqual({ leaves: 'Guild governance', comes: 'Town council' });
    expect(houseThatGivesWay([{ name: 'Royal seat' }], gov('government', 'council', 'Senate'), 'metropolis')).toEqual({ leaves: 'Royal seat', comes: 'City administration' });
    expect(houseThatGivesWay([{ name: 'Village headman' }], gov('government', 'office', 'Elected Overseer'), 'village')).toEqual({ leaves: 'Village headman', comes: 'Village reeve' });
    expect(houseThatGivesWay([{ name: 'City-state government' }], gov('merchant', 'steward', 'Company Stewardship'), 'city')).toEqual({ leaves: 'City-state government', comes: 'City administration' });
  });

  test('in a thorp and a hamlet it leaves; one that stands already does not come twice', () => {
    expect(houseThatGivesWay([{ name: "Lord's reeve" }], gov('government', 'council', 'Elder Council'), 'thorp')).toEqual({ leaves: "Lord's reeve", comes: 'Informal elder consensus' });
    expect(houseThatGivesWay([{ name: "Lord's reeve" }], gov('government', 'crown', 'Chieftain'), 'thorp')).toEqual({ leaves: "Lord's reeve", comes: null });
    expect(houseThatGivesWay([{ name: "Lord's steward" }], gov('merchant', 'council', 'Merchant Council'), 'hamlet')).toEqual({ leaves: "Lord's steward", comes: null });
    expect(houseThatGivesWay([{ name: 'Royal seat' }, { name: 'City administration' }], gov('government', 'council', 'City Council'), 'city')).toEqual({ leaves: 'Royal seat', comes: null });
  });

  test('a house the maker keeps out never comes: another of the size that fits does, and where none fits the one that stands stays (SAMPLE CURES S16)', () => {
    const out = (...names) => (name) => names.includes(name);
    expect(houseThatGivesWay([{ name: "Lord's reeve" }], gov('government', 'council', 'Elder Council'), 'thorp', out('Informal elder consensus'))).toEqual({ leaves: "Lord's reeve", comes: 'Head-of-household consensus' });
    expect(houseThatGivesWay([{ name: 'Merchant oligarchy' }], gov('arcane', 'crown', 'Wizard Queen'), 'city', out('Royal seat'))).toEqual({ leaves: 'Merchant oligarchy', comes: 'City administration' });
    expect(houseThatGivesWay([{ name: 'Informal elder consensus' }], gov('government', 'office', "Headman's Authority"), 'thorp', out('Household elder'))).toBeNull();
    expect(houseThatGivesWay([{ name: "Lord's reeve" }], gov('government', 'crown', 'Chieftain'), 'thorp', out('Household elder'))).toEqual({ leaves: "Lord's reeve", comes: null });
  });

  test('a house the maker forced never changes, a fitting one stays, and none is added where none stands', () => {
    expect(houseThatGivesWay([{ name: 'Merchant oligarchy', forced: true }], gov('military', 'council', 'Military Council'), 'town')).toBeNull();
    expect(houseThatGivesWay([{ name: 'Royal seat' }], gov('merchant', 'crown', 'Merchant King'), 'city')).toBeNull();
    expect(houseThatGivesWay([{ name: 'City-state government' }], gov('religious', 'council', 'High Temple Council'), 'city')).toBeNull();
    expect(houseThatGivesWay([{ name: 'Tavern' }], gov('military', 'council', 'Military Council'), 'town')).toBeNull();
    expect(Object.keys(GOVERNMENT_HOUSES)).toHaveLength(19);
  });
});
