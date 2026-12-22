/**
 * arcaneAdvisoryNotOnHolder.test.js — FAITH-CURE AR-13 (the fifteenth chair's ruling on ACCEPT A STOP-9, 2026-12-04): a power
 * that HOLDS the governing seat is not told it stands outside it. Under the seat law the form (the Arcane Council) governs and
 * the power the page's "Seat held by" row names (`domain/dossier/powerStrata.js :: rulingChainOf`, over
 * `seat/holderOfSeat.js :: holderOf`) holds it; TAIL-POWERS-B-2's twin ("Magical practitioners outside the seat hold no office
 * of their own…") is for the practitioners who do NOT hold it, and the base advisory line ("…consulted but not formally
 * empowered…") is as false there. `claimStanding.js :: settleClaimsToLabel` withholds both on the holder's own card; the
 * twin stands, as ruled, for every other arcane power under an arcane seat (arcaneAdvisoryReadsTheSeat.test.js).
 *
 * The town is the acceptance read's: seed mx99sgwy000dw6uq0d5pm5gk "Novoichi" (ACCEPT A's plan row w1-town-1: the Create
 * page's DEFAULT_CONFIG at town, with the generate lane's riders), where Arcane Orders holds the Arcane Council's seat.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig as newBirth, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { rulingChainOf } from '../../src/domain/dossier/powerStrata.js';
import { ARCANE_WITHOUT_PRACTITIONERS } from '../../src/generators/power/claimStanding.js';

/** BORN UNDER LAW 2 (the dial at 3, 2026-12-22): the towns named here were read under the law before the grid of governments. @param {any} c */
const birthConfig = (c) => ({ ...newBirth(c), _seatLawVersion: 2 });

/** ACCEPT A's plan row w1-town-1, whole (docs/chair/2026-12-04/fifteenth/accept-read-a/plan.json on lane/accept-read-a-2026-12-04). */
const W1_TOWN_1 = Object.freeze({
  settType: 'town', population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded',
  contentBoundaries: null, settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50,
  priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true,
  nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true,
  customName: '', customInstitutions: [], customResources: [], customTradeRoutes: [], powerDynamicsConfig: null,
  defenseScenarioConfig: null, _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true,
});
/** Every advisory line and its practitioner-free twin (the four sentences that say a power stands outside the seat). */
const ADVISORY_LINES = ARCANE_WITHOUT_PRACTITIONERS.flat();

describe('AR-13: the power that holds the seat is not told it stands outside it', () => {
  /** @type {any} */ let town;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    town = generateSettlementPipeline(birthConfig({ ...W1_TOWN_1 }), null, { seed: 'mx99sgwy000dw6uq0d5pm5gk', customContent: {} });
  }, 120000);

  it('the fixture: Starogorsk (Novoichi in the older names), the Arcane Council the form, Arcane Orders the holder', () => {
    expect(town.name).toBe('Starogorsk');
    const chain = rulingChainOf(town, { audience: 'owner' });
    expect(chain.power?.name).toBe('Arcane Council');
    expect(chain.faction?.name).toBe('Arcane');
  });

  it('the holder\'s card carries no advisory line, and still speaks', () => {
    const holder = town.powerStructure.factions.find((/** @type {any} */ f) => f.faction === 'Arcane');
    const desc = String(holder?.desc || '');
    expect(desc.length, 'anti-vacuity: the card has a description').toBeGreaterThan(0);
    expect(ADVISORY_LINES.filter((l) => desc.includes(l)), `Arcane: ${desc}`).toEqual([]);
  });

  it('the holder is read for the audience that prints it: the players\' page names the same holder', () => {
    expect(rulingChainOf(town, { audience: 'reader' }).faction?.name).toBe('Arcane');
  });
});
