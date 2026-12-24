/**
 * domain/supply/priceReasons.js: WHY A PRICE ISN'T THE USUAL ONE. The price of a ware or a service is a product; the reason is the factor of it
 * that pushes hardest the way the price went. It is worked where the price is, out of the same numbers, so the two can't disagree.
 *
 * WHAT IS STORED beside a step, as `cause` or `cause:of`:
 *   short:<ware>          this ware is short: the root of it, not the first ware that lacks something
 *   short, makers, much   the entry's own ware: there is too little of it; few hands here make it; there is more of it than needed
 *   much:<ware>           more of this ware than needed
 *   outside, outside:<ware>   it comes from outside, or this ware that it takes does
 *   few:<kind>, many:<kind>   too few or too many institutions here offer services of this kind (data/serviceKinds.js), against a middle place of the size
 *   want:<crisis>, want:<crisis>:<ware>   the crisis makes people ask for more of it, or of this ware
 *   idle:<crisis>         the crisis makes people ask for less of it
 *   fewer:<crisis>, more:<crisis>   the crisis leaves fewer hands, or brings more
 * Every crisis that moves a price is one a reader's shared page names too (tests/domain/supply/priceReasons.test.js).
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/supply/priceReasons.test.js
 */
import { GOODS_NUMBERS } from '../../data/goodsTable.js';

const { nothing: NOTHING } = GOODS_NUMBERS;

/** A cause and how hard it pushes: a factor of the price, or 1 over it where it pushes down. @typedef {{ why: string, by: number }} Push */
/** The strongest push up and the strongest down; null where nothing pushes that way. @typedef {{ up: Push | null, down: Push | null }} Pushes */

/**
 * The strongest of the causes each way. In a tie the one that stands first.
 * @param {ReadonlyArray<readonly [why: string | null, factor: number]>} factors of one price @returns {Pushes}
 */
export function pushesOf(factors) {
  /** @type {Pushes} */
  const out = { up: null, down: null };
  for (const [why, factor] of factors) {
    if (!why || !(factor > 0)) continue;
    const way = factor > 1 ? 'up' : 'down';
    const by = factor > 1 ? factor : 1 / factor;
    if (by > (out[way]?.by ?? 1) + NOTHING) out[way] = { why, by };
  }
  return out;
}

/** The reason of a price. @param {number} price against the usual one @param {Pushes} pushes @returns {string | null} */
export const reasonOf = (price, { up, down }) => (price > 1 ? up : down)?.why ?? null;

/** A ware's own reason as another price tells it: with the ware named, where the reason itself names none. @param {string} why @param {string} ware */
export function toldOf(why, ware) {
  if (why === 'makers') return `short:${ware}`;
  return why === 'short' || why === 'much' || why === 'outside' || why.startsWith('want:') ? `${why}:${ware}` : why;
}
