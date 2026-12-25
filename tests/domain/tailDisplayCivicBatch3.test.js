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
  // RE-KEYED 2026-12-23 (3d53e4737e, 3d544685b9, d4c98b156a: what stands, how a place is ruled, the cultures): the lowest city and metropolis whose
  // account would name Organized Crime so without the truce (the premise below) are city-3 and metropolis-8 (were city-12 and metropolis-44); city-72 stands, renamed
  ['r2r-city-3', 'Organized Crime is at odds with it.', 'The City Assembly governs Panporos.'],
  // RE-KEYED 2026-12-25: metropolis-8 -> -10, city-72 -> -30, why: their halls keep no truce with it now; the lowest of each family not yet here that do
  ['r2r-metropolis-10', 'Organized Crime is at odds with it.', 'The Royal Authority governs Botnhaug.'],
  ['r2r-city-30', 'Organized Crime is at odds with it.', 'Dolnoskakavitsa is governed by the Merchant Council.'], // RE-AIMED 2026-12-22 by NAMES WIRE 4 (the owner's order, one people a town): the same three towns by seed, were Spitzgate, Tallchowk and Dongcheng; point 124: the arrangement the town's id draws
];
const KEPT = [['r2r-village-13', 'The Military and Religion are at odds with it.']]; // RE-AIMED 2026-12-23 (81215189b0): the Military stands beside Religion there now (was "Religion is at odds with it.")
// // RE-AIMED 2026-12-22 (the grid's law): was r2r-thorp-27 and its Occupation Authority, which holds the seat itself now
const TEXT = new Map();
/** The account of the same town were its criminals at no truce. @type {Map<string, string>} */
const NO_TRUCE = new Map();
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const seed of new Set([...CURED, ...KEPT].map((r) => r[0]))) {
    const s = born(seed);
    TEXT.set(seed, account(s));
    const c = structuredClone(s);
    for (const rel of c.powerStructure?.factionRelationships || []) if (rel.type === 'tense' && rel.captureState === 'equilibrium') delete rel.captureState;
    NO_TRUCE.set(seed, account(c));
  }
}, 600000);

describe('batch 3: a truce with the underworld is not called being at odds', () => {
  test('the truce rows are not named as at odds; the account still prints', () => {
    expect(CURED.filter(([seed, gone]) => !NO_TRUCE.get(seed).includes(gone)).map(([seed]) => seed), 'premise: a truce with the underworld stands, and without it the account names it').toEqual([]);
    expect(CURED.filter(([seed, gone, still]) => TEXT.get(seed).includes(gone) || !TEXT.get(seed).includes(still))
      .map(([seed]) => seed)).toEqual([]);
  });
  test('a tense row at another rung is still at odds', () => {
    expect(KEPT.filter(([seed, kept]) => !TEXT.get(seed).includes(kept))).toEqual([]);
  });
});
