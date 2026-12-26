/**
 * goodsMarksShown.test.js: the marks on goods stand in one leaf, and the Economics tab reads that leaf. The printed
 * dossier says the same marks from it.
 */
import { describe, expect, test } from 'vitest';
import {
  isNecessity, isTerrainCritical, isTransit, shownCriticalsOf, terrainCriticalsOf, terrainCriticalsShown,
} from '../../../src/domain/display/goodsMarksShown.js';
import { rawGoodsWonHereToo } from '../../../src/domain/supply/broughtIn.js';
import { economicsViewOf } from '../../../src/components/new/tabs/economicsView.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';

describe('the marks on goods', () => {
  test('each mark is told by the words of the record', () => {
    expect(isTransit('Silk (transit)')).toBe(true);
    expect(isTransit('Silk')).toBe(false);
    expect(isTerrainCritical('Iron ore', ['iron'])).toBe(true);
    expect(isTerrainCritical('iron', ['Iron ore'])).toBe(true);
    expect(isTerrainCritical('Salt', ['iron'])).toBe(false);
    expect(isNecessity('Grain (bulk)', { necessityImports: ['grain'] })).toBe(true);
    expect(isNecessity('Salt', { necessityImports: ['grain'] })).toBe(false);
    expect(isNecessity('Salt', {})).toBe(false);
    expect(isNecessity('Salt', null)).toBe(false);
  });

  test('a record without the land\'s account has no critical need', () => {
    expect(terrainCriticalsOf(null)).toEqual([]);
    expect(terrainCriticalsOf({})).toEqual([]);
    expect(terrainCriticalsOf({ resourceAnalysis: { imports: ['iron'] } })).toEqual([]);
    expect(terrainCriticalsOf({ resourceAnalysis: { imports: { critical: ['iron'] } } })).toEqual(['iron']);
  });

  test('the list holds a raw good that is both won here and brought in', () => {
    const trade = { arriving: ['Grain', 'Salt'], local: ['Grain'] };
    const both = rawGoodsWonHereToo(trade.arriving, trade.local);
    expect(both).toEqual(['Grain']);
    expect(terrainCriticalsShown({ resourceAnalysis: { imports: { critical: ['iron'] } } }, trade)).toEqual(['iron', 'Grain']);
    expect(shownCriticalsOf(['iron', 'Grain'], trade.arriving)).toEqual(['Grain']);
  });

  test('the Economics tab reads this list', async () => {
    await loadGenerationLawPayloads();
    const town = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'town' }), null, { seed: 'goods-marks-1', customContent: {} });
    const view = economicsViewOf({ settlement: town, offerAudience: 'owner' });
    expect(view.shownImports.length).toBeGreaterThan(0);
    expect(view.terrainCriticals.slice().sort()).toEqual(terrainCriticalsShown(town, { arriving: view.shownImports, local: view.shownLocal }).sort());
  });
});
