/**
 * ENGINE-CURE 19 (a measure, not a test): THE TWO CONTROLS CHOSEN AGAIN BY EACH TEST'S OWN PREDICATE (the chair's ruling of
 * 00:52 UTC on 2026-12-14, point 2 (b)). Each corpus is read in its own order and the first town that holds the case's premise
 * is named. `houseDescLateReRead` :: KEEP (the Merchant oligarchy's "hold exclusive civic power"): the town prints the
 * original and its settled record holds no rival of standing (`rivalPowerOf` false), r2r-city-0 upward.
 * `stressLateReRead` :: NEVER: an insurgency town whose summary is the plain line and whose settled record holds no rival
 * of standing, r2s-insurgency-metropolis-0 upward. Each town made as its test makes it.
 *   MEASURE=controlRepick.measure.mjs OUT=<file.json> npx vitest run \
 *     --config docs/chair/2026-12-05/sixteenth/engine-cure/tools/vitest.tools.config.mjs
 */
import { describe, it, beforeAll } from 'vitest';
import { writeFileSync } from 'node:fs';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { rivalPowerOf } from '../../../../../../src/domain/facts/rivalPower.js';

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
const PLAIN = 'Some in {name} have stopped obeying the government. They stall, their taxes go unpaid, and they wait.';

describe('ENGINE-CURE 19: the two controls chosen again (a measure)', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 180_000);
  it('scans', () => {
    const out = { keep: [], never: [] };
    for (let n = 0; n < 200 && out.keep.length < 3; n += 1) {
      const seed = `r2r-city-${n}`;
      const t = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: 'city' }), null, { seed, customContent: {} });
      const desc = (t.institutions || []).find((i) => i.name === 'Merchant oligarchy')?.desc;
      if (String(desc).includes('hold exclusive civic power') && rivalPowerOf(t) === false) out.keep.push(seed);
    }
    for (let n = 0; n < 40 && out.never.length < 3; n += 1) {
      const seed = `r2s-insurgency-metropolis-${n}`;
      const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, selectedStresses: ['insurgency'], selectedStressesRandom: false, settType: 'metropolis' }), null, { seed, customContent: {} });
      const summary = String(([].concat(s.stress || []).find((e) => e?.type === 'insurgency') || {}).summary || '').replaceAll(String(s.name), '{name}');
      if (summary === PLAIN && rivalPowerOf(s) === false) out.never.push(seed);
    }
    writeFileSync(process.env.OUT || 'controlRepick.json', JSON.stringify(out));
  }, 3_600_000);
});
