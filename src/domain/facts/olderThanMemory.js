/**
 * domain/facts/olderThanMemory.js: IS THE PLACE OLDER THAN ANYBODY IN IT (round 3 of 2026-12-26, lands.md class 14; new vocabulary, vetoable by
 * the owner). A grave worn nameless, a feud older than memory and a family that has led "for as long as anyone remembers" want a place whose
 * founding nobody living saw. The years are those at which the History page stops saying "still in living memory"
 * (`display/heraldCausalGrammar.js :: TIME_BANDS`, the band of a generation; held equal by the test). A record that does not say its age is unanswered.
 *
 * Imports nothing. Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/facts/olderThanMemory.test.js
 */

/** The years up to which a founding is within living memory. */
export const LIVING_MEMORY_YEARS = 60;

/** @param {unknown} record @returns {boolean | undefined} */
export function olderThanMemoryOf(record) {
  const age = /** @type {{ history?: { age?: unknown } | null } | null | undefined} */ (record)?.history?.age;
  return typeof age === 'number' && Number.isFinite(age) && age >= 0 ? age > LIVING_MEMORY_YEARS : undefined;
}
