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
    expect(said('outside:bread', ['Grain'], { name: 'Lodging (rooms to let)', institution: 'Alehouse' })).toBe('Food costs more here.');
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
    expect(pricedText(late, townOf())).toBe(late);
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
