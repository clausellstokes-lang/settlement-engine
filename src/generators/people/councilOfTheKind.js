/**
 * councilOfTheKind.js — FAITH-CURE D-4 (b) and D-4 FLOOR (the fifteenth chair's rulings of 2026-12-05, on the owner's word "fix
 * those 10 before the release"; vetoable by the owner): THE PASS THAT SEATS A ONE-KIND COUNCIL'S OWN KIND, in its own module so
 * a reader can count what it did (the chair's U-ARM ruling: goalSentencesOnceInTown's (u) reads "the pass moved a seat in this
 * town" from the pass itself, never from a list of seeds). Called once per governing power by `castPowers.js :: rankPowers`,
 * after the three are dealt and before a rank is written or the importance band reads it. Pure: no draw, no new person, no
 * membership added.
 *
 * A governing power whose line claims ONE kind (D-1's table, `powerStrata.js :: claimedKindsOf`) and whose three hold fewer
 * than two of that kind (by the card's category, `ofClaimedKind`: D-1's own reading) takes its own members of the kind
 * (veiled houses aside; heaviest house, then share, then roster order) into its seats of another kind, from the third upward,
 * as far as its members allow: never a seat a floor gave (castPowers I-5, a law; the chair's floor ruling). A three already
 * mostly of the kind is untouched.
 */
import { ofClaimedKind } from '../../domain/dossier/powerStrata.js';

/** @typedef {{ card: Record<string, any>, share: number, weight: number | null, at: number }} KindMember */

/**
 * Seats the claimed kind in the seats no floor gave, in place (`chosen` and `remaining` are the deal's own arrays).
 * @param {KindMember[]} chosen the three as dealt, first seat first
 * @param {KindMember[]} remaining the power's unseated members
 * @param {ReadonlyArray<string> | null} claimed the kinds the governing line claims (null: no claim, nothing to do)
 * @param {number} floored how many of the first seats the floors dealt (never taken)
 * @returns {number} the seats it moved
 */
export function seatTheClaimedKind(chosen, remaining, claimed, floored) {
  if (!claimed || chosen.length <= 1 || chosen.filter((m) => ofClaimedKind(m.card, claimed)).length >= 2) return 0;
  const kin = remaining.filter((m) => ofClaimedKind(m.card, claimed) && !m.card.institution?.veiled)
    .sort((x, y) => ((y.weight ?? 0) - (x.weight ?? 0)) || (y.share - x.share) || (x.at - y.at));
  let need = 2 - chosen.filter((m) => ofClaimedKind(m.card, claimed)).length;
  let moved = 0;
  for (let seat = chosen.length - 1; seat >= Math.max(1, floored) && need > 0 && kin.length; seat--) {
    if (ofClaimedKind(chosen[seat].card, claimed)) continue;
    const into = /** @type {KindMember} */ (kin.shift());
    remaining.splice(remaining.indexOf(into), 1, chosen[seat]);
    chosen[seat] = into;
    need--;
    moved++;
  }
  return moved;
}
