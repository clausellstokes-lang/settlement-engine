/** castApart.test.js: who stirs a crisis is not still undecided about it, and a craft worker is no merchant (SLIPS POWER). */
import { expect, test } from 'vitest';
import { CAST_EDIT_PATH, CAST_REASONS, CONTRADICTORY_ROLE_PAIRS, effectiveCastOf, treaterCandidates } from '../../../src/domain/crisis/crisisCast.js';
import { castReasonShown } from '../../../src/domain/crisis/crisisHooks.js';
import { castHeldApart, waverersApartFrom } from '../../../src/domain/crisis/castApart.js';

const row = (id, role = 'waverer') => ({ role, kind: 'npc', id, name: id, reason: '' });
const powers = [{ name: 'Religion', members: [row('a'), row('b')] }, { name: 'Military', members: [row('c')] }];

test('nobody of the instigator\'s own power wavers; with no instigator everyone may', () => {
  const c = { candidates: [row('a'), row('b'), row('c')], absent: 'none' };
  expect(waverersApartFrom(row('a', 'instigator'), c, powers).candidates.map((r) => r.id)).toEqual(['c']);
  expect(waverersApartFrom({ ...row('Religion', 'instigator'), kind: 'faction' }, c, powers).candidates.map((r) => r.id)).toEqual(['c']);
  expect(waverersApartFrom(undefined, c, powers)).toBe(c);
  expect(CONTRADICTORY_ROLE_PAIRS.some((p) => p.includes('waverer') && p.includes('instigator'))).toBe(true);
});
test('one of the Artisans who would treat is told as no merchant, in a settlement saved before too', () => {
  const s = { npcs: [{ id: 'n', name: 'Ermyas', role: 'the smith', memberships: [{ power: 'Artisans', rank: 1 }] }],
    powerStructure: { publicLegitimacy: { isContested: true, label: 'Contested', score: 32 }, factions: [{ faction: 'Artisans', category: 'economy', power: 20 }] } };
  expect(treaterCandidates(s).candidates.find((r) => r.id === 'n')?.reason).toBe(CAST_REASONS.treaterMerchantMember);
  expect(CAST_REASONS.treaterMerchantMember).not.toMatch(/merchant/);
  expect(castReasonShown("a member of the merchants' power, with the seat itself in dispute")).toBe(CAST_REASONS.treaterMerchantMember);
});
test('a cast saved before with one person on both sides is read without the second part, unless its maker set it', () => {
  const npcs = [['a', 'Religion'], ['b', 'Religion'], ['c', 'Military']].map(([id, power]) => ({ id, name: id, memberships: [{ power, rank: 1 }] }));
  const cast = (who, stirs = row('a', 'instigator')) => ({ roles: [stirs, row(who), row('c', 'target')] });
  for (const who of ['a', 'b']) expect(castHeldApart(cast(who), npcs).roles.map((r) => r.role)).toEqual(['instigator', 'target']);
  expect(castHeldApart(cast('b', { ...row('Religion', 'instigator'), kind: 'faction' }), npcs).roles).toHaveLength(2);
  const held = cast('c');
  expect(castHeldApart(held, npcs)).toBe(held);
  expect(effectiveCastOf({ npcs }, { cast: cast('a') }).cast.roles.map((r) => r.role)).toEqual(['instigator', 'target']);
  expect(effectiveCastOf({ npcs }, { cast: cast('a'), _userEdits: { [CAST_EDIT_PATH]: { value: 'instigator=npc:a' } } }).edited).toBe(true);
  expect(castHeldApart(null, npcs)).toBeNull();
});
