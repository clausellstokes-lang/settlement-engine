/**
 * domain/supply/crisisPrices.js: WHAT A CRISIS MAKES DEARER, WHAT CHEAPER, AND WHAT IT STOPS, as the Compendium prints it under each crisis.
 *
 * Told is what moves its price by one word at least in a middling settlement, by the engine's own cuts: a kind of service by those who
 * want it against the hands that are left (`crisisServices.js`), a good by the crisis's own lists (`goodsTable.js :: CRISIS_GOODS`: one
 * word up, or dearer than in quiet times). A kind nobody pays for has no price and is not told; the kind "goods" takes the price of its ware.
 * The goods first, whose own shortage adds to the word they rise by; then the services, the biggest move first; equals A to Z.
 *
 * A generator's input (`scripts/generate-compendium-data.mjs`), never read by a page: its tables stay off the first page.
 * Pure.
 * @enforced-by tests/domain/supply/crisisPrices.test.js
 */
import { crisisActOnKind } from '../../data/crisisServices.js';
import { CRISIS_GOODS, GOODS_NUMBERS } from '../../data/goodsTable.js';
import { SERVICE_KINDS } from '../../data/serviceKinds.js';
import { SUPPLY_GOODS } from '../../data/supplyGoods.js';
import { orderByName } from '../display/nameOrder.js';
import { KIND_WORDS } from '../display/priceMoves.js';
import { priceRankOf } from '../display/priceWords.js';
import { wareNameOf } from '../display/wareNames.js';
import { stepOfPrice } from './goodsAccount.js';

/** The most names one row tells. */
export const NAMES_TOLD = 8;

/** @typedef {{ more: string[], less: string[], stops: string[] }} CrisisPrices each a full run of names, in the words the pages use */

const goodName = (/** @type {string} */ ware) => String(Object.hasOwn(SUPPLY_GOODS, ware) ? SUPPLY_GOODS[ware].name.toLowerCase() : wareNameOf(ware) ?? ware);
const curled = (/** @type {string} */ words) => words.replace(/'/g, '\u2019');

/**
 * What one crisis does to prices, whole.
 * @param {string} crisis @param {'arrivals' | 'departures'} [direction] of a mass migration
 * @returns {CrisisPrices}
 */
export function crisisPrices(crisis, direction) {
  /** @type {Array<{ name: string, move: number, good: boolean }>} */
  const moved = [];
  /** @type {string[]} */
  const stops = [];
  const goods = direction === 'departures' ? {} : CRISIS_GOODS[crisis] ?? {};
  for (const ware of new Set([...(goods.wordUp ?? []), ...(goods.aboveQuiet ?? [])])) moved.push({ name: goodName(ware), move: 1, good: true });
  for (const kind of Object.keys(SERVICE_KINDS)) {
    const act = kind === 'goods' || !SERVICE_KINDS[kind].priced ? null : crisisActOnKind(crisis, kind, direction);
    if (!act || !Object.hasOwn(KIND_WORDS, kind)) continue;
    const name = curled(KIND_WORDS[kind]);
    if (act.stops) { stops.push(name); continue; }
    const price = Math.min(GOODS_NUMBERS.dearest, Math.max(GOODS_NUMBERS.cheapest, act.want / act.hands));
    const move = priceRankOf(stepOfPrice(price)) - priceRankOf('usual');
    if (move) moved.push({ name, move, good: false });
  }
  const told = (/** @type {1 | -1} */ way) => orderByName(moved.filter(({ move }) => move * way > 0), ({ name }) => name)
    .sort((a, b) => Number(b.good) - Number(a.good) || (b.move - a.move) * way).map(({ name }) => name);
  return { more: told(1), less: told(-1), stops: orderByName(stops, (name) => name) };
}

/** A run of names as a row prints it: eight at most, then "and others". @param {string[]} names @returns {string} */
export const runPrinted = (names) => {
  const run = names.length > NAMES_TOLD ? `${names.slice(0, NAMES_TOLD).join(', ')} and others` : names.join(', ');
  return run.charAt(0).toUpperCase() + run.slice(1);
};

/** The labelled rows of what a crisis does; a row with nothing is left out. @param {CrisisPrices} prices @returns {Array<[string, string]>} */
const rowsOf = ({ more, less, stops }) => /** @type {Array<[string, string[]]>} */ ([['Costs more', more], ['Costs less', less], ['Stops', stops]])
  .filter(([, names]) => names.length).map(([label, names]) => [label, runPrinted(names)]);

/** The facts under one crisis: a mass migration has a row for each of its two directions, its last two words held on one line. @param {string} crisis @returns {Array<[string, string]>} */
export function crisisPriceRows(crisis) {
  if (crisis !== 'mass_migration') return rowsOf(crisisPrices(crisis));
  return /** @type {Array<[string, 'arrivals' | 'departures']>} */ ([['When people arrive', 'arrivals'], ['When people leave', 'departures']])
    .map(([label, direction]) => /** @type {[string, string]} */ ([label, rowsOf(crisisPrices(crisis, direction)).map(([what, names]) => `${what}: ${names.charAt(0).toLowerCase()}${names.slice(1)}.`).join(' ').replace(/ (?=\S+$)/, '\u00a0')]))
    .filter(([, words]) => words);
}

/** A part of the usual yield in words. */
const PART_WORDS = Object.freeze(/** @type {Record<string, string>} */ ({
  0.25: 'a quarter', 0.5: 'half', 0.75: 'three quarters', 1.25: 'a quarter as much again', 1.5: 'half as much again', 2: 'twice as much',
}));
const partInWords = (/** @type {number} */ part) => {
  if (!PART_WORDS[part]) throw new Error(`crisisPrices.js: no words for a yield of ${part}`);
  return PART_WORDS[part];
};
/** What the resources of the land give, the two figures from the goods table. @param {{ rich: number, spent: number }} [yields] @returns {string} */
export const landYieldText = ({ rich, spent } = GOODS_NUMBERS.yields) =>
  `What the land around a settlement gives. An abundant resource gives ${partInWords(rich)} as an ordinary one; a depleted one gives at most ${partInWords(spent)} as much, and nothing of it is sold.`;
