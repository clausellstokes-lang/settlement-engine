/**
 * tests/domain/coherence/round2Wealth.test.js: AT A BIRTH, NO TWO PAGES THAT CANNOT BOTH BE TRUE, on work, wants, sales and hunger. Births of every size as
 * the button sends them, calm and in a crisis, held against docs/chair/2026-12-25/round-2/again-wealth.md and the chair's class "sold as its own, made
 * nowhere". What each class asks stands in tests/helpers/round2Wealth.js; the same checks after a change stand in round2WealthChanges.test.js.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { neededNamesOf } from '../../../src/domain/display/criticalImportsShown.js';
import { soldAwayLine } from '../../../src/domain/display/incomeSoldAway.js';
import { tradeListsAsPrinted } from '../../../src/domain/display/tradeListDisplay.js';
import { needListOf } from '../../../src/domain/facts/needNotBroughtIn.js';
import { ALCHEMY_TRADE_LINE, WOOL_LOCAL_LINE, WOOL_LOCAL_WORKED_LINE, trueIncomeDesc } from '../../../src/generators/economy/incomeLineSiblings.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { bornAs, button } from '../../helpers/round1Wealth.js';
import { CHECKS, SIZES, pagesOf } from '../../helpers/round2Wealth.js';

/** Births in a famine whose herds failed: the crisis effects name the source as well. */
const HERDS = ['r3w-herds-city-63', 'r3w-herds-metropolis-82', 'r3w-herds-hamlet-24', 'r3w-herds-village-31'];
/** Births that showed the most of the list, then births of every size, half of them in a crisis. */
const SEEDS = [...new Set([
  'plague_onset-metropolis-149', 'plague_onset-metropolis-269', 'plague_onset-town-267', 'wartime-city-100', 'wartime-city-160', 'wartime-city-280',
  'wartime-city-340', 'famine-hamlet-1', 'famine-hamlet-181', 'famine-hamlet-241', 'famine-hamlet-61', 'famine-thorp-0', 'famine-thorp-300',
  'famine-village-122', 'indebted-city-316', 'indebted-town-315', 'insurgency-city-58', 'mass_migration-village-320', 'recently_betrayed-town-51',
  'x-city-172', 'x-city-214', 'indebted-thorp-132', 'indebted-town-195', 'market_shock-hamlet-43', 'mass_migration-thorp-18',
  'mass_migration-thorp-198', 'mass_migration-thorp-258', 'recently_betrayed-hamlet-229', 'famine-city-184', 'famine-city-304',
  'famine-metropolis-125', 'famine-metropolis-185', 'famine-metropolis-245', 'famine-metropolis-305', 'famine-metropolis-5',
  ...SIZES.flatMap((size, n) => [0, 1, 2].map((i) => `x-${size}-${2000 + 6 * i + n}`)),
  ...SIZES.flatMap((size, n) => ['famine', 'under_siege'].map((crisis, i) => `${crisis}-${size}-${2100 + 6 * i + n}`)),
])].map((tail) => `r1w-${tail}`).concat(HERDS);
/** @type {Array<{ seed: string, pages: ReturnType<typeof pagesOf> }>} */
let TOWNS = [];

beforeAll(async () => {
  await loadGenerationLawPayloads();
  TOWNS = SEEDS.map((seed) => {
    const { size, crisis } = bornAs(HERDS.includes(seed) ? seed.replace('r3w-herds', 'r1w-famine') : seed);
    return { seed, pages: pagesOf(JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig(button(size, crisis)), null, { seed, customContent: {} })))) };
  });
}, 120000);

describe('no page says what another denies, at a birth', () => {
  test('at least sixty births, of every size', () => {
    expect(TOWNS.length).toBeGreaterThanOrEqual(60);
    expect(new Set(TOWNS.map(({ pages }) => pages.s.tier)).size).toBe(6);
  });
  test.each(Object.keys(CHECKS))('class %s', (name) => {
    const read = TOWNS.map(({ seed, pages }) => ({ seed, wrong: CHECKS[name](pages) })).filter(({ wrong }) => wrong !== null);
    expect(read.length, 'some birth is about it').toBeGreaterThan(0);
    expect(read.flatMap(({ seed, wrong }) => (wrong?.length ? [`${seed}: ${wrong.join('; ')}`] : []))).toEqual([]);
  });
});

describe('one list of wants', () => {
  test('what the institutions are short of comes first, each part A to Z, and no name stands twice', () => {
    const wrong = TOWNS.filter(({ pages }) => {
      const { needed, wanted } = pages.lists, names = neededNamesOf(needed, wanted), first = neededNamesOf(wanted, wanted);
      return new Set(names).size !== names.length || first.some((name, i) => names[i] !== name) || wanted.some((name, i) => needed[i] !== name);
    });
    expect(TOWNS.some(({ pages }) => pages.lists.wanted.length > 1 && pages.lists.needed.length > pages.lists.wanted.length), 'some list has both parts').toBe(true);
    expect(wrong.map(({ seed }) => seed)).toEqual([]);
  });
  test('the fact the sentences ask and the list the page prints are one', () => {
    const lists = TOWNS.map(({ seed, pages }) => ({ seed, fact: needListOf(pages.s), page: tradeListsAsPrinted(pages.s).needed }));
    expect(lists.filter(({ fact, page }) => JSON.stringify(fact) !== JSON.stringify(page)).map(({ seed }) => seed)).toEqual([]);
  });
});

describe('an income line that says a good is sold away', () => {
  const place = (/** @type {string[]} */ exports, /** @type {string[]} */ roster = ['weaver', 'fuller', 'alchemist quarter']) => ({ roster, exports, besieged: false, imports: [], chains: [], top: false });
  test('asks the exports, when the forge writes it and when a page prints it', () => {
    for (const say of [(/** @type {any} */ f) => trueIncomeDesc(WOOL_LOCAL_LINE, f), (/** @type {any} */ f) => soldAwayLine(WOOL_LOCAL_LINE, () => f.exports)]) {
      expect(say(place(['Finished cloth']))).toBe(WOOL_LOCAL_LINE);
      expect(say(place(['Raw wool', 'Finished cloth (transit)']))).toBe(WOOL_LOCAL_WORKED_LINE);
    }
  });
  test('names an alchemist only where one stands', () => {
    expect(trueIncomeDesc(ALCHEMY_TRADE_LINE, place(['Timber']))).toMatch(/local alchemist/);
    expect(trueIncomeDesc(ALCHEMY_TRADE_LINE, place(['Timber'], ['apothecary']))).not.toMatch(/alchemist/);
    expect(trueIncomeDesc(ALCHEMY_TRADE_LINE, place(['Herbal remedies']))).toBe(ALCHEMY_TRADE_LINE);
  });
  test('the row of a good asked for by name, and a line that says nothing of the kind', () => {
    const own = 'Money from the sale of local honey to merchants and nearby settlements.';
    expect(soldAwayLine(own, () => ['Honey and beeswax'])).toBe(own);
    expect(soldAwayLine(own, () => ['Timber'])).toBe('Money from the sale of local honey here.');
    expect(soldAwayLine('Cloth is woven or finished here.', () => [])).toBe('Cloth is woven or finished here.');
  });
});
