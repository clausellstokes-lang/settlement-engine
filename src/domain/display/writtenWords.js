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
/** What is written for the lines a power says, which stand in no field of the record: it hangs on the record itself. */
const SAID = Symbol('written for what a power says');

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

/** @typedef {Readonly<Record<string, Readonly<Record<string, { was: string, text: string }>>>>} WrittenSays the power that speaks -> whom it speaks of -> the row's own text and the one written for it */
/** @typedef {{ about: string, of: string, text: string }} SaidRowLike a row of domain/display/powerSays.js */

/** Whom a row speaks of, as a words file names it: "self", "place", or the power by its name in the record. @param {SaidRowLike} row @returns {string} */
export const spokenOf = (row) => (row.about === 'power' ? row.of : row.about);

/** The record with the texts written for the powers' lines hung on it. @template T @param {T} record @param {WrittenSays} says @returns {T} */
export const withWrittenSays = (record, says) => /** @type {T} */ (/** @type {unknown} */ ({ ...record, [SAID]: says }));

/**
 * The rows of one power as this record's page prints them: a text written for a row stands only while the row says, letter for letter, what it said when
 * the text was written. @template {SaidRowLike} R @param {unknown} record @param {string} speaker the power's name in the record @param {R[]} rows @returns {R[]}
 */
export function saysAsWritten(record, speaker, rows) {
  const says = /** @type {WrittenSays | undefined} */ (rowOf(record)?.[SAID]);
  const own = says && Object.hasOwn(says, speaker) ? says[speaker] : null;
  if (!own) return rows;
  return rows.map((row) => {
    const of = spokenOf(row);
    return Object.hasOwn(own, of) && own[of].was === row.text ? { ...row, text: own[of].text } : row;
  });
}
