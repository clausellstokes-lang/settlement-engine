/**
 * domain/search/searchSlips.js: A SLIP OF THE FINGER, read the same way in every search of the site (moved here from the search page's
 * own matcher, 2026-12-25). It is forgiven only for a word that does not exist: a word nothing begins with is read as the nearest words
 * that do (one letter wrong, missing, added or out of turn; two from eight letters on). So a word typed right never brings its
 * neighbours with it.
 *
 * Pure. @enforced-by tests/lib/siteSearchMatch.test.js
 */
import { singularOf } from '../dossier/dossierSearchMatch.js';

/** How many slips part two words, up to `most` (a letter wrong, missing, added, or two out of turn). @param {string} a @param {string} b @param {number} most */
export function slips(a, b, most) {
  if (Math.abs(a.length - b.length) > most) return most + 1;
  let before = /** @type {number[]} */ ([]);
  let last = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    const row = [i];
    let least = i;
    for (let j = 1; j <= b.length; j += 1) {
      const same = a[i - 1] === b[j - 1] ? 0 : 1;
      let n = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + same);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) n = Math.min(n, before[j - 2] + 1);
      row.push(n);
      if (n < least) least = n;
    }
    if (least > most) return most + 1;
    before = last;
    last = row;
  }
  return last[b.length];
}

/**
 * Every word there is, for telling a slip from a word. A list's own words may stand on those every list shares, which are read once.
 * @param {Iterable<string>} words folded words @param {Vocabulary | null} [shared]
 * @typedef {{ all: string[], starts: { has: (w: string) => boolean }, whole: { has: (w: string) => boolean } }} Vocabulary
 * @returns {Vocabulary}
 */
export function vocabularyOf(words, shared = null) {
  const own = [...new Set(words)].filter((w) => w.length > 1 && !shared?.whole.has(w));
  const starts = new Set();
  for (const w of own) for (let n = 1; n <= w.length; n += 1) starts.add(w.slice(0, n));
  const whole = new Set([...own, ...own.map(singularOf)]);
  if (!shared) return { all: own, starts, whole };
  const either = (/** @type {Set<string>} */ here, /** @type {{ has: (w: string) => boolean }} */ there) => ({ has: (/** @type {string} */ w) => here.has(w) || there.has(w) });
  return { all: [...own, ...shared.all], starts: either(starts, shared.starts), whole: either(whole, shared.whole) };
}

/**
 * The nearest words that exist to one that does not, the nearest first; none for a short word or one nothing is near.
 * @param {string} word @param {Vocabulary} vocabulary @returns {string[]}
 */
export function nearestWords(word, vocabulary) {
  if (word.length < 4) return [];
  for (let most = 1; most <= (word.length >= 8 ? 2 : 1); most += 1) {
    // The first letter is seldom the wrong one: a word that keeps it stands before one that does not.
    const near = vocabulary.all.filter((w) => w.length > 2 && slips(word, w, most) <= most);
    if (near.length) return near.sort((a, b) => Number(b[0] === word[0]) - Number(a[0] === word[0])).slice(0, 4);
  }
  // Still being typed: the beginning of a longer word, with one slip in it.
  if (word.length < 5) return [];
  return vocabulary.all.filter((w) => w.length > word.length && [0, 1].some((more) => slips(word, w.slice(0, word.length + more), 1) <= 1)).slice(0, 4);
}
