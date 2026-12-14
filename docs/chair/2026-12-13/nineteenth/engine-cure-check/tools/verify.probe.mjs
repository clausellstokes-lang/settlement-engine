/**
 * ENGINE-CURE CHECK 1: the find's towns, read again with the law's own predicate (`powerDescClaimLabel.test.js`: no covered
 * claim beside a Minor or Suppressed label), each made as `bar5PowersStanding.test.js :: born` makes an r2r- town (the census
 * dials through `birthConfig`). Run on the tip and on the base worktree.
 * Not a test. PROBE=verify.probe.mjs OUT=<file.json> npx vitest run --config <this folder>/vitest.check.config.mjs
 */
import { describe, it, beforeAll } from 'vitest';
import { writeFileSync } from 'node:fs';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { powerLabelOf } from '../../../../../../src/domain/factions/powerBands.js';

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
// powerDescClaimLabel.test.js's CLAIMS, copied letter for letter
const CLAIMS = [/^International merchant houses controlling/, /^Dominant commercial class/, /^Church institutions hold direct temporal power/,
  /^Church holds substantial temporal power/, /^Arcane institutions hold substantial political leverage/, /^Wizard towers and mage guilds hold genuine political weight/,
  /^Underworld effectively controls/, /^Criminal organisations have captured significant influence/,
  /^Hereditary landowners whose land rights and military obligations are structurally embedded/, /^Landed noble families whose hereditary rights/];
const SEEDS = ['r2r-metropolis-35', 'r2r-metropolis-22', 'r2r-metropolis-43'];
describe('ENGINE-CURE CHECK 1: the find, read again', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 120000);
  it('reads', () => {
    const out = [];
    for (const seed of SEEDS) {
      const tier = seed.split('-')[1];
      const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: tier }), null, { seed, customContent: {} });
      const seat = (s.powerStructure?.factions || []).find((f) => f.isGoverning);
      out.push({ seed, name: s.name, culture: s.config?.culture ?? s._config?.culture ?? null, seat: seat ? `${seat.faction} ${seat.power} ${seat.powerLabel}` : null,
        rows: (s.powerStructure?.factions || []).map((f) => ({ faction: f.faction, share: f.power, word: f.powerLabel, band: powerLabelOf(f.power), lawRed: (f.powerLabel === 'Minor' || f.powerLabel === 'Suppressed') && CLAIMS.some((re) => re.test(String(f.desc))), desc: String(f.desc).slice(0, 160) })) });
    }
    writeFileSync(process.env.OUT || '/dev/stdout', JSON.stringify(out, null, 1));
  }, 600000);
});
