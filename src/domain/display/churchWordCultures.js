/**
 * domain/display/churchWordCultures.js — WHOSE WORDS THE CHURCH WORDS ARE (unit CL, the chair's rulings of 2026-12-05 on the
 * owner's word; M1-CULTURE-LEAKS.md). The six European cultures keep the church and parish words a stored line carries; a
 * town of the five others prints the reader's own neutral word in their place, at print (nothing stored moves). A record
 * that names no culture prints as stored. Read by `chainNeedShown.js` (CL-2) and `institutionDescShown.js` (CL-3a).
 *
 * Pure: no randomness, no clock, no write.
 */
import { resolveSettlementCulture } from '../resolveCulture.js';

/** The cultures whose own words the church words are. */
export const CHURCH_WORD_CULTURES = Object.freeze(['germanic', 'latin', 'celtic', 'norse', 'slavic', 'greek']);

/**
 * Does this town keep the church words as stored? True for the six, and for a record that names no culture.
 * @param {Parameters<typeof resolveSettlementCulture>[0]} record @returns {boolean}
 */
export function churchWordsHeld(record) {
  const culture = resolveSettlementCulture(record);
  return culture == null || CHURCH_WORD_CULTURES.includes(culture);
}
