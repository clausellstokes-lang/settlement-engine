/**
 * domain/factions/rulerPlace.js: THE RULER'S PLACE among the powers that stand openly, and the cut of
 * legitimacy a place carries (POWER LAW 1, unit 1; the owner's words of 2026-12-20: "It gradually has a
 * penalty as soon as it's not the top with appropriate increasing severity the more it loses ranking").
 *
 * INFLUENCE, WHO RULES and LEGITIMACY stand side by side and are separate. This leaf reads the first two
 * and answers a figure for the third: the place of the power that holds the seat (`governingFactionOf`)
 * among the open powers, ranked by share (`powerStructure.factions[].power`, the declared percent unit of
 * `factionPowerShare.js`), and the points of legitimacy that place costs.
 *
 * WHO COUNTS AGAINST THE RULER: every other power, but a power the town keeps hidden (`hidden === true`)
 * and a power of the criminal kind (`factionArchetype`, the kind the contest for the seat leaves out).
 * A NEAR TIE KEEPS THE PLACE: a power stands above the ruler only where its share is MORE than
 * `RULER_PLACE_NEAR_TIE` points above the ruler's.
 *
 * Pure: no draw, no store, no write.
 */

import { governingFactionOf, nameOf, num } from '../rulingPower.js';
import { factionArchetype, FACTION_ARCHETYPES } from '../factionArchetypes.js';
import { seatOfRecord } from '../seat/seatRead.js';
import { weighedRecord } from '../seat/governmentRecord.js'; // a saved place is weighed as it was born

/** A power counts above the ruler only where its share exceeds the ruler's by MORE than this (points of 100). */
export const RULER_PLACE_NEAR_TIE = 3;

/**
 * The cut of legitimacy for each place, first at index 0: first costs nothing, and each place lost costs
 * more than the last. A place past the table's end takes its last row. A starting point, to be set by
 * the corpus (POWER LAW 1's measure).
 */
export const RULER_PLACE_CUTS = Object.freeze([0, 3, 6, 10, 15, 21]);

/**
 * Does a power count against the ruler? Not when hidden, not when of the criminal kind.
 * @param {unknown} power
 * @returns {boolean}
 */
export function countsOpenly(power) {
  if (!power || typeof power !== 'object') return false;
  if (/** @type {{ hidden?: unknown }} */ (power).hidden === true) return false;
  return factionArchetype(/** @type {Object} */ (power)) !== FACTION_ARCHETYPES.CRIMINAL;
}

/**
 * A bloc (its row says whose it is, `of`) or a movement (a row of no kind of its own): it leans on a power and never holds the seat.
 * @param {unknown} row @returns {boolean}
 */
export function isBlocOrMovement(row) {
  const f = /** @type {{ of?: unknown } | null} */ (row);
  return !!f && typeof f === 'object' && ((typeof f.of === 'string' && f.of !== '') || factionArchetype(f) === FACTION_ARCHETYPES.OTHER);
}

/**
 * The ruler's place among the open powers (1 is first), or `null` where the record has no governing row.
 * @param {import('../rulingPower.js').RulingPowerSettlement | null | undefined} record
 * @returns {number | null}
 */
export function rulerPlaceOf(record) {
  const settlement = weighedRecord(record); // a saved place is read as it was born, so its cut of legitimacy holds
  const ruler = governingFactionOf(settlement);
  if (!ruler) return null;
  const factions = Array.isArray(settlement?.powerStructure?.factions) ? settlement.powerStructure.factions : [];
  const rulerName = nameOf(ruler);
  const bar = num(ruler.power) + RULER_PLACE_NEAR_TIE;
  let above = 0;
  // R-7: where the ranking decided the seat, a bloc of a power and a movement are no rival for it
  const ranked = seatOfRecord(settlement)?.from === 'born';
  for (const f of factions) {
    if (f === ruler || (rulerName && nameOf(f) === rulerName)) continue;
    if (!countsOpenly(f) || (ranked && isBlocOrMovement(f))) continue;
    if (num(f?.power) > bar) above += 1;
  }
  return 1 + above;
}

/**
 * The points of legitimacy a place costs (0 for first, or for no place to read).
 * @param {number | null | undefined} place
 * @returns {number}
 */
export function legitimacyCutForPlace(place) {
  if (typeof place !== 'number' || !Number.isFinite(place) || place <= 1) return 0;
  const i = Math.min(Math.floor(place) - 1, RULER_PLACE_CUTS.length - 1);
  return RULER_PLACE_CUTS[i];
}
