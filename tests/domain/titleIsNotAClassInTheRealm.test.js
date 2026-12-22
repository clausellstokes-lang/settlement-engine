/**
 * tests/domain/titleIsNotAClassInTheRealm.test.js: A CROWN'S TITLE SAYS NOTHING OF WHAT ITS HOLDER DOES (the owner, 2026-12-22): the leaf
 * that takes the four crowns out of a text, and the Realm's reader of a person's trade.
 */
import { describe, expect, test } from 'vitest';
import { withoutCrownTitles } from '../../src/domain/facts/titleIsNotAClass.js';
import { ensureNpcStates } from '../../src/domain/worldPulse/npcAgency.js';
import { createPRNG } from '../../src/kernel/prng.js';

describe('a title is not a class', () => {
  test('the crowns leave the text; a word that names a trade stays', () => {
    for (const t of ['Wizard King', 'Wizard Queen', 'wizard lord', 'Wizard Lady', 'Merchant King', 'Priest Lady', 'Warrior Queen']) expect(withoutCrownTitles(t).trim(), t).toBe('');
    for (const t of ['Archmage', 'Elder Mage', 'First Mage', 'court wizard', 'High Priest', 'King', 'Lord of the Manor']) expect(withoutCrownTitles(t), t).toBe(t);
  });

  test('a widow who trades wool and wears the wizards\' crown is no arcane person in the Realm; an archmage is', () => {
    const card = (/** @type {string} */ id, /** @type {any} */ more) => ({ id, name: `N${id}`, memberships: [], ...more });
    const npcs = [card('a', { role: 'Wool trader', title: 'Wizard Queen' }), card('b', { role: 'Archmage' })];
    const snapshot = { settlements: [{ id: 's', name: 'S', settlement: { id: 's', name: 'S', npcs, powerStructure: { factions: [] } } }] };
    const states = /** @type {any[]} */ (Object.values(/** @type {any} */ (ensureNpcStates(/** @type {any} */ ({ npcStates: {} }), /** @type {any} */ (snapshot), createPRNG('t'))).npcStates));
    const kindOf = (/** @type {string} */ name) => { const s = states.find((x) => x.name === name); return s.roleArchetype ?? s.archetype ?? s.role; };
    expect(kindOf('Nb')).toBe('arcane');
    expect(kindOf('Na')).not.toBe('arcane');
  });
});
