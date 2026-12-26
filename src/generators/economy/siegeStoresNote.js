/** economy/siegeStoresNote.js: the siege's line about the stores (moved verbatim out of `foodBalance.js`, 2026-12-26, for the cohesion ceiling). */
// ─── BAR3-DEFECON (2026-11-15; REVIEW-WIDE C10009 C19458): THE SIEGE'S STORES LINE READS WHAT IS STILL GROWN OR MADE ───
/** The siege's food note as drawn. Its last sentence, "What is already in store is all there will be", was false in every
 * one of its 31 towns on the census's 720 at 8b45191a5: each still grows food inside (the siege keeps a share of the
 * harvest, `SIEGE_PRODUCTION_KEPT`), 14 with food made by magic as well. */
export const SIEGE_STORES_NOTE = 'The siege has cut every road in, and the outlying farms are abandoned or burned. What is already in store is all there will be until it lifts.';
const SIEGE_CUT = 'The siege has cut every road in, and the outlying farms are abandoned or burned.';
/**
 * The note as the food record holds it: what is still grown here, what magic makes, and the store are all there will be.
 * @param {boolean} grown the record's own production is above nothing @param {boolean} magic the record's magic provision is
 * @returns {string}
 */
export function siegeStoresNote(grown, magic) {
  if (grown && magic) return `${SIEGE_CUT} What is still grown here, what magic makes, and what is already in store are all there will be until it lifts.`;
  if (grown) return `${SIEGE_CUT} What is still grown here and what is already in store are all there will be until it lifts.`;
  if (magic) return `${SIEGE_CUT} What magic makes and what is already in store are all there will be until it lifts.`;
  return SIEGE_STORES_NOTE;
}
