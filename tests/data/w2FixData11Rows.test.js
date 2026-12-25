/**
 * W2-FIX-DATA-11 (2026-11-14): the release bar's first measure (REVIEW-BAR-0, ten fresh towns read cold) put twenty-one
 * MEDIUM rows on the data lane's tables; each cure here is ranked on the census's 720 (`r2r-<size>-<i>` every dial random;
 * `r2s-<crisis>-<size>-<i>` the crisis forced, Random off) and the bar's ten, and reproduced false in census towns.
 *
 * THIS FILE REDS WHEN a town prints one of those lines again where its record makes it false, or when the town it is true
 * in loses it.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

const dials = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };

/** A census town, as its births script makes it. */
const bornCensus = (/** @type {string} */ seed) => {
  const forced = /^r2s-(.+)-(thorp|hamlet|village|town|city|metropolis)-\d+$/.exec(seed);
  const calm = /^r2r-(thorp|hamlet|village|town|city|metropolis)-\d+$/.exec(seed);
  const tier = forced ? forced[2] : /** @type {RegExpExecArray} */ (calm)[1];
  const cfg = forced ? { ...DEFAULT_CONFIG, ...dials, settType: tier, selectedStressesRandom: false, selectedStresses: [forced[1]] } : { ...DEFAULT_CONFIG, ...dials, settType: tier };
  return generateSettlementPipeline(birthConfig(cfg), null, { seed, customContent: {} });
};
/** @param {any} town @param {string} name */
const instOf = (town, name) => (town.institutions || []).find((/** @type {any} */ i) => i.name === name);

describe('W2-FIX-DATA-11: the bar\'s rows in the data lane\'s files', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 120_000);

  test('REVIEW-BAR-0 #185: the two smelter variants stand "between the mine and the smithy" only where both stand (r2r-town-1, r2r-town-9 no mine; r2r-town-92 no smith); r2r-town-11 keeps it', () => {
    const BETWEEN = /raw ore to refined metal, and the smithy buys the metal|over charcoal fire into metal the smith can work/;
    // RE-KEYED 2026-12-23 (RUN 24; the forge's figures set for the opening, SAMPLE CURES S1 to S18 and the six commits of the tuning): r2r-town-38 -> r2r-town-92, the lowest
    // r2r-town whose Smelter stands with no smith
    expectNoSeedFailures(collectSeedFailures(['r2r-town-1', 'r2r-town-9', 'r2r-town-92'], (seed) => {
      const town = bornCensus(seed);
      const smelter = instOf(town, 'Smelter');
      expect(smelter, `${seed} holds a Smelter`).toBeDefined();
      const lacks = seed === 'r2r-town-92' ? /smith|forge|metalwork/i : /\bmines?\b|mining/i;
      expect((town.institutions || []).filter((/** @type {any} */ i) => lacks.test(i.name)).map((/** @type {any} */ i) => i.name), `premise: ${seed} lacks its mine or its smith`).toEqual([]);
      // since the slips list (243) the two variants name no mine, so they may stand without one; they still name the smith, and never stand without one
      if (seed === 'r2r-town-92') expect(String(smelter.desc), seed).toMatch(/by the bar|in bars for whoever will buy them/);
      expect(String(smelter.desc), `${seed}: neither what it lacks`).toMatch(/ore/);
      expect(String(smelter.desc), seed).not.toMatch(seed === 'r2r-town-92' ? BETWEEN : /\bmines?\b|mining/i); // anchored: the same description is matched just above
    }), 'no mine or no smith: the smelter names neither');
    expect(String(instOf(bornCensus('r2r-town-11'), 'Smelter').desc)).toMatch(BETWEEN);
  }, 120_000);
});
