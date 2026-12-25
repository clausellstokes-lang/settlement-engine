/**
 * tests/domain/coherence/round1WealthWords.test.js: ONE CASE FOR EACH CURE of docs/chair/2026-12-25/round-1/wealth.md: the smallest record in which two
 * pages said what cannot both be true. The sweep over whole births stands beside it (round1Wealth.test.js).
 */
import { describe, expect, test, vi } from 'vitest';
import { DOSSIER_STATE_PROSE_DEFENSE } from '../../../src/data/dossierStateProse/defense.generated.js';
import { DOSSIER_STATE_PROSE_ECONOMY } from '../../../src/data/dossierStateProse/economy.generated.js';
import { CONSTRAINT_VARIANTS } from '../../../src/data/npcStructureVariants.js';
import { criticalImportRow } from '../../../src/domain/display/criticalImportRow.js';
import { incomeDescShown } from '../../../src/domain/display/economicsCrisisMarks.js';
import { effectOfToday } from '../../../src/domain/display/effectsOfToday.js';
import { isolatedTally, siegeTallyLine } from '../../../src/domain/display/impairedListShown.js';
import { lineResaid } from '../../../src/domain/display/linesResaid.js';
import { serviceLinePrinted } from '../../../src/domain/display/serviceLinePrinted.js';
import { shortestGoodOf } from '../../../src/domain/display/shortestGood.js';
import { gradeFitsShares, lastingHeaderKey } from '../../../src/domain/display/stateProse/economyStateProse.js';
import { craftReasonPoolKey } from '../../../src/domain/display/stateProse/generalStateProse.js';
import { importsAsPrinted, needMetBy } from '../../../src/domain/display/tradeListDisplay.js';
import { atomHolds } from '../../../src/domain/facts/factVocabulary.js';
import { factsOf } from '../../../src/domain/facts/factsOf.js';
import { fishOnlyBought, foodSourcesByYield } from '../../../src/domain/facts/foodByYield.js';
import { meets } from '../../../src/domain/facts/criticalImportBroughtIn.js';
import { foodwaysLineOf } from '../../../src/domain/foodways.js';
import { cultureScopeLine } from '../../../src/domain/summary/settlementQuickGuide.js';

vi.unmock('../../../src/domain/display/townPrinted.js');

/** A town with an account of goods. @param {any} [over] @returns {any} */
const townOf = ({ houses = [], imports = [], exports = [], local = [], marks = [], prices = [], near = [], food = {}, security = {}, crises = [], eco = {}, tier = 'town', ...more } = {}) => ({
  name: 'Harrow', tier, config: { _fortuneLawVersion: 3, stressTypes: crises, tradeRouteAccess: 'road', terrainType: 'plains', nearbyResources: near, nearbyResourcesDepleted: [] },
  stress: crises.map((/** @type {string} */ type) => ({ type })), institutions: houses.map((/** @type {string} */ name) => ({ name, category: 'Crafts' })), availableServices: {}, npcs: [],
  economicState: { activeChains: [], primaryImports: imports, primaryExports: exports, localProduction: local, supplyMarks: marks, priceSteps: prices, foodSecurity: { foodRecord: food, ...security }, ...eco }, ...more,
});
/** @param {any} corpus @param {RegExp} text @returns {string[]} the marks of the one line that says it */
const marksOf = (corpus, text) => {
  const lines = Object.values(corpus).flatMap((/** @type {any} */ block) => Object.values(block.pools).flat()).filter((/** @type {any} */ v) => text.test(v.text));
  expect(lines, String(text)).toHaveLength(1);
  return /** @type {any} */ (lines[0]).marks ?? [];
};
const LOW = 'COMBINATION C4: a low rung on a working approach', MIDDLE = 'COMBINATION C3: the middle rungs';

describe('money', () => {
  const struck = (/** @type {string} */ crisis) => townOf({ crises: [crisis], eco: { prosperity: 'Struggling', prosperityStanding: 'Comfortable' } });
  test('the header reads the ordinary standing where a crisis has lowered the word, and the siege keeps its own lines', () => {
    expect(lastingHeaderKey(struck('famine'), 0, 'road')).toBe(MIDDLE);
    expect(lastingHeaderKey(struck('under_siege'), 0, 'road')).toBe(LOW);
    expect(lastingHeaderKey(townOf({ eco: { prosperity: 'Poor', prosperityStanding: 'Poor' } }), 1, 'road')).toBe(LOW);
  });
  test('"lowered by crisis" stands exactly where the header says "before the famine"', () => {
    expect([struck('famine'), townOf({ crises: ['famine'], eco: { prosperity: 'Poor', prosperityStanding: 'Poor' } })].map((s) => atomHolds('lowered by crisis', /** @type {any} */ (factsOf(s))))).toEqual([true, false]);
    for (const line of [/short more often than not/, /never quite makes ends meet/, /essentials and nothing more/, /nothing new goes up/]) expect(marksOf(DOSSIER_STATE_PROSE_ECONOMY, line)).toContain('no lowered by crisis');
  });
  test('the money is told by one word', () => {
    expect(marksOf(DOSSIER_STATE_PROSE_ECONOMY, /neither comfortable nor tight/)).toContain('no deep reserves');
    expect(marksOf(DOSSIER_STATE_PROSE_ECONOMY, /keeps no great hoard/)).toContain('no deep reserves');
    expect(marksOf(DOSSIER_STATE_PROSE_ECONOMY, /essentials and nothing more/)).toContain('nothing laid by');
    expect(CONSTRAINT_VARIANTS.military__stable__dominant.find((row) => /no coin for a larger force/.test(row.text))?.excludes).toContain('deep reserves');
    expect(lineResaid('There is no coin for the repairs and relief that people are asking for.')).toBe('Cannot pay for all the repairs and relief that people are asking for.');
  });
  test('one trade or many: the grade is said where the shares bear it out', () => {
    const rows = (/** @type {number[]} */ ...shares) => shares.map((percentage) => ({ percentage }));
    const specialist = 'Specialized production and trade', few = 'Concentrated \u2014 fewer revenue streams than scale suggests', broad = 'Diversified \u2014 broad institutional economic base';
    expect([gradeFitsShares(specialist, rows(70, 30)), gradeFitsShares(specialist, rows(40, 30, 30))]).toEqual([true, false]);
    expect([gradeFitsShares(few, rows(70, 30)), gradeFitsShares(few, rows(40, 30, 30)), gradeFitsShares(few, Array(10).fill({ percentage: 10 }))]).toEqual([false, true, false]);
    expect([gradeFitsShares(broad, rows(70, 30)), gradeFitsShares(broad, rows(40, 30, 30)), gradeFitsShares(broad, [])]).toEqual([false, true, true]);
  });
  test('a hidden trade is hidden only where no ring is known', () => {
    for (const line of [/names its biggest trade aloud/, /nobody has told them what it is/]) expect(marksOf(DOSSIER_STATE_PROSE_ECONOMY, line)).toContain('crime: \u2264 diffuse');
  });
});

describe('food', () => {
  const herdsAndFish = { foodSources: ['livestock', 'fish'], foodwaysLine: "People here live on the herds' milk and mutton and fish from the local waters." };
  test('the source that yields most comes first, on the desk and in the foodways line', () => {
    const near = ['grazing_land', 'river_fish'];
    expect(foodSourcesByYield(townOf({ near, houses: ['Tannery'], food: herdsAndFish }))).toEqual(['fish', 'livestock']);
    expect(foodwaysLineOf(townOf({ near, houses: ['Tannery'], food: herdsAndFish }))).toBe("People here live on fish from the local waters and the herds' milk and mutton.");
    expect(foodSourcesByYield(townOf({ near, houses: ['Shepherds'], food: herdsAndFish }))).toEqual(['livestock', 'fish']);
    expect(foodSourcesByYield(townOf({ near, houses: ['Tannery'], food: { ...herdsAndFish, failedSource: 'livestock' } }))[0]).toBe('livestock');
    expect(foodSourcesByYield(townOf({ near, houses: ['Farmland'], food: herdsAndFish }))[0]).toBe('grain');
  });
  test('fish that is only bought in is no source', () => {
    const sold = townOf({ houses: ['Fish market'], imports: ['Fish'], food: { foodSources: ['fish'], foodwaysLine: 'Its own food is fish from the local waters.' } });
    expect([fishOnlyBought(sold), foodSourcesByYield(sold), /fish/.test(String(foodwaysLineOf(sold)))]).toEqual([true, [], false]);
    expect(fishOnlyBought(townOf({ near: ['river_fish'], imports: ['Fish'], food: { foodSources: ['fish'] } }))).toBe(false);
  });
  test('no line says that nothing comes in where carts bring food', () => {
    for (const line of [/so what the town raises is what it has/, /room to spare, even in a bad year/]) expect(marksOf(DOSSIER_STATE_PROSE_DEFENSE, line)).toContain('no food brought in');
  });
  test('bread is what most people live on only where grain is raised', () => {
    const line = 'Daily bread, which most people live on. Some of it is better than the rest.';
    expect(serviceLinePrinted(line, townOf({ food: { foodSources: ['livestock'] } }))).toBe('Daily bread. Some of it is better than the rest.');
    expect([serviceLinePrinted(line, townOf({ food: { foodSources: ['grain'] } })), serviceLinePrinted(line)]).toEqual([line, line]);
  });
  test('nobody is said to live by a harvest that a famine took', () => {
    const src = { source: 'Harvest', desc: 'What the households grow and raise on their holdings. Most people here live by it.' };
    expect(incomeDescShown(townOf({ tier: 'hamlet', crises: ['famine'], food: { failedSource: 'fish' } }), src)).not.toMatch(/live by it/);
    expect(incomeDescShown(townOf({ tier: 'hamlet' }), src)).toBe(src.desc);
  });
});

describe('the two trade lists', () => {
  const imports = { critical: ['luxury goods', 'timber'], reasons: { 'luxury goods': 'Hills terrain cannot produce this locally', timber: 'Hills terrain cannot produce this locally' } };
  test('a class word gives way to the good the account holds shortest', () => {
    expect([criticalImportRow(imports, 'salt')?.good, criticalImportRow(imports, null)?.good, criticalImportRow(imports)?.good]).toEqual(['salt', 'timber', 'luxury goods']);
    expect(criticalImportRow({ critical: ['luxury goods', 'spices'], reasons: { ...imports.reasons, spices: 'Hills terrain cannot produce this locally' } }, null)).toBe(null);
    const prices = [{ ware: 'bread', step: 'triple', why: 'short' }, { ware: 'salt', step: 'double', why: 'outside' }, { ware: 'timber', step: 'double', why: 'short' }, { ware: 'wool', step: 'quarter_less', why: 'much' }];
    expect([shortestGoodOf(townOf({ prices })), shortestGoodOf(townOf()), shortestGoodOf({})]).toEqual(['timber', null, undefined]);
  });
  test('a luxury by its own name meets the class word, by both readers', () => {
    for (const good of ['Quetzal feathers and jade', 'Silk', 'Fine metalwork and jewellery']) expect([good, needMetBy('luxury goods', good), meets('luxury goods', good)]).toEqual([good, true, true]);
    for (const good of ['Iron and steel tools', 'Salt', 'Gravel']) expect([good, needMetBy('luxury goods', good), meets('luxury goods', good)]).toEqual([good, false, false]);
  });
  test('the staple has the last place where a twentieth of the food comes in, and the list keeps its length', () => {
    const nine = ['Iron', 'Salt', 'Timber', 'Paper', 'Clay', 'Charcoal', 'Wool', 'Hops', 'Dyes'], security = { importCoverage: 100, dailyNeed: 1000 };
    const { arriving } = importsAsPrinted(townOf({ imports: nine, security, prices: [{ ware: 'dyes', step: 'double', why: 'outside' }] }));
    expect(arriving).toEqual([...nine.filter((good) => good !== 'Hops'), 'Grain']);
    expect(importsAsPrinted(townOf({ imports: ['Iron'], security, food: { staple: { mix: { bread_grain: 0, rice: 1 } } } })).arriving).toEqual(['Iron', 'Rice']);
    expect(importsAsPrinted(townOf({ imports: ['Iron'], security: { importCoverage: 40, dailyNeed: 1000 } })).arriving).toEqual(['Iron']);
  });
  test('what the place makes and does not lack is not on it', () => {
    const town = (/** @type {any[]} */ prices) => importsAsPrinted(townOf({ houses: ['Brewery'], local: ['Ale'], imports: ['Ale', 'Iron'], prices })).arriving;
    expect([town([]), town([{ ware: 'ale', step: 'double', why: 'outside' }])]).toEqual([['Iron'], ['Ale', 'Iron']]);
  });
  test('work is held up only where a card says so', () => {
    const activeChains = [{ chainId: 'tolls', upstreamMissing: ['warehouse_logistics'], processingInstitutions: ['Toll house'] }];
    expect(craftReasonPoolKey({ activeChains, chainHeldUp: () => true })).toBe('STALLED');
    expect(craftReasonPoolKey({ activeChains, chainHeldUp: () => false })).not.toBe('STALLED');
  });
});

describe('what the rest of the page bears', () => {
  test('a habit kept to this day is held against today', () => {
    const stored = 'Every household has put grain by against lean years since the shortage';
    expect(effectOfToday(stored, townOf({ tier: 'hamlet', security: { storageMonths: 1.2 } }))).toBe('Every household put grain by for some years after the shortage');
    expect(effectOfToday(stored, townOf({ tier: 'hamlet', security: { storageMonths: 5 } }))).toBe(stored);
    expect(effectOfToday('A standing levy roster kept ready in the city archive', townOf())).toBe('A levy roster drawn up at the time still lies in the city archive');
    expect(effectOfToday('Several old families have not lived it down', townOf())).toBe('Several old families have not lived it down');
  });
  test('the opening line names a living only where the incomes hold it', () => {
    const line = (/** @type {string} */ key, /** @type {string} */ source) => cultureScopeLine(townOf({ culturalIdentity: { key, label: key }, eco: { incomeSources: [{ source, percentage: 40 }] } }));
    expect([line('arabic', 'Harvest'), line('arabic', 'Toll Revenue')].map((text) => /living on/.test(text))).toEqual([false, true]);
    expect([line('mesoamerican', 'Harvest'), line('steppe', 'Harvest')].filter((text) => /tribute|caravan/.test(text))).toEqual([]);
  });
  test('who goes short is counted off the marks', () => {
    const told = (/** @type {string} */ rest) => `The siege has ${rest}`; // in two parts: no line of the desk is meant
    expect(siegeTallyLine(['Bakers'])).toBe(told('stopped or slowed this institution: Bakers.'));
    expect(siegeTallyLine(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'])).toBe(told('stopped or slowed these 9 institutions: A, B, C, D, E, F and 3 more.'));
    const text = '1 institution operating on stockpiles only (isolated trade): Citizen militia.';
    const marks = ['Blacksmith', 'Carpenter'].map((house) => ({ house, state: 'short', wares: ['timber'] }));
    expect(isolatedTally(text, townOf({ houses: ['Citizen militia', 'Blacksmith', 'Carpenter'], marks }))).toBe('2 institutions operating on stockpiles only (isolated trade): Blacksmith, Carpenter.');
    expect(isolatedTally(text, townOf({ houses: ['Citizen militia'] }))).toBe(text);
  });
});
