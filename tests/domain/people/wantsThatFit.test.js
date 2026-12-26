/**
 * wantsThatFit.test.js: a stored want is laid beside the settlement it stands in. What cannot stand gives way to the next line of its list; what
 * can, and what a maker wrote, comes back as the same object.
 */
import { describe, expect, test } from 'vitest';
import { GOAL_FAMILY_LINES, GOAL_RESERVE_LINES } from '../../../src/data/people/goalFamilies.js';
import { HANDLER_TIE_ARCHETYPES, STRESS_ECONOMIC_EFFECTS } from '../../../src/data/npcData.js';
import { factsOf } from '../../../src/domain/facts/factsOf.js';
import { KEY_OF_WANT, WANTS_DENIED_BY_TIE, wantsThatFit } from '../../../src/domain/people/wantsThatFit.js';
import { intentKeyOf } from '../../../src/generators/people/goals.js';

const solvency = (/** @type {string} */ id) => ({ family: 'INSTITUTION', kind: 'solvency', key: 'control_institution', target: { kind: 'house', id } });
const person = (/** @type {string} */ key, /** @type {string} */ short, /** @type {any} */ intent, /** @type {Record<string, any>} */ more = {}) => ({
  id: 'npc_a', name: 'Ada Reed', title: 'the eldest', institution: { kind: 'house', key }, personality: { dominant: 'patient' }, memberships: [{ power: 'Elders', rank: 1 }], goal: { short, long: '', intent: { short: intent, long: null } }, ...more,
});
/** @param {any} card @param {Record<string, any>} [more] */
const settled = (card, more = {}) => {
  const s = { tier: 'village', institutions: [{ name: card.institution.key, category: 'Economy' }], npcs: [card, { id: 'npc_b', name: 'Ben Hollow', memberships: [] }], relationships: [], powerStructure: { factions: [] }, economicState: {}, ...more };
  return wantsThatFit(s, s.npcs, () => factsOf(/** @type {any} */ (s)))[0];
};
const rich = { economicState: { prosperity: 'Prosperous', supplyMarks: [] }, defenseProfile: { economicGates: { economic: 1 } } };

describe('a stored want', () => {
  test('of money, at a custom that has none, becomes a want of the person\'s own, and is counted as one', () => {
    const now = settled(person('Informal elder consensus', 'Get the informal elder consensus through the season without borrowing.', solvency('Informal elder consensus')));
    expect(now.goal.short).not.toMatch(/consensus/);
    expect(now.goal.intent.short.family).toBe('PERSONALITY');
    expect(now.goal.intent.short.key).toBe(intentKeyOf('PERSONALITY', now.goal.intent.short.kind));
  });
  test('of a house short of money gives way where the place does well, and stands where it does not or where the house is marked short', () => {
    const card = person('Cooper', 'Find the cooper\'s yard one more source of money.', solvency('Cooper'));
    expect(settled(card, rich).goal.short).toBe('Keep the accounts of the cooper\'s yard balanced, and show them to anyone who asks.');
    expect(settled(card, { economicState: { prosperity: 'Poor' }, defenseProfile: { economicGates: { economic: 0.67 } } })).toBe(card);
    expect(settled(card, { ...rich, economicState: { ...rich.economicState, supplyMarks: [{ house: 'Cooper', state: 'short', wares: ['timber'] }] } })).toBe(card);
  });
  test('that a maker wrote, or that is no line of a list, comes back as the same object', () => {
    for (const card of [
      person('Informal elder consensus', 'Get the informal elder consensus a new roof.', solvency('Informal elder consensus')),
      person('Informal elder consensus', 'Get the informal elder consensus through the season without borrowing.', solvency('Informal elder consensus'), { _userEdits: { goal: { value: 'x' } } }),
      person('Informal elder consensus', 'Get the informal elder consensus through the season without borrowing.', solvency('Informal elder consensus'), { _userEdits: { 'goal.short': { picked: true } } }), // chosen on the person's page
    ]) expect(settled(card)).toBe(card);
  });
  test('of a debt told from the wrong end is told from the right one, of the same person', () => {
    const tie = { id: 't', from: 'npc_b', to: 'npc_a', type: 'debtor_creditor', archetypeKey: 'old_debt', proseVariant: 2, strength: 'minor', description: 'Ben Hollow still owes Ada Reed for an old kindness.', tension: '' };
    const intent = { family: 'TIES', kind: 'debtor', key: 'repay_debt', target: { kind: 'npc', id: 'npc_b' } };
    const now = settled(person('Cooper', 'Pay Ben Hollow back part of what is owed before the season ends.', intent), { relationships: [tie] });
    expect([now.goal.short, now.goal.intent.short.kind, now.goal.intent.short.key]).toEqual(['Make Ben Hollow pay back part of the debt this season.', 'creditor', 'collect_debt']);
  });
  test('against a ring that the seat leaves alone is one that a truce bears', () => {
    const intent = { family: 'POWER', kind: 'tense', key: 'expand_influence', target: { kind: 'power', id: 'Organized Crime' } };
    const pair = { pair: ['Elders', 'Organized Crime'], type: 'tense', narrative: 'The Elders leave Organized Crime alone because stamping it out would cost more than it saves. Organized Crime keeps its head down, because it needs the hall standing to feed off it.' };
    const card = person('Cooper', 'Answer the next move by Organized Crime against the Elders, quickly and in public.', intent);
    expect(settled(card, { powerStructure: { factions: [], factionRelationships: [pair] } }).goal.short).toBe('Find out how many members of the Elders are still friendly with Organized Crime.');
    expect(settled(card, { powerStructure: { factions: [], factionRelationships: [{ ...pair, narrative: 'The Elders are hunting Organized Crime in earnest.' }] } })).toBe(card);
  });
  test('every word that denies one is said by a line of some tie', () => {
    const said = Object.values({ ...HANDLER_TIE_ARCHETYPES, ...STRESS_ECONOMIC_EFFECTS }).flatMap((kind) => ['desc', 'tension'].flatMap((side) => (/** @type {any} */ (kind)[side]?.lines ?? []).flatMap((/** @type {any} */ row) => [typeof row === 'function' ? row : row?.line, row?.twin])
      .filter((line) => typeof line === 'function').map((line) => String(line({ name: 'Ada Reed' }, { name: 'Ben Hollow' }, {})))));
    expect(said.length).toBeGreaterThan(300);
    for (const [want, denied] of Object.entries(WANTS_DENIED_BY_TIE)) for (const words of denied.source.split(/\|(?![^(]*\))/)) expect(said.some((line) => new RegExp(words).test(line)), `${want} ${words}`).toBe(true);
  });
  test('every line that a tie can deny is a line of a list, and every kind is counted as the forge counts it', () => {
    const lines = JSON.stringify([GOAL_FAMILY_LINES, GOAL_RESERVE_LINES]);
    for (const line of Object.keys(WANTS_DENIED_BY_TIE)) expect(lines).toContain(JSON.stringify(line));
    for (const [family, kinds] of Object.entries(KEY_OF_WANT)) for (const [kind, key] of Object.entries(kinds)) expect(key, `${family}.${kind}`).toBe(intentKeyOf(family, kind));
  });
});
