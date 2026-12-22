/**
 * tests/domain/display/veilRestore.test.js: a share's overrides carried to a restored snapshot (LIFT 3, unit H3). A hide reaches
 * the card under the name and place the restored record gives it; a showing stands with the same person alone.
 */
import { describe, expect, test } from 'vitest';
import { carryVeilAcrossRestore } from '../../../src/domain/display/veilRestore.js';
import { CARD_KINDS, readShareVeil, writeShareVeil } from '../../../src/domain/display/galleryVeil.js';

const town = (/** @type {any[]} */ powers, /** @type {any[]} */ npcs = []) => ({ name: 'Ashby', npcs, powerStructure: { factions: powers.map((p) => (typeof p === 'string' ? { faction: p, name: p } : p)) } });
const hide = (/** @type {string} */ name) => `field:faction:${CARD_KINDS.faction.idOf({ faction: name })}:description`;
const secret = (/** @type {string} */ key) => `field:npc:${key}:secret`;
const of = (/** @type {Record<string, boolean>} */ w) => writeShareVeil(null, Object.entries(w).map(([address, hidden]) => ({ address, hidden })));
const told = (/** @type {any} */ o) => Object.fromEntries(readShareVeil(o).deltas.map((d) => [d.address, d.hidden]));
const mara = { id: 'npc_1', name: 'Mara Quell' };
const tob = { id: 'npc_2', name: 'Tob Lark' };

describe('the carry across a restore', () => {
  test('a power\'s hide goes to the restored name at its place, the address it had kept; a showing is not carried', () => {
    expect(told(carryVeilAcrossRestore(of({ [hide('New')]: true }), town(['New', 'B']), town(['Old', 'B'])))).toEqual({ [hide('New')]: true, [hide('Old')]: true });
    expect(told(carryVeilAcrossRestore(of({ [hide('New')]: false }), town(['New']), town(['Old'])))).toEqual({ [hide('New')]: false });
  });
  test('where the list\'s length moved, a power is known by the names it carried before', () => {
    const now = town(['A', { faction: 'New', name: 'New', formerNames: ['Oldest', 'Old'] }]);
    expect(told(carryVeilAcrossRestore(of({ [hide('New')]: true }), now, town(['Old'])))).toEqual({ [hide('New')]: true, [hide('Old')]: true });
  });
  test('a hide beats a showing already at the restored name', () => {
    expect(told(carryVeilAcrossRestore(of({ [hide('Old')]: false, [hide('New')]: true }), town(['New']), town(['Old'])))[hide('Old')]).toBe(true);
  });
  test('the people: a hide follows the same person, a showing stands with them alone', () => {
    expect(told(carryVeilAcrossRestore(of({ [secret('npc_1')]: true }), town([], [mara]), town([], [{ ...mara, id: 'npc_7' }])))).toEqual({ [secret('npc_1')]: true, [secret('npc_7')]: true });
    expect(told(carryVeilAcrossRestore(of({ [secret('npc_1')]: false }), town([], [mara]), town([], [{ ...tob, id: 'npc_1' }])))).toEqual({});
    expect(told(carryVeilAcrossRestore(of({ [secret('npc_1')]: false }), town([], [mara, { ...mara, id: 'npc_3' }]), town([], [mara])))).toEqual({});
  });
  test('nothing moved, the overrides come back as they came', () => {
    const o = of({ [hide('A')]: true, [secret('npc_1')]: false });
    expect(carryVeilAcrossRestore(o, town(['A'], [mara, tob]), town(['A'], [mara, tob]))).toBe(o);
  });

  test('a showing left at the restored name is taken out, unless the name the power has now shows it too', () => {
    expect(told(carryVeilAcrossRestore(of({ [hide('Old')]: false }), town(['New']), town(['Old'])))).toEqual({});
    expect(told(carryVeilAcrossRestore(of({ [hide('Old')]: false, [hide('New')]: false }), town(['New']), town(['Old'])))).toEqual({ [hide('Old')]: false, [hide('New')]: false });
  });
  test('a hide that finds no card goes to every restored card of its kind the record as it stands does not hold', () => {
    const o = of({ [hide('New')]: true });
    expect(told(carryVeilAcrossRestore(o, town(['A', 'New']), town(['A', 'Old', 'Other', 'B'])))).toEqual({ [hide('New')]: true, [hide('Old')]: true, [hide('Other')]: true, [hide('B')]: true });
    const quarrel = (/** @type {string} */ a) => ({ parties: [a, 'The Millers'], issue: 'the weir' });
    const at = (/** @type {string} */ a) => `card:conflict:${CARD_KINDS.conflict.idOf(quarrel(a))}`;
    expect(told(carryVeilAcrossRestore(of({ [at('New')]: true }), { ...town(['New']), conflicts: [quarrel('New'), quarrel('C')] }, { ...town(['Old']), conflicts: [quarrel('Old')] })))
      .toEqual({ [at('New')]: true, [at('Old')]: true });
  });
  test('a name two people bear, in either record, is matched to neither', () => {
    const o = of({ [secret('npc_1')]: false });
    expect(told(carryVeilAcrossRestore(o, town([], [{ ...mara, id: 'npc_3' }, mara]), town([], [mara])))).toEqual({});
    expect(told(carryVeilAcrossRestore(o, town([], [mara]), town([], [{ ...mara, id: 'npc_3' }, mara])))).toEqual({});
  });
});
