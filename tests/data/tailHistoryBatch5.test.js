/**
 * TAIL-HISTORY-4 batch 5 (2026-11-15; the chair's ruling Y16, the exports' read X9 30563, 07927, 03878, 03872-03877,
 * 00590, 29930, 08729): A TIMELINE EVENT'S LASTING EFFECT NAMES ONLY WHAT THE PLACE CAN HOLD. Measured on the census's
 * 720 (false / printing): watch towers and muster drills with no force of any kind (28 / 157); a levy roster kept in
 * the archive (34 / 142), a standing security office (57 / 184), denunciation records sealed in the archive (65 / 202)
 * and a standing council of arbitration (7 / 112) below a town; two rival congregations in a thorp (12 / 136); grain
 * reserves mandated by ordinance below a village or under a famine (17 / 46). The file's form: a declared sibling set in
 * `historyData.js :: HISTORY_DESC_SIBLINGS`, the twin true where the original is refused, draw-free
 * (`generators/history/sizedLastingEffects.js`). The tabs' event card and the exports' history section print the one field.
 *
 * THIS FILE REDS WHEN a cured effect prints again in a town that makes it false (each with what prints instead), or when
 * the original stops printing where the town holds what it names (each KEEP).
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';
import { atomHolds } from '../../src/domain/facts/factVocabulary.js';

const dials = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };

/** A census town, as its births script makes it. */
const bornCensus = (/** @type {string} */ seed) => {
  const forced = /^r2s-(.+)-(thorp|hamlet|village|town|city|metropolis)-\d+$/.exec(seed);
  const calm = /^r2r-(thorp|hamlet|village|town|city|metropolis)-\d+$/.exec(seed);
  const tier = forced ? forced[2] : /** @type {RegExpExecArray} */ (calm)[1];
  const cfg = forced ? { ...DEFAULT_CONFIG, ...dials, settType: tier, selectedStressesRandom: false, selectedStresses: [forced[1]] } : { ...DEFAULT_CONFIG, ...dials, settType: tier };
  return generateSettlementPipeline(birthConfig(cfg), null, { seed, customContent: {} });
};

/**
 * The fact each original names: it holds in every KEEP town and fails in every MUST NOT town, asserted first, so that the
 * next move of the forge says at once what is missing. @type {Array<[RegExp, (t: any) => boolean]>}
 */
const FACT = [
  [/Watch towers/, (t) => atomHolds('guardPresence', factsOf(t)) === true],
  [/levy roster|security office|Denunciation records|council of arbitration/, (t) => ['town', 'city', 'metropolis'].includes(t.tier)],
  [/rival congregations/, (t) => t.tier !== 'thorp'],
  [/grain reserves/, (t) => !['thorp', 'hamlet'].includes(t.tier) && ![t.stress].flat().some((/** @type {any} */ c) => c?.type === 'famine')],
];
/** @param {any} town @param {RegExp} line */
const factHolds = (town, line) => { const row = FACT.find(([re]) => re.test(line.source)); if (!row) throw new Error(`no fact for ${line}`); return row[1](town); };

const effectsOf = (/** @type {any} */ town) => (town.history?.historicalEvents || []).flatMap((/** @type {any} */ e) => e.lastingEffects || []).join(' · ');

// RE-KEYED 2026-12-23 (RUN 24; the forge's figures set for the opening, SAMPLE CURES S1 to S18 and the six commits of the tuning):
// each seed is the lowest of its family that holds the row's premise and prints its words. Moved: r2r-thorp-32 -> r2r-thorp-35; r2s-wartime-hamlet-3 -> r2s-wartime-hamlet-16; r2s-mass_migration-village-2 -> r2s-mass_migration-village-14; r2s-mass_migration-village-0 -> r2s-mass_migration-village-10; r2r-thorp-1 -> r2r-thorp-13; r2s-wartime-village-3 -> r2s-wartime-village-2; r2r-thorp-5 -> r2r-thorp-2; r2r-village-0 -> r2r-village-87; r2r-thorp-21 -> r2r-thorp-7; r2s-famine-metropolis-1 -> r2s-famine-metropolis-0.
/** [seed, the false words, what prints instead on the same slot (the declared twin)] */
const MUST_NOT = [
  ['r2r-thorp-35', /Watch towers and muster drills/, /Every household still knows where to run if the alarm is raised again/],
  ['r2s-wartime-hamlet-16', /Watch towers and muster drills/, /Every household still knows where to run if the alarm is raised again/],
  ['r2r-thorp-13', /standing levy roster/, /The heads of the families still keep count of who could be called on to fight/],
  ['r2s-mass_migration-village-14', /standing levy roster/, /The heads of the families still keep count of who could be called on to fight/],
  ['r2r-thorp-4', /There is still a security office here/, /Neighbours still watch one another, and the old informers are not forgotten/],
  ['r2s-mass_migration-village-10', /There is still a security office here/, /Neighbours still watch one another, and the old informers are not forgotten/],
  ['r2r-thorp-13', /Denunciation records/, /The names denounced in the panic are still remembered, and not forgiven/],
  ['r2s-wartime-village-2', /Denunciation records/, /The names denounced in the panic are still remembered, and not forgiven/],
  ['r2r-thorp-2', /Two rival congregations/, /The faithful are still divided over how they ought to worship/],
  ['r2s-plague_onset-thorp-2', /Two rival congregations/, /The faithful are still divided over how they ought to worship/],
  ['r2r-hamlet-51', /standing council of arbitration/, /Wage disputes have been settled by the heads of the families ever since/],
  ['r2r-village-87', /standing council of arbitration/, /Wage disputes have been settled by the heads of the families ever since/],
  ['r2r-thorp-7', /Emergency grain reserves mandated by ordinance/, /Every household has put grain by against lean years since the shortage/],
  ['r2s-famine-town-0', /Emergency grain reserves mandated by ordinance/, /Grain was put by against lean years after the shortage, and it has not been enough/],
  ['r2s-famine-metropolis-0', /Emergency grain reserves mandated by ordinance/, /Grain was put by against lean years after the shortage, and it has not been enough/],
];
// RE-KEYED 2026-12-23 (RUN 24; the forge's figures set for the opening, SAMPLE CURES S1 to S18 and the six commits of the tuning):
// each seed is the lowest of its family that holds the row's premise and prints its words. Moved: r2r-thorp-16 -> r2r-thorp-26; r2r-town-17 -> r2r-town-1; r2r-town-1 -> r2r-town-6; r2r-town-16 -> r2r-town-4; r2r-hamlet-4 -> r2r-hamlet-61; r2r-town-0 -> r2r-town-14; r2r-village-3 -> r2r-village-39.
/** [seed, the true original that must still print] */
const KEEP = [
  ['r2r-thorp-26', /Watch towers and muster drills maintained since the alarm/],
  ['r2r-town-1', /A standing levy roster kept ready in the town archive/],
  ['r2r-town-6', /There is still a security office here, with informants of its own/],
  ['r2r-town-4', /Denunciation records from the panic remain sealed in the archive/],
  ['r2r-hamlet-61', /Two rival congregations still divide the settlement's faithful/],
  ['r2r-town-14', /Wage disputes are settled by a standing council of arbitration, founded that year/],
  ['r2r-village-39', /Emergency grain reserves mandated by ordinance since the shortage/],
];

describe('TAIL-HISTORY batch 5 (Y16): a lasting effect names only the force, office or archive the place can hold', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 120_000);

  test('MUST NOT: the cured effects leave the towns that make them false; the twin prints instead', () => {
    expectNoSeedFailures(collectSeedFailures(MUST_NOT.map(([seed], i) => `${i}|${seed}`), (key) => {
      const [i, seed] = key.split('|');
      const [, gone, instead] = MUST_NOT[Number(i)];
      const town = bornCensus(String(seed));
      expect(factHolds(town, /** @type {RegExp} */ (gone)), `premise: ${key} holds nothing the original names`).toBe(false);
      const s = effectsOf(town);
      expect(s, key).toMatch(/** @type {RegExp} */ (instead));
      // anchored: the same text is shown directly above to print what stands on the slot instead
      expect(s, key).not.toMatch(/** @type {RegExp} */ (gone));
    }), 'the false lasting effects');
  }, 600_000);

  test('KEEP: the original prints where the town holds what it names', () => {
    expectNoSeedFailures(collectSeedFailures(KEEP.map(([seed], i) => `${i}|${seed}`), (key) => {
      const [i, seed] = key.split('|');
      const town = bornCensus(String(seed));
      expect(factHolds(town, /** @type {RegExp} */ (KEEP[Number(i)][1])), `premise: ${key} holds what the original names`).toBe(true);
      expect(effectsOf(town), key).toMatch(/** @type {RegExp} */ (KEEP[Number(i)][1]));
    }), 'the true originals');
  }, 600_000);
});
