/**
 * councilSeatsOfTheKind.test.js — FAITH-CURE D-4 (b) (the fifteenth chair's ruling (b) of 2026-12-05, on the owner's word "fix
 * those 10 before the release"; vetoable by the owner): a governing power whose line claims ONE kind (D-1's table,
 * powerStrata.js :: claimedKindsOf) and whose three, as dealt today, hold fewer than two of that kind, takes its own members
 * of the kind into its non-kind ROLLED seats (the third, then the second; heaviest house first; never a seat a floor gave:
 * castPowers I-5, a law, the chair's floor ruling), read by the card's category
 * (ofClaimedKind, D-1's own reading). The first is kept; a three already mostly of the kind is untouched; no person is made
 * and no membership added. The pass sits in castPowers.js :: rankPowers before a rank is written and before the importance
 * band reads it, so the town is dealt once, consistently.
 *
 * The towns (ACCEPT A's Create config; the kind dials' set seeds ar13d-kinds-<i>):
 * - Dagoy (ar28-create-527): the scholar town, an Arcane Senate. Its third seat goes to the circle-keeper (category magic);
 *   by the house table the librarian, whose house reads arcane but whose card is category `other`, would have taken it.
 *   (Re-keyed by identity at the floor fix: the first fixture, Taidao, is floor-limited, a named limit.)
 * - Cnocham (ar28-create-16): Merchant oligarchy; the banker takes the third seat from the chief magistrate.
 * - Aryakudi (ar28-create-9): Military Council, already two soldiers of three; untouched.
 * RE-KEYED 2026-12-23 (RUN 15; the forge's figures were set for the opening, 3d53e4737e to d4c98b156a, so every seed deals another settlement): the three towns
 * are governed by others today or hold no seat the pass takes. Each arm stands on the lowest of its family that shows its case, read with the pass off and on:
 * - Endagebeya (ar28-create-262): an Arcane Senate. As dealt its third seat was the customs collector's; the golem-master (category magic) takes it. Read by the
 *   house table (the librarian counted as magic) the librarian takes it.
 * - Castrumorium (ar28-create-1): Merchant oligarchy; the master of granaries takes the third seat from the potter.
 * - Majdal al-Sukkar (ar28-create-139): Military Council, already two soldiers of three; untouched.
 * RE-KEYED 2026-12-25 (the ranks follow what each institution gives, a90248749 and 7b38d8bb4), read with the pass off and on again:
 * - Inderthorp (ar28-create-29), for Endagebeya (262), where no mage but the first sits in the Senate today: an Arcane Senate the librarian leads. As dealt the master
 *   of granaries and the chief magistrate sat behind them; the circle-keeper and the golem-master (category magic) take both seats. Read by the house table the
 *   librarian would count as a mage, and one seat alone would change. No town of 0..399 has its librarian unseated in the Senate beside a seat that moves.
 * - Castrumorium: the hiring master takes the second seat from the chief magistrate; the master of granaries is dealt the third.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig as newBirth, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { rungBandsForTier, RUNG_KEYS } from '../../../src/domain/density/densityRungs.js';
import { dmPowerViewOf } from '../../../src/domain/people/patronage.js';
import { claimedKindsOf, ofClaimedKind } from '../../../src/domain/dossier/powerStrata.js';

/** BORN UNDER LAW 2 (the dial at 3, 2026-12-22): the towns named here were read under the law before the grid of governments. @param {any} c */
const birthConfig = (c) => ({ ...newBirth(c), _seatLawVersion: 2 });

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
    town.dagoy = born(29, 'metropolis');
    town.cnocham = born(1, 'city');
    town.aryahalli = born(139, 'town');
  }, 180000);

  it('the fixtures: each governing line claims one kind', () => {
    expect([town.dagoy.name, town.cnocham.name, town.aryahalli.name]).toEqual(['Inderthorp', 'Castrumorium', 'Majdal al-Sukkar']); // RE-AIMED 2026-12-14 by NAME FORMS BUILD 7: the signed place words (N-124 point 5) rename this birth's town
    const kinds = (/** @type {any} */ t) => claimedKindsOf(t.powerStructure.factions.find((/** @type {any} */ f) => f.isGoverning).desc);
    expect(kinds(town.dagoy)).toEqual(['magic']);
    expect(kinds(town.cnocham)).toEqual(['economy']);
    expect(kinds(town.aryahalli)).toEqual(['military']);
  });

  it('the scholar town: both seats behind the librarian go to mages by category, for the librarian the house table would count is none', () => {
    // RE-AIMED 2026-12-14 by NAME FORMS BUILD 9: the Norse-inspired row (N-132 point 1) names the same three seats and the same
    // librarian anew, by card id (was Kolbeinn Amlethsson, Freya Gislason, Magnr Ubbason (the circle-keeper); Asdis Rognvaldsson)
    // RE-AIMED 2026-12-21 by NAMES 4 (the owner's order of 18:39 UTC on 2026-12-20): the third seat's same card, its byname in Old Norse (was Jokull the Watchful)
    expect(seatsOf(town.dagoy)).toEqual({ 1: 'Olve inn austroeni', 2: 'Bótey Skídadóttir', 3: 'Katla' });
    const librarian = town.dagoy.npcs.find((/** @type {any} */ c) => c.name === 'Olve inn austroeni');
    expect(librarian.title, 'premise: the librarian, in the first seat').toBe('the librarian');
    expect(ofClaimedKind(librarian, ['magic'])).toBe(false); // anchored: the librarian's house reads arcane; its card is category `other`
  });

  it('one seat changes where one is needed; a three already mostly of the kind is untouched', () => {
    // RE-AIMED 2026-12-14 by NAME FORMS MEET 1 (the second lane met, N-96 (a)): the Celtic-inspired row names the same three seats
    // anew, by card id (was Líadan O'Mahony, Scáthach Tobin, Blathnaid MacCulloch)
    expect(seatsOf(town.cnocham)).toEqual({ 1: 'Visellia', 2: 'Sextus Aemilius', 3: 'Manilia Campana' });
    // RE-AIMED 2026-12-14 by NAME FORMS D 2: the South-Asian-inspired row names the same three seats anew, by card id
    // (npc_citadel, npc_town_granary, npc_town_watch; was Priya Basu, Manish Patil, Shanti Mukhopadhyay)
    expect(seatsOf(town.aryahalli)).toEqual({ 1: 'Shahib al-Ansī', 2: 'Badr al-Maāfirī', 3: 'Alā al-Tayyib' });
    const seated = Object.values(seatsOf(town.aryahalli)).map((name) => town.aryahalli.npcs.find((/** @type {any} */ c) => c.name === name));
    expect(seated.filter((c) => ofClaimedKind(c, ['military'])).length, 'premise: two soldiers of three').toBe(2);
  });

  it('each town is dealt once: importance reads the new seats, and the DM view\'s ruling three are the seats', () => {
    for (const t of Object.values(town)) expect(consistencyOf(t), t.name).toEqual({ importanceOff: [], threeIsTheSeats: true });
  });
});
