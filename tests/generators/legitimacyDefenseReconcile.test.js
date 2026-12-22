/**
 * legitimacyDefenseReconcile.test.js — [generators-pipeline-6].
 *
 * The assembly defense-readiness patch rewrites publicLegitimacy's label and
 * gov/crim multipliers when the readiness delta crosses a band, but the faction
 * powers had already been scaled by generatePowerStructure using the PROVISIONAL
 * multipliers — so the displayed multipliers contradicted the faction shares.
 * The fix re-derives faction powers from their preserved rawPower base with the
 * patched multipliers.
 *
 * Invariant pinned: the final faction powers are SELF-CONSISTENT with the final
 * publicLegitimacy multipliers — re-running applyLegitimacyMultipliers from
 * rawPower reproduces the exact same powers. Pre-fix this failed for every
 * band-crossing settlement (powers scaled by provisional, multipliers patched).
 *
 * RE-AIMED TO THE BAND BEFORE THE CUT OF THE RULER'S RANK (POWER LAW; the chair's ruling of 17:10 UTC on 2026-12-20,
 * SIGNED BY THE CHAIR; every assertion and every seed kept): the cut of the ruler's rank is laid after the last write of
 * a share and no share is multiplied again (the ruling of 15:34), so a town's shares agree with the legitimacy its fares
 * gave, and the old sentence cannot hold where the cut moves the word. Where the breakdown holds a `place` row, the
 * re-derivation reads the final object with the score less that row and its band spread over; where none stands, the
 * final object itself, the same object, so the reading is to the letter the old one.
 *
 * READ BEFORE THE ROAD ON THE HUNDRED (the crime orders of 2026-12-21, 832888c3aa): the criminal power then holds what its
 * money buys and the others share the rest, on the finished record (`weightPass.js`), so the shares of the multipliers are read
 * as the run's last step leaves them, with the legitimacy of that step.
 */

import { describe, test, expect } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { applyLegitimacyMultipliers } from '../../src/generators/factionDynamics.js';
import { legitimacyBandAt } from '../../src/domain/factions/legitimacyPlace.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const gen = (config, seed) => generateSettlementPipeline(config, null, { seed, customContent: {} });
/** The town as the run's last step leaves it, before the finished record is weighed. */
const assembled = (config, seed) => {
  let town = null;
  generateSettlementPipeline(config, null, { seed, customContent: {}, onStep: (_step, ctx) => { if (ctx.settlement) town = structuredClone(ctx.settlement); } });
  return town;
};

// Re-derive faction powers from rawPower with the settlement's FINAL legitimacy.
function rederivePowers(factions, finalLeg, tier) {
  const place = finalLeg?.breakdown?.place;
  const before = typeof place === 'number' ? finalLeg.score - place : null;
  const publicLeg = before === null ? finalLeg : { ...finalLeg, score: before, ...legitimacyBandAt(before) };
  const clone = factions.map((f) => ({ ...f }));
  for (const f of clone) if (typeof f.rawPower === 'number') f.power = f.rawPower;
  applyLegitimacyMultipliers(clone, publicLeg, tier);
  const m = {};
  for (const f of clone) m[f.faction] = f.power;
  return m;
}

// The same re-derivation read from the FINAL object, the cut left in (the old reading, to the letter).
function rederivePowersFromFinal(factions, publicLeg, tier) {
  const clone = factions.map((f) => ({ ...f }));
  for (const f of clone) if (typeof f.rawPower === 'number') f.power = f.rawPower;
  applyLegitimacyMultipliers(clone, publicLeg, tier);
  const m = {};
  for (const f of clone) m[f.faction] = f.power;
  return m;
}

describe('[generators-pipeline-6] faction powers agree with the patched legitimacy multipliers', () => {
  const CASES = [];
  // No neighbour bound (the corpus shape): factions are the base roster, all
  // carrying rawPower — so the invariant is exact.
  for (const tier of ['thorp', 'village', 'town', 'city', 'metropolis']) {
    for (let i = 0; i < 6; i++) CASES.push({ tier, seed: `p6-${tier}-${i}` });
  }

  test('every settlement is self-consistent (powers == re-derived from final legitimacy before the cut of the ruler\'s rank)', () => {
    let checked = 0;
    const failures = collectSeedFailures(CASES, ({ tier, seed }) => {
      const s = assembled({ settType: tier, culture: 'germanic', terrainOverride: 'plains', tradeRouteAccess: 'road' }, seed);
      const ps = s.powerStructure;
      if (!ps?.factions?.length || !ps.publicLegitimacy) return;
      checked++;
      const actual = {};
      for (const f of ps.factions) actual[f.faction] = f.power;
      expect(actual, `${tier}/${seed} powers vs re-derivation`).toEqual(rederivePowers(ps.factions, ps.publicLegitimacy, s.config.tier));
    });
    expect(checked).toBeGreaterThan(0); // non-vacuous
    expectNoSeedFailures(failures, 'every settlement is self-consistent with its final legitimacy multipliers');
  }, 120_000); // its own budget, carrying the measured figure (CI-FIT-3, CLOSE-5, 2026-11-23): 8.3 s lit in the final census at c1128c8f6; about 15.2 s on a CI runner (the measured factor), over three quarters of the default 20 s

  // POWER LAW (the chair's ruling of 17:10 UTC on 2026-12-20, point 3): a seed of this file whose breakdown holds a
  // `place` row and whose word the cut did not move re-derives equal from the FINAL object too: the two readings agree
  // wherever the band is one. The seeds: p6-thorp-0, p6-thorp-1, p6-village-0, p6-village-1, p6-village-4,
  // p6-village-5, p6-town-5 (each cut, none moved across a band).
  test('a seed with a place row whose word did not move re-derives equal from the final object too', () => {
    let checked = 0;
    for (const { tier, seed } of CASES) {
      const s = gen({ settType: tier, culture: 'germanic', terrainOverride: 'plains', tradeRouteAccess: 'road' }, seed);
      const L = s.powerStructure?.publicLegitimacy;
      if (typeof L?.breakdown?.place !== 'number' || legitimacyBandAt(L.score - L.breakdown.place).label !== L.label) continue;
      checked++;
      expect(rederivePowersFromFinal(s.powerStructure.factions, L, s.config.tier), seed).toEqual(rederivePowers(s.powerStructure.factions, L, s.config.tier));
    }
    expect(checked).toBeGreaterThan(0); // non-vacuous
  }, 120_000);

  // Non-corpus terrains/routes with weaker defense readiness (isolated/none) are
  // the ones most likely to cross a band — exercise them too.
  test('band-prone settlements (isolated/none routes) stay self-consistent before the cut of the ruler\'s rank', () => {
    for (const [terrainOverride, tradeRouteAccess] of [['forest', 'isolated'], ['plains', 'none'], ['desert', 'road']]) {
      for (let i = 0; i < 4; i++) {
        const s = assembled({ settType: 'town', culture: 'germanic', terrainOverride, tradeRouteAccess }, `p6b-${terrainOverride}-${i}`);
        const ps = s.powerStructure;
        if (!ps?.factions?.length || !ps.publicLegitimacy) continue;
        const actual = {};
        for (const f of ps.factions) actual[f.faction] = f.power;
        expect(actual).toEqual(rederivePowers(ps.factions, ps.publicLegitimacy, s.config.tier));
      }
    }
  });
});
