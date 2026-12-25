/**
 * oustedPlace.test.js: WHOEVER IS OUSTED HOLDS NO RANK (domain/people/oustedPlace.js), at the function itself and at both writers of the
 * mark: an institution closed by an event (events/mutateEntities.js) and a pulse's own record of who was ousted (worldPulse/npcAgency.js).
 * The places stay; the rank in every power is cleared, so no face of the record reads an ousted person as leading a power.
 */
import { describe, expect, test } from 'vitest';
import { oustedCard } from '../../../src/domain/people/oustedPlace.js';
import { ALLEGIANCE_VECTORS } from '../../../src/domain/people/allegiance.js';
import { mutateSettlement } from '../../../src/domain/events/mutate.js';
import { mirrorCorruptionOntoSettlement, npcId } from '../../../src/domain/worldPulse/npcAgency.js';
import { pointPeopleOf, readerPointPeopleOf } from '../../../src/domain/people/pointPeople.js';

const places = () => [{ power: 'Merchants', rank: 1, share: 0.7, veiled: false }, { power: 'Town Council', rank: 3, share: 0.3, veiled: false }, { power: 'Artisans', rank: null, share: 0, veiled: false }];
const cleared = () => places().map((m) => ({ ...m, rank: null }));

describe('the card', () => {
  test('marked, with every place kept and no rank in any power; the card handed in stands', () => {
    const card = { id: 'x', name: 'Aldric Voss', memberships: places() };
    const out = oustedCard(card);
    expect(out).toEqual({ id: 'x', name: 'Aldric Voss', ousted: true, memberships: cleared() });
    expect(card).toEqual({ id: 'x', name: 'Aldric Voss', memberships: places() });
  });
  test('a card with no rank, no places or places of no shape is marked and otherwise as it was', () => {
    for (const card of [{ id: 'x' }, { id: 'x', memberships: [] }, { id: 'x', memberships: cleared() }, { id: 'x', memberships: 'none' }, { id: 'x', memberships: [null, 3] }]) {
      expect(oustedCard(card)).toEqual({ ...card, ousted: true });
    }
  });
});

describe('where the mark is written', () => {
  const town = () => ({
    name: 'Stowe', tier: 'town',
    institutions: [{ name: "Thieves' Guild Chapter", category: 'Criminal' }, { name: 'Market' }],
    npcs: [
      { id: 'm1', name: 'Aldric Voss', memberships: places(), allegiance: { house: "Thieves' Guild Chapter", vector: ALLEGIANCE_VECTORS[0] } },
      { id: 'm2', name: 'Bera Thane', memberships: [{ power: 'Merchants', rank: 2, share: 1, veiled: false }] },
      { id: 'a1', name: 'Cole Marsh', memberships: [{ power: 'Artisans', rank: 1, share: 1, veiled: false }] },
    ],
    relationships: [{ id: 'tie_m1', from: 'm1', to: 'a1', type: 'rival' }],
    conflicts: [{ parties: ['Merchants', 'Artisans'], issue: 'Guild fees' }],
  });
  test('an institution closed by an event: whoever answered to it is ousted, holds no rank and stands for no power', () => {
    const next = mutateSettlement({ settlement: town(), event: { id: 'e1', type: 'REMOVE_INSTITUTION', targetId: "Thieves' Guild Chapter" }, now: '2026-01-01T00:00:00.000Z' });
    const [one, two] = next.npcs;
    expect([one.ousted, one.allegiance, one.memberships]).toEqual([true, undefined, cleared()]);
    expect(two.memberships).toEqual(town().npcs[1].memberships);
    // nobody holds the first place among the Merchants now, so no page reads the ousted person as leading them
    expect(next.npcs.some((/** @type {any} */ p) => p.memberships.some((/** @type {any} */ m) => m.power === 'Merchants' && m.rank === 1))).toBe(false);
    expect(readerPointPeopleOf(next, next.conflicts[0]).people).toEqual([null, null]);
    expect(pointPeopleOf(next, next.conflicts[0]).people).toEqual(['m2', 'a1']);
  });
  test('a pulse that records a person as ousted: the same', () => {
    const s = town();
    const states = { [npcId('s1', s.npcs[0], 0)]: { corruption: false, corruptionProfile: { vector: null }, ousted: true }, [npcId('s1', s.npcs[1], 1)]: { corruption: true, corruptionProfile: { vector: 'greed' } } };
    const next = mirrorCorruptionOntoSettlement(s, states, 's1');
    expect([next.npcs[0].ousted, next.npcs[0].memberships]).toEqual([true, cleared()]);
    expect([next.npcs[1].ousted, next.npcs[1].memberships]).toEqual([undefined, s.npcs[1].memberships]);
    expect(next.npcs[2]).toBe(s.npcs[2]);
  });
});
