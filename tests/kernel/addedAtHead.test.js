/**
 * tests/kernel/addedAtHead.test.js — THE ORIGINAL AT THE HEAD (point 125, RANGE; the twelfth chair's ruling of 2026-11-29).
 *
 * `addedAtHead(n, added, key, idOf)` returns the added line that outranks every one of the pool's n originals in the
 * rendezvous rank (originals under the reserved ids `@0` … `@<n-1>`), else null. THIS FILE REDS WHEN: an empty added list
 * or a falsy key returns anything but null; the answer is not the stated argmax; a key moves between two added lines when
 * a third is added that does not outrank them; the share of keys an added line takes is far from k / (n + k); an added
 * line may take an original's id; the list's order changes the answer.
 */
import { describe, it, expect } from 'vitest';
import { addedAtHead, fnv1a32, mix32 } from '../../src/kernel/proseHash.js';

const idOf = (/** @type {{ id: string }} */ l) => l.id;
const score = (/** @type {string} */ key, /** @type {string} */ id) => mix32(fnv1a32(`${key}::${id}`));
const keys = Array.from({ length: 4000 }, (_, i) => `town-${i}::seat::range`);
const lines = [{ id: 'S1' }, { id: 'S2' }, { id: 'S3' }, { id: 'S4' }];

describe('addedAtHead — an added line only where it outranks every original', () => {
  it('no added line, or no key: null (the original pick stands)', () => {
    expect(addedAtHead(3, [], 'k', idOf)).toBe(null);
    expect(addedAtHead(3, null, 'k', idOf)).toBe(null);
    expect(addedAtHead(3, lines, '', idOf)).toBe(null);
    expect(addedAtHead(3, lines, null, idOf)).toBe(null);
  });

  it('is the stated argmax over the originals @0..@n-1 and the added ids', () => {
    for (const key of keys.slice(0, 500)) {
      const ids = ['@0', '@1', '@2', ...lines.map(idOf)];
      const best = ids.sort((a, b) => score(key, b) - score(key, a) || (a < b ? -1 : 1))[0];
      const got = addedAtHead(3, lines, key, idOf);
      expect(got ? got.id : best.startsWith('@') ? null : 'MISSING').toBe(best.startsWith('@') ? null : best);
    }
  });

  it('takes about k of every n + k keys', () => {
    for (const [n, k] of [[1, 1], [1, 4], [3, 4], [5, 1], [13, 4]]) {
      const taken = keys.filter((key) => addedAtHead(n, lines.slice(0, k), key, idOf)).length / keys.length;
      expect(Math.abs(taken - k / (n + k))).toBeLessThan(0.03);
    }
  });

  it('adding a line moves only the keys it outranks, and the order of the list does not matter', () => {
    for (const key of keys.slice(0, 1000)) {
      const three = addedAtHead(3, lines.slice(0, 3), key, idOf);
      const four = addedAtHead(3, lines, key, idOf);
      if (four !== three) expect(four).toBe(lines[3]);
      expect(addedAtHead(3, [...lines].reverse(), key, idOf)).toBe(four);
    }
  });

  it('an added line may not take an original\'s id', () => {
    expect(() => addedAtHead(3, [{ id: '@1' }], 'k', idOf)).toThrow(/original's id/);
  });
});
