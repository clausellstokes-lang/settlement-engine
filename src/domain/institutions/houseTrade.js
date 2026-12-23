/**
 * domain/institutions/houseTrade.js: WHICH HOUSES OF A PLACE TRADE WITH WHICH (the owner, 2026-12-23: "a business partner up or down is
 * likely to get more from partners in a situation or give more to said partners"). Two houses are partners where one makes, or wins from
 * the ground, what the other takes: the recipes of supply (`data/supplyRecipes.js`), read both ways. A house the recipes do not know has
 * no partner. Pure.
 */
import { catalogIdForName } from '../../data/institutionalCatalog.js';
import { SUPPLY_GROUNDS, SUPPLY_RECIPES } from '../../data/supplyRecipes.js';

/** @typedef {{ name?: string, catalogId?: unknown }} TradeHouse */

/** What a house sells and what it takes. @param {TradeHouse} house */
function tradeOf(house) {
  const id = typeof house.catalogId === 'string' && house.catalogId ? house.catalogId : catalogIdForName(String(house.name || ''));
  const recipe = id ? /** @type {Record<string, import('../../data/supplyRecipes.js').SupplyRecipe>} */ (SUPPLY_RECIPES)[id] : null;
  if (!recipe) return null;
  const sells = new Set([...recipe.makes, ...(recipe.toOrder || []), ...(recipe.wins || []).flatMap((ground) => SUPPLY_GROUNDS[ground]?.gives || [])]);
  return { sells, takes: [...recipe.needs, ...(recipe.wants || []), ...(recipe.uses || [])].flat() };
}

/**
 * Every house's partners, by name, each once and never itself.
 * @param {ReadonlyArray<TradeHouse>} houses @returns {Map<string, string[]>}
 */
export function tradePartnersOf(houses) {
  const traders = [...new Map(houses.map((h) => [String(h?.name || ''), h])).entries()]
    .flatMap(([name, h]) => { const trade = name ? tradeOf(h) : null; return trade ? [{ name, ...trade }] : []; });
  const buysFrom = (/** @type {typeof traders[0]} */ a, /** @type {typeof traders[0]} */ b) => a.takes.some((good) => b.sells.has(good));
  return new Map(traders.map((a) => [a.name, traders.filter((b) => b !== a && (buysFrom(a, b) || buysFrom(b, a))).map((b) => b.name)]));
}
