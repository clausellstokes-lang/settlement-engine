/**
 * CRIME 2: THE ROAD, THE BRAKES AND THE READING AS PURE RULES (`src/generators/economy/criminalPower.js`; the design of
 * AB-5 point 4 as the chair's rulings R1 and R2 change it; the owner's words of 2026-12-21, 07:02 UTC: "Rather than
 * subtract make it a multiplier by percentages of what crime power remains."). Read by nothing yet. The numbers below
 * are the measure's (MEASURE.md, THE SECOND MEASURE), each the owner's to strike; the rules take them as given.
 */
import { describe, expect, it } from 'vitest';
import { crimePointsBoughtOf, watchLeavesOf, faithLeavesOf, crimeReadingOf, orderAfterCrimeOf } from '../../src/generators/economy/criminalPower.js';

const T = Object.freeze({ dial: 1, ceilBase: 20, ceilStep: 5, watchFloor: 0.12, watchSpan: 170, brokenChain: 0.5, faithFloor: 0.72, faithSpan: 290, K: 6.11, S: 0.55, orderCut: 0.4, floor: 2 });

describe('the road: money buys points at par or less', () => {
  it('no capture buys nothing', () => { expect(crimePointsBoughtOf(0, 3, T)).toBe(0); });
  it('points are never above the capture nor above the ceiling', () => {
    for (const capture of [1, 5, 20, 31.3, 80]) for (const rank of [0, 3, 6]) {
      const p = crimePointsBoughtOf(capture, rank, T);
      expect(p).toBeGreaterThan(0);
      expect(p).toBeLessThanOrEqual(capture);
      expect(p).toBeLessThan(T.ceilBase + T.ceilStep * rank);
    }
  });
  it('wealth raises the ceiling only: the same capture buys more in a richer town', () => {
    expect(crimePointsBoughtOf(30, 6, T)).toBeGreaterThan(crimePointsBoughtOf(30, 0, T));
  });
});

describe('the brakes are multipliers that never lift crime', () => {
  it('the watch leaves all of crime where there is no order, and never less than its floor', () => {
    expect(watchLeavesOf(0, T)).toBe(1);
    expect(watchLeavesOf(100, T)).toBeCloseTo(1 - 100 / 170, 10);
    expect(watchLeavesOf(1000, T)).toBe(T.watchFloor);
  });
  it('a watch that backs the criminal power cuts less; a broken chain halves the cut', () => {
    expect(watchLeavesOf(85, T, { backsCrime: 0.5 })).toBeCloseTo(0.75, 10);
    expect(watchLeavesOf(85, T, { chainBroken: true })).toBeCloseTo(0.75, 10);
  });
  it('the faith leaves between its floor and the whole, never more', () => {
    expect(faithLeavesOf(0, T)).toBe(1);
    expect(faithLeavesOf(50, T)).toBe(1);
    expect(faithLeavesOf(100, T)).toBeCloseTo(1 - 50 / 290, 10);
    expect(faithLeavesOf(1000, T)).toBe(T.faithFloor);
  });
});

describe('the reading (nought to 100): no hard top, and the dial keeps its force', () => {
  it('the middle criminal town keeps the middle reading', () => {
    expect(crimeReadingOf({ points: 5.23, working: true, dial: 50, watch: 1, faith: 1 }, T)).toBeCloseTo(57.5, 0);
  });
  it('the most points any ceiling holds read under 100', () => {
    const r = crimeReadingOf({ points: T.ceilBase + T.ceilStep * 6, working: true, dial: 100, watch: 1, faith: 1 }, T);
    expect(r).toBeLessThan(100);
    expect(r).toBeGreaterThan(99);
  });
  it('where no criminal house works, the reading is S times the dial through the brakes', () => {
    expect(crimeReadingOf({ points: 0, working: false, dial: 50, watch: 1, faith: 1 }, T)).toBeCloseTo(27.5, 10);
    expect(crimeReadingOf({ points: 0, working: false, dial: 50, watch: 0.8, faith: 0.9 }, T)).toBeCloseTo(19.8, 10);
    expect(crimeReadingOf({ points: 0, working: false, dial: 100, watch: 1, faith: 1 }, T)).toBeCloseTo(55, 10);
  });
  it('the petty floor holds in every town: a town with a criminal house never reads less than the same town without one', () => {
    for (const points of [0, 0.5, 2, 5.23, 30]) for (const dial of [0, 50, 100]) {
      const at = { points, dial, watch: 0.8, faith: 0.9 };
      expect(crimeReadingOf({ ...at, working: true }, T)).toBeGreaterThanOrEqual(crimeReadingOf({ ...at, points: 0, working: false }, T));
    }
    expect(crimeReadingOf({ points: 0.5, working: true, dial: 100, watch: 1, faith: 1 }, T)).toBeCloseTo(55, 10);
  });
  it('never below the floor, at S nought too', () => {
    expect(crimeReadingOf({ points: 0, working: false, dial: 50, watch: 1, faith: 1 }, { ...T, S: 0 })).toBe(T.floor);
    expect(crimeReadingOf({ points: 0, working: true, dial: 0, watch: 1, faith: 1 }, T)).toBe(T.floor);
  });
});

describe('crime cuts order by a share of what remains, never by taking points', () => {
  it('order times one less the share', () => {
    expect(orderAfterCrimeOf(50, 50, T)).toBeCloseTo(40, 10);
    expect(orderAfterCrimeOf(0, 100, T)).toBe(0);
    expect(orderAfterCrimeOf(80, 0, T)).toBe(80);
  });
});

describe('R3: every number of the build stands in ONE file of named constants, each the owner\'s to strike', () => {
  it('the one file holds the measured numbers the rules are tested on', async () => {
    const { CRIMINAL_POWER_TUNING } = await import('../../src/data/criminalPowerTuning.js');
    expect(CRIMINAL_POWER_TUNING).toEqual(T);
    expect(Object.isFrozen(CRIMINAL_POWER_TUNING)).toBe(true);
  });
});
