/**
 * tests/domain/coherence/round1Wealth.test.js: NO TWO PAGES THAT CANNOT BOTH BE TRUE, ON MONEY, FOOD, INCOMES AND THE TWO TRADE LISTS. Births of every
 * size as the button sends them, calm and in a crisis, held against the seventeen classes of docs/chair/2026-12-25/round-1/wealth.md. What each
 * class asks stands in tests/helpers/round1Wealth.js; a class that no birth here is about would prove nothing, so each must find some.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { CHECKS, bornAs, button, pagesOf } from '../../helpers/round1Wealth.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** Births that showed the most of the list, then births of every size, half of them in a crisis. */
const SEEDS = [...new Set([
  ...['insurgency-city-238', 'under_siege-town-189', 'mass_migration-city-322', 'insurgency-village-356', 'wartime-village-38', 'x-town-285', 'under_siege-town-309', 'x-city-274', 'x-city-214',
    'x-city-40', 'x-town-177', 'x-thorp-246', 'x-village-266', 'x-metropolis-41', 'wartime-hamlet-217', 'under_siege-city-10', 'indebted-metropolis-317', 'under_siege-hamlet-7', 'market_shock-hamlet-223', 'famine-village-62'].map((tail) => `r1w-${tail}`),
  ...SIZES.flatMap((size, n) => [0, 1, 2, 3].map((i) => `r1w-x-${size}-${1000 + 6 * i + n}`)),
  ...SIZES.flatMap((size, n) => ['famine', 'indebted', 'under_siege', 'plague_onset'].map((crisis, i) => `r1w-${crisis}-${size}-${1100 + 6 * i + n}`)),
])];
/** @type {Array<{ seed: string, pages: ReturnType<typeof pagesOf> }>} */
let TOWNS = [];

beforeAll(async () => {
  await loadGenerationLawPayloads();
  TOWNS = SEEDS.map((seed) => {
    const { size, crisis } = bornAs(seed);
    return { seed, pages: pagesOf(JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig(button(size, crisis)), null, { seed, customContent: {} })))) };
  });
}, 120000);

describe('no page says what another denies', () => {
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
