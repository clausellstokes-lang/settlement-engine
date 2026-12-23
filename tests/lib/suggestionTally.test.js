/**
 * WHICH SUGGESTED LINES WERE SHOWN, TRIED AND KEPT (USAGE 2): the keeper itself. One event for each field, at the page's end and once; codes
 * alone, and none for words that were not suggested; a line has one code whoever is named in it; nothing here throws.
 */
import { beforeEach, describe, expect, test, vi } from 'vitest';

const sent = vi.hoisted(() => ({ events: /** @type {any[]} */ ([]), fails: false }));
vi.mock('../../src/lib/analytics.js', async (importOriginal) => ({ ...(await importOriginal()), track: (/** @type {string} */ name, /** @type {any} */ props) => { if (sent.fails) throw new Error('no way out'); sent.events.push([name, props]); } }));

import { EVENTS } from '../../src/lib/analytics.js';
import { asCode, nameCode, namesOf, pickedNames, suggestionCode, suggestionTally } from '../../src/lib/suggestionTally.js';
import { goodsUniverse } from '../../src/domain/townEdit/goodFit.js';
import { importChoices } from '../../src/domain/townEdit/houseGoods.js';
import { PICKED_CODE, countPicked } from '../../src/components/townPages/pickedNames.js';

const TOWN = { name: 'Orderby', tier: 'village', config: { culture: 'norse', terrainType: 'coastal', tradeRouteAccess: 'road', _seed: 'a-secret-seed' },
  npcs: [{ name: 'Mira Vale' }, { name: 'Bo Ash' }], institutions: [{ name: 'Old Mill' }], powerStructure: { factions: [{ faction: 'The Quiet Hand' }] } };
const code = (/** @type {string} */ words) => suggestionCode(words, namesOf(TOWN));
const line = (/** @type {string} */ words, /** @type {string} */ puts) => ({ words, ...(puts ? { puts } : {}) });
const held = (/** @type {string} */ now, /** @type {any} */ more = {}) => () => ({ was: 'Old words.', now, ...more });
beforeEach(() => { sent.events.length = 0; sent.fails = false; });

/** A page on which one field was opened, with three lines shown. */
function visit() {
  const keeper = suggestionTally('founding');
  keeper.show('reason', 'founding_reason', [line('A salt road.'), line('A ford.'), line('A mill.')], 'Old words.', TOWN);
  return keeper;
}
const only = () => { expect(sent.events).toHaveLength(1); expect(sent.events[0][0]).toBe(EVENTS.SUGGESTIONS_SEEN); return sent.events[0][1]; };

describe('the code of a line', () => {
  test('eleven small letters and digits, the same whoever is named in it, however the marks are written, in a village and in a city', () => {
    expect(code('Mira Vale owes Bo Ash money.')).toMatch(/^[a-z0-9]{11}$/);
    expect(new Set([code('Mira Vale owes Bo Ash money.'), code('Bo Ash owes Mira money'), suggestionCode('{a} owes {b} money.')]).size).toBe(1);
    expect(code('The Quiet Hand\u2019s seat in this village')).toBe(suggestionCode("{form's} seat in this city"));
    expect(code('A salt road.')).not.toBe(code('A salt mine.'));
  });
  test('words of any kind as a code, and a name of the catalogue', () => {
    expect([asCode('goal-short'), asCode('initialChallenge'), nameCode("Healer's House (small)"), nameCode('x'.repeat(90)).length]).toEqual(['goal_short', 'initial_challenge', 'healer_s_house_small', 64]);
  });
});

describe('the page\'s end', () => {
  test('a line pressed and saved is kept: those shown, those tried, the one kept, and the settlement\'s closed lists', () => {
    const keeper = visit();
    keeper.press('reason', 'A ford.'); keeper.press('reason', 'A mill.'); keeper.again('reason');
    keeper.end(true, held('A mill.'), TOWN);
    const e = only();
    expect(e).toMatchObject({ field: 'founding_reason', page: 'founding', tried: [code('A ford.'), code('A mill.')], kept: [code('A mill.')], end: 'kept', again: 1, size: 'village', culture: 'norse', crises: [] });
    expect([...e.shown].sort()).toEqual([code('A salt road.'), code('A ford.'), code('A mill.')].sort());
  });
  test('own words saved, the words it had, and a page left with a change and without one', () => {
    for (const [saved, now, end] of /** @type {const} */ ([[true, 'Something of my own.', 'own'], [true, 'Old words.', 'unchanged'], [false, 'Old words.', 'unchanged'], [false, 'A ford.', 'cancelled'], [false, 'Something of my own.', 'cancelled']])) {
      sent.events.length = 0;
      visit().end(saved, held(now), TOWN);
      expect(only(), `${saved} ${now}`).toMatchObject({ end, kept: [] });
    }
  });
  test('words the forge would write again are no words of the maker\'s', () => {
    visit().end(true, held('The forge says so.', { given: 'The forge says so.' }), TOWN);
    expect(only().end).toBe('unchanged');
  });
  test('a line that brings more than this field\'s words is kept by what it lays here', () => {
    const keeper = suggestionTally('event');
    keeper.show('description', 'event_description', [line('The Flood: The river rose.', 'The river rose.')], '', TOWN);
    keeper.end(true, () => ({ was: '', now: 'The river rose.' }), TOWN);
    expect(only().kept).toEqual([code('The Flood: The river rose.')]);
  });
  test('once, whatever is asked after it; nothing for a page with no field opened, or a field with no line', () => {
    const keeper = visit();
    keeper.end(true, held('A ford.'), TOWN); keeper.end(false, held('A mill.'), TOWN);
    keeper.show('late', 'x', [line('Late.')], '', TOWN);
    expect(sent.events).toHaveLength(1);
    suggestionTally('founding').end(true, held('x'), TOWN);
    const none = suggestionTally('founding');
    none.show('reason', 'founding_reason', [], '', TOWN);
    none.end(true, held('x'), TOWN);
    expect(sent.events).toHaveLength(1);
  });
  test('sixty codes at the most, those tried and kept among them', () => {
    const keeper = suggestionTally('founding');
    const words = Array.from({ length: 90 }, (_, i) => `Line ${i} of many.`);
    keeper.show('reason', 'founding_reason', words.map((w) => line(w)), '', TOWN);
    for (const w of words) keeper.press('reason', w);
    keeper.end(true, () => ({ was: '', now: words[89] }), TOWN);
    const e = only();
    expect([e.shown.length, e.tried.length <= 60, new Set(e.shown).size]).toEqual([60, true, 60]);
    expect(e.shown).toContain(e.kept[0]);
    expect(e.tried.filter((/** @type {string} */ c) => !e.shown.includes(c))).toEqual([]);
  });
});

test('no word, no name and no seed is in an event', () => {
  const keeper = visit();
  keeper.end(true, held('Mira Vale of Orderby keeps my own secret.'), { ...TOWN, config: { ...TOWN.config, culture: 'the Valefolk', terrainType: 'Mira’s marsh' } });
  pickedNames('institution', [PICKED_CODE.institution('Mira’s Own Tavern')], [], TOWN);
  expect(sent.events).toHaveLength(2);
  expect(JSON.stringify(sent.events)).not.toMatch(/mira|vale|orderby|secret|salt|ford|mill|old words|seed|marsh/i); // anchored: two events are found one line above
});

test('nothing throws, whatever the settlement is, and where an event cannot be sent', () => {
  sent.fails = true;
  const keeper = visit();
  expect(() => keeper.end(true, held('A ford.'), TOWN)).not.toThrow();
  expect(() => pickedNames('good', ['iron'], [], TOWN)).not.toThrow();
  sent.fails = false;
  for (const odd of [null, undefined, {}, { npcs: 'none', config: 3, powerStructure: { factions: [null, 7] } }]) {
    const k = suggestionTally('x');
    expect(() => { k.show('a', 'a', [line('One.')], '', odd); k.press('b', 'nothing'); k.end(true, () => { throw new Error('gone'); }, odd); countPicked(odd, /** @type {any} */ (null)); }).not.toThrow();
  }
});

describe('the names a Save adds and removes', () => {
  const counted = (/** @type {any[]} */ changes) => { countPicked(TOWN, changes); return sent.events.map(([name, e]) => { expect(name).toBe(EVENTS.NAMES_PICKED); return [e.kind, e.added, e.removed]; }); };
  test('a catalogue name by its code, one typed or of custom content as "other"; one event for each kind', () => {
    expect(counted([{ kind: 'add-institution', name: 'Town watch' }, { kind: 'add-institution', name: 'Mira’s Own Tavern' }, { kind: 'remove-institution', name: 'Garrison' }, { kind: 'add-crisis', type: 'famine' }, { kind: 'add-crisis', type: 'my_doom' }]))
      .toEqual([['institution', ['town_watch', 'other'], ['garrison']], ['crisis', ['famine', 'other'], []]]);
  });
  test('goods sold and bought alike; every good the page lists has its own code, one of custom content is "other"', () => {
    const listed = [...goodsUniverse().map((g) => g.label), ...importChoices()];
    expect(listed.length).toBeGreaterThan(100);
    expect(listed.filter((label) => PICKED_CODE.good(label) !== nameCode(label.replace(/ \((?:transit|naval route only|taxed by occupation)\)$/, '')))).toEqual([]);
    expect(counted([{ kind: 'add-export', label: listed[0] }, { kind: 'remove-import', label: 'Mira’s jam' }])).toEqual([['good', [PICKED_CODE.good(listed[0])], ['other']]]);
  });
  test('of several rulers chosen the last one stands; a government named by hand is "other"; names of powers are not counted; no change, no event', () => {
    expect(counted([{ kind: 'choose-ruler', power: 'Mira’s Friends' }, { kind: 'choose-ruler', power: 'Merchant Guilds' }, { kind: 'rename-government', name: 'Mira’s Rule' }, { kind: 'rename-powers', names: {} }]).map(([kind, added]) => [kind, added]))
      .toEqual([['ruler', ['merchant_guilds']], ['government', ['other']]]);
    sent.events.length = 0;
    expect(counted([])).toEqual([]);
  });
});
