/**
 * tests/domain/coherence/slipsEconomyWords.test.js: ONE CASE FOR EACH FAULT OF THE ECONOMY LIST (docs/chair/2026-12-25/slips/economy.md): the smallest
 * record in which two pages said what cannot both be true. The sweep over whole births stands beside it (slipsEconomy.test.js).
 */
import { describe, expect, test, vi } from 'vitest';
import { FOOD_CULTURE } from '../../../src/data/dailyLife/foodCulture.js';
import { DOSSIER_STATE_PROSE_ECONOMY } from '../../../src/data/dossierStateProse/economy.generated.js';
import { DOSSIER_STATE_PROSE_GENERAL } from '../../../src/data/dossierStateProse/general.generated.js';
import { chainSourceOf } from '../../../src/domain/display/chainHouses.js';
import { chainsOnPage } from '../../../src/domain/display/chainsOnPage.js';
import { chainLineShown, supplyOfHouse, supplyOfRow } from '../../../src/domain/display/supplyShown.js';
import { serviceHousesOnCard } from '../../../src/domain/display/economicsCrisisMarks.js';
import { exportPotentialShown } from '../../../src/domain/display/exportPotentialShown.js';
import { LINES_RESAID, lineResaid } from '../../../src/domain/display/linesResaid.js';
import { pricedText } from '../../../src/domain/display/priceLines.js';
import { priceReasonLine, reasonOnPage } from '../../../src/domain/display/priceReasons.js';
import { serviceLinePrinted } from '../../../src/domain/display/serviceLinePrinted.js';
import { commercePoolKey } from '../../../src/domain/display/stateProse/generalStateProse.js';
import { chainOutputsShown, importsAsPrinted, tradeListsAsPrinted } from '../../../src/domain/display/tradeListDisplay.js';
import { foodwaysLineOf, sellsOwnGrain } from '../../../src/domain/foodways.js';
import { resourceGapLines } from '../../../src/domain/display/validationOnPage.js';
import { rawGoodsWonHereToo, wareBroughtIn } from '../../../src/domain/supply/broughtIn.js';
import { wantOnPrices } from '../../../src/domain/display/wantOnPrices.js';
import { filterDeclared } from '../../../src/domain/facts/drawDeclared.js';
import { housesShortOf } from '../../../src/domain/facts/houseInputAtHand.js';
import { chainHousesOf } from '../../../src/domain/display/chainHouses.js';
import { incomeDescShown } from '../../../src/domain/display/economicsCrisisMarks.js';
import { foodSentenceOf } from '../../../src/domain/display/foodAccountShown.js';
import { foodRowShown } from '../../../src/domain/display/foodRowShown.js';
import { dailyFoodOf, stapleSaid } from '../../../src/domain/display/stapleSaid.js';
import { keepAsTyped, letPageGo, townPrinted } from '../../../src/domain/display/townPrinted.js';
import { WANTING_LINES } from '../../../src/domain/display/wantingLines.js';
import { collectPlotHooks } from '../../../src/domain/dossier/plotHooks.js';
import { foodBandShownKey } from '../../../src/domain/facts/foodBandShown.js';
import { foodGapCounts } from '../../../src/domain/facts/foodGap.js';
import { foodLeansOnMagic } from '../../../src/domain/magicReliance.js';

vi.unmock('../../../src/domain/display/townPrinted.js');

/** A town with an account of goods. @param {{ houses?: string[], imports?: string[], exports?: string[], local?: string[], chains?: any[], marks?: any[], prices?: any[], services?: any, near?: string[], spent?: string[], more?: any, food?: any }} given */
const townOf = ({ houses = [], imports = [], exports = [], local = [], chains = [], marks = [], prices = [], services = {}, near = [], spent = [], more = {}, food = {} } = {}) => ({
  name: 'Harrow', tier: 'town',
  config: { _fortuneLawVersion: 3, stressTypes: [], tradeRouteAccess: 'road', terrainType: 'plains', nearbyResources: near, nearbyResourcesDepleted: spent },
  institutions: houses.map((name) => ({ name, category: 'Crafts' })), availableServices: services, npcs: [],
  economicState: { activeChains: chains, primaryImports: imports, primaryExports: exports, localProduction: local, supplyMarks: marks, priceSteps: prices, foodSecurity: { foodRecord: food } }, ...more,
});
const chainOf = (/** @type {any} */ over) => ({ needKey: 'raw_extraction', status: 'running', outputs: [], processingInstitutions: [], ...over });
/** @param {any} town @param {string} id */
const card = (town, id) => /** @type {any} */ (chainsOnPage(town).find((c) => c.chainId === id));
/** @param {any} corpus @param {string} block @param {string} pool @param {number} vid */
const lineOf = (corpus, block, pool, vid) => corpus[block].pools[Object.keys(corpus[block].pools).find((k) => k.startsWith(pool)) ?? ''].find((/** @type {any} */ v) => v.vid === vid);

describe('food', () => {
  test('"enough to eat, or near enough" is for a place without a surplus', () => {
    expect(lineOf(DOSSIER_STATE_PROSE_ECONOMY, 'DS-ECO-9', 'SECURE', 1).marks).toContain('no food surplus');
  });
  test('"and still have its bread" is for a place that has enough food', () => {
    const line = DOSSIER_STATE_PROSE_ECONOMY['DS-ECO-1'].pools['COMBINATION C1: a high rung on a working approach'].find((/** @type {any} */ v) => /still have its bread/.test(v.text));
    expect(line?.marks).toContain('food: ≥ secure');
  });
  test('"simple food, and enough of it" does not stand where the page prints that the place falls short', () => {
    const facts = /** @type {any} */ ({ famine: { band: 'pressured', shownBand: 'pressured' }, foodSources: [] });
    expect(filterDeclared(FOOD_CULTURE.adequate, { facts, poolId: 'x', surface: 'dailyLife' }).map((l) => l.id)).not.toContain('A3');
  });
  test('a place that sells its own grain names its fields', () => {
    const food = { foodSources: ['livestock'], foodwaysLine: 'Its own food is meat and milk from the herds.' };
    expect(foodwaysLineOf(townOf({ houses: ['Mill'], exports: ['Grain surplus'], food }))).toBe('Its own fields give it grain, and beyond that its food is meat and milk from the herds.');
    expect(foodwaysLineOf(townOf({ houses: ['Subsistence farming'], exports: ['Grain surplus'], food }))).toBe('Its own fields give it grain, and beyond that its food is meat and milk from the herds.');
    expect(foodwaysLineOf(townOf({ houses: ['Mill'], food }))).toBe('Its own food is meat and milk from the herds.');
    expect(sellsOwnGrain(townOf({ exports: ['Grain surplus (transit)'] }))).toBe(false);
  });
  test('a place set low on the ladder for few kinds of food, with nobody short, says why', () => {
    const said = (/** @type {any} */ record) => foodSentenceOf({ name: 'Harrow' }, { foodSecurity: { foodRecord: record } }, { importCoverage: 0, magicFoodOffset: 0 }, { deficitPct: 0 }, {}, false, false);
    expect(said({ band: 'pressured', staple: { short: 2 }, storageMonths: 4 })).toBe("What is grown here covers each day's food, though it is of few kinds.");
    expect(said({ band: 'pressured', staple: { short: 2 }, storageMonths: 1 })).toBe("What is grown here covers each day's food, though it is of few kinds and little is put by against a bad year.");
    expect(said({ band: 'secure', staple: { short: 2 }, storageMonths: 4 })).toBe("What is grown here covers each day's food.");
  });
  test('warehouses fill after the harvest only where grain is grown', () => {
    const line = DOSSIER_STATE_PROSE_GENERAL['DS-GEN-13'].pools.WAREHOUSES.find((/** @type {any} */ v) => /fill after the harvest/.test(v.text));
    expect(line?.marks).toContain('grain');
  });
});

describe('who makes what, and of what', () => {
  test('the news is printed and cried by those who do it, and has no card where nobody does', () => {
    const news = chainOf({ needKey: 'knowledge_information', chainId: 'news_information', status: 'operational', processingInstitutions: ["Cartographer's guild"], outputs: ['Broadsheets', 'Public proclamations'] });
    const town = townOf({ houses: ["Cartographer's guild", 'Printing house', 'Town crier'], chains: [news], services: { information: [{ name: 'Broadsheet publication', institution: 'Printing house' }, { name: 'Official announcements', institution: 'Town crier' }] } });
    expect(card(town, 'news_information').processingInstitutions).toEqual(['Printing house', 'Town crier']);
    expect(chainsOnPage(townOf({ houses: ["Cartographer's workshop"], chains: [news] }))).toEqual([]);
  });
  test('leather goods and kept food come from those who make them, not from the stables', () => {
    const beasts = chainOf({ needKey: 'food_security', chainId: 'livestock', processingInstitutions: ['Stable district'], outputs: ['Preserved foods', 'Leather goods'] });
    expect(card(townOf({ houses: ['Stable district', 'Butchers (3-8)', "Cobbler's guild"], chains: [beasts], food: { growsMoreThanEats: true } }), 'livestock').processingInstitutions).toEqual(['Butchers (3-8)', "Cobbler's guild"]);
  });
  test('horses are sold from the stables, coin is struck at the mint', () => {
    const horses = chainOf({ needKey: 'food_security', chainId: 'animal_husbandry', processingInstitutions: ['Merchant guilds (3-8)'], outputs: ['Draft horses'] });
    expect(card(townOf({ houses: ['Merchant guilds (3-8)', 'Stable district'], chains: [horses] }), 'animal_husbandry').processingInstitutions).toEqual(['Stable district']);
    const coin = chainOf({ chainId: 'precious_metals_mining', processingInstitutions: ['Specialized metalworkers'], outputs: ['Coin minting'] });
    expect(card(townOf({ houses: ['Specialized metalworkers', 'Mint (official)'], chains: [coin], services: { financial: [{ name: 'Coin production', institution: 'Mint (official)' }] } }), 'precious_metals_mining').processingInstitutions).toContain('Mint (official)');
    expect(chainOutputsShown(coin, /** @type {never} */ (townOf({ houses: ['Specialized metalworkers'], chains: [coin] })))).toEqual([]);
  });
  test('where wool is woven, dyed and tailored, only the fulling mill is said to be lacking', () => {
    const gaps = [{ chain: 'wool', missing: ['Fulling mill'], impact: 'Cannot produce final goods, limited to intermediate products', severity: 'medium' }];
    const cloth = chainOf({ needKey: 'manufacturing', chainId: 'textiles', resourceInputKey: 'grazing_land', resourceInputAvailable: true, processingInstitutions: ["Weavers' guild"], outputs: ['Cloth'] });
    const lines = resourceGapLines(/** @type {never} */ (townOf({ houses: ["Weavers' guild", 'Dyer'], near: ['grazing_land'], chains: [cloth], more: { resourceAnalysis: { gaps } } }))).map((l) => l.impact);
    expect(lines).toEqual(['Wool is woven here, and there is no fulling mill for the cloth.']);
  });
  test('swords are hired from the company that hires them out, not from the watch', () => {
    expect(serviceHousesOnCard({ label: 'Military Contracts', institutions: ['mercenary quarter', 'professional city watch'] }, townOf())).toEqual(['mercenary quarter']);
    // the record may file the watch alone, where the company that hires stands beside it
    expect(serviceHousesOnCard({ label: 'Military Contracts', institutions: ['professional city watch'] }, townOf({ houses: ['Professional city watch', 'Hired blades'] }))).toEqual(['Hired blades']);
  });
  test('a charcoal burner beside worked-out seams burns wood', () => {
    const fuel = chainOf({ chainId: 'fuel', resource: 'Coal or peat deposits', resourceKey: 'coal_deposits', resourceDepleted: true, resourceActive: false, processingInstitutions: ['Charcoal burner'], outputs: ['Coal', 'Peat fuel'] });
    const shown = card(townOf({ houses: ['Charcoal burner', 'Mine'], chains: [fuel], near: ['coal_deposits'], spent: ['coal_deposits'] }), 'fuel');
    expect(shown.outputs).toEqual(['Charcoal', 'Peat fuel']);
    expect(chainSourceOf(shown)).toBeNull();
  });
  test('a worked-out ground is no source: a chain at work names none, a harvest has no card, and a ground that stands in is named', () => {
    const cloth = chainOf({ needKey: 'manufacturing', chainId: 'textiles', resource: 'Grazing land', resourceKey: 'grazing_land', resourceCondition: 'depleted', resourceDepleted: true, processingInstitutions: ['Weavers/Textile workers'] });
    const reeds = chainOf({ chainId: 'reed_marsh', resource: 'Marshlands', resourceKey: 'marshlands', resourceCondition: 'depleted', resourceDepleted: true, processingInstitutions: ['Thatcher'] });
    const wax = chainOf({ needKey: 'manufacturing', chainId: 'beekeeping_wax', resource: 'Wild foraging areas', resourceKey: 'foraging_areas', resourceCondition: 'depleted', resourceDepleted: true, substituteActive: true, resourceInputKey: 'ancient_grove', resourceInputCondition: 'available', resourceInputAvailable: true, processingInstitutions: ['Chandler'] });
    const town = townOf({ houses: ['Weavers/Textile workers', 'Thatcher', 'Chandler'], chains: [cloth, reeds, wax], near: ['grazing_land', 'marshlands', 'foraging_areas', 'ancient_grove'], spent: ['grazing_land', 'marshlands', 'foraging_areas'] });
    expect(card(town, 'textiles')).toBeDefined();
    expect(chainSourceOf(card(town, 'textiles'))).toBeNull();
    expect(card(town, 'reed_marsh')).toBeUndefined();
    expect(chainSourceOf(card(town, 'beekeeping_wax'))).toBe('Ancient grove');
    expect(chainSourceOf(card(townOf({ houses: ['Weavers/Textile workers'], chains: [{ ...cloth, status: 'impaired', supply: { state: 'short', wares: ['wool'] } }], near: ['grazing_land'], spent: ['grazing_land'] }), 'textiles'))).toBe('Grazing land');
  });
  test('where magic makes up for a worked-out ground, its harvest stands, and the ground is named only where the note tells of it', () => {
    const more = { defenseProfile: { traditions: { hasArcane: true } }, config: { ...townOf().config, magicExists: true, priorityMagic: 80, nearbyResources: ['stone_quarry', 'foraging_areas'], nearbyResourcesDepleted: ['stone_quarry', 'foraging_areas'] } };
    const at = (/** @type {any} */ over) => chainsOnPage(townOf({ houses: ["Mages' guild", "Wizard's tower", 'Alchemist shop', 'Stone quarry'], chains: [chainOf({ resourceDepleted: true, resourceCondition: 'depleted', ...over })], more }))[0];
    const stone = { chainId: 'stone', resource: 'Stone quarry', resourceKey: 'stone_quarry', processingInstitutions: ['Stone quarry'], magicNote: 'Arcane fabrication and stone-shaping partially offset depleted extraction' };
    const quarry = townOf({ houses: ['Stone quarry'], chains: [chainOf({ resourceDepleted: true, resourceCondition: 'depleted', ...stone })], more });
    expect(chainLineShown(quarry, chainsOnPage(quarry)[0]).word).toBe('Short of stone');
    expect(chainSourceOf(at({ chainId: 'stone', resource: 'Stone quarry', resourceKey: 'stone_quarry', magicNote: 'Arcane fabrication and stone-shaping partially offset depleted extraction' }))).toBe('Stone quarry');
    expect(chainSourceOf(at({ chainId: 'herbalism', resource: 'Wild foraging areas', resourceKey: 'foraging_areas', magicNote: 'Alchemical remedies supplement treatment' }))).toBeNull();
  });
  describe('one reader of a ground that is worked out and that magic helps: the mark, the chain, the resources and the scene', () => {
    const at = (/** @type {string} */ house, /** @type {string} */ ground, /** @type {any} */ over) => townOf({ houses: [house], near: [ground], spent: [ground], chains: [chainOf({ resourceKey: ground, resourceDepleted: true, processingInstitutions: [house], ...over })], more: { defenseProfile: { traditions: { hasArcane: true, hasDruidic: true } } } });
    const says = (/** @type {any} */ town, /** @type {string} */ house) => ({ mark: supplyOfHouse(town, house)?.words ?? null, chain: chainLineShown(town, chainsOnPage(town)[0] ?? town.economicState.activeChains[0]).word,
      resources: resourceGapLines(/** @type {never} */ (town)).map((l) => l.impact), scene: housesShortOf(town).get(house) ?? null });
    test('magic holds it whole: it is sustained, and nothing is lacking', () => {
      expect(says(at('Peat cutter', 'marshlands', { chainId: 'reed_marsh', status: 'magically_sustained', magicNote: 'Druidic forest management accelerates regrowth and sustainable yield' }), 'Peat cutter'))
        .toEqual({ mark: null, chain: 'Magically sustained', resources: [], scene: null });
    });
    test('magic makes up a part: the quarry and its chain are short, and not stopped', () => {
      expect(says(at('Stone quarry', 'stone_quarry', { chainId: 'stone', magicNote: 'Arcane fabrication and stone-shaping partially offset depleted extraction' }), 'Stone quarry'))
        .toEqual({ mark: 'Short of stone', chain: 'Short of stone', resources: ['Short of stone: the stone quarry.'], scene: 'stone' });
    });
    test('no magic: both are stopped, and the resources say why', () => {
      expect(says(at('Stone quarry', 'stone_quarry', { chainId: 'stone' }), 'Stone quarry')).toEqual({ mark: 'Stopped for lack of stone', chain: 'Stopped for lack of stone', resources: ['The stone quarry is worked out.'], scene: 'stone' });
      expect(supplyOfHouse(at('Peat cutter', 'marshlands', { chainId: 'fuel' }), 'Peat cutter')?.words).toBe('Stopped for lack of peat');
    });
    test('all that a quarry sells bears its mark, and a stopped one sends no stone out', () => {
      const row = { name: 'Rubble and aggregate', institution: 'Stone quarry', desc: 'Rough stone.' };
      expect(supplyOfRow(at('Stone quarry', 'stone_quarry', { chainId: 'stone', magicNote: 'Arcane fabrication and stone-shaping partially offset depleted extraction' }), 'service', row)?.words).toBe('Short of stone');
      const town = at('Stone quarry', 'stone_quarry', { chainId: 'stone' });
      expect(tradeListsAsPrinted(/** @type {never} */ ({ ...town, economicState: { ...town.economicState, primaryExports: ['Cut stone', 'Hops'] } }), { audience: 'owner' }).exports).toEqual(['Hops']);
    });
  });
  test('a worked-out quarry gives no stone, though the brickmaker works on', () => {
    const stone = chainOf({ chainId: 'stone', status: 'vulnerable', resource: 'Stone quarry', resourceKey: 'stone_quarry', resourceDepleted: true, processingInstitutions: ['Brickmaker'], outputs: ['Quarried stone', 'Building materials'] });
    expect(card(townOf({ houses: ['Brickmaker'], chains: [stone], near: ['stone_quarry'], spent: ['stone_quarry'] }), 'stone').outputs).toEqual(['Building materials']);
  });
  test('the sea gives no freshwater fish', () => {
    const fish = chainOf({ needKey: 'food_security', chainId: 'fishing', resource: 'Fishing grounds', resourceKey: 'fishing_grounds', processingInstitutions: ['Fish market'], outputs: ['Salted fish', 'Freshwater catch'] });
    // 2026-12-25 (round 2, road, class 5): the town lies at the sea now, since fishing grounds count at the sea alone
    const sea = { config: { ...townOf().config, terrainType: 'coastal', nearbyResources: ['fishing_grounds'] } };
    expect(card(townOf({ houses: ['Fish market'], chains: [fish], more: sea }), 'fishing').outputs).toEqual(['Salted fish']);
  });
  test('a mine that is worked out sells no ore', () => {
    const town = townOf({ houses: ['Mine'], near: ['iron_deposits'], spent: ['iron_deposits'], imports: ['Iron ore (local iron mines exhausted)'], marks: [{ house: 'Mine', state: 'bought', wares: ['iron_ore'] }] });
    expect(supplyOfHouse(town, 'Mine')?.words).toBe('Stopped for lack of iron ore');
    const iron = chainOf({ chainId: 'iron', processingInstitutions: ['Mine', 'Blacksmiths'], outputs: ['Quality tools and weapons'] });
    expect(card(townOf({ houses: ['Mine', 'Blacksmiths (3-10)'], near: ['iron_deposits'], spent: ['iron_deposits'], chains: [iron] }), 'iron').processingInstitutions).toEqual(['Blacksmiths (3-10)']);
  });
  test('a material finished here is not noted as half-finished', () => {
    const leather = chainOf({ needKey: 'manufacturing', chainId: 'leather_goods', processingInstitutions: ['Tannery', 'Cobbler'], outputs: ['Boots and shoes'] });
    const more = { resourceAnalysis: { exports: [{ product: 'Leather', chain: 'animal hides', reason: 'Partial processing - worked only to semi-finished goods' }] } };
    expect(exportPotentialShown(townOf({ houses: ['Tannery', 'Cobbler'], chains: [leather], more }))[0].reason).toBe('');
    expect(exportPotentialShown(townOf({ houses: ['Tannery'], chains: [], more }))[0].reason).toMatch(/semi-finished/);
  });
  test('money changers are not "the bank"', () => {
    const inst = { hasBank: true, hasMerchantGuild: true, hasGuild: true };
    expect(commercePoolKey(inst, townOf({ houses: ['Money changers'] }))).toBe('COMMERCE: a merchant guild, no bank');
    expect(commercePoolKey(inst, townOf({ houses: ['Banking houses'] }))).toBe('COMMERCE: a bank');
  });
});

describe('what comes from outside', () => {
  test('"Trade dependent" asks the list of imports', () => {
    const marks = [{ house: 'Cobbler', state: 'bought', wares: ['leather'] }];
    expect(supplyOfHouse(townOf({ houses: ['Cobbler'], marks, imports: ['Salt'] }), 'Cobbler')).toBeNull();
    expect(supplyOfHouse(townOf({ houses: ['Cobbler'], marks, imports: ['Raw hides and animal products'] }), 'Cobbler')?.words).toBe('Trade dependent');
    expect(supplyOfHouse(townOf({ houses: ['Cobbler'], marks: [{ ...marks[0], state: 'short' }], imports: ['Salt'] }), 'Cobbler')?.words).toBe('Short of leather');
  });
  test('a reason names the ware the imports have, or says that there is too little of it here', () => {
    const said = (/** @type {string} */ why, /** @type {string[]} */ imports, row = {}) => priceReasonLine(reasonOnPage(why, townOf({ imports }), row));
    expect(said('outside:leather', ['Salt'])).toBe('Too little leather here.');
    expect(said('outside:bread', ['Grain'])).toBe('Needs grain from outside.');
    expect(said('outside:bread', ['Grain'], { name: 'Lodging (rooms to let)', institution: 'Alehouse' })).toBeNull(); // ROUND 2, trade 12: food is no reason for a room
    expect(said('outside:tallow', ['Salt'], { name: 'Beeswax candles', institution: 'Chandler' })).toBe('There is too little of it.');
    expect(said('short:iron_ore', ['Salt'])).toBe('Short of iron ore.');
    // the bare reason, of an entry that is itself the ware
    const boots = { name: 'Standard boots', institution: 'Cobbler' };
    expect(said('outside', ['Salt'], boots)).toBe('There is too little of it.');
    expect(said('outside', ['Leather'], boots)).toBe('Needs leather from outside.');
    expect(said('outside', ['Boots'], boots)).toBe('Some of it has to come from outside.');
  });
  test('the same goods stand once on the imports, and nobody buys in what only a mage can use', () => {
    const imports = ['Incense and ritual oil', 'Incense, ritual oil, sacred texts, and vestment cloth (bulk)', 'Salt', 'Salt slabs', 'Arcane reagents and energy (local ley node exhausted)'];
    expect(importsAsPrinted(/** @type {never} */ (townOf({ imports }))).arriving).toEqual(['Incense, ritual oil, sacred texts, and vestment cloth (bulk)', 'Salt', 'Salt slabs']);
  });
  test('a good of the ground on both lists is one the ground gives too little of', () => {
    expect(rawGoodsWonHereToo(['Herbs and forage (local gathering areas exhausted)', 'Salt'], ['Medicinal herbs', 'Honey'])).toEqual(['Herbs and forage (local gathering areas exhausted)']);
    expect(wareBroughtIn(townOf({ imports: ['Timber'] }), 'sawn_timber')).toBe('timber');
  });
});

describe('prices and wants', () => {
  test('a line that calls a drink cheap says nothing of its price', () => {
    expect(serviceLinePrinted('Ale, cider, and common spirits. Often home-brewed. Cheap.')).toBe('Ale, cider, and common spirits. Often home-brewed.');
  });
  test('no good times where trade is slow', () => {
    const want = 'Make the most of the good times at the taverns, and put something by.';
    const at = (/** @type {string} */ price) => townOf({ houses: ['Taverns (5-20)'], services: { food: [{ name: 'Meals', institution: 'Taverns (5-20)', price }] } });
    expect(wantOnPrices(want, at('quarter_less'))).toBe('Keep the taverns going until trade picks up, and put something by.');
    expect(wantOnPrices(want, at('quarter_more'))).toBe(want);
  });
  test('nobody buys at the market what nobody brings', () => {
    const line = 'The carpenters stand abandoned, a venture of an earlier time: no timber lies near and none is brought in.';
    const town = townOf({ houses: ['Carpenters (5-15)'], more: { resourceAnalysis: { gaps: [{ institution: 'Carpenters (5-15)', chain: 'timber', kind: 'missing', impact: line }] } } });
    expect(wantOnPrices('Buy timber at the market in bulk this season, while the price is still fair.', town)).toBe('Find someone who will bring timber here, and buy it in bulk.');
  });
  test('where iron is in glut its carts are not late', () => {
    const late = 'The iron carts are three weeks late and the carters will not say why. Broken tools stay broken, and work waits.';
    expect(pricedText(late, townOf({ prices: [{ ware: 'bar_iron', step: 'quarter_less' }] }))).toMatch(/^Carts of iron keep coming/);
    expect(pricedText(late, townOf({ prices: [{ ware: 'bar_iron', step: 'half_more' }] }))).toBe(late); // since the third round a cart is late only where iron is dear or somebody is short of it
  });
});

test('a stored line is said in today\'s words, once and for all', () => {
  for (const [was, is] of LINES_RESAID) {
    expect(lineResaid(was), was).toBe(is);
    expect(lineResaid(is), is).toBe(is);
  }
  expect(lineResaid('Harrow takes in a good part of its living from iron and metalwork.')).toBe('Harrow makes part of its living from iron and metalwork.');
  expect(lineResaid('Farm rents are one of the mainstays of Harrow.')).toBe('Farm rents bring Harrow money too.');
  expect(lineResaid('A good share of what Harrow takes in comes from market taxes.')).toBe('Part of what Harrow takes in comes from market taxes.');
});

describe('a class, and not one line', () => {
  const fed = (/** @type {Record<string, unknown>} */ food) => ({ ...townOf(), economicState: { tradeAccess: 'road', foodSecurity: { dailyNeed: 3300, dailyProduction: 2400, importCoverage: 899, magicOffset: 0, deficit: 1, deficitPct: 0, foodRecord: { band: 'secure', gapPct: 0 }, ...food } } });
  test('one threshold says when a gap of food is one', () => {
    expect([foodGapCounts(1, 3300), foodGapCounts(165, 3300), foodGapCounts(166, 3300), foodGapCounts(3, 0), foodGapCounts(0, 10)]).toEqual([false, false, true, true, false]);
    expect([foodBandShownKey({ band: 'secure', gapPct: 5 }), foodBandShownKey({ band: 'secure', gapPct: 6 }), foodBandShownKey({ band: 'pressured', gapPct: 0 })]).toEqual(['secure', 'pressured', 'pressured']);
  });
  test('a pound of rounding is no shortfall, and the account adds up', () => {
    expect(foodRowShown(fed({}), true)).toMatchObject({ deficitPct: 0, fb: { dailyProduction: 2400, importCoverage: 900, deficit: 0, surplus: 0 } });
    expect(foodRowShown(fed({ dailyProduction: 3299, importCoverage: 0 }), false)).toMatchObject({ fb: { dailyProduction: 3300, importCoverage: 0, deficit: 0 } });
    expect(foodRowShown(fed({ importCoverage: 600, deficit: 300, deficitPct: 9 }), true)).toMatchObject({ deficitPct: 9, fb: { importCoverage: 600, deficit: 300 } });
  });
  test('two pounds of food by magic are leaned on by nobody', () => {
    expect([foodLeansOnMagic(fed({ magicOffset: 2 })), foodLeansOnMagic(fed({ magicOffset: 165 }))]).toEqual([false, true]);
  });
  test('an income is one of the largest where its share is', () => {
    const desc = 'Duties on goods sold in each district, one of the largest sources of public money.';
    const at = (/** @type {number[]} */ ...others) => incomeDescShown({ ...townOf(), economicState: { incomeSources: [...others.map((percentage) => ({ source: 'Rents', percentage })), { source: 'Market Taxes', percentage: 5, desc }] } }, { source: 'Market Taxes', percentage: 5, desc });
    expect(at(40, 30)).toBe(desc);
    expect(at(40, 30, 20)).toBe('Duties on goods sold in each district.');
  });
  test('the docks take the harbour\'s dues and load its goods; a caravan\'s post does it where there are none', () => {
    const via = (/** @type {string} */ id, /** @type {string} */ access, /** @type {string[]} */ ...houses) => {
      const town = townOf({ houses, chains: [chainOf({ chainId: id, processingInstitutions: ["Caravaneer's post", 'Toll bridge', 'Coaching inn'] })] });
      town.config.tradeRouteAccess = access;
      return chainHousesOf(card(town, id).processingInstitutions, houses, { chain: card(town, id), town }).map((h) => h.name);
    };
    expect(via('crossroads_trade', 'port', "Caravaneer's post", 'Docks/port facilities')).toEqual(['Docks and wharves']);
    expect(via('crossroads_trade', 'road', "Caravaneer's post", 'Toll bridge')).toEqual(['Toll bridge']);
    expect(via('warehouse_logistics', 'port', "Caravaneer's post", 'Docks/port facilities')).toEqual(['Docks and wharves']);
    expect(via('warehouse_logistics', 'road', "Caravaneer's post")).toEqual(["Caravaneer's post"]);
  });
  test('a line on the want of a good stands where it is felt, and tells of the same trouble where it is not', () => {
    for (const { said, of, still } of WANTING_LINES) {
      const ware = of[0] ?? 'salt';
      expect(pricedText(said, townOf({ prices: [{ ware, step: 'half_more' }] })), said).toBe(said);
      expect(pricedText(said, townOf({ houses: ['Blacksmith'], marks: [{ house: 'Blacksmith', state: 'short', wares: [ware] }] })), said).toBe(said);
      expect(pricedText(said, townOf({ houses: ['Blacksmith'], marks: [{ house: 'Blacksmith', state: 'bought', wares: [ware] }] })), said).toBe(still);
      expect(pricedText(said, { economicState: {} }), said).toBe(said); // an older settlement stores no prices
    }
  });
  test('a saved settlement\'s hooks are said on the prices it holds, and a gap that is rounding has none', () => {
    const plotHooks = [{ category: 'Strategic Resource', hook: WANTING_LINES[0].said }, { category: 'Trade Monopoly', hook: WANTING_LINES[12].said }];
    const hooks = (/** @type {number} */ deficit) => collectPlotHooks(/** @type {never} */ ({ ...townOf(), economicState: { ...fed({ deficit }).economicState, priceSteps: [] }, economicViability: { plotHooks } })).map((h) => h.text);
    expect(hooks(1)).toEqual([WANTING_LINES[0].still]);
    expect(hooks(900)).toEqual([WANTING_LINES[0].still, WANTING_LINES[12].still]);
  });
});

describe('the daily food in the grain of the place', () => {
  const eats = (/** @type {Record<string, unknown>} */ staple) => ({ name: 'Harrow', economicState: { foodSecurity: { foodRecord: { staple } } } });
  const RICE = eats({ need: 'farmed', mix: { bread_grain: 0.2, rice: 0.8, maize: 0 } }), MAIZE = eats({ need: 'bought', mix: { bread_grain: 0, rice: 0, maize: 1 } });
  test('what is eaten each day is read off the stored staple', () => {
    expect([dailyFoodOf(RICE), dailyFoodOf(MAIZE), dailyFoodOf(eats({ need: 'substitute', substitute: 'fish', mix: { bread_grain: 1, rice: 0, maize: 0 } })), dailyFoodOf(eats({ need: 'farmed', mix: { bread_grain: 0.8, rice: 0.2, maize: 0 } })), dailyFoodOf({}), dailyFoodOf(null)])
      .toEqual(['rice', 'maize', 'food', null, null, null]);
  });
  test('a line of a pool in the food of the place', () => {
    const LINES = [
      ['If a family\'s short, I put in a bit more flour.', 'If a family\'s short, I put in a bit more.', 'If a family\'s short, I put in a bit more.', 'If a family\'s short, I put in a bit more.'],
      ['The table is fish, with flour from the mill beside it.', 'The table is fish, with rice from the mill beside it.', 'The table is fish, with maize meal from the mill beside it.', 'The table is fish, with grain from the mill beside it.'],
      ['How much? For one loaf?', 'How much? For one bowl of rice?', 'How much? For one maize cake?', 'How much? For one meal?'],
      ['Every week people in Harrow pay more for their bread.', 'Every week people in Harrow pay more for their rice.', 'Every week people in Harrow pay more for their maize.', 'Every week people in Harrow pay more for their food.'],
      ['The bakers have the first bread out as people wake.', 'The bakers have the first bread out as people wake.', 'The bakers have the first bread out as people wake.', 'The bakers have the first bread out as people wake.'],
      ['Flour', 'Milled rice', 'Maize meal', 'Flour'],
    ];
    const said = LINES.map(([line]) => [line, stapleSaid(line, 'rice'), stapleSaid(line, 'maize'), stapleSaid(line, 'food'), stapleSaid(line, null)]);
    expect(said).toEqual(LINES.map(([line, rice, maize, food]) => [line, rice, maize, food, line]));
  });
  test('the page says it, the maker\'s own words stand, and the page let go says bread again', () => {
    const line = 'Nobody here talks about the price of bread.';
    keepAsTyped(RICE);
    expect(townPrinted(line)).toBe('Nobody here talks about the price of rice.');
    keepAsTyped({ ...RICE, npcs: [{ id: 'npc_added_1', secret: 'Bakes bread in the crypt' }] });
    expect(townPrinted('Bakes bread in the crypt')).toBe('Bakes bread in the crypt');
    const open = { ...RICE };
    keepAsTyped(open); letPageGo(RICE);
    expect(townPrinted(line), 'another page was let go').toBe('Nobody here talks about the price of rice.');
    letPageGo(open);
    expect(townPrinted(line)).toBe(line);
  });
});
