/**
 * domain/supply/waresSold.js: THE WARES AN ENTRY OF SERVICES THAT IS ITSELF A GOOD IS PRICED AS: boots are boots, and mead is honey. The price is worked
 * from them (`servicePrices.js`), and the reason after it is asked of them (`display/priceReasons.js`).
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/slipsEconomyWords.test.js
 */
import { PRICED_AS } from '../../data/serviceInputs.js';
import { WARE_OF_GOOD } from './goodsTownInputs.js';

/** @param {import('../../data/serviceKinds.js').ServiceEntry} entry @returns {ReadonlyArray<string>} */
export function waresSold({ ware }) {
  const own = ware ? WARE_OF_GOOD.get(ware) : undefined;
  return (ware && PRICED_AS[ware]) || (own ? [own] : []);
}
