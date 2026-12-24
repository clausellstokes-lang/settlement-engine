/**
 * tests/domain/changeLog/changeLog.test.js: THE MAKER'S CHANGE LOG AS IT IS KEPT (CHRONICLE 1, F 3): the two limits and what goes first; the same text again
 * within the hour; two copies joined; and the one reader over a log that is broken, foreign or huge.
 */
import { describe, expect, it } from 'vitest';
import { CARDS_MOST, joinLogs, LOG_MOST, LOG_SIZE_MOST, olderGone, readChangeLog, SAME_TEXT_MS, withEntry } from '../../../src/domain/changeLog/changeLog.js';

const T0 = Date.parse('2026-12-23T10:00:00.000Z');
const at = (/** @type {number} */ ms) => new Date(T0 + ms).toISOString();
const line = (/** @type {number} */ i, /** @type {any} */ rest = {}) => ({ id: `e${i}`, at: at(i * 1000), kinds: ['institutions'], acts: [{ act: 'add', of: 'institution', name: `House ${i}` }], ...rest });
const card = (/** @type {string} */ name) => ({ of: 'person', name, lines: [{ label: 'Wants', words: 'Peace.' }] });
const words = (/** @type {number} */ i, /** @type {number} */ ms, /** @type {string} */ part) => ({ id: `w${i}`, at: at(ms), kinds: ['texts'], acts: [{ act: 'change', of: 'words', part, on: 'place', name: 'Founding' }] });
const lay = (/** @type {any[]} */ entries) => entries.reduce((list, e) => withEntry(list, e), /** @type {any[]} */ ([]));

describe('the limits', () => {
  it(`keeps the last ${LOG_MOST} changes, the oldest going first, and says that older ones have gone`, () => {
    const full = lay(Array.from({ length: LOG_MOST }, (_, i) => line(i)));
    expect([full.length, olderGone(full)]).toEqual([LOG_MOST, false]);
    const over = lay(Array.from({ length: LOG_MOST + 3 }, (_, i) => line(i)));
    expect([over.length, over[0].id, over.at(-1).id, olderGone(over)]).toEqual([LOG_MOST, 'e3', `e${LOG_MOST + 2}`, true]);
    expect(olderGone(readChangeLog(JSON.parse(JSON.stringify(over))))).toBe(true);
  });
  it(`keeps the last ${CARDS_MOST} deleted cards; a card goes before its line`, () => {
    const list = lay(Array.from({ length: CARDS_MOST + 5 }, (_, i) => line(i, { cards: [card(`P${i}`)] })));
    expect(list).toHaveLength(CARDS_MOST + 5);
    expect(list.filter((e) => e.cards)).toHaveLength(CARDS_MOST);
    expect(list.slice(0, 5).some((e) => e.cards)).toBe(false);
    expect(olderGone(list)).toBe(false);
  });
});

describe('the whole size', () => {
  const lettersOf = (/** @type {any} */ list) => JSON.stringify(list).length;
  const big = (/** @type {number} */ n) => ({ of: 'person', name: `P${n}`, lines: Array.from({ length: 10 }, () => ({ words: 'x'.repeat(4000) })) });
  it('is never reached by a full log of the longest plain lines and cards measured', () => {
    const longest = { of: 'person', name: 'Josefine Kern', lines: [{ words: 'x'.repeat(1430) }] };
    const full = lay(Array.from({ length: LOG_MOST }, (_, i) => line(i, { acts: [{ act: 'change', of: 'words', name: 'x'.repeat(100), part: `${'x'.repeat(40)}${i}`, on: 'card' }], ...(i >= LOG_MOST - CARDS_MOST ? { cards: [longest] } : {}) })));
    expect([full.length, full.filter((e) => e.cards).length, olderGone(full)]).toEqual([LOG_MOST, CARDS_MOST, false]);
    expect(lettersOf(full)).toBeLessThan(LOG_SIZE_MOST);
  });
  it('lets the oldest lines go first, with their cards, and says so, as a line is written and as a log is read', () => {
    const lines = Array.from({ length: 6 }, (_, i) => line(i, { cards: [big(i)] }));
    for (const list of [lay(lines), readChangeLog(lines), joinLogs(/** @type {any} */ (lines), [])]) {
      expect(list.map((e) => [e.id, e.cards?.length, !!e.older])).toEqual([['e4', 1, true], ['e5', 1, false]]);
      expect(lettersOf(list)).toBeLessThanOrEqual(LOG_SIZE_MOST);
    }
  });
  it('lets the first cards of the newest line go where that line alone is over it, and keeps the line', () => {
    const list = lay([line(1, { cards: [1, 2, 3, 4].map(big), along: { added: ['A'] } })]);
    expect(list.map((e) => [e.id, e.cards?.map((c) => c.name), e.along])).toEqual([['e1', ['P3', 'P4'], { added: ['A'] }]]);
    expect(lettersOf(list)).toBeLessThanOrEqual(LOG_SIZE_MOST);
  });
});

describe('the same text again', () => {
  it('takes the new time within the hour, and is a line of its own after it, on another part, or with a change between', () => {
    expect(lay([words(1, 0, 'a'), words(2, SAME_TEXT_MS - 1, 'a')])).toEqual([{ ...words(1, 0, 'a'), at: at(SAME_TEXT_MS - 1) }]);
    expect(lay([words(1, 0, 'a'), words(2, SAME_TEXT_MS, 'a')])).toHaveLength(2);
    expect(lay([words(1, 0, 'a'), words(2, 1000, 'b')])).toHaveLength(2);
    expect(lay([words(1, 0, 'a'), line(1), words(2, 2000, 'a')])).toHaveLength(3);
    expect(lay([line(1), { ...line(1), id: 'other', at: at(1500) }])).toHaveLength(2);
  });
  it('holds for the notes, whichever of the two was written', () => {
    const notes = (/** @type {number} */ i, /** @type {string} */ field) => ({ id: `n${i}`, at: at(i * 1000), kinds: ['texts'], acts: [{ act: 'change', of: 'notes', fields: [field] }] });
    expect(lay([notes(1, 'dmNotes'), notes(2, 'aiGuidance')])).toEqual([{ ...notes(1, 'dmNotes'), at: at(2000), acts: [{ act: 'change', of: 'notes', fields: ['aiGuidance', 'dmNotes'] }] }]);
  });
});

describe('two copies joined', () => {
  it('loses no line of either, holds each once, by time', () => {
    const [a, b, c] = [line(1), line(2), line(3)];
    expect(joinLogs(/** @type {any} */ ([a, c]), /** @type {any} */ ([a, b])).map((e) => e.id)).toEqual(['e1', 'e2', 'e3']);
    expect(joinLogs(/** @type {any} */ ([a]), /** @type {any} */ ([{ ...b, older: true }]))[0]).toMatchObject({ id: 'e1', older: true });
  });
});

describe('a stored log is not trusted', () => {
  it('anything that is no list is an empty log', () => {
    for (const v of [null, undefined, 7, 'x', {}, { length: 3 }]) expect(readChangeLog(v)).toEqual([]);
  });
  it('drops what has not the form and keeps the rest', () => {
    const good = line(1);
    const bad = [null, 'text', 4, [], {}, { id: 'x' }, line(2, { at: 'never' }), line(3, { id: '' }), line(4, { acts: [] }), line(5, { acts: [{ act: 'burn', of: 'institution', name: 'X' }] }),
      line(6, { acts: [{ act: 'add', of: 'constructor', name: 'X' }] }), line(7, { acts: [{ act: 'add', of: 'institution' }] }), line(8, { acts: [{ act: 'rename', of: 'power', name: 'X' }] }),
      line(9, { acts: [{ act: 'remove', of: 'tie', name: 'A' }] }), { ...good }];
    expect(readChangeLog([good, ...bad])).toEqual([good]);
  });
  it('drops a line dated more than a day ahead of now, and no other', () => {
    const ahead = (/** @type {number} */ hours) => new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
    expect(readChangeLog([line(1), line(2, { at: ahead(23) }), line(3, { at: ahead(25) }), line(4, { at: '9999-01-01T00:00:00.000Z' })]).map((e) => e.id)).toEqual(['e1', 'e2']);
  });
  it('keeps the two lines that are said without a name, and no name in them', () => {
    const read = readChangeLog([line(1, { acts: [{ act: 'remove', of: 'destroyed', name: 'Quietword' }] }), line(2, { acts: [{ act: 'remove', of: 'link', n: 2, name: 'Quietword' }] }), line(3, { acts: [{ act: 'add', of: 'link' }] })]);
    expect(read.map((e) => [e.kinds, e.acts])).toEqual([[[], [{ act: 'remove', of: 'destroyed' }]], [[], [{ act: 'remove', of: 'link', n: 2 }]]]);
  });
  it('keeps no key it does not know, and no kind it is told', () => {
    const [read] = readChangeLog([line(1, { html: '<b>x</b>', kinds: ['people', 'x'], cards: [{ ...card('P'), src: 'x' }], along: { added: ['A', 4], ruler: { was: 'x' }, else: ['y'] } })]);
    expect(read).toEqual({ ...line(1), cards: [card('P')], along: { added: ['A'] } });
  });
  it('caps every length', () => {
    const long = 'a'.repeat(100_000);
    const huge = Array.from({ length: 3 }, (_, i) => line(i, { acts: Array.from({ length: 500 }, () => ({ act: 'add', of: 'institution', name: long })), cards: Array.from({ length: 200 }, () => ({ of: 'person', name: long, lines: Array.from({ length: 300 }, () => ({ label: long, words: long })) })) }));
    // all three are far over the whole size: the newest line alone stands, without its cards
    const read = readChangeLog(huge);
    expect(read.map((e) => [e.id, e.cards, e.older])).toEqual([['e2', undefined, true]]);
    expect(JSON.stringify(read[0].acts).length).toBeLessThan(25_000);
    const one = readChangeLog([line(1, { cards: [{ of: 'person', name: long, lines: [{ label: long, words: long }] }] })]);
    expect(one[0].cards?.map((c) => [c.name.length, c.lines[0].label?.length, c.lines[0].words.length])).toEqual([[300, 80, 4000]]);
    expect(readChangeLog(Array.from({ length: 5000 }, (_, i) => line(i)))).toHaveLength(LOG_MOST);
  });
});
