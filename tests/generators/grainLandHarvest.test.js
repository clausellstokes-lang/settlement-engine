/**
 * grainLandHarvest.test.js: THE HARVEST FOLLOWS THE GRAIN LAND, at every size (the chair's ruling, 2026-12-24).
 *
 * Grain fields and a fertile floodplain grow the grain, and the goods take their grain from the food record alone. Before,
 * the record knew the land's state only as "worked and open, or not": rich fields grew what open ones did, spent fields what
 * a place without any did, and from a town up no state of the fields moved the harvest at all, because no row of a town's
 * roster is a farm. `foodLand.js :: GRAIN_LAND_PARTS` now gives the land's parts, and holds them to the goods' own.
 */
import { beforeAll, describe, expect, test } from 'vitest';

import { GOODS_NUMBERS } from '../../src/data/goodsTable.js';
import { TERRAIN_DATA } from '../../src/data/geographyData.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { foodLandOf, GRAIN_GROUNDS, GRAIN_LAND_PARTS, grainLandState } from '../../src/generators/foodLand.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const FARM = [{ name: 'Subsistence farming' }];
/** @param {Record<string, 'depleted' | 'available' | 'abundant'>} grounds */
const config = (grounds, terrainType = 'plains') => ({
  terrainType, tradeRouteAccess: 'road', nearbyResourcesRandom: false,
  nearbyResources: Object.keys(grounds), nearbyResourcesNative: Object.keys(grounds),
  nearbyResourcesState: Object.fromEntries(Object.entries(grounds).filter(([, state]) => state !== 'available')),
  nearbyResourcesDepleted: Object.keys(grounds).filter((key) => grounds[key] === 'depleted'),
  nearbyResourcesNativeDepleted: Object.keys(grounds).filter((key) => grounds[key] === 'depleted'),
});
/** @param {string} tier @param {Record<string, any>} grounds */
const grows = (tier, grounds, terrain = 'plains', roster = FARM) => foodLandOf(tier, roster, config(grounds, terrain), 'road').grownShareOfNeed;

describe('the parts are the goods\' own', () => {
  test('rich and spent grain land give what every rich and spent ground gives, and no named land stands between', () => {
    const { sound, rich, spent } = GOODS_NUMBERS.yields;
    expect(GRAIN_LAND_PARTS.available).toBe(sound);
    expect(GRAIN_LAND_PARTS.abundant).toBe(rich);
    expect(GRAIN_LAND_PARTS.depleted).toBe(spent);
    expect(GRAIN_LAND_PARTS.none).toBeGreaterThan(GRAIN_LAND_PARTS.depleted);
    expect(GRAIN_LAND_PARTS.none).toBeLessThan(GRAIN_LAND_PARTS.available);
  });
  test('the best of the grain land speaks: one open field feeds the place though another is spent', () => {
    expect(grainLandState(config({}))).toBe('none');
    expect(grainLandState(config({ stone_quarry: 'abundant' }))).toBe('none');
    expect(grainLandState(config({ grain_fields: 'depleted' }))).toBe('depleted');
    expect(grainLandState(config({ grain_fields: 'depleted', fertile_floodplain: 'available' }))).toBe('available');
    expect(grainLandState(config({ grain_fields: 'available', fertile_floodplain: 'abundant' }))).toBe('abundant');
  });
});

describe('the harvest at every size', () => {
  test.each(SIZES)('a %s grows least on spent grain land, more on none, more on open, most on rich', (size) => {
    for (const ground of GRAIN_GROUNDS) {
      const at = ['depleted', 'none', 'available', 'abundant'].map((state) => grows(size, state === 'none' ? {} : { [ground]: state }));
      for (let i = 1; i < at.length; i += 1) expect(at[i], `${size}, ${ground}: step ${i}`).toBeGreaterThan(at[i - 1]);
    }
  });
  test('rich land is felt past the ceiling, where the terrain already grows the most, and spent land too', () => {
    const best = Object.keys(TERRAIN_DATA).sort((a, b) => TERRAIN_DATA[b].agricultureCapacity - TERRAIN_DATA[a].agricultureCapacity)[0];
    const full = [...FARM, { name: 'Common grazing land' }];
    const with_ = (state) => grows('village', { fertile_floodplain: state, grazing_land: 'available', river_fish: 'available' }, best, full);
    expect(with_('abundant')).toBeGreaterThan(with_('available'));
    expect(with_('depleted')).toBeLessThan(with_('available'));
  });
  test('a village with nobody to work the land grows the same whatever its state; a town\'s countryside works it', () => {
    const of = (size, state) => grows(size, { grain_fields: state }, 'plains', []);
    for (const state of ['depleted', 'abundant']) expect(of('village', state), state).toBe(of('village', 'available'));
    expect(of('town', 'depleted')).toBeLessThan(of('town', 'available'));
    expect(of('town', 'abundant')).toBeGreaterThan(of('town', 'available'));
  });
  test('no other ground moves it, whatever its state', () => {
    for (const size of SIZES) for (const state of ['depleted', 'available', 'abundant']) {
      expect(grows(size, { stone_quarry: state, managed_forest: state }), `${size}, ${state}`).toBe(grows(size, {}));
    }
  });
  test('the harvest never falls below what the poorest land grows', () => {
    for (const terrain of Object.keys(TERRAIN_DATA)) for (const size of SIZES) expect(grows(size, { grain_fields: 'depleted' }, terrain), `${terrain}, ${size}`).toBeGreaterThan(0);
  });
});

describe('a town\'s own record, and "Change resources"', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  const born = (state) => generateSettlementPipeline({ ...birthConfig({
    ...DEFAULT_CONFIG, settType: 'town', culture: 'germanic', terrainOverride: 'plains', tradeRouteAccess: 'road', monsterThreat: 'frontier', nearbyResourcesRandom: false,
    nearbyResources: ['grain_fields', 'grazing_land', 'managed_forest'], nearbyResourcesState: state === 'available' ? {} : { grain_fields: state }, selectedStressesRandom: false, selectedStresses: [],
  }), _seatLawVersion: 3 }, null, { seed: 'grain-land-0', customContent: {} });
  const made = (s) => s.economicState.foodSecurity.dailyProduction / s.economicState.foodSecurity.dailyNeed;

  test('the same town, born on spent, open and rich fields', () => {
    const [spent, open, rich] = ['depleted', 'available', 'abundant'].map((state) => made(born(state)));
    expect(spent).toBeLessThan(open);
    expect(rich).toBeGreaterThan(open);
  });
  test('the maker makes the fields rich, then spent: the food record follows each time, and the way back gives the first', () => {
    const town = born('available');
    const step = (s, state) => applyTownChange({ id: 'grain-land-0', name: s.name, settlement: s }, { kind: 'change-resource', key: 'grain_fields', state });
    const rich = step(town, 'abundant');
    expect(rich.ok).toBe(true);
    expect(made(rich.town.settlement)).toBeGreaterThan(made(town));
    const spent = step(rich.town.settlement, 'depleted');
    expect(made(spent.town.settlement)).toBeLessThan(made(town));
    expect(made(step(spent.town.settlement, 'there').town.settlement)).toBe(made(town));
  });
});
