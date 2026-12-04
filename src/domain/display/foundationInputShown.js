/**
 * display/foundationInputShown.js — THE FOUNDATIONS ROWS A READER'S PAGE PRINTS ONLY WITH THEIR INPUT (AR-3, the fifteenth
 * chair's ruling of 2026-12-04, shape (b)).
 *
 * Two Foundations rows, Criminal opportunity and Law & order (`causalState.js`), each read the record's
 * `economicState.safetyProfile.blackMarketCapture`. On a reader's page (the players' page) the rows print only where the
 * page's own record carries that input; where it does not, the two rows are withheld, and every other row prints as
 * before. The owner's page always prints them. One reader: every surface that prints either row asks it.
 *
 * Pure, total, zero-draw.
 */

/** The rows that read the input, by their causal keys. */
export const FOUNDATION_ROWS_WITH_INPUT = Object.freeze(['criminal_opportunity', 'law_order']);

/**
 * The Foundations rows a page withholds: the two rows above on a reader's page whose record lacks their input; none
 * otherwise.
 * @param {unknown} record the page's settlement @param {boolean} [reader] the page is a reader's
 * @returns {ReadonlySet<string>}
 */
export function foundationRowsWithheld(record, reader = false) {
  if (!reader) return EMPTY;
  const capture = /** @type {{ economicState?: { safetyProfile?: { blackMarketCapture?: unknown } | null } | null } | null | undefined} */ (record)
    ?.economicState?.safetyProfile?.blackMarketCapture;
  return typeof capture === 'number' && Number.isFinite(capture) ? EMPTY : WITHHELD;
}

/** @type {ReadonlySet<string>} */
const EMPTY = Object.freeze(new Set());
/** @type {ReadonlySet<string>} */
const WITHHELD = Object.freeze(new Set(FOUNDATION_ROWS_WITH_INPUT));
