/**
 * domain/display/writtenWords.js: A TEXT WRITTEN FOR A FIELD, CARRIED BESIDE THE FORGE'S OWN AND READ ONLY WHERE A PAGE PRINTS THAT FIELD
 * (SAMPLE WORDS, 2026-12-25).
 *
 * WHY BESIDE IT AND NOT IN ITS PLACE. The engine, the display rules and Edit mode read the forge's own sentences: who rules is told by the
 * founding's words, a crisis's cast by a power's, a past event by its sentence, and a part's address in Edit mode is the mark of its own
 * words. A record with other sentences in those fields would answer them differently. So the record a page is handed keeps every field
 * as it stands, and a written text hangs on the row that holds the field, under a symbol: a spread copy of the row keeps it, and nothing
 * that writes a record out (JSON, a structured clone, `Object.keys`) ever sees it. A page that does not ask prints the forge's own text.
 *
 * A written text is printed as it is written: none of the mends the pages make to the forge's sentences is made to it.
 *
 * Pure, and without an import.
 *
 * @enforced-by tests/ui/sampleWordsPages.test.jsx
 */

const WRITTEN = Symbol('written words');

/** The text written for a field of this row, or undefined where none is. @param {any} row @param {string | number} key @returns {string | undefined} */
export const writtenFor = (row, key) => row?.[WRITTEN]?.[key];

/** The same for a field named by its keys from the row (`['settlementReason', 0]`: a line of the row's own list). @param {any} row @param {ReadonlyArray<string | number>} field @returns {string | undefined} */
export const writtenField = (row, field) => writtenFor(field.slice(0, -1).reduce((at, key) => at?.[key], row), field[field.length - 1]);

/** What a page prints of a field: the text written for it, else the field itself. @param {any} row @param {string} key @returns {any} */
export const toldOf = (row, key) => (row?.[key] ? writtenFor(row, key) : undefined) ?? row?.[key];

/** Whether this record carries any written text. @param {any} record @returns {boolean} */
export const carriesWritten = (record) => !!record?.[WRITTEN];

/** A copy of a row that keeps what hangs on it. @param {any} row */
const copyOf = (row) => {
  if (!Array.isArray(row)) return { ...row };
  const out = row.slice();
  if (/** @type {any} */ (row)[WRITTEN]) /** @type {any} */ (out)[WRITTEN] = /** @type {any} */ (row)[WRITTEN];
  return out;
};

/**
 * The record with the written texts hung on the rows that hold their fields: the same fields letter for letter, new rows along the way.
 * A place the record does not have is passed over. The record itself is never touched.
 * @template T @param {T} record @param {ReadonlyArray<{ path: string, text: string }>} places @returns {T}
 */
export function withWritten(record, places) {
  if (!record || typeof record !== 'object') return record;
  /** @type {any} */
  const root = copyOf(record);
  root[WRITTEN] = { ...root[WRITTEN] };
  const fresh = new Set([root]);
  for (const { path, text } of places) {
    const keys = path.split('.');
    const key = /** @type {string} */ (keys.pop());
    let row = root;
    for (const k of keys) {
      const next = row && typeof row === 'object' && Object.hasOwn(row, k) ? row[k] : null;
      if (!next || typeof next !== 'object') { row = null; break; }
      if (!fresh.has(next)) { row[k] = copyOf(next); fresh.add(row[k]); }
      row = row[k];
    }
    if (row && typeof row[key] === 'string') row[WRITTEN] = { ...row[WRITTEN], [key]: text };
  }
  return root;
}
