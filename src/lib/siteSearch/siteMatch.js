/**
 * lib/siteSearch/siteMatch.js: HOW A TYPED WORD FINDS A PART OF THE SITE. Pure: no page, no store, no address.
 *
 * Both sides are read the same way: small letters, a marked letter as its plain one (lib/searchLetters.js), either apostrophe as
 * one (domain/display/nameMarks.js) and then left out, so "founders hall" finds the Founders’ Hall. A word is found by its
 * beginning, by its singular, and, from four letters on, inside a longer word of a name ("smith" in "Blacksmith").
 *
 * A SLIP OF THE FINGER is forgiven only for a word the site does not have: a word nothing begins with is read as the nearest words
 * that exist (one letter wrong, missing, added or out of turn; two from eight letters on). So a word typed right never brings its
 * neighbours with it.
 */
import { foldNameMarks } from '../../domain/display/nameMarks.js';
import { searchLetters } from '../searchLetters.js';

const TOKEN = /[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu;

/** One word as it is compared. @param {string} word @returns {string} */
const plain = (word) => foldNameMarks(searchLetters(word)).replace(/'/g, '');

/** The words of a text, as they are compared. @param {string} text @returns {string[]} */
export const wordsOf = (text) => (String(text ?? '').match(TOKEN) || []).map(plain);

/** A word without the ending of its plural. @param {string} w @returns {string} */
export function singular(w) {
  if (w.length < 4 || /(ss|us|is)$/.test(w)) return w;
  if (w.endsWith('ies')) return `${w.slice(0, -3)}y`;
  if (/(x|z|ch|sh|ss)es$/.test(w)) return w.slice(0, -2);
  return w.endsWith('s') ? w.slice(0, -1) : w;
}

/** The small words a question is made of; they decide nothing while another word stands beside them. */
const SMALL = new Set(('a an and any are as at be by can could do does for from get have how i if in is it its me my of on or our please so some '
  + 'that the their them there this to want was we what when where which who why will with would you your').split(' '));

/** What is asked: the words without the small ones, or all of them where there is nothing else. @param {string} query @returns {string[]} */
export function askedWords(query) {
  const all = wordsOf(query);
  const kept = all.filter((w) => !SMALL.has(w));
  return kept.length ? kept : all;
}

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
 * Every word the site has, for telling a slip from a word.
 * @param {Iterable<string>} words as `wordsOf` gives them
 */
export function vocabularyOf(words) {
  const all = [...new Set(words)].filter((w) => w.length > 1);
  const starts = new Set();
  for (const w of all) for (let n = 1; n <= w.length; n += 1) starts.add(w.slice(0, n));
  return { all, starts, whole: new Set([...all, ...all.map(singular)]) };
}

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
  if (vocabulary.starts.has(word) || vocabulary.starts.has(singular(word)) || word.length < 4) return [word];
  for (let most = 1; most <= (word.length >= 8 ? 2 : 1); most += 1) {
    // The first letter is seldom the wrong one: a word that keeps it stands before one that does not.
    const near = vocabulary.all.filter((w) => w.length > 2 && slips(word, w, most) <= most);
    if (near.length) return near.sort((a, b) => Number(b[0] === word[0]) - Number(a[0] === word[0])).slice(0, 4);
  }
  // Still being typed: the beginning of a longer word, with one slip in it.
  if (word.length < 5) return [word];
  const begun = vocabulary.all.filter((w) => w.length > word.length
    && [0, 1].some((more) => slips(word, w.slice(0, word.length + more), 1) <= 1));
  return begun.length ? begun.slice(0, 4) : [word];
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

/** What a word found in a name counts for, and what one found in the text does, by `answers`. */
const IN_NAME = [0, 14, 30, 38, 40];
const IN_TEXT = [0, 0, 7, 11, 12];

/**
 * How well a part answers the asked words, 0 where it does not. Every word must be found unless `spare` of them may be missing.
 * @param {{ nameWords: ReadonlyArray<string>, textWords: ReadonlyArray<string> }} part
 * @param {ReadonlyArray<Asked>} asked
 * @param {number} [spare]
 */
export function scoreOf(part, asked, spare = 0) {
  let sum = 0;
  let missing = 0;
  let named = 0;
  for (const word of asked) {
    const inName = IN_NAME[answersInName(word, part.nameWords)];
    const got = inName || IN_TEXT[answersInText(word, part.textWords)];
    if (inName) named += 1;
    if (!got) { missing += 1; if (missing > spare) return 0; }
    sum += got;
  }
  if (!sum) return 0;
  // A name that is the asked words and nothing more stands first; a short name before a long one.
  const whole = named === asked.length ? 20 + 40 * Math.min(1, asked.length / Math.max(1, part.nameWords.length)) : 0;
  return sum / asked.length + whole;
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
    if (!asked.some((a) => (inName ? answersInName(a, word) : answersInText(a, word)))) continue;
    if (m.index > from) out.push({ text: text.slice(from, m.index), found: false });
    out.push({ text: m[0], found: true });
    from = m.index + m[0].length;
  }
  if (from < text.length) out.push({ text: text.slice(from), found: false });
  return out;
}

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
  for (const line of lines) {
    for (const sentence of line.split(/(?<=[.!?]”?)\s+(?=[\p{Lu}“])/u)) {
      const words = wordsOf(sentence);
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
