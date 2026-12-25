/**
 * domain/facts/passingHere.js: WHAT PASSES THROUGH A SETTLEMENT (E7 of the economics-true order; the owner's word 194), read from the
 * record: the institutions that open a ware's passing trade, the wares, and the maker's own choice of goods, which wins over it.
 *
 * A leaf of its own and not a part of `chainCarrier.js`, which the first page loads: the table and the matching of institutions stay
 * behind the pages that need them. Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/data/passingTrade.test.js, tests/build/supplyTablesLazy.test.js
 */
import { chainCarrierOf } from './chainCarrier.js';
import { PASSING_TRADE, PASSING_ROUTES } from '../../data/passingTrade.js';
import { supplyGoodsOfName } from '../../data/supplyGoods.js';
import { institutionMatchesProcessor } from '../institutions/processorMatch.js';
import { institutionMatchesKeyword } from '../institutions/institutionCategory.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';

/** The roads magical goods come by where no hub route does: a circle, planar traders, airships (`computeActiveChains.js`'s own reading). */
const ARCANE_ROAD = Object.freeze(['teleportation', 'planar', 'airship']);

/**
 * THE INSTITUTIONS THAT OPEN A WARE'S PASSING TRADE HERE (E7): the live institutions that trade or carry the chain's ware
 * (`data/passingTrade.js`), where goods pass on the settlement's route. None where the chain carries no ware, where only its
 * makers stand, or where nothing passes. A road to another place's institution is none.
 * @param {string} chainId a chain's own id @param {ReadonlyArray<unknown>} institutions the live roster @param {unknown} route the trade route
 * @returns {Array<{ name?: unknown }>}
 */
export function passingHousesOf(chainId, institutions, route) {
  const row = Object.prototype.hasOwnProperty.call(PASSING_TRADE, chainId) ? PASSING_TRADE[chainId] : null;
  if (!row) return [];
  const roster = /** @type {Array<{ name?: unknown }>} */ (institutions.filter((i) => i && typeof i === 'object' && !/^access to/i.test(String(/** @type {{ name?: unknown }} */ (i).name ?? ''))));
  const houses = roster.filter((i) => row.trades.some((pattern) => institutionMatchesProcessor(i, pattern)));
  if (houses.length === 0) return [];
  const own = [...row.trades, ...row.makes];
  const passes = PASSING_ROUTES.includes(String(route ?? ''))
    || (row.arcane && roster.some((i) => ARCANE_ROAD.some((word) => institutionMatchesKeyword(i, word)) && !own.some((pattern) => institutionMatchesProcessor(i, pattern))));
  return passes ? houses : [];
}

/**
 * THE MAKER'S OWN CHOICE OF TRADE GOODS, which wins over every draw: what they put on the exports and what they took off, by the
 * goods' names in small letters. Two places hold it: the edits of a settlement (`config.customTradeGoods`) and the choices made
 * before the forging (`config._goodsToggles`, `<size>_good_<name>`), read as the forge reads them: the size's own choice, else a
 * good forced at any size, else one excluded at any.
 * @param {unknown} record the settlement record @returns {{ added: string[], removed: string[] }}
 */
export function makersGoodsOf(record) {
  const s = /** @type {{ tier?: unknown, config?: { customTradeGoods?: Record<string, unknown> | null, _goodsToggles?: Record<string, { allow?: unknown, force?: unknown } | null> | null } | null }} */ (record && typeof record === 'object' ? record : {});
  const own = s.config?.customTradeGoods ?? {}, toggles = s.config?._goodsToggles ?? {};
  const names = (/** @type {unknown} */ list) => (Array.isArray(list) ? list : []).map((x) => String(x).replace(/(?:\s*\([^)]*\))+$/, '').trim().toLowerCase());
  // a good put back under its plain name, where what was taken off was its passage, is put back
  const struck = (Array.isArray(own.removed) ? own.removed : []).map((x) => String(x).trim().toLowerCase());
  const back = (Array.isArray(own.exports) ? own.exports : []).map((x) => String(x).trim().toLowerCase()).filter((label) => !struck.includes(label) && struck.includes(`${label} (transit)`));
  const removed = names(own.removed).filter((good) => !back.includes(good)), added = [...names(own.exports), ...names(own.transit)].filter((good) => !removed.includes(good));
  const edited = new Set([...added, ...removed]); // an edit of the settlement comes after the choices it was forged with
  for (const name of new Set(Object.keys(toggles).map((key) => /_good_(.+)$/.exec(key)?.[1] ?? '').filter(Boolean))) {
    if (edited.has(name.toLowerCase())) continue;
    const here = toggles[`${s.tier}_good_${name}`], all = Object.entries(toggles).filter(([key]) => key.endsWith(`_good_${name}`)).map(([, choice]) => choice);
    const forced = here?.force === true || (here?.allow !== false && all.some((choice) => choice?.force === true));
    if (forced) added.push(name.toLowerCase());
    else if (all.some((choice) => choice?.allow === false)) removed.push(name.toLowerCase());
  }
  return { added, removed };
}
/** Whether a name the maker chose is this ware: the same name, a longer one that holds it (as the forge strikes an export), or the same good of the catalogue by another name. @param {string} good @param {string} ware */
const isTheGood = (good, ware) => ware.toLowerCase().includes(good) || (supplyGoodsOfName(good) !== null && String(supplyGoodsOfName(good)) === String(supplyGoodsOfName(ware)));

/**
 * WHAT PASSES THROUGH HERE ON A CHAIN'S ACCOUNT (E7), or null: the wares, and the institutions that carry them. Only a chain
 * flagged `entrepot` that lives on nothing the settlement has (`chainCarrierOf`: `transit` or `none`), never one on its own
 * ground, used up or not. A good the maker took off the trade lists (`makersGoodsOf`) does not pass.
 * @param {unknown} chain one of `economicState.activeChains` @param {unknown} record the settlement record
 * @returns {{ wares: ReadonlyArray<string>, houses: ReadonlyArray<string> } | null}
 */
export function passingTradeOf(chain, record) {
  const c = /** @type {{ chainId?: unknown, entrepot?: unknown, resourceKey?: unknown, } | null} */ (chain && typeof chain === 'object' ? chain : null);
  if (!c || c.entrepot !== true || !['transit', 'none'].includes(chainCarrierOf(c, record).kind)) return null;
  const s = /** @type {{ config?: { nearbyResources?: unknown, tradeRouteAccess?: unknown } | null, economicState?: { tradeAccess?: unknown } | null }} */ (record && typeof record === 'object' ? record : {});
  if (typeof c.resourceKey === 'string' && Array.isArray(s.config?.nearbyResources) && s.config.nearbyResources.map(String).includes(c.resourceKey)) return null;
  const id = String(c.chainId ?? '');
  const houses = passingHousesOf(id, liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (record)), s.config?.tradeRouteAccess ?? s.economicState?.tradeAccess);
  if (houses.length === 0) return null;
  const { removed } = makersGoodsOf(record);
  const struck = (/** @type {unknown} */ name) => removed.some((good) => isTheGood(good, String(name)));
  const wares = PASSING_TRADE[id].wares.filter((ware) => !struck(ware));
  return wares.length > 0 ? { wares, houses: houses.map((h) => String(h.name ?? '')) } : null;
}
