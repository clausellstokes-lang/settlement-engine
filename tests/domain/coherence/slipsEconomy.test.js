/**
 * tests/domain/coherence/slipsEconomy.test.js: NO TWO LINES THAT CANNOT BOTH BE TRUE, ON TRADE, FOOD, GOODS AND PRICES. Births of every size, calm and in a
 * crisis, read as the pages, the journal and the book read them. Each case names a pair of lines that readers of whole settlements found side by side
 * (docs/chair/2026-12-25/slips/economy.md) and holds that no birth says both.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { economyDeskRead } from '../../../src/components/new/economyDeskRead.js';
import { flowFiltersOf } from '../../../src/components/new/tabs/economicsView.js';
import { chainHousesOf, chainSourceOf } from '../../../src/domain/display/chainHouses.js';
import { chainPrintName } from '../../../src/domain/display/chainPrintName.js';
import { chainsOnPage } from '../../../src/domain/display/chainsOnPage.js';
import { chainOutputsOnCard } from '../../../src/domain/display/economicsCrisisMarks.js';
import { magicNoteStanding } from '../../../src/domain/display/magicProvisionShown.js';
import { npcGoalShownOf } from '../../../src/domain/display/npcInteriorityRead.js';
import { outputInWords } from '../../../src/domain/display/outputInWords.js';
import { pricesSaidOf } from '../../../src/domain/display/priceShown.js';
import { chainLineShown, supplyOfHouse } from '../../../src/domain/display/supplyShown.js';
import { importsAsPrinted } from '../../../src/domain/display/tradeListDisplay.js';
import { resourceGapLines } from '../../../src/domain/display/validationOnPage.js';
import { WARE_NAMES } from '../../../src/domain/display/wareNames.js';
import { foodwaysLineOf } from '../../../src/domain/foodways.js';
import { waresBroughtBy } from '../../../src/domain/supply/goodsTownInputs.js';
import { waresSold } from '../../../src/domain/supply/waresSold.js';
import { serviceKindOf } from '../../../src/data/serviceKinds.js';
import { OUTSIDER_IMPRESSIONS } from '../../../src/data/dailyLife/outsiderImpressions.js';
import { deriveCausalState } from '../../../src/domain/causalState.js';
import { deriveDailyLife } from '../../../src/domain/dailyLife.js';
import { foundationBandShown } from '../../../src/domain/display/foundationBandShown.js';
import { housesShortOf } from '../../../src/domain/facts/houseInputAtHand.js';
import { GOODS_TABLE } from '../../../src/data/goodsTable.js';
import { buildJournalPages } from '../../../src/foundry/journalPages.js';
import { buildViewModel } from '../../../src/pdf/lib/viewModel.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** The settlements of the list that show the most of it, and births of every size, some in a crisis that moves prices and stores. */
const SEEDS = [
  ...['sl-thorp-1', 'sl-hamlet-1', 'sl-village-1', 'sl-village-2', 'sl-village-3', 'sl-town-1', 'sl-town-2', 'sl-town-3', 'sl-city-1', 'sl-city-2', 'sl-metropolis-1'].map((seed) => ({ seed, size: seed.split('-')[1] })),
  ...SIZES.flatMap((size) => [0, 1].map((n) => ({ seed: `se-${size}-${n}`, size }))),
  ...SIZES.map((size, n) => ({ seed: `se-crisis-${size}`, size, crisis: ['famine', 'indebted', 'wartime', 'under_siege', 'plague_onset', 'mass_migration'][n] })),
];
/** @type {any[]} */
let TOWNS = [];

const list = (/** @type {any} */ v) => (Array.isArray(v) ? v : []);
const nameOf = (/** @type {any} */ x) => String(typeof x === 'string' ? x : x?.name ?? '');
/** The chains as their cards print them. @param {any} s */
function cardsOf(s) {
  const chains = chainsOnPage(s), names = s.institutions.map(nameOf);
  const { lineOf } = flowFiltersOf({ chains, institutionalServices: [], incomeSources: [], town: s, flowFilter: 'all' });
  return chains.map((c) => { const line = lineOf.get(c) ?? [...lineOf.values()].find((l) => l.chain.chainId === c.chainId && l.chain.needKey === c.needKey);
    return { id: c.chainId, word: line?.word ?? '', mark: line?.mark ?? null, dry: c.resourceDepleted === true && !magicNoteStanding(c, s), // a harvest that magic makes up for still stands
      spent: c.resourceDepleted === true && !(magicNoteStanding(c, s) && !/stores|remedies|healing|processed goods/i.test(String(c.magicNote))), // and its ground is named where the note tells of the ground
      from: chainSourceOf(line?.chain ?? c, chainPrintName(line?.chain ?? c, s)),
      via: chainHousesOf(line?.chain?.processingInstitutions ?? c.processingInstitutions, names, { chain: c, town: s }).map((h) => h.name), outs: chainOutputsOnCard(line?.chain ?? c, s, { audience: 'owner' }).slice(0, 3) }; });
}
/** Every entry of Services with what the page says of its price. @param {any} s */
function entriesOf(s) {
  const said = pricesSaidOf(s);
  return Object.values(s.availableServices || {}).flat().filter((r) => r && typeof r === 'object').map((row) => ({ row, price: said?.(row) ?? null }));
}
const RANK = ['half', 'quarter_less', 'usual', 'quarter_more', 'half_more', 'double', 'triple'];
const dearer = (/** @type {any} */ price) => !!price && RANK.indexOf(price.step) > 2;
/** Whether the list of imports names a ware, or what it is made of. @param {any} s @param {string} ware @param {number} [steps] @returns {boolean} */
const brought = (s, ware, steps = 3) => list(s.economicState.primaryImports).some((l) => waresBroughtBy(String(l)).includes(ware))
  || (steps > 0 && (GOODS_TABLE[ware]?.of?.[0]?.any ?? []).some((w) => brought(s, w, steps - 1)));
/** The settlements that hold what is asked, told by seed and by what was found. @param {(t: { s: any, text: string, cards: ReturnType<typeof cardsOf> }) => unknown} found */
const where = (found) => TOWNS.flatMap((t) => { const hit = found(t); return hit && (!Array.isArray(hit) || hit.length) ? [`${t.seed}: ${Array.isArray(hit) ? hit.join('; ') : hit}`] : []; });

beforeAll(async () => {
  await loadGenerationLawPayloads();
  TOWNS = SEEDS.map(({ seed, size, crisis }) => {
    const s = JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig({ settType: size, ...(crisis ? { selectedStresses: [crisis], selectedStressesRandom: false } : {}) }), null, { seed, customContent: {} })));
    return { seed, s, cards: cardsOf(s), text: JSON.stringify(buildJournalPages(buildViewModel({ settlement: s }), { settlement: s })).replaceAll('\u2019', "'") };
  });
}, 120000);

describe('food', () => {
  test('a place that grows more than it eats is not told that it has enough, or near enough', () => {
    expect(where(({ s }) => s.economicState.foodSecurity.foodRecord.growsMoreThanEats === true && /near enough/.test(String(economyDeskRead(s).foodSecurityRung?.sentence)))).toEqual([]);
  });
  test('a place that sells grain of its own grows it for more than its own table, and names it before the herds', () => {
    const surplus = (/** @type {any} */ s) => list(s.economicState.primaryExports).some((x) => /^(grain|agricultural) surplus$/i.test(String(x)));
    expect(where(({ s }) => surplus(s) && /^(Each holding|Its own food is (?!.*(?:grain|bread|flour|rice)))/.test(String(foodwaysLineOf(s))) && foodwaysLineOf(s))).toEqual([]);
    expect(where(({ s, text }) => surplus(s) && text.match(/just enough land to (?:stay alive|feed itself)|all of it for the table/)?.[0])).toEqual([]);
  });
  test('one good comes first of the food raised here, not of all the food', () => {
    expect(where(({ s }) => /which leans first on its/.test(String(economyDeskRead(s).foodSources?.sentence)))).toEqual([]);
  });
});

describe('who makes what, and of what', () => {
  test('a chain at work names no ground that is worked out', () => {
    expect(where(({ cards }) => cards.filter((c) => c.spent && c.from && /^(Running|Trade dependent)$/.test(c.word)).map((c) => `${c.id} from ${c.from}`))).toEqual([]);
  });
  test('a harvest from a worked-out ground has no card, and a card names no stone, fur or ore won from one', () => {
    expect(where(({ cards }) => cards.filter((c) => c.spent && /^(Running|Trade dependent)$/.test(c.word)).flatMap((c) => c.outs.filter((o) => ['Quarried stone', 'Furs and pelts', 'Precious metals'].includes(o)).map((o) => `${c.id} gives ${o}`)))).toEqual([]);
    expect(where(({ cards }) => cards.filter((c) => c.dry && ['reed_marsh', 'forage', 'hunting', 'river_fishing'].includes(c.id) && c.word !== 'Magically sustained').map((c) => c.id))).toEqual([]);
  });
  test('every chain with an institution of its own says its state', () => {
    expect(where(({ cards }) => cards.filter((c) => !c.word && !c.mark && c.via.some((h) => !/^access to/i.test(h))).map((c) => `${c.id} via ${c.via}`))).toEqual([]);
  });
  test('mapmakers print and cry nothing; stables make no leather and no food; only a mint strikes coin; charcoal burners dig no coal', () => {
    expect(where(({ cards }) => cards.filter((c) => c.id === 'news_information' && c.via.some((h) => /cartograph|surveyor/i.test(h))).map((c) => `${c.via} gives ${c.outs}`))).toEqual([]);
    expect(where(({ cards }) => cards.filter((c) => c.id === 'livestock' && c.outs.length > 0 && c.via.every((h) => /stable|cooper/i.test(h))).map((c) => `${c.via} gives ${c.outs}`))).toEqual([]);
    expect(where(({ cards }) => cards.filter((c) => c.outs.includes('Coin minting') && !c.via.some((h) => /mint/i.test(h))).map((c) => String(c.via)))).toEqual([]);
    expect(where(({ cards }) => cards.filter((c) => c.id === 'fuel' && c.outs.includes('Coal') && c.via.every((h) => /charcoal|collier/i.test(h))).map((c) => String(c.via)))).toEqual([]);
  });
  test('neither the watch nor a garrison is hired out, and a worked-out mine feeds no smith', async () => {
    const marks = await import('../../../src/domain/display/economicsCrisisMarks.js'); // an old commit has no reader of a service card's institutions: the record's own list stands there
    const via = (/** @type {any} */ svc, /** @type {any} */ s) => (marks.serviceHousesOnCard ? marks.serviceHousesOnCard(svc, s) : list(svc.institutions));
    expect(where(({ s }) => list(s.economicState.institutionalServices).filter((svc) => svc.label === 'Military Contracts').flatMap((svc) => via(svc, s)).filter((/** @type {string} */ h) => /watch|garrison/i.test(h)))).toEqual([]);
    expect(where(({ s, cards }) => resourceGapLines(s).some((l) => l.impact === 'The mine is worked out.') && cards.filter((c) => c.via.includes('Mine') && c.via.length > 1).map((c) => c.id))).toEqual([]);
  });
  test('the sea gives no freshwater fish', () => {
    expect(where(({ s, cards }) => !list(s.config.nearbyResources).includes('river_fish') && cards.filter((c) => c.outs.includes('Freshwater catch')).map((c) => c.id))).toEqual([]);
  });
  test('an institution that is worked out has nothing to sell', () => {
    expect(where(({ s }) => resourceGapLines(s).some((l) => /^The (?:mine|stone quarry) is worked out\.$/.test(l.impact))
      && entriesOf(s).filter(({ row, price }) => price && /^(Mine|Stone quarry)/.test(row.institution)
        && resourceGapLines(s).some((l) => l.impact.toLowerCase() === `the ${String(row.institution).toLowerCase().replace(/ \(.*/, '')} is worked out.`)).map(({ row }) => row.name))).toEqual([]);
  });
  test('the work done here earns what it should; nothing is said of the work nobody does', () => {
    expect(where(({ s }) => /gets (?:nearly )?all/.test(String(outputInWords(s))) && outputInWords(s))).toEqual([]);
    expect(where(({ text }) => text.match(/Little of that worth stays|see little of that value/)?.[0])).toEqual([]);
  });
});

describe('magic and healing', () => {
  /** @param {string} seed @param {string} size @param {any} [dials] */
  const born = (seed, size, dials = {}) => JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig({ settType: size, ...dials }), null, { seed, customContent: {} })));
  test('strong magic on worked-out ground: the mark, the scene, the resources and the chain of a mine or a quarry say one thing', () => {
    const grounds = ['stone_quarry', 'marshlands', 'iron_deposits', 'coal_deposits'];
    const dials = { magicExists: true, priorityMagic: 90, selectedStresses: [], selectedStressesRandom: false, nearbyResourcesRandom: false, nearbyResources: [...grounds, 'grain_fields'], nearbyResourcesState: Object.fromEntries(grounds.map((g) => [g, 'depleted'])), terrainOverride: 'river' };
    let helped = 0; const wrong = [];
    for (const [size, n] of [['village', 0], ['village', 17], ['town', 1], ['town', 4], ['city', 0], ['city', 11]]) {
      const s = born(`mg-${size}-${n}`, size, dials), gaps = resourceGapLines(s).map((l) => l.impact);
      for (const { name } of s.institutions.filter((/** @type {any} */ i) => /^(Mine|Stone quarry|Peat cutter)/.test(i.name))) {
        const word = supplyOfHouse(s, name)?.words ?? '', own = s.economicState.activeChains.filter((/** @type {any} */ c) => c.processingInstitutions.includes(name) && c.resourceDepleted);
        const magic = own.some((/** @type {any} */ c) => c.magicNote); if (magic) helped += 1;
        const told = gaps.some((g) => g.startsWith('The ') && g.toLowerCase().includes(name.toLowerCase().replace(/ \(.*/, '')));
        if (/^Stopped/.test(word) === magic || housesShortOf(s).has(name) !== /^(Stopped|Short)/.test(word) || told !== /^Stopped/.test(word)) wrong.push(`${s.name}: ${name} "${word}", magic ${magic}, scene ${housesShortOf(s).has(name)}, resources ${told}`);
      }
      for (const c of chainsOnPage(s)) if (magicNoteStanding(c, s) && c.resourceDepleted && /^Stopped/.test(chainLineShown(s, c).word)) wrong.push(`${s.name}: ${c.chainId} ${chainLineShown(s, c).word}`);
    }
    expect(helped).toBeGreaterThan(3);
    expect(wrong).toEqual([]);
  });
  test('a traveller finds the sick ill cared for only where the page says that healing falls short', () => {
    const lines = OUTSIDER_IMPRESSIONS['services.healing'].map((l) => l.text);
    const towns = [...TOWNS.map(({ s }) => s), born('ec-city-3', 'city'), born('ec-city-4', 'city'), born('ec-city-14', 'city')]; // three that the page calls adequate
    const told = towns.map((s) => ({ s, line: lines.find((l) => String(deriveDailyLife(s).outsider_impressions?.text ?? JSON.stringify(deriveDailyLife(s))).includes(l)), band: foundationBandShown(s, 'healing_capacity', deriveCausalState(s).bands.healing_capacity) }));
    expect(told.filter(({ line }) => line).length).toBeGreaterThan(0);
    expect(told.filter(({ line, band }) => line && ['adequate', 'surplus'].includes(band)).map(({ s, line }) => `${s.name}: ${line}`)).toEqual([]);
  });
});

describe('what comes from outside', () => {
  test('"Trade dependent" stands where an import names what is bought in', () => {
    expect(where(({ s }) => list(s.economicState.supplyMarks).filter((m) => supplyOfHouse(s, m.house)?.state === 'bought' && !m.wares.some((/** @type {string} */ w) => brought(s, w))).map((m) => `${m.house}: ${m.wares}`))).toEqual([]);
  });
  test('an entry that is itself a good is said to come from outside only where an import names it', () => {
    expect(where(({ s }) => entriesOf(s).flatMap(({ row, price }) => { const wares = waresSold(serviceKindOf(row.name, row.institution)?.entry ?? {}); return /Some of it has to come from outside/.test(price?.line ?? '') && wares.length && !wares.some((w) => brought(s, w, 0)) ? [row.name] : []; }))).toEqual([]);
  });
  test('a price that names a ware from outside names one the imports have', () => {
    const wareOf = new Map(Object.entries(WARE_NAMES).map(([w, noun]) => [noun, w]));
    expect(where(({ s }) => entriesOf(s).flatMap(({ row, price }) => { const m = /Needs (.+) from outside/.exec(price?.line ?? ''); return m && !brought(s, wareOf.get(m[1]) ?? '', 0) ? [`${row.name}: ${m[1]}`] : []; }))).toEqual([]);
  });
  test('no import is listed twice, once by itself and once in a longer line', () => {
    const items = (/** @type {string} */ l) => l.toLowerCase().replace(/\([^)]*\)/g, '').split(/,|\band\b/).map((x) => x.trim()).filter(Boolean);
    expect(where(({ s }) => { const lines = importsAsPrinted(s).arriving; return lines.filter((a) => !a.includes('(') && lines.some((b) => b !== a && items(b).length > items(a).length && items(a).every((x) => items(b).includes(x)))); })).toEqual([]);
  });
});

describe('prices', () => {
  test('nothing at a raised price is called cheap', () => {
    expect(where(({ s }) => entriesOf(s).filter(({ row, price }) => dearer(price) && /\bCheap\.|, cheap\b|\bcheaply\b/.test(row.desc ?? '')).map(({ row }) => row.name))).toEqual([]);
  });
  test('nobody makes the most of good times where trade is slow, or buys at the market what nobody brings', () => {
    expect(where(({ s }) => list(s.npcs).filter((n) => { const m = /good times at the taverns/.exec(String(npcGoalShownOf(s, n)?.goal?.short)); return m && entriesOf(s).filter(({ row }) => /^Taverns/.test(row.institution)).every(({ price }) => price && RANK.indexOf(price.step) < 2); }).map((n) => n.name))).toEqual([]);
    const lacking = (/** @type {any} */ s) => resourceGapLines(s).flatMap((l) => /no (\w+) lies near and none is brought in/.exec(l.impact)?.[1] ?? []);
    expect(where(({ s }) => list(s.npcs).filter((n) => lacking(s).some((g) => String(npcGoalShownOf(s, n)?.goal?.short).startsWith(`Buy ${g} at the market`))).map((n) => n.name))).toEqual([]);
  });
  test('no hook has the iron carts late where iron is cheaper than usual', () => {
    expect(where(({ s, text }) => list(s.economicState.priceSteps).some((p) => p.ware === 'bar_iron' && ['half', 'quarter_less'].includes(p.step)) && text.match(/The iron carts are three weeks late/)?.[0])).toEqual([]);
  });
});
