/** @vitest-environment jsdom */
/**
 * tests/lib/anonGenCounter.test.js — Anonymous gen counter contract.
 *
 * The counter governs the homepage hero's "free generations" gate.
 * Edge cases that matter:
 *   - Day rolls reset the counter (without requiring an extra reset call)
 *   - Reading the count does not persist anything
 *   - Cap helpers respect a custom cap (so flag-driven overrides work)
 *   - Private-mode / quota errors don't blow up
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import {
  getAnonGenCount, anonGensRemaining, anonAtCap,
  incrementAnonGen, resetAnonGenCounter, DEFAULT_DAILY_CAP,
} from '../../src/lib/anonGenCounter.js';

beforeEach(() => {
  resetAnonGenCounter();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('getAnonGenCount()', () => {
  it('returns 0 when nothing stored', () => {
    expect(getAnonGenCount()).toBe(0);
  });

  it('returns the persisted count for today', () => {
    incrementAnonGen();
    incrementAnonGen();
    expect(getAnonGenCount()).toBe(2);
  });

  it('returns 0 if the stored date is not today (without persisting)', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T12:00:00'));
    incrementAnonGen();
    expect(getAnonGenCount()).toBe(1);

    vi.setSystemTime(new Date('2026-01-02T08:00:00'));
    expect(getAnonGenCount()).toBe(0);
    // Storage still holds yesterday's row — read-only access doesn't write.
    const raw = JSON.parse(window.localStorage.getItem('sf.anon.gens'));
    expect(raw.date).toBe('2026-01-01');
  });
});

describe('incrementAnonGen()', () => {
  it('starts at 1 on a fresh day', () => {
    expect(incrementAnonGen()).toBe(1);
  });

  it('counts up monotonically within a day', () => {
    incrementAnonGen();
    incrementAnonGen();
    expect(incrementAnonGen()).toBe(3);
  });

  it('resets to 1 across a day boundary', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T23:00:00'));
    incrementAnonGen();
    incrementAnonGen();
    vi.setSystemTime(new Date('2026-01-02T00:30:00'));
    expect(incrementAnonGen()).toBe(1);
  });
});

describe('anonGensRemaining() / anonAtCap()', () => {
  it('respects the default cap', () => {
    expect(anonGensRemaining()).toBe(DEFAULT_DAILY_CAP);
    expect(anonAtCap()).toBe(false);
    for (let i = 0; i < DEFAULT_DAILY_CAP; i++) incrementAnonGen();
    expect(anonGensRemaining()).toBe(0);
    expect(anonAtCap()).toBe(true);
  });

  it('respects a custom cap', () => {
    incrementAnonGen();
    expect(anonGensRemaining(5)).toBe(4);
    expect(anonAtCap(5)).toBe(false);
    expect(anonAtCap(1)).toBe(true);
  });
});

describe('storage resilience', () => {
  it('tolerates malformed JSON in storage', () => {
    window.localStorage.setItem('sf.anon.gens', '{not json');
    expect(getAnonGenCount()).toBe(0);
    expect(() => incrementAnonGen()).not.toThrow();
  });

  it('tolerates a setItem that throws (private mode)', () => {
    const orig = window.localStorage.setItem;
    window.localStorage.setItem = () => { throw new Error('QuotaExceededError'); };
    expect(() => incrementAnonGen()).not.toThrow();
    window.localStorage.setItem = orig;
  });
});

// ─────────────────────────────────────────────────────────────────────
// Tier 7.2 — two-bucket cap (1 full + 2 rerolls)
// ─────────────────────────────────────────────────────────────────────

import {
  DEFAULT_DAILY_FULL_CAP,
  DEFAULT_DAILY_REROLL_CAP,
  getAnonFullCount,
  getAnonRerollCount,
  anonFullRemaining,
  anonRerollRemaining,
  anonFullAtCap,
  anonRerollAtCap,
  incrementAnonFull,
  incrementAnonReroll,
} from '../../src/lib/anonGenCounter.js';

describe('Tier 7.2 — two-bucket cap shape', () => {
  beforeEach(() => { resetAnonGenCounter(); });

  // RE-AIMED BY CURES LOOK 3, unit (27) a1 (one forge a day without an account): the defaults are 1 and 0; the bucket mechanics
  // below are held with an explicit re-forge cap of 2, the shape they were written for.
  it('exports per-bucket defaults that sum to the combined cap', () => {
    expect(DEFAULT_DAILY_FULL_CAP).toBe(1);
    expect(DEFAULT_DAILY_REROLL_CAP).toBe(0);
    expect(DEFAULT_DAILY_FULL_CAP + DEFAULT_DAILY_REROLL_CAP).toBe(1);
  });

  it('fresh state: full=0, reroll=0, both remaining at cap', () => {
    expect(getAnonFullCount()).toBe(0);
    expect(getAnonRerollCount()).toBe(0);
    expect(anonFullRemaining()).toBe(1);
    expect(anonRerollRemaining()).toBe(0);
    expect(anonRerollRemaining(2)).toBe(2);
  });

  it('incrementAnonFull bumps only the full bucket', () => {
    incrementAnonFull();
    expect(getAnonFullCount()).toBe(1);
    expect(getAnonRerollCount()).toBe(0);
  });

  it('incrementAnonReroll bumps only the reroll bucket', () => {
    incrementAnonReroll();
    expect(getAnonFullCount()).toBe(0);
    expect(getAnonRerollCount()).toBe(1);
  });

  it('anonFullAtCap fires at the full cap', () => {
    expect(anonFullAtCap()).toBe(false);
    incrementAnonFull();
    expect(anonFullAtCap()).toBe(true);
    expect(anonRerollAtCap(2)).toBe(false);
  });

  it('anonRerollAtCap fires at the reroll cap', () => {
    expect(anonRerollAtCap(2)).toBe(false);
    incrementAnonReroll();
    incrementAnonReroll();
    expect(anonRerollAtCap(2)).toBe(true);
    expect(anonFullAtCap()).toBe(false);
  });

  it('combined getAnonGenCount returns full + reroll', () => {
    incrementAnonFull();
    incrementAnonReroll();
    incrementAnonReroll();
    expect(getAnonGenCount()).toBe(3);
  });

  it('combined anonAtCap fires only when BOTH buckets are full', () => {
    incrementAnonFull();
    expect(anonAtCap(3)).toBe(false);     // 1 + 0 = 1, cap 3
    incrementAnonReroll();
    expect(anonAtCap(3)).toBe(false);     // 1 + 1 = 2
    incrementAnonReroll();
    expect(anonAtCap(3)).toBe(true);      // 1 + 2 = 3
  });

  it('legacy incrementAnonGen routes to the full bucket', () => {
    incrementAnonGen();
    expect(getAnonFullCount()).toBe(1);
    expect(getAnonRerollCount()).toBe(0);
  });

  it('day rollover resets BOTH buckets', () => {
    // Persist a yesterday-shape row directly.
    window.localStorage.setItem('sf.anon.gens', JSON.stringify({
      date: '1999-01-01', full: 1, reroll: 2,
    }));
    expect(getAnonFullCount()).toBe(0);
    expect(getAnonRerollCount()).toBe(0);
  });

  it('backward-compatibility: pre-7.2 saves with only `count` are read as full', () => {
    const today = (() => {
      const d = new Date();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const dy = String(d.getDate()).padStart(2, '0');
      return `${d.getFullYear()}-${m}-${dy}`;
    })();
    window.localStorage.setItem('sf.anon.gens', JSON.stringify({ date: today, count: 1 }));
    expect(getAnonFullCount()).toBe(1);
    expect(getAnonRerollCount()).toBe(0);
    expect(getAnonGenCount()).toBe(1);
  });
});

/* ONE FORGE A DAY WITHOUT AN ACCOUNT (CURES LOOK 3, unit (27) a1; the owner's word of about 11:15 UTC on 2026-12-16, "One roll per
   anonymous per day. Not two rerolls. If they want more they need to make an account."): the re-forges' daily cap is 0, so the
   day's whole allowance is the one forge and the gate (anonAtCap, the store's one point of enforcement, settlementGenerateAction.js)
   closes after it, whichever road the second forge takes: "Forge again" on the draft (a settlement on screen: the re-forge bucket)
   or "Start over" then the first screen (no settlement: the full bucket). */
describe('one forge a day without an account', () => {
  beforeEach(() => { resetAnonGenCounter(); });

  it('the day\'s allowance is one forge: no re-forge, the combined cap 1', () => {
    expect(DEFAULT_DAILY_FULL_CAP).toBe(1);
    expect(DEFAULT_DAILY_REROLL_CAP).toBe(0);
    expect(DEFAULT_DAILY_CAP).toBe(1);
    expect(anonAtCap()).toBe(false);
    expect(anonGensRemaining()).toBe(1);
  });

  it('after the day\'s forge, the gate refuses a second, by "Forge again" or by "Start over" then the first screen', () => {
    incrementAnonFull(); // the first forge of the day (no settlement on screen)
    expect(anonAtCap(), 'the gate is closed after the one forge').toBe(true);
    expect(anonGensRemaining()).toBe(0);
    // "Forge again" asks the re-forge bucket: none is left
    expect(anonRerollRemaining()).toBe(0);
    expect(anonRerollAtCap()).toBe(true);
    // "Start over" then the first screen asks the full bucket: spent
    expect(anonFullRemaining()).toBe(0);
    expect(anonFullAtCap()).toBe(true);
  });
});
