/**
 * tests/security/servedBacksSums.test.js: A READER'S SUMS OF A HOUSE'S BACKING.
 * What is guaranteed, by label:
 *   B1  at the page's door (plain and pressed) and in the twin, every house's backing is read over the powers the reader is
 *       shown alone: no landing names a power the copy does not list.
 *   B2  there, no house's shares sum above the whole, whatever line the maker wrote on it and whatever the town ties it to.
 *   B3  the maker's own record is not written on.
 */
import { describe, it, expect } from 'vitest';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { houseBacksOf, houseBacksShownOf } from '../../src/domain/dossier/powerSupport.js';
import { toPublicSafe, publicVeiledRecordOf } from '../../src/domain/display/publicSafe.js';

const HIDDEN = 'The Quiet Hand';
const AT = '2026-12-21T06:00:00.000Z';
const TOWN = () => ({
  name: 'Orderby', tier: 'village', population: 300,
  institutions: [
    { name: 'Granary', category: 'Economy', factionSource: 'Merchant Council' },
    { name: 'Counting house', category: 'Economy', factionSource: HIDDEN },
    { name: 'Weigh house', category: 'Economy', factionSource: HIDDEN },
    { name: 'Smokehouse', category: 'Economy', factionSource: HIDDEN },
    { name: 'Mill', category: 'Economy' },
  ],
  powerStructure: { factions: [
    { faction: 'Merchant Council', category: 'merchant', power: 60 },
    { faction: 'Town Council', category: 'government', power: 40, isGoverning: true },
    { faction: HIDDEN, category: 'other', power: 15, hidden: true },
  ] },
});
/** The maker's town: an old line of names beside a hidden tie, a push on a house the town ties to a hidden power, a push on an open house. */
const made = () => {
  let town = TOWN();
  for (const change of [
    { kind: 'set-backs', house: 'Counting house', powers: ['Town Council'], at: AT },
    { kind: 'set-backs', house: 'Weigh house', powers: ['Town Council', 'Merchant Council'], at: AT },
    { kind: 'set-backs', house: 'Smokehouse', split: [['Merchant Council', 80], ['Town Council', 20]], at: AT },
    { kind: 'set-backs', house: 'Granary', split: [['Merchant Council', 30], ['Town Council', 70]], at: AT },
  ]) {
    const result = applyTownChange({ id: 's1', settlement: town }, change);
    expect(result.ok, `${change.house} ${result.code || ''}`).toBe(true);
    town = result.town.settlement;
  }
  return town;
};
const DOORS = [
  ['the page\'s door', (t) => toPublicSafe(t)],
  ['the pressed door', (t) => toPublicSafe(t, { pressed: true })],
  ['the twin', (t) => publicVeiledRecordOf(t)],
];
const WHOLE = 1 + 1e-9;

describe('a reader\'s sums of a house\'s backing', () => {
  for (const [name, road] of DOORS) {
    it(`B1 B2 ${name}: the houses are read over the shown powers alone, and none sums above the whole`, () => {
      const served = road(made());
      const shown = new Set(served.powerStructure.factions.map((f) => f.faction));
      expect(shown.has(HIDDEN)).toBe(false);
      for (const read of [houseBacksOf, houseBacksShownOf]) {
        const byHouse = read(served);
        expect([...byHouse.keys()].sort()).toEqual(['Counting house', 'Granary', 'Mill', 'Smokehouse', 'Weigh house']);
        for (const [house, list] of byHouse) {
          for (const back of list) expect(shown.has(back.faction), `${house}: ${back.faction}`).toBe(true);
          const sum = list.reduce((acc, b) => acc + b.share, 0);
          expect(sum, house).toBeLessThanOrEqual(WHOLE);
          expect(sum, house).toBeGreaterThanOrEqual(0);
        }
      }
    });
  }

  it('B3 the maker\'s own record is not written on', () => {
    const town = made();
    const before = JSON.stringify(town);
    for (const [, road] of DOORS) road(town);
    expect(JSON.stringify(town)).toBe(before);
  });
});
