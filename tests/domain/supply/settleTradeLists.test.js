/**
 * settleTradeLists.test.js: what a settlement sells and buys, settled by its account of goods (domain/supply/settleTradeLists.js).
 *   by hand     a ware left over, lacking, dear, on both lists; what is never touched; the maker's own; no road
 *   everywhere  settled lists settle to themselves, no ware is on both, nothing dear is sold, no list grows past its length
 */
import { describe, expect, it } from 'vitest';
import { GOODS_NUMBERS } from '../../../src/data/goodsTable.js';
import { stepOfPrice, goodsAccountOf } from '../../../src/domain/supply/goodsAccount.js';
import { WARE_OF_GOOD, WARES } from '../../../src/domain/supply/goodsTownInputs.js';
import { goodsOfListName } from '../../../src/domain/supply/listNameGoods.js';
import { idleWares, settleTradeLists } from '../../../src/domain/supply/settleTradeLists.js';
import { drawnTowns } from '../../helpers/goodsTowns.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

/** An account in which nothing is left over and nothing lacks, but for what is given. @param {Record<string, any>} given @param {any} [plan] @returns {any} */
const accountOf = (given, plan = {}) => ({
  plan: { size: 3, open: 1, ...plan },
  goods: Object.fromEntries(WARES.map((w) => [w, { demand: 10, sold: 0, bought: 0, lacking: 0, over: 0, plain: 1, price: 1, unknown: false, ...given[w] }])),
});
const over = (/** @type {number} */ sold, more = {}) => ({ sold, over: sold / 10, ...more });
const lacking = (/** @type {number} */ points) => ({ lacking: points, bought: points });
const settled = (/** @type {string[]} */ exports, /** @type {string[]} */ imports, /** @type {any} */ account, /** @type {any} */ own) => settleTradeLists({ exports, imports }, account, own);

describe('by hand', () => {
  it('a line sold stays where something of it is left over, and one bought where something is lacking', () => {
    const account = accountOf({ cloth: over(2), leather: over(0.5), salt: lacking(3), paper: lacking(0.3) });
    expect(settled(['Cloth', 'Leather', 'Rope'], ['Salt', 'Paper', 'Honey'], account)).toEqual({ exports: ['Cloth'], imports: ['Salt'] });
  });
  it('what is sold is bought no longer', () => {
    expect(settled(['Cloth'], ['Cloth'], accountOf({ cloth: over(2, { lacking: 2 }) }))).toEqual({ exports: ['Cloth'], imports: [] });
  });
  it('nobody sells what is dear at home; what only a crisis makes dear is sold still', () => {
    expect(settled(['Coal', 'Arms'], [], accountOf({ coal: over(3, { plain: 1.6, price: 1.6 }), arms: over(3, { plain: 1, price: 2 }) })).exports).toEqual(['Arms']);
  });
  it('grain is sold where the food record offers a surplus, and bought as it has it', () => {
    expect(settled(['Grain surplus'], [], accountOf({ grain: over(0.1) })).exports).toEqual(['Grain surplus']);
    expect(settled(['Grain surplus'], ['Grain'], accountOf({}))).toEqual({ exports: [], imports: ['Grain'] });
  });
  it('what is missing joins, the biggest first, up to the length of the size', () => {
    const account = accountOf({ grain: over(20), wool: over(3), tools: over(1), salt: lacking(5), gems: lacking(1), rope: over(0.1), honey: lacking(0.05) });
    expect(settled([], [], account)).toEqual({ exports: ['Grain surplus', 'Raw wool', 'Tools'], imports: ['Salt', 'Gemstones'] });
    const small = accountOf(Object.fromEntries(WARES.map((w, i) => [w, i % 2 ? over(5) : lacking(5)])), { size: 0 });
    const lists = settled([], [], small);
    expect([lists.exports.length, lists.imports.length]).toEqual([GOODS_NUMBERS.listLengthSold[0], GOODS_NUMBERS.listLengthBought[0]]);
  });
  it('never touched: goods that pass through, services, words that name no ware, luxuries bought', () => {
    const exports = ['Salt (transit)', 'Religious services', 'Something of our own', 'Iron ore (local mines exhausted)'];
    const imports = ['Luxury textiles and exotic goods', 'Silk and spices', 'Something of our own', 'Iron ore (local mines exhausted)'];
    expect(settled(exports, [], accountOf({}))).toEqual({ exports, imports: [] });
    expect(settled([], imports, accountOf({}))).toEqual({ exports: [], imports });
  });
  it('what the maker put there stays, and what he struck out never joins', () => {
    const own = { sold: (/** @type {string} */ l) => l === 'Rope', bought: (/** @type {string} */ l) => l === 'Honey', struck: ['Raw wool', 'Salt'] };
    expect(settled(['Rope'], ['Honey'], accountOf({ wool: over(3), salt: lacking(5) }), own)).toEqual({ exports: ['Rope'], imports: ['Honey'] });
  });
  it('a line that names its cause and one a power wants stay without a shortage, and leave where the ware is sold', () => {
    const imports = ['Salt (local salt flats exhausted)', 'Paper'];
    const own = { wanted: (/** @type {string} */ l) => l === 'Paper' };
    expect(settled([], imports, accountOf({}), own).imports).toEqual(imports);
    expect(settled(['Salt', 'Books', 'Paper'], imports, accountOf({ salt: over(3), paper: over(3) }), own)).toEqual({ exports: ['Salt', 'Paper'], imports: [] });
  });
  it('a place that feeds itself buys no grain on the road once its lists are settled; what a power wants, and a good of grain and something else, stay', () => {
    const imports = ['Grain (a little, beside its own harvest)', 'Bulk grain (local grain fields depleted)', 'Salt'], account = accountOf({ salt: lacking(5) });
    expect(settled([], imports, account).imports).toEqual(imports);
    expect(settled([], imports, account, { feedsItself: true }).imports).toEqual(['Salt']);
    expect(settled([], imports, account, { feedsItself: true, fill: false }).imports).toEqual(imports);
    expect(settled([], ['Grain', 'Salted beef and grain'], account, { feedsItself: true, wanted: (/** @type {string} */ l) => l === 'Grain' }).imports).toEqual(['Grain', 'Salted beef and grain', 'Salt']);
  });
  it('a rich place from a town up buys luxuries, once, and not where the maker struck them out', () => {
    const luxuries = 'Luxury textiles and exotic goods', rich = { rich: true };
    expect(settled([], [], accountOf({}), rich).imports).toEqual([luxuries]);
    expect(settled([], [], accountOf({})).imports).toEqual([]);
    expect(settled([], [], accountOf({}, { size: 2 }), rich).imports).toEqual([]);
    expect(settled([], [], accountOf({}, { open: 0 }), rich).imports).toEqual([]);
    expect(settled([], ['Fine furs and pelts'], accountOf({}), rich).imports).toEqual(['Fine furs and pelts']);
    expect(settled([], [], accountOf({}), { ...rich, struck: [luxuries] }).imports).toEqual([]);
    expect(settled([], [], accountOf({}), { ...rich, fill: false }).imports).toEqual([]);
  });
  it('nothing joins where a later step still adds to the lists', () => {
    expect(settled(['Rope'], [], accountOf({ wool: over(3), salt: lacking(5) }), { fill: false })).toEqual({ exports: [], imports: [] });
  });
  it('a list that has a word for a good gets no second one', () => {
    expect(settled([], ['Coal and fuel (local seams exhausted)'], accountOf({ firewood: lacking(9), salt: lacking(2) })).imports).toEqual(['Coal and fuel (local seams exhausted)', 'Salt']);
  });
  it('what only a stopped line makes is not sold, neither kept nor added; the maker\'s own stays', () => {
    const account = accountOf({ herbal_remedies: over(4), honey: over(2) }), unmade = (/** @type {string} */ label) => /remed/i.test(label);
    expect(settled(['Herbal remedies'], [], account).exports).toEqual(['Herbal remedies', 'Honey']);
    expect(settled(['Herbal remedies'], [], account, { unmade }).exports).toEqual(['Honey']);
    expect(settled(['Herbal remedies'], [], account, { unmade, sold: () => true }).exports).toEqual(['Herbal remedies', 'Honey']);
  });
  it('a ware that only a ground nobody works gives does not start to be sold; one that is sold already stays', () => {
    const chain = (/** @type {string} */ status) => ({ config: { nearbyResources: ['stone_quarry'] },
      economicState: { activeChains: [{ chainId: 'stone', resourceInputKey: 'stone_quarry', resourceInputAvailable: true, status }] } });
    const account = { ...accountOf({ stone: over(4) }) };
    account.plan = { ...account.plan, makes: {} };
    expect(idleWares(chain('running'), account)).toEqual([]);
    const idle = idleWares(chain('unexploited'), account);
    expect(idle).toContain('stone');
    expect(settled([], [], account, { idle }).exports).toEqual([]);
    expect(settled(['Stone'], [], account, { idle }).exports).toEqual(['Stone']);
  });
  it('a place without a road keeps its lists, but for what is dear in it', () => {
    const account = accountOf({ cloth: { plain: 2 }, salt: lacking(5), wool: over(4) }, { open: 0 });
    expect(settled(['Cloth', 'Leather'], ['Honey'], account)).toEqual({ exports: ['Leather'], imports: ['Honey'] });
  });
});

describe('everywhere', () => {
  const waresOf = (/** @type {string} */ label) => (goodsOfListName(label) || []).flatMap((good) => WARE_OF_GOOD.get(good) ?? []);
  const PLACES = [...drawnTowns(120), ...drawnTowns(40, { crises: ['under_siege'] }), ...drawnTowns(40, { crises: ['wartime'] }), ...drawnTowns(40, { crises: ['famine'] })];
  it('settled lists settle to themselves; no ware is on both, none is dear and sold, and none is longer than its size allows', () => {
    let lines = 0;
    expectNoSeedFailures(collectSeedFailures(PLACES, (town) => {
      const account = goodsAccountOf(town);
      const once = settled(['Tools', 'Fine textiles', 'Raw wool'], ['Salt', 'Tools', 'Paper'], account);
      expect(settled(once.exports, once.imports, account)).toEqual(once);
      if (!account.plan.open) return;
      const sold = once.exports.flatMap(waresOf);
      lines += sold.length;
      expect(once.imports.flatMap(waresOf).filter((w) => sold.includes(w))).toEqual([]);
      for (const label of once.exports) expect(waresOf(label).some((w) => ['half', 'quarter_less', 'usual', 'quarter_more'].includes(stepOfPrice(account.goods[w].plain))), label).toBe(true);
      expect(once.exports.length).toBeLessThanOrEqual(Math.max(3, GOODS_NUMBERS.listLengthSold[town.size]));
      expect(once.imports.length).toBeLessThanOrEqual(Math.max(3, GOODS_NUMBERS.listLengthBought[town.size]));
    }), 'places');
    expect(lines, 'positive control').toBeGreaterThan(100);
  });
});
