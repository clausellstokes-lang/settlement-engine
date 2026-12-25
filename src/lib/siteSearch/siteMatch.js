/**
 * lib/siteSearch/siteMatch.js: WHAT THE SEARCH PAGE MARKS AND WHICH LINE IT SHOWS. Pure: no page, no store, no address. What is FOUND, and in
 * which order, is the one list search's (domain/search/searchList.js); the plurals and the small words of a question are the one matcher's
 * (domain/dossier/dossierSearchMatch.js), the slips of the finger searchSlips.js's.
 *
 * Both sides are read the same way: small letters, a marked letter as its plain one (lib/searchLetters.js), either apostrophe as
 * one (domain/display/nameMarks.js) and then left out, so "founders hall" finds the Founders’ Hall.
 */
import { namedWords, singularOf } from '../../domain/dossier/dossierSearchMatch.js';
import { nearestWords, slips, vocabularyOf } from '../../domain/search/searchSlips.js';
import { foldNameMarks } from '../../domain/display/nameMarks.js';
import { searchLetters } from '../searchLetters.js';

const TOKEN = /[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu;

/** One word as it is compared. @param {string} word @returns {string} */
const plain = (word) => foldNameMarks(searchLetters(word)).replace(/'/g, '');

/** The words of a text, as they are compared. @param {string} text @returns {string[]} */
export const wordsOf = (text) => (String(text ?? '').match(TOKEN) || []).map(plain);

export { slips, vocabularyOf };
export const singular = singularOf;

/** What is asked: the words without the small ones, or all of them where there is nothing else. @param {string} query @returns {string[]} */
export const askedWords = (query) => namedWords(wordsOf(query));

/**
 * A typed word, ready to be looked for: the words it is read as, and whether it is a word already. A whole word is found in a text
 * only as itself or its plural: "pub" is not the beginning of every "public".
 * @typedef {{ forms: string[], whole: boolean }} Asked
 * @param {string} word @param {ReturnType<typeof vocabularyOf>} vocabulary @returns {Asked}
 */
export function askedAs(word, vocabulary) {
  const forms = readAs(word, vocabulary);
  return { forms, whole: vocabulary.whole.has(word) || vocabulary.whole.has(singular(word)) || !forms.includes(word) };
}

/**
 * The words a typed word is read as: itself where the site has it or a word that begins with it, else the nearest that exist.
 * @param {string} word @param {ReturnType<typeof vocabularyOf>} vocabulary @returns {string[]}
 */
export function readAs(word, vocabulary) {
  if (vocabulary.starts.has(word) || vocabulary.starts.has(singular(word))) return [word];
  const near = nearestWords(word, vocabulary);
  return near.length ? near : [word];
}

/** How a word of the site answers a typed one: 4 the very word, 3 its plural or singular, 2 its beginning, 1 inside it, 0 not. @param {string} typed @param {string} word */
export function answers(typed, word) {
  if (word === typed) return 4;
  if (singular(word) === singular(typed)) return 3;
  if (word.startsWith(typed)) return 2;
  return typed.length >= 4 && word.includes(typed) ? 1 : 0;
}

/** The best answer to any of the words a typed one is read as. @param {string[]} forms @param {ReadonlyArray<string>} words */
export function bestAnswer(forms, words) {
  let best = 0;
  for (const w of words) for (const f of forms) { const a = answers(f, w); if (a > best) best = a; }
  return best;
}

/**
 * How well a name holds an asked word. A whole word of two or three letters is found only as itself: "ai" is not the beginning of
 * every "airship".
 * @param {Asked} asked @param {ReadonlyArray<string>} words
 */
export function answersInName(asked, words) {
  const best = bestAnswer(asked.forms, words);
  return best >= (asked.whole && asked.forms[0].length < 4 ? 3 : 1) ? best : 0;
}

/** The same, in a text. @param {Asked} asked @param {ReadonlyArray<string>} words */
export function answersInText(asked, words) {
  const best = bestAnswer(asked.forms, words);
  return best >= (asked.whole ? 3 : 2) ? best : 0;
}

/**
 * A text cut where a found word stands, for the page to mark.
 * @param {string} text @param {ReadonlyArray<Asked>} asked @param {boolean} [inName] the text is a name
 * @returns {Array<{ text: string, found: boolean }>}
 */
export function cutAtFound(text, asked, inName = false) {
  const out = [];
  let from = 0;
  for (const m of text.matchAll(TOKEN)) {
    const word = [plain(m[0])];
    // marked where the word itself or its beginning stands, and not where its letters stand inside another ("safe" in "Unsafe")
    if (!asked.some((a) => (inName ? answersInName(a, word) > 1 : answersInText(a, word)))) continue;
    if (m.index > from) out.push({ text: text.slice(from, m.index), found: false });
    out.push({ text: m[0], found: true });
    from = m.index + m[0].length;
  }
  if (from < text.length) out.push({ text: text.slice(from), found: false });
  return out;
}

/** What a small heading stands behind in the text of a part (scripts/generate-site-search.mjs). */
export const HEADING = '# ';
/** The longest line a result shows. */
export const LINE_LENGTH = 130;

/**
 * The one line of a part's text that a result shows: the sentence that holds the most of the asked words, else the first; cut to
 * length round the first found word, at a word's end. For a part an everyday word leads to, the first sentence that holds any of the
 * words: what the part says of the thing, before its details.
 * @param {ReadonlyArray<string>} lines @param {ReadonlyArray<Asked>} asked @param {boolean} [led]
 */
export function lineFor(lines, asked, led = false) {
  let best = '';
  let most = -1;
  for (const [i, line] of lines.entries()) {
    // a small heading inside the text is found, and never the line shown: the sentence after it is
    const heading = line.startsWith(HEADING);
    for (const said of (heading ? line.slice(HEADING.length) : line).split(/(?<=[.!?]”?)(?<!\b[ap]\.m\.)\s+(?=[\p{Lu}“])/u)) {
      const sentence = heading ? (lines.slice(i + 1).find((l) => !l.startsWith(HEADING)) || '').split(/(?<=[.!?]”?)(?<!\b[ap]\.m\.)\s+(?=[\p{Lu}“])/u)[0] : said;
      const words = wordsOf(said);
      const all = asked.reduce((n, a) => n + answersInText(a, words), 0);
      const got = led ? Math.min(1, all) : all;
      if (got > most) { most = got; best = sentence; }
    }
  }
  if (best.length <= LINE_LENGTH) return best;
  const first = cutAtFound(best, asked).findIndex((c) => c.found);
  const at = first <= 0 ? 0 : cutAtFound(best, asked).slice(0, first).reduce((n, c) => n + c.text.length, 0);
  let start = Math.max(0, Math.min(at - 60, best.length - LINE_LENGTH));
  if (start > 0) start = best.indexOf(' ', start) + 1;
  let end = Math.min(best.length, start + LINE_LENGTH);
  if (end < best.length) end = best.lastIndexOf(' ', end);
  return `${start > 0 ? '…' : ''}${best.slice(start, end).replace(/[,;:]$/, '')}${end < best.length ? '…' : ''}`;
}
