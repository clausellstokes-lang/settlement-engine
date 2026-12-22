/**
 * tests/domain/seat/wayOfRuling.test.js: the one roll (GOVERNMENT TWO 5), its draw and the roll of a new holder (R-14).
 */
import { describe, expect, test } from 'vitest';
import { WAYS, WAY_ROWS, boxFor, boxHasTwoForms } from '../../../src/data/governmentGrid.js';
import { rollWayOnce, wayAt } from '../../../src/domain/seat/wayOfRuling.js';

describe('the draw', () => {
  test('one number gives the way by weight and the place inside it; a closed way is never drawn', () => {
    expect(wayAt([0, 50, 0, 50, 0], 0)).toEqual({ way: 'office', share: 0 });
    expect(wayAt([0, 50, 0, 50, 0], 0.25)).toEqual({ way: 'office', share: 0.5 });
    expect(wayAt([0, 50, 0, 50, 0], 0.75)).toEqual({ way: 'assembly', share: 0.5 });
    expect(wayAt([0, 50, 0, 50, 0], 1)).toEqual({ way: 'assembly', share: 1 });
    expect(wayAt([0, 0, 0, 0, 0], 0.5)).toBeNull();
  });
});

describe('a new holder rolls its way once', () => {
  test('the same seed and event give the same answer, another event its own, and the row\'s weights hold', () => {
    const from = { kind: 'military', tier: 'city', seed: 'seed-1', at: 'coup:7' };
    expect(rollWayOnce(from)).toEqual(rollWayOnce(from));
    const seen = Object.fromEntries(WAYS.map((w) => [w, 0]));
    for (let i = 0; i < 4000; i += 1) seen[String(rollWayOnce({ ...from, at: i })?.way)] += 1;
    WAYS.forEach((w, i) => expect(Math.abs(seen[w] / 40 - WAY_ROWS.military.city[i])).toBeLessThan(3));
  });

  test('every answer names an open box, with a sex exactly where the box has two forms', () => {
    for (const kind of ['noble', 'merchant', 'religious', 'military', 'arcane', 'craft', 'criminal', 'government', 'occupation']) {
      for (const tier of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) for (let at = 0; at < 40; at += 1) {
        const rolled = rollWayOnce({ kind, tier, seed: 's', at });
        if (kind === 'noble' && tier === 'thorp') { expect(rolled).toBeNull(); continue; }
        const box = boxFor({ kind, tier, way: rolled?.way, share: rolled?.share });
        expect([kind, tier, box !== null]).toEqual([kind, tier, true]);
        expect(rolled?.sex !== null).toBe(boxHasTwoForms(box));
      }
    }
  });
});
