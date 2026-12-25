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
 * WHAT PASSES THROUGH HERE ON A CHAIN'S ACCOUNT (E7), or null: the wares, and the institutions that carry them. Only a chain
 * flagged `entrepot` that lives on nothing the settlement has (`chainCarrierOf`: `transit` or `none`), never one on its own
 * ground, used up or not. A good the maker took off the trade lists (`config.customTradeGoods.removed`) does not pass.
 * @param {unknown} chain one of `economicState.activeChains` @param {unknown} record the settlement record
 * @returns {{ wares: ReadonlyArray<string>, houses: ReadonlyArray<string> } | null}
 */
export function passingTradeOf(chain, record) {
  const c = /** @type {{ chainId?: unknown, entrepot?: unknown, resourceKey?: unknown, outputs?: unknown } | null} */ (chain && typeof chain === 'object' ? chain : null);
  if (!c || c.entrepot !== true || !['transit', 'none'].includes(chainCarrierOf(c, record).kind)) return null;
  const s = /** @type {{ config?: { nearbyResources?: unknown, tradeRouteAccess?: unknown, customTradeGoods?: { removed?: unknown } | null } | null, economicState?: { tradeAccess?: unknown } | null }} */ (record && typeof record === 'object' ? record : {});
  if (typeof c.resourceKey === 'string' && Array.isArray(s.config?.nearbyResources) && s.config.nearbyResources.map(String).includes(c.resourceKey)) return null;
  const id = String(c.chainId ?? '');
  const houses = passingHousesOf(id, liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (record)), s.config?.tradeRouteAccess ?? s.economicState?.tradeAccess);
  if (houses.length === 0) return null;
  const removed = new Set((Array.isArray(s.config?.customTradeGoods?.removed) ? s.config.customTradeGoods.removed : []).map((x) => String(x).replace(/\s*\(transit\)\s*$/i, '').trim().toLowerCase()));
  if ((Array.isArray(c.outputs) ? c.outputs : []).some((o) => removed.has(String(o).toLowerCase()))) return null;
  const wares = PASSING_TRADE[id].wares.filter((ware) => !removed.has(ware.toLowerCase()));
  return wares.length > 0 ? { wares, houses: houses.map((h) => String(h.name ?? '')) } : null;
}
