/**
 * domain/facts/chainCarrier.js — WHAT CARRIES A CHAIN (W2-A-LEAVES, 2026-11-12; the class table §5.1's homeless
 * condition "a chain's carrier", pattern 11: a flow card's source named the catalogue's resource in a town that
 * lacks it, 411 of 720).
 *
 * The chain record already says it, in flags nothing printed reads: `resourceKey` against the town's own
 * `config.nearbyResources`, `resourceActive`, `substituteActive`, `entrepot`. This leaf is the one reading:
 *   own         the town's own resource carries it (its label is the chain's `resource`);
 *   substitute  a substitute carries it;
 *   transit     it runs on passing trade (an entrepôt);
 *   bought      the input is bought in;
 *   none        the chain works no resource (a service, a house of worship).
 * The flow card and the three PDF chain writers read it (W2-C-LEAVES's cure of pattern 11 prints it); never the
 * catalogue's resource where the town lacks it.
 *
 * Layer 2 (the economy over the base). Pure: no randomness, no clock, no write.
 */

/** @typedef {'own'|'substitute'|'transit'|'bought'|'none'} CarrierKind */

/**
 * @param {unknown} chain one of `economicState.activeChains`
 * @param {unknown} record the settlement record (its `config.nearbyResources`)
 * @returns {{ kind: CarrierKind, resource: string|null }}
 */
export function chainCarrierOf(chain, record) {
  const c = chain && typeof chain === 'object' ? /** @type {{ resource?: unknown, resourceKey?: unknown, resourceActive?: unknown, substituteActive?: unknown, entrepot?: unknown }} */ (chain) : {};
  const config = record && typeof record === 'object' ? /** @type {{ config?: { nearbyResources?: unknown } }} */ (record).config : null;
  const near = new Set((Array.isArray(config?.nearbyResources) ? config.nearbyResources : []).map(String));
  const key = typeof c.resourceKey === 'string' && c.resourceKey ? c.resourceKey : null;
  if (!key) return { kind: 'none', resource: null };
  if (near.has(key) && c.resourceActive !== false) return { kind: 'own', resource: typeof c.resource === 'string' ? c.resource : null };
  if (c.substituteActive === true) return { kind: 'substitute', resource: null };
  if (c.entrepot === true) return { kind: 'transit', resource: null };
  return { kind: 'bought', resource: null };
}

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
