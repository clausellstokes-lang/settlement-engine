/**
 * lib/wholeWord.js — THE WHOLE-WORD SUBSTITUTION, A LEAF (point 124, the chair's ruling K2-6). Moved verbatim out of
 * `lib/narrativeMutations.js`, which imports it from here and re-exports it. The town's rename (`domain/townRename.js`) rides
 * the eager store, and its static import of `narrativeMutations.js` pulled that FIX-B2 lazy chunk into first paint
 * (`tests/build/vendorPdfLazy.test.js`'s absence arm; `engineChunkLazy`'s preload arm). This file imports nothing, so wherever
 * it rides it carries no edge.
 *
 * Pure: no imports, no randomness, no clock.
 */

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
 * `newName` is inserted verbatim (function-form replacement), so `$`-sequences
 * in a user-supplied name aren't interpreted as replacement patterns.
 */
export function substituteWholeWord(text, oldName, newName) {
  if (!oldName || oldName === newName) return text;
  const re = new RegExp(
    `(?<!${WORD_CHAR})${escapeRegex(oldName)}(?!${WORD_CHAR})`,
    'gu',
  );
  return text.replace(re, () => newName);
}
