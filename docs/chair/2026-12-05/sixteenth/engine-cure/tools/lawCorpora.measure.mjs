/**
 * ENGINE-CURE 19 (a measure, not a test): THE FIELD PROOF OVER THE TWO LAWS' OWN CORPORA (N-58 point 1, bound 4). Every town
 * the two coherence laws make (`tests/generators/powerDescClaimLabel.test.js`, `tests/domain/bar5PowersStanding.test.js`),
 * its seed read from the test file's own text, made as that test makes it, written whole, one JSON line per town, to OUT.
 * Run it on the base and on the cure, then compare with `powerWordFields.diff.mjs`.
 *   MEASURE=lawCorpora.measure.mjs OUT=<file.jsonl> npx vitest run \
 *     --config docs/chair/2026-12-05/sixteenth/engine-cure/tools/vitest.tools.config.mjs
 */
import { describe, it, beforeAll } from 'vitest';
import { openSync, writeSync, closeSync, readFileSync } from 'node:fs';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';

const SIZE = '(thorp|hamlet|village|town|city|metropolis)';
// bar5PowersStanding.test.js :: born (the census's dials and its three shapes), verbatim in effect
const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
function bar5Config(seed) {
  let m = seed.match(new RegExp(`^r2r-${SIZE}-\\d+$`));
  if (m) return { ...DEFAULT_CONFIG, ...DIALS, settType: m[1] };
  if ((m = seed.match(new RegExp(`^r2s-(\\w+)-${SIZE}-\\d+$`)))) return { ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [m[1]], selectedStressesRandom: false, settType: m[2] };
  if ((m = seed.match(new RegExp(`^bar0-${SIZE}-([a-z_+]+)-([a-z_]+)-\\d+$`)))) return { ...DEFAULT_CONFIG, ...(m[3] === 'rand' ? {} : { tradeRouteAccess: m[3] }), settType: m[1], selectedStressesRandom: false, selectedStresses: m[2] === 'calm' ? [] : m[2].split('+'), _randomizePriorities: true };
  throw new Error(`no shape for ${seed}`);
}
// powerDescClaimLabel.test.js :: born
function descConfig(seed) {
  const m = seed.match(/^[a-z0-9]+-(thorp|hamlet|village|town|city|metropolis)-([a-z_+]+)-(\d+)$/);
  if (!m) throw new Error(seed);
  return { ...DEFAULT_CONFIG, settType: m[1], selectedStressesRandom: false, selectedStresses: m[2] === 'calm' ? [] : m[2].split('+'), _randomizePriorities: true };
}
const seedsIn = (file, re) => [...new Set([...readFileSync(file, 'utf8').matchAll(re)].map((x) => x[1]))];
const BAR5 = seedsIn('tests/domain/bar5PowersStanding.test.js', /'((?:r2r|r2s|bar0)-[a-z0-9_+-]+-\d+)'/g);
const DESC = seedsIn('tests/generators/powerDescClaimLabel.test.js', /'((?:rw3|p8)-[a-z0-9_+-]+-\d+)'/g);

describe('ENGINE-CURE 19: the laws\' corpora written whole (a measure)', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 180_000);
  it('writes every town whole', () => {
    const fd = openSync(process.env.OUT || 'lawCorpora.jsonl', 'w');
    for (const [law, seeds, cfgOf] of /** @type {const} */ ([['powerDescClaimLabel', DESC, descConfig], ['bar5PowersStanding', BAR5, bar5Config]])) {
      for (const seed of seeds) {
        const town = generateSettlementPipeline(birthConfig(cfgOf(seed)), null, { seed, customContent: {} });
        writeSync(fd, `${JSON.stringify({ key: `${law}|${seed}`, town })}\n`);
      }
    }
    closeSync(fd);
  }, 3_600_000);
});
