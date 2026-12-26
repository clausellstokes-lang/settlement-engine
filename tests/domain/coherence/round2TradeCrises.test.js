/**
 * tests/domain/coherence/round2TradeCrises.test.js: WHAT HAS STOPPED SELLS NOTHING, AND NO PAGE SAYS OTHERWISE. Births of every size in a crisis
 * held against the classes of docs/chair/2026-12-25/round-2/trade.md. What each class asks stands in tests/helpers/round2Trade.js.
 * The others stand in round2TradeBirths.test.js; those changed after their birth in round2TradeChanged.test.js.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { button, CHECKS, pagesOf, SIZES } from '../../helpers/round2Trade.js';

/** `<size>-<crisis>-<n>`: those that showed the list, then others of every size. */
const SEEDS = [
  'city-under_siege-0', 'city-under_siege-1', 'metropolis-under_siege-0', 'metropolis-under_siege-2', 'thorp-under_siege-0', 'thorp-under_siege-1', 'village-under_siege-0', 'village-under_siege-2',
  'hamlet-under_siege-1', 'hamlet-under_siege-2', 'town-under_siege-1', 'town-under_siege-2', 'thorp-famine-0', 'village-famine-2', 'hamlet-famine-1', 'hamlet-famine-2',
  'town-famine-0', 'city-famine-0', 'city-famine-1', 'metropolis-famine-2', 'town-occupied-1', 'town-occupied-2', 'city-occupied-0', 'city-occupied-1',
  'city-monster_pressure-0', 'city-monster_pressure-1', 'town-monster_pressure-2', 'thorp-monster_pressure-0', 'metropolis-monster_pressure-0', 'town-wartime-1', 'town-wartime-2', 'city-wartime-0',
  'hamlet-wartime-1', 'metropolis-wartime-2', 'village-wartime-0', 'metropolis-plague_onset-2', 'city-plague_onset-0', 'town-plague_onset-0', 'village-plague_onset-1',
];
/** The classes that no birth of this file is about: the other file holds them. */
const ELSEWHERE = ['16 a supplier of what is not brought in (births)'];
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
