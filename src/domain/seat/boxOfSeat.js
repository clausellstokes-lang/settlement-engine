/**
 * domain/seat/boxOfSeat.js: THE BOX OF THE GRID A GOVERNMENT STANDS IN. A leaf of its own (moved out of `titleAsHeld.js`, which hands it on): that
 * file reads the generators, and a page that asks for the box (`display/whoJudges.js`) must not wait for the engine.
 *
 * Pure: no roll, no clock, no write.
 */
import { GOVERNMENT_BOXES } from '../../data/governmentGrid.js';

/** @typedef {Record<string, any>} Rec */
/** @typedef {import('../../data/governmentGrid.js').GovernmentBox} GovernmentBox */

/** The box a government has: by its name; where a maker named it, by its line, or as the one box of its key. @param {Rec} government @param {ReadonlyArray<Readonly<GovernmentBox>>} [among] */
export function boxOfSeat(government, among = GOVERNMENT_BOXES) {
  const own = among.filter((b) => b.key === government.box);
  return own.find((b) => b.name === government.name || b.femaleName === government.name)
    ?? own.find((b) => String(government.desc ?? '').startsWith(b.line)) ?? (own.length === 1 ? own[0] : null);
}
