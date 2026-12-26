/**
 * tests/domain/coherence/round2TradeGoods.test.js: WHAT IS SOLD COMES OUT OF A SOURCE THAT STILL GIVES IT, AND A TRADE LIST SAYS WHAT IS SO TODAY
 * (docs/chair/2026-12-25/round-2/trade.md, 2, 3, 16 and 17).
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { exportsAsPrinted } from '../../../src/domain/display/tradeListDisplay.js';
import { exportTail, exportToday, importsTooFew } from '../../../src/domain/display/tradeToday.js';
import { goodsOfNeedBroughtIn } from '../../../src/domain/facts/needNotBroughtIn.js';
import { GOODS_TABLE } from '../../../src/data/goodsTable.js';
import { SUPPLY_GROUNDS } from '../../../src/data/supplyRecipes.js';
import { WARE_OF_GOOD } from '../../../src/domain/supply/goodsTownInputs.js';
import { sourceGoneOf } from '../../../src/domain/supply/sourceGone.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { button } from '../../helpers/round2Trade.js';

/** A place with these grounds, some of them worked out. @param {string[]} grounds @param {string[]} [spent] @param {any} [more] */
const place = (grounds, spent = [], more = {}) => ({ config: { nearbyResources: grounds, nearbyResourcesDepleted: spent }, institutions: [], economicState: { activeChains: [], primaryExports: [], primaryImports: [], localProduction: [] }, ...more });
const gone = (/** @type {any} */ town, /** @type {string} */ label, /** @type {{ failed?: string[], failedFood?: string[], arriving?: string[], sold?: boolean }} */ { failed = [], failedFood = [], arriving = [], sold = true } = {}) => sourceGoneOf(town, label, { failed, failedFood, arriving, sold });

describe('a source that gives nothing', () => {
  test('what the land gave, and what falls away beside it, leaves with the ground', () => {
    const spent = place(['grazing_land'], ['grazing_land']);
    expect(['Raw wool', 'Livestock', 'Raw hides', 'Tallow'].map((label) => gone(spent, label))).toEqual([true, true, true, true]);
    expect(['Raw wool', 'Livestock', 'Raw hides', 'Tallow'].map((label) => gone(place(['grazing_land']), label))).toEqual([false, false, false, false]);
  });
  test('another ground that gives the same, or a good of no ground here, stands', () => {
    expect(gone(place(['fishing_grounds', 'river_fish'], ['river_fish']), 'Fish')).toBe(false);
    expect(gone(place(['grazing_land'], ['grazing_land']), 'Salt')).toBe(false);
  });
  test('food kept for later is not sold where a famine failed what it is kept from', () => {
    expect(gone(place(['fishing_grounds']), 'Preserved foods', { failed: ['fishing_grounds'], failedFood: ['fish'] })).toBe(true);
    expect(gone(place(['fishing_grounds']), 'Preserved foods')).toBe(false);
  });
  test('game goes with the hunting ground, and not with the herds', () => {
    const both = ['grazing_land', 'hunting_grounds'], herds = { failed: ['grazing_land'], failedFood: ['livestock', 'dairy'] };
    expect([gone(place(both), 'Game meat', herds), gone(place(both), 'Livestock', herds), gone(place(both, ['grazing_land']), 'Game meat')]).toEqual([false, true, false]);
    expect([gone(place(both, ['hunting_grounds']), 'Game meat'), gone(place(both, ['hunting_grounds']), 'Livestock'), gone(place(both, both), 'Game meat')]).toEqual([true, false, true]);
  });
  test('a ware with a ground of its own and a stuff it is made of is not gone while either gives it', () => {
    const grounds = Object.keys(SUPPLY_GROUNDS), gives = (/** @type {string} */ ware) => grounds.filter((key) => SUPPLY_GROUNDS[key].gives.some((good) => WARE_OF_GOOD.get(good) === ware));
    const two = Object.keys(GOODS_TABLE).filter((ware) => (GOODS_TABLE[ware].of ?? []).length && gives(ware).length);
    expect(two.length).toBeGreaterThan(0);
    for (const ware of two) {
      const own = gives(ware), stuff = (GOODS_TABLE[ware].of ?? []).flatMap(({ any }) => any.flatMap(gives)), both = [...new Set([...own, ...stuff])], name = ware.replace(/_/g, ' ');
      expect([ware, gone(place(both, stuff.filter((key) => !own.includes(key))), name), gone(place(both, own.filter((key) => !stuff.includes(key))), name), gone(place(both, both), name)]).toEqual([ware, false, false, true]);
    }
  });
  test('a floodplain whose grain a famine failed keeps its herds, and what is made of them', () => {
    const famine = { failed: ['fertile_floodplain'], failedFood: ['grain', 'flour'] }, plain = place(['fertile_floodplain']);
    expect(['Livestock', 'Meat', 'Tallow', 'Preserved foods', 'Grain'].map((label) => gone(plain, label, famine))).toEqual([false, false, false, false, true]);
    expect(['Livestock', 'Meat', 'Grain'].map((label) => gone(place(['fertile_floodplain'], ['fertile_floodplain']), label))).toEqual([true, true, true]);
  });
  test('what is made of a good goes on where that good is brought in', () => {
    const spent = place(['grazing_land'], ['grazing_land']);
    expect(gone(spent, 'Cloth', { arriving: ['Wool'] })).toBe(false);
  });
});

test('a want names only the goods of its label that are brought in, each inside a longer line too (trade 16)', () => {
  const brought = (/** @type {string} */ label, /** @type {string[]} */ primaryImports, /** @type {string[]} */ localProduction = []) => goodsOfNeedBroughtIn({ economicState: { primaryImports, localProduction } }, label);
  expect(brought('Stone + iron + grain', ['Iron (weapons)', 'Cut stone and masonry'])).toEqual(['Stone', 'iron']);
  expect(brought('Livestock + game', ['Game and hides (local hunting grounds exhausted)', 'Wool'])).toEqual(['game']);
  expect(brought('Livestock + game', ['Wool, dairy, and livestock (local alpine pasture depleted)'])).toEqual(['Livestock']);
  expect(brought('Wool + flax', ['Grain', 'Quality iron tools'])).toEqual([]);
  expect(brought('Iron', ['Salt'])).toEqual(['Iron']);
  expect(brought('Iron', ['Salt'], ['iron'])).toEqual([]);
});

describe('the lists as they stand today', () => {
  /** @type {any} */ let siege, calm;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    const born = (/** @type {string} */ seed, /** @type {string} */ size, /** @type {string | null} */ crisis) => JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig(button(size, crisis)), null, { seed, customContent: {} })));
    siege = born('r2t-town-under_siege-0', 'town', 'under_siege'); calm = born('r2t-town-calm-3', 'town', null);
  }, 60000);
  test('under a siege an export stays on the list and bears its mark; in calm none does', () => {
    const sold = exportsAsPrinted(siege);
    expect(sold.length).toBeGreaterThan(0);
    expect(sold.filter((raw) => !/naval/i.test(raw)).every((raw) => exportToday(siege, raw) === 'stopped' && exportTail(siege, raw) === ' (stopped)')).toBe(true);
    expect(exportsAsPrinted(calm).map((raw) => exportTail(calm, raw))).toEqual(exportsAsPrinted(calm).map(() => ''));
  });
  test('an import that a house is short of is told, and no other', () => {
    const at = (/** @type {any[]} */ supplyMarks) => place([], [], { institutions: [{ name: 'Smiths' }], economicState: { supplyMarks } }); // 2026-12-26: a mark speaks for an institution that stands
    expect(importsTooFew(at([{ house: 'Smiths', state: 'short', wares: ['bar_iron'] }]), ['Iron', 'Salt'])).toEqual(['Iron']);
    expect(importsTooFew(at([{ house: 'Smiths', state: 'bought', wares: ['bar_iron'] }]), ['Iron', 'Salt'])).toEqual([]);
    expect(importsTooFew(at([]), ['Iron'])).toEqual([]);
  });
});
