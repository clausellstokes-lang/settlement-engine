/**
 * priceLines.test.js: the sentences that state a price, on a settlement that stores prices and on one that stores none.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { PRICE_LINES, goodIsDear, pricedText } from '../../../src/domain/display/priceLines.js';
import { settlePriceLines } from '../../../src/generators/settlePriceLines.js';
import { CRISIS_SUMMARY_POOLS, crisisSummaryForSurface } from '../../../src/domain/crisis/crisisSummaryVantage.js';
import { TENSION_CAUSES } from '../../../src/data/tensionCauses.js';
import { COMMONER_RESENTMENTS } from '../../../src/data/dailyLife/commonerResentments.js';
import { FOOD_CULTURE } from '../../../src/data/dailyLife/foodCulture.js';
import { OUTSIDER_IMPRESSIONS } from '../../../src/data/dailyLife/outsiderImpressions.js';
import { SAID_LINES } from '../../../src/data/voices/saidLines.js';
import { declarationAdmits, declarationOf } from '../../../src/domain/facts/factVocabulary.js';
import { factsOf } from '../../../src/domain/facts/factsOf.js';
import { NEED_HEURISTICS, deriveAllSupplyChainStates } from '../../../src/domain/supplyChainState.js';
import { explainSupplyChain } from '../../../src/domain/explanation.js';
import { tonightAtTheTable } from '../../../src/domain/summary/tonightAtTheTable.js';
import { pricedTown } from '../../helpers/pricedTown.js';

/** @type {any} */ let town;
beforeAll(() => { town = generateSettlementPipeline({ settType: 'town' }, null, { seed: 'price-lines-1' }); });

const priced = (/** @type {Record<string, string>} */ wares) => pricedTown(town, { wares });
const copy = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));

/** A record that holds every sentence the forge stores. */
const stored = (/** @type {any} */ s) => Object.assign(s, {
  arrivalScene: 'The reagent stalls are half bare, and the few jars left are dear.',
  economicState: { ...s.economicState, situationDesc: 'Food is short, and those with grain hold the power. What food is sold costs more than most people can pay, and those without grain are growing desperate.' },
  economicViability: { ...s.economicViability, plotHooks: [
    { category: 'Strategic Resource', hook: 'Iron has doubled in price this season, and tools are being mended with scrap. Work slows, and people are starting to complain.' },
    { category: 'Strategic Resource', hook: 'A new toll on the iron road has made metal dear. Nobody will say who set it, and the tools still need mending.' },
  ] },
  powerStructure: { ...s.powerStructure, recentConflict: 'The supply carts take what they need first, and local needs come second. Prices have risen and will rise again. An army quartermaster waits.' },
  npcs: [{ goal: { short: 'Buy grain at the market in bulk this season, while the price is still fair.' } }, { goal: { short: 'Keep the peace.' } }],
});

describe('a settlement that stores no prices', () => {
  test('keeps every sentence letter for letter', () => {
    for (const said of Object.keys(PRICE_LINES)) expect(pricedText(said, town)).toBe(said);
    const before = stored(copy(town));
    const after = copy(before);
    settlePriceLines(after);
    expect(after).toEqual(before);
    expect(goodIsDear('grain', town)).toBeUndefined();
  });

  test('keeps the lines of the pools, and draws none of the new ones', () => {
    const facts = factsOf(town);
    const admits = (/** @type {any} */ line) => declarationAdmits(declarationOf(line), facts).admitted;
    expect(admits({ text: 'a', needs: ['dear food', 'prices steady'] })).toBe(true);
    expect(admits({ text: 'a', needs: ['dear food'], excludes: ['prices steady'] })).toBe(false);
  });
});

describe('a settlement that stores prices', () => {
  test('a price is said only where its good has it', () => {
    const iron = 'Iron has doubled in price this season, and tools are being mended with scrap. Work slows, and people are starting to complain.';
    expect(pricedText(iron, priced({ bar_iron: 'double' }))).toMatch(/^Iron costs at least double this season/);
    expect(pricedText(iron, priced({ bar_iron: 'half_more' }))).toMatch(/^The iron carts are three weeks late/);
    expect(pricedText(iron, priced({ bread: 'triple' }))).toMatch(/^The carters who bring the iron want guards/); // SLIPS ECONOMY E6, 2026-12-25: a cart is late only where iron is dear or somebody is short of it (wantingLines.js)
    for (const ware of ['bread', 'flour', 'grain']) expect(pricedText('Food prices have doubled.', priced({ [ware]: 'double' }))).toBe('Food costs at least double.');
    expect(pricedText('Food prices have doubled.', priced({ meat: 'triple' }))).toBe('The fields are short of hands.');
    expect(pricedText('army contracts pay, prices are high, and those with', priced({}))).toBe('army contracts pay, and those with');
    expect(pricedText('army contracts pay, prices are high, and those with', priced({ rope: 'half_more' }))).toBe('army contracts pay, much here costs more than usual, and those with');
  });

  test('every sentence says something in its place, and no clause leaves a hole', () => {
    for (const s of [priced({}), priced({ grain: 'triple', bread: 'triple', flour: 'triple', bar_iron: 'triple', reagents: 'triple' })]) {
      for (const said of Object.keys(PRICE_LINES)) {
        const whole = pricedText(`Before.${/^[A-Z]/.test(said) ? ' ' : ''}${said}${said.endsWith(' ') ? '' : ' '}After.`, s);
        // anchored: the sentence itself was just said over, and every one holds "Before."
        expect(whole, said).not.toMatch(/ {2}|\bdear\b|,,|\.\./);
      }
    }
  });

  test('the sentences the forge stored are said over, once', () => {
    const s = stored(priced({ grain: 'double', bar_iron: 'half_more' }));
    settlePriceLines(s);
    expect(s.arrivalScene).toBe('The reagent stalls are half bare, and only a few jars are left.');
    expect(s.economicState.situationDesc).toContain('costs more than most people can pay');
    expect(s.economicViability.plotHooks.map((/** @type {any} */ h) => h.hook.split('.')[0])).toEqual(['The iron carts are three weeks late and the carters will not say why', 'Iron costs more than usual since a new toll was set on the iron road']);
    expect(s.powerStructure.recentConflict).toBe('The supply carts take what they need first, and local needs come second. Much here costs more than usual. An army quartermaster waits.');
    expect(s.npcs.map((/** @type {any} */ n) => n.goal.short)).toEqual(['Buy grain at the market in bulk this season, before it costs even more.', 'Keep the peace.']);
    const again = copy(s);
    settlePriceLines(again);
    expect(again).toEqual(s);
  });

  test('a good by its printed name, two in one name either', () => {
    const s = priced({ wool: 'half_more', bar_iron: 'double', ale: 'quarter_more' });
    expect(['wool and flax', 'iron', 'metal', 'ale', 'grain', 'a thing of no name'].map((n) => goodIsDear(n, s))).toEqual([true, true, true, false, false, false]);
  });

  test('a crisis\'s own line by surface', () => {
    const line = CRISIS_SUMMARY_POOLS.famine.cover.trade;
    expect(line).toContain('costs more every week');
    const said = (/** @type {any} */ s) => Array.from({ length: 40 }, (_, i) => crisisSummaryForSurface({ type: 'famine', summary: 'x' }, 'Oakham', 'cover', undefined, `k${i}`, s));
    expect(said(undefined)).toContain('In Oakham food costs more every week, and people spend every coin they have on it.');
    expect(said(priced({ fish: 'half_more' }))).toEqual(said(undefined));
    expect(said(priced({}))).toContain('In Oakham there is less food every week, and people spend every coin they have on it.');
    // anchored: the line before holds the twin in the same collection
    expect(said(priced({})).join(' ')).not.toContain('costs more');
  });

  test('a chain\'s failure names no price the goods do not have', () => {
    const chain = { chainId: 'c', needKey: 'food_security', label: 'Grain', status: 'impaired' };
    // the state says what follows, as it stands; its price is said where it is printed, and the two that print it say it alike
    const held = (/** @type {any} */ s) => /** @type {any} */ ({ ...s, economicState: { ...s.economicState, activeChains: [chain] } });
    const [id] = deriveAllSupplyChainStates(held(town)).map((c) => c.id);
    const printed = (/** @type {any} */ s) => [
      /** @type {any} */ (explainSupplyChain(held(s), id)).ifRemoved.consequences.join(' '),
      tonightAtTheTable(held(s)).find((e) => e.kind === 'RED')?.body,
    ];
    for (const s of [town, priced({ bread: 'double' }), priced({})]) {
      expect(deriveAllSupplyChainStates(held(s))[0].failureConsequences).toContain(NEED_HEURISTICS.food_security.failureConsequence);
    }
    for (const text of printed(town)) expect(text).toContain(NEED_HEURISTICS.food_security.failureConsequence);
    for (const text of printed(priced({ bread: 'double' }))) expect(text).toContain('bread prices climb;');
    for (const text of printed(priced({}))) {
      expect(text).toContain('bread runs short;');
      expect(text).not.toContain('bread prices climb;');
    }
  });
});

describe('no pool runs dry on any prices', () => {
  const states = () => [priced({}), priced({ grain: 'double', bread: 'double', herbs: 'double' }), priced({ fish: 'quarter_less' })];
  const needsOnly = (/** @type {any} */ line, /** @type {any} */ facts) => {
    const atoms = (/** @type {any} */ a) => (a || []).filter((/** @type {string} */ x) => /^(?:very dear: |dear: |cheap: |dear food|dear any|prices steady)/.test(x));
    return declarationAdmits(declarationOf({ text: 'x', needs: atoms(line.needs), excludes: atoms(line.excludes) }), facts).admitted;
  };
  test('daily life, the voices, the quarrels', () => {
    for (const s of states()) {
      const facts = factsOf(s);
      for (const table of [COMMONER_RESENTMENTS, FOOD_CULTURE, OUTSIDER_IMPRESSIONS]) {
        for (const [branch, lines] of Object.entries(/** @type {Record<string, any[]>} */ (table))) {
          expect(lines.some((l) => !(l.needs || []).some((/** @type {string} */ n) => /dear|cheap|steady/.test(n)) && needsOnly(l, facts)), branch).toBe(true);
        }
      }
      for (const [pool, lines] of Object.entries(SAID_LINES)) {
        expect(/** @type {any[]} */ (lines).some((l) => Object.values(l.versions).every((v) => needsOnly(v, facts))), pool).toBe(true);
      }
      for (const c of TENSION_CAUSES.resource_scarcity.causes) for (const w of c.wordings) expect(pricedText(w.text, s)).toMatch(/\.$/);
    }
  });
});
