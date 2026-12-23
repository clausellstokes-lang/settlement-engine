/**
 * tests/domain/display/veilSameWords.test.js: a showing stands for the words it was made on (LIFT 3, unit F6).
 */
import { describe, expect, test } from 'vitest';
import { keepSameWords, HISTORY_KINDS } from '../../../src/domain/display/veilSameWords.js';
import { carryVeilAcrossRegeneration } from '../../../src/domain/display/veilRegeneration.js';
import { CARD_KINDS, readShareVeil, writeShareVeil } from '../../../src/domain/display/galleryVeil.js';
import { everyRow } from '../../helpers/everyRow.js';

const of = (/** @type {Record<string, boolean>} */ w) => writeShareVeil(null, Object.entries(w).map(([address, hidden]) => ({ address, hidden })));
const told = (/** @type {any} */ o) => Object.fromEntries(readShareVeil(o).deltas.map((d) => [d.address, d.hidden]));
const flood = (/** @type {any} */ x = {}) => ({ name: 'The Flood', description: 'The river rose.', lastingEffects: ['A mark on the wall'], plotHooks: [], ...x });
const past = (/** @type {any[]} */ events, /** @type {any[]} */ tensions = []) => ({ history: { historicalEvents: events, currentTensions: tensions } });
const E = CARD_KINDS.event.idOf(flood());

describe('events and tensions', () => {
  const o = of({ [`field:event:${E}:description`]: false, [`field:event:${E}:lastingEffects`]: false });
  test('part by part: the part that says other words goes, the other stays; a hide always stays', () => {
    expect(told(keepSameWords(o, past([flood()]), past([flood({ description: 'The dam broke.' })])))).toEqual({ [`field:event:${E}:lastingEffects`]: false });
    const shut = of({ [`field:event:${E}:description`]: true });
    expect(keepSameWords(shut, past([flood()]), past([]))).toBe(shut);
  });
  test('the whole card goes where any part of it says other words', () => {
    const card = of({ [`card:event:${E}`]: false });
    expect(told(keepSameWords(card, past([flood()]), past([flood({ plotHooks: ['A diver found a bell'] })])))).toEqual({});
    expect(keepSameWords(card, past([flood()]), past([flood({ yearsAgo: 9 })]))).toBe(card);
  });
  test('a card in one record alone says nothing the same', () => {
    expect(told(keepSameWords(o, past([flood()]), past([])))).toEqual({});
    expect(told(keepSameWords(o, past([]), past([flood()])))).toEqual({});
  });
  test('every home of a card is read, and a tension by the same rule', () => {
    const twice = (/** @type {string} */ d) => ({ history: { historicalEvents: [flood()], eventsTimeline: [flood({ description: d })] } });
    expect(told(keepSameWords(o, twice('a'), twice('b')))).toEqual({ [`field:event:${E}:lastingEffects`]: false });
    const feud = (/** @type {string} */ d) => ({ type: 'feud', description: d });
    const a = `field:tension:${CARD_KINDS.tension.idOf(feud(''))}:description`;
    expect(told(keepSameWords(of({ [a]: false }), past([], [feud('Old')]), past([], [feud('New')])))).toEqual({});
  });
});

describe('a house\'s people and a power\'s capture reading', () => {
  const town = (/** @type {string} */ who, /** @type {string} */ state) => ({ npcs: [{ id: 'npc_1', name: who, institution: 'The Mill' }], institutions: [{ name: 'The Mill' }], powerStructure: { factions: [{ faction: 'Guard', captureState: state }] } });
  const P = `field:institution:${CARD_KINDS.institution.idOf({ name: 'The Mill' })}:people`;
  const C = `field:faction:${CARD_KINDS.faction.idOf({ faction: 'Guard' })}:capture`;
  const o = of({ [P]: false, [C]: false });
  test('each stands while it says the same', () => {
    expect(keepSameWords(o, town('Ann', 'none'), town('Ann', 'none'))).toBe(o);
    expect(told(keepSameWords(o, town('Ann', 'none'), town('Bo', 'none')))).toEqual({ [C]: false });
    expect(told(keepSameWords(o, town('Ann', 'none'), town('Ann', 'influence')))).toEqual({ [P]: false });
  });
  test('the history\'s roll reads neither, nor any writing on a person', () => {
    const all = of({ [P]: false, [C]: false, 'field:npc:npc_1:secret': false });
    expect(keepSameWords(all, town('Ann', 'none'), town('Bo', 'influence'), HISTORY_KINDS)).toBe(all);
  });
});

describe('a tie: the same two people, the same sort, the same words', () => {
  const tie = (/** @type {any} */ x = {}) => ({ npcs: [{ id: 'a', name: 'Ann' }, { id: 'b', name: 'Bo' }], relationships: [{ id: 'tie_a', from: 'a', to: 'b', type: 'ally', tension: 'One coin short.', description: 'Old friends.', ...x }] });
  const kept = { preserved: [{ fromId: 'a', id: 'a' }, { fromId: 'b', id: 'b' }] };
  const o = of({ 'field:relationship:tie_a:tension': false });
  test('%s changed: the showing goes', () => everyRow([['its sort', { type: 'debtor_creditor' }], ['its line of tension', { tension: 'Two coins short.' }], ['its description', { description: 'Old rivals.' }], ['one of the two', { to: 'c' }]], (_what, change) => {
    expect(told(carryVeilAcrossRegeneration(o, tie(), tie(change), kept))).toEqual({});
  }));
  test('nothing changed: it stays; its hide stays through any change', () => {
    expect(carryVeilAcrossRegeneration(o, tie(), tie(), kept)).toBe(o);
    const shut = of({ 'field:relationship:tie_a:tension': true });
    expect(carryVeilAcrossRegeneration(shut, tie(), tie({ type: 'rival', to: 'c' }), { preserved: [] })).toBe(shut);
  });
});

describe('R39: every part of a house, a power and a quarrel', () => {
  const quarrel = (/** @type {any} */ x = {}) => ({ parties: ['Guard', 'Guild'], issue: 'the weir', stakes: 'The water.', description: 'It is old.', ...x });
  const town = (/** @type {any} */ h = {}, /** @type {any} */ p = {}, /** @type {any} */ q = {}, /** @type {any} */ s = {}) => ({ npcs: [], institutions: [{ name: 'The Mill', desc: 'It grinds.', ...h }],
    availableServices: { food: [{ name: 'Flour', institution: 'The Mill', ...s }] }, powerStructure: { factions: [{ faction: 'Guard', desc: 'They watch.', ...p }], conflicts: [quarrel(q)] } });
  const [M, G, Q] = [CARD_KINDS.institution.idOf({ name: 'The Mill' }), CARD_KINDS.faction.idOf({ faction: 'Guard' }), CARD_KINDS.conflict.idOf(quarrel())];
  test('%s: a showing stands while it says the same, and goes where it does not', () => everyRow([
    ['a house\'s description', `field:institution:${M}:description`, [{ desc: 'It ground.' }]],
    ['a house\'s services', `field:institution:${M}:services`, [{}, {}, {}, { desc: 'Coarse.' }]],
    ['a power\'s description', `field:faction:${G}:description`, [{}, { desc: 'They slept.' }]],
    ['a power\'s goals', `field:faction:${G}:goals`, [{}, { goals: ['the gate'] }]],
    ['a quarrel\'s stakes', `field:conflict:${Q}:stakes`, [{}, {}, { stakes: 'The bank.' }]],
    ['a whole quarrel', `card:conflict:${Q}`, [{}, {}, { description: 'It is new.' }]],
  ], (_what, address, args) => {
    const o = of({ [address]: false });
    expect(keepSameWords(o, town(), town())).toBe(o);
    expect(told(keepSameWords(o, town(), town(...args)))).toEqual({});
  }));
  test('a power put back under another key is read against itself', () => {
    const at = (/** @type {string} */ faction, /** @type {string} */ desc) => ({ powerStructure: { factions: [{ faction, desc }] } });
    const [n, d] = ['New', 'Old'].map((faction) => CARD_KINDS.faction.idOf({ faction }));
    const o = of({ [`field:faction:${n}:description`]: false, [`field:faction:${d}:description`]: false });
    const moved = new Map([[`faction\u0000${n}`, [d]]]);
    expect(keepSameWords(o, at('New', 'a'), at('Old', 'a'), undefined, moved)).toBe(o);
    expect(told(keepSameWords(o, at('New', 'a'), at('Old', 'b'), undefined, moved))).toEqual({});
  });
});
