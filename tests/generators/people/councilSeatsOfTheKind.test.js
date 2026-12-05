/**
 * councilSeatsOfTheKind.test.js — FAITH-CURE D-4 (b) (the fifteenth chair's ruling (b) of 2026-12-05, on the owner's word "fix
 * those 10 before the release"; vetoable by the owner): a governing power whose line claims ONE kind (D-1's table,
 * powerStrata.js :: claimedKindsOf) and whose three, as dealt today, hold fewer than two of that kind, takes its own members
 * of the kind into its non-kind seats (the third, then the second; heaviest house first), read by the card's category
 * (ofClaimedKind, D-1's own reading). The first is kept; a three already mostly of the kind is untouched; no person is made
 * and no membership added. The pass sits in castPowers.js :: rankPowers before a rank is written and before the importance
 * band reads it, so the town is dealt once, consistently.
 *
 * The towns (ACCEPT A's Create config; the kind dials' set seeds ar13d-kinds-<i>):
 * - Taidao (kinds 419, the magic dial): the scholar town. Its first, the librarian, is category `other` though its house
 *   reads arcane; the necromancer-overseer and the chancellor (category magic) now sit second and third.
 * - Cnocham (ar28-create-16): Merchant oligarchy; the banker takes the third seat from the chief magistrate.
 * - Aryahalli (ar28-create-9): Military Council, already two soldiers of three; untouched.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { rungBandsForTier, RUNG_KEYS } from '../../../src/domain/density/densityRungs.js';
import { dmPowerViewOf } from '../../../src/domain/people/patronage.js';
import { claimedKindsOf, ofClaimedKind } from '../../../src/domain/dossier/powerStrata.js';

const RIDERS = { _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true };
const CREATE = Object.freeze({
  tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded',
  contentBoundaries: null, settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50,
  priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true,
  nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true,
  customName: '', customInstitutions: [], customResources: [], customTradeRoutes: [], powerDynamicsConfig: null,
  defenseScenarioConfig: null, ...RIDERS,
});

/** The governing power's seats, rank -> name. @param {any} t */
function seatsOf(t) {
  const gov = t.powerStructure.factions.find((/** @type {any} */ f) => f.isGoverning).faction;
  return Object.fromEntries(t.npcs.flatMap((/** @type {any} */ c) => (c.memberships || []).filter((/** @type {any} */ m) => m.power === gov && [1, 2, 3].includes(m.rank)).map((/** @type {any} */ m) => [m.rank, c.name])).sort((a, b) => a[0] - b[0]));
}
/** The town dealt once: every card's importance is its best rank's band, and the DM view's three are the seats. @param {any} t */
function consistencyOf(t) {
  const bands = rungBandsForTier(String(t.tier));
  const off = t.npcs.filter((/** @type {any} */ c) => Array.isArray(c.memberships)).filter((/** @type {any} */ c) => {
    const best = c.memberships.reduce((/** @type {number | null} */ acc, /** @type {any} */ m) => (Number.isInteger(m?.rank) && (acc === null || m.rank < acc) ? m.rank : acc), null);
    return c.importance !== (best === null ? 'minor' : bands[RUNG_KEYS[best - 1]]);
  }).map((/** @type {any} */ c) => c.name);
  const three = (/** @type {any} */ (dmPowerViewOf(t))?.rulingThree || []).map((/** @type {any} */ f) => f.name).sort();
  return { importanceOff: off, threeIsTheSeats: JSON.stringify(three) === JSON.stringify(Object.values(seatsOf(t)).sort()) };
}

describe('D-4 (b): a one-kind governing power seats its own members of that kind where its three hold fewer than two', () => {
  /** @type {Record<string, any>} */ const town = {};
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    const born = (/** @type {number} */ i, /** @type {string} */ settType) => generateSettlementPipeline(birthConfig({ ...CREATE, settType }), null, { seed: `ar28-create-${i}`, customContent: {} });
    // kinds-419's dials, as the measure's sha256 of "kinds-419" set them
    town.taidao = generateSettlementPipeline(birthConfig({ ...CREATE, settType: 'metropolis', _randomizePriorities: false, priorityMagic: 86, priorityReligion: 27, priorityMilitary: 8, priorityEconomy: 34, priorityCriminal: 13 }), null, { seed: 'ar13d-kinds-419', customContent: {} });
    town.cnocham = born(16, 'city');
    town.aryahalli = born(9, 'town');
  }, 180000);

  it('the fixtures: each governing line claims one kind', () => {
    expect([town.taidao.name, town.cnocham.name, town.aryahalli.name]).toEqual(['Taidao', 'Cnocham', 'Aryahalli']);
    const kinds = (/** @type {any} */ t) => claimedKindsOf(t.powerStructure.factions.find((/** @type {any} */ f) => f.isGoverning).desc);
    expect(kinds(town.taidao)).toEqual(['magic']);
    expect(kinds(town.cnocham)).toEqual(['economy']);
    expect(kinds(town.aryahalli)).toEqual(['military']);
  });

  it('the scholar town: the librarian keeps the first seat; two mages by category sit second and third', () => {
    expect(seatsOf(town.taidao)).toEqual({ 1: 'Ruixiang Han', 2: 'Reiko Ren', 3: 'Miho Chen' });
    const librarian = town.taidao.npcs.find((/** @type {any} */ c) => c.name === 'Ruixiang Han');
    expect(ofClaimedKind(librarian, ['magic'])).toBe(false); // anchored: the librarian's house reads arcane; its card is category `other`
  });

  it('one seat changes where one is needed; a three already mostly of the kind is untouched', () => {
    expect(seatsOf(town.cnocham)).toEqual({ 1: "Líadan O'Mahony", 2: 'Scáthach Tobin', 3: 'Blathnaid MacCulloch' });
    expect(seatsOf(town.aryahalli)).toEqual({ 1: 'Priya Basu', 2: 'Manish Patil', 3: 'Shanti Mukhopadhyay' });
  });

  it('each town is dealt once: importance reads the new seats, and the DM view\'s ruling three are the seats', () => {
    for (const t of Object.values(town)) expect(consistencyOf(t), t.name).toEqual({ importanceOff: [], threeIsTheSeats: true });
  });
});
