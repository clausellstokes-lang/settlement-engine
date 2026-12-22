/**
 * standingSaysSeated.test.js — FAITH-CURE AR-13b (the fifteenth chair's ruling on ACCEPT A STOP-15, 2026-12-04): the seat
 * holder's standing line says it SITS in the form (`data/seatHolderLines.js :: standingSaysSeated`: v2, v4, v5) only where
 * one of its members sits on the form's roster (`domain/people/membership.js :: membersByRank`, the ruling three's reader),
 * read on the final record (`power/factionStanding.js :: settleSeatHolderToRecord`). Elsewhere the SAME key resolves to a
 * line that claims no sitting (v1 "They hold the {form's} seat…", v3 "They govern through the {form}…"); a pick that claims
 * none is kept as drawn, so no other town moves. No line is added; councils are not refilled.
 *
 * The town is ACCEPT A's w1-town-1 "Novoichi" (seed mx99sgwy000dw6uq0d5pm5gk, the Create page's DEFAULT_CONFIG at town with
 * the generate lane's riders): Arcane Orders holds the Arcane Council's seat, and its one member (the scroll scribe) is not
 * on the council's roster, where its card said "They are the ones who sit in the Arcane Council, and its word is theirs."
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig as newBirth, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { membersByRank } from '../../../src/domain/people/membership.js';
import { seatHolderApartOf, seatHolderLineOf } from '../../../src/generators/factionDynamics.js';
import * as HOLDER_LINES from '../../../src/data/seatHolderLines.js';

/** BORN UNDER LAW 2 (the dial at 3, 2026-12-22): the towns named here were read under the law before the grid of governments. @param {any} c */
const birthConfig = (c) => ({ ...newBirth(c), _seatLawVersion: 2 });

const { SEAT_HOLDER_LINES, SEAT_HOLDER_PATTERNS } = HOLDER_LINES;

const W1_TOWN_1 = Object.freeze({
  settType: 'town', population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded',
  contentBoundaries: null, settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50,
  priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true,
  nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true,
  customName: '', customInstitutions: [], customResources: [], customTradeRoutes: [], powerDynamicsConfig: null,
  defenseScenarioConfig: null, _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true,
});
/** The ruling's classing: the standing lines that claim the holder sits (v2, v4, v5), and their patterns. */
const SEATED_AT = [1, 3, 4];
const SITTING = SEATED_AT.map((i) => SEAT_HOLDER_PATTERNS.standing[i]);

describe('AR-13b: the holder is said to sit in the form only where one of its members does', () => {
  /** @type {any} */ let town;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    town = generateSettlementPipeline(birthConfig({ ...W1_TOWN_1 }), null, { seed: 'mx99sgwy000dw6uq0d5pm5gk', customContent: {} });
  }, 120000);

  it('the classing: v2, v4 and v5 claim sitting; v1 and v3 do not', () => {
    const says = /** @type {any} */ (HOLDER_LINES).standingSaysSeated;
    expect(typeof says).toBe('function');
    expect(SEAT_HOLDER_LINES.standing.map((l) => says(l))).toEqual(SEAT_HOLDER_LINES.standing.map((_, i) => SEATED_AT.includes(i)));
  });

  it('Starogorsk (Novoichi in the older names): Arcane Orders holds the seat, none of its members sits on the council, and its card claims no sitting', () => {
    expect(town.name).toBe('Starogorsk');
    const apart = seatHolderApartOf(town.powerStructure.factions, town, town);
    expect(apart?.holder.faction).toBe('Arcane');
    const council = new Set(membersByRank(town.npcs, apart.form.faction));
    expect(membersByRank(town.npcs, 'Mages').some((c) => council.has(c))).toBe(false);
    const desc = String(apart.holder.desc || '');
    expect(SEAT_HOLDER_PATTERNS.standing.some((re) => re.test(desc)), `anti-vacuity, a standing line: ${desc}`).toBe(true);
    expect(SITTING.filter((re) => re.test(desc)).length, desc).toBe(0);
  });

  it('the draw: seated keeps every pick; unseated keeps a pick that claims no sitting and re-resolves one that does (400 keys)', () => {
    const apart = { form: { faction: 'Arcane Council' }, holder: { faction: 'Arcane Orders' }, vacant: false };
    let moved = 0, kept = 0;
    for (let i = 0; i < 400; i++) {
      const seed = `ar13b-${i}`;
      const asDrawn = seatHolderLineOf('standing', apart, seed);
      expect(seatHolderLineOf('standing', apart, seed, { seated: true })).toBe(asDrawn);
      const unseated = seatHolderLineOf('standing', apart, seed, { seated: false });
      expect(SITTING.some((re) => re.test(unseated)), unseated).toBe(false);
      if (SITTING.some((re) => re.test(asDrawn))) moved++; else { expect(unseated).toBe(asDrawn); kept++; }
    }
    expect(moved > 0 && kept > 0, `anti-vacuity: both kinds of pick met (moved ${moved}, kept ${kept})`).toBe(true);
  });
});
