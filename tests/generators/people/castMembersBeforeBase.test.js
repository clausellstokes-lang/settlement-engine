/**
 * WHO IS A MEMBER (the powers chair's ruling of 2026-12-21, on the owner's orders): the owner ordered what an institution
 * backs and nothing about who is a member, so a person is cast into a power by their house's OWN row, read before the base.
 * The part every house owes the ruling seat and a crisis's lean make no member; a maker's push moves influence only: it
 * makes no member and unmakes none. Each count below is the figure the same seed gave on the tree before the base
 * (b81a15f6).
 * RE-KEYED 2026-12-23 (RUN 15; the forge's figures were set for the opening, 3d53e4737e to d4c98b156a, so every seed deals another settlement): the ruling kind's town
 * c24-town-5 -> -10, the lowest a Merchant oligarchy rules; the occupied town stands under today's roster. The figures are today's, and the base is what they are
 * held against: with the cast read from the houses' shares AFTER the base, the ruling power of c24-town-10 holds 26 of 28 (here 8), and the Occupation Authority of
 * pl-occupied-town-13 holds 23 of 26 (here 2); every other count is the same.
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
    const s = generateSettlementPipeline({ settType: 'town' }, null, { seed: 'c24-town-10', customContent: {} });
    expect(rulerOf(s)).toBe('Merchant oligarchy');
    expect(s.npcs.length).toBe(28);
    // RE-KEYED 2026-12-25: the six figures by hand (Merchants 6, 5 today) -> each person counted where their house's own row lands them, or where they speak for a
    // power; and the ruling power far from everyone (8 of 28 here, 26 where the cast is read after the base)
    /** @type {Record<string, number>} */ const own = {};
    const rows = landingOf(s);
    for (const p of s.npcs) for (const power of p.institution.kind === 'house' ? (rows.get(p.institution.key) || []).map((/** @type {any} */ b) => b.power) : [p.institution.key]) own[power] = (own[power] || 0) + 1;
    expect(membersOf(s)).toEqual(own);
    expect(Object.keys(own).length, 'NOT VACUOUS: the powers hold people').toBeGreaterThan(4);
    expect(own['Merchant oligarchy']).toBeLessThan(s.npcs.length / 3);
  });

  test('a crisis\'s lean makes no member: the occupied town keeps its two occupiers', () => {
    const s = generateSettlementPipeline({ settType: 'town', selectedStressesRandom: false, selectedStresses: ['occupied'] }, null,
      { seed: 'pl-occupied-town-13', customContent: {} });
    expect(rulerOf(s)).toBe('Town Council');
    expect(s.npcs.length).toBe(26);
    expect(membersOf(s)).toEqual({
      'Occupation Authority': 2, 'Merchants': 6, 'Town Council': 8, 'Artisans': 9, 'Religion': 3, 'Resistance Network': 1,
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
