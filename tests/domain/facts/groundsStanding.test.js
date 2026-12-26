/**
 * groundsStanding.test.js: THE GROUNDS THAT TODAY'S ROAD AND LAND ALLOW (round 2 of 2026-12-25, road.md class 5). The leaf's law is the forge's own over
 * every route and every terrain; the record keeps what does not count today; and a ground of no place's own stands everywhere.
 */
import { describe, expect, it } from 'vitest';
import { RESOURCE_DATA } from '../../../src/data/goods/identity.js';
import { TERRAINS } from '../../../src/data/worldFactOptions.js';
import { SELECTABLE_ROUTE_VALUES, waterAccessKind } from '../../../src/domain/tradeRouteSemantics.js';
import { getCompatibleResources } from '../../../src/domain/resourceTerrainCompatibility.js';
import { nativeSemanticResourceKeys } from '../../../src/domain/content/customContentSemanticAuthority.js';
import { impliedGroundsOnPage } from '../../../src/domain/facts/houseInputAtHand.js';
import { sourceStoryOf } from '../../../src/domain/facts/supplyStory.js';
import { resourceShortageImport } from '../../../src/domain/resourceSemantics.js';
import { resourcesByState } from '../../../src/domain/display/resourcesSaid.js';
import { rowMarkText } from '../../../src/domain/display/crisisStoppedRow.js';
import { loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { FISH_EXPORT_LINE, FISH_LANDED_LINE, FISH_SOLD_LINE } from '../../../src/generators/economy/incomeLineSiblings.js';
import { changedTown, roadTown } from '../../helpers/round2Road.js';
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
    expect(landing({ terrainType: 'plains', tradeRouteAccess: 'river', ...spent }).there).toEqual([]);
    expect(settingsStanding({ terrainType: 'plains', tradeRouteAccess: 'river', ...spent }).nearbyResourcesDepleted).toEqual(['river_fish']); // the record says it, to every reader alike
    expect(landing({ terrainType: 'plains', tradeRouteAccess: 'river', nearbyResources: [] }).there).toEqual(['river_fish']);
  });

  it('a spent water is one water for every reader: the resources, the landing\'s story, its mark, and nowhere where the water itself is gone', () => {
    const landing = { name: "Fisher's landing", catalogId: 'fisher_s_landing' };
    const readAt = (/** @type {string} */ terrainType, /** @type {string} */ tradeRouteAccess, /** @type {string} */ key, spent = true) => {
      const town = /** @type {any} */ ({ name: 'Here', tier: 'village', config: { terrainType, tradeRouteAccess, nearbyResources: [key], nearbyResourcesDepleted: spent ? [key] : [] }, institutions: [landing],
        economicState: { primaryImports: [], primaryExports: [], activeChains: [], incomeSources: [] } });
      return [resourcesByState(town).depleted, sourceStoryOf(town, landing, resourceShortageImport)?.story, rowMarkText(town, 'house', /** @type {any} */ (landing))];
    };
    for (const [terrain, route, key] of [['riverside', 'river', 'river_fish'], ['plains', 'river', 'river_fish'], ['forest', 'river', 'river_fish'], ['coastal', 'port', 'fishing_grounds'], ['hills', 'port', 'fishing_grounds']]) {
      expect([terrain, ...readAt(terrain, route, key)]).toEqual([terrain, [key], 'idle', 'Short of fish.']);
      expect([terrain, ...readAt(terrain, route, key, false)]).toEqual([terrain, [], 'local', null]);
    }
    for (const [route, key] of [['road', 'river_fish'], ['road', 'fishing_grounds'], ['river', 'fishing_grounds'], ['port', 'river_fish']]) expect([route, key, readAt('plains', route, key)[0]]).toEqual([route, key, []]);
    // its water is the world law's own, over every land and every route
    const law = TERRAINS.flatMap((terrainType) => SELECTABLE_ROUTE_VALUES.flatMap((tradeRouteAccess) => [['river_fish', 'river'], ['fishing_grounds', 'maritime']]
      .filter(([key, kind]) => groundStands({ terrainType, tradeRouteAccess, nearbyResourcesDepleted: [key] }, key) !== (waterAccessKind(terrainType, tradeRouteAccess) === kind)).map(([key]) => `${key} ${terrainType} ${tradeRouteAccess}`)));
    expect(law).toEqual([]);
  });

  it('a change of the land that leaves the water leaves a spent fishery spent, in the incomes too, by the forge\'s hand and by the maker\'s', async () => {
    await loadGenerationLawPayloads();
    const SOUND = [FISH_EXPORT_LINE, FISH_LANDED_LINE, FISH_SOLD_LINE], said = (/** @type {any} */ town) => town.economicState.incomeSources.map((/** @type {any} */ row) => row.desc).filter((/** @type {string} */ desc) => SOUND.includes(desc));
    for (const [terrain, route, key, to, seed] of [['riverside', 'river', 'river_fish', 'plains', 'fish-hamlet-0'], ['riverside', 'river', 'river_fish', 'forest', 'fish-village-3'], ['coastal', 'port', 'fishing_grounds', 'hills', 'fish-hamlet-1']]) {
      const born = roadTown(seed.split('-')[1], terrain, route, seed);
      expect(born.institutions.some((/** @type {any} */ i) => /^(?:Fisher's landing|Fishing community)$/.test(i.name)), seed).toBe(true);
      expect(said(born).length, seed).toBeGreaterThan(0);
      const spent = changedTown(born, { kind: 'change-resource', key, state: 'depleted' });
      const moved = changedTown(spent, { kind: 'change-place', terrain: to, resources: 'keep' });
      for (const town of [spent, moved, changedTown(moved, { kind: 'change-place', terrain, resources: 'keep' })]) expect([seed, town.config.terrainType, resourcesByState(town).depleted.includes(key), said(town)]).toEqual([seed, town.config.terrainType, true, []]);
    }
  }, 120000);

  it('a landing at work proves the water it fishes: the sea its fishing grounds, any river the river\'s fish, and none where the water is gone', () => {
    const proves = (/** @type {string} */ terrainType, /** @type {string} */ tradeRouteAccess) => impliedGroundsOnPage(/** @type {any} */ ({ config: { terrainType, tradeRouteAccess, nearbyResources: [] },
      institutions: [{ name: "Fisher's landing" }], economicState: { primaryImports: [], foodSecurity: { foodRecord: { foodSources: ['fish'] } } } })).there;
    for (const [terrain, route, grounds] of [['coastal', 'port', ['fishing_grounds']], ['coastal', 'isolated', ['fishing_grounds']], ['riverside', 'road', ['river_fish']],
      ['plains', 'river', ['river_fish']], ['forest', 'river', ['river_fish']], ['plains', 'road', []]]) expect([terrain, route, proves(String(terrain), String(route))]).toEqual([terrain, route, grounds]);
  });
});
