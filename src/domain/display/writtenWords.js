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

/** @typedef {Record<PropertyKey, unknown>} Row a row of the record, or a list of them */
/** @param {unknown} v @returns {Row | null} */
const rowOf = (v) => (v && typeof v === 'object' ? /** @type {Row} */ (v) : null);
/** @param {unknown} row @returns {Record<string, string>} what hangs on it */
const hung = (row) => /** @type {Record<string, string>} */ (rowOf(row)?.[WRITTEN] ?? {});

/** The text written for a field of this row, or undefined where none is. @param {unknown} row @param {string | number} key @returns {string | undefined} */
export const writtenFor = (row, key) => hung(row)[key];

/** The same for a field named by its keys from the row (`['settlementReason', 0]`: a line of the row's own list). @param {unknown} row @param {ReadonlyArray<string | number>} field @returns {string | undefined} */
export const writtenField = (row, field) => writtenFor(field.slice(0, -1).reduce((/** @type {unknown} */ at, key) => rowOf(at)?.[key], row), field[field.length - 1]);

/** What a page prints of a field: the text written for it, else the field itself. @param {unknown} row @param {string} key @returns {unknown} */
export function toldOf(row, key) {
  const own = rowOf(row)?.[key];
  return (own ? writtenFor(row, key) : undefined) ?? own;
}

/** A copy of a row that keeps what hangs on it. @param {Row} row @returns {Row} */
function copyOf(row) {
  if (!Array.isArray(row)) return { ...row };
  const out = /** @type {Row} */ (/** @type {unknown} */ (row.slice()));
  if (Object.hasOwn(row, WRITTEN)) out[WRITTEN] = hung(row);
  return out;
}

/**
 * The record with the written texts hung on the rows that hold their fields: the same fields letter for letter, new rows along the way.
 * A place the record does not have is passed over. The record itself is never touched.
 * @template T @param {T} record @param {ReadonlyArray<{ path: string, text: string }>} places @returns {T}
 */
export function withWritten(record, places) {
  const from = rowOf(record);
  if (!from) return record;
  const root = copyOf(from);
  root[WRITTEN] = { ...hung(root) };
  const fresh = new Set([root]);
  for (const { path, text } of places) {
    const keys = path.split('.');
    const key = /** @type {string} */ (keys.pop());
    /** @type {Row | null} */
    let row = root;
    for (const k of keys) {
      /** @type {Row | null} */
      const next = row && Object.hasOwn(row, k) ? rowOf(row[k]) : null;
      if (!row || !next) { row = null; break; }
      if (fresh.has(next)) { row = next; continue; }
      const copy = copyOf(next);
      row[k] = copy;
      fresh.add(copy);
      row = copy;
    }
    if (row && typeof row[key] === 'string') row[WRITTEN] = { ...hung(row), [key]: text };
  }
  return /** @type {T} */ (/** @type {unknown} */ (root));
}
