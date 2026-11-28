/**
 * domain/facts/nothingLaidBy.js — NOTHING LAID BY: THE ONE HOME OF THE ATOM `nothing laid by` (SURVEY S-B, the eleventh chair's
 * RULING S-B-1 of 2026-11-28; vetoable by the owner, on the veto list as new vocabulary for a fact the page already prints).
 *
 * The Economic Survival row reads Weak or Critical (`display/defenseScoreBands.js :: economicSurvivalBandOf`, the one home the
 * Defense desk's DS-DEF-2 row is keyed on: "has nothing laid by to pay for a long defence", "would have to borrow the money
 * first"). MOVED here from `display/solvencyShown.js` (RULING-R, unit B2, the eleventh chair, 2026-11-27), which re-exports it,
 * so the Economy desk's savings lines and the vocabulary read one function. A line that says the place has savings excludes it.
 *
 * S-D (the eleventh chair's ruling of 13:45 UTC on `survey/table/S-D-PROSPERITY.md`): THE SAME ROW's OTHER WORD, `deep reserves`:
 * the Economic Survival row reads Strong (on the owner's veto list as a word). The guard assessment's purse lines declare the
 * two (`generators/safetyProfile.js`), answered from the band the assembly hands (`withSurvivalBand`).
 *
 * Pure, display only.
 */
import { economicSurvivalBandOf } from '../display/defenseScoreBands.js';

/**
 * @param {unknown} settlement @returns {boolean} the Economic Survival row reads Weak or Critical
 */
export function nothingLaidByShown(settlement) {
  return nothingLaidByOfBand(economicSurvivalBandOf(/** @type {Parameters<typeof economicSurvivalBandOf>[0]} */ (settlement)));
}

/** @param {string | null | undefined} band an Economic Survival band @returns {boolean} the row reads Weak or Critical */
export function nothingLaidByOfBand(band) { return band === 'WEAK' || band === 'CRITICAL'; }
/** @param {string | null | undefined} band an Economic Survival band @returns {boolean} the row reads Strong */
export function deepReservesOfBand(band) { return band === 'STRONG'; }
/**
 * @param {unknown} settlement @returns {boolean} the Economic Survival row reads Strong (`deep reserves`)
 */
export function deepReservesShown(settlement) {
  return deepReservesOfBand(economicSurvivalBandOf(/** @type {Parameters<typeof economicSurvivalBandOf>[0]} */ (settlement)));
}
/**
 * The purse word's band (S-D): a guard assessment with no band handed reads the purse word back to its band, the exact
 * inverse of `safetyProfile.js :: purseWordOfBand` (Prosperous and above Strong, Moderate and Comfortable Adequate, Poor and
 * below Weak), so a purse word answers the two atoms as it answered the prosperity rung before.
 * @param {unknown} word @returns {string | null}
 */
export function bandOfPurseWord(word) {
  const w = String(word ?? '');
  if (['Prosperous', 'Wealthy'].includes(w)) return 'STRONG';
  if (['Moderate', 'Comfortable'].includes(w)) return 'ADEQUATE';
  return ['Poor', 'Struggling', 'Subsistence'].includes(w) ? 'WEAK' : null;
}
/**
 * A facts object whose two Economic Survival atoms are answered from a band handed in (the guard assessment's purse lines:
 * the assembly hands the defence profile's band; a caller with none, the purse word, read back by `bandOfPurseWord`), every
 * other fact as the object answers it.
 * @template {object} F @param {F} facts @param {string | null | undefined} band @param {unknown} [purseWord] @returns {F}
 */
export function withSurvivalBand(facts, band, purseWord) {
  const b = band ?? bandOfPurseWord(purseWord);
  return /** @type {F} */ (Object.freeze(Object.defineProperties({}, {
    ...Object.getOwnPropertyDescriptors(facts),
    nothingLaidBy: { value: nothingLaidByOfBand(b), enumerable: true },
    deepReserves: { value: deepReservesOfBand(b), enumerable: true },
  })));
}
