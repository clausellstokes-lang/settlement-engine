/**
 * THE ADAPTER ASKED OF A TOWN IN THE MAKING (ENGINE STEP 1, unit 1 (d); E-115 point 3 (a)): at the seam, where the
 * houses, the grounds, the road and the food record are final (the end of `powerEconomyReconcilePass`, where the government's house is laid), the
 * account's input read from the birth's own state is the input read from the stored record, letter for letter. Nothing
 * is written: the record born with the seam asked is the record born without it. Births: the suite's grid (twelve of
 * the banked corpus, each size calm and under one crisis), one town under a siege and the look's own city.
 * RE-AIMED 2026-12-25: the goods sold are final at the end of `generateNarratives`, where the account of goods lays them with the prices, and what
 * only passes through is written last of all (by 1a13ff4fbe and c2b45fb3c5, and by 6abc3e4ae6). So the whole input is asked there, the passing wares
 * apart, and at the old seam everything but the goods sold.
 */
import { describe, it, expect } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { censusGrid, configOf } from '../components/pageCensusWalk.shared.mjs';
import { supplyTownInputs } from '../../src/domain/supply/supplyTownInputs.js';
import { supplyInputAtSeam } from '../../src/generators/economy/supplyAtSeam.js';
import { withoutPassingWares } from '../../src/domain/facts/passingHere.js';

await loadGenerationLawPayloads();
const births = [
  ...censusGrid().map((row) => ({ seed: row.seed, cfg: configOf(row, DEFAULT_CONFIG, birthConfig) })),
  // a town under a siege whose stopped houses are read against the services the step makes (a coaching inn)
  { seed: 'r2s-under_siege-town-0', cfg: configOf({ size: 'town', crisis: 'under_siege' }, DEFAULT_CONFIG, birthConfig) },
  { seed: 'look-city', cfg: birthConfig({ ...DEFAULT_CONFIG, settType: 'city' }) },
];

describe('the adapter at the seam', () => {
  for (const b of births) {
    it(`${b.seed}: the input asked of the birth at the seam is the stored record's own`, () => {
      /** @type {any} */ let atSeam = null; // under the grid's law the government's own house is laid after the economy's last word: the houses are final one step on
      /** @type {any} */ let atPrices = null;
      const onStep = (/** @type {string} */ name, /** @type {any} */ ctx) => {
        if (name === 'powerEconomyReconcilePass') atSeam = supplyInputAtSeam(ctx);
        if (name === 'generateNarratives') atPrices = supplyInputAtSeam(ctx);
      };
      const s = generateSettlementPipeline(b.cfg, null, { seed: b.seed, customContent: {}, onStep });
      const stored = supplyTownInputs({ ...s, economicState: { ...s.economicState, primaryExports: withoutPassingWares(s.economicState.primaryExports, s.economicState, s.config) } });
      expect(atSeam).not.toBe(null);
      expect(atPrices).not.toBe(null);
      expect(atPrices).toEqual(stored);
      expect({ ...atSeam, input: { ...atSeam.input, listed: stored.input.listed } }).toEqual(stored);
    });
  }
  it('asking it writes nothing: the record is the same bytes with or without the seam asked', () => {
    const b = births[births.length - 1];
    const plainBirth = JSON.stringify(generateSettlementPipeline(b.cfg, null, { seed: b.seed, customContent: {} }));
    const onStep = (/** @type {string} */ name, /** @type {any} */ ctx) => { if (name === 'powerEconomyReconcilePass') supplyInputAtSeam(ctx); };
    expect(JSON.stringify(generateSettlementPipeline(b.cfg, null, { seed: b.seed, customContent: {}, onStep }))).toBe(plainBirth);
  });
});
