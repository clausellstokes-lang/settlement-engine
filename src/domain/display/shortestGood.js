/**
 * domain/display/shortestGood.js: THE GOOD OF THE GROUND THAT A PLACE IS SHORTEST OF, by its own account of goods (ROUND 1, wealth). A country's fixed
 * list of wants opens with a class word ("luxury goods", "metals"), which names no good; the account knows the good.
 *
 *   shortestGoodOf(record)   its noun; null where the account holds none short; undefined where the record keeps no account
 *
 * Read off the stored prices (`economicState.priceSteps`): there is too little of it (`short`) or it comes from outside (`outside`), the dearest
 * first, and of two alike the one there is too little of. A good that is made is left out: the sentences that ask say what the country gives.
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/round1Wealth.test.js
 */
import { isPriceStep, priceRankOf } from './priceWords.js';
import { wareNameOf } from './wareNames.js';

/** The wares a country gives, in the order a tie is settled. */
const OF_THE_GROUND = Object.freeze(['grain', 'salt', 'timber', 'stone', 'iron_ore', 'clay', 'livestock', 'fish', 'wool', 'flax', 'hops', 'herbs', 'coal', 'precious_ore', 'gems', 'glass_sand', 'dyes', 'furs']);
const LACKING = Object.freeze(['short', 'outside']);

/** @param {unknown} record the settlement's record @returns {string | null | undefined} */
export function shortestGoodOf(record) {
  const steps = /** @type {{ economicState?: { priceSteps?: unknown } | null } | null | undefined} */ (record)?.economicState?.priceSteps;
  if (!Array.isArray(steps)) return undefined;
  const rows = /** @type {Array<{ ware?: unknown, step?: unknown, why?: unknown } | null>} */ (steps)
    .flatMap((row) => (row && isPriceStep(row.step) && OF_THE_GROUND.includes(String(row.ware)) && LACKING.includes(String(row.why)) ? [{ ware: String(row.ware), rank: priceRankOf(row.step), why: LACKING.indexOf(String(row.why)) }] : []))
    .sort((a, b) => b.rank - a.rank || a.why - b.why || OF_THE_GROUND.indexOf(a.ware) - OF_THE_GROUND.indexOf(b.ware));
  return rows.length ? wareNameOf(rows[0].ware) : null;
}
