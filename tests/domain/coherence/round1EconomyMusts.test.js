/**
 * tests/domain/coherence/round1EconomyMusts.test.js: THE CLASSES OF ROUNDS 1 AND 2 THAT BREAK A PAGE (docs/chair/2026-12-25/round-1/STATE-economy.md), asked of settlements
 * as the forge button forges them and of the same after a change of their maker's: an import taken off, a siege laid. What each page says is read as the page says it.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { ARRIVAL_SENSES } from '../../../src/data/arrivalProse.js';
import { CHAIN_INCOMES } from '../../../src/data/chainIncomes.js';
import { GATHERING_NAMED } from '../../../src/data/dailyLife/gatheringPlaces.js';
import { SUPPLY_GROUNDS } from '../../../src/data/supplyRecipes.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { chainsOnPage } from '../../../src/domain/display/chainsOnPage.js';
import { folded } from '../../../src/domain/display/chainUnderCrisis.js';
import { rowStoppedBy, stoppingCrisesOf } from '../../../src/domain/display/crisisStoppedRow.js';
import { incomeDescShown } from '../../../src/domain/display/economicsCrisisMarks.js';
import { soldAbroad } from '../../../src/domain/display/exportedShown.js';
import { LOCAL_COAL_LINE, LOCAL_ORE_LINE, METAL_WORKED_LINE, ordinaryIncomeLineOf } from '../../../src/domain/display/incomeOrdinaryLines.js';
import { pricedText } from '../../../src/domain/display/priceLines.js';
import { SCENE_TRADES, sceneTradesOf } from '../../../src/domain/display/sceneTradesShown.js';
import { chainLineShown } from '../../../src/domain/display/supplyShown.js';
import { keepAsTyped, townPrinted } from '../../../src/domain/display/townPrinted.js';
import { resourcesByState } from '../../../src/domain/display/resourcesSaid.js';
import { collectPlotHooks } from '../../../src/domain/dossier/plotHooks.js';
import { serviceRowsOf } from '../../../src/domain/dossier/entityLinks.js';
import { accountMarksOf, goodsMarked } from '../../../src/domain/facts/accountMarks.js';
import { textOf } from '../../../src/domain/facts/textOf.js';
import { waresBroughtBy } from '../../../src/domain/supply/goodsTownInputs.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { GOODS_LINE_CHAINS } from '../../../src/generators/economy/incomeShares.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';

vi.unmock('../../../src/domain/display/townPrinted.js');

const BUTTON = {
  tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded', settlementAgeMode: 'auto', settlementAgeYears: 0,
  priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, _randomizePriorities: true, magicExists: true, nearbyResourcesRandom: true,
  nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customInstitutions: [], customResources: [], customTradeRoutes: [],
};
/** @type {Array<{ seed: string, s: any }>} */ const born = [];
/** @type {Array<{ seed: string, s: any }>} */ const changed = [];
/** @param {any} s @param {any} change */
const after = (s, change) => { const r = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: s }, change)); return r.ok ? r.town.settlement : null; };
const OFF = [/\biron\b/i, /charcoal|coal|timber/i, /grain|flour/i];

beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const settType of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) for (let i = 0; i < 12; i++) {
    const seed = `musts-${settType}-${i}`, crisis = i % 4 === 3 ? ['under_siege'] : null;
    const s = generateSettlementPipeline(birthConfig({ ...BUTTON, settType, ...(crisis ? { selectedStresses: crisis, selectedStressesRandom: false } : {}) }), null, { seed, customContent: {} });
    born.push({ seed, s });
    if (crisis) continue;
    const label = s.economicState.primaryImports.find((/** @type {string} */ l) => OFF[i % 3].test(l)) ?? s.economicState.primaryImports[0];
    const off = label && after(s, { kind: 'remove-import', label }), held = i % 2 === 0 && after(s, { kind: 'add-crisis', type: 'under_siege' });
    if (off) changed.push({ seed: `${seed} without ${label}`, s: off });
    if (held) changed.push({ seed: `${seed} besieged`, s: held });
  }
}, 180_000);

/** @param {(s: any) => string[]} faults what of a settlement is at fault, born and changed alike */
const where = (faults) => [...born, ...changed].flatMap(({ seed, s }) => faults(s).map((f) => `${seed}: ${f}`));
const lacks = (/** @type {any} */ s, /** @type {RegExp} */ noun, /** @type {any} */ states = ['stopped', 'short', 'bought']) => (goodsMarked(s, states) || []).some((n) => noun.test(n));

describe('births and changed settlements', () => {
  test('there are enough of both', () => {
    expect(born.length).toBeGreaterThanOrEqual(60);
    expect(changed.length).toBeGreaterThanOrEqual(60);
  });
  test('a trade is said to need no trade route, or to burn coal from here, only where every good of it is had here', () => {
    expect(where((s) => s.economicState.incomeSources.flatMap((/** @type {any} */ row) => {
      const said = incomeDescShown(s, row, ordinaryIncomeLineOf), bought = (/** @type {string[]} */ wares) => s.economicState.primaryImports.some((/** @type {string} */ l) => waresBroughtBy(l).some((w) => wares.includes(w)));
      if (said.includes(LOCAL_ORE_LINE)) return lacks(s, /^(iron|iron ore|charcoal|coal)$/) || bought(['bar_iron', 'iron_ore']) ? ['ore'] : [];
      return said.includes(LOCAL_COAL_LINE) && (lacks(s, /^(charcoal|coal)$/, ['stopped', 'short']) || !s.institutions.some((/** @type {any} */ i) => /\bmines?\b/i.test(i.name))) ? ['coal'] : [];
    }))).toEqual([]);
  });
  test('the way in shows no smith, mill or oven at work where every one is marked, and no scene says that a trade rests that works', () => {
    expect(where((s) => {
      keepAsTyped(s);
      const scene = townPrinted(s.arrivalScene).replace(/[\u2018\u2019]/g, '\''), trades = sceneTradesOf(s);
      return trades ? SCENE_TRADES.filter(({ trade, said }) => trades.rests(trade) && scene.includes(said.replace('{name}', s.name))).map(({ said }) => said) : [];
    })).toEqual([]);
  });
  test('no hook says that iron, timber or grain is dear or late where somebody stands still for want of it', () => {
    const SAID = [[/^iron$/, /[Ii]ron costs|iron carts/], [/^timber$/, /timber (?:rafts|carts) are/]];
    expect(where((s) => { const hooks = collectPlotHooks(s).map((h) => String(h.text)); return SAID.flatMap(([noun, line]) => (lacks(s, noun, ['stopped']) ? hooks.filter((h) => line.test(h)) : [])); })).toEqual([]);
  });
  test('a chain of services is stopped only where every service it names is', () => {
    const SERVICES = ['religion_civic', 'healing_medicine', 'knowledge_information', 'entertainment_culture', 'defense_security', 'trade_entrepot'];
    expect(where((s) => {
      const crises = stoppingCrisesOf(s), rows = serviceRowsOf(s.availableServices).map(({ svc }) => svc);
      return chainsOnPage(s).filter((c) => SERVICES.includes(String(c.needKey))).flatMap((c) => {
        const line = chainLineShown(s, c);
        if (!line.mark || line.state !== 'stopped') return [];
        const outputs = (/** @type {any} */ (line.chain).outputs || []).map(folded);
        return rows.filter((r) => folded(r.name).length >= 6 && outputs.some((/** @type {string} */ o) => ` ${o} `.includes(` ${folded(r.name)} `)) && !rowStoppedBy(s, 'service', r, crises)).map((r) => `${c.chainId}: ${line.mark} beside ${r.name}`);
      });
    })).toEqual([]);
  });
  test('an institution that sells a ware is not told that there are too few hands to make it', () => {
    expect(where((s) => serviceRowsOf(s.availableServices).filter(({ svc }) => svc.why === 'makers').map(({ svc }) => svc.name))).toEqual([]);
  });
  test('no deposit is on the ground because a mine or a quarry stands while its ware is bought in', () => {
    const DEPOSITS = ['iron_deposits', 'coal_deposits', 'stone_quarry', 'gemstone_deposits', 'salt_flats', 'river_clay'];
    expect(where((s) => {
      const near = s.config.nearbyResources || [], brought = s.economicState.primaryImports.flatMap(waresBroughtBy);
      return resourcesByState(s).available.filter((g) => DEPOSITS.includes(g) && !near.includes(g) && (/** @type {any} */ (SUPPLY_GROUNDS)[g].gives || []).some((/** @type {string} */ w) => brought.includes(w)));
    })).toEqual([]);
  });
});

describe('the tables behind them', () => {
  const EMPTY = { name: 'Harrow', config: { nearbyResources: ['iron_deposits'], _fortuneLawVersion: 3 }, economicState: { primaryImports: [], primaryExports: [], supplyMarks: [] } };
  const townOf = (/** @type {any} */ eco, houses = ['Blacksmith']) => ({ ...EMPTY, institutions: houses.map((name) => ({ name })), economicState: { ...EMPTY.economicState, ...eco } });
  test('the lines of the way in and their twins are the scene\'s own', () => {
    const template = (/** @type {any} */ l) => { const t = textOf(l); return typeof t === 'function' ? t('{name}') : t; };
    const rows = ARRIVAL_SENSES.flatMap((sense) => [sense.lines, sense.dominant || []]).flatMap((pool) => /** @type {any[]} */ (pool).filter((l) => (l.needs || []).some((/** @type {string} */ m) => /^trade at work: (ironwork|milling|baking)/.test(m))).map((l) => [template(l), pool]));
    expect(SCENE_TRADES.map(({ said }) => said).sort()).toEqual(rows.map(([said]) => said).sort());
    for (const { said, rest } of SCENE_TRADES) expect((/** @type {any[]} */ (rows.find(([s]) => s === said)?.[1] ?? [])).map(template), said).toContain(rest);
  });
  test('the ore line asks for iron and for fuel', () => {
    const line = (/** @type {any} */ eco) => incomeDescShown(townOf(eco), { source: 'Iron & Metalwork', desc: LOCAL_ORE_LINE }, ordinaryIncomeLineOf);
    expect(line({})).toContain(LOCAL_ORE_LINE);
    expect(line({ primaryImports: ['Iron ore'] })).toContain(METAL_WORKED_LINE);
    expect(line({ supplyMarks: [{ house: 'Blacksmith', state: 'bought', wares: ['charcoal'] }] })).toContain(METAL_WORKED_LINE);
  });
  test('iron that has stopped coming is gone, and not dear', () => {
    const toll = 'A new toll on the iron road has made metal dear. People blame whoever set it, and the tools still need mending.';
    const dear = townOf({ priceSteps: [{ ware: 'bar_iron', step: 'double' }] });
    expect(pricedText(toll, dear)).toMatch(/^Iron costs more than usual/);
    expect(pricedText(toll, { ...dear, economicState: { ...dear.economicState, supplyMarks: [{ house: 'Blacksmith', state: 'stopped', wares: ['bar_iron'] }] } })).toBe('There is no iron left here, and nothing gets mended. Somebody must find a carter who will bring some.');
  });
  test('a chain names the income that the reckoner lays for it', () => {
    for (const [income, { chains }] of Object.entries(GOODS_LINE_CHAINS)) for (const id of chains) if (CHAIN_INCOMES[id] && !/Produce$/.test(income)) expect(CHAIN_INCOMES[id], `${id}: ${income}`).toContain(income);
    expect(CHAIN_INCOMES.crossroads_trade).not.toContain('Entrepôt Trade');
    expect(CHAIN_INCOMES.river_milling).toBeUndefined();
  });
  test('Export is said of what the list names', () => {
    expect(soldAbroad(['Potions'], ['Boots', 'Hops'])).toBe(false);
    expect(soldAbroad(['Legal services'], ['Legal services (contracts, notarial)'])).toBe(true);
  });
  test('nobody is shown at the market while a siege or an outbreak keeps it shut', () => {
    for (const { text, excludes } of GATHERING_NAMED) if (/\{market\}|\{square\}/.test(text)) expect(excludes, text).toEqual(expect.arrayContaining(['crisis: under_siege', 'crisis: plague_onset']));
  });
  test('an account is kept in every settlement asked here', () => { expect([...born, ...changed].every(({ s }) => accountMarksOf(s) !== null)).toBe(true); });
});
