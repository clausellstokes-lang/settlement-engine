/**
 * domain/search/searchIdeas.js: WHAT BELONGS TO AN IDEA, the second and weaker relation of the site's searches (SEARCH IDEAS, 2026-12-25).
 * The table of common words says what is ANOTHER WORD for a thing; the table of themes (searchThemes.js) says what belongs to what people
 * think in: a heist, a hard winter, a trial. What is found this way alone is only ever RELATED (searchList.js).
 *
 * Pure. Read by the searches' lazy chunks alone, never by first paint.
 *
 * @enforced-by tests/domain/search/searchIdeas.test.js
 */
import { foldSearchText, singularOf } from '../dossier/dossierSearchMatch.js';
import { SEARCH_THEMES } from './searchThemes.js';

/** @typedef {{ words: string[], row: number }} Said */
/** @type {Map<string, Said[]> | null} each first word of what is said to the phrases that begin with it */
let saidBy = null;
/** A word as the themes compare it: in the singular, and a verb by what all its forms begin with ("mourn", "mourning"; "hide", "hiding"). @param {string} w @returns {string} */
export function rootOf(w) {
  const s = singularOf(w);
  const m = /^([a-z]{4,}?)(?:ing|ed)$/.exec(s);
  const base = m && !/(?:ee|[^aeiouy]{4})$/.test(m[1]) ? m[1].replace(/([b-df-hj-km-np-rtv-z])\1$/, '$1') : s;
  return base.length > 4 ? base.replace(/e$/, '') : base;
}

function table() {
  if (saidBy) return saidBy;
  saidBy = new Map();
  SEARCH_THEMES.forEach((r, row) => {
    for (const s of r.said) {
      const words = foldSearchText(s).split(' ').map(rootOf);
      const at = /** @type {Map<string, Said[]>} */ (saidBy);
      if (at.has(words[0])) /** @type {Said[]} */ (at.get(words[0])).push({ words, row }); else at.set(words[0], [{ words, row }]);
    }
  });
  return saidBy;
}
/** Every word the themes are asked by. @returns {string[]} */
export const ideaWords = () => [...new Set(SEARCH_THEMES.flatMap((r) => r.said).flatMap((s) => foldSearchText(s).split(' ')))].filter((w) => w.length > 1);

/** What one row lends of its worth: all of it where it is the whole question, less where it is a part of one. */
const WHOLE = 1;
const PHRASE = 0.85;
const WORD = 0.6;

/**
 * The rows a question names, each with what it is worth.
 * @param {string[]} words every word of the question, in the singular @param {string[]} telling those that say what is looked for
 * @returns {Map<number, number>}
 */
function rowsFor(words, telling) {
  const have = new Set(words.map(rootOf));
  const tells = new Set(telling.map(rootOf));
  /** @type {Map<number, number>} */
  const rows = new Map();
  for (const w of have) for (const s of table().get(w) || []) {
    if (!s.words.every((x) => have.has(x))) continue;
    const n = s.words.length;
    if (n === 1 && !tells.has(w)) continue;
    const worth = n >= telling.length ? WHOLE : n > 1 ? PHRASE : WORD * Math.max(0.5, 1.5 / telling.length);
    if (worth > (rows.get(s.row) || 0)) rows.set(s.row, worth);
  }
  return rows;
}

/**
 * The names an idea leads to, each with its worth between 0 and 1: the closest of a row first, and before it what two of the question's
 * ideas lead to.
 * @param {string[]} words @param {string[]} telling @returns {Map<string, number>}
 */
export function ideasFor(words, telling) {
  /** @type {Map<string, number>} */
  const out = new Map();
  for (const [row, worth] of rowsFor(words, telling)) {
    SEARCH_THEMES[row].to.forEach((name, i) => {
      const lent = worth * 0.8 * (1 - Math.min(i, 16) * 0.035);
      out.set(name, 1 - (1 - (out.get(name) || 0)) * (1 - lent));
    });
  }
  return out;
}

/**
 * The plain words people write where an idea lives, for the search of what other people wrote (the Gallery).
 * @param {string[]} words @param {string[]} telling @returns {string[]}
 */
export function wordsOfIdeas(words, telling) {
  return [...rowsFor(words, telling)].sort((a, b) => b[1] - a[1]).flatMap(([row]) => SEARCH_THEMES[row].words)
    .filter((w, i, all) => all.indexOf(w) === i);
}
