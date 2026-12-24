/**
 * supplyMarks.test.js: what an institution lacks (domain/supply/supplyMarks.js), read from the account of goods.
 *   the smithy     with ore and a smelter here, on an open road, cut off, in a war
 *   the others     mills and bakers in a famine, a mine on a used-up ground, those whose work goes on
 *   the lines      what a line of supply lacks is what its own institutions lack of its own wares, and its status says the same
 */
import { describe, expect, it } from 'vitest';
import { GOODS_NUMBERS } from '../../../src/data/goodsTable.js';
import { goodsAccountOf } from '../../../src/domain/supply/goodsAccount.js';
import { WARES } from '../../../src/domain/supply/goodsTownInputs.js';
import { lacksByHouse, settleLineSupply, supplyMarksOf } from '../../../src/domain/supply/supplyMarks.js';
import { drawnTowns } from '../../helpers/goodsTowns.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

/** A town as `goodsTownOf` reads it. @param {string[]} houses @param {any} [given] @returns {any} */
function town(houses, { grown = 100, grounds = {}, ...given } = {}) {
  const food = { need: 100, grown, carried: 0, magic: 0, surplus: false };
  return { size: 3, houses: houses.map((id) => ({ id, name: id, shown: id })), grounds: { managed_forest: 'sound', coal_deposits: 'sound', ...grounds }, road: 'open', siegeRoad: 'none', food, quietFood: food, crises: [], direction: null, ...given };
}
/** The stored rows of such a town, by institution. @param {any} place */
const marksOf = (place) => Object.fromEntries(supplyMarksOf(lacksByHouse(goodsAccountOf(place), place), { institutions: place.houses.map((/** @type {any} */ h) => ({ name: h.shown })) })
  .map(({ house, state, wares }) => [house, [state, ...wares]]));

describe('a smithy', () => {
  const ALL = ['mine', 'smelter', 'blacksmith'];
  it('with the ore, the coal and a smelter here: nothing to say, road or none', () => {
    for (const road of ['open', 'none']) expect(marksOf(town(ALL, { road, grounds: { iron_deposits: 'sound' } })), road).toEqual({});
  });
  it('without ore, on an open road: its iron comes from outside', () => {
    expect(marksOf(town(['mine', 'blacksmith']))).toEqual({ blacksmith: ['bought', 'bar_iron'] });
  });
  it('with its iron from here and only its charcoal from outside: nothing to say', () => {
    const place = town(ALL, { grounds: { iron_deposits: 'sound' } });
    const cold = { ...place, grounds: { iron_deposits: 'sound' } };
    expect(goodsAccountOf(cold).goods.charcoal.from, 'positive control').toBeGreaterThan(0.9);
    expect(marksOf(cold)).toEqual({});
  });
  it('cut off, with ore enough for a part of the work: short', () => {
    expect(marksOf(town(ALL, { road: 'none', grounds: { iron_deposits: 'spent' } }))).toEqual({ smelter: ['short', 'iron_ore'], blacksmith: ['short', 'bar_iron'] });
  });
  it('cut off without any: stopped', () => {
    expect(marksOf(town(['mine', 'blacksmith'], { road: 'none' }))).toEqual({ blacksmith: ['stopped', 'bar_iron'] });
  });
  it('in a war: short of iron, though what there is comes from outside', () => {
    expect(marksOf(town(['mine', 'blacksmith'], { crises: ['wartime'] }))).toEqual({ blacksmith: ['short', 'bar_iron'] });
  });
  it('two on the roster under one name are one row, and a renamed one has the name it is given', () => {
    const place = town(['mine', 'blacksmith', 'blacksmith']);
    expect(Object.keys(marksOf(place))).toEqual(['blacksmith']);
    place.houses[1] = { ...place.houses[1], shown: 'The Red Forge' };
    expect(marksOf(place)).toEqual({ blacksmith: ['bought', 'bar_iron'], 'The Red Forge': ['bought', 'bar_iron'] });
  });
});

describe('the others', () => {
  it('mills are short of grain in a famine, and bakers of flour; with a full harvest nothing is', () => {
    expect(marksOf(town(['mills_2_5', 'bakers_5_15', 'charcoal_burner'], { grown: 50 }))).toMatchObject({ mills_2_5: ['short', 'grain'], bakers_5_15: ['short', 'flour'] });
    expect(marksOf(town(['mills_2_5']))).toEqual({});
  });
  it('a mine is short where every ground it could work is used up and the ore is wanting, and never where one still gives', () => {
    const mine = (/** @type {any} */ grounds, road = 'none') => marksOf({ ...town(['mine', 'smelter', 'blacksmith', 'charcoal_burner'], { road }), grounds: { managed_forest: 'sound', ...grounds } }).mine;
    expect(mine({ iron_deposits: 'spent' })).toEqual(['short', 'iron_ore']);
    for (const grounds of [{}, { iron_deposits: 'sound' }, { iron_deposits: 'spent', coal_deposits: 'sound' }]) expect(mine(grounds)).toBeUndefined();
  });
  it('one whose ground is used up lives by the road where most of its good comes by it, and lacks nothing where enough is still won here', () => {
    const quarry = (/** @type {string} */ road, /** @type {string[]} */ more = []) => marksOf({ ...town(['stone_quarry', ...more], { road }), grounds: { stone_quarry: 'spent' } }).stone_quarry;
    expect(quarry('open')).toEqual(['bought', 'stone']);
    expect(quarry('none', ['stonemason', 'town_walls'])).toEqual(['short', 'stone']);
    expect(marksOf({ ...town(['mine']), grounds: { iron_deposits: 'half' } })).toEqual({});
  });
  it('walls, a militia, a town hall and a midwife go on without: short, never stopped', () => {
    const marks = marksOf(town(['town_walls', 'citizen_militia', 'town_hall', 'midwife'], { road: 'none' }));
    expect(Object.keys(marks)).toHaveLength(4);
    expect(new Set(Object.values(marks).map(([state]) => state))).toEqual(new Set(['short']));
  });
  it('and where all of it comes by an open road, nobody says they live by it', () => {
    expect(marksOf(town(['town_walls', 'citizen_militia', 'town_hall', 'midwife']))).toEqual({});
  });
  it('craft guilds stand for many crafts: none of their wares stops them', () => {
    expect(marksOf(town(['craft_guilds_30_80'], { road: 'none' })).craft_guilds_30_80[0]).toBe('short');
  });
});

describe('in every place', () => {
  it('a row names one to three wares of the table, in the table\'s order, and an institution that is here', () => {
    expectNoSeedFailures(collectSeedFailures([...drawnTowns(120), ...drawnTowns(60, { crises: ['under_siege'] }), ...drawnTowns(60, { crises: ['famine'] })], (place) => {
      const rows = supplyMarksOf(lacksByHouse(goodsAccountOf(place), place), { institutions: place.houses });
      expect(new Set(rows.map(({ house }) => house)).size).toBe(rows.length);
      for (const { house, state, wares, ...rest } of rows) {
        expect(place.houses.some((/** @type {any} */ h) => h.name === house), house).toBe(true);
        expect(['stopped', 'short', 'bought']).toContain(state);
        expect(wares.length > 0 && wares.length <= GOODS_NUMBERS.waresNamed, house).toBe(true);
        expect(wares.map((w) => WARES.indexOf(w))).toEqual(wares.map((w) => WARES.indexOf(w)).filter((n) => n >= 0).sort((x, y) => x - y));
        expect(rest).toEqual({});
      }
    }), 'places');
  });
  it('without a road nothing is bought, and with all of it open nobody is stopped', () => {
    const states = (/** @type {any} */ place) => new Set([...lacksByHouse(goodsAccountOf(place), place).values()].flat().map(({ state }) => state));
    expectNoSeedFailures(collectSeedFailures(drawnTowns(60, { road: 'none' }).filter(({ houses }) => !houses.some((/** @type {any} */ h) => /smuggl|fence|thieves|black_market|outlaw/.test(h.id))), (place) => expect(states({ ...place, food: { ...place.food, carried: 0 } })).not.toContain('bought')), 'cut off');
    expectNoSeedFailures(collectSeedFailures(drawnTowns(60, { road: 'open' }), (place) => expect(states({ ...place, food: { ...place.food, grown: place.food.need } })).not.toContain('stopped')), 'open');
  });
});

describe('a line of supply', () => {
  const line = (/** @type {any} */ more) => ({ chainId: 'smelting', upstreamChains: ['iron', 'fuel'], resourceKey: 'iron_deposits', processingInstitutions: ['Smelter'], activatedByResource: true, status: 'running', ...more });
  /** @param {any} chain @param {[string, any[]][]} lacks */
  const settled = (chain, lacks) => {
    const record = { institutions: [{ name: 'Smelter' }], economicState: { activeChains: [chain] } };
    settleLineSupply(new Map(lacks), record);
    return [record.economicState.activeChains[0].status, record.economicState.activeChains[0].supply];
  };
  it('lacks what its institutions lack of its own wares, and its status says the same', () => {
    expect(settled(line({}), [['Smelter', [{ ware: 'iron_ore', state: 'bought' }]]])).toEqual(['vulnerable', { state: 'bought', wares: ['iron_ore'] }]);
    expect(settled(line({}), [['Smelter', [{ ware: 'iron_ore', state: 'short' }, { ware: 'coal', state: 'bought' }]]])).toEqual(['impaired', { state: 'short', wares: ['iron_ore'] }]);
    expect(settled(line({}), [['Smelter', [{ ware: 'coal', state: 'stopped' }]]])).toEqual(['impaired', { state: 'stopped', wares: ['coal'] }]);
  });
  it('says nothing of a ware that isn\'t its own, nor of an institution that doesn\'t work it', () => {
    expect(settled(line({}), [['Smelter', [{ ware: 'paper', state: 'short' }]], ['Bakers (5-15)', [{ ware: 'iron_ore', state: 'short' }]]])).toEqual(['running', undefined]);
  });
  it('once nothing is lacking it works as it did', () => {
    expect(settled(line({ status: 'impaired', supply: { state: 'short', wares: ['iron_ore'] } }), [])).toEqual(['running', undefined]);
    expect(settled(line({ status: 'vulnerable', activatedByResource: false, entrepot: true }), [])).toEqual(['entrepot', undefined]);
    expect(settled(line({ status: 'vulnerable', activatedByResource: false }), [])).toEqual(['operational', undefined]);
  });
  it('a line a cut-off place can\'t work, one that magic holds up, and a maker\'s own keep their word', () => {
    const short = /** @type {[string, any[]][]} */ ([['Smelter', [{ ware: 'iron_ore', state: 'short' }]]]);
    expect(settled(line({ status: 'unexploited' }), short)).toEqual(['unexploited', undefined]);
    expect(settled(line({ status: 'magically_sustained' }), short)[0]).toBe('magically_sustained');
    expect(settled(line({ status: 'running', source: 'custom' }), short)).toEqual(['running', undefined]);
  });
});
