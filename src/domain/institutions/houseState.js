/**
 * domain/institutions/houseState.js: THE STATE OF A HOUSE, as a factor on its weight among the powers
 * (POWER LAW 1, unit 1; the owner's words of 2026-12-20: "only those institutions that are operating can
 * contribute influence", then "Or they contribute in a greatly diminished form").
 *
 * Three states, read by the engine's own marks and by nothing new:
 *   WORKING            `isLiveInstitution` answers true (an impaired house is working): one whole.
 *   CLOSED BUT STANDING its status is 'remnant' (closed and intact, whether the close was economic or by
 *                      abolition): `REMNANT_HOUSE_WEIGHT`, one tenth.
 *   GONE               every other house the roster's test calls not live ('ruined', 'destroyed',
 *                      'removed', or marked inactive under any other status): nought.
 *
 * The state scales a house's WEIGHT alone, never its split among the powers. Pure: no draw, no store.
 */

import { isLiveInstitution } from './institutionRoster.js';

/** The weight a closed but standing house keeps: one tenth. The owner changes it by a word. */
export const REMNANT_HOUSE_WEIGHT = 0.1;

/**
 * A house's factor on its weight: 1 working, `REMNANT_HOUSE_WEIGHT` closed but standing, 0 gone.
 * @param {import('./institutionRoster.js').InstLike | null | undefined} inst
 * @returns {number}
 */
export function houseStateFactor(inst) {
  if (isLiveInstitution(inst)) return 1;
  if (inst && typeof inst === 'object' && String(inst.status || '').toLowerCase() === 'remnant') return REMNANT_HOUSE_WEIGHT;
  return 0;
}
