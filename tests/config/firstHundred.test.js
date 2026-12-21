/**
 * firstHundred.test.js — the R-29 THE FIRST HUNDRED guard.
 *
 * The load-bearing pin is CLAIMS-PARITY: the roll ships EMPTY and carries only real,
 * named, opted-in people. No placeholder names, ever. Also pins the cohort cap, the
 * validity filter, and that this cohort is DISTINCT from the thirty Founder seats.
 *
 * RE-AIMED (HUNDRED 1, the owner's order of 2026-12-21: "For the first 100 it requires them to
 * sign in." and "And it shows the avatars and names."): the roll is the server's (migration
 * 228), and the hand list left the config. OLD: FIRST_HUNDRED is [] and the helpers' defaults
 * read it. NEW: the config exports no hand list, and with no server rows the helpers list no one
 * and leave every place open (firstHundredRemaining reads the server's count of places held).
 */
import { describe, it, expect } from 'vitest';
import * as config from '../../src/config/firstHundred.js';
import {
  FIRST_HUNDRED_CAP,
  isValidHonoree,
  listedHonorees,
  firstHundredCount,
  firstHundredRemaining,
} from '../../src/config/firstHundred.js';
import { FOUNDER_SEAT_CAP } from '../../src/lib/founderSeats.js';

describe('CLAIMS-PARITY: the roll is honest', () => {
  it('ships EMPTY (no fake or placeholder names)', () => {
    expect('FIRST_HUNDRED' in config).toBe(false); // re-aimed: was expect(FIRST_HUNDRED).toEqual([]); the hand list is gone
    expect(listedHonorees()).toEqual([]); // re-aimed: with no server rows, no one is listed
    expect(firstHundredCount()).toBe(0);
    expect(firstHundredRemaining()).toBe(FIRST_HUNDRED_CAP);
  });

  it('a valid honoree needs a real display name', () => {
    expect(isValidHonoree({ name: 'A. Real Person' })).toBe(true);
    expect(isValidHonoree({ name: '' })).toBe(false);
    expect(isValidHonoree({ name: '   ' })).toBe(false);
    expect(isValidHonoree({ note: 'no name' })).toBe(false);
    expect(isValidHonoree(null)).toBe(false);
  });

  it('listedHonorees filters invalid entries and caps at the cohort size', () => {
    const messy = [
      { name: 'One' }, { name: '' }, { note: 'x' }, { name: 'Two', note: 'thanks', since: '2026-07' },
    ];
    const listed = listedHonorees(messy);
    expect(listed.map((h) => h.name)).toEqual(['One', 'Two']);
    // Even an over-long list can never render past the cap.
    const tooMany = Array.from({ length: FIRST_HUNDRED_CAP + 25 }, (_, i) => ({ name: `Member ${i}` }));
    expect(listedHonorees(tooMany).length).toBe(FIRST_HUNDRED_CAP);
  });
});

describe('the cohort cap', () => {
  it('is exactly one hundred', () => {
    expect(FIRST_HUNDRED_CAP).toBe(100);
  });

  it('is DISTINCT from the thirty Founder seats (not the same list)', () => {
    expect(FOUNDER_SEAT_CAP).toBe(30);
    expect(FIRST_HUNDRED_CAP).not.toBe(FOUNDER_SEAT_CAP);
  });
});
