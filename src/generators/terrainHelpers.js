
/**
 * terrainHelpers.js
 * Terrain type resolution and geographic modifiers
 */

// getCompatibleResources MOVED DOWN A LAYER (W-E). The terrain/route legality
// predicate is read by BOTH generation and the simulation, so it now lives in
// src/domain/resourceTerrainCompatibility.js — the layer both may import — and is
// re-exported here so every existing caller of terrainHelpers is untouched. See
// that file's header and tests/build/domainGeneratorsBoundary.test.js.
export { getCompatibleResources } from '../domain/resourceTerrainCompatibility.js';

// ─────────────────────────────────────────────────────────

// getTerrainType — map trade route to terrain category
// terrainOverride allows explicit desert/mountain/hills selection
/**
 * @param {string} tradeRoute
 * @param {string|null} [terrainOverride]
 * @returns {string}
 */
export const getTerrainType = (tradeRoute, terrainOverride = null) => {
  if (terrainOverride && terrainOverride !== 'auto') return terrainOverride;
  return ({
    port: "coastal",
    river: "riverside",
    crossroads: "plains",
    road: "plains",
    isolated: "forest",
    mountain_pass: "mountain",
    mountain_road: "mountain",
    desert_road: "desert",
  })[tradeRoute] || "plains";
};

// PORTS 1 (2026-12-22): THE TERRAIN A SETTLEMENT'S RESOURCES ARE DEALT FROM, read by the resources step on both its roads
// and by the form. A terrain chosen or drawn stands. With none, a route that itself names its terrain (a port the coast,
// a river the valley, a mountain pass the mountains) gives the terrain the record prints, from the table above. Any
// other route's terrain is only a default and binds no resource: null, as before.
const ROUTES_NAMING_TERRAIN = new Set(['port', 'river', 'mountain_pass']);
/**
 * @param {string} tradeRoute
 * @param {string|null} [terrainOverride] the terrain chosen or drawn; null or 'auto' where the route is to answer
 * @returns {string|null}
 */
export const getResourceTerrain = (tradeRoute, terrainOverride = null) => {
  if (terrainOverride && terrainOverride !== 'auto') return terrainOverride;
  return ROUTES_NAMING_TERRAIN.has(tradeRoute) ? getTerrainType(tradeRoute) : null;
};

// getDefaultResources
export const getDefaultResources = (r) => {
  const s = {
    port: [
      "fishing_grounds",
      "salt_flats",
      "deep_harbour",
      "shipbuilding_timber",
    ],
    river: [
      "river_mills",
      "fertile_floodplain",
      "river_fish",
      "river_clay",
    ],
    crossroads: [
      "grain_fields",
      "grazing_land",
      "crossroads_position",
    ],
    road: [
      "grain_fields",
      "grazing_land",
      "managed_forest",
    ],
    isolated: [
      "hunting_grounds",
      "managed_forest",
      "foraging_areas",
    ],
  };
  return s[r] || s.road;
};
