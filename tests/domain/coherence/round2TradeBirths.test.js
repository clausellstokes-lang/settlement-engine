/**
 * tests/domain/coherence/round2TradeBirths.test.js: WHAT HAS STOPPED SELLS NOTHING, AND NO PAGE SAYS OTHERWISE. Births of every size, as the button sends them,
 * held against the classes of docs/chair/2026-12-25/round-2/trade.md. What each class asks stands in tests/helpers/round2Trade.js.
 * Those born in a crisis stand in round2TradeCrises.test.js; those changed after their birth in round2TradeChanged.test.js.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { button, CHECKS, pagesOf, SIZES } from '../../helpers/round2Trade.js';

/** `<size>-<calm>-<n>`: those that showed the list, then others of every size. */
const SEEDS = [
  'village-calm-1', 'city-calm-2', 'town-calm-0', 'town-calm-12', 'metropolis-calm-3', 'metropolis-calm-4', 'metropolis-calm-10', 'metropolis-calm-11',
  'city-calm-0', 'city-calm-5', 'town-calm-7', 'city-calm-8', 'city-calm-11', 'metropolis-calm-7', 'thorp-calm-0', 'thorp-calm-1',
  'thorp-calm-2', 'thorp-calm-3', 'thorp-calm-4', 'thorp-calm-5', 'hamlet-calm-0', 'hamlet-calm-1', 'hamlet-calm-2', 'hamlet-calm-3',
  'hamlet-calm-4', 'hamlet-calm-5', 'village-calm-0', 'village-calm-2', 'village-calm-3', 'village-calm-4', 'village-calm-5',
];
/** The classes that no birth of this file is about: the other file holds them. */
const ELSEWHERE = ['1 a note that tells the incomes of before (births)', '3 services sold away in a siege', '10 a patron nobody has named', '15 a house at a stand, speaking of its work'];
/** @type {Array<{ seed: string, pages: ReturnType<typeof pagesOf> }>} */
let TOWNS = [];

beforeAll(async () => {
  await loadGenerationLawPayloads();
  TOWNS = SEEDS.map((seed) => {
    const [size, state] = seed.split('-');
    return { seed, pages: pagesOf(JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig(button(size, state === 'calm' ? null : state)), null, { seed: `r2t-${seed}`, customContent: {} })))) };
  });
}, 180000);

describe('no page says what a stopped trade denies', () => {
  test('births of every size', () => expect(new Set(TOWNS.map(({ pages }) => pages.s.tier))).toEqual(new Set(SIZES)));
  test.each(Object.keys(CHECKS))('class %s', (name) => {
    const read = TOWNS.map(({ seed, pages }) => ({ seed, wrong: CHECKS[name](pages) })).filter(({ wrong }) => wrong !== null);
    expect(read.length > 0, 'some birth is about it').toBe(!ELSEWHERE.includes(name));
    expect(read.flatMap(({ seed, wrong }) => (wrong?.length ? [`${seed}: ${wrong.join('; ')}`] : []))).toEqual([]);
  });
});
