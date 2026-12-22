/**
 * alpinePastureFeeds.test.js: A MOUNTAIN TOWN'S HERDS GRAZE ON ALPINE PASTURE (PORTS 1, by the chair's ruling, 2026-12-22).
 *
 * The food land read `grazing_land` alone as pasture, while every other home reads `alpine_pasture` beside it. Once a
 * mountain pass is dealt its own land's resources, the omission cost it food. `foodLand.js :: foodLandOf` now reads
 * alpine pasture where it reads grazing land, and nowhere else: one livestock source, one pastoral bonus, never two.
 */
import { beforeAll, describe, expect, test } from 'vitest';

import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { foodLandOf } from '../../src/generators/foodLand.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

const HERDERS = [{ name: 'Common grazing land' }];
const land = (nearbyResources, institutions = HERDERS, depleted = []) => foodLandOf('village', institutions, {
  nearbyResources, nearbyResourcesNative: nearbyResources, nearbyResourcesDepleted: depleted, nearbyResourcesNativeDepleted: depleted,
  tradeRouteAccess: 'mountain_pass', terrainType: 'mountain',
}, 'mountain_pass');

describe('alpine pasture feeds a mountain town as grazing land feeds any other', () => {
  test('with alpine pasture and herds it is fed by them, exactly as by grazing land', () => {
    expect(land(['alpine_pasture']).foodSources).toEqual(['livestock']);
    expect(land(['alpine_pasture']).effectiveAgri).toBeGreaterThan(land([]).effectiveAgri);
    expect(land(['alpine_pasture']).effectiveAgri).toBe(land(['grazing_land']).effectiveAgri);
  });

  test('both pastures are one source and one bonus', () => {
    expect(land(['alpine_pasture', 'grazing_land']).foodSources).toEqual(['livestock']);
    expect(land(['alpine_pasture', 'grazing_land']).effectiveAgri).toBe(land(['grazing_land']).effectiveAgri);
  });

  test('a spent pasture feeds no one, and with no herders the pasture grows nothing', () => {
    expect(land(['alpine_pasture'], HERDERS, ['alpine_pasture']).foodSources).toEqual([]);
    expect(land(['alpine_pasture'], []).effectiveAgri).toBe(land([], []).effectiveAgri);
  });

  test('without alpine pasture the land is read as it was: no other mountain good is a herd', () => {
    const none = land(['mountain_timber', 'hot_springs_mineral', 'defended_pass', 'stone_quarry']);
    expect(none.foodSources).toEqual([]);
    expect(none.effectiveAgri).toBe(land([]).effectiveAgri);
  });
});

describe('at birth', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  test('a mountain-pass village with alpine pasture lists its herds among its food', () => {
    const born = (nearbyResources) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'village', tradeRouteAccess: 'mountain_pass',
      nearbyResourcesRandom: false, nearbyResources, selectedStressesRandom: false, selectedStresses: [] }), null, { seed: 'alpine-village-0', customContent: {} });
    const sources = (nearbyResources) => born(nearbyResources).economicState.foodSecurity.foodRecord.foodSources;
    expect(sources(['alpine_pasture', 'stone_quarry'])).toContain('livestock');
    expect(sources(['stone_quarry'])).not.toContain('livestock'); // anchored: the line above finds the herds by the same read
  });
});
