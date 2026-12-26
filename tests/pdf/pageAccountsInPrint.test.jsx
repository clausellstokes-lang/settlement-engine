/** @vitest-environment node */
/**
 * pageAccountsInPrint.test.jsx: THE PRINT GIVES THE PAGE'S OWN ACCOUNTS (rows 1514, 1515 and 1516).
 *
 * What is lacking: the page's line "Needed, and not brought in", and nothing where nothing is lacking. Food: the page's
 * rows in the page's order, what is brought in among them, so the lines add up, with the unit and the page's sentence.
 * What the land yields: each resource once, with its state, its worth, its goods and what it draws on.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { EconomicsTrade } from '../../src/pdf/sections/EconomicsTrade.jsx';
import { ResourcesProduction } from '../../src/pdf/sections/ResourcesProduction.jsx';
import { Services } from '../../src/pdf/sections/Services.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { economicsViewOf, neededNamesOf } from '../../src/components/new/tabs/economicsView.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true,
  selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
const birth = (seed) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: seed.split('-')[1] }), null, { seed, customContent: {} });
/** Every Text of the tree as one printed line, function components executed. */
const lines = (node, acc = []) => {
  if (node == null || typeof node !== 'object') return acc;
  if (Array.isArray(node)) { for (const n of node) lines(n, acc); return acc; }
  if (typeof node.type === 'function') return lines(node.type(node.props), acc);
  if (node.type === 'TEXT') { acc.push(words(node.props?.children)); return acc; }
  return lines(node.props?.children, acc);
};
const words = (node) => (node == null || typeof node === 'boolean' ? ''
  : Array.isArray(node) ? node.map(words).join('')
    : typeof node === 'object' ? words(typeof node.type === 'function' ? node.type(node.props) : node.props?.children) : String(node));
const curly = (s) => s.replace(/'/g, '’');
const print = (Chapter, town, stateProse = null) => lines(Chapter({ settlement: town, narrativeMode: false, vm: buildViewModel({ settlement: town }), stateProse }));

const SEEDS = ['r2r-thorp-14', 'r2r-hamlet-0', 'r2r-hamlet-16', 'r2r-town-44', 'r2r-city-44', 'r2r-metropolis-14', 'r2r-city-0'];
const TOWNS = {};

describe('the print gives the page\'s own accounts', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); for (const s of SEEDS) TOWNS[s] = birth(s); }, 180000);

  test('what is lacking: the page\'s line, once, and none where nothing is lacking (row 1514)', () => {
    const lacking = [];
    expectNoSeedFailures(collectSeedFailures(SEEDS, (seed) => {
      const v = economicsViewOf({ settlement: TOWNS[seed], offerAudience: 'owner' });
      const want = neededNamesOf(v.unmetNeeds);
      const got = print(EconomicsTrade, TOWNS[seed]);
      expect(got.filter((l) => l.startsWith('Needed, and not brought in: ')), seed).toEqual(want.length ? [curly(`Needed, and not brought in: ${want.join(', ')}.`)] : []);
      expect(got.filter((l) => /critical dependencies|necessity imports|^entrepôt$/i.test(l)), `${seed}: the marks with no names are gone`).toEqual([]);
      lacking.push(want.length > 0);
    }), 'what is lacking prints once, and not where nothing is lacking');
    expect([lacking.includes(true), lacking.includes(false)], 'anchored: towns that lack something and towns that do not').toEqual([true, true]);
  });

  test('food: the page\'s rows in order after the unit, adding up, then its sentence (row 1515)', () => {
    expectNoSeedFailures(collectSeedFailures(SEEDS, (seed) => {
      const { food, fb } = economicsViewOf({ settlement: TOWNS[seed], offerAudience: 'owner' });
      const got = print(EconomicsTrade, TOWNS[seed]);
      const at = got.indexOf('Food security');
      expect(at, `${seed}: anchored, the heading prints`).toBeGreaterThan(-1);
      expect(got.slice(at + 1, at + 3 + food.rows.length * 2), seed).toEqual(['lbs/day', ...food.rows.flatMap((r) => [curly(r.name), r.figure]), curly(food.sentence)]);
      if (fb.deficit > 0) expect(fb.dailyProduction + fb.importCoverage + fb.magicFoodOffset + fb.deficit, `${seed}: the lines add up`).toBe(fb.dailyNeed);
      expect(got.filter((l) => /^(PRODUCED|NEEDED|DEFICIT|Surplus)$|% of need/.test(l)), seed).toEqual([]);
    }), 'the food rows print in the page\u0027s order');
    expect(SEEDS.some((s) => print(EconomicsTrade, TOWNS[s]).includes('Imported')), 'anchored: a town that buys food in').toBe(true);
  });

  const LAND = {
    name: 'Hartede', tier: 'town', population: 900, institutions: [], config: { nearbyResources: [] }, economicState: { activeChains: [] },
    resourceAnalysis: { exploitation: {
      fullyExploited: [], partiallyExploited: [],
      unexploited: [{ rawResource: 'gemstones', processingInstitutions: ["Jewelers' guild"], intermediateGoods: ['cut gems'], finalProducts: ['jewelry', 'decorative items', 'crowns'], exportValue: 'very high', dependsOn: ['gem deposits'] }],
    } },
  };

  test('what the land yields: an idle resource gives its state, its worth, the houses it needs, its goods and what it draws on (row 1516)', () => {
    const got = print(ResourcesProduction, LAND);
    const at = got.indexOf('Resource exploitation');
    expect(got.slice(at, at + 5)).toEqual(['Resource exploitation', 'Gemstones · Unexploited · Very high value', expect.stringMatching(/^Needs: Jewell?ers’ guild$/), 'Goods: Cut gems, jewellery, decorative items', 'Draws on: Gem deposits']);
  });

  test('what the land yields: a worked resource is no row of dashes, and its state stands once (row 1516)', () => {
    let worked = 0;
    expectNoSeedFailures(collectSeedFailures(SEEDS, (seed) => {
      const got = print(ResourcesProduction, TOWNS[seed]);
      expect(got.filter((l) => l === '–' || l === '»' || /^(FULLY|PARTIALLY) EXPLOITED|^UNEXPLOITED/.test(l)), seed).toEqual([]);
      const entries = got.filter((l) => / · (Fully exploited|Partially exploited|Unexploited|Failed this year|Supply disrupted)/.test(l));
      const names = entries.map((l) => l.split(' · ')[0]);
      expect(names.length, `${seed}: each resource once`).toBe(new Set(names).size);
      for (const l of entries) if (!/Failed this year/.test(l)) expect(l, seed).toMatch(/ value$/);
      worked += entries.filter((l) => /Fully|Partially/.test(l)).length;
    }), 'a worked resource is no row of dashes and states itself once');
    expect(worked, 'anchored: worked resources print').toBeGreaterThan(3);
  });

  test('every paragraph of the settlement prints once, under the heading it speaks of, also where the heading has nothing else (row 1469)', () => {
    const economics = Object.fromEntries(['prosperityHeader', 'foodSecurity', 'commercialProfile', 'shadowEconomy', 'upstreamSupply', 'tradeFlow', 'exportPosture', 'craftReason'].map((k) => [`economics.${k}`, `Paragraph ${k}.`]));
    const under = { foodSecurity: /^Food security$/, commercialProfile: /^Income sources$/, shadowEconomy: /^Shadow economy$/, upstreamSupply: /^Supply chains/, tradeFlow: /^Live trade flow$/, exportPosture: /^Exports$/ };
    // 2026-12-26: Exports and Imports stand side by side with their key lines, and the paragraph follows both under the one heading they share
    const EXPORTS_UNDER = 'exportPosture';
    const bare = { name: 'Bare', tier: 'thorp', population: 12, institutions: [], config: {}, economicState: {} };
    for (const town of [TOWNS['r2r-city-0'], bare]) {
      const got = print(EconomicsTrade, town, { economics });
      for (const p of Object.values(economics)) expect(got.filter((l) => l === p), `${town.name}: ${p}`).toHaveLength(1);
      const trade = got.indexOf('Trade profile');
      if (trade > -1) expect([got.indexOf('Exports') > trade, got.indexOf(`Paragraph ${EXPORTS_UNDER}.`) > got.indexOf('Exports'), got.indexOf(`Paragraph ${EXPORTS_UNDER}.`) < got.indexOf('Produced locally')], town.name).toEqual([true, true, true]);
      for (const [k, head] of Object.entries(under)) if (k !== EXPORTS_UNDER || trade < 0) expect(got[got.indexOf(`Paragraph ${k}.`) - 1], `${town.name}: ${k}`).toMatch(head);
      expect(got.indexOf('Paragraph craftReason.')).toBe(got.indexOf('Paragraph upstreamSupply.') + 1);
      const land = print(ResourcesProduction, town, { resources: { 'resources.groundAndWorkings': 'Paragraph ground.' } });
      expect(land[land.indexOf('Paragraph ground.') - 1]).toBe('Resource exploitation');
      expect(print(Services, town, { services: { 'services.catalogStanding': 'Paragraph catalogue.' } }).filter((l) => l === 'Paragraph catalogue.')).toHaveLength(1);
    }
  });
});
