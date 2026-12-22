/**
 * domain/supply/listNameGoods.js: THE GOODS A PRINTED LIST NAME MEANS (BOOT 1 (e), STOP 1 (i), the chair's ruling of
 * 14:44 UTC on 2026-12-21). Moved letter for letter out of `supplyLaws.js`, which re-exports both names, so that
 * `listEntryGoods.js` (on the first page's path) reads them without `supplyLaws.js` and, behind it, `supplyAccount.js`
 * and the recipe table. It imports the goods' table alone.
 */
import { supplyGoodsOfName } from '../../data/supplyGoods.js';

/** The marks the code appends to a good's name in a trailing bracket (SUPPLY 1's STATE, G1 (c)), struck before a name is resolved. */
export const TRAILING_MARKS = Object.freeze(['barrel', 'sheaf', 'bottled', 'basic', 'minor', 'bulk', 'bulk contract', 'transit', 'naval route only', 'taxed by occupation', 'a little, beside its own harvest', 'weapons']);

/**
 * The goods a printed name means, or null: whole first, then with a code's trailing mark struck.
 * @param {string} name @returns {readonly string[] | null}
 */
export function goodsOfListName(name) {
  const whole = supplyGoodsOfName(name);
  if (whole) return whole;
  const m = /^(.*?)\s*\(([^)]*)\)\s*$/.exec(String(name));
  if (m && TRAILING_MARKS.includes(m[2].trim().toLowerCase())) return supplyGoodsOfName(m[1]);
  return null;
}
