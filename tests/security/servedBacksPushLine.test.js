/**
 * tests/security/servedBacksPushLine.test.js: THE LINE OF A MAKER'S PUSHES IS THE MAKER'S ALONE.
 * What is guaranteed, by label:
 *   P1  a house's line of pushes is served to a reader on no road the client owns: the page's door (plain and pressed), the
 *       whole share, and the twin; nor does the house's ledger carry it there.
 *   P2  a house's old line of names is served as before.
 *   P3  the maker's own record keeps the line.
 */
import { describe, it, expect } from 'vitest';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { toPublicSafe, publicVeiledRecordOf } from '../../src/domain/display/publicSafe.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const AT = '2026-12-21T06:00:00.000Z';
const TOWN = () => ({
  name: 'Orderby', tier: 'village', population: 300,
  institutions: [
    { name: 'Granary', category: 'Economy', factionSource: 'Merchant Council' },
    { name: 'Counting house', category: 'Economy', factionSource: 'Merchant Council' },
    { name: 'Mill', category: 'Economy' },
  ],
  defenseProfile: { institutions: { stores: [{ name: 'Granary', category: 'Economy', factionSource: 'Merchant Council' }] } },
  powerStructure: { factions: [
    { faction: 'Merchant Council', category: 'merchant', power: 60 },
    { faction: 'Town Council', category: 'government', power: 40, isGoverning: true },
  ] },
});
/** The maker's town: a push on the granary, an old line of names on the counting house. */
const made = () => {
  let town = TOWN();
  for (const change of [
    { kind: 'set-backs', house: 'Granary', split: [['Merchant Council', 30], ['Town Council', 70]], at: AT },
    { kind: 'set-backs', house: 'Counting house', powers: ['Town Council'], at: AT },
  ]) {
    const result = applyTownChange({ id: 's1', settlement: town }, change);
    expect(result.ok, change.house).toBe(true);
    town = result.town.settlement;
  }
  // a house is filed again under the defence profile: the second home holds the house's own record
  town.defenseProfile.institutions.stores = [structuredClone(town.institutions[0])];
  return town;
};
const ROADS = [
  ['the page\'s door', (t) => toPublicSafe(t)],
  ['the pressed door', (t) => toPublicSafe(t, { pressed: true })],
  ['the whole share', (t) => toPublicSafe(t, { full: true })],
  ['the twin', (t) => publicVeiledRecordOf(t)],
];
const house = (rec, name) => rec.institutions.find((i) => i.name === name);

describe('the line of a maker\'s pushes is the maker\'s alone', () => {
  it('P3 the maker\'s own record keeps the line', () => {
    const town = made();
    const line = house(town, 'Granary').backs;
    expect(line).toMatch(/[+-]\d/);
    for (const [, road] of ROADS) road(town);
    expect(house(town, 'Granary').backs, 'no road writes on the maker\'s record').toBe(line);
    expect(house(town, 'Granary')._userEdits.backs.value).toBe(line);
  });

  for (const [name, road] of ROADS) {
    it(`P1 ${name} serves no line of pushes`, () => {
      const town = made();
      const line = house(town, 'Granary').backs;
      const served = road(town);
      const granary = house(served, 'Granary');
      expect(granary, 'the house is served').toBeTruthy();
      expect(Object.hasOwn(granary, 'backs'), 'the house carries no line').toBe(false);
      expectAbsentWithAnchor(JSON.stringify(served), line, 'Granary');
      expect(JSON.stringify(served.institutions)).not.toMatch(/ [+-]\d/); // anchored: the same houses are found to hold the Granary above
    });

    it(`P2 ${name} serves an old line of names as before`, () => {
      expect(house(road(made()), 'Counting house').backs).toBe('Town Council');
    });
  }
});
