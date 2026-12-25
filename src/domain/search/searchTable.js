/**
 * domain/search/searchTable.js: THE READERS OF THE ONE TABLE OF COMMON WORDS, for every search of the site (SEARCH IDEAS, 2026-12-25;
 * moved here whole from the dossier's search, which reads them through this door as before). The table itself, its rules and its held rows
 * stand in `dossier/dossierSearchWords.js`, the spellings in `dossier/dossierSearchSpellings.js`, the one matcher in
 * `dossier/dossierSearchMatch.js`. The lists of the site (searchList.js) ask the same table by the same readers.
 *
 * Pure. Read by the searches' lazy chunks alone, never by first paint.
 *
 * @enforced-by tests/domain/dossier/dossierSearchWords.test.js
 * @enforced-by tests/domain/search/searchList.test.js
 */
import { MATCH, STEP, foldSearchText, escapeRegExp, matchScore, ownWordScore, ownWordsOf, singularOf, stemsOf, foldedOf, patternOf } from '../dossier/dossierSearchMatch.js';
import { SEARCH_WORD_GROUPS, SEARCH_HELD_ROWS } from '../dossier/dossierSearchWords.js';
import { SEARCH_LIST_GROUPS } from './searchListWords.js';
import { SEARCH_SPELLING_PAIRS } from '../dossier/dossierSearchSpellings.js';

/** @typedef {{ type?: string, names: string[], text: string[], kinds?: string[], raw?: unknown }} SearchThing  one thing a search can find */

/** @type {Map<string, string[]>|null} each common word (in the singular) to its rows' own words, folded once on first use */
let ownWordsByCommon = null;
/** @type {Map<string, string[]>|null} the same of the lists' own table */
let listWordsByCommon = null;
/** @type {Map<string, string>|null} each spelling to its twin, both ways, folded once on first use */
let spellingTwins = null;

/** A folded phrase as the table is looked up by: its last word in the singular. @param {string} q @returns {string} */
export const tableKey = (q) => q.replace(/[a-z0-9]+$/, (w) => singularOf(w));

/**
 * THE COMMON WORDS (SEARCH 1, the chair's AA-2 point 8 (i), and its rulings of 00:16, about 00:56 and 01:14 UTC on
 * 2026-12-20): the own words of every row of the table of which the folded query is a common word, WHOLE, in the singular or
 * the plural, or, for one word that is none, a common word it is a form of ("gambling" is "gamble"); a query that is only
 * part of a common word names no row. The own words stand in their row's order, the best answer first. Each is then matched
 * over the same names and text as the typed word, so a common word finds nothing its row's own words, typed in full, would
 * not find on the same page for the same reader (tests/security/dossierSearchWords.test.js).
 * @param {string} q  an already-folded query
 * @returns {string[]}  folded own words, each once
 */
export function searchOwnWordsFor(q) {
  const table = ownWordsByCommon || tableOf(SEARCH_WORD_GROUPS);
  ownWordsByCommon = table;
  return ownWordsIn(table, q);
}
/** The first name of a word's own row in the lists' table, as the row gives it: what the word means before all else. @param {string} q an already-folded query @returns {string} */
export function firstWordFor(q) {
  listWordsFor(q);
  return /** @type {Map<string, string[]>} */ (listWordsByCommon).get(tableKey(q))?.[0] || '';
}
/** The words for what only the site's lists hold (searchListWords.js), by the same rule; the dossier does not ask them. @param {string} q an already-folded query @returns {string[]} */
export function listWordsFor(q) {
  const table = listWordsByCommon || tableOf(SEARCH_LIST_GROUPS);
  listWordsByCommon = table;
  return ownWordsIn(table, q);
}
/** @param {ReadonlyArray<{ common: ReadonlyArray<string>, own: ReadonlyArray<string> }>} groups @returns {Map<string, string[]>} */
function tableOf(groups) {
  const by = new Map();
  for (const g of groups) for (const c of g.common) {
    const key = tableKey(foldSearchText(c));
    by.set(key, [...new Set([...(by.get(key) || []), ...g.own.map(foldSearchText)])]);
  }
  return by;
}
/** @param {Map<string, string[]>} table @param {string} q @returns {string[]} */
function ownWordsIn(table, q) {
  if (!q) return [];
  const own = table.get(tableKey(q)) || stemsOf(q).map((s) => table.get(s)).find(Boolean) || [];
  return own.filter((w) => !patternOf(q).whole.test(w)); // an own word that holds the typed word is what the typed word finds itself
}

/**
 * SEARCH 1 (W4): the folded query, then the query with each of its words that has a spelling twin replaced by it
 * (every mix of the two, each once), its first four such words alone, so sixteen mixes at most (the chair's ruling of
 * about 00:56 UTC); a later one is matched as typed. A twin is the typed word itself in its other spelling, so it is matched as the
 * query is, with the same rank.
 * @param {string} q  an already-folded query
 * @returns {string[]}
 */
export function searchQueryTwins(q) {
  if (!spellingTwins) {
    spellingTwins = new Map();
    for (const [gb, us] of SEARCH_SPELLING_PAIRS) {
      spellingTwins.set(foldSearchText(gb), foldSearchText(us));
      spellingTwins.set(foldSearchText(us), foldSearchText(gb));
    }
  }
  const twins = /** @type {Map<string, string>} */ (spellingTwins);
  /** @type {string[]} */
  let out = [q];
  const twinned = [...new Set(q.split(/[^a-z0-9']+/).filter(Boolean))].filter((word) => twins.has(word)).slice(0, 4);
  for (const word of twinned) {
    const twin = /** @type {string} */ (twins.get(word));
    const re = new RegExp(`(^|[^a-z0-9'])${escapeRegExp(word)}(?![a-z0-9'])`, 'g');
    out = [...new Set(out.flatMap((v) => [v, v.replace(re, `$1${twin}`)]))];
  }
  return out;
}

/** @typedef {{ typed: string[], own: import('../dossier/dossierSearchMatch.js').OwnWords, asked: boolean }} Unit  one phrase or word of a query, as it is matched */
/**
 * One phrase of a query: itself in both spellings, and the own words of the rows it names.
 * @param {string} phrase  folded @param {string[]} [more]  folded strings it also stands for here
 * @param {boolean} [asked]  whether a question left it alone ("where can we hide"): then what the table answers stands before
 *   a service or a good that only holds the word ("Hide processing") @returns {Unit}
 */
export function unitOf(phrase, more = [], asked = false) {
  const typed = searchQueryTwins(phrase);
  return { typed, own: ownWordsOf([...new Set([...more, ...typed.flatMap(searchOwnWordsFor)])]), asked: asked && !phrase.includes(' ') };
}
/** @param {SearchThing} object @param {Unit} unit @returns {number} the better of the typed word and the table's own words */
export function unitScore(object, unit) {
  let best = 0;
  for (const t of unit.typed) best = Math.max(best, matchScore(object, t));
  if (best === STEP.TEXT_PART && unit.own.patterns.length) best = MATCH.NONE; // a word of the table is typed whole: "quest" is no "question"
  if (unit.asked && best === STEP.NOUN) return STEP.ASKED; // "hear any rumours" asks for the rumours before the inn they are heard in
  if ((best >= STEP.OWN && !unit.asked) || heldBack(object)) return best;
  const own = ownWordScore(object, unit.own);
  return Math.max(best, unit.asked && own > MATCH.TEXT ? own + STEP.ASKED_MORE : own);
}

/** THE HELD ROWS take no word of the table: their houses, what those give, and their good (dossierSearchWords.js :: SEARCH_HELD_ROWS). */
const HELD_NAME = new RegExp(`\\b(?:slaves?|enslaved|${SEARCH_HELD_ROWS.houseNames.map((n) => escapeRegExp(foldSearchText(n))).join('|')})\\b`);
/** Whether a question names a held row, or says its word. @param {string} q folded */
export const namesHeld = (q) => HELD_NAME.test(q);
/** @param {SearchThing} object @returns {boolean} */
export function heldBack(object) {
  if (object.type !== 'institution' && object.type !== 'service' && object.type !== 'good') return false;
  return foldedOf(object).names.some((n) => HELD_NAME.test(n)) || (object.type === 'service' && HELD_NAME.test(foldSearchText(/** @type {{ institution?: unknown } | null} */ (object.raw)?.institution)));
}

/** @type {string[] | null} */
let allWords = null;
/** Every word of the table and of the spellings, folded: a typed word that is one of them is no slip. @returns {string[]} */
export function knownWords() {
  allWords ??= [...new Set([...[...SEARCH_WORD_GROUPS, ...SEARCH_LIST_GROUPS].flatMap((g) => [...g.common, ...g.own]), ...SEARCH_SPELLING_PAIRS.flat()].flatMap((w) => foldSearchText(w).split(/[^a-z0-9]+/)))].filter((w) => w.length > 1);
  return allWords;
}
