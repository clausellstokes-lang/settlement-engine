/**
 * CRIME 5, STEP (v) (the chair's ruling (B) to CRIME 4, YES to its proposed smallest answer; the owner's words of
 * 2026-12-21, 06:59 and 07:02 UTC): A CRISIS REACHES CRIME BY THE OPENING'S LIFT ALONE. The crisis multiplier leaves
 * the crime strength every reader reads (criminalEffective is the strength before any crisis, never below 2); defence's
 * crime part is order before crime cut by the share the brakes' reading leaves, with no crisis row laid on it a second
 * time (the table's `crime` column is kept as data only); the crime line carries no crisis shares. Over a town of each
 * crisis with a crime row, and the three towns the owner saw.
 */
import { describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { getInstFlags } from '../../src/generators/priorityHelpers.js';
import { clamp } from '../../src/generators/helpers.js';
import { crimeReadingAt } from '../../src/generators/economy/crimeReading.js';
import { defencePartsOf, defenceWillHoldOf } from '../../src/generators/defenseGenerator.js';
import { CRIMINAL_POWER_TUNING as T, CRIME_READER_FROM_OWN_PART } from '../../src/data/criminalPowerTuning.js';
import { DEFENCE_TUNING as W } from '../../src/data/defenceWeights.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const CRISES = Object.keys(W.crises).filter((k) => Object.hasOwn(W.crises[k], 'crime'));
/** @type {Array<[string, string, any]>} */
const CORPUS = [
  ...CRISES.flatMap((k) => [0, 1].map((i) => /** @type {[string, string, any]} */ (['city', `cc5-${k}-city-${i}`, { selectedStressesRandom: false, selectedStresses: [k] }]))),
  ['town', 'pl-occupied-town-13', { selectedStressesRandom: false, selectedStresses: ['occupied'] }],
  ['city', 'pl-politically_fractured-city-0', { selectedStressesRandom: false, selectedStresses: ['politically_fractured'] }],
  ['city', 'c24-city-0', { stressTypes: ['under_siege'] }],
];
const made = CORPUS.map(([settType, seed, extra]) => ({ seed, town: /** @type {any} */ (generateSettlementPipeline({ settType, ...extra }, null, { seed, customContent: {} })) }));
const part = CRIME_READER_FROM_OWN_PART ? 'own' : 'all';
const crisesOf = (/** @type {any} */ town) => (town.stress ? [town.stress].flat() : []).map((x) => x?.type).filter((k) => k && CRISES.includes(k));

describe('a crisis reaches crime by the opening\'s lift alone', () => {
  it('the corpus holds crisis towns with a crime row in force', () => {
    expect(made.filter(({ town }) => crisesOf(town).length > 0).length).toBeGreaterThan(10);
  });
  it('the crime strength every reader reads is the strength before any crisis, never below 2', () => {
    expectNoSeedFailures(collectSeedFailures(made, ({ seed, town }) => {
      const f = getInstFlags(town.config || {}, town.institutions || []);
      expect(f.criminalEffective, seed).toBe(Math.max(2, clamp(f.criminalPreStress)));
    }), 'the crime strength read is the one before any crisis');
  });
  it('defence\'s crime part is order before crime cut by the reading, no crisis row laid on it', () => {
    let seen = 0;
    expectNoSeedFailures(collectSeedFailures(made, ({ seed, town }) => {
      const { parts } = defenceWillHoldOf(town);
      const orderBefore = Math.min(100, Math.max(0, parts.reduce((a, q) => a + (q.id === 'crime' ? 0 : (q.dims.int || 0)), 0)));
      const reading = crimeReadingAt(town, orderBefore, { part });
      const crime = parts.find((q) => q.id === 'crime');
      expect(crime?.dims.int ?? 0, seed).toBeCloseTo(-(orderBefore * T.orderCut * reading.crime) / 100, 9);
      if (crime && crisesOf(town).length) seen += 1;
    }), 'the crime part is order cut by the reading, no crisis row');
    expect(seen, 'anchored: crisis towns hold a crime part').toBeGreaterThan(5);
  });
  it('the crime line carries no crisis shares', () => {
    expectNoSeedFailures(collectSeedFailures(made, ({ seed, town }) => {
      const row = defencePartsOf(town).find((p) => p.id === 'crime');
      expect(row?.crisis, seed).toBeUndefined();
    }), 'the crime line carries no crisis shares');
  });
});
