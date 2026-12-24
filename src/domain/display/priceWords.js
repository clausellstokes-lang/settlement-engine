/**
 * domain/display/priceWords.js: WHAT A PRICE IS CALLED. The seven steps and their words, spelled nowhere else.
 *
 * WHAT A SETTLEMENT STORES (law 3 only, `fortuneLaw.js :: hasGoodsAccount`; an older one stores none of it and states no price):
 *   availableServices.<category>[i].price   a step's key; no key = the usual price; 'none' = nobody pays, or the institution pays
 *   economicState.priceSteps                [{ ware, step, why }], the goods not at their usual price; [] = every one is at it
 *   economicState.offerSteps                [{ name, institution, step, why }], the same for the entries `townOffers.js` derives, which
 *                                           have no stored row; an entry not listed is at its usual price
 *   `why`, beside every step but the usual one: the one reason that moves the price most, as a key (supply/priceReasons.js).
 *   Never a number. A service the page marks "Stopped" has no price while the mark stands, whatever
 *   its row stores: the page asks its mark first.
 *
 * Pure. It imports nothing.
 * @enforced-by tests/domain/display/priceWords.test.js
 */

/** The steps, cheapest first. */
export const PRICE_STEPS = Object.freeze(/** @type {const} */ (['half', 'quarter_less', 'usual', 'quarter_more', 'half_more', 'double', 'triple']));

/** @typedef {typeof PRICE_STEPS[number]} PriceStep */

/** What a row stores where the customer pays nothing. */
export const NO_PRICE = 'none';

/** @type {Readonly<Record<PriceStep, string>>} the words the pages print, as in "Price: a quarter more" */
export const PRICE_WORDS = Object.freeze({
  half: 'half',
  quarter_less: 'a quarter less',
  usual: 'usual',
  quarter_more: 'a quarter more',
  half_more: 'one and a half times the usual',
  double: 'double',
  triple: 'triple',
});

/** @param {unknown} v @returns {v is PriceStep} */
export const isPriceStep = (v) => typeof v === 'string' && Object.hasOwn(PRICE_WORDS, v);

/**
 * The step a stored value stands for: a row's `price`, or an entry's `step`. It doesn't ask the law, nor whether the entry is stopped.
 * @param {unknown} stored @returns {PriceStep | null} null where nothing is paid
 */
export const priceStepOf = (stored) => (stored === NO_PRICE ? null : isPriceStep(stored) ? stored : 'usual');

/** A step's place on the ladder, 0 (half) to 6 (triple); the usual price is 2. @param {PriceStep} step @returns {number} */
export const priceRankOf = (step) => PRICE_STEPS.indexOf(step);
