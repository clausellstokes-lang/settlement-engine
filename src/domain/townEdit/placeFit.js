/**
 * domain/townEdit/placeFit.js: WHAT A SETTLEMENT'S PLACE MAY BE, AND WHAT GOES TOGETHER (the owner's orders 98 and 99 of 2026-12-24).
 *
 * The closed lists of the pages "Change settlement" and "Change resources" and of the two kinds behind them (placeChange.js): the
 * lands, the routes and the threats Create offers, the limits of a typed population, the states of a resource. `placeFault`
 * and `resourceFault` read a change against them alone, so the engine service refuses a value outside them before any work.
 *
 * What goes together is the forge's own reading, in one place: a route the forge never gives a land by itself is not normally forged
 * there (`TERRAIN_ROUTE_POOLS`, the table a route left to chance is drawn from), but for the land a route names as its own (a
 * mountain pass, the mountains); a resource is read by `getCompatibleResources`, as on the Create form. Nothing is refused for it.
 * PURE: no store, no browser, no clock, no draw.
 */
import { TERRAINS, TERRAIN_ROUTE_POOLS } from '../../data/worldFactOptions.js';
import { MONSTER_THREAT_TIERS } from '../../data/monsterThreat.js';
import { METROPOLIS_ROLL_TUNING } from '../../data/constants.js';
import { RESOURCE_DATA } from '../../data/goods/identity.js';
import { SELECTABLE_ROUTE_VALUES } from '../tradeRouteSemantics.js';
import { getCompatibleResources } from '../resourceTerrainCompatibility.js';

export const CHANGE_PLACE = 'change-place';
export const CHANGE_RESOURCE = 'change-resource';

/** @typedef {Record<string, unknown>} Rec */

/** The lands, the routes and the threats a maker may choose, in the order their homes hold them (a page orders its own). */
export const PLACE_TERRAINS = TERRAINS;
export const PLACE_ROUTES = SELECTABLE_ROUTE_VALUES;
export const PLACE_THREATS = MONSTER_THREAT_TIERS;
/** A typed population: Create's field begins at ten, and the forge's own roll ends at a million. */
export const POPULATION_LEAST = 10;
export const POPULATION_MOST = METROPOLIS_ROLL_TUNING.tailMax;
/** Where the land changes: the resources as they are, or those the new land brings. */
export const LAND_RESOURCES = Object.freeze(['keep', 'land']);
/** The states a resource may be set to. */
export const RESOURCE_STATES = Object.freeze(['none', 'there', 'abundant', 'depleted']);

const PLACE_FIELDS = Object.freeze(['population', 'terrain', 'route', 'threat']);
/** @param {unknown} value @returns {boolean} */
export const isPopulation = (value) => Number.isInteger(value) && Number(value) >= POPULATION_LEAST && Number(value) <= POPULATION_MOST;

/** The code a change of the place is refused with for a value outside the lists or the limits, or null. @param {Rec} change @returns {string | null} */
export function placeFault(change) {
  if (change.population !== undefined && !isPopulation(change.population)) return 'bad_population';
  /** @type {ReadonlyArray<[string, ReadonlyArray<string>]>} */
  const lists = [['terrain', PLACE_TERRAINS], ['route', PLACE_ROUTES], ['threat', PLACE_THREATS], ['resources', LAND_RESOURCES]];
  if (lists.some(([field, list]) => change[field] !== undefined && !list.includes(/** @type {string} */ (change[field])))) return 'bad_place';
  return PLACE_FIELDS.some((field) => change[field] !== undefined) ? null : 'nothing_changed';
}

/** The same of a resource's change. @param {Rec} change @returns {string | null} */
export function resourceFault(change) {
  return typeof change.key === 'string' && Object.hasOwn(RESOURCE_DATA, change.key) && RESOURCE_STATES.includes(/** @type {string} */ (change.state)) ? null : 'bad_resource';
}

/** Either kind's, by its word; null for any other kind. @param {Rec} change @returns {string | null} */
export const placeChangeFault = (change) => (change.kind === CHANGE_PLACE ? placeFault(change) : change.kind === CHANGE_RESOURCE ? resourceFault(change) : null);

/** The land a route names as its own where nobody chose one (`terrainHelpers.js :: getTerrainType`), beside the table. */
const OWN_LAND = Object.freeze({ mountain_pass: 'mountain' });

/** Does the forge give this land this route? @param {string} terrain @param {string} route @returns {boolean} */
export const routeSuitsLand = (terrain, route) => (TERRAIN_ROUTE_POOLS[terrain] ?? []).includes(route) || OWN_LAND[/** @type {keyof typeof OWN_LAND} */ (route)] === terrain;

/** The resources the land and the route normally give, by key. @param {string} terrain @param {string} route @returns {Set<string>} */
export const resourcesOfLand = (terrain, route) => new Set(getCompatibleResources(route, terrain).filter((r) => r.offered).map((r) => r.key));

/** A record's own place, as the pages and the kinds read it. @param {Rec} settlement */
export function placeOf(settlement) {
  const config = /** @type {Rec} */ (settlement.config ?? {});
  return {
    population: Number(settlement.population ?? 0),
    tier: String(settlement.tier ?? config.tier ?? ''),
    terrain: String(config.terrainType ?? config.terrainOverride ?? ''),
    route: String(config.tradeRouteAccess ?? 'road'),
    threat: String(config.monsterThreat ?? 'frontier'),
  };
}

/** @param {unknown} v @returns {string[]} */
const keys = (v) => (Array.isArray(v) ? v.map(String) : []);

/**
 * THE STATE OF A RESOURCE, wherever the record holds it: the lists of the land for "none", "there" and "depleted"; the maker's own word
 * for "abundant" (`resourceEdits.abundant`), or the form's, on a settlement whose resources its maker chose at Create.
 * @param {Rec | null | undefined} config @param {string} key @returns {'none' | 'there' | 'abundant' | 'depleted'}
 */
export function resourceStateOf(config, key) {
  const c = config ?? {};
  if (!keys(c.nearbyResources).includes(key)) return 'none';
  if (keys(c.nearbyResourcesDepleted).includes(key)) return 'depleted';
  const edits = /** @type {Rec} */ (c.resourceEdits ?? {}).abundant;
  if (Array.isArray(edits)) return edits.includes(key) ? 'abundant' : 'there';
  return c.nearbyResourcesRandom === false && /** @type {Rec} */ (c.nearbyResourcesState ?? {})[key] === 'abundant' ? 'abundant' : 'there';
}
