/**
 * domain/supply/institutionSupply.js: WHAT AN INSTITUTION NEEDS, WHAT IT MAKES, AND WHO USES WHAT IT MAKES, by the names the pages print.
 *
 * Read from the recipes (data/supplyRecipes.js) for the facts under an institution, on the Compendium's page and on the page that
 * changes a settlement's institutions (domain/compendium/institutionFacts.js).
 *
 *   needs      its recipe's `needs`, and for one that works a deposit the grounds it can work. Not its `wants` and not its `uses`:
 *              nothing is short for lack of those.
 *   makes      the goods it makes that can be carried: its `makes` and `toOrder`, and what the grounds it works give
 *   flowsInto  the institutions that need, want or use one of those goods, the sizes of one kind once
 *
 * Each part is a list of alternatives: what stands in one list can stand in for each other there.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/supply/institutionSupply.test.js
 */
import { SUPPLY_GROUNDS, SUPPLY_RECIPES } from '../../data/supplyRecipes.js';
import { CARRIED_KINDS, SUPPLY_GOODS } from '../../data/supplyGoods.js';
import { catalogIdForName, familyNamesByTier, INSTITUTION_FAMILIES } from '../../data/institutionalCatalog.js';
import { goodNamePrinted } from '../display/goodNamesPrinted.js';
import { institutionHouseLabel } from '../display/institutionDisplayName.js';
import { orderByName } from '../display/nameOrder.js';
import { resourceDisplayName } from '../display/resourceDisplayName.js';

/** @typedef {import('../../data/supplyRecipes.js').SupplyRecipe} SupplyRecipe */
/** @typedef {{ name: string, printed: string }} Taker a stored name and the name the pages print for it */
/** @typedef {{ needs: string[][], makes: string[][], flowsInto: Taker[] }} InstitutionSupply */

/** @type {Readonly<Record<string, Readonly<SupplyRecipe>>>} */
const RECIPES = SUPPLY_RECIPES;
/** @type {Readonly<Record<string, { gives: readonly string[] }>>} */
const GROUNDS = SUPPLY_GROUNDS;

/** @param {string} key a good of supplyGoods.js @returns {string} */
const goodPrinted = (key) => String(goodNamePrinted(SUPPLY_GOODS[key].name));
/** @param {string} key */
const isCarried = (key) => CARRIED_KINDS.includes(SUPPLY_GOODS[key]?.kind);

/** The goods a ground gives that can be carried, by their printed names, A to Z. @param {string} ground @returns {string[]} */
export const goodsOfGround = (ground) => orderByName((GROUNDS[ground]?.gives ?? []).filter(isCarried).map(goodPrinted), (w) => w);

/**
 * The carried goods a recipe makes, and those of which it makes one or another, by the ground it works. One that works a deposit makes
 * what its ground gives; one that works the living land, what its home ground gives, the first it names (supplyRecipes.js, the K-rulings).
 * @param {Readonly<SupplyRecipe>} recipe
 */
function goodsMade(recipe) {
  const grounds = recipe.wins ?? [];
  const worked = (recipe.deposit ? grounds : grounds.slice(0, 1)).map((g) => (GROUNDS[g]?.gives ?? []).filter(isCarried));
  const everywhere = worked.length ? worked[0].filter((good) => worked.every((gives) => gives.includes(good))) : [];
  const always = [...new Set([...recipe.makes, ...(recipe.toOrder ?? []), ...everywhere])].filter(isCarried);
  const some = [...new Set(worked.flat())].filter((good) => !always.includes(good));
  return { always, some };
}

/** The goods a recipe needs, wants or uses. @param {Readonly<SupplyRecipe>} recipe */
const goodsTaken = (recipe) => new Set([...recipe.needs, ...(recipe.wants ?? []), ...(recipe.uses ?? [])].flat());

/**
 * Who takes any of some goods, by printed name, A to Z. The sizes of one kind are told once, by the smallest that takes one ("Mill",
 * not "Mill" and "Mills").
 * @param {ReadonlyArray<string>} goods @returns {Taker[]}
 */
function takersOf(goods) {
  /** @type {Map<string, Taker>} */
  const byPrinted = new Map();
  for (const family of INSTITUTION_FAMILIES) {
    const taker = familyNamesByTier(family).find(({ name }) => {
      const recipe = RECIPES[catalogIdForName(name) ?? ''];
      const taken = recipe && goodsTaken(recipe);
      return !!taken && goods.some((good) => taken.has(good));
    });
    if (!taker) continue;
    const printed = String(institutionHouseLabel({ name: taker.name }));
    if (!byPrinted.has(printed)) byPrinted.set(printed, { name: taker.name, printed });
  }
  return orderByName([...byPrinted.values()], (t) => t.printed);
}

/** @type {Map<string, InstitutionSupply>} */
const READ = new Map();
/**
 * What an institution needs and makes, and who uses it.
 * @param {string} name a stored name @returns {InstitutionSupply | null} null where the catalogue holds no recipe for it
 */
export function institutionSupply(name) {
  const id = catalogIdForName(name);
  const recipe = id ? RECIPES[id] : null;
  if (!id || !recipe) return null;
  const read = READ.get(id);
  if (read) return read;
  const { always, some } = goodsMade(recipe);
  const supply = {
    needs: [
      ...(recipe.deposit ? [(recipe.wins ?? []).map((ground) => resourceDisplayName(ground))] : []),
      ...recipe.needs.map((any) => any.map(goodPrinted)),
    ],
    makes: [
      ...orderByName(always.map(goodPrinted), (w) => w).map((w) => [w]),
      ...(some.length ? [orderByName(some.map(goodPrinted), (w) => w)] : []),
    ],
    flowsInto: takersOf([...always, ...some]),
  };
  READ.set(id, supply);
  return supply;
}

/** Such a list as a page prints it: "Bar iron or iron ore, charcoal or coal". @param {ReadonlyArray<ReadonlyArray<string>>} parts @returns {string} */
export function alternativesPrinted(parts) {
  const run = parts.map((any) => any.map((w) => w.charAt(0).toLowerCase() + w.slice(1)).join(' or ')).join(', ');
  return run.charAt(0).toUpperCase() + run.slice(1);
}
