/**
 * tests/generators/warContractsSecretProsperity.test.js — R2-CODE-A-2, the cold list REVIEW-W2A-3 MEDIUM #723:
 * "Secret: Took a private share of the war contracts that made the settlement rich…" on a person in a city whose
 * record reads Poor ("The place earns less than it spends."). The wartime secret presumes the war made the place
 * rich: it declares the prosperity band it needs (`prosperity: ≥ comfortable`, the vocabulary's band, read from the
 * record's own prosperity), and the secret draw (`npcGenerator.js :: generateCrimeLevel`, through `drawDeclared`)
 * resolves a refused pick draw-free to an admitted row.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { STRESS_INSTITUTION_EFFECTS } from '../../src/data/stressInstitutionEffects.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
// RE-PICKED 2026-12-22 (the grid of governments, the names by people, the crime road): the lowest seed of the same family that holds the row's own rule: r2s-wartime-city-1 -> r2s-wartime-city-0

const RICH = /war contracts that made the settlement rich/;
const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** @param {string} seed */
function born(seed) {
  const r = seed.match(/^r2r-(\w+)-\d+$/);
  const c = seed.match(/^r2s-(\w+)-(thorp|hamlet|village|town|city|metropolis)-\d+$/);
  const w = seed.match(/^rw3-(\w+)-([a-z_+]+)-\d+$/);
  const cfg = r ? { ...DEFAULT_CONFIG, ...DIALS, settType: r[1] }
    : c ? { ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [c[1]], selectedStressesRandom: false, settType: c[2] }
      : { ...DEFAULT_CONFIG, settType: w?.[1], selectedStressesRandom: false, selectedStresses: !w || w[2] === 'calm' ? [] : w[2].split('+'), _randomizePriorities: true };
  return /** @type {any} */ (generateSettlementPipeline(birthConfig(cfg), null, { seed, customContent: {} }));
}
/** @param {any} s */
const holders = (s) => (s.npcs || []).filter((/** @type {any} */ n) => RICH.test(n.secret?.what || ''));

describe('the war-contracts secret needs a town the war made rich', () => {
  it('declares the prosperity band it presumes', () => {
    const row = /** @type {any} */ (STRESS_INSTITUTION_EFFECTS.wartime.find((e) => RICH.test(e.secret)));
    expect(row?.needs).toContain('prosperity: ≥ comfortable');
  });
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  it('a town below comfortable carries no such secret (every row)', () => {
    expectNoSeedFailures(collectSeedFailures([['rw3-city-wartime-1'], ['r2s-wartime-town-0'], ['r2s-wartime-village-1'], ['r2s-wartime-city-0']], ([seed]) => {
      const s = born(seed);
      expect(['Struggling', 'Poor', 'Moderate'], `${seed}: below comfortable (a band of the record's ladder)`).toContain(s.economicState.prosperity);
      // anchored: the line above shows this prosperity is a live band of the ladder, below comfortable
      expect(['Comfortable', 'Prosperous', 'Wealthy'], `${seed}: below comfortable`).not.toContain(s.economicState.prosperity);
      expect(holders(s), `${seed}: carries no such secret`).toEqual([]);
    }), 'a town below comfortable carries no such secret');
  });
  // RE-PICKED BY THE PREMISE (THE FLIP, CLOSE-6 F-FORTUNE, 2026-11-23): lit (the fortune law on), r2s-wartime-city-0 reads
  // Moderate. Re-scanned r2s-wartime-city-0..99 lit for the case's own predicate (the label Comfortable): 6 13 53 59 ...; 6
  // is the first (was r2s-wartime-city-0)
  // RE-AIMED 2026-12-23 (DIAL 5: the trades' own chance and the budget of houses, 3d53e4737e): r2s-wartime-city-6 reads Poor now -> r2s-wartime-city-1, Comfortable with one holder
  it('r2s-wartime-city-1: a comfortable town keeps it', () => {
    const s = born('r2s-wartime-city-1');
    expect(s.economicState.prosperity).toBe('Comfortable');
    expect(holders(s).length).toBe(1);
  });
});
