/**
 * goodsAccount.test.js: THE ACCOUNT OF GOODS. The owner's cases on worlds of round numbers, then what must hold in every place:
 * always a word, the same twice, the order of institutions moves nothing, a maker who leaves never makes his ware cheaper, people
 * eat and keep warm first, a crisis' own wares cost more than in calm times.
 */
import { describe, expect, it } from 'vitest';
import { GOODS_NUMBERS, GOODS_TABLE } from '../../../src/data/goodsTable.js';
import { SUPPLY_RECIPES } from '../../../src/data/supplyRecipes.js';
import { PRICE_STEPS, priceRankOf } from '../../../src/domain/display/priceWords.js';
import { goodsAccountOf, goodsBalanceOf, goodsTermOf, oneWordUp, priceOfWare, priceStepsOf, stepOfPrice, workGoods } from '../../../src/domain/supply/goodsAccount.js';
import { goodsPlanOf, goodsTownOf, linesAskedBy, WARE_OF_GOOD, WARES } from '../../../src/domain/supply/goodsTownInputs.js';
import { drawnTowns, smallWorld } from '../../helpers/goodsTowns.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

const TOWNS = drawnTowns(120);
const step = (/** @type {any} */ account, /** @type {string} */ ware) => account.goods[ware].step;

describe('the owner\'s six rows, for a ware nobody can wait for and for one that can', () => {
  const rows = /** @type {const} */ ([
    ['makes all it needs', 1, false, 'usual'], ['makes all it needs, on a road', 1, true, 'usual'],
    ['makes half and buys half', 0.5, true, 'quarter_more'], ['makes none and buys all', 0, true, 'half_more'],
    ['makes half, no road', 0.5, false, 'double'], ['makes a third, no road', 1 / 3, false, 'triple'],
    ['makes a quarter, no road', 0.25, false, 'triple'], ['makes twice its need, no road', 2, false, 'half'],
  ]);
  it.each(rows.flatMap((row) => ['bread', 'tools'].map((ware) => /** @type {const} */ ([ware, ...row]))))('%s: %s', (ware, _told, own, road, word) => {
    const local = Math.min(1, own);
    const { open, none } = GOODS_NUMBERS.roads;
    const there = { local, brought: road ? 1 - local : 0, over: Math.max(0, own - 1) };
    expect(stepOfPrice(priceOfWare(ware, there, 1, (road ? open : none).carriage, road))).toBe(word);
  });
  it('a ware every place buys is at its usual price where a road is open, and triple where none is', () => {
    const usual = 1 + GOODS_NUMBERS.usuallyBought;
    expect(stepOfPrice(priceOfWare('salt', { local: 0, brought: 1, over: 0 }, usual, GOODS_NUMBERS.roads.open.carriage, true))).toBe('usual');
    expect(stepOfPrice(priceOfWare('salt', { local: 0, brought: 0, over: 0 }, usual, GOODS_NUMBERS.roads.none.carriage, false))).toBe('triple');
  });
});

describe('a place cut off, whose people need 100 of tools', () => {
  const forge = (/** @type {number} */ ore, /** @type {number} */ smiths) => workGoods(smallWorld({ people: { tools: 100 }, can: { tools: 100 * smiths, bar_iron: 100 }, land: { iron_ore: ore * 12, charcoal: 10000 } }));
  it('half its ore: ore, iron and tools all double; a second smithy changes nothing', () => {
    for (const smiths of [1, 2]) expect(['iron_ore', 'bar_iron', 'tools'].map((w) => step(forge(0.5, smiths), w))).toEqual(['double', 'double', 'double']);
  });
  it('smiths who manage a quarter: tools triple, iron half; no smith: tools triple', () => {
    expect([step(forge(1, 0.25), 'tools'), step(forge(1, 0.25), 'bar_iron'), step(forge(1, 0), 'tools')]).toEqual(['triple', 'half', 'triple']);
  });
  it('a second smithy with no more iron makes no more tools', () => {
    expect(forge(1, 2).goods.tools.made).toBeCloseTo(forge(1, 1).goods.tools.made, 6);
  });
});

describe('fuels stand in for one another: the forge needs 10, the people 20', () => {
  const place = (/** @type {number} */ coal, /** @type {number} */ charcoal, /** @type {number} */ open) => workGoods(smallWorld({ people: { tools: 100, coal: 10, charcoal: 10 }, can: { tools: 100 }, land: { coal, charcoal, bar_iron: 40 }, open }));
  const bought = (/** @type {any} */ a) => a.goods.coal.bought + a.goods.charcoal.bought;
  it('coal enough and charcoal short: nothing is bought, tools stay usual, charcoal costs more', () => {
    const a = place(30, 8, 1);
    expect(a.goods.coal.bought).toBe(0);
    expect(step(a, 'tools')).toBe('usual');
    expect(priceRankOf(step(a, 'charcoal'))).toBeGreaterThan(priceRankOf('usual'));
  });
  it('both short, enough together: nothing is bought, tools stay usual, both cost a quarter more', () => {
    const a = place(15, 15, 1);
    expect(bought(a)).toBeCloseTo(0, 6);
    expect(['tools', 'coal', 'charcoal'].map((w) => step(a, w))).toEqual(['usual', 'quarter_more', 'quarter_more']);
  });
  it('not enough together: on a road the gap alone is bought; without one the warm rooms come first and the forge gets 4 of 10', () => {
    expect(bought(place(12, 12, 1))).toBeCloseTo(6, 6);
    const shut = place(12, 12, 0);
    expect(shut.goods.tools.made).toBeCloseTo(40, 6);
    expect(step(shut, 'tools')).toBe('double');
  });
  it('for every maker the account still holds what was asked, what was there and what came from outside', () => {
    const [iron, fire] = place(12, 12, 1).inputs.tools;
    expect(iron.parts).toEqual([{ ware: 'bar_iron', asked: 40, there: 40, brought: 0 }]);
    const sum = (/** @type {'asked' | 'there' | 'brought'} */ k) => fire.parts.reduce((n, p) => n + p[k], 0);
    expect(sum('asked')).toBeCloseTo(10, 6);
    expect(sum('there')).toBeCloseTo(10, 6);
    expect(sum('brought')).toBeGreaterThan(0);
  });
});

describe('the words', () => {
  it('one word up is the same place in the next word, and triple stays', () => {
    expectNoSeedFailures(collectSeedFailures(PRICE_STEPS.map((_, at) => at), (at) => {
      for (const place of [0, 0.5, 0.999]) {
        const price = GOODS_NUMBERS.words[at] + place * (GOODS_NUMBERS.words[at + 1] - GOODS_NUMBERS.words[at]);
        expect(stepOfPrice(price)).toBe(PRICE_STEPS[at]);
        expect(stepOfPrice(oneWordUp(price))).toBe(PRICE_STEPS[Math.min(at + 1, PRICE_STEPS.length - 1)]);
      }
    }), 'every step');
  });
});

describe('in every place', () => {
  const CRISES = [[], ['under_siege'], ['famine'], ['wartime'], ['plague_onset', 'famine'], ['mass_migration'], ['monster_pressure', 'occupied']];
  const KNOWN = new Set(WARES);
  const everywhere = TOWNS.flatMap((town, n) => CRISES.map((crises) => ({ town: { ...town, crises }, n })));
  it('every ware has a price within its bounds, a word that fits it, and amounts that are numbers', () => {
    expectNoSeedFailures(collectSeedFailures(everywhere, ({ town }) => {
      const { goods } = goodsAccountOf(town);
      // one verdict a place: an `expect` for each ware and each rule was most of what this case took
      expect(WARES.filter((w) => {
        const { price, step: word, unknown: _u, cut: _c, root, pushes: _p, ...amounts } = goods[w];
        const within = price >= GOODS_NUMBERS.cheapest && price <= GOODS_NUMBERS.dearest;
        return !(within && word === stepOfPrice(price) && KNOWN.has(root) && Object.values(amounts).every((v) => Number.isFinite(v) && v >= 0));
      })).toEqual([]);
    }), 'places and crises');
  });
  it('the same place gives the same account, in whatever order its institutions stand in the record', () => {
    expectNoSeedFailures(collectSeedFailures(TOWNS.slice(0, 30), (town) => {
      const record = (/** @type {any[]} */ institutions) => ({ tier: ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'][town.size], institutions, config: { tradeRouteAccess: 'road' }, economicState: {} });
      const rows = town.houses.map((/** @type {any} */ h) => ({ name: h.name, catalogId: h.id }));
      const read = (/** @type {any[]} */ r) => priceStepsOf(goodsAccountOf(goodsTownOf(record(r), null)));
      expect(read([...rows].reverse())).toEqual(read(rows));
      expect(read(rows)).toEqual(read(rows));
    }), 'places');
  });
  it('a maker who leaves never makes his ware a word cheaper, and back again he changes nothing', () => {
    expectNoSeedFailures(collectSeedFailures(TOWNS.filter((_, n) => n % 3 === 0), (town) => {
      const whole = goodsAccountOf(town);
      for (const { id } of town.houses) {
        const wares = [...new Set((SUPPLY_RECIPES[id]?.makes || []).flatMap((g) => WARE_OF_GOOD.get(g) ?? []))];
        if (!wares.length) continue;
        const without = goodsAccountOf({ ...town, houses: town.houses.filter((/** @type {any} */ h) => h.id !== id) });
        for (const w of wares) expect(priceRankOf(step(without, w)), `${id}: ${w}`).toBeGreaterThanOrEqual(priceRankOf(step(whole, w)));
      }
    }), 'places');
  });
  it('people eat and keep warm before anybody works, and where a ware can wait all get the same part', () => {
    expectNoSeedFailures(collectSeedFailures(drawnTowns(60, { road: 'none' }), (town) => {
      const { goods, asks, plan } = goodsAccountOf(town);
      for (const { parts } of asks) {
        for (const { ware, asked, there } of parts) {
          if (!(asked > 0)) continue;
          if (GOODS_TABLE[ware].wait) expect(there / asked).toBeCloseTo(goods[ware].there, 6);
          else if (there > 1e-6) expect(goods[ware].made + goods[ware].home).toBeGreaterThanOrEqual(plan.people[ware] - 1e-6);
        }
      }
    }), 'places cut off');
  });
  it('what an institution asks for is held line by line, and never more is there than it asked', () => {
    expectNoSeedFailures(collectSeedFailures(TOWNS, (town) => {
      const { asks } = goodsAccountOf(town);
      for (const { id } of town.houses) expect(asks.filter((a) => a.house === id).length, id).toBeGreaterThanOrEqual(linesAskedBy(id).length);
      for (const { parts } of asks) for (const { asked, there, brought } of parts) { expect(there).toBeLessThanOrEqual(asked + 1e-9); expect(brought).toBeLessThanOrEqual(there + 1e-9); }
    }), 'places');
  });
  it('every ware a crisis is told to raise costs more than in calm times', () => {
    /** @type {Record<string, string[]>} */
    const told = {
      under_siege: ['grain', 'flour', 'bread', 'meat', 'fish', 'salt', 'firewood'], famine: ['grain', 'flour', 'bread', 'meat', 'fish', 'cheese'], plague_onset: ['herbs', 'herbal_remedies', 'linen'],
      mass_migration: ['grain', 'flour', 'bread', 'meat', 'fish', 'cheese', 'firewood'], monster_pressure: ['arms'], occupied: ['grain', 'bread', 'meat', 'ale'], wartime: ['bar_iron', 'arms', 'tools', 'herbs', 'linen'],
    };
    expectNoSeedFailures(collectSeedFailures(TOWNS.flatMap((town) => Object.keys(told).map((c) => ({ town, c }))), ({ town, c }) => {
      const calm = goodsAccountOf(town);
      const then = goodsAccountOf({ ...town, crises: [c] });
      for (const w of told[c]) if (!then.goods[w].unknown) expect(step(then, w) === 'triple' || priceRankOf(step(then, w)) > priceRankOf(step(calm, w)), `${c}: ${w}`).toBe(true);
    }), 'places and crises');
  });
  it('the balance is a number, and a place that loses its road is not richer for it', () => {
    expectNoSeedFailures(collectSeedFailures(drawnTowns(60, { road: 'open' }), (town) => {
      const open = goodsBalanceOf(town).balance;
      expect(Number.isFinite(open)).toBe(true);
      expect(goodsBalanceOf({ ...town, road: 'none' }).balance).toBeLessThanOrEqual(open + 1e-6);
    }), 'places');
  });
  it('is worth at most a step of prosperity either way beside the shift of the size, more where more is sold, and the same in a crisis', () => {
    expect(GOODS_NUMBERS.balanceMiddle).toHaveLength(6);
    expect(GOODS_NUMBERS.balanceHalfWidth.every((w) => w > 0)).toBe(true);
    const worth = TOWNS.map((town) => ({ size: town.size, balance: goodsBalanceOf(town).balance, term: goodsTermOf(town) }));
    const { balanceShift } = GOODS_NUMBERS;
    expect(worth.every(({ size, term }) => Math.abs(term - balanceShift[size]) <= 1 + 1e-9)).toBe(true);
    expect(balanceShift.map((shift, size) => (size < 2 ? shift < 0 : shift === 0)), 'only the smallest places turn less of it into wealth').toEqual(Array(6).fill(true));
    expect([worth.some(({ term }) => term > 0), worth.some(({ term }) => term < 0)], 'positive control').toEqual([true, true]);
    for (const a of worth) for (const b of worth) if (a.size === b.size && a.balance > b.balance) expect(a.term).toBeGreaterThanOrEqual(b.term);
    expectNoSeedFailures(collectSeedFailures(TOWNS, (town) => expect(goodsTermOf({ ...town, crises: ['under_siege'] })).toBeCloseTo(goodsTermOf(town), 9)), 'places');
  });
});

describe('places where a price once stood on the wrong side', () => {
  const dearer = (/** @type {any} */ a, /** @type {string} */ w) => priceRankOf(step(a, w)) - priceRankOf('usual');
  /** A place as `goodsTownOf` reads it. @param {any} given @returns {any} */
  const placeOf = ({ grown = 100, ...given }) => {
    const food = { need: 100, grown, carried: 0, magic: 0, surplus: false };
    return { size: 3, houses: [], grounds: {}, road: 'open', siegeRoad: 'none', food, quietFood: food, crises: [], direction: null, ...given };
  };
  it('a potter burns fuel from outside where the wood here is taken for warm rooms', () => {
    const a = workGoods(smallWorld({ people: { pottery: 100 }, asks: [{ any: ['firewood', 'peat', 'coal', 'charcoal'], amount: 50, first: true, house: '' }], can: { pottery: 100 }, land: { clay: 100, firewood: 20 }, open: 1 }));
    expect(a.goods.pottery.made).toBeCloseTo(100, 6);
    expect(dearer(a, 'pottery')).toBeLessThanOrEqual(1);
  });
  it('a siege makes no ware cheaper that isn\'t made here in full', () => {
    expectNoSeedFailures(collectSeedFailures(TOWNS, (town) => {
      const calm = goodsAccountOf(town).goods;
      const besieged = goodsAccountOf({ ...town, crises: ['under_siege'] }).goods;
      for (const w of WARES) if (besieged[w].local < 1 - 1e-6 && !besieged[w].unknown) expect(besieged[w].price, w).toBeGreaterThanOrEqual(calm[w].price - 1e-9);
    }), 'places');
  });
  it('where grain is short, flour and ale are too, though small places grind and brew at home', () => {
    const goods = goodsAccountOf(placeOf({ size: 2, road: 'none', grown: 40 }));
    for (const w of ['grain', 'flour', 'ale']) expect(dearer(goods, w), w).toBeGreaterThan(0);
  });
  it('a war in a town with its own mine, smelter and smiths: iron at most a quarter more, weapons dearer but not triple', () => {
    const town = placeOf({ houses: ['mine', 'smelter', 'blacksmith'].map((id) => ({ id, name: id })), grounds: { iron_deposits: 'sound', managed_forest: 'sound', coal_deposits: 'sound' }, crises: ['wartime'] });
    const a = goodsAccountOf(town);
    const calm = goodsAccountOf({ ...town, crises: [] });
    expect(a.goods.bar_iron.made).toBeGreaterThan(0);
    expect(dearer(a, 'bar_iron')).toBeLessThanOrEqual(1);
    expect(dearer(a, 'arms')).toBeGreaterThan(dearer(calm, 'arms'));
    expect(step(a, 'arms')).not.toBe('triple');
  });
  it('a little trade by sea makes nothing dearer than none at all', () => {
    const besieged = (/** @type {number} */ open) => workGoods(smallWorld({ people: { tools: 100, glassware: 50 }, asks: [{ any: ['firewood', 'coal', 'charcoal'], amount: 10, first: true, house: '' }],
      can: { tools: 100, glassware: 50, bar_iron: 40 }, land: { iron_ore: 12, glass_sand: 5, coal: 15 }, open, carriage: 2.4 }));
    for (const w of ['bar_iron', 'tools', 'glassware']) expect(besieged(0.3).goods[w].price, w).toBeLessThanOrEqual(besieged(0).goods[w].price + 1e-6);
  });
  it('butchers who leave don\'t make meat cheaper where game is at hand', () => {
    const meat = (/** @type {number} */ butchers) => workGoods(smallWorld({ people: { meat: 100 }, can: { meat: butchers }, land: { meat: 95 }, open: 0.6, carriage: 2 })).goods.meat.price;
    expect(meat(0)).toBeGreaterThanOrEqual(meat(40) - 1e-9);
  });
});

describe('reading the record', () => {
  const town = { tier: 'town', institutions: [{ name: 'Smelter', catalogId: 'smelter' }], config: { tradeRouteAccess: 'road' }, economicState: {} };
  const roadOf = (/** @type {any} */ s) => goodsPlanOf(goodsTownOf(s, null)).open;
  it('no food record, or no need: grain is at its usual price', () => {
    for (const foodSecurity of [undefined, {}, { dailyNeed: 0, dailyProduction: 5 }]) expect(step(goodsAccountOf(goodsTownOf({ ...town, economicState: { foodSecurity } }, undefined)), 'grain')).toBe('usual');
  });
  it('an unknown size reads as a village and an unknown road as an open one', () => {
    expect(goodsTownOf({ ...town, tier: 'hollow', config: {} }, null)).toMatchObject({ size: 2, road: 'open' });
  });
  it('the road follows the record: isolated, a mountain pass, a port in a siege, trade by magic', () => {
    const with_ = (/** @type {any} */ config, /** @type {string[]} */ ids = []) => ({ ...town, config, institutions: ids.map((catalogId) => ({ name: catalogId, catalogId })) });
    const { roads } = GOODS_NUMBERS;
    expect(roadOf(with_({ tradeRouteAccess: 'isolated' }))).toBe(roads.minor.fills);
    expect(roadOf({ ...with_({ tradeRouteAccess: 'isolated' }), tier: 'thorp' })).toBe(0);
    expect(roadOf(with_({ tradeRouteAccess: 'isolated' }, ['teleportation_circle']))).toBe(roads.magic.fills);
    expect(roadOf(with_({ tradeRouteAccess: 'isolated', magicExists: false }, ['teleportation_circle']))).toBe(roads.minor.fills);
    expect(roadOf(with_({ tradeRouteAccess: 'mountain_pass' }))).toBe(roads.mountain_pass.fills);
    expect(roadOf(with_({ tradeRouteAccess: 'port', stressTypes: ['under_siege'] }))).toBe(roads.siege_sea.fills);
    expect(roadOf(with_({ tradeRouteAccess: 'road', stressTypes: ['under_siege'] }))).toBe(0);
  });
  it('an institution that is not at work, or a maker\'s own, counts for nothing; one a maker renamed counts as what it is', () => {
    const rows = [{ name: 'The Red Anvil', catalogId: 'blacksmith' }, { name: 'Smelter', status: 'destroyed' }, { name: 'Bakers (5-15)', custom: true }];
    expect(goodsTownOf({ ...town, institutions: rows }, null).houses.map((h) => h.id)).toEqual(['blacksmith']);
    expect(goodsTownOf({ ...town, institutions: rows }, null).houses[0].name).not.toBe('The Red Anvil');
  });
});
