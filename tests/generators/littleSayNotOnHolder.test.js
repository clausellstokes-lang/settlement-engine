/**
 * littleSayNotOnHolder.test.js — FAITH-CURE AR-13c (the fifteenth chair's rulings of 2026-12-04, 19:57 and 21:22 UTC (c)): the
 * power that HOLDS the governing seat (the Power tab's "Seat held by" row: `powerStrata.js :: rulingChainOf`) is not told on
 * its own card that it has little say ("…at the margins…", "…little say in how the place is run", "…carry little weight…",
 * "…rarely decisive", "…other powers set…", "…limited political reach…"), nor the noble rank note that leaned on such a line
 * ("Still ahead of merchant interests in real influence, for now. They know the gap is narrowing…"). Every other power keeps
 * them. Withheld on the final record (`claimStanding.js :: settleArcaneToPractitioners`), the words unchanged.
 *
 * The births: ACCEPT A's Create config (its plan row w1-town-1's config) at each of the six sizes, seeds `ar13-create-<i>`,
 * the corpus the unit was measured on; create-287 is a holder card that read "Hereditary landowners …; they shape decisions
 * at the margins more than they command them. Still ahead of merchant interests…".
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig as newBirth, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { rulingChainOf } from '../../src/domain/dossier/powerStrata.js';

/** BORN UNDER LAW 2 (the dial at 3, 2026-12-22): the towns named here were read under the law before the grid of governments. @param {any} c */
const birthConfig = (c) => ({ ...newBirth(c), _seatLawVersion: 2 });

const CREATE = Object.freeze({
  population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded',
  contentBoundaries: null, settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50,
  priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true,
  nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true,
  customName: '', customInstitutions: [], customResources: [], customTradeRoutes: [], powerDynamicsConfig: null,
  defenseScenarioConfig: null, _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true,
});
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** The unit's measure: a sentence that says a power has little say (the nine lines' own words). */
const LITTLE_SAY = /at the margins|little say in how the place is run|rarely decisive|other powers set|other powers hold more|carry little weight|holds no office in the hall|limited political reach/;
const NOTE = 'Still ahead of merchant interests in real influence, for now.';

/** @param {number} i */
function born(i) {
  const cfg = { ...CREATE, settType: TIERS[i % 6] };
  delete (/** @type {any} */ (cfg)).population;
  return generateSettlementPipeline(birthConfig(cfg), null, { seed: `ar13-create-${i}`, customContent: {} });
}
/** @param {any} t @returns {{ holder: any, others: any[] }} */
function cards(t) {
  const chain = rulingChainOf(t, { audience: 'owner' });
  const name = chain.faction && chain.faction.name !== chain.power?.name ? chain.faction.name : null;
  const facs = t.powerStructure?.factions || [];
  return { holder: name ? facs.find((/** @type {any} */ f) => f.faction === name) : null, others: facs.filter((/** @type {any} */ f) => f.faction !== name) };
}

describe('AR-13c: the seat\'s holder is not told on its own card that it has little say', () => {
  /** @type {any[]} */ let towns;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    towns = [...Array.from({ length: 60 }, (_, i) => born(i)), born(287)];
  }, 300000);

  it('create-287: the noble holder\'s card reads whole, without the little-say line or the note that leaned on it', () => {
    const { holder } = cards(towns[towns.length - 1]);
    const desc = String(holder?.desc || '');
    expect(desc.length, 'anti-vacuity: a holder apart, with a card').toBeGreaterThan(0);
    expect(LITTLE_SAY.test(desc), desc).toBe(false);
    expect(desc.includes(NOTE), desc).toBe(false);
    expect(/^(Still|They know the gap)/.test(desc), desc).toBe(false);
  });

  it('61 births: no holder card says it has little say; other powers still do', () => {
    const onHolders = towns.map(cards).filter((c) => c.holder && LITTLE_SAY.test(String(c.holder.desc))).map((c) => `${c.holder.faction}: ${c.holder.desc}`);
    expect(onHolders).toEqual([]);
    expect(towns.map(cards).some((c) => c.holder), 'anti-vacuity: holders apart are met').toBe(true);
    expect(towns.some((t) => cards(t).others.some((f) => LITTLE_SAY.test(String(f.desc)))), 'anti-vacuity: a non-holder keeps such a line').toBe(true);
  });
});
