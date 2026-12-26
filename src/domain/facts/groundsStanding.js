/**
 * domain/facts/groundsStanding.js: THE ONE READER OF THE GROUNDS THAT TODAY'S ROAD AND LAND ALLOW (round 2 of 2026-12-25, road.md class 5).
 *
 * A ground that is the road, the water or the land itself (a crossroads, a harbour, a mill site on the river) counts only while the
 * route and the terrain it stands on are there. The record keeps it, so that it comes back with the road; whoever asks which grounds
 * there are asks here. The law of each is the forge's own (`resourceTerrainCompatibility.js :: getCompatibleResources`, `offered`),
 * written out so that this leaf imports nothing; the test holds the two equal over every route and every terrain. THE TWO GROUNDS OF THE FISH
 * stand by the land alone (the chair's ruling of 2026-12-25): the forge deals none where no road reaches, but no road that is cut takes the water away.
 * One that is USED UP stands wherever its water still is, a river of any land or the sea at a port: whoever fishes there fishes a spent water, on every page.
 *
 * HOW IT IS ASKED: `groundsStandingOf(settlement.config)` gives the keys, in the record's order; `groundStands(config, key)` answers for
 * one; `settingsStanding(config)` gives the settings with every list of grounds read so (the same object where nothing falls away).
 * `customContentSemanticAuthority.js :: nativeSemanticResourceKeys(config)` asks it, and so does every reader above that.
 * A writer that hands the record's own list back to the record reads `config.nearbyResources` itself.
 *
 * Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/facts/groundsStanding.test.js
 */

/** What each place-bound ground stands on: the terrain, and the routes it stands beside (or those it never does). A port on a river is a river's. */
const STANDS_ON = Object.freeze({
  crossroads_position: Object.freeze({ routes: Object.freeze(['crossroads']) }),
  deep_harbour: Object.freeze({ terrain: 'coastal', routes: Object.freeze(['port']) }),
  fishing_grounds: Object.freeze({ terrain: 'coastal' }),
  river_mills: Object.freeze({ terrain: 'riverside', routes: Object.freeze(['river']) }),
  river_fish: Object.freeze({ terrain: 'riverside' }),
  defended_pass: Object.freeze({ terrain: 'mountain', never: Object.freeze(['port', 'river', 'crossroads']) }),
  oasis_water: Object.freeze({ terrain: 'desert' }),
});

/** The grounds this leaf answers for; every other stands wherever the record holds it. */
export const PLACE_BOUND_GROUNDS = Object.freeze(Object.keys(STANDS_ON));

/** The settings that hold a list of grounds. */
const GROUND_LISTS = Object.freeze(['nearbyResources', 'nearbyResourcesNative', 'nearbyResourcesDepleted', 'nearbyResourcesNativeDepleted']);

/** @typedef {Record<string, unknown>} Settings */
/** @param {unknown} v @returns {string} */
const word = (v) => (typeof v === 'string' ? v.toLowerCase() : '');

/** The settlement's terrain by its settings, '' where they do not say it. @param {Settings | null | undefined} config @returns {string} */
export const landOf = (config) => word(config?.terrainType ?? config?.terrainOverride);

/** Is a ground of the fish, held as used up, still in its water: the river's fish in a river, the sea's at the sea (`tradeRouteSemantics.js :: waterAccessKind`, held equal by the test)?
 * @param {Settings | null | undefined} config @param {string} key @param {string} terrain @param {string} access the trade route @returns {boolean} */
const spentInItsWater = (config, key, terrain, access) => ['nearbyResourcesDepleted', 'nearbyResourcesNativeDepleted'].some((name) => { const list = config?.[name]; return Array.isArray(list) && list.includes(key); })
  && (key === 'river_fish' ? access === 'river' && terrain !== 'coastal' : key === 'fishing_grounds' && access === 'port' && terrain !== 'riverside');

/**
 * Does this ground stand with the place as it is now? A terrain or a route the record does not say refuses nothing.
 * @param {Settings | null | undefined} config a settlement's settings @param {unknown} key @returns {boolean}
 */
export function groundStands(config, key) {
  const law = Object.hasOwn(STANDS_ON, String(key)) ? /** @type {Record<string, { terrain?: string, routes?: ReadonlyArray<string>, never?: ReadonlyArray<string> }>} */ (STANDS_ON)[String(key)] : null;
  if (!law) return true;
  const terrain = landOf(config);
  const access = word(config?.tradeRouteAccess);
  const route = access === 'port' && terrain === 'riverside' ? 'river' : access;
  if (law.terrain && terrain && terrain !== 'auto' && terrain !== law.terrain) return spentInItsWater(config, String(key), terrain, access);
  if (!route || route.startsWith('random')) return true;
  return law.routes ? law.routes.includes(route) : !(law.never ?? []).includes(route);
}

/** The grounds that stand, in the record's order. @param {Settings | null | undefined} config @returns {string[]} the keys as the record holds them */
export const groundsStandingOf = (config) => (Array.isArray(config?.nearbyResources) ? /** @type {string[]} */ (config.nearbyResources).filter((key) => groundStands(config, key)) : []);

/** The settings with every list of grounds read so. @template T @param {T} config @returns {T} the same object where nothing falls away */
export function settingsStanding(config) {
  const settings = /** @type {Settings | null | undefined} */ (config);
  const less = GROUND_LISTS.filter((name) => { const list = settings?.[name]; return Array.isArray(list) && !list.every((key) => groundStands(settings, key)); });
  if (!less.length) return config;
  const standing = (/** @type {unknown} */ list) => (Array.isArray(list) ? list.filter((key) => groundStands(settings, key)) : list);
  return /** @type {T} */ ({ ...settings, ...Object.fromEntries(less.map((name) => [name, standing(settings?.[name])])) });
}
