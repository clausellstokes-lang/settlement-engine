/**
 * U5'S SECOND CUT (STAPLE BUILD 5): THE WET GROUND OF THE RICE KEYS AND THE BLEND'S TWO KEYS.
 * - The rice-leaning keys (`east_asian`, `south_asian`) read their ground wet for the mix on riverside, coastal and plains
 *   terrain, and dry on hills, forest, mountain and desert (the eighteenth chair's ruling (c) of 00:26 UTC on 2026-12-13;
 *   E-150 point 3 (a); widened to every Asian-inspired rice key by N-1 point 3 and N-8 point 6). Every other key keeps the
 *   strict reading (`isWetGround`).
 * - A blend reads the mix of its two keys (`culturalIdentity.sourceKeys`), each on its own ground, averaged; until this cut
 *   the land's reader was handed the blend's own key, `mixed`, alone, and read bread grain whole (the ruling (b) of 00:26
 *   UTC: "U5's test holds one blend each way").
 * Red on `2b61153e9f`.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { isWetGround, stapleMixOf, stapleOf } from '../../src/generators/stapleOf.js';
import { availableNativeResourceKeys } from '../../src/domain/resourceSemantics.js';
import { stapleOfLand } from '../../src/generators/foodLand.js';
import { generateFoodSecurity } from '../../src/generators/foodGenerator.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

const ground = (terrain, available = []) => ({ terrain, agricultureCapacity: 1, available });
const mixOn = (key, terrain, available = []) => stapleOf({
  tier: 'village', foodSources: ['grain'], grownShareOfNeed: 1, land: ground(terrain, available), culture: { key },
}).mix;
const RICE = { bread_grain: 0.2, rice: 0.8, maize: 0 };
const BREAD = { bread_grain: 1, rice: 0, maize: 0 };

describe('the rice keys read their ground by terrain', () => {
  for (const key of ['east_asian', 'south_asian']) {
    it(`${key}: riverside, coastal and plains are wet; hills, forest, mountain and desert are dry`, () => {
      for (const terrain of ['riverside', 'coastal', 'plains']) expect(mixOn(key, terrain), terrain).toEqual(RICE);
      for (const terrain of ['hills', 'forest', 'mountain', 'desert']) expect(mixOn(key, terrain), terrain).toEqual(BREAD);
    });
  }
  // TURNED OVER 2026-12-13 (the nineteenth chair's amendment of U5's second cut, its message of 07:28 UTC, N-19: WIDER, NEVER
  // NARROWER): a rice key's ground is wet where the strict reading says so OR on the three terrains. Old: a rice key on hills
  // or forest with a fertile floodplain read bread whole, drier than a bread key on the same ground; new: rice .8.
  it('a floodplain makes the hills or the forest wet for a rice key, as the strict reading does; a marsh off the coast does not', () => {
    expect(mixOn('south_asian', 'hills', ['fertile_floodplain'])).toEqual(RICE);
    expect(mixOn('east_asian', 'forest', ['fertile_floodplain'])).toEqual(RICE);
    expect(mixOn('east_asian', 'forest', ['marshlands'])).toEqual(BREAD);
  });
  it('every other key keeps the strict reading', () => {
    expect(mixOn('germanic', 'plains')).toEqual(BREAD);
    expect(mixOn('latin', 'coastal')).toEqual(BREAD);
    expect(mixOn('latin', 'coastal', ['marshlands'])).toEqual({ bread_grain: 0.8, rice: 0.2, maize: 0 });
    expect(mixOn('arabic', 'riverside')).toEqual({ bread_grain: 0.8, rice: 0.2, maize: 0 });
    expect(mixOn('arabic', 'hills', ['fertile_floodplain'])).toEqual({ bread_grain: 0.8, rice: 0.2, maize: 0 });
    expect(mixOn('mesoamerican', 'plains')).toEqual({ bread_grain: 0, rice: 0, maize: 1 });
  });
  it('a blend reads each key on its own ground', () => {
    // plains: the rice key wet (rice .8), the bread key dry by the strict reading (bread 1): bread .6, rice .4
    expect(stapleMixOf({ key: 'mixed', sourceKeys: ['east_asian', 'germanic'] }, false, 'plains')).toEqual({ bread_grain: 0.6, rice: 0.4, maize: 0 });
  });
});

describe('the blend\'s two keys reach the land\'s reader, the food writer and the birth', () => {
  const config = (terrainType) => ({
    terrainType, nearbyResources: ['grain_fields'], tradeRouteAccess: 'road', cultureProfileKey: 'mixed', _population: 400,
  });
  const village = [{ name: 'Subsistence farming', category: 'Economy' }];
  it('the land\'s reader reads the keys handed to it, one blend each way', () => {
    expect(stapleOfLand('village', village, config('plains'), 'road', 0, undefined, ['east_asian', 'germanic']).mix)
      .toEqual({ bread_grain: 0.6, rice: 0.4, maize: 0 });
    expect(stapleOfLand('village', village, config('plains'), 'road', 0, undefined, ['germanic', 'south_asian']).mix)
      .toEqual({ bread_grain: 0.6, rice: 0.4, maize: 0 });
    expect(stapleOfLand('village', village, config('hills'), 'road', 0, undefined, ['mesoamerican', 'east_asian']).mix)
      .toEqual({ bread_grain: 0.5, rice: 0, maize: 0.5 });
  });
  it('with no keys handed, a blend reads bread grain as before', () => {
    expect(stapleOfLand('village', village, config('plains'), 'road').mix).toEqual(BREAD);
  });
  it('the food writer stores the blend\'s mix', () => {
    const { foodRecord } = generateFoodSecurity('village', village, config('plains'), 1, ['south_asian', 'norse']);
    expect(foodRecord.staple.mix).toEqual({ bread_grain: 0.6, rice: 0.4, maize: 0 });
  });

  describe('a whole birth', () => {
    beforeAll(async () => { await loadGenerationLawPayloads(); });
    it('a blended town born on a road stores the mix of its two keys', () => {
      const LEANING = new Set(['east_asian', 'south_asian', 'mesoamerican']);
      let found = null;
      for (let i = 0; i < 40 && !found; i += 1) {
        const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, culture: 'mixed', tradeRouteAccess: 'road', settType: 'village' }), null, { seed: `u5-blend-${i}`, customContent: {} });
        const keys = s.culturalIdentity?.sourceKeys || [];
        if (keys.some((k) => LEANING.has(k))) found = s;
      }
      expect(found, 'a blend holding a rice or maize key among 40 seeds').toBeTruthy();
      const keys = found.culturalIdentity.sourceKeys;
      const staple = found.economicState.foodSecurity.foodRecord.staple;
      const terrain = found.config.terrainType;
      const strictWet = isWetGround(terrain, availableNativeResourceKeys(found.config));
      expect(staple.mix).toEqual(stapleMixOf({ key: 'mixed', sourceKeys: keys }, strictWet, terrain));
      expect(staple.mix).not.toEqual(BREAD);
    });
  });
});
