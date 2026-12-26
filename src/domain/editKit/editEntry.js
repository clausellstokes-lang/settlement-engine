/**
 * domain/editKit/editEntry.js: THE ONE PLACE THAT READS A STORED EDIT'S OWN KEY NAMES (EDIT KIT 2, unit K4b; the chair's
 * ruling relayed at seating, recorded as Z-8: THE MAKER'S WORDS ARE NAMED BY THE PART, NEVER BY A NUMBER IN A LIST).
 *
 * An edit is {part, field, and the words with their look}:
 *   part   the part's own address: for a card, the address the page's hiding gives it (`card:<kind>:<veil id>`, the one the
 *          eyes write); for a single part that is no card, a fixed name with no position in it (`part:history.founding`).
 *   field  the keys from the part to the words; a position stands in it only INSIDE the part (one line of a card's own list).
 *   html   the words (the Description's markup alone); font, size and ink from the fixed sets.
 *   typed  true where the maker typed the words themselves (typedByMaker.js); not there where they did not.
 *
 * The server's builder sets the stored shape of 225 to match; when its words stand, the key names below are the only lines
 * that change. Nothing else in the kit reads a stored entry's keys.
 */

/** The stored entry's own key names, read here and nowhere else. */
export const ENTRY_KEYS = Object.freeze({ part: 'part', field: 'field', html: 'html', font: 'font', size: 'size', ink: 'ink', typed: 'typed' });

/** @typedef {{ part: string, field: Array<string|number>, html: string, font: unknown, size: unknown, ink: unknown, typed?: true }} Edit */

/** @param {unknown} k */
const isKey = (k) => (typeof k === 'string' && k !== '') || (Number.isInteger(k) && /** @type {number} */ (k) >= 0);

/**
 * One stored entry, read; null where it names no part or no field.
 * @param {unknown} entry @returns {Edit|null}
 */
export function readEdit(entry) {
  if (!entry || typeof entry !== 'object') return null;
  const e = /** @type {Record<string, unknown>} */ (entry);
  const part = e[ENTRY_KEYS.part];
  const field = e[ENTRY_KEYS.field];
  if (typeof part !== 'string' || !part) return null;
  if (!Array.isArray(field) || field.length === 0 || !field.every(isKey)) return null;
  return { part, field: [...field], html: typeof e[ENTRY_KEYS.html] === 'string' ? /** @type {string} */ (e[ENTRY_KEYS.html]) : '',
    font: e[ENTRY_KEYS.font], size: e[ENTRY_KEYS.size], ink: e[ENTRY_KEYS.ink], ...(e[ENTRY_KEYS.typed] === true ? { typed: /** @type {const} */ (true) } : {}) };
}

/**
 * A stored list, read: every entry that names a part and a field.
 * @param {unknown} list @returns {Edit[]}
 */
export function readEdits(list) {
  return Array.isArray(list) ? list.map(readEdit).filter((e) => e !== null) : [];
}

/** Whether two fields name the same words. @param {Array<string|number>} a @param {Array<string|number>} b */
export function sameField(a, b) {
  return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => String(x) === String(b[i]));
}
