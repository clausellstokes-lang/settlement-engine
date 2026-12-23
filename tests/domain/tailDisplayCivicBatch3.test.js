/**
 * TAIL-DISPLAY-CIVIC · BATCH 3 (READ-ALL 19954; base: the batch-2 tip). The governance account
 * (domain/display/governanceAccount.js :: estrangedPowersOf) named a criminal row at the truce rung (`captureState:
 * 'equilibrium'`, type `tense`) as "at odds with" the hall, while that row's own narrative says the hall "leaves Thieves'
 * Guild alone because stamping it out would cost more than it saves" and the tab's DM line says the two leave each other
 * alone: 18 of the census's 720 towns at f663a2699. Such a row is no longer named as estranged; the account's seat and
 * standing still print, and a tense row at any other rung (the Occupation Authority's) is still "at odds with it".
 * Births of the census's own seeds (CENSUS-3 seedcfg.mjs :: cfgFor, the r2r- arm); cured pairs red at the base.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { governanceAccountOf, governanceStressTypesOf } from '../../src/domain/display/governanceAccount.js';
import { resolvePrimaryStress } from '../../src/generators/stressPriority.js';

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true,
  selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** @param {string} seed */
const born = (seed) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: seed.split('-')[1] }), null, { seed, customContent: {} });
/** @param {any} s */
const account = (s) => governanceAccountOf(s, { primaryStress: resolvePrimaryStress(governanceStressTypesOf(s)) })?.text || '';

// [seed, the sentence that must not print, the sentence of the account that still prints]
const CURED = [
  // RE-AIMED 2026-12-22 (the grid's law): the criminals' power is Organized Crime, and the lowest cities whose hall keeps the truce are 12 and 72 (were city-56 and metropolis-59, at another rung now)
  ['r2r-city-12', 'Organized Crime is at odds with it.', 'The City Council governs Lahf al-Jamal.'],
  // RE-AIMED 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a): was r2r-metropolis-44, whose criminals stand at another rung now; the lowest metropolis whose hall keeps the truce
  ['r2r-metropolis-0', 'Organized Crime is at odds with it.', 'The Grand Council governs Oke-pupa.'],
  ['r2r-city-72', 'Organized Crime is at odds with it.', 'The Guild Council governs Rafin-dawa.'], // RE-AIMED 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a): the same seed, was Tabernaeia; before it RE-AIMED 2026-12-22 by NAMES WIRE 4 (the owner's order, one people a town): the same three towns by seed, were Spitzgate, Tallchowk and Dongcheng; point 124: the arrangement the town's id draws
];
const KEPT = [['r2r-village-13', 'The Military and Religion are at odds with it.']]; // RE-AIMED 2026-12-23 (81215189b0): the Military stands beside Religion there now (was "Religion is at odds with it.")
// // RE-AIMED 2026-12-22 (the grid's law): was r2r-thorp-27 and its Occupation Authority, which holds the seat itself now
const TEXT = new Map();
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const seed of new Set([...CURED, ...KEPT].map((r) => r[0]))) TEXT.set(seed, account(born(seed)));
}, 600000);

describe('batch 3: a truce with the underworld is not called being at odds', () => {
  test('the truce rows are not named as at odds; the account still prints', () => {
    expect(CURED.filter(([seed, gone, still]) => TEXT.get(seed).includes(gone) || !TEXT.get(seed).includes(still))
      .map(([seed]) => seed)).toEqual([]);
  });
  test('a tense row at another rung is still at odds', () => {
    expect(KEPT.filter(([seed, kept]) => !TEXT.get(seed).includes(kept))).toEqual([]);
  });
});
