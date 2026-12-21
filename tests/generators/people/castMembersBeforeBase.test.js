/**
 * WHO IS A MEMBER (the powers chair's ruling of 2026-12-21, on the owner's orders): the owner ordered what an institution
 * backs and nothing about who is a member, so a person is cast into a power by their house's OWN row, read before the base.
 * The part every house owes the ruling seat and a crisis's lean make no member; a maker's push moves influence only: it
 * makes no member and unmakes none. Each count below is the figure the same seed gave on the tree before the base
 * (b81a15f6).
 */
import { describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { landingOf } from '../../../src/domain/townEdit/houseCrisis.js';
import { applyUserEdit } from '../../../src/domain/userEdits.js';

/** @param {any} s @returns {Record<string, number>} the members of each power */
const membersOf = (s) => {
  /** @type {Record<string, number>} */
  const count = {};
  for (const p of s.npcs || []) for (const m of p.memberships || []) count[m.power] = (count[m.power] || 0) + 1;
  return count;
};
/** @param {any} s */
const rulerOf = (s) => s.powerStructure.factions.find((/** @type {any} */ f) => f.isGoverning).faction;

describe('a town\'s people are cast by their houses\' own rows, before the base', () => {
  test('a town under one ruling kind does not cast nearly everyone into the ruling power', () => {
    const s = generateSettlementPipeline({ settType: 'town' }, null, { seed: 'c24-town-5', customContent: {} });
    expect(rulerOf(s)).toBe('Merchant oligarchy');
    expect(s.npcs.length).toBe(17);
    expect(membersOf(s)).toEqual({
      'Merchant oligarchy': 4, 'Military/Guard': 2, 'Merchant Guilds': 2, 'Religious Authorities': 1, 'Craft Guilds': 9, 'Landed Gentry': 2,
    });
  });

  test('a crisis\'s lean makes no member: the occupied town keeps its two occupiers', () => {
    const s = generateSettlementPipeline({ settType: 'town', selectedStressesRandom: false, selectedStresses: ['occupied'] }, null,
      { seed: 'pl-occupied-town-13', customContent: {} });
    expect(rulerOf(s)).toBe('Town Council');
    expect(s.npcs.length).toBe(27);
    expect(membersOf(s)).toEqual({
      'Occupation Authority': 2, 'Merchant Guilds': 6, 'Town Council': 9, 'Craft Guilds': 12, 'Religious Authorities': 1, 'Resistance Network': 1,
    });
  });
});

describe('a maker\'s push makes no member and unmakes none', () => {
  const TOWN = () => ({
    name: 'Orderby', tier: 'village', population: 300,
    institutions: [
      { name: 'Granary', category: 'Economy', factionSource: 'Merchant Council' },
      { name: 'Salt works', category: 'Economy' },
    ],
    powerStructure: { factions: [
      { faction: 'Merchant Council', category: 'merchant', power: 50 },
      { faction: 'Town Council', category: 'government', power: 35, isGoverning: true },
      { faction: 'Temple of Dawn', category: 'religious', power: 15 },
    ] },
  });
  /** @param {any} town @param {string} line */
  const pushed = (town, line) => { applyUserEdit(town.institutions[0], 'backs', line, { editedAt: '2026-12-21T06:00:00.000Z' }); return town; };
  const plain = landingOf(TOWN());

  test('the house\'s own landing is the merchants, whole', () => {
    expect(plain.get('Granary')?.map((b) => [b.power, b.share])).toEqual([['Merchant Council', 1]]);
  });

  test('a push toward another power casts nobody into it', () => {
    expect(landingOf(pushed(TOWN(), 'Merchant Council -40 · Temple of Dawn +40'))).toEqual(plain);
  });

  test('a push that takes a power to nought casts nobody out of it', () => {
    expect(landingOf(pushed(TOWN(), 'Merchant Council -100 · Temple of Dawn +100'))).toEqual(plain);
  });
});
