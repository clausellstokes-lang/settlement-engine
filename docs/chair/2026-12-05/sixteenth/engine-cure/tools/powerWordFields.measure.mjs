/**
 * ENGINE-CURE 18 (a measure, not a test): THE FIELD PROOF FOR THE STRENGTH WORD'S CURE. Over the golden master's 525
 * configurations with their seeds (`tests/helpers/goldenMasterCorpus.js`), each town is made by the pipeline and written
 * whole, one JSON line per town, to OUT. Run it on the base and on the cure, then compare the two files field by field
 * (`powerWordFields.diff.mjs`): every stored field that moves is named by its path, with its count.
 *
 *   MEASURE=powerWordFields.measure.mjs OUT=<file.jsonl> [BIRTH=1] [LIMIT=<n>] npx vitest run \
 *     --config docs/chair/2026-12-05/sixteenth/engine-cure/tools/vitest.tools.config.mjs
 * BIRTH=1: each configuration passes the product's create boundary (`birthConfig`); unset: as the golden master runs it.
 */
import { describe, it, beforeAll } from 'vitest';
import { openSync, writeSync, closeSync } from 'node:fs';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { goldenCorpus } from '../../../../../../tests/helpers/goldenMasterCorpus.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';

const BIRTH = process.env.BIRTH === '1';
const OUT = process.env.OUT || 'powerWordFields.jsonl';
const LIMIT = Number(process.env.LIMIT || 0);

describe('ENGINE-CURE 18: the field proof (a measure)', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 180_000);
  it('writes every town whole', () => {
    const corpus = goldenCorpus();
    const rows = LIMIT ? corpus.slice(0, LIMIT) : corpus;
    const fd = openSync(OUT, 'w');
    for (const config of rows) {
      const { _seed, ...raw } = config;
      const cfg = BIRTH ? birthConfig(raw) : raw;
      const town = generateSettlementPipeline(cfg, null, { seed: _seed, customContent: {} });
      writeSync(fd, `${JSON.stringify({ key: `${raw.settType}|${raw.culture}|${raw.terrainOverride}|${raw.tradeRouteAccess}|${raw.monsterThreat}|${_seed}`, town })}\n`);
    }
    closeSync(fd);
  }, 3_600_000);
});
