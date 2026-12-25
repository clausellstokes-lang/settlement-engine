/**
 * domain/display/priceMoves.js: WHOSE PRICE A CHANGE MOVES, for the two parts "Costs more" and "Costs less" under "What changes" ("Bread, flour, healers").
 *
 * Told is what stands on Services with a price both before and after, and whose word moved. A good is named by its ware, any other entry by
 * its kind (`data/serviceKinds.js`), and an entry the table doesn't know (one a page derives, a maker's own) by its own name. Each name is
 * told once, by the biggest move any of its entries makes; the biggest move first, then the page's order.
 *
 * Pure: it reads two records and writes neither.
 * @enforced-by tests/domain/display/priceMoves.test.js
 */
import { sameJson } from '../../kernel/sameJson.js';
import { serviceKindOf } from '../../data/serviceKinds.js';
import { SUPPLY_GOODS } from '../../data/supplyGoods.js';
import { institutionDisplayNameShownIn } from './institutionDisplayNameShown.js';
import { compareNames, orderByName } from './nameOrder.js';
import { pricesShownOf } from './priceShown.js';
import { priceRankOf } from './priceWords.js';
import { serviceLabel } from './servicesDisplay.js';
import { servicesShownOf } from './townOffers.js';
import { wareNameOf } from './wareNames.js';

/** The most names one line tells. */
export const NAMES_TOLD = 8;

/** What an entry's kind is called in a line, by the kinds somebody pays for. @type {Readonly<Record<string, string>>} */
export const KIND_WORDS = Object.freeze({
  mediation: 'mediators', politics: 'political favours', public_works: 'waste disposal', permits: 'permits', trading: 'brokers',
  news: 'news', teaching: 'teachers', rooms: 'rooms', meals: 'meals', stabling: 'stabling', messages: 'messengers', games: 'games',
  day_labor: 'labourers', healing: 'healers', processing: 'milling and dyeing', law: 'notaries', exchange: 'money changing', loans: 'loans',
  keeping: 'safekeeping', credit_letters: 'letters of credit', insurance: 'insurance', printing: 'printing', smith_repairs: 'smiths\' repairs',
  goods: 'goods', wards: 'enchanting', made_to_order: 'goods made to order', spells: 'spellcasting', magic_items: 'magic items',
  killers: 'assassins', magic_travel: 'magical travel', seers: 'seers', fighters: 'mercenaries', training: 'weapons training',
  freight: 'freight', passage: 'passage', storage: 'storage', escorts: 'escorts', shipwork: 'shipyards', shows: 'shows',
  thieves: 'thieves', secrets: 'secrets', rackets: 'protection', monsters: 'monster hunters', secret_messages: 'secret messages',
  pawn: 'pawnbrokers', slave_trade: 'slavers', auctions: 'auctions', guides: 'guides', minds: 'dream magic', animals: 'animal handlers',
  smuggling: 'smugglers', guards: 'guards', mending: 'mending', birth: 'midwives', burial: 'burials', horses: 'animals for hire',
  safe_houses: 'safe houses', company: 'companionship', building: 'builders', pilgrimage: 'pilgrimage', childcare: 'child care',
  scribes: 'scribes', skilled_hire: 'specialists', baths: 'baths', forged_papers: 'forged papers', interpreters: 'interpreters',
});

/** @typedef {{ name: string, storedName?: string, institution?: string, derived?: boolean }} Entry */

/** @param {Entry} row the entry by its stored name @returns {string} */
const storedName = (row) => String(row.storedName ?? row.name);

/** The word a line tells an entry by. @param {Entry} row @param {boolean} own a maker's own entry @returns {string} */
function toldAs(row, own) {
  const known = own ? null : serviceKindOf(storedName(row), row.institution);
  const ware = known?.entry.ware;
  if (ware && Object.hasOwn(SUPPLY_GOODS, ware)) return wareNameOf(ware === 'arrows' ? 'bows' : ware) ?? SUPPLY_GOODS[ware].name.toLowerCase();
  if (known && Object.hasOwn(KIND_WORDS, known.kind)) return KIND_WORDS[known.kind];
  return own ? row.name : row.name.toLowerCase();
}

/**
 * The entries of Services in the page's order: the kinds of service A to Z, then the entries A to Z, each with its place on the ladder.
 * @param {any} town @returns {Array<{ key: string, rank: number, told: string }> | null} null where the settlement states no price
 */
function pricedEntriesOf(town) {
  const priceOf = pricesShownOf(town);
  if (!priceOf) return null;
  const services = /** @type {Record<string, unknown>} */ (servicesShownOf(town, { audience: 'owner' }) || {});
  const printed = (/** @type {any} */ row) => institutionDisplayNameShownIn(row.name, town);
  return orderByName(Object.keys(services), serviceLabel).flatMap((category) => {
    const rows = /** @type {any[]} */ (Array.isArray(services[category]) ? services[category] : []).filter((row) => row && typeof row === 'object' && typeof row.name === 'string');
    return rows.sort((a, b) => compareNames(printed(a), printed(b))).flatMap((row) => {
      const step = priceOf(row);
      const own = row.custom === true || row.source === 'custom';
      return step ? [{ key: [category, storedName(row), row.institution ?? ''].join('\u0000'), rank: priceRankOf(step), told: toldAs(row, own) }] : [];
    });
  });
}

/**
 * What costs more and what costs less after a change. Nothing where either record states no price.
 * @param {any} before @param {any} after @returns {{ more: string[], less: string[] }}
 */
export function priceMovesOf(before, after) {
  const was = pricedEntriesOf(before);
  const now = was && pricedEntriesOf(after);
  if (!was || !now) return { more: [], less: [] };
  const ranks = new Map(was.map(({ key, rank }) => [key, rank]));
  /** @type {Map<string, number>} a name -> its biggest move */
  const moves = new Map();
  for (const { key, rank, told } of now) {
    const move = rank - (ranks.get(key) ?? rank);
    if (Math.abs(move) > Math.abs(moves.get(told) ?? 0)) moves.set(told, move);
    else if (!moves.has(told)) moves.set(told, 0); // it keeps its place in the page's order
  }
  const told = (/** @type {1 | -1} */ way) => [...moves].filter(([, move]) => move * way > 0)
    .sort(([, a], [, b]) => (b - a) * way).slice(0, NAMES_TOLD).map(([name]) => name);
  return { more: told(1), less: told(-1) };
}

/**
 * Do two settlements' services differ in their prices alone? Asked of a settlement that states prices: elsewhere a changed part is told as it was.
 * @param {any} before @param {any} after @returns {boolean}
 */
export function onlyPricesMoved(before, after) {
  if (!pricesShownOf(after)) return false;
  /** @type {(v: any) => any} */ const unpriced = (v) => (Array.isArray(v) ? v.map(unpriced) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([key]) => key !== 'price' && key !== 'why').map(([key, x]) => [key, unpriced(x)])) : v);
  return sameJson(unpriced(before?.availableServices ?? null), unpriced(after?.availableServices ?? null));
}
