/**
 * domain/display/makersWords.js: THE MAKER'S OWN WORDS ARE PRINTED AS WRITTEN (QUILLS 1, (a)). Where the maker's words are laid in
 * a record that is printed or exported (`domain/editKit/ownWords.js :: withOwnWords`), the record says which of its lines they are,
 * in plain words, under one key; every reader that would check, vary or tell a line again asks here first and leaves such a line
 * alone. A record nothing was laid in has no such key, and nothing changes for it. Pure; no import.
 */

/** The key of the laid record: the maker's lines, in plain words. */
export const MAKERS_WORDS = 'makersWords';

/** Whether a line of this record is the maker's own. @param {unknown} record @param {unknown} line @returns {boolean} */
export function isMakersWords(record, line) {
  const own = record && typeof record === 'object' ? /** @type {Record<string, unknown>} */ (record)[MAKERS_WORDS] : null;
  return Array.isArray(own) && typeof line === 'string' && own.includes(line);
}
