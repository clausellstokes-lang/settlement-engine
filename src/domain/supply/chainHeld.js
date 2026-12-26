/**
 * domain/supply/chainHeld.js: WHETHER A CHAIN GOES ON AFTER ITS GROUND IS GONE (docs/chair/2026-12-25/round-1/STATE-economy.md, R2-6). A maker takes the grain fields
 * away, or moves the settlement to other land: the brewery stands and the grain comes in by cart, yet the brewing stopped, for a chain was opened by its named ground alone.
 * A chain that the settlement had goes on while an institution stands that works its raw good and does not win it, and that good is had: another ground gives it, a road
 * brings it, or it is the grain that everybody eats. A birth holds no chain, so none is opened by this there; the account of goods says afterwards what is short.
 *
 * Pure: no draw, no clock, no write.
 * @enforced-by tests/domain/coherence/round1EconomyGoods.test.js
 */
import { SUPPLY_GROUNDS, SUPPLY_RECIPES } from '../../data/supplyRecipes.js';
import { hasTradeRouteConnection } from '../tradeRouteSemantics.js';
import { idOfHouse } from '../facts/supplyStory.js';

/** @param {unknown} settlement @returns {string[]} the ids of the chains it works, none that only pass wares through */
export function chainsHeldOf(settlement) {
  const chains = /** @type {{ economicState?: { activeChains?: unknown } | null } | null | undefined} */ (settlement)?.economicState?.activeChains;
  return (Array.isArray(chains) ? chains : []).filter((c) => c && c.entrepot !== true && c.custom !== true && c.source !== 'custom').map((c) => String(c.chainId ?? ''));
}

/** Whether a stored chain is one that went on after its ground was gone: the ground is not here, nothing stands in for it, and its raw good is had all the same. @param {unknown} chain @returns {boolean} */
export function wentOnWithoutGround(chain) {
  const c = /** @type {Record<string, unknown>} */ (chain && typeof chain === 'object' ? chain : {});
  return c.resourceCondition === 'absent' && c.resourceInputAvailable === true && c.substituteActive !== true && c.entrepot !== true && !!c.resourceKey;
}

/** The chains of a workshop: it works a good that may as well be bought. A harvest, a harbour and a pass end with their ground. */
const WORKSHOPS = new Set(['grain', 'brewing', 'food_processing', 'textiles', 'textile_finishing', 'leather', 'leather_goods', 'beekeeping_wax', 'herbalism', 'smelting', 'iron', 'weapons_armor', 'luxury_goods',
  'desert_glasswork', 'glass_print', 'clay', 'ceramics_brick', 'timber', 'bowyer_fletcher', 'shipbuilding', 'coastal_shipbuilding']);
/** What the makers of a good need, by their recipes (the table of the account of goods stays off the first page, and this file is on it). @type {ReadonlyMap<string, ReadonlyArray<string>>} */
const FROM = new Map(Object.values(SUPPLY_RECIPES).flatMap((recipe) => recipe.makes).map((good) => [good, [...new Set(Object.values(SUPPLY_RECIPES).filter((recipe) => recipe.makes.includes(good)).flatMap((recipe) => recipe.needs.flat()))]]));
/** How many steps of the making are followed: a coat, cloth, wool. */
const STEPS = 3;
/** @param {ReadonlyArray<string>} goods @returns {Set<string>} the goods and what goes into them */
function madeFrom(goods) {
  const seen = new Set(goods);
  let edge = [...seen];
  for (let step = 0; step < STEPS; step++) {
    edge = edge.flatMap((good) => FROM.get(good) ?? []).filter((good) => !seen.has(good));
    for (const good of edge) seen.add(good);
  }
  return seen;
}

/**
 * @param {string} id the chain's @param {string} ground the chain's own, which is gone @param {ReadonlyArray<object>} houses those of the roster that work the chain @param {Iterable<string>} near the grounds that still give
 * @param {string | null | undefined} route @returns {boolean}
 */
export function goesOnWithoutGround(id, ground, houses, near, route) {
  if (!WORKSHOPS.has(id)) return false;
  const raw = SUPPLY_GROUNDS[ground]?.gives || [];
  const wanted = madeFrom(houses.map((house) => SUPPLY_RECIPES[idOfHouse(/** @type {{ name?: unknown }} */ (house))])
    .filter((recipe) => recipe && !(recipe.wins || []).includes(ground)).flatMap((recipe) => recipe.needs.flat()));
  const asked = raw.filter((good) => wanted.has(good));
  if (asked.length === 0) return false;
  return asked.includes('grain') || hasTradeRouteConnection(String(route ?? '')) || [...near].some((key) => SUPPLY_GROUNDS[key]?.gives.some((good) => asked.includes(good)));
}
