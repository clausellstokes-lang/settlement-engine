/**
 * tests/domain/coherence/round1WealthIncomes.test.js: THE TWO FIGURES THAT ROUND 1 CHANGES. An income the finished lists do not bear out leaves, and
 * nothing beside the income rows moves with it; under a siege the finished account counts the grain in store, and nothing in a place without one.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { GOODS_NUMBERS } from '../../../src/data/goodsTable.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { IMPORTS_LISTED } from '../../../src/domain/display/tradeListDisplay.js';
import { settlePrices } from '../../../src/domain/supply/settlePrices.js';
import { rowsThePageBearsOut } from '../../../src/generators/economy/incomeLineSiblings.js';
import { settleIncomesToRecord } from '../../../src/generators/economy/settleIncomesToRecord.js';
import { generateFoodSecurity } from '../../../src/generators/foodGenerator.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { standingConfigOf } from '../../../src/generators/economy/prosperity.js';
import { bornAs, button } from '../../helpers/round1Wealth.js';

const copy = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
const born = (/** @type {string} */ seed) => { const { size, crisis } = bornAs(seed); return copy(generateSettlementPipeline(birthConfig(button(size, crisis)), null, { seed, customContent: {} })); };
/** @type {any[]} */ let TOWNS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  TOWNS = ['x-thorp-0', 'x-hamlet-1', 'x-village-2', 'x-town-3', 'x-city-4', 'x-metropolis-5', 'famine-town-3', 'under_siege-city-10', 'under_siege-town-129', 'under_siege-metropolis-11'].map((tail) => born(`r1w-${tail}`));
}, 60000);

const row = (/** @type {string} */ source, /** @type {any} */ more = {}) => ({ source, percentage: 10, weight: 10, desc: '', ...more });
const facts = (/** @type {any} */ over = {}) => ({ roster: [], ground: [], exports: [], grainOver: false, ...over });
const kept = (/** @type {string} */ source, /** @type {any} */ over) => rowsThePageBearsOut([row(source)], facts(over)).length === 1;

describe('an income is borne out by what the finished page sells', () => {
  test('the row of grain: borne out by grain or flour among the exports, or by a harvest above the need', () => {
    expect(['Grain surplus', 'Milled flour', 'Bread', 'Ale'].map((good) => kept('Grain Sales', { exports: [good] }))).toEqual([true, true, true, true]);
    expect(kept('Grain Sales', { grainOver: true })).toBe(true);
    expect(kept('Grain Sales', { exports: ['Cloth', 'Candles'] })).toBe(false);
  });
  test('coal, clay, ore, stone and salt: sold from ground the place holds, under their own title', () => {
    expect(kept('Coal Sales', { exports: ['Coal'], ground: ['coal_deposits'] })).toBe(true);
    expect(kept('Coal Sales', { exports: ['Coal'] })).toBe(false);
    expect(['Coal Sales', 'Clay Sales', 'Iron Ore Sales', 'Precious Metal Sales', 'Building Stone Sales', 'Salt Sales'].filter((source) => kept(source, { ground: ['coal_deposits', 'river_clay', 'iron_deposits', 'precious_metals', 'stone_quarry', 'salt_flat'] }))).toEqual([]);
  });
  test('a trade with an institution of its own stands, and so does a row no rule knows', () => {
    expect(kept('Timber Trade', { roster: ['woodcutter'] })).toBe(true);
    expect(kept('Property Rents', {})).toBe(true);
    expect(rowsThePageBearsOut([row('Grain Sales', { institution: 'The mill' })], facts())).toHaveLength(1);
  });
  test('the row leaves, the others are filled up to the whole, and nothing else of the record moves', () => {
    for (const town of TOWNS) {
      const before = copy(town), sold = town.economicState.primaryExports.some((/** @type {string} */ x) => /^coal\b/i.test(x));
      if (sold) continue;
      const after = copy({ ...town, economicState: { ...town.economicState, incomeSources: [...town.economicState.incomeSources, row('Coal Sales')] } });
      settleIncomesToRecord(after);
      const rows = after.economicState.incomeSources;
      expect(rows.map((/** @type {any} */ r) => r.source), town._seed).not.toContain('Coal Sales');
      expect(rows.length).toBe(before.economicState.incomeSources.length);
      expect(rows.reduce((/** @type {number} */ n, /** @type {any} */ r) => n + r.percentage, 0)).toBe(100);
      expect(rows.find((/** @type {any} */ r) => r.isCriminal)?.percentage).toBe(before.economicState.incomeSources.find((/** @type {any} */ r) => r.isCriminal)?.percentage);
      delete after.economicState.incomeSources; delete before.economicState.incomeSources;
      expect(after).toEqual(before);
    }
  });
  test('a finished settlement is settled already', () => {
    const again = TOWNS.map((town) => { const one = copy(town); settleIncomesToRecord(one); return [town._seed, one.economicState.incomeSources]; });
    expect(again).toEqual(TOWNS.map((town) => [town._seed, town.economicState.incomeSources]));
  });
});

describe('the grain in store under a siege', () => {
  /** The bakers' and the millers' marks and the price of flour, worked again with so many months in store. @param {any} town @param {number} months */
  const worked = (town, months) => {
    const record = copy(town);
    record.economicState.foodSecurity.storageMonths = months;
    const quiet = generateFoodSecurity(town.tier, town.institutions, { ...standingConfigOf(town.config), _fortuneSeed: town._seed });
    const { goods } = settlePrices(record, quiet);
    return { there: goods.flour.there, steps: record.economicState.priceSteps, stopped: record.economicState.supplyMarks.filter((/** @type {any} */ m) => m.state === 'stopped' && m.wares.some((/** @type {string} */ w) => /grain|flour/.test(w))) };
  };
  test('it is counted while it lasts, so no baker stops for want of flour, and the price follows', () => {
    const besieged = TOWNS.filter((t) => t.config.stressTypes?.includes('under_siege'));
    expect(besieged.length).toBe(3);
    for (const town of besieged) {
      const none = worked(town, 0), nine = worked(town, 9);
      expect(nine.there, town._seed).toBeGreaterThan(none.there);
      expect(nine.stopped, town._seed).toEqual([]);
    }
  });
  test('where there is no siege it moves nothing', () => {
    const calm = TOWNS.filter((t) => !t.config.stressTypes?.includes('under_siege'));
    expect(calm.map((town) => [town._seed, worked(town, 12)])).toEqual(calm.map((town) => [town._seed, worked(town, 0)]));
  });
});

test('the length of the list of imports is the one the account of goods fills it to', () => {
  expect(Object.values(IMPORTS_LISTED)).toEqual([...GOODS_NUMBERS.listLengthBought]);
});
