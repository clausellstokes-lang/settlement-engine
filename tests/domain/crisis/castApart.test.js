/** castApart.test.js: who stirs a crisis is not still undecided about it, and a craft worker is no merchant (SLIPS POWER). */
import { expect, test } from 'vitest';
import { CAST_REASONS, CONTRADICTORY_ROLE_PAIRS, treaterCandidates } from '../../../src/domain/crisis/crisisCast.js';
import { castReasonShown } from '../../../src/domain/crisis/crisisHooks.js';
import { waverersApartFrom } from '../../../src/domain/crisis/castApart.js';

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
