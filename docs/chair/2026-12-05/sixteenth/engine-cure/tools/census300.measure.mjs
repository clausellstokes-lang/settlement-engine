/**
 * ENGINE-CURE 20 (a measure, not a test): THE FIELD PROOF OVER THE CENSUS'S SHAPE. The 300 towns the reader's fell probe reads
 * (ENGINE-CURE CHECK 1, `fell.probe.mjs`: `r2r-<size>-0` to `-49`, every Create dial on Random, through `birthConfig`), each
 * made by the pipeline and written whole, one JSON line per town, to OUT. Run it on the base and on the cure, then compare with
 * `powerWordFields.diff.mjs`.
 *   MEASURE=census300.measure.mjs OUT=<file.jsonl> [N=50] npx vitest run \
 *     --config docs/chair/2026-12-05/sixteenth/engine-cure/tools/vitest.tools.config.mjs
 */
import { describe, it, beforeAll } from 'vitest';
import { openSync, writeSync, closeSync } from 'node:fs';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];

describe('ENGINE-CURE 20: the field proof over the census\'s shape (a measure)', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 180_000);
  it('writes every town whole', () => {
    const N = Number(process.env.N || 50);
    const fd = openSync(process.env.OUT || 'census300.jsonl', 'w');
    for (const tier of TIERS) for (let i = 0; i < N; i += 1) {
      const seed = `r2r-${tier}-${i}`;
      const town = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: tier }), null, { seed, customContent: {} });
      writeSync(fd, `${JSON.stringify({ key: seed, town })}\n`);
    }
    closeSync(fd);
  }, 3_600_000);
});
