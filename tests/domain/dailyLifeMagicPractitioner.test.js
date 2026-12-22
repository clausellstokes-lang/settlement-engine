/**
 * dailyLifeMagicPractitioner.test.js — FAITH-CURE AR-15b (the fifteenth chair's ruling on ACCEPT A STOP-18, 2026-12-04;
 * its twin for AR-15, STOP-11: dailyLifeSickCareClergy.test.js): the Daily Life outsider line says no healer stands, or that the people who work magic HERE are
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
import { magicPractitioners } from '../../src/domain/magicReliance.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';
import { atomHolds, declarationOf } from '../../src/domain/facts/factVocabulary.js';
import { OUTSIDER_IMPRESSIONS } from '../../src/data/dailyLife/outsiderImpressions.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

/** ACCEPT A's plan rows, the config whole (each row's config is DEFAULT_CONFIG at town plus the lane's riders). */
const CREATE_TOWN = Object.freeze({
  settType: 'town', population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded',
  contentBoundaries: null, settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50,
  priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true,
  nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true,
  customName: '', customInstitutions: [], customResources: [], customTradeRoutes: [], powerDynamicsConfig: null,
  defenseScenarioConfig: null, _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true,
});
const G0 = /** @type {{ id: string, text: string }} */ (OUTSIDER_IMPRESSIONS['services.magical'].find((l) => l.id === 'G0'));
/** @param {any} t @param {string} label */
const row = (t, label) => (deriveSupportingCapabilities(t) || []).find((/** @type {any} */ r) => r?.label === label)?.status ?? null;
/** @param {any} t */
const printed = (t) => JSON.stringify(deriveDailyLife(t));

/** @type {Record<string, any>} */ const TOWN = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  TOWN.kitatang = generateSettlementPipeline(birthConfig({ ...CREATE_TOWN }), null, { seed: 'mx99sgwy002x4wasceqahqxo', customContent: {} });
  TOWN.grid = Array.from({ length: 36 }, (_, i) => generateSettlementPipeline(birthConfig({ ...CREATE_TOWN, settType: ['hamlet', 'village', 'town', 'city'][i % 4] }), null, { seed: `ar15-guard-${i}`, customContent: {} }));
}, 300000);

describe('AR-15b: no line of people who work magic here where Arcane Support finds none', () => {
  it('the fixture: Kitatang prints "Arcane Support · None" and magic works there', () => {
    expect(TOWN.kitatang.name).toBe('Gangcheon'); // RE-AIMED 2026-12-22 by NAMES WIRE 4 (the owner's order, one people a town): the same town by seed, was Akatian; RE-AIMED 2026-12-21 by NAMES WIRE 3 (the owner's order to quadruple the pools): the same town's new name; was Kitatang
    expect(row(TOWN.kitatang, 'Arcane Support')).toBe('None');
    expect(atomHolds('magic', factsOf(TOWN.kitatang))).toBe(true);
  });
  it('Kitatang\'s Daily Life does not say that those who work magic here are overworked', () => {
    // anchored (the join's negativeAssertionAnchor lint): the same slot and branch print G1 in G0's place, so the page is live
    const G1 = /** @type {{ id: string, text: string }} */ (OUTSIDER_IMPRESSIONS['services.magical'].find((l) => l.id === 'G1'));
    expectAbsentWithAnchor(printed(TOWN.kitatang), G0.text, G1.text, 'Kitatang: the magical lens says G1, never G0');
  });
  it('G0 needs the practitioner atom, and the atom reads the Arcane Support census', () => {
    expect(declarationOf(G0).needs).toContain('magic practitioner');
    for (const t of [TOWN.kitatang, ...TOWN.grid]) expect(atomHolds('magic practitioner', factsOf(t)), t.name).toBe(magicPractitioners(t).length > 0);
    expect(TOWN.grid.some((/** @type {any} */ t) => magicPractitioners(t).length > 0), 'anti-vacuity: a practitioner is met').toBe(true);
  });
});
