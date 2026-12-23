/**
 * everyRow.test.js: the helper runs every row, names each one that fails, waits for promises in turn, and refuses an empty table.
 */
import { describe, expect, it } from 'vitest';
import { everyRow } from './everyRow.js';

describe('everyRow', () => {
  it('hands a list on as parameters and any other row as one', () => {
    /** @type {unknown[]} */ const seen = [];
    everyRow([[1, 'a'], { b: 2 }, 'c'], (...row) => { seen.push(row); });
    expect(seen).toEqual([[1, 'a'], [{ b: 2 }], ['c']]);
  });

  it('runs the rows after a failing one, and names every row that failed', () => {
    /** @type {number[]} */ const seen = [];
    expect(() => everyRow([1, 2, 3, 4], (n) => { seen.push(n); expect(n % 2, 'odd').toBe(1); })).toThrow(/^2 of 4 rows failed\n2: odd[\s\S]*\n4: odd/);
    expect(seen).toEqual([1, 2, 3, 4]);
  });

  it('waits for a promise, takes the rows in turn, and fails where one of them fails', async () => {
    /** @type {string[]} */ const seen = [];
    const slow = async (/** @type {string} */ s) => { seen.push(`in ${s}`); await new Promise((r) => { setTimeout(r, 5); }); seen.push(`out ${s}`); if (s === 'b') throw new Error('no b'); };
    await expect(everyRow(['a', 'b', 'c'], slow)).rejects.toThrow('1 of 3 rows failed\nb: no b');
    expect(seen).toEqual(['in a', 'out a', 'in b', 'out b', 'in c', 'out c']);
    await expect(everyRow(['a', 'c'], slow)).resolves.toBeUndefined();
  });

  it('runs the hooks of the file between two rows, never before the first or behind the last', async () => {
    /** @type {string[]} */ const seen = [];
    everyRow(['a', 'b', 'c'], (s) => { seen.push(s); if (s === 'a') return; }, () => { seen.push('-'); });
    expect(seen.join(' ')).toBe('a - b - c');
    /** @type {string[]} */ const late = [];
    await everyRow(['a', 'b'], (s) => { late.push(s); }, async () => { await Promise.resolve(); late.push('-'); });
    expect(late.join(' ')).toBe('a - b');
    expect(() => everyRow([1, 2], () => {}, () => { throw new Error('not cleared'); })).toThrow('1 of 2 rows failed\n2: not cleared');
  });

  it('refuses a table without a row', () => { expect(() => everyRow([], () => {})).toThrow('holds no row'); });
});
