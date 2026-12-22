/**
 * CRIME 4, STEP (iv) c (the design of AB-5 point 4 (f), (g); the owner's words of 2026-12-21, 07:02 UTC: "Rather than
 * subtract make it a multiplier by percentages of what crime power remains."): DEFENCE'S CRIME PART IS A SHARE CUT. The
 * part's order points are what remains of crime (the reading of the brakes, from the criminal houses' own part by R5's
 * switch, times each crisis's row of the one crisis table, 100 at most) cutting the order before crime by a share. R6's knot:
 * the reading is read from the settled record wherever the profile is derived again, so the made town's stored profile is
 * the one the record derives.
 */
import { describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { criminalBrakesOf } from '../../src/generators/economy/criminalPower.js';
import { defencePartsOf, defenceWillHoldOf, defenceExactOf, generateDefenseProfile } from '../../src/generators/defenseGenerator.js';
import { keepOfRecord } from '../../src/domain/facts/keep.js';
import { CRIMINAL_POWER_TUNING as T, CRIME_READER_FROM_OWN_PART } from '../../src/data/criminalPowerTuning.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const THREE = [
  ['town', 'pl-occupied-town-13', { selectedStressesRandom: false, selectedStresses: ['occupied'] }],
  ['city', 'pl-politically_fractured-city-0', { selectedStressesRandom: false, selectedStresses: ['politically_fractured'] }],
  ['city', 'c24-city-0', { stressTypes: ['under_siege'] }],
];
const made = Object.fromEntries(THREE.map(([settType, seed, extra]) => [seed, generateSettlementPipeline({ settType, ...extra }, null, { seed, customContent: {} })]));
const part = CRIME_READER_FROM_OWN_PART ? 'own' : 'all';
/** the crime defence reads: the brakes' reading. RE-AIMED (CRIME 5, step (v), the chair's ruling (B); the owner's words of
 * 06:59 and 07:02 UTC on 2026-12-21): it loses the crisis factor; a crisis reaches crime by the opening's lift alone. */
const crimeIn = (/** @type {any} */ _town, /** @type {number} */ reading) => reading;

describe('defence\'s crime part is a share cut of order, by the reading of the brakes', () => {
  for (const [, seed] of THREE) {
    it(`${seed}: the crime part takes order before crime times the cut times the reading`, () => {
      const town = made[seed];
      const b = criminalBrakesOf(town, { part });
      const crime = defenceWillHoldOf(town).parts.find((p) => p.id === 'crime');
      expect(crime?.dims.int ?? 0).toBeCloseTo(-(b.orderBefore * T.orderCut * crimeIn(town, b.crime)) / 100, 9);
      expect(b.crime).toBeGreaterThan(0);
    });
    it(`${seed}: the order score is order after crime`, () => {
      const town = made[seed];
      const b = criminalBrakesOf(town, { part });
      expect(defenceExactOf(town).internal).toBeCloseTo(b.orderBefore * (1 - (T.orderCut * crimeIn(town, b.crime)) / 100), 9);
    });
  }
  it('the crime part is listed once, against order alone', () => {
    expectNoSeedFailures(collectSeedFailures(THREE, ([, seed]) => {
      const rows = defencePartsOf(made[seed]).filter((p) => p.id === 'crime');
      expect(rows.length, seed).toBe(1);
      expect(rows[0].feeds, seed).toEqual(['internal']);
    }), 'the crime part is listed once, against order alone');
  });
  it('R6: the made town\'s stored profile is the one its settled record derives', () => {
    expectNoSeedFailures(collectSeedFailures(THREE, ([, seed]) => {
      const town = made[seed];
      expect(JSON.stringify(generateDefenseProfile(town, keepOfRecord(town.economicState))), seed).toBe(JSON.stringify(town.defenseProfile));
    }), 'the stored defense profile is the one the record derives');
  });
});
