/**
 * tests/domain/coherence/slipsEconomyClasses.test.js: SIX CLASSES OF FALSE LINES ON TRADE, FOOD AND PRICES, each held over births forged as the Forge
 * button forges them: every size, every culture, every crisis, with the road, the land and the threat left to chance. Each case asks the rule that
 * failed and not the line that showed it (docs/chair/2026-12-25/slips/STATE-economy.md, "Third round").
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { economicsViewOf, flowFiltersOf } from '../../../src/components/new/tabs/economicsView.js';
import { REL_TYPES, typeFilterCountOf } from '../../../src/components/new/tabs/relationshipsView.js';
import { chainHousesOf } from '../../../src/domain/display/chainHouses.js';
import { chainsOnPage } from '../../../src/domain/display/chainsOnPage.js';
import { incomeDescShown } from '../../../src/domain/display/economicsCrisisMarks.js';
import { magicDependentsShown, relianceShownOf } from '../../../src/domain/display/magicProvisionShown.js';
import { collectPlotHooks } from '../../../src/domain/dossier/plotHooks.js';
import { foodBandShownKey } from '../../../src/domain/facts/foodBandShown.js';
import { buildJournalPages } from '../../../src/foundry/journalPages.js';
import { buildViewModel } from '../../../src/pdf/lib/viewModel.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';

vi.unmock('../../../src/domain/display/townPrinted.js'); // the daily food is said at the page's last step, so this file reads the real one

/** What the Forge button sends. */
const BUTTON = {
  tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded', settlementAgeMode: 'auto', settlementAgeYears: 0,
  priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, _randomizePriorities: true, magicExists: true, nearbyResourcesRandom: true,
  nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customInstitutions: [], customResources: [], customTradeRoutes: [],
};
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const CRISES = ['under_siege', 'famine', 'occupied', 'politically_fractured', 'indebted', 'recently_betrayed', 'infiltrated', 'plague_onset', 'succession_void', 'monster_pressure', 'insurgency', 'religious_conversion', 'slave_revolt', 'wartime', 'mass_migration'];
const CULTURES = ['germanic', 'latin', 'celtic', 'arabic', 'norse', 'slavic', 'steppe', 'greek', 'west_african', 'east_african'];
const OTHER_GRAIN = ['east_asian', 'south_asian', 'mesoamerican'];
const PLAN = [
  ...SIZES.flatMap((settType) => [0, 1, 2, 3].map((n) => ({ seed: `sk-${settType}-${n}`, settType }))),
  ...CRISES.map((crisis, n) => ({ seed: `sk-${crisis}`, settType: SIZES[(n + 3) % 6], selectedStresses: [crisis], selectedStressesRandom: false })),
  ...CULTURES.map((culture, n) => ({ seed: `sk-${culture}`, settType: SIZES[n % 6], culture })),
  ...OTHER_GRAIN.flatMap((culture) => SIZES.map((settType) => ({ seed: `sk-${culture}-${settType}`, settType, culture }))),
];

/** @type {Array<{ seed: string, s: any, text: string }>} */
let TOWNS = [];
const list = (/** @type {any} */ v) => (Array.isArray(v) ? v : []);
/** The settlements that hold what is asked, by seed and by what was found. @param {(t: { s: any, text: string }) => unknown} found */
const where = (found) => TOWNS.flatMap((t) => { const hit = found(t); return hit && (!Array.isArray(hit) || hit.length) ? [`${t.seed}: ${Array.isArray(hit) ? hit.join('; ') : hit}`] : []; });
const foodOf = (/** @type {any} */ s) => s.economicState.foodSecurity;
const magicShareOf = (/** @type {any} */ s) => (foodOf(s).magicOffset || 0) / foodOf(s).dailyNeed;
/** The gap of the day's food, in parts of a hundred. */
const gapOf = (/** @type {any} */ s) => ((foodOf(s).deficit || 0) / foodOf(s).dailyNeed) * 100;

beforeAll(async () => {
  await loadGenerationLawPayloads();
  TOWNS = PLAN.map(({ seed, ...own }) => {
    const s = JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig({ ...BUTTON, ...own }), null, { seed, customContent: {} })));
    return { seed, s, text: JSON.stringify(buildJournalPages(buildViewModel({ settlement: s }), { settlement: s })).replaceAll('\u2019', "'") };
  });
}, 240000);

test('the births are enough, and hold what each class is about', () => {
  expect(TOWNS.length).toBeGreaterThanOrEqual(60);
  const holding = (/** @type {(s: any) => boolean} */ asks) => TOWNS.filter(({ s }) => asks(s)).length;
  expect(holding((s) => magicShareOf(s) > 0 && magicShareOf(s) < 0.05), 'a little food by magic').toBeGreaterThan(3);
  expect(holding((s) => gapOf(s) > 0 && gapOf(s) <= 5), 'a gap that is rounding').toBeGreaterThan(5);
  expect(holding((s) => gapOf(s) > 5), 'a gap that is one').toBeGreaterThan(3);
  expect(holding((s) => ['port', 'river'].includes(s.config.tradeRouteAccess)), 'traffic by water').toBeGreaterThan(5);
  expect(holding((s) => (foodOf(s).foodRecord.staple?.mix?.bread_grain ?? 1) < 0.5), 'another first grain').toBeGreaterThan(9);
});

describe('leaned on by its size, not by its presence', () => {
  test('no place leans on magic for less than a twentieth of its food', () => {
    expect(where(({ s, text }) => magicShareOf(s) > 0 && magicShareOf(s) < 0.05 && [
      ...(magicDependentsShown(s).includes('Food supply') ? ['the food is counted among what depends on magic'] : []),
      ...(/leans on magic for (?:[^.]*, )?food \(/.test(text) ? ['leans on magic for food'] : []),
      ...(text.match(/[^."]*(?:would go shorter without the food that comes to it by spell|meals would be smaller without them)[^."]*/g) ?? []),
    ])).toEqual([]);
  });
  test('and one that leans on it says so', () => {
    expect(where(({ s }) => magicShareOf(s) >= 0.05 && !['relied-upon', 'integral'].includes(relianceShownOf(s)) && 'a good part of the food is made by magic, and nothing relies on it')).toEqual([]);
  });
  test('an income is one of the largest only where its share is', () => {
    expect(where(({ s }) => {
      const rows = list(s.economicState.incomeSources);
      return rows.filter((row) => /one of the largest/.test(String(incomeDescShown(s, row))) && rows.filter((other) => other.percentage > row.percentage).length > 2).map((row) => `${row.source}, ${row.percentage}%`);
    })).toEqual([]);
  });
});

describe('a gap that is rounding is no gap', () => {
  const SHORT_WORDS = /[^."]*(?:tighter belts|\bgo short\b|Portions have got smaller|less food to go round than there ought|grows less than it eats, and|a merchant has offered to make up the difference|is starving)[^."]*/g;
  test('nothing says that such a place is short of food', () => {
    // a place of few kinds of food stands lower on the ladder with a small gap, and says so on every page: it is short
    expect(where(({ s, text }) => gapOf(s) > 0 && gapOf(s) <= 5 && foodOf(s).foodRecord.band === 'secure' && !foodOf(s).hasFamine && !foodOf(s).hasSiege && [
      ...(list(economicsViewOf({ settlement: s, economicState: s.economicState, offerAudience: 'owner' })?.food?.rows).some((row) => row.name === 'Short') ? ['the account has a line "Short"'] : []),
      ...(text.match(/Food [Ss]ecurity[^A-Za-z]{0,12}Pressured/g) ?? []), ...(text.match(SHORT_WORDS) ?? []),
    ])).toEqual([]);
  });
  test('the label and the account never part', () => {
    expect(where(({ s }) => {
      const short = list(economicsViewOf({ settlement: s, economicState: s.economicState, offerAudience: 'owner' })?.food?.rows).some((row) => row.name === 'Short'), band = foodBandShownKey(foodOf(s).foodRecord);
      return ((short && ['secure', 'surplus'].includes(String(band))) || (!short && gapOf(s) > 0 && !['secure', 'surplus'].includes(String(band)))) && `${band}, ${short ? 'and' : 'and no'} line "Short"`;
    })).toEqual([]);
  });
  test('the account of food adds up, whatever was rounded', () => {
    const figure = (/** @type {any} */ row) => Number(String(row?.figure ?? 0).replaceAll(',', ''));
    expect(where(({ s }) => {
      const rows = list(economicsViewOf({ settlement: s, economicState: s.economicState, offerAudience: 'owner' })?.food?.rows);
      const need = figure(rows.find((row) => row.need)), rest = rows.filter((row) => !row.need).reduce((sum, row) => sum + figure(row), 0);
      return rows.length > 0 && rest < need && `${rest} of ${need}`;
    })).toEqual([]);
  });
  test('and a real gap is still told', () => {
    expect(where(({ s }) => gapOf(s) > 6 && !list(economicsViewOf({ settlement: s, economicState: s.economicState, offerAudience: 'owner' })?.food?.rows).some((row) => row.name === 'Short') && `${Math.round(gapOf(s))} parts in a hundred`)).toEqual([]);
  });
});

test('a chain names those whose work it is, and a stand-in only where none of them stands', () => {
  const DOCKS = /^docks?\b|port facilit/i, STAND_IN = /caravaneer|caravan masters|coaching inn|relay inn/i;
  expect(where(({ s }) => {
    const names = s.institutions.map((/** @type {any} */ i) => i.name), chains = chainsOnPage(s);
    const via = (/** @type {string} */ id) => chains.filter((c) => c.chainId === id).flatMap((c) => chainHousesOf(c.processingInstitutions, names, { chain: c, town: s }).map((h) => h.name));
    const wrong = (/** @type {string} */ id, /** @type {RegExp} */ own) => { const here = via(id); return names.some((/** @type {string} */ n) => own.test(n)) && here.some((n) => STAND_IN.test(n) || (id !== 'crossroads_trade' && /cooper|merchant guild/i.test(n))) ? [`${id} by ${here.join(', ')}`] : []; };
    return [
      ...wrong('crossroads_trade', s.config.tradeRouteAccess === 'port' ? /^docks?\b|port facilit|^harbou?r|customs/i : /\btoll|customs/i),
      ...wrong('warehouse_logistics', /warehouse|^docks?\b|port facilit/i), ...wrong('brewing', /\bbrew/i), ...wrong('fishing', /fishmonger|fish market|fisher/i), ...wrong('river_fishing', /fishmonger|fish market|fisher/i),
      ...(s.config.tradeRouteAccess === 'port' && chains.some((c) => c.chainId === 'crossroads_trade') && names.some((/** @type {string} */ n) => DOCKS.test(n)) && !via('crossroads_trade').some((n) => /dock|wharves/i.test(n)) ? ['the harbour dues without the docks'] : []),
    ];
  })).toEqual([]);
});

describe('the figures over a list add up to the list', () => {
  const figures = (/** @type {string} */ label) => Number(/\((\d+)\)/.exec(label)?.[1] ?? 0);
  test('the chains and the services', () => {
    expect(where(({ s }) => {
      const { filters } = flowFiltersOf({ chains: chainsOnPage(s), institutionalServices: list(s.economicState.institutionalServices), incomeSources: [], town: s, flowFilter: 'all' });
      const [all, ...rest] = filters.map((f) => figures(f.label));
      return all !== rest.reduce((sum, n) => sum + n, 0) && filters.map((f) => f.label).join(' ');
    })).toEqual([]);
  });
  test('the chains that magic keeps up have a filter, and it draws them', () => {
    const chains = [{ chainId: 'grain', status: 'magically_sustained' }, { chainId: 'iron', status: 'running' }];
    const { filters, filtered } = flowFiltersOf({ chains, flowFilter: 'sustained' });
    expect(filters.map((f) => f.label)).toEqual(['All (2)', 'Magically sustained (1)', 'Running (1)']);
    expect(filtered.map((c) => c.chainId)).toEqual(['grain']);
  });
  test('the ties between people', () => {
    expect(where(({ s }) => {
      const rels = list(s.relationships), [all, ...rest] = REL_TYPES.map((t) => typeFilterCountOf(rels, t.key) ?? 0);
      return all !== rest.reduce((sum, n) => sum + n, 0) && `${all} ties, ${rest.join(' + ')}`;
    })).toEqual([]);
  });
});

test('the daily food is the grain of the place, or what it lives on', () => {
  // the bakers and the millers keep their own trade: they stand only where the staple has left them standing
  const THEIRS = /\bbak(?:er|ers|ery|ehouses?|ed|es)\b|fresh bread|pastries|the town's bread|loaves under|\bbake\b/i;
  expect(where(({ s, text }) => {
    const { mix, need } = foodOf(s).foodRecord.staple, substitute = need === 'substitute';
    if (!substitute && mix.bread_grain >= Math.max(mix.rice, mix.maize)) return false;
    const words = substitute ? /\b(?:bread|loaf|loaves|crusts?)\b/i : /\b(?:bread|loaf|loaves|crusts?|flour|(?<!maize )dough)\b/i;
    return text.split(/[.!?]\s|<\/?[a-z][^>]*>|\\n|"/).filter((line) => words.test(line) && !THEIRS.test(line)).map((line) => line.trim().slice(0, 110));
  })).toEqual([]);
});

test('a good is late, short or held by one hand only where its price or a mark says so', () => {
  const RANK = ['half', 'quarter_less', 'usual', 'quarter_more', 'half_more', 'double', 'triple'];
  /** @type {ReadonlyArray<readonly [RegExp, ReadonlyArray<string>]>} */
  const SAYS = [
    [/iron carts are three weeks late|no longer arrives and work|nothing to mend tools with|War has taken the iron/, ['bar_iron', 'iron_ore']],
    [/timber (?:rafts|carts) are a month late|next load of timber|cut off the timber|trades stall without it/, ['timber', 'sawn_timber']],
    [/holds all the grain|taking the food caravans|grain boats are stuck|nothing enters or leaves|less grain comes in every week/, ['grain', 'flour', 'bread']],
  ];
  expect(where(({ s }) => collectPlotHooks(s).flatMap((hook) => SAYS.filter(([said, wares]) => {
    if (!said.test(hook.text)) return false;
    const dear = list(s.economicState.priceSteps).some((row) => wares.includes(row.ware) && RANK.indexOf(row.step) > 3);
    const marked = list(s.economicState.supplyMarks).some((mark) => ['short', 'stopped'].includes(mark.state) && list(mark.wares).some((/** @type {string} */ w) => wares.includes(w)));
    return !dear && !marked;
  }).map(() => hook.text.slice(0, 80))))).toEqual([]);
});
