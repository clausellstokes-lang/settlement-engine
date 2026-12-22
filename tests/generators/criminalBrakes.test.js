/**
 * CRIME 3, STEP (iv) a, THE BRAKES ON A SETTLED RECORD (the design of AB-5 point 4 (f), (g); the owner's words of
 * 2026-12-21, 07:02 UTC: "Rather than subtract make it a multiplier by percentages of what crime power remains."). A
 * reader, no write: order before crime (the existing order score without its crime part), the watch's share read on it
 * (the guard's part that backs the criminal power does not cut; a broken chain of the watch halves the cut), the faith's
 * share, the points that remain, the reading (R1, R2), and order after crime by a share. R5: the reading a reader is
 * served is reckoned from the criminal houses' own part alone.
 */
import { describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { criminalBrakesOf, crimeReadingOf, orderAfterCrimeOf } from '../../src/generators/economy/criminalPower.js';
import { CRIMINAL_POWER_TUNING as T } from '../../src/data/criminalPowerTuning.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const THREE = [
  ['town', 'pl-occupied-town-13', { selectedStressesRandom: false, selectedStresses: ['occupied'] }],
  ['city', 'pl-politically_fractured-city-0', { selectedStressesRandom: false, selectedStresses: ['politically_fractured'] }],
  ['city', 'c24-city-0', { stressTypes: ['under_siege'] }],
];
const made = Object.fromEntries(THREE.map(([settType, seed, extra]) => [seed, generateSettlementPipeline({ settType, ...extra }, null, { seed, customContent: {} })]));

describe('the brakes leave a share of crime, in one fixed order', () => {
  for (const [, seed] of THREE) {
    it(seed, () => {
      const b = criminalBrakesOf(made[seed]);
      expect(b.watch).toBeGreaterThanOrEqual(T.watchFloor);
      expect(b.watch).toBeLessThanOrEqual(1);
      expect(b.faith).toBeGreaterThanOrEqual(T.faithFloor);
      expect(b.faith).toBeLessThanOrEqual(1);
      expect(b.points).toBeCloseTo(b.bought * b.watch * b.faith, 10);
      expect(b.crime).toBeCloseTo(crimeReadingOf({ points: b.points, working: true, dial: b.dial, watch: b.watch, faith: b.faith }, T), 10);
      expect(b.crime).toBeLessThan(100);
      expect(b.crime).toBeGreaterThanOrEqual(T.floor);
      expect(b.orderAfter).toBeCloseTo(orderAfterCrimeOf(b.orderBefore, b.crime, T), 10);
      expect(b.orderAfter).toBeGreaterThanOrEqual(0);
      expect(b.orderAfter).toBeLessThanOrEqual(b.orderBefore);
    });
  }
  it('R5: the reader\'s reading counts the criminal houses\' own part alone, never more than the maker\'s', () => {
    expectNoSeedFailures(collectSeedFailures(THREE, ([, seed]) => {
      const maker = criminalBrakesOf(made[seed]);
      const reader = criminalBrakesOf(made[seed], { part: 'own' });
      expect(reader.capture).toBeCloseTo(maker.own, 10);
      expect(reader.crime).toBeLessThanOrEqual(maker.crime + 1e-9);
    }), 'the reader\u0027s reading counts the houses\u0027 own part alone');
  });
  it('the besieged city reads under 100 and above the fractured city', () => {
    expect(criminalBrakesOf(made['c24-city-0']).crime).toBeGreaterThan(criminalBrakesOf(made['pl-politically_fractured-city-0']).crime);
  });
});
