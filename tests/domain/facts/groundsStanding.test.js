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
import { impliedGroundsOnPage } from '../../../src/domain/facts/houseInputAtHand.js';
import { PLACE_BOUND_GROUNDS, groundsStandingOf, groundStands, settingsStanding } from '../../../src/domain/facts/groundsStanding.js';

describe('the grounds that stand', () => {
  it('a ground that is the road, the water or the land itself stands where the forge offers it, and nowhere else', () => {
    const wrong = [];
    for (const terrainType of TERRAINS) for (const tradeRouteAccess of SELECTABLE_ROUTE_VALUES) {
      const offered = new Map(getCompatibleResources(tradeRouteAccess, terrainType).map((r) => [r.key, r.offered]));
      for (const key of PLACE_BOUND_GROUNDS) {
        // the fish stand by the land alone (the chair's ruling of 2026-12-25): the forge deals none where no road reaches, and a road that is cut takes none away
        const law = key === 'fishing_grounds' ? terrainType === 'coastal' : key === 'river_fish' ? terrainType === 'riverside' : offered.get(key);
        if (offered.get(key) && !law) wrong.push(`${key}: the forge deals it and the law refuses it`);
        if (groundStands({ terrainType, tradeRouteAccess }, key) !== law) wrong.push(`${key} ${terrainType} ${tradeRouteAccess}`);
      }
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

  it('a ground that is held as used up stays used up, whatever road or land the landing has now', () => {
    const landing = (/** @type {Record<string, unknown>} */ config) => impliedGroundsOnPage(/** @type {any} */ ({ config, institutions: [{ name: "Fisher's landing" }], economicState: { primaryImports: [], foodSecurity: { foodRecord: { foodSources: ['fish'] } } } }));
    const spent = { nearbyResources: ['river_fish'], nearbyResourcesDepleted: ['river_fish'] };
    for (const tradeRouteAccess of ['river', 'road', 'isolated']) expect(settingsStanding({ terrainType: 'riverside', tradeRouteAccess, ...spent }).nearbyResourcesDepleted).toEqual(['river_fish']);
    expect(landing({ terrainType: 'plains', tradeRouteAccess: 'river', ...spent })).toEqual({ there: [], used: ['river_fish'] });
    expect(landing({ terrainType: 'plains', tradeRouteAccess: 'river', nearbyResources: [] }).there).toEqual(['river_fish']);
  });

  it('a landing at work proves the water it fishes: the sea its fishing grounds, any river the river\'s fish, and none where the water is gone', () => {
    const proves = (/** @type {string} */ terrainType, /** @type {string} */ tradeRouteAccess) => impliedGroundsOnPage(/** @type {any} */ ({ config: { terrainType, tradeRouteAccess, nearbyResources: [] },
      institutions: [{ name: "Fisher's landing" }], economicState: { primaryImports: [], foodSecurity: { foodRecord: { foodSources: ['fish'] } } } })).there;
    for (const [terrain, route, grounds] of [['coastal', 'port', ['fishing_grounds']], ['coastal', 'isolated', ['fishing_grounds']], ['riverside', 'road', ['river_fish']],
      ['plains', 'river', ['river_fish']], ['forest', 'river', ['river_fish']], ['plains', 'road', []]]) expect([terrain, route, proves(String(terrain), String(route))]).toEqual([terrain, route, grounds]);
  });
});
