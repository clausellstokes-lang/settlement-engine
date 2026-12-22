/**
 * The second pass, sheet 8, rows 772, 779 and 780: the line under "Delete ...?" names only what goes with the
 * settlements the press would delete.
 */
import { describe, test, expect } from 'vitest';
import { deleteDetails } from '../../src/components/settlements/deleteQuestion.js';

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
  test('several: how many are in the Gallery', () => {
    expect(deleteDetails([listed, listed, bare])).toBe('2 of them are in the Gallery: their pages, likes and comments are deleted too. This cannot be undone.');
  });
});

describe('a bought PDF (row 780)', () => {
  test('one settlement says its download goes too', () => {
    expect(deleteDetails([bare], true)).toBe('Your right to download its PDF goes with it. This cannot be undone.');
  });
});
