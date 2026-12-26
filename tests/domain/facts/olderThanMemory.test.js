/** olderThanMemory.test.js: whether nobody living saw the founding (`domain/facts/olderThanMemory.js`). */
import { expect, test } from 'vitest';
import { LIVING_MEMORY_YEARS, olderThanMemoryOf } from '../../../src/domain/facts/olderThanMemory.js';
import { TIME_BANDS } from '../../../src/domain/display/heraldCausalGrammar.js';
import { factsOf } from '../../../src/domain/facts/factsOf.js';

test('a place is older than memory past the band of a generation', () => {
  expect(LIVING_MEMORY_YEARS * 52).toBe(TIME_BANDS.find((b) => b.id === 'a_generation')?.maxWeeks);
  expect(olderThanMemoryOf({ history: { age: LIVING_MEMORY_YEARS } })).toBe(false);
  expect(olderThanMemoryOf({ history: { age: LIVING_MEMORY_YEARS + 1 } })).toBe(true);
});
test('a record that does not say its years is unanswered', () => {
  expect(olderThanMemoryOf({})).toBeUndefined();
  expect(olderThanMemoryOf({ history: { age: 'old' } })).toBeUndefined();
  expect(factsOf(/** @type {any} */ ({ history: { age: 12 } })).olderThanMemory).toBe(false);
});
