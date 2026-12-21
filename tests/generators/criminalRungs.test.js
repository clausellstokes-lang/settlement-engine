/**
 * CRIME 4, STEP (vi) (the design of AB-5 point 4 (b), (f): the five rungs are kept and read from the new sum; one fixed
 * order: order, crime, order after crime, the safety word and the rungs). The climate rung the hall is derived from
 * (`rulingStructure.js :: captureClimateOf`, handed `criminalPower.js :: captureSafetyRatioOf` by the hall's one writer) reads the criminal power's figure the road lays and, on a settled record,
 * a safety ratio of the military over THE NEW CRIME READING (the brakes', from the criminal houses' own part by R5's
 * switch), never over the old crime reading with its crisis multiplier.
 */
import { describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { captureClimateOf } from '../../src/generators/power/rulingStructure.js';
import { computeCriminalCaptureState } from '../../src/generators/factionDynamics.js';
import { criminalBrakesOf, captureSafetyRatioOf } from '../../src/generators/economy/criminalPower.js';
import { withHallCapture } from '../../src/generators/narrativeGenerator.js';
import { getInstFlags } from '../../src/generators/helpers.js';
import { CRIME_READER_FROM_OWN_PART } from '../../src/data/criminalPowerTuning.js';

const THREE = [
  ['town', 'pl-occupied-town-13', { selectedStressesRandom: false, selectedStresses: ['occupied'] }],
  ['city', 'pl-politically_fractured-city-0', { selectedStressesRandom: false, selectedStresses: ['politically_fractured'] }],
  ['city', 'c24-city-0', { stressTypes: ['under_siege'] }],
];
const made = Object.fromEntries(THREE.map(([settType, seed, extra]) => [seed, generateSettlementPipeline({ settType, ...extra }, null, { seed, customContent: {} })]));
const part = CRIME_READER_FROM_OWN_PART ? 'own' : 'all';

describe('the rungs read the new sum', () => {
  for (const [, seed] of THREE) {
    it(`${seed}: the climate rung's safety ratio is the military over the new crime reading`, () => {
      const town = made[seed];
      const flags = getInstFlags(town.config || {}, town.institutions || []);
      const want = flags.militaryEffective / Math.max(8, criminalBrakesOf(town, { part }).crime);
      expect(captureSafetyRatioOf(town)).toBeCloseTo(want, 9);
      expect(captureClimateOf(town, captureSafetyRatioOf(town))).toBe(computeCriminalCaptureState(town.powerStructure.factions, want, flags.inst || {}));
      expect(JSON.stringify(withHallCapture(town, town.npcs || [], { rederive: true }))).toBe(JSON.stringify(town.powerStructure));
    });
  }
  it('a record with no opening yet keeps the old reading (the seam before the economy is settled)', () => {
    const town = made['c24-city-0'];
    const bare = { config: town.config, institutions: town.institutions, powerStructure: town.powerStructure };
    const flags = getInstFlags(town.config || {}, town.institutions || []);
    expect(captureSafetyRatioOf(bare)).toBeNull();
    expect(captureClimateOf(bare, captureSafetyRatioOf(bare))).toBe(computeCriminalCaptureState(town.powerStructure.factions, flags.militaryEffective / Math.max(8, flags.criminalEffective), flags.inst || {}));
  });
});
