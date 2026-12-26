/**
 * domain/facts/passingHere.js: WHAT PASSES THROUGH A SETTLEMENT (E7 of the economics-true order; the owner's word 194), read from the
 * record: the institutions that open a ware's passing trade, the wares, and the maker's own choice of goods, which wins over it.
 *
 * A leaf of its own and not a part of `chainCarrier.js`, which the first page loads: the table and the matching of institutions stay
 * behind the pages that need them. Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/data/passingTrade.test.js, tests/build/supplyTablesLazy.test.js
 */
import { groundsStandingOf } from './groundsStanding.js';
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
 * WHAT DECIDES WHICH OPEN TRADES RUN HERE: the settlement's own `_seed`, on which each was drawn once and for good. A record without one (a
 * copy from the Gallery or from a file) draws nothing: the chains it holds as passing pass, and no other. An edit and both turns of
 * the world hand this to `computeActiveChains`.
 * @param {unknown} record the settlement record @returns {string | ReadonlySet<string>}
 */
export function passingRootOf(record) {
  const s = /** @type {{ _seed?: unknown, economicState?: { activeChains?: unknown } | null }} */ (record && typeof record === 'object' ? record : {});
  if (s._seed != null && s._seed !== '') return String(s._seed);
  const chains = /** @type {Array<{ chainId?: unknown, entrepot?: unknown } | null>} */ (Array.isArray(s.economicState?.activeChains) ? s.economicState.activeChains : []);
  return new Set(chains.filter((c) => c?.entrepot === true).map((c) => String(c?.chainId)));
}

/** @param {unknown} v @returns {string[]} */
const labelsOf = (v) => (Array.isArray(v) ? v : []).map((x) => String(x).trim()).filter(Boolean);
const TRANSIT_MARK = /\(transit\)/i;
/**
 * THE LINES THE MAKER TOOK OFF ONE SIDE OF THE TRADE (`config.customTradeGoods`): `removed` holds each label, and `removedExports` and
 * `removedImports` say which list it left. A label that neither names left both; a ware taken off with its transit mark was only passing
 * through, so what the settlement buys of it stays.
 * @param {unknown} goods the settings' `customTradeGoods` @param {'exports' | 'imports'} side @returns {string[]}
 */
export function struckFrom(goods, side) {
  const own = /** @type {Record<string, unknown>} */ (goods && typeof goods === 'object' ? goods : {});
  const has = (/** @type {unknown} */ list, /** @type {string} */ label) => labelsOf(list).some((l) => l.toLowerCase() === label.toLowerCase());
  return labelsOf(own.removed).filter((label) => {
    if (side === 'imports' && TRANSIT_MARK.test(label)) return false;
    const [sold, bought] = [has(own.removedExports, label), has(own.removedImports, label)];
    return sold === bought || (side === 'exports' ? sold : bought);
  });
}

/** A good's name without the marks a trade list writes after it, in small letters. @param {unknown} label */
const bare = (label) => String(label).replace(/(?:\s*\((?:transit|naval route only|taxed by occupation)\))+\s*$/i, '').trim().toLowerCase();
/** @typedef {{ chainId?: unknown, entrepot?: unknown, substituteActive?: unknown, resourceKey?: unknown, resourceCondition?: unknown, outputs?: unknown } | null | undefined} HeldChain */
/** Whether a chain of the record is a ware on its way through: a trade that runs, on no ground of the settlement's own. @param {HeldChain} c */
export const passesOnly = (c) => c?.entrepot === true && Object.prototype.hasOwnProperty.call(PASSING_TRADE, String(c.chainId)) && !c.substituteActive && (!c.resourceKey || c.resourceCondition === 'absent');
/**
 * THE EXPORTS THAT ARE THE SETTLEMENT'S OWN: the list without the wares that only pass through on a chain's account. What the maker put there to pass
 * stays. Asked by the writer of the passing wares, and by the weighing of the income, which counts what the place sells and buys.
 * @template T @param {ReadonlyArray<T>} exports @param {{ activeChains?: unknown } | null | undefined} economicState its chains
 * @param {{ customTradeGoods?: { transit?: unknown } | null } | null | undefined} config the settlement's @returns {T[]}
 */
export function withoutPassingWares(exports, economicState, config) {
  const chains = /** @type {HeldChain[]} */ (Array.isArray(economicState?.activeChains) ? economicState.activeChains : []).filter(passesOnly);
  if (chains.length === 0) return [...exports];
  const lines = new Set(chains.flatMap((c) => [...PASSING_TRADE[String(c?.chainId)].wares, ...labelsOf(c?.outputs)]).map(bare));
  const added = new Set(labelsOf(config?.customTradeGoods?.transit).map(bare));
  return exports.filter((x) => !TRANSIT_MARK.test(String(x)) || !lines.has(bare(x)) || added.has(bare(x)));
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
  const off = struckFrom(own, 'exports'), struck = off.map((x) => x.toLowerCase());
  const back = (Array.isArray(own.exports) ? own.exports : []).map((x) => String(x).trim().toLowerCase()).filter((label) => !struck.includes(label) && struck.includes(`${label} (transit)`));
  const removed = names(off).filter((good) => !back.includes(good)), added = [...names(own.exports), ...names(own.transit)].filter((good) => !removed.includes(good));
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
  if (typeof c.resourceKey === 'string' && groundsStandingOf(s.config).map(String).includes(c.resourceKey)) return null;
  const id = String(c.chainId ?? '');
  const houses = passingHousesOf(id, liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (record)), s.config?.tradeRouteAccess ?? s.economicState?.tradeAccess);
  if (houses.length === 0) return null;
  const { removed } = makersGoodsOf(record);
  const struck = (/** @type {unknown} */ name) => removed.some((good) => isTheGood(good, String(name)));
  const wares = PASSING_TRADE[id].wares.filter((ware) => !struck(ware));
  return wares.length > 0 ? { wares, houses: houses.map((h) => String(h.name ?? '')) } : null;
}
