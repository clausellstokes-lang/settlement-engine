/**
 * domain/factions/legitimacyPlace.js: THE PASS OF THE RULER'S PLACE (POWER LAW 1, unit 3; the owner's words of
 * 2026-12-20, "It gradually has a penalty as soon as it's not the top with appropriate increasing severity the more it
 * loses ranking", and "yes to town's creation as well"; the chair's ruling of 15:14 UTC on 2026-12-20).
 *
 * ONE PURE FUNCTION OF A SETTLED RECORD. The ruler's place among the open powers (`rulerPlace.js`) cuts the town's
 * legitimacy once: the score is what the town's fares give less the cut, never under nought; the cut taken is carried
 * as the breakdown's LAST key, `place` (a negative figure), written only where it is not nought; the word, the colours,
 * the flags and the two multipliers are read again from the one band table, so the object is whole by its own band.
 * THE SHARES ARE NOT MULTIPLIED AGAIN: legitimacy set the ruler's share once, earlier in the making, and this pass reads
 * the settled roster and writes legitimacy alone.
 *
 * IDEMPOTENT: laid on a record that already carries the `place` row, it takes that row off first (the score it took is
 * given back) and gives the same record again. A record whose ruler is first, and which carries no such row, is
 * returned as it was, the same object.
 *
 * THE ONE PRECONDITION (the chair's ruling of 15:34 UTC on 2026-12-20, point 5): this pass is the ONLY writer of the
 * `place` row, and any writer that derives the score AFRESH writes the breakdown afresh with it (no `place` row carried
 * over). A record whose score was derived afresh while an old row stayed would be given back a cut it never took.
 *
 * `legitimacyBandAt` is the band tuple of a score, spelled here beside `generators/factionDynamics.js ::
 * legitimacyBandFor`: a domain file may not import a generator, and that file is keyed by line by a census, so it does
 * not delegate. There are two spellings, and a case pins them equal at every score from 0 to 100. Pure: no draw, no
 * store, no clock.
 */

import { LEGITIMACY_CUTS, legitimacyBandOf } from '../../data/bandLadders.js';
import { legitimacyCutForPlace, rulerPlaceOf } from './rulerPlace.js';

/** The breakdown's key for the cut of the ruler's place (the last key, written only where it is not nought). */
export const PLACE_BREAKDOWN_KEY = 'place';

/**
 * The band tuple of a legitimacy score: the label, the colours, the two multipliers, then the flags, in that key order.
 * @param {number} score a 0..100 legitimacy score (already clamped by the caller)
 * @returns {{ label: string, color: string, bg: string, govMultiplier: number, crimMultiplier: number,
 *   isEndorsed: boolean, isApproved: boolean, isTolerated: boolean, isContested: boolean,
 *   isLegitimacyCrisis: boolean, governanceFractured: boolean }}
 */
export function legitimacyBandAt(score) {
  const { label, color, bg, govMultiplier, crimMultiplier } = legitimacyBandOf(score);
  return {
    label, color, bg, govMultiplier, crimMultiplier,
    isEndorsed:          score >= LEGITIMACY_CUTS.endorsed,
    isApproved:          score >= LEGITIMACY_CUTS.approved,
    isTolerated:         score >= LEGITIMACY_CUTS.tolerated && score < LEGITIMACY_CUTS.approved,
    isContested:         score >= LEGITIMACY_CUTS.contested && score < LEGITIMACY_CUTS.tolerated,
    isLegitimacyCrisis:  score <  LEGITIMACY_CUTS.contested,
    governanceFractured: score <  LEGITIMACY_CUTS.contested,
  };
}

/**
 * A BREAKDOWN WITHOUT ITS PLACE ROW. The one way a caller outside this file takes the row out: this file alone names the row's
 * key in a breakdown, as it alone writes the row (tests/domain/legitimacyPlacePrecondition.test.js).
 * @param {Record<string, any>} breakdown
 * @returns {Record<string, any>}
 */
export function withoutPlaceRow(breakdown) {
  const { [PLACE_BREAKDOWN_KEY]: _held, ...rest } = breakdown;
  return rest;
}

/**
 * The settled record with its legitimacy cut by the ruler's place (a new record where anything changes; the same
 * object where nothing does).
 * @template {{ powerStructure?: any }} T
 * @param {T} settlement
 * @returns {T}
 */
export function withRulerPlaceCut(settlement) {
  const ps = settlement?.powerStructure;
  const L = ps?.publicLegitimacy;
  if (!L || typeof L !== 'object' || typeof L.score !== 'number') return settlement;
  const breakdown = L.breakdown && typeof L.breakdown === 'object' ? L.breakdown : {};
  const held = Object.hasOwn(breakdown, PLACE_BREAKDOWN_KEY) ? Number(breakdown[PLACE_BREAKDOWN_KEY]) || 0 : 0;
  const base = L.score - held; // the score the fares give, the cut taken before given back
  const taken = Math.min(legitimacyCutForPlace(rulerPlaceOf(settlement)), Math.max(0, base));
  if (taken === 0 && !Object.hasOwn(breakdown, PLACE_BREAKDOWN_KEY)) return settlement;
  const { [PLACE_BREAKDOWN_KEY]: _held, ...rest } = breakdown;
  const score = base - taken;
  const publicLegitimacy = {
    ...L,
    score,
    ...legitimacyBandAt(score),
    breakdown: taken > 0 ? { ...rest, [PLACE_BREAKDOWN_KEY]: -taken } : rest,
  };
  return /** @type {T} */ ({ ...settlement, powerStructure: { ...ps, publicLegitimacy } });
}

/**
 * @typedef {Record<string, any>} PlaceBag
 * @typedef {{
 *   recapture: (ps: PlaceBag, state: unknown) => PlaceBag,
 *   restand: (ps: PlaceBag, previous: unknown, record: PlaceBag) => PlaceBag,
 *   reseat: (ps: PlaceBag) => PlaceBag,
 *   restability: (ps: PlaceBag) => PlaceBag,
 *   retension: (tensions: any[], ps: PlaceBag) => any[],
 * }} PlaceSeams the making's draw-free, idempotent word-writers that read the band, handed in (a domain file may not
 *   import a generator): the seat-criminal and criminal-military rows (`withCaptureRelations`), the standing sentences
 *   (`settleStandingToLegitimacy`), the seat's line under a crisis, the stability under a crisis, and the legitimacy
 *   tension's twins (`legitimacyHeldTensions`)
 */

/**
 * THE PASS WITH ITS TAIL (the chair's ruling of 15:34 UTC on 2026-12-20, point 4 (b)): the cut laid by
 * `withRulerPlaceCut`; where, and only where, it moved the WORD, each seam is re-run on the moved record, as the merits'
 * tail re-runs its own. A writer that draws is not a seam and is not re-run. Where the word does not move, the record is
 * the pass's own, equal to the byte. Pure: a new record where anything changes; the same object where nothing does.
 * @template {PlaceBag} T
 * @param {T} settlement @param {PlaceSeams} seams @returns {T}
 */
export function settleRulerPlace(settlement, seams) {
  const before = settlement?.powerStructure?.publicLegitimacy;
  const cut = withRulerPlaceCut(settlement);
  if (cut === settlement) return settlement;
  const after = cut.powerStructure.publicLegitimacy;
  if (!before || after.label === before.label) return cut;
  let ps = seams.recapture(cut.powerStructure, cut.powerStructure.criminalCaptureState);
  ps = seams.restand(ps, before, cut);
  ps = seams.reseat(ps);
  ps = seams.restability(ps);
  const tensions = cut.history?.currentTensions;
  const history = Array.isArray(tensions)
    ? { ...cut.history, currentTensions: seams.retension(tensions, ps) }
    : cut.history;
  return /** @type {T} */ ({ ...cut, powerStructure: ps, ...(history !== undefined ? { history } : {}) });
}
