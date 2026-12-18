/**
 * domain/townEdit/weightWorking.js: how far an institution is working (TOWN WEIGHT 1, W1; the chair's Z-9 point 8,
 * "in operation", by the owner's word of 18:53 UTC on 2026-12-18). Draws nothing.
 *
 * Under siege: not at all. One that needs a traded good the town does not supply itself, on a road that is poor or
 * closed: by the setting `poorRoadFactor` (one half). Every other: in full. "Needs a traded good" is the simulator's
 * own mark (`data/economicData.js :: TRADE_DEPENDENCY_NEEDS`); "supplies itself" is the simulator's own reading (a
 * resource of the need among the town's, or the land worked for grain or grazing,
 * `generators/economy/localSupplyEvidence.js`); "poor or closed" is a route the simulator reads as disconnected
 * (`domain/tradeRouteSemantics.js :: isTradeRouteDisconnected`). With the setting `passersNeedRoad`, an institution of
 * `LIVES_ON_PASSERS` (proposed in W0, the chair's to rule) works by the same factor on such a road.
 */
import { TRADE_DEPENDENCY_NEEDS } from '../../data/economicData.js';
import { catalogIdForName } from '../../data/institutionalCatalog.js';
import { hasLocalAgriculturalSupply } from '../../generators/economy/localSupplyEvidence.js';
import { isTradeRouteDisconnected } from '../tradeRouteSemantics.js';

/** Institutions that live on people passing through and carry no mark of a traded good (W0's proposal). */
export const LIVES_ON_PASSERS = Object.freeze([
  'Wayside inn', "Travelers' inn", 'Inn (multiple)', 'Coaching inn', 'Caravanserai', 'Waystation',
  "Caravaneer's post", 'Pack animal trader', 'Stable yard', 'Stable master', 'Stable district',
  "Carriers' hiring hall", "Carriers' guild", 'Post relay station', 'Barge and river transport company',
  'River ferry', 'Toll bridge', 'Annual fair', 'Major annual fairs', 'Auction house',
  'Gambling den', 'Gambling halls', 'Gambling district', 'Brothel', 'Brothel (red light district)',
  'Traveling performers', 'Fighting pits', 'Colosseum/arena',
]);

/**
 * The black markets, by catalogue id: they work in full in every state, never stopped by a siege nor halved by a
 * closed road (the chair's ruling of 19:39 UTC on 2026-12-18; the simulator itself gives a black market more under
 * siege). A first setting, for the owner's striking.
 */
export const WORKS_IN_EVERY_STATE = Object.freeze(['black_market', 'black_market_bazaar']);

/**
 * @typedef {Object} TownConditions
 * @property {boolean} siege
 * @property {boolean} roadPoor   the route is poor or closed
 * @property {ReadonlyArray<string>} resources
 * @property {ReadonlyArray<{ name?: string }>} institutions
 */

/**
 * @param {any} town  a town record (read only)
 * @returns {TownConditions}
 */
export function conditionsOf(town) {
  const config = town?.config || {};
  const stressList = [
    ...(Array.isArray(config.stressTypes) ? config.stressTypes : []),
    ...(Array.isArray(town?.stress) ? town.stress : town?.stress ? [town.stress] : []).map((/** @type {any} */ s) => s?.type),
  ];
  const resources = town?.resourceAnalysis?.availableResources || config.nearbyResources || [];
  return {
    siege: stressList.includes('under_siege'),
    roadPoor: isTradeRouteDisconnected(config.tradeRouteAccess || 'road'),
    resources: Array.isArray(resources) ? resources : [],
    institutions: Array.isArray(town?.institutions) ? town.institutions : [],
  };
}

/**
 * @param {string} name
 * @param {TownConditions} at
 * @param {{ poorRoadFactor: number, passersNeedRoad?: boolean }} settings
 * @returns {{ working: number, reason: string }}
 */
export function workingOf(name, at, settings) {
  if (WORKS_IN_EVERY_STATE.includes(String(catalogIdForName(name) || ''))) return { working: 1, reason: 'black-market' };
  if (at.siege) return { working: 0, reason: 'siege' };
  const need = /** @type {Record<string, { resources?: string[], label?: string }>} */ (TRADE_DEPENDENCY_NEEDS)[name];
  if (need) {
    const supplied = (need.resources || []).some((r) => at.resources.includes(r))
      || hasLocalAgriculturalSupply(need.label, /** @type {any} */ (at.institutions));
    if (supplied) return { working: 1, reason: 'good-supplied' };
    if (at.roadPoor) return { working: settings.poorRoadFactor, reason: 'needs-good-road-poor' };
    return { working: 1, reason: 'needs-good-road-open' };
  }
  if (settings.passersNeedRoad && LIVES_ON_PASSERS.includes(name) && at.roadPoor) {
    return { working: settings.poorRoadFactor, reason: 'passers-road-poor' };
  }
  return { working: 1, reason: 'needs-no-good' };
}
