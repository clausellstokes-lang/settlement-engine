/**
 * typedByMaker.test.js: WHICH WORDS OF A SAVED SETTLEMENT ITS MAKER TYPED (the owner's order of 2026-12-26), held through the one door and by the
 * one function that answers for a whole settlement.
 *
 * The guarantee: words are the maker's typing where they are neither what the forge wrote there nor a line suggested there, names and all marks
 * aside. A name alone, a suggestion, a colour and an addition made of the site's own choices never are. The fact goes with the words: put back, or
 * another choice in their place, and it is gone; a new name in them moves nothing; whoever is kept at a new forging keeps it.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { personAttributeOptions } from '../../../src/domain/townEdit/personAttribute.js';
import { ENTRY_KEYS, readEdit } from '../../../src/domain/editKit/editEntry.js';
import { isTyped, typedAfterForging, typedParts, rumourTypedAddress, ownThingAddress } from '../../../src/domain/editKit/typedByMaker.js';
import { cardPartAddress } from '../../../src/domain/editKit/partFields.js';
import { readyRumoursOf, townRumorWordsOf } from '../../../src/domain/rumors/rumorWords.js';
import { townRumorsOf } from '../../../src/domain/rumors/townRumors.js';
import { toPublicSafe } from '../../../src/domain/display/publicSafe.js';
import { frozenSave, forgeTowns } from '../townEdit/townEditTowns.js';

/** @type {any} */
let town;
beforeAll(() => { town = forgeTowns()[5].settlement; }, 120_000);

/** One change through the door. @param {any} s @param {any} change @returns {any} the settlement it leaves */
function step(s, change) {
  const done = /** @type {any} */ (applyTownChange(frozenSave(s), change));
  expect(done.ok, done.code).toBe(true);
  return done.town.settlement;
}
const line = (/** @type {string} */ id, /** @type {any} */ more) => ({ kind: 'set-person-attribute', id, ...more });
const parts = (/** @type {any} */ s, /** @type {any} */ edits = [], /** @type {any} */ shown = null) => Object.fromEntries([...typedParts({ settlement: s, dossier_edits: edits }, shown)].map(([at, of]) => [at, [...of]]));
const at = (/** @type {any} */ s, /** @type {string} */ id) => String(cardPartAddress('npc', s.npcs.find((/** @type {any} */ p) => p.id === id)));
/** Somebody with a hook of the forge's and more than two others offered. */
const hooked = () => town.npcs.find((/** @type {any} */ p) => p.plotHooks?.[0] && (personAttributeOptions(town, p.id, 'hook').options || []).length > 2);
const ENTRY = { part: 'part:history.founding', field: ['reason'], html: '<b>Built on a dare.</b>', font: 'lora', size: 'body', ink: 'ink' };

describe('what typing is', () => {
  const NAMES = ['Ada Brook', 'Ada', 'Brook', 'The Eel Weir'];
  test('neither the forged words nor a suggested line, by letters alone and with each name one sign', () => {
    const known = ['It was built by Ada Brook.', 'The Eel Weir holds the ford.'];
    expect(isTyped('it was  built by Brook', known, NAMES)).toBe(false);
    expect(isTyped('Ada holds the ford!', known, NAMES)).toBe(false);
    expect(isTyped('Ada holds the old ford.', known, NAMES)).toBe(true);
  });
  test('no words and a name alone are none', () => {
    expect(isTyped('', [], NAMES)).toBe(false);
    expect(isTyped(' ... ', [], NAMES)).toBe(false);
    expect(isTyped('Ada Brook', [], NAMES)).toBe(false);
  });
});

describe('an entry of the list beside the record', () => {
  test('`typed` is one of its keys, there only where it is so', () => {
    expect(ENTRY_KEYS.typed).toBe('typed');
    expect(readEdit({ ...ENTRY, typed: true })).toEqual({ ...ENTRY, typed: true });
    for (const no of [{}, { typed: false }, { typed: 'true' }, { typed: 1 }]) expect(Object.keys(/** @type {any} */ (readEdit({ ...ENTRY, ...no })))).not.toContain('typed');
  });
  test('it is answered for by its part and its field; not where it names an event, holds no words or stands on nothing', () => {
    const event = { ...ENTRY, part: String(cardPartAddress('event', town.history.historicalEvents[0])), typed: true };
    expect(parts(town, [{ ...ENTRY, typed: true }, { ...event, field: ['description'] }])).toEqual({ [ENTRY.part]: ['reason'], [event.part]: ['description'] });
    expect(parts(town, [ENTRY, { ...event, field: ['name'] }, { ...ENTRY, typed: true, html: '<p> </p>' }, { ...ENTRY, typed: true, field: ['nothing'] }, { ...event, part: 'card:event:gone' }])).toEqual({});
  });
});

describe('a person\'s lines', () => {
  test('typed; a suggestion taken; a suggestion changed by hand; the marks of one changed; put back; emptied', () => {
    const p = hooked();
    const [first, second] = personAttributeOptions(town, p.id, 'hook').options;
    const hook = (/** @type {any} */ s, /** @type {any} */ more) => step(s, line(p.id, { attribute: 'hook', ...more }));
    const mine = { [at(town, p.id)]: ['plotHooks.0'] };
    const typed = hook(town, { typed: 'Wants the bell found before the frost.' });
    expect(parts(typed)).toEqual(mine);
    const taken = hook(town, { value: first });
    expect(parts(taken)).toEqual({});
    expect(parts(hook(taken, { typed: `${first} So they say.` }))).toEqual(mine);
    expect(parts(hook(taken, { typed: first.replace(/[.]$/, '!').toUpperCase() }))).toEqual({});
    expect(parts(hook(typed, { typed: p.plotHooks[0] })), 'the forged words put back').toEqual({});
    expect(parts(hook(typed, { value: second })), 'a suggestion in their place').toEqual({});
    expect(parts(hook(typed, { typed: '' }))).toEqual({});
    expect(hook(typed, { value: second }).dmNotes, 'and no empty shell is left').toBeUndefined();
  });
  test('each line answers for itself, and one that moves by another is typed no more', () => {
    const p = town.npcs.find((/** @type {any} */ n) => n.goal?.short && n.secret?.what && n.presentation?.behaviour);
    let s = step(town, line(p.id, { attribute: 'goal', part: 'short', typed: 'Sell the boat by midsummer' }));
    s = step(s, line(p.id, { attribute: 'secret', typed: 'Buried a stranger under the smokehouse' }));
    s = step(s, line(p.id, { attribute: 'presentation', typed: 'Laughs before the joke is out' }));
    s = step(s, line(p.id, { attribute: 'temperament', part: 'flaw', typed: 'counts spoons' }));
    expect(parts(s)[at(s, p.id)].sort()).toEqual(['goal.short', 'personality.flaw', 'presentation.behaviour', 'secret.what']);
    const [other] = personAttributeOptions(s, p.id, 'goal', { part: 'short' }).options;
    s = step(s, line(p.id, { attribute: 'goal', part: 'short', value: other }));
    expect(parts(s)[at(s, p.id)].sort()).toEqual(['personality.flaw', 'presentation.behaviour', 'secret.what']);
  });
  test('a line of single words is typed only where one of them is offered nowhere', () => {
    const p = hooked();
    const [a, b] = personAttributeOptions(town, p.id, 'temperament', { part: 'temperament' }).options;
    const trait = (/** @type {any} */ s, /** @type {string} */ words) => step(s, line(p.id, { attribute: 'temperament', part: 'temperament', typed: words }));
    expect(parts(trait(town, `${a}, ${b}`))).toEqual({});
    const own = trait(town, `${a}, fond of eels`);
    expect(parts(own)).toEqual({ [at(town, p.id)]: ['personality.dominant'] });
    expect(parts(trait(own, a))).toEqual({});
  });
  test('a new name never sets it, and a new name in typed words moves nothing', () => {
    const [p, other] = town.npcs.filter((/** @type {any} */ n) => n.plotHooks?.[0]);
    expect(parts(step(town, line(p.id, { attribute: 'name', value: 'Quenna Ashlock' })))).toEqual({});
    const typed = step(town, line(p.id, { attribute: 'hook', typed: `Owes ${other.name} a cow.` }));
    const renamed = step(typed, line(other.id, { attribute: 'name', value: 'Quenna Ashlock' }));
    expect(renamed.npcs.find((/** @type {any} */ n) => n.id === p.id).plotHooks[0]).toBe('Owes Quenna Ashlock a cow.');
    expect(parts(renamed)).toEqual({ [at(renamed, p.id)]: ['plotHooks.0'] });
  });
  test('a new forging: the line goes with whoever is kept, under the id they have then, and with nobody else', () => {
    const [p, q] = town.npcs;
    const s = step(step(town, line(p.id, { attribute: 'secret', typed: 'Keeps two ledgers' })), line(q.id, { attribute: 'secret', typed: 'Cannot read' }));
    const after = typedAfterForging(s, { preserved: [{ id: 'npc_9', fromId: p.id }] });
    expect(Object.keys(/** @type {any} */ (after.dmNotes).typed)).toEqual(['npc_9']);
    expect(typedAfterForging(s, null)).toEqual({ dmNotes: undefined });
    expect(typedAfterForging(town, null), 'nothing typed, nothing moved').toEqual({});
  });
});

describe('what the maker adds', () => {
  test('a person of the site\'s choices alone has none, whatever they are called; a role in the maker\'s own words is typed', () => {
    const plain = step(town, { kind: 'add-person', role: 'the fishmonger', institution: null, name: 'Hilde Brook' });
    expect(parts(plain)).toEqual({});
    const own = step(town, { kind: 'add-person', role: 'Keeper of the eel weir', roleTyped: true, institution: null, name: 'Hilde Brook' });
    expect(parts(own)).toEqual({ [at(own, own.npcs.at(-1).id)]: ['role'] });
    expect(parts(step(own, { kind: 'remove-person', id: own.npcs.at(-1).id }))).toEqual({});
  });
  test('an institution, a crisis and a good are chosen, never typed', () => {
    for (const change of [{ kind: 'add-crisis', type: 'famine' }, { kind: 'add-institution', name: 'Apothecary' }]) {
      const done = /** @type {any} */ (applyTownChange(frozenSave(town), change));
      if (done.ok) expect(parts(done.town.settlement), change.kind).toEqual({});
    }
  });
  const rumours = (/** @type {any} */ s, /** @type {any} */ of) => step(s, { kind: 'edit-rumours', rumours: { edits: {}, added: [], ...of } });
  test('a rumour: a suggested one is none, its words changed by hand are, and its truth for itself', () => {
    const id = 'rumour.own.a1';
    const at1 = rumourTypedAddress(id);
    const [ready] = readyRumoursOf(town);
    const taken = rumours(town, { added: [{ id, words: ready.words, truth: ready.truth }] });
    expect(parts(taken)).toEqual({});
    expect(parts(rumours(taken, { added: [{ id, words: `${ready.words} Or so I heard.`, truth: ready.truth }] }))).toEqual({ [at1]: ['words'] });
    expect(parts(rumours(taken, { added: [{ id, words: ready.words, truth: 'It was the goat.' }] }))).toEqual({ [at1]: ['truth'] });
    const own = rumours(town, { added: [{ id, words: 'The goat is a duke.' }] });
    expect(parts(own)).toEqual({ [at1]: ['words'] });
    expect(parts(rumours(own, { added: [{ id, words: ready.words, truth: ready.truth }] }))).toEqual({});
    expect(parts(rumours(own, { added: own.dmNotes.rumours.added.map((/** @type {any} */ a) => ({ ...a, typed: undefined, place: '' })) })), 'the page need not say it again').toEqual({ [at1]: ['words'] });
  });
  test('a rumour of the settlement\'s own: typed, then its own words put back', () => {
    const [r] = townRumorsOf(town);
    const told = /** @type {any} */ (townRumorWordsOf(town).find((w) => w.id === r.id));
    const typed = rumours(town, { edits: { [r.id]: { words: 'The well was dug twice.', truth: `${told.kind}. ${told.so}` } } });
    expect(parts(typed)).toEqual({ [rumourTypedAddress(r.id)]: ['words'] });
    expect(parts(rumours(typed, { edits: { [r.id]: { words: told.telling } } }))).toEqual({});
    expect(parts(rumours(typed, { removed: [r.id] }))).toEqual({});
  });
  test('an own type of thing made in the Compendium counts, by its card or by its name', () => {
    const s = structuredClone(town);
    Object.assign(s.institutions[0], { source: 'custom' });
    s.config.nearbyResourcesCustom = ['moon salt'];
    expect(parts(s)).toEqual({ [String(cardPartAddress('institution', s.institutions[0]))]: ['own'], [ownThingAddress('resource', 'moon salt')]: ['own'] });
  });
  test('an institution\'s own description, where the record\'s edit ledger holds one; whom it backs is no text', () => {
    const s = structuredClone(town);
    Object.assign(s.institutions[0], { desc: 'It leans to the west.', _userEdits: { desc: { value: 'It leans to the west.', originalValue: 'A house.' }, backs: { value: 'x', originalValue: 'y' } } });
    expect(parts(s)).toEqual({ [String(cardPartAddress('institution', s.institutions[0]))]: ['desc'] });
  });
});

describe('the enhanced text, and the reader', () => {
  test('where the page prints another text than the maker\'s line it is not theirs; where it prints theirs it is', () => {
    const p = hooked();
    const s = step(town, line(p.id, { attribute: 'secret', typed: 'Keeps two ledgers' }));
    const told = structuredClone(s);
    told.npcs.find((/** @type {any} */ n) => n.id === p.id).secret = { what: 'Two ledgers lie beneath the counter, and one of them lies.' };
    const founding = [{ ...ENTRY, typed: true }];
    expect(parts(s, founding, told), 'the words of the list are printed over either text').toEqual({ [ENTRY.part]: ['reason'] });
    expect(parts(s, founding, structuredClone(s))).toEqual({ [ENTRY.part]: ['reason'], [at(s, p.id)]: ['secret.what'] });
  });
  test('no reader\'s copy holds a word of it, the whole share included', () => {
    const p = hooked();
    let s = step(town, line(p.id, { attribute: 'hook', typed: 'Wants the bell found before the frost.' }));
    s = step(s, { kind: 'edit-rumours', rumours: { edits: {}, added: [{ id: 'rumour.own.a1', words: 'The goat is a duke.' }] } });
    expect(JSON.stringify(s)).toContain('"typed"');
    for (const how of [undefined, { full: true }]) {
      const copy = /** @type {any} */ (toPublicSafe(s, how));
      expect(copy.npcs.length).toBeGreaterThan(0);
      expect(JSON.stringify(copy)).not.toContain('"typed"');
      expect(copy).not.toHaveProperty('dmNotes');
    }
  });
});
