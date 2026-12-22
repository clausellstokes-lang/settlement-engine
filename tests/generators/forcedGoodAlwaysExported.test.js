/**
 * forcedGoodAlwaysExported.test.js: A GOOD THE MAKER FORCED IS ALWAYS EXPORTED (the second pass, sheet 4, row 321; the
 * chair's order K). On bb1b712f96 the list was cut after the forced good joined it: 13 cities of 30 kept it. With nothing
 * forced the seat does nothing.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { GOODS_MODIFIERS_BY_TIER } from '../../src/data/tradeGoodsData.js';
import { seatForcedExports } from '../../src/generators/economy/forcedExports.js';

const FORCE = { allow: true, force: true, forceExclude: false };
beforeAll(async () => { await loadGenerationLawPayloads(); });

describe('row 321', () => {
  it.each(['village', 'town', 'city', 'metropolis'])('%s: the forced good stands in the export list', (tier) => {
    const goods = Object.keys(GOODS_MODIFIERS_BY_TIER[tier]);
    for (let i = 0; i < 6; i += 1) {
      const good = goods[(i * 7) % goods.length];
      const town = generateSettlementPipeline(birthConfig({ settType: tier, _goodsToggles: { [`${tier}_good_${good}`]: FORCE } }), null, { seed: `nw12g-${i}`, customContent: {} });
      expect(town.economicState.primaryExports.some((e) => e.toLowerCase().includes(good.toLowerCase())), `${good}: ${town.economicState.primaryExports.join(', ')}`).toBe(true);
    }
  }, 60000);

  it('nothing forced, nothing added; a good the list already names is not added twice', () => {
    expect(seatForcedExports(['Ale'], {})).toEqual(['Ale']);
    expect(seatForcedExports(['Ale'], { town_good_Glassware: { allow: false, force: false, forceExclude: true } })).toEqual(['Ale']);
    expect(seatForcedExports(['Glassware (transit)'], { town_good_Glassware: FORCE })).toEqual(['Glassware (transit)']);
    expect(seatForcedExports(['Ale'], { town_good_Glassware: FORCE })).toEqual(['Ale', 'Glassware']);
  });
});
