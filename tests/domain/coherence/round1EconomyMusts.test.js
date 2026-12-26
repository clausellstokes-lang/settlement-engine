/**
 * tests/domain/coherence/round1EconomyMusts.test.js: THE CLASSES OF ROUNDS 1 AND 2 THAT BREAK A PAGE (docs/chair/2026-12-25/round-1/STATE-economy.md), asked of settlements
 * as the forge button forges them and of the same after a change of their maker's: an import taken off, a siege laid. What each page says is read as the page says it.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { ARRIVAL_SENSES } from '../../../src/data/arrivalProse.js';
import { CHAIN_INCOMES } from '../../../src/data/chainIncomes.js';
import { STRESS_DESCS } from '../../../src/data/narrativeData.js';
import * as CHILD_WARNINGS from '../../../src/data/dailyLife/childWarnings.js';
import { GATHERING_NAMED } from '../../../src/data/dailyLife/gatheringPlaces.js';
import { SUPPLY_GROUNDS } from '../../../src/data/supplyRecipes.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { chainsOnPage } from '../../../src/domain/display/chainsOnPage.js';
import { folded } from '../../../src/domain/display/chainUnderCrisis.js';
import { rowStoppedBy, stoppingCrisesOf } from '../../../src/domain/display/crisisStoppedRow.js';
import { chainOutputsOnCard, incomeDescShown } from '../../../src/domain/display/economicsCrisisMarks.js';
import { soldAbroad } from '../../../src/domain/display/exportedShown.js';
import {
  LOCAL_COAL_LINE, LOCAL_ORE_LINE, METAL_WORKED_LINE, QUARRY_LINE, QUARRY_OWN_LINE, TIMBER_BOUGHT_LINE, TIMBER_LINE, TIMBER_MANAGED_LINE, TIMBER_SHORT_LINE, ordinaryIncomeLineOf,
} from '../../../src/domain/display/incomeOrdinaryLines.js';
import { pricedText } from '../../../src/domain/display/priceLines.js';
import { GRAIN_AND_BREAD, SCENE_TRADES } from '../../../src/domain/display/sceneTradesShown.js';
import { chainLineShown, rowWordOf } from '../../../src/domain/display/supplyShown.js';
import { dailyFoodOf, stapleSaid } from '../../../src/domain/display/stapleSaid.js';
import { keepAsTyped, townPrinted } from '../../../src/domain/display/townPrinted.js';
import { resourcesByState } from '../../../src/domain/display/resourcesSaid.js';
import { chainOutputsShown } from '../../../src/domain/display/tradeListDisplay.js';
import { collectPlotHooks } from '../../../src/domain/dossier/plotHooks.js';
import { serviceRowsOf } from '../../../src/domain/dossier/entityLinks.js';
import { accountMarksOf, goodsMarked } from '../../../src/domain/facts/accountMarks.js';
import { textOf } from '../../../src/domain/facts/textOf.js';
import { tradeAtWorkOf } from '../../../src/domain/facts/tradeAtWork.js';
import { waresBroughtBy } from '../../../src/domain/supply/goodsTownInputs.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { GOODS_LINE_CHAINS } from '../../../src/generators/economy/incomeShares.js';
import { sceneOnTheAccount } from '../../../src/generators/narrative/arrivalScene.js';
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
    const off = label && after(s, { kind: 'remove-import', label }), held = i % 2 === 0 && after(s, { kind: 'add-crisis', type: 'under_siege' }), starved = i % 4 === 1 && after(s, { kind: 'add-crisis', type: 'famine' });
    if (off) changed.push({ seed: `${seed} without ${label}`, s: off });
    if (held) changed.push({ seed: `${seed} besieged`, s: held });
    if (starved) changed.push({ seed: `${seed} in famine`, s: starved });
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
  /** The words beside the institutions of a trade; a crisis's word gives way to a lack that the account holds (the third reading: a siege made a quiet line loud). @param {any} s @param {RegExp} trade */
  const wordsOf = (s, trade) => {
    const lacking = new Set((accountMarksOf(s) ?? []).filter(({ state }) => state !== 'bought').map(({ house }) => house));
    return s.institutions.filter((/** @type {any} */ i) => trade.test(i.name) && !/^access to/i.test(i.name)).map((/** @type {any} */ i) => { const word = rowWordOf(s, 'house', i); return word !== 'stopped' && lacking.has(i.name) ? 'short' : word; });
  };
  /** How each trade stands: all stopped, all short or stopped, or somebody at work. @param {any} s @param {RegExp} trade */
  const stateOf = (s, trade) => {
    const words = wordsOf(s, trade);
    return words.length === 0 || words.some((/** @type {string} */ w) => w !== 'stopped' && w !== 'short') ? 'works' : words.every((/** @type {string} */ w) => w === 'stopped') ? 'stopped' : 'short';
  };
  const TRADES = { smiths: /smith|foundry|armou?rer|metalworker/i, mills: /\bmill/i, ovens: /\bbak(?:er|ehouse)/i };
  /** Words that say that nobody of the trade works at all. */
  const NOBODY = { smiths: /nobody is hammering|no sound of a hammer|forges? (?:is|are|of .+ are) cold/, mills: /stands still today/, ovens: /ovens are cold|[Nn]obody (?:has baked|is baking)/ };
  test('every line of the way in on smiths, mills and ovens is said as the trade stands: at work, short, or stopped', () => {
    expect(where((s) => {
      const states = Object.fromEntries(Object.entries(TRADES).map(([trade, names]) => [trade, stateOf(s, names)]));
      keepAsTyped(s);
      const daily = dailyFoodOf(s), inPlace = (/** @type {string} */ line) => stapleSaid(line.replace('{name}', s.name), daily);
      return SCENE_TRADES.flatMap(({ trade, said, soft, rest, full, loud, also = [] }) => [said, ...also].flatMap((stored) => {
        const now = inPlace(said), page = townPrinted(`${stored.replace('{name}', s.name)} Dogs bark.`).replace(/[\u2018\u2019]/g, '\'');
        const state = states[trade];
        // a line on the whole trade, or on smithies all over the place, asks for more than one that has a part of its work left
        if (loud && state === 'works' && !wordsOf(s, TRADES[trade]).some((/** @type {string | null} */ w) => !['stopped', 'short', 'curtailed'].includes(String(w)))) return wordsOf(s, TRADES[trade]).length > 0 && page.includes(now) ? [`curtailed: ${stored}`] : [];
        if (state === 'works' && !full) return page.includes(now) ? [] : [`works: ${stored}`];
        if (state === 'stopped') return page.includes(now) || (soft && soft !== rest && page.includes(inPlace(soft))) ? [`stopped: ${stored}`] : [];
        return state === 'short' && ((soft && page.includes(now)) || NOBODY[trade].test(page)) ? [`short: ${stored}`] : [];
      }));
    })).toEqual([]);
  });
  test('carts of grain and the smell of bread give way to the trade that rests, and to both only where both do', () => {
    expect(where((s) => {
      const [mills, ovens] = [stateOf(s, TRADES.mills), stateOf(s, TRADES.ovens)];
      keepAsTyped(s);
      const page = townPrinted(GRAIN_AND_BREAD.said), daily = dailyFoodOf(s), both = page.includes(stapleSaid(GRAIN_AND_BREAD.both, daily));
      return [...(both !== (mills !== 'works' && ovens !== 'works') ? [`both: ${mills}, ${ovens}`] : []), ...((page === stapleSaid(GRAIN_AND_BREAD.said, daily)) !== (mills === 'works' && ovens === 'works') ? [`as dealt: ${mills}, ${ovens}`] : [])];
    })).toEqual([]);
  });
  test('under a crisis a line on a trade at work stands as it was dealt wherever that trade works', () => {
    const template = (/** @type {any} */ l) => { const t = textOf(l); return typeof t === 'function' ? t : () => t; };
    const lines = ARRIVAL_SENSES.flatMap((sense) => [...sense.lines, ...(sense.dominant || [])]).map((/** @type {any} */ l) => ({ at: (l.needs || []).filter((/** @type {string} */ m) => m.startsWith('trade at work: ')), say: template(l) })).filter(({ at }) => at.length > 0);
    const held = [...born, ...changed].filter(({ s }) => stoppingCrisesOf(s).length > 0);
    expect(lines.length).toBeGreaterThan(20);
    expect(held.length).toBeGreaterThan(30);
    expect(held.flatMap(({ seed, s }) => lines.filter(({ at, say }) => at.every((/** @type {string} */ m) => tradeAtWorkOf(s, m.slice('trade at work: '.length)) === true) && sceneOnTheAccount({ ...s, arrivalScene: say(s.name) }) !== say(s.name)).map(({ say }) => `${seed}: ${say(s.name)}`))).toEqual([]);
  });
  test('no hook says that iron or timber is dear or late where somebody stands still for want of it and nobody works on with a little', () => {
    const SAID = [[/^iron$/, /[Ii]ron costs|iron carts/], [/^timber$/, /timber (?:rafts|carts) are/]];
    expect(where((s) => { const hooks = collectPlotHooks(s).map((h) => String(h.text)); return SAID.flatMap(([noun, line]) => (lacks(s, noun, ['stopped']) && !lacks(s, noun, ['short', 'bought']) ? hooks.filter((h) => line.test(h)) : [])); })).toEqual([]);
  });
  test('no chain of any kind is stopped while a service it names goes on, nor marked by a crisis where all of them do', () => {
    let asked = 0;
    expect(where((s) => {
      const crises = stoppingCrisesOf(s), rows = serviceRowsOf(s.availableServices).map(({ svc }) => svc);
      return chainsOnPage(s).flatMap((c) => {
        const line = chainLineShown(s, c);
        if (!line.mark) return [];
        // the outputs that the card leaves out because their services have stopped count too: for them it bears the mark
        const outputs = [...chainOutputsOnCard(/** @type {any} */ (line.chain), s, { audience: 'owner' }), ...chainOutputsShown(/** @type {any} */ (line.chain), s, { audience: 'owner' })].map(folded);
        const named = rows.filter((r) => folded(r.name).length >= 6 && outputs.some((/** @type {string} */ o) => ` ${o} `.includes(` ${folded(r.name)} `))), free = named.filter((r) => !rowStoppedBy(s, 'service', r, crises));
        asked += named.length > 0 ? 1 : 0;
        return free.length > 0 && (line.state === 'stopped' || free.length === named.length) ? [`${c.chainId}: ${line.mark} beside ${free[0].name}`] : [];
      });
    })).toEqual([]);
    expect(asked).toBeGreaterThan(30);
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
  test('every line of the way in that shows a smith, a mill or an oven at work has its row, and what stands for years has none', () => {
    const template = (/** @type {any} */ l) => { const t = textOf(l); return typeof t === 'function' ? t('{name}') : t; };
    const dealt = ARRIVAL_SENSES.flatMap((sense) => [...sense.lines, ...(sense.dominant || [])]).map(template), war = STRESS_DESCS.wartime.map(template), shown = dealt.filter((line) => /hammer|anvil|forge|smith|ironwork|spearhead|oven|bread|\bbak(?:e|ing)|flour|\bmills?\b/i.test(line));
    const rows = new Set([GRAIN_AND_BREAD.said, GRAIN_AND_BREAD.both, ...SCENE_TRADES.flatMap(({ said, soft = '', rest, also = [] }) => [said, soft, rest, ...also])]);
    expect(shown.filter((line) => !rows.has(line) && !/soot|cinders|broken tools|by the roadside for the next cart/i.test(line))).toEqual([]);
    for (const { said, also = [] } of SCENE_TRADES) for (const line of [said, ...also]) expect([...dealt, ...war], line).toContain(line);
  });
  test('the ore line asks for iron and for fuel', () => {
    const line = (/** @type {any} */ eco) => incomeDescShown(townOf(eco), { source: 'Iron & Metalwork', desc: LOCAL_ORE_LINE }, ordinaryIncomeLineOf);
    expect(line({})).toContain(LOCAL_ORE_LINE);
    expect(line({ primaryImports: ['Iron ore'] })).toContain(METAL_WORKED_LINE);
    expect(line({ primaryImports: ['Refined iron and metalwork'] })).toContain(METAL_WORKED_LINE);
    expect(line({ supplyMarks: [{ house: 'Blacksmith', state: 'bought', wares: ['charcoal'] }] })).toContain(METAL_WORKED_LINE);
  });
  test('iron that has stopped coming is gone, and not dear', () => {
    const toll = 'A new toll on the iron road has made metal dear. People blame whoever set it, and the tools still need mending.';
    const dear = townOf({ priceSteps: [{ ware: 'bar_iron', step: 'double' }] });
    expect(pricedText(toll, dear)).toMatch(/^Iron costs more than usual/);
    expect(pricedText(toll, { ...dear, economicState: { ...dear.economicState, supplyMarks: [{ house: 'Blacksmith', state: 'stopped', wares: ['bar_iron'] }] } })).toBe('There is no iron left here, and nothing gets mended. Somebody must find a carter who will bring some.');
  });
  test('a good of which one institution is only short is not gone, though another has stopped for it', () => {
    const line = 'The iron carts are three weeks late and the carters will not say why. Broken tools stay broken, and work waits.';
    const marks = (/** @type {string} */ state) => ({ ...townOf({ priceSteps: [{ ware: 'bar_iron', step: 'double' }] }, ['Blacksmith', 'Armourer']), economicState: { ...EMPTY.economicState, priceSteps: [{ ware: 'bar_iron', step: 'double' }], supplyMarks: [{ house: 'Blacksmith', state: 'stopped', wares: ['bar_iron'] }, { house: 'Armourer', state, wares: ['bar_iron'] }] } });
    expect(pricedText(line, marks('stopped'))).toMatch(/^There is no iron left here/);
    expect(pricedText(line, marks('short'))).toBe(line);
  });
  test('planks are cut and stone is sold only where the wood, the saw and the quarry give them', () => {
    const line = (/** @type {string} */ desc, /** @type {any} */ eco, /** @type {string[]} */ houses, /** @type {any} */ config = {}) => incomeDescShown({ ...townOf(eco, houses), config: { ...EMPTY.config, nearbyResources: ['managed_forest', 'stone_quarry'], ...config } }, { source: 'Timber Trade', desc }, ordinaryIncomeLineOf);
    const lacking = { supplyMarks: [{ house: 'Sawmill', state: 'short', wares: ['timber'] }] }, stone = { primaryExports: ['Dressed stone'] };
    expect(line(TIMBER_LINE, {}, ['Sawmill'])).toContain(TIMBER_LINE);
    expect(line(TIMBER_LINE, lacking, ['Sawmill'])).toContain(TIMBER_SHORT_LINE);
    expect(line(TIMBER_LINE, {}, ['Carpenter'])).toContain(TIMBER_MANAGED_LINE);
    expect(line(TIMBER_LINE, { primaryImports: ['Timber'] }, ['Sawmill'], { nearbyResources: [] })).toContain(TIMBER_BOUGHT_LINE);
    expect(line(QUARRY_LINE, stone, ['Stone quarry'])).toContain(QUARRY_LINE);
    expect(line(QUARRY_LINE, {}, ['Stone quarry'])).toContain(QUARRY_OWN_LINE);
    expect(line(QUARRY_LINE, stone, ['Stone quarry'], { nearbyResourcesDepleted: ['stone_quarry'] })).toContain(QUARRY_OWN_LINE);
    expect(line(QUARRY_LINE, stone, ['Blacksmith'])).toBe('');
    expect(line(QUARRY_OWN_LINE, stone, ['Stone quarry'])).toContain(QUARRY_LINE);
    expect(line(QUARRY_OWN_LINE, {}, ['Stone quarry'])).toContain(QUARRY_OWN_LINE);
  });
  test('a chain names the income that the reckoner lays for it', () => {
    for (const [income, { chains }] of Object.entries(GOODS_LINE_CHAINS)) for (const id of chains) if (CHAIN_INCOMES[id] && !/Produce$/.test(income)) expect(CHAIN_INCOMES[id], `${id}: ${income}`).toContain(income);
    expect(CHAIN_INCOMES.crossroads_trade).not.toContain('Entrepôt Trade');
    expect(CHAIN_INCOMES.river_milling).toBeUndefined();
  });
  test('nobody warns the children of turning stones where every mill stands still', () => {
    const turning = Object.values(CHILD_WARNINGS).flat(Infinity).flatMap((/** @type {any} */ v) => (v && typeof v === 'object' && !v.text ? Object.values(v).flat(Infinity) : [v])).filter((/** @type {any} */ l) => /turning stones/.test(String(l?.text ?? '')));
    expect(turning.length).toBeGreaterThan(0);
    for (const { needs } of turning) expect(needs).toContain('trade at work: milling');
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
