/**
 * THE ONE ACCOUNT OF SUPPLY (SUPPLY ACCOUNT 1, unit A1; the chair's rulings E-90, E-91 and its ruling on A0).
 *
 * The owner's seven cases (E-80 point 2; his two of 05:36 UTC on 2026-12-12) and the chair's two market towns, each a
 * small town built by hand, with recipes written HERE in the ruled shape (they stand for SUPPLY 2's rows and decide none
 * of them); then the arms of law: the same inputs give the same bytes; no input is changed; the fixed point ends; two
 * houses that feed each other are sound; a closed road brings nothing in and sells nothing; a condition is never brought
 * in; home first; a class refused; a house with no recipe counted apart; a service over the road; a house stopped; a
 * ground won where none stands; the end of a made good (the chair's ruling (g)); the one-step rule on a need's list.
 */
import { describe, it, expect } from 'vitest';
import { SUPPLY_GOODS } from '../../../src/data/supplyGoods.js';
import { supplyGoodsOfName, SUPPLY_COMPOUND_NAMES } from '../../../src/data/supplyGoods.js';
import { isFoodSurplusGood, isProcessedFoodGood } from '../../../src/domain/foodSurplus.js';
import { supplyAccount as accountOf, HOUSEHOLD_NEEDS, SUPPLY_TABLES, FOOD_HELD, FOOD_CROP } from '../../../src/domain/supply/supplyAccount.js';

/** EVERY ARM'S OUTPUT IS CHECKED (the chair's ruling of 07:22 UTC, point 1): no good made here leaves with no end. */
const supplyAccount = (...args) => {
  const a = accountOf(...args);
  for (const [g, x] of Object.entries(a.goods)) if (x.makers.length > 0) expect(x.ends.length, `${g} has no end`).toBeGreaterThan(0);
  return a;
};

/** A recipe in the ruled shape. */
const R = (needs, makes, more = {}) => ({ needs, makes, doesWorkOf: [], ...more });
/** A ground. */
const G = (gives, standsInFor = []) => ({ gives, standsInFor });
/** The tables of a case: the real goods with the two fields the account reads set for the test. */
const tables = (recipes, grounds = {}, { households = HOUSEHOLD_NEEDS, placeGives = {} } = {}) => ({
  recipes,
  goods: { ...SUPPLY_GOODS, finance: { ...SUPPLY_GOODS.finance, reach: 'road' }, fuel: { ...SUPPLY_GOODS.fuel, class: true } },
  grounds,
  placeGives,
  households,
});
/** A town. */
const town = (houses, grounds = {}, { tier = 'village', road = 'open', place = [], food = 'fed', listed, factionWants } = {}) => ({
  tier,
  houses: houses.map((h) => (typeof h === 'string' ? { id: h, at: 'work' } : h)),
  grounds: Object.entries(grounds).map(([key, state]) => ({ key, state })),
  place,
  road,
  food,
  ...(listed ? { listed } : {}),
  ...(factionWants ? { factionWants } : {}),
});
const importOf = (a, good) => a.imports.find((i) => i.good === good) || null;
const exportOf = (a, good) => a.exports.find((e) => e.good === good) || null;
const causesOf = (a, house) => a.causes.filter((c) => c.house === house).map((c) => `${c.kind}:${c.good}`).sort();

const HUNT = { hunting_grounds: G(['raw_hides', 'game_meat', 'furs'], ['grazing_land']), grazing_land: G(['raw_hides', 'livestock']) };
const GRAIN = { grain_fields: G(['grain']) };

describe('the owner\'s case 1: a hunting ground and no tannery', () => {
  const recipes = { cobbler: R([['leather']], ['boots']) };
  it('the hide is sold, the leather bought for the cobbler, the boots worn here (MAY, unit X); the cobbler is sound and trade dependent', () => {
    const a = supplyAccount(town(['cobbler'], { hunting_grounds: 'sound' }), tables(recipes, HUNT));
    expect(a.goods.raw_hides.ends).toEqual(['sold']);
    expect(exportOf(a, 'raw_hides')).toEqual({ good: 'raw_hides', makers: ['hunting_grounds'], because: 'noTaker' });
    expect(importOf(a, 'leather')).toEqual({ good: 'leather', takers: ['cobbler'] });
    expect(a.goods.boots).toMatchObject({ ends: ['used'], pool: 'may', heldBecause: 'taken', takers: ['households'] });
    expect(a.houses.cobbler).toMatchObject({ state: 'sound', marks: ['broughtIn'], cause: null });
    expect(a.grounds.hunting_grounds.use).toBe('worked');
  });
  it('with no road the hide is kept, the cobbler is short for want of a road, and nothing is sold or bought', () => {
    const a = supplyAccount(town(['cobbler'], { hunting_grounds: 'sound' }, { road: 'closed' }), tables(recipes, HUNT));
    expect(a.goods.raw_hides.ends).toEqual(['kept']);
    expect(a.houses.cobbler).toMatchObject({ state: 'short', cause: 'own', makes: [] });
    expect(causesOf(a, 'cobbler')).toEqual(['noMaker:leather', 'noRoad:leather']);
    expect(a.imports).toEqual([]);
    expect(a.exports).toEqual([]);
  });
});

describe('the owner\'s case 2: a house with several needs', () => {
  const recipes = {
    mill: R([['grain']], ['flour']),
    bakers_5_15: R([['flour']], ['bread']),
    garrison: R([['bread', 'provisions', 'grain'], ['bar_iron'], ['charcoal', 'coal']], ['defence']),
  };
  const houses = ['mill', 'bakers_5_15', 'garrison'];
  it('every member made at home is taken; iron and the first fuel that can be carried are brought in; the service is given', () => {
    const a = supplyAccount(town(houses, { grain_fields: 'sound' }), tables(recipes, GRAIN));
    expect(a.houses.garrison.state).toBe('sound');
    expect(a.houses.garrison.needs[0].taken.map((t) => t.good)).toEqual(['bread', 'grain']);
    expect(a.houses.garrison.needs[1]).toMatchObject({ met: 'broughtIn', taken: [{ good: 'bar_iron', from: { kind: 'road', key: 'road' } }] });
    expect(a.houses.garrison.needs[2]).toMatchObject({ met: 'broughtIn', taken: [{ good: 'charcoal', from: { kind: 'road', key: 'road' } }] });
    expect(importOf(a, 'bar_iron')).toEqual({ good: 'bar_iron', takers: ['garrison'] });
    expect(a.goods.defence.ends).toEqual(['given']);
  });
  it('with no road the garrison is short, and BOTH causes are kept', () => {
    const a = supplyAccount(town(houses, { grain_fields: 'sound' }, { road: 'closed' }), tables(recipes, GRAIN));
    expect(a.houses.garrison).toMatchObject({ state: 'short', cause: 'own' });
    expect(causesOf(a, 'garrison')).toEqual(['noMaker:bar_iron', 'noMaker:charcoal', 'noRoad:bar_iron', 'noRoad:charcoal']);
  });
});

describe('the owner\'s case 3: a house that stands in for another', () => {
  it('(a) the resident smith does the blacksmith\'s work: tools from it, iron brought in for it, nothing else bought', () => {
    const recipes = {
      blacksmith: R([['bar_iron'], ['charcoal', 'coal']], ['tools', 'metal_goods']),
      resident_smith_part_time: R([['bar_iron']], [], { doesWorkOf: ['blacksmith'] }),
      subsistence_farming: R([['tools']], ['grain'], { wins: ['grain_fields'] }),
    };
    const a = supplyAccount(town(['resident_smith_part_time', 'subsistence_farming'], { grain_fields: 'sound' }), tables(recipes, GRAIN, { households: [] }));
    expect(a.houses.subsistence_farming).toMatchObject({ state: 'sound', marks: ['houseStandIn'] });
    expect(a.houses.subsistence_farming.needs[1].taken).toEqual([{ good: 'tools', from: { kind: 'house', key: 'resident_smith_part_time' } }]);
    expect(a.imports).toEqual([{ good: 'bar_iron', takers: ['resident_smith_part_time'] }]);
  });
  it('(b) the sample city\'s own: the hunt stands in for grazing land, and the tanner is on a substitute', () => {
    const recipes = { tanner_established: R([['raw_hides']], ['leather']) };
    const a = supplyAccount(town(['tanner_established'], { hunting_grounds: 'sound' }), tables(recipes, HUNT, { households: [] }));
    expect(a.houses.tanner_established).toMatchObject({ state: 'sound', marks: ['groundStandIn'] });
    expect(a.goods.raw_hides.takers).toEqual(['tanner_established']);
  });
});

describe('the owner\'s case 4: one source that feeds several houses', () => {
  const recipes = { mill: R([['grain']], ['flour']), maltster: R([['grain']], ['malt']), bakers_5_15: R([['flour']], ['bread']) };
  const houses = ['mill', 'maltster', 'bakers_5_15'];
  it('the grain fields feed the mill, the maltster and the households', () => {
    const a = supplyAccount(town(houses, { grain_fields: 'sound' }), tables(recipes, GRAIN));
    expect(a.goods.grain.takers).toEqual(['households', 'maltster', 'mill']);
    expect(a.goods.grain.ends).toEqual(['used']);
  });
  it('the fields spent and the road open: one import, two takers (the households eat bread and flour made here)', () => {
    const a = supplyAccount(town(houses, { grain_fields: 'spent' }), tables(recipes, GRAIN));
    expect(importOf(a, 'grain')).toEqual({ good: 'grain', takers: ['maltster', 'mill'] });
    expect(a.houses.households.needs[0].taken.map((t) => t.good)).toEqual(['bread', 'flour']);
  });
  it('the fields spent and no road: the cause and the houses that only inherit are told apart, with the chain', () => {
    const a = supplyAccount(town(houses, { grain_fields: 'spent' }, { road: 'closed' }), tables(recipes, GRAIN));
    expect(a.houses.mill).toMatchObject({ state: 'short', cause: 'own' });
    expect(a.houses.maltster).toMatchObject({ state: 'short', cause: 'own' });
    expect(causesOf(a, 'mill')).toEqual(['groundSpent:grain', 'noRoad:grain']);
    expect(a.houses.bakers_5_15).toMatchObject({ state: 'short', cause: 'inherited' });
    expect(causesOf(a, 'bakers_5_15')).toEqual(['inherited:flour', 'noRoad:flour']);
    expect(a.causes.find((c) => c.house === 'bakers_5_15' && c.kind === 'inherited')).toMatchObject({ from: 'mill', chain: ['bakers_5_15', 'mill'] });
    expect(a.houses.households).toMatchObject({ state: 'short', cause: 'both' });
  });
});

describe('the owner\'s case 5: an industry left incomplete', () => {
  const grounds = { grazing_land: G(['raw_hides', 'livestock']) };
  const recipes = { shepherd: R([], ['wool'], { wins: ['grazing_land'] }), tailor: R([['cloth']], ['clothing']) };
  it('the middle step is done abroad on both lists: wool sold, cloth bought; the clothing is worn here (MAY, unit X)', () => {
    const a = supplyAccount(town(['shepherd', 'tailor'], { grazing_land: 'sound' }), tables(recipes, grounds));
    expect(exportOf(a, 'wool')).toEqual({ good: 'wool', makers: ['shepherd'], because: 'noTaker' });
    expect(importOf(a, 'cloth')).toEqual({ good: 'cloth', takers: ['tailor'] });
    expect(a.goods.clothing).toMatchObject({ ends: ['used'], pool: 'may', heldBecause: 'taken', takers: ['households'] });
  });
  it('with no road the wool is kept, the tailor is short; the households go without clothes and are not short of them', () => {
    const a = supplyAccount(town(['shepherd', 'tailor'], { grazing_land: 'sound' }, { road: 'closed' }), tables(recipes, grounds));
    expect(a.goods.wool.ends).toEqual(['kept']);
    expect(a.houses.tailor).toMatchObject({ state: 'short', cause: 'own' });
    const wear = a.houses.households.needs.find((n) => n.key === 'wear');
    expect(wear).toMatchObject({ want: true, met: 'wantUnmet' }); // unit H: a want of the townsfolk, done without
    expect(a.causes.some((c) => c.house === 'households' && c.good === 'clothing')).toBe(false);
  });
  it('THE ONE-STEP RULE (the chair\'s ruling (a)): a tailor that lists wool beside cloth takes the wool, and the picture of case 5 is gone', () => {
    const twoSteps = { ...recipes, tailor: R([['cloth', 'wool']], ['clothing']) };
    const a = supplyAccount(town(['shepherd', 'tailor'], { grazing_land: 'sound' }), tables(twoSteps, grounds));
    expect(exportOf(a, 'wool')).toBe(null);
    expect(importOf(a, 'cloth')).toBe(null);
  });
});

describe('the owner\'s case 6: the sample city\'s quarry, its walls and cut stone', () => {
  const grounds = { stone_quarry: G(['stone']) };
  const walls = R([['cut_stone', 'stone']], ['defence']);
  it('the quarry ground\'s stone serves the walls and the citadel; MAY (unit X), it is sold where the record lists it; cut stone is not bought', () => {
    const a = supplyAccount(town(['city_walls_and_gates', 'citadel'], { stone_quarry: 'sound' }, { tier: 'city', road: 'open' }),
      tables({ city_walls_and_gates: walls, citadel: walls }, grounds));
    expect(a.goods.stone).toMatchObject({ takers: ['citadel', 'city_walls_and_gates'], ends: ['used'], pool: 'may', heldBecause: 'taken' });
    expect(importOf(a, 'cut_stone')).toBe(null);
    const listed = supplyAccount(town(['city_walls_and_gates', 'citadel'], { stone_quarry: 'sound' }, { tier: 'city', road: 'open', listed: ['stone'] }),
      tables({ city_walls_and_gates: walls, citadel: walls }, grounds));
    expect(listed.goods.stone).toMatchObject({ ends: ['sold', 'used'], pool: 'may', soldBecause: 'listed' });
  });
  it('with a quarry house, the walls take its cut stone and the stone; nothing is bought', () => {
    const a = supplyAccount(town(['city_walls_and_gates', 'stone_quarry'], { stone_quarry: 'sound' }, { tier: 'city' }),
      tables({ city_walls_and_gates: walls, stone_quarry: R([], ['cut_stone'], { wins: ['stone_quarry'] }) }, grounds));
    expect(a.houses.city_walls_and_gates.needs[0].taken.map((t) => t.good)).toEqual(['cut_stone', 'stone', 'stone']);
    expect(a.imports.map((i) => i.good)).not.toContain('cut_stone'); // anchored: the line above proves cut_stone is in the account, taken from the quarry house
    expect(a.grounds.stone_quarry.use).toBe('worked');
  });
});

describe('the owner\'s case 7: timber for the Carpenters and the Docks', () => {
  const recipes = {
    sawmill_commercial: R([['timber']], ['sawn_timber']),
    carpenters_5_15: R([['sawn_timber', 'timber']], ['furniture']),
    docks_port_facilities: R([['timber', 'sawn_timber', 'ship_timber']], ['transport']),
    charcoal_burner: R([['timber', 'firewood']], ['charcoal']),
  };
  it('timber is brought in for the sawmill and the charcoal burner; its planks serve the Carpenters and the Docks', () => {
    const a = supplyAccount(town(Object.keys(recipes), {}, { tier: 'city', road: 'open', place: ['water:river', 'route:river'] }), tables(recipes, {}));
    expect(importOf(a, 'timber')).toEqual({ good: 'timber', takers: ['charcoal_burner', 'sawmill_commercial'] });
    for (const id of ['carpenters_5_15', 'docks_port_facilities']) {
      expect(a.houses[id].needs[0].taken).toEqual([{ good: 'sawn_timber', from: { kind: 'house', key: 'sawmill_commercial' } }]);
    }
    expect(a.goods.sawn_timber.ends).toEqual(['used']);
  });
});

describe('the chair\'s case: a town whose trade passes through a house of trade', () => {
  const recipes = {
    merchant_guilds_3_8: R([['trade_access']], ['commerce'], { tradeHouse: true }),
    weekly_market: R([], ['commerce'], { tradeHouse: true }),
  };
  it('with a road: the house of trade is sound and the trade passes through it; salt is brought in for the households', () => {
    const a = supplyAccount(town(['merchant_guilds_3_8', 'weekly_market'], { grain_fields: 'sound' }, { tier: 'hamlet' }), tables(recipes, GRAIN));
    expect(a.houses.merchant_guilds_3_8.state).toBe('sound');
    expect(a.tradeThrough).toEqual(['merchant_guilds_3_8', 'weekly_market']);
    expect(importOf(a, 'salt')).toEqual({ good: 'salt', takers: ['households'] });
  });
  it('with none: the long-distance house is short for want of a road, the local market is not; nothing passes; no list', () => {
    const a = supplyAccount(town(['merchant_guilds_3_8', 'weekly_market'], { grain_fields: 'sound' }, { tier: 'hamlet', road: 'closed' }), tables(recipes, GRAIN));
    expect(a.houses.merchant_guilds_3_8).toMatchObject({ state: 'short', cause: 'own' });
    expect(causesOf(a, 'merchant_guilds_3_8')).toEqual(['noMaker:trade_access', 'noRoad:trade_access']);
    expect(a.houses.weekly_market.state).toBe('sound');
    expect(a.tradeThrough).toEqual([]);
    expect(a.houses.households.state).toBe('short');
    expect(a.imports).toEqual([]);
    expect(a.exports).toEqual([]);
  });
});

describe('the arms of law', () => {
  const recipes = { mill: R([['grain']], ['flour']), bakers_5_15: R([['flour']], ['bread']), cobbler: R([['leather']], ['boots']) };
  const input = town(['mill', 'bakers_5_15', 'cobbler', 'unknown_house'], { grain_fields: 'sound', hunting_grounds: 'spent' }, { tier: 'town' });
  const deepFreeze = (o) => { if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); for (const v of Object.values(o)) deepFreeze(v); } return o; };

  it('THE SAME INPUTS GIVE THE SAME BYTES, whatever the order of the houses and grounds', () => {
    const t = tables(recipes, { ...GRAIN, ...HUNT });
    const one = JSON.stringify(supplyAccount(input, t));
    expect(JSON.stringify(supplyAccount(input, t))).toBe(one);
    const shuffled = { ...input, houses: [...input.houses].reverse(), grounds: [...input.grounds].reverse() };
    expect(JSON.stringify(supplyAccount(shuffled, t))).toBe(one);
  });
  it('NO INPUT IS CHANGED: frozen inputs and tables run, and their bytes are equal after', () => {
    const t = tables(recipes, { ...GRAIN, ...HUNT });
    const before = JSON.stringify([input, t]);
    expect(() => supplyAccount(deepFreeze(structuredClone(input)), deepFreeze(structuredClone(t)))).not.toThrow();
    supplyAccount(input, t);
    expect(JSON.stringify([input, t])).toBe(before);
  });
  it('THE FIXED POINT ENDS: a run of twenty houses with no road and no first good, every one short, the first the cause', () => {
    const goods = ['grain', 'flour', 'bread', 'malt', 'wort', 'beer', 'ale', 'wool', 'cloth', 'finished_cloth', 'clothing', 'livery', 'raw_hides', 'dressed_hides', 'leather', 'boots', 'belts', 'saddles', 'timber', 'sawn_timber', 'furniture'];
    const run = {};
    for (let i = 0; i < 20; i += 1) run[`house_${String(i).padStart(2, '0')}`] = R([[goods[i]]], [goods[i + 1]]);
    const a = supplyAccount(town(Object.keys(run), {}, { road: 'closed' }), tables(run, {}, { households: [] }));
    expect(Object.keys(run).every((id) => a.houses[id].state === 'short')).toBe(true);
    expect(a.houses.house_00.cause).toBe('own');
    expect(a.houses.house_19.cause).toBe('inherited');
    expect(a.causes.find((c) => c.house === 'house_19' && c.kind === 'inherited').chain).toEqual(Object.keys(run).reverse());
  });
  it('TWO HOUSES THAT FEED EACH OTHER AND LACK NOTHING ELSE ARE SOUND', () => {
    const ring = { fuller: R([['dyes']], ['finished_cloth']), dyer: R([['finished_cloth']], ['dyes']) };
    const a = supplyAccount(town(['fuller', 'dyer'], {}, { road: 'closed' }), tables(ring, {}, { households: [] }));
    expect(a.houses.fuller.state).toBe('sound');
    expect(a.houses.dyer.state).toBe('sound');
  });
  it('A CLOSED ROAD BRINGS NOTHING IN AND SELLS NOTHING', () => {
    const a = supplyAccount({ ...input, road: 'closed' }, tables(recipes, { ...GRAIN, ...HUNT }));
    expect(a.imports).toEqual([]);
    expect(a.exports).toEqual([]);
    expect(Object.values(a.goods).some((g) => g.ends.includes('sold') || g.ends.includes('broughtIn'))).toBe(false);
  });
  it('A CONDITION IS NEVER BROUGHT IN: a ley line not had leaves its house strained (K1) with the road open', () => {
    const a = supplyAccount(town(['wizard_s_tower']), tables({ wizard_s_tower: R([['ley_line']], ['magic']) }, {}, { households: [] }));
    expect(a.houses.wizard_s_tower).toMatchObject({ state: 'strained', cause: 'own' });
    expect(causesOf(a, 'wizard_s_tower')).toEqual(['noMaker:ley_line', 'notCarried:ley_line']);
    expect(a.imports).toEqual([]);
  });
  it('A CONDITION FROM THE PLACE: fresh water from the river', () => {
    const a = supplyAccount(town(['brewer'], {}, { place: ['water:river'] }),
      tables({ brewer: R([['fresh_water']], ['ale']) }, {}, { households: [], placeGives: { fresh_water: ['water:river', 'water:coast'] } }));
    expect(a.houses.brewer.needs[0].taken).toEqual([{ good: 'fresh_water', from: { kind: 'place', key: 'water:river' } }]);
  });
  it('HOME FIRST: a good a sound source here gives is never bought', () => {
    const a = supplyAccount(input, tables(recipes, { ...GRAIN, ...HUNT }));
    expect(importOf(a, 'grain')).toBe(null);
    expect(importOf(a, 'flour')).toBe(null);
    expect(importOf(a, 'leather')).toEqual({ good: 'leather', takers: ['cobbler'] });
  });
  it('A CLASS IS REFUSED: named in a need, an output or a ground, it is listed and never taken, made, bought or sold', () => {
    const a = supplyAccount(town(['smelter'], { coal_deposits: 'sound' }),
      tables({ smelter: R([['iron_ore'], ['fuel']], ['bar_iron', 'fuel']) }, { coal_deposits: G(['coal', 'fuel']) }, { households: [] }));
    expect(a.refused).toEqual([
      { house: 'ground:coal_deposits', field: 'gives', good: 'fuel' },
      { house: 'smelter', field: 'makes', good: 'fuel' },
      { house: 'smelter', field: 'needs', good: 'fuel' },
    ]);
    expect(a.houses.smelter.needs).toHaveLength(1);
    expect(a.goods.fuel).toBeUndefined();
  });
  it('A HOUSE WITH NO RECIPE YET is counted apart: no source, no taker, never a breach', () => {
    const a = supplyAccount(input, tables(recipes, { ...GRAIN, ...HUNT }));
    expect(a.noRecipe).toEqual(['unknown_house']);
    expect(a.houses.unknown_house).toEqual({ state: 'noRecipe', marks: [], cause: null, needs: [], makes: [] });
  });
  it('A SERVICE OVER THE ROAD is its own state, never brought in; with no road its taker is short', () => {
    const t = tables({ caravan_masters_exchange: R([['trade_access'], ['finance']], ['commerce'], { tradeHouse: true }) }, {}, { households: [] });
    const open = supplyAccount(town(['caravan_masters_exchange'], {}, { tier: 'city' }), t);
    expect(open.houses.caravan_masters_exchange).toMatchObject({ state: 'sound', marks: ['overRoad'] });
    expect(open.goods.finance.ends).toEqual(['overRoad']);
    expect(open.imports).toEqual([]);
    const closed = supplyAccount(town(['caravan_masters_exchange'], {}, { tier: 'city', road: 'closed' }), t);
    expect(closed.houses.caravan_masters_exchange.state).toBe('short');
  });
  it('A HOUSE STOPPED hands nothing on; its takers inherit, the cause named stopped', () => {
    const a = supplyAccount(town([{ id: 'mill', at: 'stopped' }, 'bakers_5_15'], {}, { road: 'closed' }), tables(recipes, {}, { households: [] }));
    expect(a.houses.mill.state).toBe('stopped');
    expect(a.houses.bakers_5_15).toMatchObject({ state: 'short', cause: 'inherited' });
    expect(a.causes.find((c) => c.house === 'bakers_5_15' && c.kind === 'stopped')).toMatchObject({ from: 'mill', chain: ['bakers_5_15', 'mill'] });
  });
  it('A GROUND WON WHERE NONE STANDS: the quarry house is short, `noGround`, and the road never brings a ground', () => {
    const a = supplyAccount(town(['stone_quarry']), tables({ stone_quarry: R([], ['stone', 'cut_stone'], { wins: ['stone_quarry'], deposit: true }) }, {}, { households: [] }));
    expect(a.houses.stone_quarry).toMatchObject({ state: 'short', cause: 'own' });
    expect(causesOf(a, 'stone_quarry')).toEqual(['noGround:stone_quarry']);
    expect(a.imports).toEqual([]);
  });
  it('A GROUND LIFTED IN PART BY MAGIC is a source, marked', () => {
    const a = supplyAccount(town(['mill'], { grain_fields: 'liftedInPart' }), tables(recipes, GRAIN, { households: [] }));
    expect(a.houses.mill).toMatchObject({ state: 'sound', marks: ['liftedInPart'] });
  });
  it('THE END OF A MADE GOOD, AS UNIT X RULES IT: the crop of a town over is sold though worked; what the townsfolk or a house take is MAY', () => {
    const a = supplyAccount(town(['mill', 'bakers_5_15'], { grain_fields: 'sound' }, { food: 'over' }), tables(recipes, GRAIN));
    expect(a.goods.grain).toMatchObject({ ends: ['sold', 'used'], workers: ['mill'], soldBecause: 'foodOver', heldBecause: null });
    expect(a.goods.flour).toMatchObject({ ends: ['used'], workers: ['bakers_5_15'] });
    expect(a.goods.bread).toMatchObject({ ends: ['used'], pool: 'may', heldBecause: 'taken', takers: ['households'] });
  });
  it('A USE IS TAKEN WHERE MADE HERE AND NEVER BOUGHT: a house takes the town\'s paper, is never short of it, and is a taker of MAY (unit X)', () => {
    const t = tables({ town_hall: R([], ['broadsheets'], { uses: [['paper']] }), paper_mill: R([], ['paper']) }, {}, { households: [] });
    const made = supplyAccount(town(['town_hall', 'paper_mill']), t);
    expect(made.goods.paper).toMatchObject({ takers: ['town_hall'], workers: [], ends: ['used'], pool: 'may', heldBecause: 'taken' });
    const none = supplyAccount(town(['town_hall'], {}, { road: 'closed' }), t);
    expect(none.houses.town_hall).toMatchObject({ state: 'sound', cause: null });
    expect(none.houses.town_hall.needs[0]).toMatchObject({ use: true, met: 'without' });
    expect(supplyAccount(town(['town_hall']), t).imports).toEqual([]);
  });
  it('THE HOUSEHOLDS\' ROWS BY FORM (unit H: wear and metal goods wants; burn gathered below a town, bought from the town up)', () => {
    expect(HOUSEHOLD_NEEDS.filter((h) => !h.buys && !h.want).map((h) => `${h.key}${h.gather ? ':gather' : ''}`)).toEqual(['burn:gather', 'alsoEat', 'drink']);
    expect(HOUSEHOLD_NEEDS.filter((h) => h.buys).map((h) => h.key)).toEqual(['eat', 'salt', 'buildingWood', 'burn']);
    expect(HOUSEHOLD_NEEDS.filter((h) => h.want).map((h) => h.key)).toEqual(['metalGoods', 'metalGoods', 'metalGoods', 'metalGoods', 'wear', 'wear', 'wear', 'wear']);
  });
  it('EVERY MEMBER OF THE HOUSEHOLDS\' LISTS IS A GOOD OF THE TABLE, and no class', () => {
    for (const h of HOUSEHOLD_NEEDS) for (const g of h.goods) {
      expect(SUPPLY_GOODS[g], `${h.key}: ${g}`).toBeDefined();
      expect(SUPPLY_GOODS[g].class, `${h.key}: ${g}`).not.toBe(true);
    }
  });
  it('THE HOUSEHOLDS TAKE EVERY FOOD AND DRINK MADE HERE: a held good made here has an end', () => {
    const a = supplyAccount(town(['brewer'], { grain_fields: 'sound' }), tables({ brewer: R([['grain']], ['ale']) }, GRAIN));
    expect(a.goods.ale).toMatchObject({ takers: ['households'], ends: ['used'], heldBecause: 'barFood', pool: null });
    expect(a.houses.households.needs.find((n) => n.key === 'drink')).toMatchObject({ use: true, met: 'home' });
  });
  it('A WINNER MAKES WHAT ITS GROUND GIVES HERE: a mine on coal deposits makes coal and no iron ore; a quarry house on a spent quarry makes no cut stone', () => {
    const grounds = { coal_deposits: G(['coal']), iron_deposits: G(['iron_ore']), stone_quarry: G(['stone']) };
    const mine = R([], [], { wins: ['iron_deposits', 'coal_deposits', 'stone_quarry'] });
    const a = supplyAccount(town(['mine'], { coal_deposits: 'sound' }), tables({ mine }, grounds, { households: [] }));
    expect(a.houses.mine.makes).toEqual(['coal']);
    expect(a.goods.coal.makers).toEqual([{ kind: 'ground', key: 'coal_deposits' }, { kind: 'house', key: 'mine' }]);
    expect(a.goods.iron_ore).toBeUndefined();
    const q = supplyAccount(town(['stone_quarry'], { stone_quarry: 'spent' }), tables({ stone_quarry: R([], ['cut_stone'], { wins: ['stone_quarry'] }) }, grounds, { households: [] }));
    expect(q.houses.stone_quarry).toMatchObject({ state: 'short', makes: [] });
    expect(causesOf(q, 'stone_quarry')).toEqual(['groundSpent:stone_quarry']);
    expect(q.goods.cut_stone).toBeUndefined();
  });
  it('A TOWN SHORT OF FOOD: grain is brought in for the households beside what is made here; with no road they are short', () => {
    const t = tables({}, GRAIN);
    const open = supplyAccount(town([], { grain_fields: 'sound' }, { food: 'short' }), t);
    expect(importOf(open, 'grain')).toEqual({ good: 'grain', takers: ['households'] });
    expect(open.goods.grain.ends).toEqual(['broughtIn', 'used']);
    expect(open.houses.households).toMatchObject({ state: 'sound', marks: ['broughtIn', 'gathered'] }); // unit H (ii): a village gathers its fuel
    const closed = supplyAccount(town([], { grain_fields: 'sound' }, { food: 'short', road: 'closed' }), t);
    expect(causesOf(closed, 'households')).toEqual(['foodShort:grain', 'noRoad:grain', 'noRoad:salt', 'noMaker:salt'].sort());
    const fed = supplyAccount(town([], { grain_fields: 'sound' }, { food: 'fed' }), t);
    expect(importOf(fed, 'grain')).toBe(null);
  });
  it('THE BAR OF FOOD (unit X (iv)): grain is sold only where the town is over; flour and fish, eaten, are never sold while it is only fed', () => {
    const t = tables({ mill: R([['grain']], ['flour']) }, { ...GRAIN, fishing_grounds: G(['fish']) });
    const fed = supplyAccount(town(['mill'], { grain_fields: 'sound', fishing_grounds: 'sound' }), t);
    expect(fed.goods.flour).toMatchObject({ ends: ['used'], heldBecause: 'barFood', pool: null });
    expect(fed.goods.fish).toMatchObject({ ends: ['used'], heldBecause: 'barFood', pool: null });
    const noMill = supplyAccount(town([], { grain_fields: 'sound' }), tables({}, GRAIN));
    expect(noMill.goods.grain).toMatchObject({ ends: ['used'], heldBecause: 'barFood' });
    const over = supplyAccount(town([], { grain_fields: 'sound' }, { food: 'over' }), tables({}, GRAIN));
    expect(over.goods.grain).toMatchObject({ ends: ['sold', 'used'], soldBecause: 'foodOver', heldBecause: null });
  });
  it('THE JOIN WITH domain/foodSurplus.js: every label of the goods table that file holds, by the keys it resolves to, its classes aside, and preserved meat (the chair\'s ruling of 07:12 UTC), EQUALS the held set', () => {
    const labels = [...Object.values(SUPPLY_GOODS).flatMap((g) => g.names), ...Object.keys(SUPPLY_COMPOUND_NAMES)];
    const held = labels.filter((n) => isFoodSurplusGood(n) || isProcessedFoodGood(n));
    const CLASSES = new Set(Object.keys(SUPPLY_GOODS).filter((k) => SUPPLY_GOODS[k].class === true));
    const keys = [...new Set([...held.flatMap((n) => supplyGoodsOfName(n) || []).filter((k) => !CLASSES.has(k)), 'preserved_meat'])].sort();
    expect(keys).toEqual([...FOOD_HELD]);
    for (const n of ['flour', 'milled flour', 'fish', 'game meat']) expect(isFoodSurplusGood(n) || isProcessedFoodGood(n)).toBe(false);
  });
  it('A FOOD HELD WITH NO TAKER IS MUST (unit X (ii)): malt in a town that is not over and has no brewer is sold, having no other end', () => {
    const a = supplyAccount(town(['maltster'], { grain_fields: 'sound' }), tables({ maltster: R([['grain']], ['malt']) }, GRAIN));
    expect(a.goods.malt).toMatchObject({ ends: ['sold'], pool: 'must', soldBecause: 'noTaker', takers: [] });
  });
  it('THE CROP OF A TOWN OVER IS SOLD THOUGH A HOUSE WORKS IT; not over, the mill\'s grain is barred as eaten (unit X)', () => {
    const t = tables({ mill: R([['grain']], ['flour']) }, GRAIN);
    const over = supplyAccount(town(['mill'], { grain_fields: 'sound' }, { food: 'over' }), t);
    expect(over.goods.grain).toMatchObject({ ends: ['sold', 'used'], soldBecause: 'foodOver', heldBecause: null, workers: ['mill'] });
    const fed = supplyAccount(town(['mill'], { grain_fields: 'sound' }, { food: 'fed' }), t);
    expect(fed.goods.grain).toMatchObject({ ends: ['used'], heldBecause: 'barFood' });
    expect(supplyAccount(town(['mill'], { grain_fields: 'sound' }, { food: 'over', road: 'closed' }), t).goods.grain.ends).toEqual(['used']);
  });
  it('THE FOOD INPUT IS REQUIRED: none, or a value outside the three, is refused', () => {
    const base = town([]);
    expect(() => accountOf({ ...base, food: undefined }, tables({}))).toThrow(/food/);
    expect(() => accountOf({ ...base, food: 'plenty' }, tables({}))).toThrow(/food/);
  });
  it('THE HOUSEHOLDS\' GRAIN STANDS ONCE where the town is short, the road open and nothing to eat made here', () => {
    const a = supplyAccount(town([], {}, { food: 'short' }), tables({}));
    const eat = a.houses.households.needs.find((n) => n.key === 'eat');
    expect(eat.taken).toEqual([{ good: 'grain', from: { kind: 'road', key: 'road' } }]);
    expect(eat.met).toBe('broughtIn');
  });
  it('THE JOIN: the crop sold where over is what foodSurplus.js names a surplus of the crop, its classes aside', () => {
    const labels = [...Object.values(SUPPLY_GOODS).flatMap((g) => g.names), ...Object.keys(SUPPLY_COMPOUND_NAMES)];
    const CLASSES = new Set(Object.keys(SUPPLY_GOODS).filter((k) => SUPPLY_GOODS[k].class === true));
    const keys = [...new Set(labels.filter((n) => isFoodSurplusGood(n)).flatMap((n) => supplyGoodsOfName(n) || []))].filter((k) => !CLASSES.has(k)).sort();
    expect(keys).toEqual([...FOOD_CROP]);
  });
  it('H1, THE TOWNSFOLK ARE THE FIRST MARKET OF A FINISHED GOOD: with no road the boots are used, never kept', () => {
    const t = tables({ cobbler: R([['leather']], ['boots']), tannery: R([['raw_hides']], ['leather']) }, HUNT, { households: [] });
    const a = supplyAccount(town(['cobbler', 'tannery'], { hunting_grounds: 'sound' }, { road: 'closed' }), t);
    expect(a.goods.boots).toMatchObject({ ends: ['used'], takers: ['households'], soldBecause: null });
    expect(a.houses.households.needs.find((n) => n.key === 'finished')).toMatchObject({ use: true, met: 'home', goods: ['boots'] });
  });
  it('H1: a finished good a house here works into a good is MAY (unit X); a raw good nothing takes is still sold with no taker', () => {
    const t = tables({ blacksmith: R([], ['tools']), subsistence_farming: R([['tools']], ['grain'], { wins: ['grain_fields'] }) }, { ...GRAIN, ...HUNT }, { households: [] });
    const a = supplyAccount(town(['blacksmith', 'subsistence_farming'], { grain_fields: 'sound', hunting_grounds: 'sound' }), t);
    expect(a.goods.tools).toMatchObject({ ends: ['used'], heldBecause: 'taken', pool: 'may', workers: ['subsistence_farming'] });
    expect(a.goods.raw_hides).toMatchObject({ ends: ['sold'], soldBecause: 'noTaker' });
  });
  it('K1, A NEED THAT CANNOT BE CARRIED STRAINS A HOUSE AND DOES NOT STOP IT: the mill with no water power works and hands on its flour', () => {
    const t = tables({ mills_2_5: R([['grain'], ['water_power']], ['flour']), bakers_5_15: R([['flour']], ['bread']) }, GRAIN, { households: [] });
    const a = supplyAccount(town(['mills_2_5', 'bakers_5_15'], { grain_fields: 'sound' }), t);
    expect(a.houses.mills_2_5).toMatchObject({ state: 'strained', cause: 'own', makes: ['flour'] });
    expect(causesOf(a, 'mills_2_5')).toEqual(['noMaker:water_power', 'notCarried:water_power']);
    expect(a.houses.bakers_5_15).toMatchObject({ state: 'sound', cause: null });
  });
  it('K1: SHORT WINS (a carried need unmet as well); a service had only here strains; a need of trade access stays a need of the road', () => {
    const t = tables({ mills_2_5: R([['grain'], ['water_power']], ['flour']), courthouse: R([['worship']], ['justice']), merchant_guilds_3_8: R([['trade_access']], ['commerce']) }, {}, { households: [] });
    const a = supplyAccount(town(['mills_2_5', 'courthouse', 'merchant_guilds_3_8'], {}, { road: 'closed' }), t);
    expect(a.houses.mills_2_5.state).toBe('short');
    expect(a.houses.courthouse.state).toBe('strained');
    expect(a.houses.merchant_guilds_3_8.state).toBe('short');
  });
  it('K2, THE LIVING LAND WHERE THE RECORD NAMES NONE: the farm works unnamed fields for the town\'s own use; its grain is never sold', () => {
    const t = tables({ subsistence_farming: R([], [], { wins: ['grain_fields'] }) }, GRAIN);
    const a = supplyAccount(town(['subsistence_farming'], {}, { food: 'over' }), t);
    expect(a.houses.subsistence_farming).toMatchObject({ state: 'sound', marks: ['unnamedGround'], makes: ['grain'] });
    expect(a.houses.subsistence_farming.needs[0].taken).toEqual([{ good: 'grain_fields', from: { kind: 'ground', key: 'grain_fields', ground: 'unnamed' } }]);
    expect(a.goods.grain).toMatchObject({ ends: ['used'], heldBecause: 'unnamedLand', takers: ['households'] });
    expect(a.exports).toEqual([]);
    expect(a.grounds).toEqual({});
  });
  it('K2: it wins only what a house or the households here take; home first holds, so a need it meets is not brought in', () => {
    const grounds = { managed_forest: G(['timber', 'firewood']) };
    const t = tables({ woodcutter_s_camp: R([], [], { wins: ['managed_forest'] }), carpenter: R([['timber']], ['furniture']) }, grounds);
    const alone = supplyAccount(town(['woodcutter_s_camp']), tables({ woodcutter_s_camp: R([], [], { wins: ['managed_forest'] }) }, grounds));
    expect(alone.houses.woodcutter_s_camp.makes).toEqual(['firewood']);
    const a = supplyAccount(town(['woodcutter_s_camp', 'carpenter']), t);
    expect(a.houses.woodcutter_s_camp.makes).toEqual(['firewood', 'timber']);
    expect(importOf(a, 'timber')).toBe(null);
    expect(a.houses.carpenter.needs[0].taken).toEqual([{ good: 'timber', from: { kind: 'house', key: 'woodcutter_s_camp' } }]);
  });
  it('K2 (d): where the record names a ground of the house, as now: spent and none workable, short; a deposit is never worked unnamed', () => {
    const t = tables({ subsistence_farming: R([], [], { wins: ['grain_fields'] }), mine: R([], [], { wins: ['iron_deposits'], deposit: true }) }, { ...GRAIN, iron_deposits: G(['iron_ore']) });
    const spent = supplyAccount(town(['subsistence_farming'], { grain_fields: 'spent' }, { road: 'closed' }), t);
    expect(spent.houses.subsistence_farming.state).toBe('short');
    const mine = supplyAccount(town(['mine']), t);
    expect(causesOf(mine, 'mine')).toEqual(['noGround:iron_deposits']);
  });
  it('K3, A HOUSE FOR ITS OWN USE SELLS NOTHING: the external mill\'s flour is taken here and never sold; beside a mill of the town it is MAY, sold where listed', () => {
    const ext = R([['grain']], ['flour'], { doesWorkOf: ['mill'], ownUse: true });
    const t = tables({ access_to_external_mill: ext, mill: R([['grain']], ['flour']) }, GRAIN);
    const a = supplyAccount(town(['access_to_external_mill'], { grain_fields: 'sound' }, { tier: 'thorp' }), t);
    expect(a.goods.flour).toMatchObject({ ends: ['used'], heldBecause: 'ownUse', takers: ['households'] });
    expect(a.exports.map((e) => e.good)).not.toContain('flour'); // anchored: the line above proves flour is in the account, used here
    expect(supplyAccount(town(['access_to_external_mill'], { grain_fields: 'sound' }, { tier: 'thorp', food: 'over', listed: ['flour'] }), t).goods.flour).toMatchObject({ heldBecause: 'ownUse', soldBecause: null });
    const both = supplyAccount(town(['access_to_external_mill', 'mill'], { grain_fields: 'sound' }, { tier: 'thorp', food: 'over', listed: ['flour'] }), t);
    expect(both.goods.flour).toMatchObject({ ends: ['sold', 'used'], heldBecause: null, soldBecause: 'listed', pool: 'may' });
  });
  it('K5, A WANT: taken at home where made here; brought in where not and the road is open; done without, with no shortage, where it is closed', () => {
    const t = tables({ parish_church: R([], ['worship'], { wants: [['candles', 'beeswax']] }), chandler: R([], ['candles']) }, {}, { households: [] });
    const home = supplyAccount(town(['parish_church', 'chandler']), t);
    expect(home.houses.parish_church.needs[0]).toMatchObject({ want: true, met: 'home', taken: [{ good: 'candles', from: { kind: 'house', key: 'chandler' } }] });
    const bought = supplyAccount(town(['parish_church']), t);
    expect(importOf(bought, 'candles')).toEqual({ good: 'candles', takers: ['parish_church'] });
    expect(bought.houses.parish_church).toMatchObject({ state: 'sound', marks: ['broughtIn'] });
    const without = supplyAccount(town(['parish_church'], {}, { road: 'closed' }), t);
    expect(without.houses.parish_church).toMatchObject({ state: 'sound', cause: null });
    expect(without.houses.parish_church.needs[0].met).toBe('wantUnmet');
    expect(without.causes).toEqual([]);
  });
  it('K5: a want never stops a sale (a taker, never a worker), and it names what the living land wins', () => {
    const t = tables({ parish_church: R([], ['worship'], { wants: [['honey']] }), beekeeper: R([], [], { wins: ['foraging_areas'] }) }, { foraging_areas: G(['honey', 'herbs']) }, { households: [] });
    const a = supplyAccount(town(['parish_church', 'beekeeper']), t);
    expect(a.houses.beekeeper.makes).toEqual(['honey']);
    expect(a.goods.honey).toMatchObject({ takers: ['parish_church'], workers: [], heldBecause: 'unnamedLand' });
  });
  it('K5: a want of a house that makes a carried good is a taker: what it takes is MAY (unit X)', () => {
    const t = tables({ chandler: R([], ['candles'], { wants: [['honey']] }) }, { foraging_areas: G(['honey']) }, { households: [] });
    const a = supplyAccount(town(['chandler'], { foraging_areas: 'sound' }), t);
    expect(a.goods.honey).toMatchObject({ takers: ['chandler'], workers: [], ends: ['used'], pool: 'may', heldBecause: 'taken' });
  });
  it('UNIT T (E-101 point 8 (g)): A WANT IS NOT BROUGHT IN TO A THORP: met at home or done without; no other rule of a want moves', () => {
    const t = tables({ parish_church: R([], ['worship'], { wants: [['candles', 'beeswax']] }), chandler: R([], ['candles']) }, {}, { households: [] });
    const without = supplyAccount(town(['parish_church'], {}, { tier: 'thorp' }), t);
    expect(without.road).toBe('open');
    expect(without.houses.parish_church).toMatchObject({ state: 'sound', cause: null, marks: [] });
    expect(without.houses.parish_church.needs[0]).toMatchObject({ want: true, met: 'wantUnmet', taken: [] });
    expect(importOf(without, 'candles')).toBeNull();
    expect(without.imports).toEqual([]);
    expect(without.causes).toEqual([]);
    const home = supplyAccount(town(['parish_church', 'chandler'], {}, { tier: 'thorp' }), t);
    expect(home.houses.parish_church.needs[0]).toMatchObject({ want: true, met: 'home', taken: [{ good: 'candles', from: { kind: 'house', key: 'chandler' } }] });
    const hamlet = supplyAccount(town(['parish_church'], {}, { tier: 'hamlet' }), t);
    expect(importOf(hamlet, 'candles')).toEqual({ good: 'candles', takers: ['parish_church'] });
    expect(hamlet.houses.parish_church).toMatchObject({ state: 'sound', marks: ['broughtIn'] });
    // a NEED of a thorp is still brought in over an open road: only a want moves
    const need = tables({ cobbler: R([['leather']], ['boots']) }, {}, { households: [] });
    const thorpNeed = supplyAccount(town(['cobbler'], {}, { tier: 'thorp' }), need);
    expect(importOf(thorpNeed, 'leather')).toEqual({ good: 'leather', takers: ['cobbler'] });
  });
  it('UNIT F (the chair, 11:01 UTC): THE PLACE GIVES A CARRIED GOOD ITS TABLE NAMES (fish by a river or port route), as a ground gives: made here, taken at home, never brought in', () => {
    const t = tables({ fish_market: R([['fish', 'salted_fish']], ['commerce']) }, {}, { households: [], placeGives: { fish: ['route:port', 'route:river'] } });
    const a = supplyAccount(town(['fish_market'], {}, { place: ['route:river'] }), t);
    expect(a.houses.fish_market).toMatchObject({ state: 'sound', marks: [] });
    expect(a.houses.fish_market.needs[0]).toMatchObject({ met: 'home', taken: [{ good: 'fish', from: { kind: 'place', key: 'route:river' } }] });
    expect(importOf(a, 'fish')).toBeNull();
    expect(a.goods.fish).toMatchObject({ makers: [{ kind: 'place', key: 'route:river' }], takers: ['fish_market'] });
    const road = supplyAccount(town(['fish_market'], {}, { place: ['route:road'] }), t);
    expect(importOf(road, 'fish')).toEqual({ good: 'fish', takers: ['fish_market'] });
    // a condition the place gives is no maker, as before
    const water = supplyAccount(town(['tannery'], {}, { place: ['water:river'] }), tables({ tannery: R([['fresh_water']], ['leather']) }, {}, { households: [], placeGives: { fresh_water: ['water:river'] } }));
    expect(water.goods.fresh_water).toMatchObject({ makers: [], ends: ['had'] });
  });
  it('UNIT S (the chair, 10:54 UTC): A `wins` NEED TAKES A NAMED GROUND THAT STANDS IN FOR ONE OF ITS OWN, marked groundStandIn; it makes what the two grounds share', () => {
    const t = tables({ grazier: R([], [], { wins: ['grazing_land'] }) }, { grazing_land: G(['livestock', 'raw_hides', 'wool']), hunting_grounds: G(['game_meat', 'raw_hides'], ['grazing_land']) }, { households: [] });
    const a = supplyAccount(town(['grazier'], { hunting_grounds: 'sound' }), t);
    expect(a.houses.grazier).toMatchObject({ state: 'sound', cause: null, marks: ['groundStandIn'], makes: ['raw_hides'] });
    expect(a.houses.grazier.needs[0]).toMatchObject({ wins: true, met: 'home', taken: [{ good: 'hunting_grounds', from: { kind: 'ground', key: 'hunting_grounds' } }] });
    expect(a.causes).toEqual([]);
    // its own ground, where named and sound, is taken as before, and the stand-in is not
    const own = supplyAccount(town(['grazier'], { grazing_land: 'sound', hunting_grounds: 'sound' }), t);
    expect(own.houses.grazier).toMatchObject({ state: 'sound', marks: [], makes: ['livestock', 'raw_hides', 'wool'] });
    // a stand-in that is spent serves no more than none: noGround, as before
    const spent = supplyAccount(town(['grazier'], { hunting_grounds: 'spent' }), t);
    expect(spent.houses.grazier.state).toBe('short');
  });
  it('UNIT S2 (E-111 point 2 (c)): NONE OF ITS OWN GROUNDS NAMED, BESIDE A NAMED STAND-IN THAT IS SPENT, a house reads as one whose own named ground is spent', () => {
    const t = tables({ grazier: R([], [], { wins: ['grazing_land'] }) }, { grazing_land: G(['livestock', 'raw_hides', 'wool']), hunting_grounds: G(['game_meat', 'raw_hides'], ['grazing_land']) }, { households: [] });
    const standIn = supplyAccount(town(['grazier'], { hunting_grounds: 'spent' }), t);
    const own = supplyAccount(town(['grazier'], { grazing_land: 'spent' }), t);
    expect(standIn.houses.grazier).toMatchObject({ state: own.houses.grazier.state, cause: own.houses.grazier.cause, marks: [] });
    expect(standIn.houses.grazier.state).toBe('short');
    expect(standIn.causes).toEqual([{ house: 'grazier', need: 0, kind: 'groundSpent', good: 'hunting_grounds', from: 'hunting_grounds', chain: ['grazier'] }]);
    expect(own.causes).toEqual([{ house: 'grazier', need: 0, kind: 'groundSpent', good: 'grazing_land', from: 'grazing_land', chain: ['grazier'] }]);
    // UNIT C (E-113 point 2 (d)): the need on its own ground carries its causes, as every other need does
    expect(standIn.houses.grazier.needs[0].causes).toEqual([0]);
    expect(own.houses.grazier.needs[0].causes).toEqual([0]);
    // nothing named at all: noGround, as before (K2 puts a house of the living land on unnamed land; a deposit house reads noGround)
    const deposit = tables({ mine: R([], [], { wins: ['iron_deposits'], deposit: true }) }, { iron_deposits: G(['iron_ore']), salt_flats: G(['salt']) }, { households: [] });
    expect(supplyAccount(town(['mine'], {}), deposit).causes.map((c) => `${c.kind}:${c.good}`)).toEqual(['noGround:iron_deposits']);
    // a spent ground that stands in for none of its own is no cause of it
    expect(supplyAccount(town(['mine'], { salt_flats: 'spent' }), deposit).causes.map((c) => `${c.kind}:${c.good}`)).toEqual(['noGround:iron_deposits']);
  });
  it('UNIT D (E-105 point 2 (a)): A DEPOSIT GROUND GIVES ONLY WHERE A HOUSE THAT WINS IT STANDS AT WORK; else it lies unworked and nothing of it is on a list', () => {
    // A deposit ground: one a recipe marked `deposit` wins, in the tables the account reads.
    const quarry = R([], ['cut_stone'], { wins: ['stone_quarry'], deposit: true });
    const walls = R([['cut_stone', 'stone']], ['defence']);
    const grounds = { stone_quarry: G(['stone']), salt_flats: G(['salt']), hunting_grounds: G(['game_meat', 'furs']), coal_deposits: G(['coal', 'peat']) };
    const t = tables({ stone_quarry: quarry, city_walls_and_gates: walls, salt_works: R([], [], { wins: ['salt_flats'], deposit: true }), mine: R([], [], { wins: ['coal_deposits'], deposit: true }), peat_cutter: R([], [], { wins: ['coal_deposits'] }) }, grounds, { households: [] });
    // no quarry house: the walls bring cut stone in, the ground lies unworked, its stone is made by no one and sold nowhere
    const none = supplyAccount(town(['city_walls_and_gates'], { stone_quarry: 'sound' }, { tier: 'city' }), t);
    expect(none.houses.city_walls_and_gates.needs[0]).toMatchObject({ met: 'broughtIn', taken: [{ good: 'cut_stone', from: { kind: 'road', key: 'road' } }] });
    expect(none.goods.stone).toBe(undefined);
    expect(none.exports).toEqual([]);
    expect(none.grounds.stone_quarry.use).toBe('unworked');
    // the quarry house at work: the ground gives, its stone and the house's cut stone serve the walls
    const worked = supplyAccount(town(['city_walls_and_gates', 'stone_quarry'], { stone_quarry: 'sound' }, { tier: 'city' }), t);
    expect(worked.houses.city_walls_and_gates.needs[0].taken.map((x) => `${x.good}<${x.from.key}`)).toEqual(['cut_stone<stone_quarry', 'stone<stone_quarry', 'stone<stone_quarry']);
    expect(worked.grounds.stone_quarry.use).toBe('worked');
    // the quarry house stopped: unworked again, and the road brings cut stone
    const stopped = supplyAccount(town(['city_walls_and_gates', { id: 'stone_quarry', at: 'stopped' }], { stone_quarry: 'sound' }, { tier: 'city' }), t);
    expect(stopped.goods.stone).toBe(undefined);
    expect(stopped.grounds.stone_quarry.use).toBe('unworked');
    expect(stopped.imports.map((i) => i.good)).toEqual(['cut_stone']);
    // THE LIVING LAND STILL GIVES to the townsfolk's own hands: the hunting grounds with no house; the salt flats without salt works do not
    const hh = tables(t.recipes, grounds);
    const land = supplyAccount(town([], { hunting_grounds: 'sound', salt_flats: 'sound' }), hh);
    expect(land.goods.game_meat.makers).toEqual([{ kind: 'ground', key: 'hunting_grounds' }]);
    expect(land.goods.salt.makers).toEqual([]);
    expect(importOf(land, 'salt')).toEqual({ good: 'salt', takers: ['households'] });
    expect(land.grounds.salt_flats.use).toBe('unworked');
    expect(supplyAccount(town(['salt_works'], { salt_flats: 'sound' }), hh).goods.salt.makers).toEqual([{ kind: 'ground', key: 'salt_flats' }, { kind: 'house', key: 'salt_works' }]);
    // a deposit ground any house that wins it works: the peat cutter on coal deposits, with no mine
    const peat = supplyAccount(town(['peat_cutter'], { coal_deposits: 'sound' }), t);
    expect(peat.goods.coal.makers.map((m) => m.key)).toEqual(['coal_deposits', 'peat_cutter']);
    expect(peat.grounds.coal_deposits.use).toBe('worked');
  });
  it('UNIT K2 (E-111 point 2 (b)): A GOOD MADE TO ORDER: a home source for every taker here; where no one here takes it, it is not made, sold, kept or listed', () => {
    const smith = R([], ['tools'], { toOrder: ['arms'] });
    const t = tables({ blacksmith: smith, garrison: R([['arms', 'bows', 'bar_iron']], ['defence']), warden_s_lodge: R([], ['defence'], { wants: [['arms', 'bows']] }), specialized_metalworkers: R([], ['arms']) }, {});
    // a village with a smith and no taker of arms: no arms anywhere in the account
    const village = supplyAccount(town(['blacksmith'], {}, { tier: 'village' }), t);
    expect(village.goods.arms).toBe(undefined);
    expect(village.exports).toEqual([]); // unit X: the townsfolk take the tools (a want): MAY, unlisted
    expect(village.goods.tools.pool).toBe('may');
    expect(village.houses.blacksmith.makes).toEqual(['tools']);
    // a town with a smith and a garrison: the garrison's need and the warden's want met at home; arms used here, never sold
    const tn = supplyAccount(town(['blacksmith', 'garrison', 'warden_s_lodge'], {}, { tier: 'town' }), t);
    expect(tn.houses.garrison.needs[0]).toMatchObject({ met: 'home', taken: [{ good: 'arms', from: { kind: 'house', key: 'blacksmith' } }] });
    expect(tn.houses.warden_s_lodge.needs[0]).toMatchObject({ want: true, met: 'home' });
    expect(tn.goods.arms).toMatchObject({ makers: [{ kind: 'house', key: 'blacksmith' }], takers: ['garrison', 'warden_s_lodge'], ends: ['used'], soldBecause: null, heldBecause: 'toOrder' });
    expect(exportOf(tn, 'arms')).toBe(null);
    expect(importOf(tn, 'arms')).toBe(null);
    expect(tn.houses.blacksmith.makes).toEqual(['arms', 'tools']);
    expect(tn.houses.households.needs.find((n) => n.key === 'finished').goods.length, 'the households\' finished need names goods').toBeGreaterThan(0);
    expect(tn.houses.households.needs.find((n) => n.key === 'finished').goods).not.toContain('arms'); // anchored: the line above proves the need's goods are there to be searched
    // beside a house whose trade is arms, arms are sold by the rule of a made good
    const trade = supplyAccount(town(['blacksmith', 'garrison', 'specialized_metalworkers'], {}, { tier: 'town', listed: ['arms'] }), t);
    expect(exportOf(trade, 'arms')).toEqual({ good: 'arms', makers: ['specialized_metalworkers'], because: 'listed' });
    expect(trade.goods.arms.makers.map((m) => m.key)).toEqual(['blacksmith', 'specialized_metalworkers']);
    // the smith short: no arms to order, the garrison brings them in
    const short = supplyAccount(town(['blacksmith', 'garrison'], {}, { tier: 'town' }), tables({ ...t.recipes, blacksmith: R([['bar_iron']], ['tools'], { toOrder: ['arms'] }) }, {}));
    expect(short.houses.blacksmith.state).toBe('sound');
    const shut = supplyAccount(town(['blacksmith', 'garrison'], {}, { tier: 'town', road: 'closed' }), tables({ ...t.recipes, blacksmith: R([['bar_iron']], ['tools'], { toOrder: ['arms'] }) }, {}));
    expect(shut.houses.blacksmith.state).toBe('short');
    expect(shut.houses.garrison.needs[0].met).toBe('unmet');
    expect(causesOf(shut, 'garrison')).toContain('inherited:arms');
  });
  it('UNIT H (i) (E-104 point 4 (h)): WEAR AND METAL GOODS ARE THE TOWNSFOLK\'S WANTS AT EVERY TIER, rows read from the engine\'s UPGRADE_GOODS_BY_TIER', () => {
    const rowsAt = (tier) => HOUSEHOLD_NEEDS.filter((h) => h.tiers.includes(tier) && h.want).map((h) => `${h.key}:${h.goods.join('/')}`);
    expect(rowsAt('thorp')).toEqual(['metalGoods:tools', 'wear:cloth']);
    expect(rowsAt('hamlet')).toEqual(['metalGoods:metal_goods', 'wear:cloth']);
    expect(rowsAt('village')).toEqual(['metalGoods:metal_goods/tools', 'wear:cloth/clothing']);
    for (const tier of ['town', 'city', 'metropolis']) expect(rowsAt(tier), tier).toEqual(['metalGoods:metal_goods/tools', 'wear:clothing/cloth']);
    for (const tier of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) {
      const keys = HOUSEHOLD_NEEDS.filter((h) => h.tiers.includes(tier)).map((h) => h.key);
      expect(new Set(keys).size, `${tier}: one row a key`).toBe(keys.length);
    }
    const t = tables({ parish_church: R([], ['worship'], { wants: [['candles']] }), blacksmith: R([], ['tools', 'metal_goods']) }, {});
    // THE TOWNSFOLK'S OWN WANTS ARE BROUGHT IN TO A THORP; A HOUSE'S WANT IS NOT (unit T kept for a house)
    const thorp = supplyAccount(town(['parish_church'], {}, { tier: 'thorp' }), t);
    expect(importOf(thorp, 'tools')).toEqual({ good: 'tools', takers: ['households'] });
    expect(importOf(thorp, 'cloth')).toEqual({ good: 'cloth', takers: ['households'] });
    expect(thorp.houses.households.needs.find((n) => n.key === 'metalGoods')).toMatchObject({ want: true, met: 'broughtIn' });
    expect(thorp.houses.parish_church.needs[0]).toMatchObject({ want: true, met: 'wantUnmet', taken: [] });
    expect(importOf(thorp, 'candles')).toBeNull();
    // made at home: taken at home; the road closed: done without, never short, no cause
    const home = supplyAccount(town(['blacksmith'], {}, { tier: 'village' }), t);
    expect(home.houses.households.needs.find((n) => n.key === 'metalGoods')).toMatchObject({ met: 'home', taken: [{ good: 'metal_goods', from: { kind: 'house', key: 'blacksmith' } }, { good: 'tools', from: { kind: 'house', key: 'blacksmith' } }] });
    const closed = supplyAccount(town([], {}, { tier: 'hamlet', road: 'closed' }), t);
    for (const key of ['metalGoods', 'wear']) expect(closed.houses.households.needs.find((n) => n.key === key), key).toMatchObject({ want: true, met: 'wantUnmet', taken: [] });
    expect(closed.causes.filter((c) => ['metal_goods', 'cloth'].includes(c.good))).toEqual([]);
    // a want of the townsfolk is a taker (unit X): the blacksmith's tools, taken by them, are MAY
    expect(home.goods.tools).toMatchObject({ takers: ['households'], ends: ['used'], pool: 'may', heldBecause: 'taken' });
  });
  it('UNIT H, THE CHAIR\'S CORRECTION (15:49 UTC): A HAMLET\'S AND A VILLAGE\'S WEAR IS PLAIN CLOTH (and clothing in a village), never fine cloth', () => {
    const t = tables({ weavers_textile_workers: R([], ['cloth']), tailor: R([], ['clothing']) }, {});
    const wear = (a) => a.houses.households.needs.find((n) => n.key === 'wear');
    for (const tier of ['hamlet', 'village']) {
      const home = supplyAccount(town(['weavers_textile_workers'], {}, { tier }), t);
      expect(wear(home), tier).toMatchObject({ met: 'home', taken: [{ good: 'cloth', from: { kind: 'house', key: 'weavers_textile_workers' } }] });
      expect(importOf(home, 'cloth'), tier).toBeNull();
      expect(importOf(home, 'fine_cloth'), tier).toBeNull();
      const none = supplyAccount(town([], {}, { tier }), t);
      expect(importOf(none, 'cloth'), tier).toEqual({ good: 'cloth', takers: ['households'] });
      expect(importOf(none, 'fine_cloth'), tier).toBeNull();
    }
    const tailor = supplyAccount(town(['tailor'], {}, { tier: 'village' }), t);
    expect(wear(tailor)).toMatchObject({ met: 'home', taken: [{ good: 'clothing', from: { kind: 'house', key: 'tailor' } }] });
    expect(importOf(tailor, 'cloth')).toBeNull();
  });
  it('UNIT H (ii) (E-104 point 4 (i)): FUEL: below a town gathered from the land unless a house here makes it; from the town up a need that buys, firewood first', () => {
    const t = tables({ charcoal_burner: R([['timber']], ['charcoal']) }, {});
    const burn = (a) => a.houses.households.needs.find((n) => n.key === 'burn');
    for (const tier of ['thorp', 'hamlet', 'village']) {
      const a = supplyAccount(town([], {}, { tier }), t);
      expect(burn(a), tier).toMatchObject({ met: 'gathered', taken: [], use: true });
      expect(a.houses.households.marks, tier).toContain('gathered');
      expect(a.goods.firewood, tier).toBe(undefined);
      expect(a.imports.map((i) => i.good), tier).not.toContain('firewood'); // anchored: the lines above prove the fuel need is in the account, met by gathering
    }
    expect(burn(supplyAccount(town(['charcoal_burner'], {}, { tier: 'village' }), t))).toMatchObject({ met: 'home', taken: [{ good: 'charcoal', from: { kind: 'house', key: 'charcoal_burner' } }] });
    const open = supplyAccount(town([], {}, { tier: 'town' }), t);
    expect(burn(open)).toMatchObject({ met: 'broughtIn', use: false });
    expect(importOf(open, 'firewood')).toEqual({ good: 'firewood', takers: ['households'] });
    const closed = supplyAccount(town([], {}, { tier: 'town', road: 'closed' }), t);
    expect(burn(closed).met).toBe('unmet');
    expect(causesOf(closed, 'households')).toContain('noRoad:firewood');
    expect(burn(supplyAccount(town(['charcoal_burner'], {}, { tier: 'city', road: 'closed' }), tables({ charcoal_burner: R([], ['charcoal']) }, {}))).met).toBe('home');
  });
  it('UNIT X (E-105 point 4 (c); the chair\'s line of 16:11 UTC): MUST, A GOOD MADE HERE THAT NO ONE HERE TAKES, IS SOLD; MAY, ONE THAT SOMEONE TAKES, IS USED AND SOLD ONLY WHERE THE LIST NAMES IT', () => {
    const t = tables({ cobbler: R([['leather']], ['boots']) }, HUNT);
    const a = supplyAccount(town(['cobbler'], { hunting_grounds: 'sound' }), t);
    expect(a.goods.raw_hides).toMatchObject({ pool: 'must', ends: ['sold'], soldBecause: 'noTaker' });
    // H1 is the townsfolk taking it (the chair, (a)): the boots are MAY, used, not sold off the list
    expect(a.goods.boots).toMatchObject({ pool: 'may', ends: ['used'], soldBecause: null, heldBecause: 'taken', takers: ['households'] });
    expect(a.must).toEqual(['furs', 'raw_hides']);
    expect(a.may).toEqual(['boots']);
    expect(exportOf(a, 'boots')).toBe(null);
    // listed: used and sold, the sale with a cause of its own
    const listed = supplyAccount(town(['cobbler'], { hunting_grounds: 'sound' }, { listed: ['boots'] }), t);
    expect(listed.goods.boots).toMatchObject({ pool: 'may', ends: ['sold', 'used'], soldBecause: 'listed', heldBecause: null });
    expect(exportOf(listed, 'boots')).toEqual({ good: 'boots', makers: ['cobbler'], because: 'listed' });
    expect(listed.may).toEqual(['boots']);
    // a MUST good is sold whether listed or not; a listed good not made here is no part of the account
    expect(supplyAccount(town(['cobbler'], { hunting_grounds: 'sound' }, { listed: ['raw_hides', 'bar_iron'] }), t).exports.map((e) => e.good)).toEqual(['furs', 'raw_hides']);
  });
  it('UNIT X (d), THE WIDENING: A HOUSE THAT WORKS A GOOD IS A TAKER: the tannery\'s hides and the cobbler\'s leather are MAY; listed, sold', () => {
    const t = tables({ tannery: R([['raw_hides']], ['leather']), cobbler: R([['leather']], ['boots']) }, HUNT, { households: [] });
    const a = supplyAccount(town(['tannery', 'cobbler'], { hunting_grounds: 'sound' }), t);
    expect(a.goods.raw_hides).toMatchObject({ pool: 'may', ends: ['used'], heldBecause: 'taken' });
    expect(a.goods.leather).toMatchObject({ pool: 'may', ends: ['used'], heldBecause: 'taken' });
    const known = supplyAccount(town(['tannery', 'cobbler'], { hunting_grounds: 'sound' }, { listed: ['leather'] }), t);
    expect(known.goods.leather).toMatchObject({ pool: 'may', ends: ['sold', 'used'], soldBecause: 'listed' });
    expect(known.goods.raw_hides.ends).toEqual(['used']);
  });
  it('UNIT X: A SALT TOWN SELLS ITS LISTED SALT, which its townsfolk also take (salt is not eaten: no bar)', () => {
    const t = tables({ salt_works: R([], [], { wins: ['salt_flats'], deposit: true }) }, { salt_flats: G(['salt']) });
    const a = supplyAccount(town(['salt_works'], { salt_flats: 'sound' }, { listed: ['salt'] }), t);
    expect(a.goods.salt).toMatchObject({ pool: 'may', ends: ['sold', 'used'], soldBecause: 'listed', takers: ['households'] });
    expect(supplyAccount(town(['salt_works'], { salt_flats: 'sound' }), t).goods.salt).toMatchObject({ pool: 'may', ends: ['used'], heldBecause: 'taken' });
  });
  it('UNIT X (iv), THE BAR OF FOOD (the chair, (b)): a good the townsfolk eat (the eat and alsoEat rows, the held foods) is never sold while the town is short or only fed; over, it is MAY', () => {
    const t = tables({}, HUNT);
    for (const food of ['fed', 'short']) {
      const a = supplyAccount(town([], { hunting_grounds: 'sound' }, { food, listed: ['game_meat'] }), t);
      expect(a.goods.game_meat, food).toMatchObject({ pool: null, ends: ['used'], heldBecause: 'barFood', soldBecause: null });
      expect(a.may, food).not.toContain('game_meat'); // anchored: the line above proves game_meat is in the account, held by the bar of food
      expect(exportOf(a, 'game_meat'), food).toBe(null);
    }
    const over = supplyAccount(town([], { hunting_grounds: 'sound' }, { food: 'over', listed: ['game_meat'] }), t);
    expect(over.goods.game_meat).toMatchObject({ pool: 'may', ends: ['sold', 'used'], soldBecause: 'listed' });
    // wildfowl and honey are alsoEat; bread a held food
    const fowl = tables({}, { marsh: G(['waterfowl']) });
    expect(supplyAccount(town([], { marsh: 'sound' }, { listed: ['waterfowl'] }), fowl).goods.waterfowl.heldBecause).toBe('barFood');
    expect(supplyAccount(town([], { marsh: 'sound' }, { food: 'over', listed: ['waterfowl'] }), fowl).goods.waterfowl.soldBecause).toBe('listed');
  });
  it('UNIT X: THE CROP OF A TOWN OVER IS MUST though a house works it; not over, the mill\'s grain is barred as eaten', () => {
    const t = tables({ mill: R([['grain']], ['flour']) }, GRAIN);
    const over = supplyAccount(town(['mill'], { grain_fields: 'sound' }, { food: 'over' }), t);
    expect(over.goods.grain).toMatchObject({ pool: 'must', ends: ['sold', 'used'], soldBecause: 'foodOver' });
    expect(over.must).toContain('grain');
    const fed = supplyAccount(town(['mill'], { grain_fields: 'sound' }, { listed: ['grain', 'flour'] }), t);
    expect(fed.goods.grain).toMatchObject({ pool: null, heldBecause: 'barFood' });
    expect(fed.goods.flour).toMatchObject({ pool: null, heldBecause: 'barFood' });
    expect(fed.exports).toEqual([]);
  });
  it('UNIT X (i): THE ROAD CLOSED: no pool and nothing sold, whatever the list names', () => {
    const t = tables({ cobbler: R([['leather']], ['boots']), tannery: R([['raw_hides']], ['leather']) }, HUNT);
    const a = supplyAccount(town(['cobbler', 'tannery'], { hunting_grounds: 'sound' }, { road: 'closed', listed: ['boots', 'raw_hides'] }), t);
    expect(a.must).toEqual([]);
    expect(a.may).toEqual([]);
    expect(a.exports).toEqual([]);
    expect(a.goods.boots).toMatchObject({ pool: null, soldBecause: null });
  });
  it('UNIT X: THE STANDING RULES HOLD: a good made to order, for own use or on unnamed land is in neither pool and never sold, listed or not', () => {
    const t = tables({ blacksmith: R([], ['tools'], { toOrder: ['arms'] }), garrison: R([['arms']], ['defence']), access_to_external_mill: R([['grain']], ['flour'], { ownUse: true }), subsistence_farming: R([], [], { wins: ['grain_fields'] }) }, GRAIN);
    const a = supplyAccount(town(['blacksmith', 'garrison', 'access_to_external_mill', 'subsistence_farming'], {}, { tier: 'town', food: 'over', listed: ['arms', 'flour', 'grain'] }), t);
    expect(a.goods.arms).toMatchObject({ pool: null, heldBecause: 'toOrder', soldBecause: null });
    expect(a.goods.flour).toMatchObject({ pool: null, heldBecause: 'ownUse', soldBecause: null });
    expect(a.goods.grain).toMatchObject({ pool: null, heldBecause: 'unnamedLand', soldBecause: null });
    for (const g of ['arms', 'flour', 'grain']) { expect(a.must).not.toContain(g); expect(a.may).not.toContain(g); expect(exportOf(a, g)).toBe(null); } // anchored: the three lines above prove each of the three goods is in the account, in neither pool
  });
  it('UNIT X: WITH NO LIST GIVEN (the engine step\'s call at birth) the pools are named and no MAY good is sold; the pools are sorted', () => {
    const t = tables({ cobbler: R([['leather']], ['boots']), tailor: R([['cloth']], ['clothing']) }, { ...HUNT, grazing_land: G(['wool']) });
    const a = supplyAccount(town(['cobbler', 'tailor'], { hunting_grounds: 'sound', grazing_land: 'sound' }, { tier: 'town' }), t);
    expect(a.may).toEqual(['boots', 'clothing']);
    expect(a.must).toEqual(['furs', 'raw_hides', 'wool']);
    expect(a.exports.map((e) => `${e.good}:${e.because}`)).toEqual(['furs:noTaker', 'raw_hides:noTaker', 'wool:noTaker']);
    expect(JSON.stringify(supplyAccount(town(['cobbler', 'tailor'], { hunting_grounds: 'sound', grazing_land: 'sound' }, { tier: 'town', listed: [] }), t))).toBe(JSON.stringify(a));
  });
  it('LIST G (the chair, 16:48 UTC): THE GEM DEPOSITS AND THE PRECIOUS-METAL GROUND GIVE ONLY THROUGH A MINE; the ground gives ore, never refined metal', () => {
    const none = supplyAccount(town([], { gemstone_deposits: 'sound', precious_metals: 'sound' }, { tier: 'town' }));
    expect(none.goods.gems).toBe(undefined);
    expect(none.goods.precious_ore).toBe(undefined);
    expect(none.grounds).toEqual({ gemstone_deposits: { state: 'sound', use: 'unworked' }, precious_metals: { state: 'sound', use: 'unworked' } });
    const mine = supplyAccount(town(['mine'], { gemstone_deposits: 'sound', precious_metals: 'sound' }, { tier: 'town' }));
    expect(mine.houses.mine.makes).toEqual(['gems', 'precious_ore']);
    expect(mine.goods.precious_metals).toBe(undefined);
    expect(mine.grounds.gemstone_deposits.use).toBe('worked');
  });
  it('UNIT AF (E-123 point 2 (b)): ANIMAL FEED IS RAW AND THE PASTURE GIVES IT: a pasture village\'s stables feed at home and bring nothing in; with no stable the feed is sold, having no other end', () => {
    const fed = supplyAccount(town(['stable_yard'], { grazing_land: 'sound' }));
    expect(fed.goods.animal_feed).toMatchObject({ makers: [{ key: 'grazing_land', kind: 'ground' }], takers: ['stable_yard'], ends: ['used'], pool: 'may' });
    expect(fed.houses.stable_yard.state).toBe('sound');
    expect(importOf(fed, 'animal_feed')).toBe(null);
    expect(importOf(fed, 'grain')).toEqual({ good: 'grain', takers: ['households'] }); // the townsfolk's, never the stable's
    const none = supplyAccount(town([], { alpine_pasture: 'sound' }));
    expect(exportOf(none, 'animal_feed')).toEqual({ good: 'animal_feed', makers: ['alpine_pasture'], because: 'noTaker' });
    expect(none.must).toContain('animal_feed');
  });
  it('LIST P (the chair, 18:01 and 18:28 UTC): A LABEL OF THE PACKS THE RECORD HOLDS IS A WANT OF THE TOWNSFOLK, its goods as a need, met at home where made, brought in where not; a label that goes wants nothing; no field, no want', () => {
    const W = ['Fine furs and pelts', 'Exotic incense', 'Undeclared cattle'];
    const fed = supplyAccount(town([], { hunting_grounds: 'sound' }, { tier: 'town', factionWants: W }));
    const want = (a, label) => a.houses.households.needs.find((n) => n.key === 'faction' && n.label === label);
    expect(want(fed, 'Fine furs and pelts')).toMatchObject({ goods: ['furs'], want: true, met: 'home' });
    expect(fed.goods.furs).toMatchObject({ pool: 'may', heldBecause: 'taken' }); // taken here: MAY, sold only where listed
    expect(want(fed, 'Exotic incense')).toMatchObject({ goods: ['incense'], met: 'broughtIn' });
    expect(importOf(fed, 'incense')).toEqual({ good: 'incense', takers: ['households'] });
    expect(want(fed, 'Undeclared cattle')).toBe(undefined);
    expect(importOf(fed, 'livestock')).toBe(null);
    const none = supplyAccount(town([], { hunting_grounds: 'sound' }, { tier: 'town' }));
    expect(none.houses.households.needs.filter((n) => n.key === 'faction')).toEqual([]);
    expect(none.goods.furs).toMatchObject({ pool: 'must', soldBecause: 'noTaker' });
    expect(importOf(none, 'incense')).toBe(null);
    const closed = supplyAccount(town([], {}, { tier: 'town', road: 'closed', factionWants: ['Exotic incense'] }));
    expect(want(closed, 'Exotic incense')).toMatchObject({ met: 'wantUnmet' });
    expect(want(closed, 'Exotic incense').causes).toEqual([]); // a want done without is never a shortage and keeps no cause
    // K2 (c): a house on land the record does not name wins what the town takes, the packs' wants among it.
    const lodge = supplyAccount(town(['hunter_s_lodge'], {}, { tier: 'town', factionWants: ['Fine furs and pelts'] }));
    expect(lodge.goods.furs).toMatchObject({ heldBecause: 'unnamedLand', takers: ['households'] });
    expect(want(lodge, 'Fine furs and pelts')).toMatchObject({ met: 'home' });
    expect(supplyAccount(town(['hunter_s_lodge'], {}, { tier: 'town' })).goods.furs).toBe(undefined);
  });
  it('THE TABLES AS THE DATA MODULES HOLD THEM TODAY are what the account reads by default', () => {
    expect(SUPPLY_TABLES.goods).toBe(SUPPLY_GOODS);
    expect(SUPPLY_TABLES.households).toBe(HOUSEHOLD_NEEDS);
    expect(() => supplyAccount(town(['glassblower'], { glass_sand: 'sound' }))).not.toThrow();
  });
});
