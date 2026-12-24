/**
 * domain/facts/prices.js: WHAT COSTS MORE OR LESS THAN USUAL HERE, read off the prices the economy stores
 * (`economicState.priceSteps`; the shape is at the head of `display/priceWords.js`).
 *
 *   dear       the wares at one and a half times the usual price or more
 *   veryDear   the wares at double or more
 *   cheap      the wares at a quarter less or below
 *   dearFood   grain, flour, bread, meat or fish is dear
 *   dearAny    some ware is dear
 *   steady     every ware is from a quarter less to a quarter more
 *
 * A settlement without the list (one of an older law, or one whose prices are not worked yet) answers undefined.
 *
 * Layer 2 (over the economy). Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/facts/prices.test.js
 */
import { isPriceStep, priceRankOf } from '../display/priceWords.js';

const FOOD = Object.freeze(['grain', 'flour', 'bread', 'meat', 'fish']);

/**
 * @param {unknown} record the settlement record
 * @returns {Readonly<{ dear: ReadonlyArray<string>, veryDear: ReadonlyArray<string>, cheap: ReadonlyArray<string>, dearFood: boolean, dearAny: boolean, steady: boolean }> | undefined}
 */
export function pricesOf(record) {
  const steps = /** @type {{ economicState?: { priceSteps?: unknown } | null } | null | undefined} */ (record)?.economicState?.priceSteps;
  if (!Array.isArray(steps)) return undefined;
  const rows = /** @type {Array<{ ware?: unknown, step?: unknown } | null>} */ (steps);
  /** @param {(rank: number) => boolean} asked @returns {ReadonlyArray<string>} */
  const wares = (asked) => Object.freeze(rows.flatMap((r) => (r && typeof r.ware === 'string' && isPriceStep(r.step) && asked(priceRankOf(r.step)) ? [r.ware] : [])));
  const from = (/** @type {import('../display/priceWords.js').PriceStep} */ step) => priceRankOf(step);
  const dear = wares((n) => n >= from('half_more'));
  return Object.freeze({
    dear,
    veryDear: wares((n) => n >= from('double')),
    cheap: wares((n) => n <= from('quarter_less')),
    dearFood: FOOD.some((ware) => dear.includes(ware)),
    dearAny: dear.length > 0,
    steady: wares((n) => n < from('quarter_less') || n > from('quarter_more')).length === 0,
  });
}
