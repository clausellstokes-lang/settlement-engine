/**
 * routeTerrainResources.test.js: THE TERRAIN A ROUTE GIVES, READ BY THE RESOURCES (PORTS 1, 2026-12-22).
 *
 * A settlement whose trade route is Port, River or Mountain pass, with its Terrain left on "From the trade route" (the
 * form's own starting choice), prints as coastal, riverside or mountain. Its nearby resources were dealt as if it had
 * no terrain: no port held fish, a harbour, salt or ship timber, no river its own, no pass the mountains' own. The
 * resources step and the form now read the terrain the route gives, through the one home (`terrainHelpers.js ::
 * getResourceTerrain`). Every other route, and a terrain chosen by hand or drawn, is what it was.
 */
import { beforeAll, describe, expect, test } from 'vitest';

import { RESOURCE_DATA } from '../../src/data/resourceData.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { getCompatibleResources, getResourceTerrain } from '../../src/generators/terrainHelpers.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const ROUTES = [['port', 'coastal'], ['river', 'riverside'], ['mountain_pass', 'mountain']];
const SEEDS = ['village', 'town', 'city'].flatMap((size) => [0, 1, 2].map((i) => `route-terrain-${size}-${i}`));
/** One birth for each seed and choice, shared by the cases that read it. */
const births = new Map();
const born = (seed, config) => {
  const key = `${seed}|${JSON.stringify(config)}`;
  if (!births.has(key)) {
    births.set(key, generateSettlementPipeline(
      birthConfig({ ...DEFAULT_CONFIG, settType: seed.split('-')[2], ...config }), null, { seed, customContent: {} }));
  }
  return births.get(key);
};

/** The terrains a row is bound to, by any of the catalogue's three spellings; empty for a row any land may hold. */
const landsOf = (key) => {
  const row = /** @type {{ terrain?: string, terrainRequired?: string[], requiresTerrain?: string[] }} */ (RESOURCE_DATA[key] || {});
  return [...(row.terrain ? [row.terrain] : []), ...(row.terrainRequired || []), ...(row.requiresTerrain || [])];
};
const POOL_OWN = (terrain) => Object.keys(RESOURCE_DATA).filter((key) => key !== 'defended_pass' && landsOf(key).includes(terrain));

describe('a route that names its terrain deals that terrain\'s resources', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test.each(ROUTES)('%s, terrain left on the form\'s own choice: %s, its own resources and never another\'s', (route, terrain) => {
    expect(POOL_OWN(terrain).length, 'anchored: the catalogue binds rows to this terrain').toBeGreaterThan(2);
    expectNoSeedFailures(collectSeedFailures(SEEDS, (seed) => {
      const { config } = born(seed, { tradeRouteAccess: route });
      expect(config.terrainType).toBe(terrain);
      expect(config.nearbyResources.filter((key) => POOL_OWN(terrain).includes(key)), 'one of its own at least').not.toEqual([]);
      expect(config.nearbyResources.filter((key) => landsOf(key).length && !landsOf(key).includes(terrain)), 'none of another land').toEqual([]);
    }), `a ${route} is dealt the ${terrain} resources`);
    // the form stores the choice "From the trade route" as 'auto', or leaves it unset: one answer
    expect(born(SEEDS[0], { tradeRouteAccess: route, terrainOverride: 'auto' }).config.nearbyResources)
      .toEqual(born(SEEDS[0], { tradeRouteAccess: route }).config.nearbyResources);
  });

  test.each(ROUTES)('%s: the roll is the one the same terrain chosen by hand gives (%s)', (route, terrain) => {
    expectNoSeedFailures(collectSeedFailures(SEEDS, (seed) => {
      const own = born(seed, { tradeRouteAccess: route }).config;
      const byHand = born(seed, { tradeRouteAccess: route, terrainOverride: terrain }).config;
      expect(own.nearbyResources).toEqual(byHand.nearbyResources);
      expect(own.nearbyResourcesDepleted).toEqual(byHand.nearbyResourcesDepleted);
    }), 'the two roads to one terrain deal alike');
  });

  test('a river port stays a river port: the river\'s own, no reef and no deep harbour', () => {
    expectNoSeedFailures(collectSeedFailures(SEEDS, (seed) => {
      const { config } = born(seed, { tradeRouteAccess: 'port', terrainOverride: 'riverside' });
      expect(config.nearbyResources.filter((key) => POOL_OWN('riverside').includes(key))).not.toEqual([]);
      expect(config.nearbyResources.filter((key) => POOL_OWN('coastal').includes(key))).toEqual([]);
    }), 'the river port\'s resources');
  });
});

describe('the same on the manual road', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test.each([['port', 'fishing_grounds', 'river_fish'], ['river', 'river_fish', 'fishing_grounds'], ['mountain_pass', 'mountain_timber', 'date_palms']])(
    '%s: %s chosen by hand is kept beside a marked one, %s is not', (route, own, other) => {
      const { config } = born('route-terrain-town-0', {
        tradeRouteAccess: route, nearbyResourcesRandom: false,
        nearbyResources: ['ancient_ruins', own, other], nearbyResourcesState: { ancient_ruins: 'abundant' },
      });
      expect([...config.nearbyResources].sort()).toEqual(['ancient_ruins', own].sort());
    });

  test.each(ROUTES)('%s: every resource the maker could keep before is one they can keep now (%s)', (route) => {
    const pool = (terrain) => getCompatibleResources(route, terrain).filter((row) => row.compatible).map((row) => row.key);
    expect(pool(null).length).toBeGreaterThan(0);
    expect(pool(getResourceTerrain(route))).toEqual(expect.arrayContaining(pool(null)));
  });

  test('a list chosen by hand with nothing marked is the maker\'s, kept whole', () => {
    const nearbyResources = ['fishing_grounds', 'grain_fields'];
    const { config } = born('route-terrain-town-1', { tradeRouteAccess: 'port', nearbyResourcesRandom: false, nearbyResources });
    expect(config.nearbyResources).toEqual(nearbyResources);
  });
});

describe('the one home', () => {
  test('three routes name a terrain; a chosen terrain stands before the route; no other route names one', () => {
    for (const [route, terrain] of ROUTES) {
      expect(getResourceTerrain(route)).toBe(terrain);
      expect(getResourceTerrain(route, 'auto')).toBe(terrain);
      expect(getResourceTerrain(route, 'plains')).toBe('plains');
    }
    for (const route of ['road', 'crossroads', 'isolated', 'random_trade', 'none']) {
      expect(getResourceTerrain(route)).toBeNull();
      expect(getResourceTerrain(route, 'auto')).toBeNull();
      expect(getResourceTerrain(route, 'desert')).toBe('desert');
    }
  });
});
