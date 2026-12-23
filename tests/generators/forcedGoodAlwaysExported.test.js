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
import { everyRow } from '../helpers/everyRow.js';

const FORCE = { allow: true, force: true, forceExclude: false };
beforeAll(async () => { await loadGenerationLawPayloads(); });

describe('row 321', () => {
  it('%s: the forced good stands in the export list', () => everyRow(['village', 'town', 'city', 'metropolis'], (tier) => {
    const goods = Object.keys(GOODS_MODIFIERS_BY_TIER[tier]);
    for (let i = 0; i < 6; i += 1) {
      const good = goods[(i * 7) % goods.length];
      const town = generateSettlementPipeline(birthConfig({ settType: tier, contentProfile: 'grim' /* no force passes the theme (F6, 83fb810d59): the list holds goods this theme alone allows */, _goodsToggles: { [`${tier}_good_${good}`]: FORCE } }), null, { seed: `nw12g-${i}`, customContent: {} });
      expect(town.economicState.primaryExports.some((e) => e.toLowerCase().includes(good.toLowerCase())), `${good}: ${town.economicState.primaryExports.join(', ')}`).toBe(true);
    }
  }), 60000);

  it('%s forced at one size and excluded at the size forged is left out; excluded at another size alone, the force holds', () => everyRow(['Glassware', 'Fine textiles', 'Dyed cloth'], (good) => {
    const EXCLUDE = { allow: false, force: false, forceExclude: true };
    const holds = (toggles) => generateSettlementPipeline(birthConfig({ settType: 'city', _goodsToggles: toggles }), null, { seed: 'nw12g-1', customContent: {} })
      .economicState.primaryExports.some((e) => e.toLowerCase().includes(good.toLowerCase()));
    const [town, city] = [`town_good_${good}`, `city_good_${good}`];
    expect([holds({ [town]: FORCE, [city]: EXCLUDE }), holds({ [city]: EXCLUDE, [town]: FORCE })], 'whichever was chosen first').toEqual([false, false]);
    expect([holds({ [town]: FORCE }), holds({ [city]: FORCE, [town]: EXCLUDE }), holds({ [town]: EXCLUDE, [city]: FORCE })]).toEqual([true, true, true]);
  }), 60000);

  it('%s forced at one size and excluded at the size forged leaves no income line of its own', () => everyRow(['Glassware', 'Fine textiles', 'Dyed cloth'], (good) => {
    const EXCLUDE = { allow: false, force: false, forceExclude: true };
    const earns = (toggles) => generateSettlementPipeline(birthConfig({ settType: 'city', _goodsToggles: toggles }), null, { seed: 'nw12g-1', customContent: {} })
      .economicState.incomeSources.some((row) => row.source === `${good} Trade`);
    const [town, city] = [`town_good_${good}`, `city_good_${good}`];
    expect([earns({ [town]: FORCE, [city]: EXCLUDE }), earns({ [city]: EXCLUDE, [town]: FORCE })], 'whichever was chosen first').toEqual([false, false]);
    expect(earns({ [town]: FORCE }), 'the control: a force the size does not exclude').toBe(true);
  }), 60000);

  it('nothing forced, nothing added; a good the list already names is not added twice', () => {
    expect(seatForcedExports(['Ale'], {}, 'town')).toEqual(['Ale']);
    expect(seatForcedExports(['Ale'], { town_good_Glassware: { allow: false, force: false, forceExclude: true } }, 'town')).toEqual(['Ale']);
    expect(seatForcedExports(['Glassware (transit)'], { town_good_Glassware: FORCE }, 'town')).toEqual(['Glassware (transit)']);
    expect(seatForcedExports(['Ale'], { town_good_Glassware: FORCE }, 'town')).toEqual(['Ale', 'Glassware']);
  });
});
