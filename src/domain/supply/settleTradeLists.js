/**
 * domain/supply/settleTradeLists.js: WHAT A SETTLEMENT SELLS AND BUYS, SETTLED BY ITS ACCOUNT OF GOODS, so that no list says otherwise than a price
 * or a mark does.
 *   a line sold     stays where something of one of its wares is left over that isn't dear here; grain, where the food record offers a surplus
 *   a line bought   stays where one of its wares is lacking and none of them is sold; grain stays as the food record has it, and leaves at the end
 *                   where the place grows nearly all it eats: the little that is lacking comes in carts from the country around
 *   what is missing joins the end, the biggest first, up to the usual length of a list for the size, never a ware the other list names nor a
 *                   second word for one good
 *   a luxury        joins what a town or a bigger place buys where it is Prosperous or better
 * Never touched: goods that only pass through, services, a line whose words name no ware, luxuries that are bought, and what the maker put there. A line
 * bought that names its cause, or that a power wants, leaves only where its ware is sold. What the maker struck out doesn't join, and a line whose
 * every ware he took off the lists leaves, whatever it is called: nothing brings it any more, to stay or to pass through. A place without a road keeps its lists, but for what is dear in it.
 *
 * Settled lists settle to themselves. Pure: it draws nothing and writes nothing.
 * @enforced-by tests/domain/supply/settleTradeLists.test.js
 */
import { groundsStandingOf } from '../facts/groundsStanding.js';
import { DUG_GROUNDS, GOODS_NUMBERS as NUM } from '../../data/goodsTable.js';
import { SUPPLY_GOODS } from '../../data/supplyGoods.js';
import { SUPPLY_GROUNDS } from '../../data/supplyRecipes.js';
import { priceRankOf } from '../display/priceWords.js';
import { chainModelsResource, chainWorksResource } from '../facts/chainWorking.js';
import { subsumeTradeGoods } from '../region/goodsCatalog.js';
import { stepOfPrice } from './goodsAccount.js';
import { LUXURIES, namesOnly, WARES, WARE_OF_GOOD, waresOfLabel } from './goodsTownInputs.js';

/** @typedef {import('./goodsAccount.js').GoodsAccount} GoodsAccount */
/** @typedef {{ exports: ReadonlyArray<string>, imports: ReadonlyArray<string> }} TradeLists */
/** @typedef {{ sold?: (label: string) => boolean, bought?: (label: string) => boolean, wanted?: (label: string) => boolean, unmade?: (label: string) => boolean, gathered?: (label: string) => boolean, struck?: ReadonlyArray<string>, idle?: ReadonlyArray<string>, fill?: boolean, rich?: boolean, feedsItself?: boolean }} MakersOwn the lines that stay whatever the account says, those a power wants, and the names that never join; `fill` false:
 *   nothing joins yet, since a later step still adds to the lists; unmade: only a line that has stopped makes it, so it isn't sold; gathered: false for a good of the ground that nobody here wins, which isn't sold either; idle: the wares of a ground nobody
 *   digs, which nobody starts to sell; rich: its prosperity is one of the two highest words; feedsItself: it grows nearly all it eats */

/** Goods that only pass through. */
const PASSES = /transit/i;
/** Lines that name their cause, as in "Salt (local salt flats exhausted)". */
const CAUSE_NAMED = /\(local [^)]+\)/i;
/** Luxuries: they are bought because somebody can pay, not because something is lacking. */
const LUXURY = /luxury|silk|spice|exotic|wine|furs and pelts|fine furs|olive|aromatic/i;
/** What a ware is called where it joins a list, if not by its own name. */
const JOINS_AS = Object.freeze({ grain: 'Grain surplus', wool: 'Raw wool', dates: 'Dates and fruit' });
/** From this step on a ware is dear, and nobody sells it out of the place. */
const DEAR = priceRankOf('half_more');

/**
 * The wares that only a mine or quarry nobody works gives here: the page says "No one here works the stone", so no stone starts to be sold.
 * What households cut, shear or gather without a workshop (timber, wool, flax) is counted as theirs by the account.
 * @param {{ config?: { nearbyResources?: ReadonlyArray<string> }, economicState?: object }} record @param {GoodsAccount} account @returns {string[]}
 */
export function idleWares(record, { plan }) {
  /** @type {Set<string>} */ const idle = new Set();
  /** @type {Set<string>} */ const worked = new Set();
  for (const ground of groundsStandingOf(record.config)) {
    const side = ground in DUG_GROUNDS && chainModelsResource(record, ground) && !chainWorksResource(record, ground) ? idle : worked;
    const { gives = [] } = /** @type {Record<string, { gives?: ReadonlyArray<string> }>} */ (SUPPLY_GROUNDS)[ground] || {};
    for (const ware of gives.flatMap((good) => WARE_OF_GOOD.get(good) ?? [])) side.add(ware);
  }
  return [...idle].filter((ware) => !worked.has(ware) && !(plan.makes[ware] > 0));
}

/**
 * @param {TradeLists} lists @param {GoodsAccount} account @param {MakersOwn} [own]
 * @returns {{ exports: string[], imports: string[] }}
 */
export function settleTradeLists({ exports, imports }, { goods, plan }, own = {}) {
  // An army that buys arms makes them dear and is no reason not to sell them: what counts is the price before a crisis' own step.
  const dear = (/** @type {string} */ w) => priceRankOf(stepOfPrice(goods[w].plain)) >= DEAR;
  const road = plan.open > 0;
  const sellsOf = (/** @type {string} */ w) => goods[w].sold > 0 && (w === 'grain' || goods[w].sold >= NUM.listSold * Math.max(goods[w].demand, NUM.listSoldOf));
  const lacksOf = (/** @type {string} */ w) => w === 'grain' || goods[w].lacking > NUM.listBought * goods[w].demand;
  /** @type {Set<string>} */ const sold = new Set();
  /** @type {Set<string>} */ const bought = new Set();
  const names = (/** @type {Set<string>} */ side, /** @type {string[]} */ wares) => { for (const w of wares) side.add(w); return true; };

  /** The wares of the lines that left because nobody here wins them. */
  /** @type {string[]} */ const ungathered = [];
  let left = 0;
  const kept = exports.filter((label) => {
    if (PASSES.test(label)) return !namesOnly(label, plan.barred);
    const wares = waresOfLabel(label);
    if (own.gathered?.(label) === false && !own.sold?.(label)) { left += 1; ungathered.push(...wares); return false; }
    if (wares.length && own.unmade?.(label) && !own.sold?.(label)) return false;
    const stays = !wares.length || own.sold?.(label) || CAUSE_NAMED.test(label) || wares.some((w) => !dear(w) && (!road || sellsOf(w)));
    return stays && names(sold, wares);
  });
  const brought = imports.filter((label) => {
    const wares = LUXURY.test(label) ? [] : waresOfLabel(label);
    if (own.bought?.(label)) return true;
    if (namesOnly(label, plan.barred)) return false;
    if (!wares.length) return true;
    if (!road) return true;
    if (wares.some((w) => sold.has(w))) return false;
    if (own.feedsItself && own.fill !== false && wares.every((w) => w === 'grain') && !own.wanted?.(label)) return false;
    return (CAUSE_NAMED.test(label) || own.wanted?.(label) || wares.some(lacksOf)) && names(bought, wares);
  });
  if (!road || own.fill === false) return { exports: kept, imports: brought };

  if (own.rich && plan.size >= NUM.luxuriesFrom && !brought.some((label) => LUXURY.test(label)) && !own.unmade?.(LUXURIES) && !(own.struck || []).some((label) => LUXURY.test(label))) brought.push(LUXURIES);
  const struck = new Set((own.struck || []).flatMap(waresOfLabel));
  /** The list, or what was struck out, has a word for this good already ("Coal and fuel" for firewood). */
  const said = (/** @type {ReadonlyArray<string>} */ words, /** @type {string} */ name) => subsumeTradeGoods([...words, name]).length === subsumeTradeGoods([...words]).length;
  const nameOf = (/** @type {string} */ w) => /** @type {Record<string, string>} */ (JOINS_AS)[w] || SUPPLY_GOODS[/** @type {keyof typeof SUPPLY_GOODS} */ (w)].name;
  /** @param {string[]} list @param {number} length @param {Set<string>} side @param {Set<string>} other @param {(w: string) => number} points @param {(w: string) => boolean} may @param {(w: string) => boolean} [won] */
  const fill = (list, length, side, other, points, may, won = () => true) => {
    let room = length;
    const missing = WARES.filter((w) => !goods[w].unknown && !side.has(w) && !other.has(w) && !struck.has(w) && may(w));
    missing.sort((x, y) => points(y) - points(x) || WARES.indexOf(x) - WARES.indexOf(y));
    for (const w of missing) {
      if (list.length >= room) break;
      const name = nameOf(w);
      if (said(list, name) || said(own.struck || [], name)) continue;
      if (!won(w)) { if (!ungathered.includes(w)) room -= 1; continue; }
      list.push(name);
      side.add(w);
    }
  };
  // a good that nobody here gathers leaves its place empty, whether its line left or it would have joined under the account's own name: nothing begins to be sold for it
  fill(kept, NUM.listLengthSold[plan.size] - left, sold, bought, (w) => goods[w].sold,
    (w) => goods[w].sold >= NUM.fillSold && !own.unmade?.(nameOf(w)) && !own.idle?.includes(w) && sellsOf(w) && !dear(w) && (w !== 'grain' || goods[w].over >= NUM.fillGrain), (w) => own.gathered?.(nameOf(w)) !== false);
  fill(brought, NUM.listLengthBought[plan.size], bought, sold, (w) => goods[w].bought, (w) => w !== 'grain' && goods[w].bought >= NUM.fillBought && lacksOf(w));
  return { exports: kept, imports: brought };
}
