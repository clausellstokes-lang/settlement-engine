/** LOOK 2, D3 and D4 (the chair's ruling of 14:24 UTC on 2026-12-21): a date with its time reads "12 Dec 2026, 15:45". */
import { describe, it, expect } from 'vitest';
import { formatTs } from '../../src/components/settlement/versionsView.js';

describe('a Versions moment', () => {
  it('reads the day form, then the 24-hour time', () => {
    expect(formatTs(new Date(2026, 11, 12, 15, 45).getTime())).toBe('12 Dec 2026, 15:45');
    expect(formatTs(new Date(2026, 8, 3, 9, 5).getTime())).toBe('3 Sep 2026, 09:05');
  });
});
