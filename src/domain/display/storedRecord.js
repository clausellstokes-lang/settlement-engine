/**
 * domain/display/storedRecord.js: THE RECORD A PAGE'S COPY WAS MADE FROM. A page, the print and an export are handed copies of a settlement whose
 * lines are said anew, or a narrated one; what is DRAWN from a settlement's own words (which wrong tale its rumours pass over) is judged on the
 * record as it is stored, so that every surface draws alike.
 *
 *   madeFrom(copy, record)   the copy, remembered as made from that record
 *   storedRecordOf(record)   the record a copy was made from, or the record itself
 *
 * A copy nobody named here is read as itself. No import; no write to either record.
 * @enforced-by tests/domain/coherence/round1VoicesSurfaces.test.js
 */

/** @type {WeakMap<object, object>} */
const STORED = new WeakMap();

/** @template T @param {T} record @returns {T} */
export function storedRecordOf(record) {
  const held = record && typeof record === 'object' ? STORED.get(/** @type {object} */ (record)) : undefined;
  return held ? /** @type {T} */ (/** @type {unknown} */ (held)) : record;
}

/** @template T @param {T} copy @param {unknown} record what it was made from, or a copy of that @returns {T} */
export function madeFrom(copy, record) {
  const stored = storedRecordOf(record);
  if (copy && stored && typeof copy === 'object' && typeof stored === 'object' && /** @type {unknown} */ (copy) !== stored) STORED.set(/** @type {object} */ (/** @type {unknown} */ (copy)), stored);
  return copy;
}
