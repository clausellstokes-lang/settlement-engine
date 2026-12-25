/**
 * domain/display/failedSourceShown.js: THE FAMINE'S NOTE, WHERE THE SOURCE THAT FAILED NEVER GAVE MOST OF THE FOOD (ROUND 2, wealth).
 *
 * The forge stores "The fishing failed this year and took most of the food produced here with it." from a cut laid on the whole of the food and the
 * first name on the food record's list, which leaves the households' own fields out. Where another source gives most (`foodByYield.js ::
 * minorSourceFailedOf`), the page says how much the failed one gave. The stored sentence stays as it is, so a saved town is reached too.
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/round2Wealth.test.js
 */
import { minorSourceFailedOf } from '../facts/foodByYield.js';

const TOOK_ITS_SHARE = /\bThe ([a-z ]+) failed this year and took (?:most|part) of the food produced here with it\./;

/** @param {string} text @param {unknown} settlement the settlement's record @returns {string} */
export function failedSourceShown(text, settlement) {
  if (!TOOK_ITS_SHARE.test(text) || minorSourceFailedOf(settlement) !== true) return text;
  return text.replace(TOOK_ITS_SHARE, 'The $1, which gives only part of the food here, failed this year.');
}
