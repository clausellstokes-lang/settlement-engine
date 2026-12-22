/**
 * lib/wholeWord.js — THE WHOLE-WORD SUBSTITUTION, A LEAF (point 124, the chair's ruling K2-6). Moved verbatim out of
 * `lib/narrativeMutations.js`, which imports it from here and re-exports it. The town's rename (`domain/townRename.js`) rides
 * the eager store, and its static import of `narrativeMutations.js` pulled that FIX-B2 lazy chunk into first paint
 * (`tests/build/vendorPdfLazy.test.js`'s absence arm; `engineChunkLazy`'s preload arm). This file imports the table of plain letters
 * alone (a leaf that imports nothing), so wherever it rides it carries no other edge.
 *
 * Pure: no randomness, no clock.
 */

import { oneLetter, plainLetters } from '../domain/display/plainLetters.js';

/**
 * `text` with each match of `re` (global, read over the text's plain letters) replaced; what is not matched stays letter for letter.
 * The table is one sign for one, so a place in the plain letters is the same place in the text.
 * @param {string} text @param {RegExp} re @param {(...m: any[]) => string} write as `String.replace` calls it @returns {string}
 */
export function replaceByPlainLetters(text, re, write) {
  const shown = oneLetter(text);
  const plain = plainLetters(shown);
  if (plain === text) return text.replace(re, write);
  let out = '';
  let at = 0;
  for (const m of plain.matchAll(re)) {
    out += shown.slice(at, m.index) + write(...m, m.index, plain, ...(m.groups ? [m.groups] : []));
    at = m.index + m[0].length;
  }
  return at ? out + shown.slice(at) : text;
}

/** Names whose plain letters are an English word ("Half the town" is not Hálf): these are found as they are printed alone. */
const ENGLISH_WORDS_TOO = new Set(['Bard', 'Grim', 'Half', 'Mar', 'Pall']);

/** Escape regex metacharacters so a user-supplied name can be safely embedded. */
function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * A single "word character" for boundary purposes: any Unicode letter, number,
 * combining mark, or underscore. We can't use `\b` here — it's ASCII-only, so a
 * name that starts or ends with a non-ASCII letter (Éowyn, José, Zoë) sits
 * between two characters `\b` both consider "non-word", and never matches at
 * all. Instead we assert the name isn't flanked by a word character via
 * Unicode-aware lookarounds under the `u` flag.
 */
const WORD_CHAR = '[\\p{L}\\p{N}\\p{M}_]';

/**
 * Return a copy of `text` with whole-word matches of `oldName` replaced by
 * `newName`. "Whole word" means the match isn't glued to an adjacent word
 * character on either side, so:
 *   - "Ruskovia" is NOT rewritten when renaming "Rusk" (trailing 'o'),
 *   - "Aldric's" IS rewritten (apostrophe is not a word character),
 *   - "Éowyn" / "José" / "Zoë" rename correctly (Unicode-aware, unlike `\b`).
 * A NAME IS FOUND BY ITS PLAIN LETTERS (R92): "Bjorn" written for Björn is his name, and Björn in the text is found by "Bjorn".
 * `newName` is inserted verbatim (function-form replacement), so `$`-sequences
 * in a user-supplied name aren't interpreted as replacement patterns.
 */
export function substituteWholeWord(text, oldName, newName) {
  if (!oldName || oldName === newName) return text;
  const wholeWord = (/** @type {string} */ name) => new RegExp(
    `(?<!${WORD_CHAR})${escapeRegex(name)}(?!${WORD_CHAR})`,
    'gu',
  );
  const plain = plainLetters(oneLetter(String(oldName)));
  if (plain !== oldName && ENGLISH_WORDS_TOO.has(plain)) return text.replace(wholeWord(oldName), () => newName);
  return replaceByPlainLetters(text, wholeWord(plain), () => newName);
}
