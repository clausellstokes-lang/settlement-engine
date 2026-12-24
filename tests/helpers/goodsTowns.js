/**
 * tests/helpers/goodsTowns.js: places for the account of goods and services (`src/domain/supply/goodsAccount.js`).
 *
 *   smallWorld({ people, can, land, open, usual })  a plan of round numbers: 100 wanted, half made
 *   drawnTowns(count)                               places drawn from the catalogue: every size, every road, any resources
 *   quietGoods(crises), wareAt(price)               an account by hand where every ware is at its usual price, and one ware that isn't
 */
import { TIER_ORDER } from '../../src/data/constants.js';
import { catalogIdForName, institutionalCatalog, INSTITUTION_TIERS } from '../../src/data/institutionalCatalog.js';
import { SUPPLY_GROUNDS } from '../../src/data/supplyRecipes.js';
import { GOODS_NUMBERS } from '../../src/data/goodsTable.js';
import { WARES } from '../../src/domain/supply/goodsTownInputs.js';
import { createPRNG } from '../../src/kernel/prng.js';

/** @param {Record<string, any>} given @returns {any} a plan (`goodsTownInputs.js :: GoodsPlan`) with all else at nothing */
export function smallWorld({ people = {}, can = {}, land = {}, asks = [], open = 0, carriage = GOODS_NUMBERS.roads.open.carriage } = {}) {
  const none = Object.fromEntries(WARES.map((w) => [w, 0]));
  return {
    size: 0, crises: [], direction: null, open, carriage, people: { ...none, ...people }, home: none, homeWhole: none, usual: none, asks, makes: can, toOrder: {}, makers: {}, land, thin: {},
    grain: { local: 1, brought: 0, over: 0 }, surplus: true, mostWork: () => Infinity, grainFor: () => 1, arrives: () => 1, smuggled: 0, store: 0, kinds: {},
  };
}

/** @type {Array<Array<{ id: string, name: string, usual: boolean }>>} by size */
const HOUSES = TIER_ORDER.map((tier) => {
  const rows = Object.values(institutionalCatalog[tier] || {}).flatMap((family) => Object.entries(family));
  return rows.map(([name, row]) => ({ id: catalogIdForName(name), name, usual: row?.required === true }));
});
export const CATALOGUE_NAMES = new Map(INSTITUTION_TIERS.flatMap((tier) => Object.values(institutionalCatalog[tier]).flatMap((rows) => Object.keys(rows).map((name) => /** @type {[string, string]} */ ([catalogIdForName(name), name])))));
const GROUNDS = Object.keys(SUPPLY_GROUNDS);
const ROADS = Object.keys(GOODS_NUMBERS.roads).filter((road) => !road.startsWith('siege_'));

/** @param {number} count @param {{ crises?: string[], road?: string }} [set] @returns {any[]} places (`goodsTownInputs.js :: GoodsTown`) */
export function drawnTowns(count, { crises = [], road } = {}) {
  return Array.from({ length: count }, (_, n) => {
    const rng = createPRNG(`goods-town-${n}`);
    const size = n % TIER_ORDER.length;
    const part = 0.15 + 0.5 * rng.random();
    const houses = HOUSES[size].filter(({ usual }) => usual || rng.random() < part).map(({ id, name }) => ({ id, name })).sort((x, y) => (x.id < y.id ? -1 : 1));
    const grounds = Object.fromEntries(GROUNDS.filter(() => rng.random() < 0.2).map((g) => [g, ['sound', 'sound', 'rich', 'spent'][Math.floor(rng.random() * 4)]]));
    const grown = 0.4 + rng.random();
    const food = { need: 100, grown: 100 * grown, carried: grown < 1 ? 100 * (1 - grown) * rng.random() : 0, magic: 0, surplus: grown > 1 };
    const own = road ?? (rng.random() < 0.7 ? 'open' : ROADS[Math.floor(rng.random() * ROADS.length)]);
    return { size, houses, grounds, road: own, siegeRoad: ['none', 'none', 'siege_sea', 'siege_magic'][n % 4], food, quietFood: food, crises, direction: null };
  });
}

/** A ware by hand. @param {number} price @param {number} [there] the part of it that is here @param {string} [why] what pushes its price @returns {any} */
export const wareAt = (price, there = 1, why = price > 1 ? 'short' : 'much') => ({
  price, there, root: '', pushes: { up: price > 1 ? { why, by: price } : null, down: price < 1 ? { why, by: 1 / price } : null },
});
/** An account where every ware is at its usual price and enough of it is there. @param {string[]} crises @param {any} [more] @returns {any} */
export const quietGoods = (crises, more = {}) => ({
  goods: Object.fromEntries(WARES.map((w) => [w, { ...wareAt(1), root: w }])), plan: { open: 1, crises, direction: null, kinds: {}, size: 3 }, ...more,
});
