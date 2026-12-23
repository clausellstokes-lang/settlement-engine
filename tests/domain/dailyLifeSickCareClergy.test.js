/**
 * dailyLifeSickCareClergy.test.js — FAITH-CURE AR-15 (the fifteenth chair's ruling on ACCEPT A STOP-11, 2026-12-04;
 * its twin for AR-15b, STOP-18: dailyLifeMagicPractitioner.test.js): the Daily Life outsider line says no healer stands, or that the people who work magic HERE are
 * overworked, only where the Defense tab's own rows agree.
 *
 * AR-15: the thing `sick care` is PRESENT whenever Medical Readiness prints any care, clergy care included. The two share
 * one reader: the readiness row's "Clergy care" predicate lives in the fact's home (`facts/sickCare.js :: clergyCareOf`),
 * and `display/defenseDisplay.js`'s row reads it from there. H2, H3, H7, H8 and H9 exclude `sick care`, as before.
 * AR-15b: G0 ("Those who work magic here…") needs `magic practitioner`, read by the Arcane Support row's own census
 * (`magicReliance.js :: magicPractitioners`).
 *
 * The towns are ACCEPT A's own (its plan.json on lane/accept-read-a-2026-12-04, the Create page's DEFAULT_CONFIG at town
 * with the generate lane's riders): w1-town-4 "Lipotsy" (clergy care, "…will find no healer to call on") and w1-town-3
 * "Kitatang" (Arcane Support None, "Those who work magic here have more asked of them than they can give.").
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { deriveDailyLife } from '../../src/domain/dailyLife.js';
import { deriveSupportingCapabilities } from '../../src/domain/display/defenseDisplay.js';
import { clergyCareOf, sickCareOf } from '../../src/domain/facts/sickCare.js';
import { declarationOf } from '../../src/domain/facts/factVocabulary.js';
import { OUTSIDER_IMPRESSIONS } from '../../src/data/dailyLife/outsiderImpressions.js';

/** ACCEPT A's plan rows, the config whole (each row's config is DEFAULT_CONFIG at town plus the lane's riders). */
const CREATE_TOWN = Object.freeze({
  settType: 'town', population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded',
  contentBoundaries: null, settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50,
  priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true,
  nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true,
  customName: '', customInstitutions: [], customResources: [], customTradeRoutes: [], powerDynamicsConfig: null,
  defenseScenarioConfig: null, _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true,
});
/** The town that stands for Lipotsy (was seed mx99sgwy003x5azt4jutu3gb). */
const LIPOTSY = 'ar15-guard-26';
const NO_HEALER = ['H2', 'H3', 'H7', 'H8', 'H9'].map((id) => /** @type {{ id: string, text: string }} */ (OUTSIDER_IMPRESSIONS['services.healing'].find((l) => l.id === id)));
/** @param {any} t @param {string} label */
const row = (t, label) => (deriveSupportingCapabilities(t) || []).find((/** @type {any} */ r) => r?.label === label)?.status ?? null;
/** @param {any} t */
const printed = (t) => JSON.stringify(deriveDailyLife(t));

/** @type {Record<string, any>} */ const TOWN = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  TOWN.lipotsy = generateSettlementPipeline(birthConfig({ ...CREATE_TOWN }), null, { seed: LIPOTSY, customContent: {} });
  TOWN.grid = Array.from({ length: 36 }, (_, i) => generateSettlementPipeline(birthConfig({ ...CREATE_TOWN, settType: ['hamlet', 'village', 'town', 'city'][i % 4] }), null, { seed: `ar15-guard-${i}`, customContent: {} }));
}, 300000);

describe('AR-15: no "no healer" line where the Defense tab prints care', () => {
  it('the fixture: the town that stands for Lipotsy prints "Clergy care"', () => {
    // RE-KEYED 2026-12-23 (RUN 19; 3d53e4737e, what stands where): was Lipotsy's own seed (named Chervenaaw since the grid's law), which keeps a hospital now and rightly prints it; its
    // stand-in is Anbu, the lowest town of this file's own family that prints clergy care
    expect(TOWN.lipotsy.name).toBe('Anbu');
    expect(row(TOWN.lipotsy, 'Medical Readiness')).toBe('Clergy care');
  });
  it('that town holds sick care, and its Daily Life says no line that no healer stands', () => {
    expect(sickCareOf(TOWN.lipotsy)).toBe(true);
    const page = printed(TOWN.lipotsy);
    expect(NO_HEALER.filter((l) => page.includes(l.text)).map((l) => l.id)).toEqual([]);
  });
  it('one reader: the readiness row prints care exactly where the fact holds sick care (36 births, four tiers)', () => {
    const disagree = TOWN.grid.filter((/** @type {any} */ t) => (row(t, 'Medical Readiness') !== 'None') !== sickCareOf(t)).map((/** @type {any} */ t) => t.name);
    expect(disagree).toEqual([]);
    expect(TOWN.grid.some((/** @type {any} */ t) => row(t, 'Medical Readiness') === 'Clergy care' && clergyCareOf(t)), 'anti-vacuity: clergy care is met').toBe(true);
  });
  it('the five lines still exclude the fact, by their own declaration', () => {
    for (const l of NO_HEALER) expect(declarationOf(l).excludes, l.id).toContain('sick care');
  });
});
