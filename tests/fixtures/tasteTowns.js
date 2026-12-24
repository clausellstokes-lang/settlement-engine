/**
 * tasteTowns.js — THE TASTE'S FIXTURE TOWNS, GENERATED RATHER THAN TRANSCRIBED (TASTE cars
 * M-5 and M-6).
 *
 * ⛔ WHY THE TOWNS ARE REAL AND THE IMPAIRMENT IS SYNTHETIC. Two of the taste's arms need a
 * world the shipped generator does not produce:
 *
 *   · THE PAIRED-TOWN ARM (ARCH §8.4, the player face over a covert fact) needs the SAME seed
 *     with a corruption impairment toggled. SEAM car 5b measured that NO generated town carries
 *     an institution impairment of any kind — impairments are world-pulse products — and that
 *     the 178 corrupt NPCs across 768 towns are homed to FACTIONS rather than to institutions,
 *     so `compromisedSecurityInstitutions` answers `{covert: [], revealed: []}` on all 768.
 *     A covert fact that cannot exist cannot be tested against, so the fixture MAKES one, on a
 *     real town, by the one shape `corruption.js` reads.
 *   · THE INTERESTED-FACT ARM (SITTING §Q.3, §R c-22) needs a town whose
 *     `powerStructure.criminalCaptureState` is `corrupted` and a clean control. Those the
 *     generator DOES produce — 15 corrupted of 768 — so those two towns are named by their
 *     RATE seed and taken as they come, with nothing synthesised at all.
 *
 * THE TOGGLE IS THE ONLY DIFFERENCE, and that is what makes the pair a pair: `withCorruption`
 * deep-copies the settlement and adds ONE impairment to ONE security institution. Everything
 * else — every score, every roll, every other institution — is the generator's own.
 *
 * PURE given the generator. No fixture bytes are transcribed and nothing is committed as data,
 * so a fixture cannot go stale against a generator that moved.
 *
 * @enforced-by tests/lint/proseTasteCorruption.walker.test.js
 */
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { SECURITY_INSTITUTION_RE } from '../../src/domain/corruption.js';

/**
 * ⭐ THE PAIRED-TOWN SEED. A RATE-grid town that carries walls (so DS-DEF-11 draws a WALLED-*
 * spine, which is the only cell the two `watch:` pools attach to) and at least one institution
 * whose name matches `SECURITY_INSTITUTION_RE`. Named as a constant so the arm and the harness
 * cannot drift onto two different towns.
 */
export const PAIRED_TOWN = Object.freeze({
  seed: 'rate-9-2',
  config: Object.freeze({
    settType: 'town', tradeRouteAccess: 'road', monsterThreat: 'random_threat', culture: 'germanic', terrainOverride: 'hills',
  }),
});

/**
 * ⭐ RE-TAKEN 2026-11-07 (REVIEW-INTAKE-LAND, the merge of the review-intake lane onto rung 1's
 * final tip `77bfd3535`), RE-KEYED BY IDENTITY WITH ITS CAUSE. Both sides had re-keyed `rate-11-9`
 * on 2026-11-06, each by its own cause: the review-intake lane (R7: "a proxy is not a provider", a
 * Housing row rolls one service, so later service rolls fork) to `rate-57-3`, and the rung-1
 * landing (LANDING-7 A, R-A5: the X-46 compose `1264a8152` moved `rate-11-9` out of capture) to
 * `rate-93-0`. At the merged tip the two causes compose, and the same rule re-applied —
 * `prose-rate-corpus.mjs :: rateGrid` in the grid's own order, all 128 town cells generated —
 * names `rate-69-0` (index 276; port/heartland/arabic/desert) the FIRST town on which every
 * captured precondition holds: corrupted, tier town, the treasury row INTERESTED with the Town
 * hall as holder and the captured-at-birth mark, interested on the state organs only, no
 * non-organ row interested. Three grid towns hold them (`rate-69-0`, `rate-93-0`, `rate-135-1`);
 * `rate-57-3` reads corrupted no longer at this tip. THE CLEAN CONTROL moves by the same rule:
 * `rate-3-0`'s treasury is kept by its Weekly market and `rate-3-2`'s by nobody, so the first grid
 * town that is uncaptured, a town, interested on nothing, and has its Town hall keep the treasury
 * is `rate-9-2` (index 38) — PAIRED_TOWN's own seed and config, a coincidence of the scan, not a
 * choice (the paired arm reads walls and a security house, the interested arm reads capture).
 *
 * ⭐ RE-TAKEN 2026-09-30 (the urban band, ODQ §934.86): `rate-9-2` is still corrupted, but the
 * same-seed shift left its Town hall without a tax service, so its treasury record has no
 * holder. `rate-11-9` is the first town in the same grid and config that is corrupted with the
 * Town hall alone keeping the treasury, taken as the generator makes it. PAIRED_TOWN keeps
 * rate-9-2, which still carries the walls and the security institution its arm needs.
 *
 * ⭐ THE INTERESTED-FACT PAIR (SITTING §R c-22). `rate-9-2` was the CAPTURED town — the chair's
 * own worked example, `criminalCaptureState: corrupted`, holder `Town hall` — and `rate-3-0`
 * is the CLEAN control the chair measured beside it. Both are RATE-grid seeds and neither is
 * doctored.
 */
export const INTERESTED_TOWNS = Object.freeze([
  Object.freeze({
    label: 'captured',
    // was 'rate-11-9' (town/road/random_threat/germanic/hills); re-keyed 2026-11-07, cause above.
    // rate-69-0 -> rate-105-2 on 2026-11-08 (ALLEGIANCE-CAR2), by identity with its cause: the hall-capture state is
    // DERIVED (domain/people/hallCapture.js, J-13), so a strengths-only 'corrupted' hall with no agent in the ruling three
    // reads 'equilibrium' at most, and rate-69-0's did. The same rule re-applied in rateGrid's order at the car's tip names
    // rate-105-2 (index 422; road/frontier/south_asian/desert) first of two (rate-165-1) holding every captured
    // precondition. The control is unchanged.
    // rate-105-2 -> rate-33-1 on 2026-11-13 (STYLE-2-MERGE point 46, the COHERENCE-POWERS merge 6aeaa4154; the chair's ruling on
    // STOP 46c), by identity with its cause: under the dual hat rate-105-2's seat is held by Supriya Prasad, the senior guild
    // master (house Merchant guilds (3-8)), no agent, so its hall reads 'equilibrium'; at 3575cf061 it was Bhavana Khanna, the
    // mayor (house Mayor and council), a Thieves' Guild agent via the office. THE RULE OF CHOICE: the first rateGrid town cell
    // captured at birth, in the grid's own order: rate-33-1 (index 133; isolated/random_threat/latin/hills). k of n: 2 of 3
    // (rate-33-1 and rate-69-0 pass every other assertion of both tests unchanged; rate-135-2 reads the treasury LICENSED).
    seed: 'rate-33-1',
    config: Object.freeze({
      settType: 'town', tradeRouteAccess: 'isolated', monsterThreat: 'random_threat', culture: 'latin', terrainOverride: 'hills',
    }),
  }),
  Object.freeze({
    label: 'clean',
    // was 'rate-3-0' (arabic/riverside); re-keyed 2026-11-07 by the rule above: rate-3-0's treasury
    // is kept by its Weekly market, so the pair would not differ by the capture alone. rate-9-2 is
    // the FIRST grid town (index 38) uncaptured, a town, interested on nothing, Town hall keeping
    // the treasury.
    // rate-9-2 -> rate-15-0 on 2026-11-13 (STYLE-2-MERGE point 47, the COHERENCE-AGREE merge 22cc9ef7d; a fixture its drafted
    // record names for the merge seat, re-taken by the rule above, ruling (e)), by identity with its cause: the lane re-deals
    // rate-9-2's ruling three, so its hall reads 'equilibrium' (no longer uncaptured) and its treasury reads INTERESTED. THE RULE
    // OF CHOICE: the first rateGrid town cell, in the grid's own order, uncaptured, a town, interested on nothing, its Town hall
    // keeping the treasury: rate-15-0 (index 60; river/random_threat/norse/hills). 66 of the grid's 112 uncaptured towns meet the
    // rule; the first passes every other assertion of both tests unchanged. PAIRED_TOWN keeps rate-9-2 (its own arm, unmoved).
    // rate-15-0 -> rate-3-0 on 2026-12-23 (DIAL 7, the tuning deals the towns again): rate-15-0's treasury is kept by its Weekly
    // market now, and rate-3-0's by its Town hall. THE RULE OF CHOICE, unchanged: the first rateGrid town cell, uncaptured, a town,
    // interested on nothing, its Town hall keeping the treasury: rate-3-0 (index 12; random_trade/random_threat/arabic/riverside).
    // rate-3-0 -> rate-3-1 on 2026-12-24 (GOODS 2: every service is rolled on its own key, orders 103, 109 to 118): rate-3-0's Town
    // hall collects no tax now, so nobody keeps its treasury. THE RULE OF CHOICE, unchanged: rate-3-1 (index 13; random_trade/random_threat/norse/desert).
    seed: 'rate-3-1',
    config: Object.freeze({
      settType: 'town', tradeRouteAccess: 'random_trade', monsterThreat: 'random_threat', culture: 'norse', terrainOverride: 'desert',
    }),
  }),
]);

/**
 * One town, generated.
 * @param {{seed: string, config: object}} spec
 * @returns {object}
 */
export function tasteTown(spec) {
  return generateSettlementPipeline(spec.config, null, { seed: spec.seed, customContent: {} });
}

/**
 * The settlement's security institutions, by the reader's own regex rather than by a name this
 * fixture chose.
 * @param {object} settlement
 * @returns {Array<{name: string}>}
 */
export function securityInstitutionsOf(settlement) {
  const list = Array.isArray(settlement?.institutions) ? settlement.institutions : [];
  return list.filter((inst) => SECURITY_INSTITUTION_RE.test(String(inst?.name || '')));
}

/**
 * ⭐ THE TOGGLE. A deep copy of `settlement` with ONE corruption impairment on its FIRST
 * security institution, covert or revealed.
 *
 * ⛔ `covert: true` IS THE HIDDEN CHANNEL AND `covert` ABSENT IS THE PUBLIC SCANDAL —
 * `corruption.js`'s own reading, not this fixture's: a covert mark must not read as a public
 * scandal or it would drag exposure scrutiny onto the very NPC it was meant to conceal.
 * @param {object} settlement
 * @param {'covert'|'revealed'} mode
 * @returns {object} a new settlement; the input is untouched
 */
export function withCorruption(settlement, mode) {
  const copy = structuredClone(settlement);
  const security = securityInstitutionsOf(copy);
  if (security.length === 0) {
    throw new Error('withCorruption: the town carries no security institution to compromise;'
      + ' the fixture seed must name one (SECURITY_INSTITUTION_RE)');
  }
  const target = security[0];
  const impairment = mode === 'covert'
    ? { type: 'corruption', covert: true, severity: 'moderate' }
    : { type: 'corruption', severity: 'moderate' };
  target.impairments = [...(target.impairments || []), impairment];
  return copy;
}
