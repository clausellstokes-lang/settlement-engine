/**
 * groundsStanding.test.js: THE GROUNDS THAT TODAY'S ROAD AND LAND ALLOW (round 2 of 2026-12-25, road.md class 5). The leaf's law is the forge's own over
 * every route and every terrain; the record keeps what does not count today; and a ground of no place's own stands everywhere.
 */
import { describe, expect, it } from 'vitest';
import { RESOURCE_DATA } from '../../../src/data/goods/identity.js';
import { TERRAINS } from '../../../src/data/worldFactOptions.js';
import { SELECTABLE_ROUTE_VALUES } from '../../../src/domain/tradeRouteSemantics.js';
import { getCompatibleResources } from '../../../src/domain/resourceTerrainCompatibility.js';
import { nativeSemanticResourceKeys } from '../../../src/domain/content/customContentSemanticAuthority.js';
import { PLACE_BOUND_GROUNDS, groundsStandingOf, groundStands, settingsStanding } from '../../../src/domain/facts/groundsStanding.js';

describe('the grounds that stand', () => {
  it('a ground that is the road, the water or the land itself stands where the forge offers it, and nowhere else', () => {
    const wrong = [];
    for (const terrainType of TERRAINS) for (const tradeRouteAccess of SELECTABLE_ROUTE_VALUES) {
      const offered = new Map(getCompatibleResources(tradeRouteAccess, terrainType).map((r) => [r.key, r.offered]));
      for (const key of PLACE_BOUND_GROUNDS) if (groundStands({ terrainType, tradeRouteAccess }, key) !== offered.get(key)) wrong.push(`${key} ${terrainType} ${tradeRouteAccess}`);
    }
    expect(PLACE_BOUND_GROUNDS.every((key) => Object.hasOwn(RESOURCE_DATA, key))).toBe(true);
    expect(wrong).toEqual([]);
  });

  it('the record keeps the ground, and it counts again once the road is back', () => {
    const config = Object.freeze({ terrainType: 'plains', tradeRouteAccess: 'isolated', nearbyResources: Object.freeze(['grain_fields', 'crossroads_position']), nearbyResourcesNative: Object.freeze(['grain_fields', 'crossroads_position']) });
    expect(groundsStandingOf(config)).toEqual(['grain_fields']);
    expect(nativeSemanticResourceKeys(config)).toEqual(['grain_fields']);
    expect(nativeSemanticResourceKeys(config, config.nearbyResources)).toEqual(['grain_fields', 'crossroads_position']); // a writer's own list
    expect(settingsStanding(config).nearbyResourcesNative).toEqual(['grain_fields']);
    const back = { ...config, tradeRouteAccess: 'crossroads' };
    expect(groundsStandingOf(back)).toEqual(['grain_fields', 'crossroads_position']);
    expect(settingsStanding(back)).toBe(back);
  });

  it('a place that does not say its terrain or its route loses nothing', () => {
    expect(groundsStandingOf({ nearbyResources: ['deep_harbour', 'crossroads_position'] })).toEqual(['deep_harbour', 'crossroads_position']);
    expect(groundsStandingOf(null)).toEqual([]);
  });
});
