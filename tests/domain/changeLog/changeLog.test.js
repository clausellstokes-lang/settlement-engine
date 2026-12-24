/**
 * tests/domain/changeLog/changeLog.test.js: AN ENTRY OF THE CHRONICLE AS IT IS READ BACK (CHRONICLE 1 and 2; the owner's words of 2026-12-24: "It is the
 * complete documentation of everything that was changed."): nothing is cut and no list held to a number; the same text twice is two changes; what has
 * not the form is left out and stops nothing; which kinds a change stands under; and what of an entry the table takes.
 */
import { describe, expect, it } from 'vitest';
import * as entries from '../../../src/domain/changeLog/changeLog.js';

const { CREATED_ID, KIND_OF, KINDS, kindsOf, readHead, readThings, storedEntry } = entries;
const row = (/** @type {any} */ head = {}, /** @type {any} */ over = {}) => ({ id: 'e1', at: '2026-12-24T10:00:00.000Z', kinds: ['institutions'], head: { acts: [{ act: 'add', of: 'institution', name: 'Mill' }], own: [], ...head }, ...over });

describe('nothing is cut, and nothing falls away', () => {
  it('no limit of lines, of cards, of letters or of an hour stands in the entry\'s own module', () => {
    expect(Object.keys(entries).filter((name) => /MOST|MAX|LIMIT|SAME_TEXT|withEntry|joinLogs|olderGone/.test(name))).toEqual([]);
    expect(Object.keys(entries)).toContain('readHead');
  });
  it('a sentence with a thousand names, a line with two hundred thousand letters and a thousand things are read back whole', () => {
    const acts = Array.from({ length: 1000 }, (_, i) => ({ act: 'add', of: 'institution', name: `House ${i} ${'x'.repeat(400)}` }));
    const long = 'word '.repeat(40_000);
    const head = readHead(row({ acts, own: [{ label: long, was: long, now: `${long}.` }], more: { added: acts.map((a) => a.name) } }));
    expect(head?.acts).toEqual(acts);
    expect(head?.own).toEqual([{ label: long, was: long, now: `${long}.` }]);
    expect(head?.more?.added).toHaveLength(1000);
    const things = Array.from({ length: 1000 }, (_, i) => ({ op: 'remove', page: 'npcs', name: `P${i}`, lines: Array.from({ length: 50 }, (_x, k) => ({ was: `${k} ${long.slice(0, 5000)}` })) }));
    expect(readThings(things)).toEqual(things);
  });
});

describe('a stored entry is not trusted', () => {
  it('what is no entry is none', () => {
    for (const v of [null, undefined, 7, 'x', [], {}, { id: 'x' }, row({}, { at: 'never' }), row({}, { id: '' })]) expect(readHead(v)).toBeNull();
    for (const v of [null, undefined, 7, 'x', {}, { length: 3 }]) expect(readThings(v)).toEqual([]);
  });
  it('an act without the form is left out and the rest stands', () => {
    const good = { act: 'add', of: 'institution', name: 'Mill' };
    const read = readHead(row({ acts: [good, null, 'x', { act: 'burn', of: 'institution', name: 'X' }, { act: 'add', of: 'constructor' }, { act: 'add' }, { ...good, html: '<b>x</b>', n: 'many', fields: ['a', 4] }] }));
    expect(read?.acts).toEqual([good, { ...good, fields: ['a'] }]);
  });
  it('no key it does not know, no kind it does not know, no line without words', () => {
    expect(readHead(row({ else: 1, own: [{ label: 'Flaw' }, { label: 'Flaw', was: 'greedy', now: 7 }, { now: 'proud', op: 'burn', src: 'x' }], more: { changed: [{ page: 'power', n: 0 }, { page: 'power', n: 2 }], other: 1 }, missed: ['economics', 3] }, { kinds: ['people', 'x'] }))).toEqual({
      id: 'e1', at: '2026-12-24T10:00:00.000Z', kinds: ['people'], acts: [{ act: 'add', of: 'institution', name: 'Mill' }], own: [{ label: 'Flaw', was: 'greedy' }, { now: 'proud' }], more: { changed: [{ page: 'power', n: 2 }] }, missed: ['economics'] });
    expect(readThings([{ op: 'burn', page: 'npcs' }, { op: 'add' }, { op: 'add', page: 'npcs', html: 'x', lines: [{ now: 'a' }, 'x'] }])).toEqual([{ op: 'add', page: 'npcs', lines: [{ now: 'a' }] }]);
  });
});

describe('the kinds', () => {
  it('every sort of change stands under one of them, a change of several under each, in the choice\'s order, with what came beside it', () => {
    expect([...new Set(Object.values(KIND_OF))].sort()).toEqual([...KINDS].sort());
    const act = (/** @type {any} */ of) => ({ of });
    expect(kindsOf([act('person'), act('institution'), act('person')], ['powers'])).toEqual(['institutions', 'powers', 'people']);
    expect(['conflict', 'tie', 'link', 'resource', 'town', 'event', 'tension', 'narration', 'eye', 'version'].map((of) => kindsOf([act(of)])[0])).toEqual(['powers', 'people', 'settlement', 'settlement', 'settlement', 'history', 'history', 'texts', 'sharing', 'versions']);
  });
});

it('the table takes the head apart from what an entry opens to', () => {
  const entry = /** @type {any} */ ({ id: CREATED_ID, at: 'A', kinds: ['settlement'], acts: [{ act: 'add', of: 'settlement' }], own: [{ now: 'Forged on the Create page.' }] });
  expect(storedEntry({ ...entry, things: [] })).toEqual({ id: 'created', at: 'A', kinds: ['settlement'], head: { acts: entry.acts, own: entry.own }, things: [] });
  expect(storedEntry({ ...entry, things: undefined }).things).toBeNull();
});
