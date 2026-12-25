/**
 * domain/search/searchIdeas.js: WHAT BELONGS TO AN IDEA, the second and weaker relation of the site's searches (SEARCH IDEAS, 2026-12-25).
 * The table of common words says what is ANOTHER WORD for a thing; the table of themes (searchThemes.js) says what belongs to what people
 * think in: a heist, a hard winter, a trial. What is found this way alone is only ever RELATED (searchList.js).
 *
 * THE TABLE IS LARGE AND COMES LATE: `loadThemes` fetches it once, when a field is first entered or typed in (hooks/useSearchIdeas.js). Until
 * then a search answers by names, other words and texts, and the related things follow in the moment the table is there (`themesVersion`).
 *
 * Pure but for the one held table. Read by the searches' lazy chunks alone, never by first paint.
 *
 * @enforced-by tests/domain/search/searchIdeas.test.js
 */
import { detLn } from '../../kernel/detMath.js';
import { foldSearchText, singularOf } from '../dossier/dossierSearchMatch.js';

/** @type {ReadonlyArray<import('./searchThemes.js').Theme>} */
let SEARCH_THEMES = [];
let version = 0;
/** @type {Promise<number> | null} */
let coming = null;
/** 0 while the table has not come; what is kept of an answer is asked anew when it moves. */
export const themesVersion = () => version;
let failed = false;
/** Whether the table is on its way: until it is there a word it may hold is not yet read as a slip of another. */
export const themesPending = () => coming !== null && version === 0 && !failed;
/** Fetches the table of themes once; a fetch that failed may be tried again. @returns {Promise<number>} */
export function loadThemes() {
  coming ??= import('./searchThemes.js').then((m) => { SEARCH_THEMES = m.SEARCH_THEMES; made = null; version = 1; return version; }, () => { coming = null; failed = true; return version; });
  return coming;
}

/** A word as the themes compare it: in the singular, and a verb by what all its forms begin with ("mourn", "mourning"; "hide", "hiding"). @param {string} w @returns {string} */
export function rootOf(w) {
  const s = singularOf(w);
  const m = /^([a-z]*[aeiouy][a-z]*[^aeiou])(?:ing|ed)$/.exec(s);
  if (s === 'hope' || s === 'hoping') return 'hoping'; // no beer is made of it
  const base = m && m[1].length > 2 ? m[1].replace(/([b-df-hj-km-np-rtv-z])\1$/, '$1') : s;
  return base.length > 3 ? base.replace(/e$/, '') : base;
}

/** @typedef {{ words: string[], row: number, weight: number, less?: number }} Said one phrase of a row, by its roots, and what they weigh together */
/** @typedef {{ by: Map<string, Said[]>, weigh: (w: string) => number }} Table */
/** @type {Table | null} each root to the phrases that hold it */
let made = null;

function table() {
  if (made) return made;
  /** @type {Map<string, Said[]>} */
  const by = new Map();
  /** @type {Map<string, Set<number>>} */
  const rowsOf = new Map();
  /** @type {Said[]} */
  const all = [];
  SEARCH_THEMES.forEach((r, row) => {
    for (const s of r.said) {
      const said = { words: [...new Set(foldSearchText(s).split(' ').map(rootOf))], row, weight: 0 };
      all.push(said);
      for (const w of said.words) {
        if (by.has(w)) /** @type {Said[]} */ (by.get(w)).push(said); else by.set(w, [said]);
        if (rowsOf.has(w)) /** @type {Set<number>} */ (rowsOf.get(w)).add(row); else rowsOf.set(w, new Set([row]));
      }
    }
  });
  // The words people write where the idea lives say it too, but less than what is said for it.
  SEARCH_THEMES.forEach((r, row) => {
    for (const w of new Set(r.words.map((x) => rootOf(foldSearchText(x))))) {
      const said = { words: [w], row, weight: 0, less: 0.55 };
      if (by.has(w)) /** @type {Said[]} */ (by.get(w)).push(said); else by.set(w, [said]);
      all.push(said);
    }
  });
  // A word that stands in few rows tells much, one that stands in many tells little; one that stands in none, as much as the rarest.
  const weigh = (/** @type {string} */ w) => detLn(1 + SEARCH_THEMES.length / (rowsOf.get(w)?.size || 1));
  for (const s of all) s.weight = s.words.reduce((n, w) => n + weigh(w), 0);
  made = { by, weigh };
  return made;
}
/** Every word the themes are asked by. @returns {string[]} */
export const ideaWords = () => [...new Set(SEARCH_THEMES.flatMap((r) => r.said).flatMap((s) => foldSearchText(s).split(' ')))].filter((w) => w.length > 1);

/** WORDS OF USING A SITE, and words said of anything: by one of them alone no idea of the world is meant ("share link", "lock my choices"). */
const OF_USE = new Set(('account add allow app appear build building button change choice choose click commercial community contact copy cut date delete difference download edit email export file filter force free home hide '
  + 'hidden image import keep language limit link list load lock log login map menu mobile name option page password payment pdf phone plan play player price print private profile public random rate '
  + 'ready regenerate remove rename reroll reset rest result save screen search select send setting share shop show sign site size sort spoiler start subscription support table text thing town trial undo '
  + 'update upload use user version view website work').split(' ').map(rootOf));
/** Whether a word is one of using a site. @param {string} w */
export const isOfUse = (w) => OF_USE.has(rootOf(w));
/** Under this a row shares too little with the question to belong to it. */
const LEAST = 0.3;
/** How many rows a question asks at the most. */
const ROWS = 14;

/**
 * The rows a question names, the closest first, each with what it is worth between 0 and 1: how much of what the question and the row's
 * phrase say is said by both. The very phrase is worth 1.
 * @param {string[]} words every word of the question, in the singular @param {string[]} telling those that say what is looked for
 * @returns {[number, number, Set<string>][]} each row, its worth, and the telling words it says
 */
function rowsFor(words, telling) {
  const { by, weigh } = table();
  const have = new Set(words.map(rootOf));
  const tells = [...new Set(telling.map(rootOf))];
  const asked = tells.reduce((n, w) => n + weigh(w), 0);
  if (!asked) return [];
  /** @type {Map<number, number>} */
  const rows = new Map();
  /** @type {Map<number, Set<string>>} */
  const saidBy = new Map();
  const seen = new Set();
  for (const w of tells) for (const s of by.get(w) || []) {
    if (seen.has(s)) continue;
    seen.add(s);
    let both = 0;
    let told = 0;
    let hits = 0;
    const says = [];
    for (const x of s.words) if (have.has(x)) { const n = weigh(x); both += n; if (tells.includes(x)) { told += n; hits += 1; says.push(x); } }
    // One word of a longer phrase is a chance: "trade" is not yet "a trade in secrets". A phrase is said whole, or by two of its telling words.
    if (hits < 2 && (both < 0.9 * s.weight || (tells.length > 1 && s.words.every((x) => OF_USE.has(x))))) continue;
    // the small words a phrase holds count for it where the question has them too, and never against the question
    const worth = ((told + both) / (asked + s.weight)) * (s.less || 1);
    if (s.less && tells.length < 2) continue;
    if (worth < LEAST) continue;
    if (!saidBy.has(s.row)) saidBy.set(s.row, new Set());
    for (const x of says) /** @type {Set<string>} */ (saidBy.get(s.row)).add(x);
    const had = rows.get(s.row) || 0;
    rows.set(s.row, Math.max(had, worth) + 0.1 * Math.min(had, worth));
  }
  return [...rows].map(([row, n]) => /** @type {[number, number, Set<string>]} */ ([row, Math.min(1, n), saidBy.get(row)])).sort((a, b) => b[1] - a[1]).slice(0, ROWS);
}

/**
 * The names an idea leads to, each with its worth between 0 and 1: the closest of a row first, and before it what two of the question's
 * ideas lead to.
 * @param {string[]} words @param {string[]} telling @returns {Map<string, { worth: number, says: Set<string> }>} `says`: the telling words that lead to it
 */
export function ideasFor(words, telling) {
  /** @type {Map<string, { worth: number, says: Set<string> }>} */
  const out = new Map();
  for (const [row, worth, says] of rowsFor(words, telling)) {
    SEARCH_THEMES[row].to.forEach((name, i) => {
      const lent = worth * worth * 0.85 * (1 - Math.min(i, 14) * 0.045);
      const had = out.get(name);
      if (!had) { out.set(name, { worth: lent, says: new Set(says) }); return; }
      had.worth = 1 - (1 - had.worth) * (1 - lent);
      for (const w of says) had.says.add(w);
    });
  }
  return out;
}

/**
 * The plain words people write where an idea lives, for the search of what other people wrote (the Gallery).
 * @param {string[]} words @param {string[]} telling @returns {string[]}
 */
export function wordsOfIdeas(words, telling) {
  /** @type {Map<string, number>} */
  const out = new Map();
  for (const [row, worth] of rowsFor(words, telling)) SEARCH_THEMES[row].words.forEach((w, i) => out.set(w, (out.get(w) || 0) + worth * worth * (1 - i * 0.05)));
  return [...out].sort((a, b) => b[1] - a[1]).map(([w]) => w);
}
