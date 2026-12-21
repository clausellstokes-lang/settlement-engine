/**
 * CRIME 3, STEP (iii), THE ROAD (the design of AB-5 point 4 (b), (d)): the criminal power is weighed on the same hundred
 * the listed powers share; its points are what its money (the capture) buys, at par or less, the ceiling raised by
 * wealth alone (`crimePointsBoughtOf`, the dial in CRIMINAL_POWER_TUNING). The other listed powers share the rest of the
 * hundred in their own proportions. A crisis alone lifts nothing: the points read the capture and the wealth only.
 */
import { describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { criminalCaptureOf } from '../../src/generators/economy/criminalCapture.js';
import { criminalTakeOf } from '../../src/generators/economy/incomeShares.js';
import { crimePointsBoughtOf, criminalBrakesOf } from '../../src/generators/economy/criminalPower.js';
import { CRIMINAL_POWER_TUNING as T } from '../../src/data/criminalPowerTuning.js';
import { prosperityRank } from '../../src/data/constants.js';
import { criminalPowersOf } from '../../src/domain/people/allegiance.js';

const THREE = [
  ['city', 'c24-city-0', { stressTypes: ['under_siege'] }],
  ['city', 'pl-politically_fractured-city-0', { selectedStressesRandom: false, selectedStresses: ['politically_fractured'] }],
  ['town', 'c24-town-3', {}],
];

describe('the road: the criminal power holds what its money buys', () => {
  for (const [settType, seed, extra] of THREE) {
    it(seed, () => {
      const s = generateSettlementPipeline({ settType, ...extra }, null, { seed, customContent: {} });
      const factions = s.powerStructure.factions;
      const crim = criminalPowersOf(s).find((p) => p.isGoverning !== true);
      if (!crim) return;
      const f = factions.find((x) => x.faction === crim.faction);
      // step (iv) b: the points that remain after the brakes, from the criminal houses' own part (R5's switch)
      const own = criminalCaptureOf(s, { take: criminalTakeOf(s) }).own;
      expect(crimePointsBoughtOf(own, Math.max(0, prosperityRank(s.economicState.prosperity)), T)).toBeGreaterThanOrEqual(criminalBrakesOf(s, { part: 'own' }).points);
      const want = Math.round(criminalBrakesOf(s, { part: 'own' }).points);
      expect(f.power).toBe(want);
      expect(factions.reduce((a, x) => a + x.power, 0)).toBe(100);
      for (const x of factions) expect(x.power).toBeGreaterThanOrEqual(0);
    });
  }
  it('money buys at par or less: the points are never above the capture', () => {
    for (const capture of [0.5, 3, 12, 40]) expect(crimePointsBoughtOf(capture, 6, T)).toBeLessThanOrEqual(capture);
  });
});
