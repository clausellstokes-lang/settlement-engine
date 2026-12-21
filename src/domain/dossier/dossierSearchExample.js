/**
 * dossierSearchExample.js - THE SEARCH FIELD'S EXAMPLE (the owner's order of 2026-12-20, "Fix the spell breakers";
 * the twenty-fifth chair's order of 2026-12-21, WORDS 3 unit 3).
 *
 * The example the dossier's search field shows ("Search this dossier: <word>") is a common word of the search's own
 * table that THIS search finds on THIS page for THIS reader: it is ranked over the reader's own enumeration (the
 * objects the search lists for that reader, so nothing the reader is not served can be what makes it found), and it
 * is kept only if it finds at least one result there. It is never a word of a person's name (any person of the record
 * the page is given, shown or not). It is the same for the same town: the table's words are read in a fixed order
 * from a starting point keyed to the town, never a random draw. Nothing is stored. Where no word is found, there is no
 * example (null), and the field says "Search this dossier" alone.
 *
 * @enforced-by tests/ui/dossierSearchExampleFinds.test.jsx
 * @enforced-by tests/security/dossierSearchExampleWithheld.test.js
 */
import { enumerateDossierObjects, rankDossierObjects, foldSearchText } from './dossierSearch.js';
import { SEARCH_WORD_GROUPS } from './dossierSearchWords.js';

/** The table's common words, each once, in the table's order (a group's first word first). */
let tableWords = null;
function commonWords() {
  tableWords ??= [...new Set(SEARCH_WORD_GROUPS.flatMap((g) => g.common))];
  return tableWords;
}

/** A small, stable string hash (FNV-1a, 32 bits). @param {string} s @returns {number} */
function hashOf(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/** Every word of every person's name in the record the page is given, folded. @param {unknown} settlement */
function personNameWords(settlement) {
  const rec = settlement && typeof settlement === 'object' ? /** @type {Record<string, unknown>} */ (settlement) : {};
  const people = Array.isArray(rec.npcs) ? rec.npcs : [];
  /** @type {Set<string>} */
  const out = new Set();
  for (const p of people) {
    const name = p && typeof p === 'object' ? /** @type {Record<string, unknown>} */ (p).name : null;
    for (const w of foldSearchText(name).split(/[^a-z0-9']+/)) if (w) out.add(w);
  }
  return out;
}

/**
 * The example word for one page, or null.
 * @param {unknown} settlement  the record the search reads for this page (as the search bar hands it to the search)
 * @param {{ publicDossier?: boolean, playerView?: boolean }} [viewer]
 * @param {{ tabs?: ReadonlyArray<string>|null, customTraditions?: unknown, candidates?: ReadonlyArray<string>, nameSource?: unknown }} [options]
 *   `candidates`: the words to read (default: the table's common words); `nameSource`: the record whose people's
 *   names are never an example (default: `settlement`).
 * @returns {string|null}
 */
export function searchExampleFor(settlement, viewer = {}, options = {}) {
  const words = options.candidates || commonWords();
  if (!words.length || !settlement || typeof settlement !== 'object') return null;
  const rec = /** @type {Record<string, unknown>} */ (settlement);
  const enumeration = enumerateDossierObjects(settlement, viewer, options);
  if (!enumeration.objects.length) return null;
  const names = personNameWords(options.nameSource ?? settlement);
  const key = String(rec.id ?? rec.seed ?? rec.name ?? '');
  const start = hashOf(key) % words.length;
  for (let i = 0; i < words.length; i += 1) {
    const word = words[(start + i) % words.length];
    const folded = foldSearchText(word);
    if (!folded || folded.split(/[^a-z0-9']+/).some((w) => names.has(w))) continue;
    if (rankDossierObjects(enumeration, word, options).total > 0) return word;
  }
  return null;
}
