/**
 * domain/display/churchWordCultures.js — WHOSE WORDS THE CHURCH WORDS ARE (unit CL, the chair's rulings of 2026-12-05 on the
 * owner's word; M1-CULTURE-LEAKS.md). The six European cultures keep the church and parish words a stored line carries; a
 * town of the five others prints the reader's own neutral word in their place, at print (nothing stored moves). A record
 * that names no culture prints as stored. Read by `chainNeedShown.js` (CL-2) and `institutionDescShown.js` (CL-3a).
 *
 * Pure: no randomness, no clock, no write.
 */
import { resolveSettlementCulture } from '../resolveCulture.js';

/** The cultures whose own words the church words are. THE NORSE-INSPIRED LEAVES THEM (SOUTH ASIAN BUILD 5, the chair's N-12
 * point 4 (c), N-31 point 2 (e), one culture a commit), THEN THE LATIN-INSPIRED (SOUTH ASIAN BUILD 6): their towns print the
 * leaf's plain words, as the five do, save where a line of a declared set carries a word of the culture's own (N-34 point
 * 5 (c); CULTURES MEASURE 4's M4-2).
 * @enforced-by tests/domain/display/norseLeavesChurchWords.test.js, tests/domain/display/latinLeavesChurchWords.test.js */
export const CHURCH_WORD_CULTURES = Object.freeze(['germanic', 'celtic', 'slavic', 'greek']);

/**
 * Does this town keep the church words as stored? True for the six, and for a record that names no culture.
 * @param {Parameters<typeof resolveSettlementCulture>[0]} record @returns {boolean}
 */
export function churchWordsHeld(record) {
  const culture = resolveSettlementCulture(record);
  return culture == null || CHURCH_WORD_CULTURES.includes(culture);
}

/**
 * THE DRUID'S WORDS, THE GATE'S SECOND PREDICATE (SOUTH ASIAN BUILD 3; the chair's N-19 point 6 (a): one gate, two
 * predicates, each phrase and title of `churchLinesElsewhere.js` tagged with the one it belongs to). The cultures whose
 * own words the druid's words are: THE CELTIC-INSPIRED ALONE (SOUTH ASIAN BUILD 5, the list narrowed by the chair's order,
 * N-31 point 2 (d)). The Germanic-, the Latin-, the Norse-, the Slavic- and the Greek-inspired print the leaf's grove
 * words, as the five do; the archdruid's and the grove elder's honorifics follow (`data/faceHonorifics.js`, the culture
 * overlays). A blend holds neither. @enforced-by tests/domain/display/druidListNarrowed.test.js
 */
export const DRUID_WORD_CULTURES = Object.freeze(['celtic']);

/**
 * Does this town keep the druid's words as stored? True for `DRUID_WORD_CULTURES`, and for a record that names no culture.
 * @param {Parameters<typeof resolveSettlementCulture>[0]} record @returns {boolean}
 */
export function druidWordsHeld(record) {
  const culture = resolveSettlementCulture(record);
  return culture == null || DRUID_WORD_CULTURES.includes(culture);
}
