/**
 * The second pass, sheet 8, rows 772, 779 and 780: the line under "Delete ...?" names only what goes with the
 * settlements the press would delete.
 */
import { describe, test, expect } from 'vitest';
import { deleteDetails as details } from '../../src/components/settlements/deleteQuestion.js';

/** The line when each one's PDF is known not to have been bought. */
const deleteDetails = (saves) => details(saves, saves.map(() => false));

const linked = (n) => ({ settlement: { neighbourNetwork: Array.from({ length: n }, (_, i) => ({ id: i })) } });
const bare = { settlement: {} };

describe('the neighbour sentence (row 772)', () => {
  test('several with no link: no neighbour sentence', () => {
    expect(deleteDetails([bare, bare, bare])).toBe('This cannot be undone.');
  });
  test('several, one with a link: the old sentence stands', () => {
    expect(deleteDetails([bare, linked(1)])).toBe('Their neighbour links go with them. This cannot be undone.');
  });
  test('one settlement counts its links', () => {
    expect(deleteDetails([linked(2)])).toBe('Its 2 neighbour links go with it. This cannot be undone.');
    expect(deleteDetails([linked(1)])).toBe('Its neighbour link goes with it. This cannot be undone.');
    expect(deleteDetails([bare])).toBe('This cannot be undone.');
  });
});

describe('a shared settlement (row 779)', () => {
  const listed = { settlement: {}, is_public: true, public_slug: 'a' };
  const priv = { settlement: {}, visibility: 'unlisted', unlisted_slug: 'b' };
  test('one listed: its Gallery page goes too', () => {
    expect(deleteDetails([listed])).toBe('Its page in the Gallery is deleted too, with its likes and comments. This cannot be undone.');
  });
  test('one shared by private link: the link stops', () => {
    expect(deleteDetails([priv])).toBe('Its private link stops working. This cannot be undone.');
  });
  test('several, one of each', () => {
    expect(deleteDetails([listed, bare])).toBe('1 of them is in the Gallery: its page, likes and comments are deleted too. This cannot be undone.');
    expect(deleteDetails([priv, bare])).toBe('1 of them has a private link, which stops working. This cannot be undone.');
    expect(deleteDetails([priv, priv])).toBe('2 of them have private links, which stop working. This cannot be undone.');
  });
  test('the order: neighbour links, the Gallery, private links, the PDF, then the last sentence', () => {
    const linkedListed = { ...listed, ...linked(1) };
    expect(details([linkedListed, priv], [false, null])).toBe('Their neighbour links go with them. 1 of them is in the Gallery: its page, likes and comments are deleted too. 1 of them has a private link, which stops working. If you bought the PDF of one of them, your right to download it goes too. This cannot be undone.');
  });
  test('several: how many are in the Gallery', () => {
    expect(deleteDetails([listed, listed, bare])).toBe('2 of them are in the Gallery: their pages, likes and comments are deleted too. This cannot be undone.');
  });
});

describe('a bought PDF (row 780): yes, no, not known', () => {
  test('one settlement', () => {
    expect(details([bare], [true])).toBe('Your right to download its PDF goes with it. This cannot be undone.');
    expect(details([bare], [null])).toBe('If you bought its PDF, your right to download it goes too. This cannot be undone.');
    expect(details([bare], [false])).toBe('This cannot be undone.');
  });
  test('several: said unless the answer is a known "no" for each', () => {
    const said = 'If you bought the PDF of one of them, your right to download it goes too. This cannot be undone.';
    expect(details([bare, bare], [false, true])).toBe(said);
    expect(details([bare, bare], [false, null])).toBe(said);
    expect(details([bare, bare], [false, false])).toBe('This cannot be undone.');
  });
});
