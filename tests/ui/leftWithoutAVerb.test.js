/**
 * WHAT A CHANGE LEAVES IS SAID WITHOUT A VERB (REMOVING 1, (u); the chair's order of 09:39 UTC on 2026-12-22): the thing, then what it lacks, so
 * that the name of many reads as well as the name of one; a house by the label a sentence says, without the catalogue's figures.
 */
import { expect, test } from 'vitest';
import { summary } from '../../src/components/townPages/changeSummary.js';

const record = { name: 'Goldtorf', npcs: [{ id: 'n1', name: 'Konrad Berger' }] };
const HOUSE = { kind: 'institution', name: 'Merchant guilds (15-40)' };
const left = (...lines) => summary({ delta: [], left: lines }, record, record).left;

test('a house, a person and a good, each with what it lacks; the settlement itself in a sentence', () => {
  expect(left({ thing: HOUSE, cause: 'no_face' })).toEqual(['Merchant guilds, now without an NPC']);
  expect(left({ thing: HOUSE, cause: 'not_taken_in' })).toEqual(['Merchant guilds, not taken in']);
  expect(left({ thing: { kind: 'person', id: 'n1' }, cause: 'placeless' })).toEqual(['Konrad Berger, now with no institution']);
  expect(left({ thing: { kind: 'power', name: 'Merchants' }, cause: 'no_member' })).toEqual(['Merchants, with no members']);
  expect(left({ thing: { kind: 'part', name: 'stress' }, cause: 'lever_empty', where: 'famine:Merchant guilds (15-40)' })).toEqual(['Merchant guilds, still counted in the crisis, with nobody to speak for it']);
  expect(left({ thing: { kind: 'part', name: 'institutions' }, cause: 'no_market' })).toEqual(['Goldtorf is left with no market.']);
  const verbless = ['power_without_member', 'membership_power_gone', 'stand_in_left', 'handler_none', 'secret_empty', 'not_in_income', 'folded_under', 'beyond_cap', 'face_not_made'];
  for (const cause of verbless) expect(left({ thing: HOUSE, cause })[0], cause).toMatch(/^Merchant guilds, [^.]+$/);
  // told once, by the page itself or by "with no members"
  for (const cause of ['power_faces_not_made', 'handler_house_gone']) expect(left({ thing: HOUSE, cause }), cause).toEqual([]);
});
