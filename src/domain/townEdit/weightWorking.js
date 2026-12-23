/**
 * domain/townEdit/weightWorking.js: how far an institution is working (TOWN WEIGHT 1; the owner's word of 18:53 UTC
 * on 2026-12-18, "only ... when in operation ... If trade dependent and without self sufficiency in settlement", and
 * the owner's "Yes:" to plague and occupation; the chair's ruling of 21:05 UTC, point 1). Draws nothing.
 *
 * ONLY AN INSTITUTION THAT DEPENDS ON TRADE stops or is diminished: one that needs a traded good the town does not
 * supply itself (the simulator's own mark, `data/economicData.js :: TRADE_DEPENDENCY_NEEDS`, and its own reading of
 * supply: a resource of the need among the town's, or the land worked for grain or grazing,
 * `generators/economy/localSupplyEvidence.js`), or one that lives on people passing through (`LIVES_ON_PASSERS`, with
 * the setting `passersNeedRoad`). EVERY OTHER INSTITUTION WORKS IN FULL IN EVERY STATE. For those that depend on
 * trade: under siege `siegeFactor` (nothing); the road poor or closed (a route the simulator reads as disconnected,
 * `domain/tradeRouteSemantics.js`) `poorRoadFactor`; under plague `plagueFactor`; occupied `occupiedFactor` (each a
 * half); where two hold, the lower. A house of defence or order and a granary work in full in every state (the chair's
 * ruling of 21:36 UTC, A); a mill is self-supplied by the same read a market takes (A (3), the general read here). The crises are read by the simulator's own names among the town's crises:
 * `under_siege`, `plague_onset`, `occupied` (`data/stressTypes.js`). The black markets work in full in every state.
 */
import { TRADE_DEPENDENCY_NEEDS } from '../../data/economicData.js';
import { catalogIdForName, familyOfInstitution, isLawEnforcementInstitution } from '../../data/institutionalCatalog.js';
import { hasLocalAgriculturalSupply } from '../../generators/economy/localSupplyEvidence.js';
import { isTradeRouteDisconnected } from '../tradeRouteSemantics.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';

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
 * A house of defence or order (the chair's ruling of 21:36 UTC, A (1)): read from the catalogue's own class, its family
 * on the Defense shelf or a house of law enforcement (`isLawEnforcementInstitution`). Its stone and iron are upkeep,
 * not its work: it works in full in every state.
 * @param {string} name
 */
export function isDefenceOrOrder(name) {
  return familyOfInstitution({ name })?.shelf === 'Defense' || isLawEnforcementInstitution({ name });
}

/** The granary's family (A (2)): the store works in full in every state. */
const GRANARY_FAMILY = familyOfInstitution({ name: 'Town granary' })?.key ?? null;
/** @param {string} name */
export const isGranary = (name) => !!GRANARY_FAMILY && familyOfInstitution({ name })?.key === GRANARY_FAMILY;

/**
 * @typedef {Object} TownConditions
 * @property {boolean} siege
 * @property {boolean} plague
 * @property {boolean} occupied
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
  const resources = town?.resourceAnalysis?.availableResources || config.nearbyResources || []; /** @type {any[] | null} */ let live = null;
  return {
    siege: stressList.includes('under_siege'),
    plague: stressList.includes('plague_onset'),
    occupied: stressList.includes('occupied'),
    roadPoor: isTradeRouteDisconnected(config.tradeRouteAccess || 'road'),
    resources: Array.isArray(resources) ? resources : [],
    get institutions() { return (live ??= liveInstitutions(town)); }, // a ruined house does not count (CURES AFTER 20, R6); read when first asked for: most houses' work never asks
  };
}

/** What a plague and an occupation leave of a house that depends on trade (`townWeight.js :: WEIGHT_SETTINGS` reads them here). */
export const STATE_FACTORS = Object.freeze({ plague: 0.5, occupied: 0.5 });

/**
 * @typedef {Object} WorkingSettings
 * @property {number} poorRoadFactor
 * @property {number} [siegeFactor]
 * @property {number} [plagueFactor]
 * @property {number} [occupiedFactor]
 * @property {boolean} [passersNeedRoad]
 */

/**
 * @param {string} name
 * @param {TownConditions} at
 * @param {WorkingSettings} settings
 * @returns {{ working: number, reason: string }}
 */
export function workingOf(name, at, settings) {
  if (WORKS_IN_EVERY_STATE.includes(String(catalogIdForName(name) || ''))) return { working: 1, reason: 'black-market' };
  if (isDefenceOrOrder(name)) return { working: 1, reason: 'defence-or-order' };
  if (isGranary(name)) return { working: 1, reason: 'granary' };
  const need = /** @type {Record<string, { resources?: string[], label?: string }>} */ (TRADE_DEPENDENCY_NEEDS)[name];
  let depends = '';
  if (need) {
    const supplied = (need.resources || []).some((r) => at.resources.includes(r))
      || hasLocalAgriculturalSupply(need.label, /** @type {any} */ (at.institutions));
    if (supplied) return { working: 1, reason: 'good-supplied' };
    depends = 'needs-good';
  } else if (settings.passersNeedRoad && LIVES_ON_PASSERS.includes(name)) {
    depends = 'passers';
  }
  if (!depends) return { working: 1, reason: 'no-trade-dependence' };
  /** @type {Array<[number, string]>} */
  const held = [];
  if (at.siege) held.push([settings.siegeFactor ?? 0, 'siege']);
  if (at.roadPoor) held.push([settings.poorRoadFactor, 'road-poor']);
  if (at.plague) held.push([settings.plagueFactor ?? STATE_FACTORS.plague, 'plague']);
  if (at.occupied) held.push([settings.occupiedFactor ?? STATE_FACTORS.occupied, 'occupied']);
  if (!held.length) return { working: 1, reason: `${depends}-trade-open` };
  const [working, state] = held.reduce((low, h) => (h[0] < low[0] ? h : low));
  return { working, reason: `${depends}-${state}` };
}
