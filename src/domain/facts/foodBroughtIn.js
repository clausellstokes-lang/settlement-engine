/**
 * domain/facts/foodBroughtIn.js: WHETHER ANY FOOD IS BROUGHT IN (new vocabulary, vetoable by the owner): the food record's own pounds that come from outside
 * (`foodSecurity.importCoverage`), the figure the Economics tab's sentence reads for "No food comes into X by trade." (display/foodAccountShown.js). A line that
 * says food is bought or that the carts come needs it: a place cut off from trade, or one whose maker took grain off the imports, has none.
 *
 *   foodBroughtInOf(record)  THE ONE READER: true above 0; undefined where the record doesn't say
 *
 * Layer 2 (the economy, layer 1). Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/facts/foodBroughtIn.test.js
 */

/** @param {unknown} record the settlement record @returns {boolean | undefined} */
export function foodBroughtInOf(record) {
  const pounds = /** @type {{ economicState?: { foodSecurity?: { importCoverage?: unknown } | null } | null } | null | undefined} */ (record)?.economicState?.foodSecurity?.importCoverage;
  return typeof pounds === 'number' ? pounds > 0 : undefined;
}
