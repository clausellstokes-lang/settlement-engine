import { useLayoutEffect, useRef } from 'react';
import { foldSearchText as plain } from '../../domain/dossier/dossierSearch.js';
import { traitLine } from '../../data/people/traitWords.js';

/** @typedef {import('../editKit/hashNames.js').Found} Found */

/**
 * townPages/TraitField.jsx: A LINE OF SEVERAL WORDS (TRAIT CHOICES; the owner's words of 2026-12-25: "temperament and flaw and other characteristics can
 * have multiple more than one"). A temperament's and a flaw's line holds the words chosen and the maker's own, a comma and a space between, and is written
 * in like any other line. What is typed between two commas finds the words that may be chosen beside the others, in the list at the head of the page's
 * right column (editKit/useHashNames.jsx); a press there, or Enter on one an arrow points at, puts it in that very place.
 *
 * Whoever comes to the line stands behind its words, and none is marked. A LETTER TYPED RIGHT BEHIND A FINISHED WORD BEGINS A NEW ONE: the line puts the
 * comma. A word is finished once it was chosen, once Enter was pressed or the line was left; while it is being typed it is not, so any word can be written
 * out, and a space or a comma goes in as it is.
 * @param {{ id: string, line: string, found: (rest: string) => ReadonlyArray<Found>, hash: ReturnType<typeof import('../editKit/useHashNames.jsx').useHashNames>,
 *   onWrite: (words: string) => void, onLeave: (words?: string) => void, onLook?: (line: HTMLElement) => void, labelledBy?: string, maxLength?: number, disabled?: boolean }} props
 *   `found`: the words that may be chosen beside those handed; `onWrite`: every letter; `onLeave`: the line was left, or Enter pressed, or a found word (`words`) went in
 */
export default function TraitField({ id, line, found, hash, onWrite, onLeave, onLook, labelledBy, maxLength, disabled = false }) {
  const field = useRef(/** @type {HTMLTextAreaElement | null} */ (null));
  const mine = useRef(line); // the line as it was last written here: another one came from a suggestion
  const finished = useRef(true);
  const came = useRef(false);
  const mark = useRef(/** @type {number | null} */ (null)); // where the writing mark goes once the words are laid
  useLayoutEffect(() => {
    if (line !== mine.current) { mine.current = line; finished.current = true; mark.current ??= line.length; }
    const [el, at] = [field.current, mark.current];
    mark.current = null;
    if (el && at !== null && document.activeElement === el) el.setSelectionRange(at, at);
  }, [line]);

  const write = (/** @type {HTMLTextAreaElement} */ el) => {
    let words = el.value.replace(/[\r\n]+/g, ' ');
    let at = Math.min(el.selectionStart ?? words.length, words.length);
    const from = at - (words.length - line.length);
    const [before, put, after] = [words.slice(0, Math.max(from, 0)), words.slice(Math.max(from, 0), at), words.slice(at)];
    if (finished.current && put && before + after === line && /^[\p{L}\p{N}]/u.test(put) && /[^\s,]$/.test(before) && /^\s*(?:,|$)/.test(after)) {
      words = `${before}, ${put}${after}`;
      at += 2;
      mark.current = at;
    }
    finished.current = false;
    mine.current = words;
    onWrite(words);
    // the word the writing mark is in, and the others beside which it is chosen
    const start = words.lastIndexOf(',', at - 1) + 1;
    const end = words.indexOf(',', at) < 0 ? words.length : words.indexOf(',', at);
    const query = words.slice(start, end).trim();
    const [head, tail] = [traitLine(words.slice(0, start)), traitLine(words.slice(end))];
    const names = query ? found([head, tail].filter(Boolean).join(', ')) : [];
    const typed = plain(query);
    if (names.some((n) => plain(n.name) === typed) && names.filter((n) => plain(n.name).startsWith(typed)).length === 1) { hash.close(); return; }
    hash.choose(id, query, names, (name) => {
      const upTo = [head, name.name].filter(Boolean).join(', ');
      const whole = [upTo, tail].filter(Boolean).join(', ');
      mine.current = whole;
      finished.current = true;
      mark.current = upTo.length;
      onLeave(whole);
    }, true);
  };
  const leave = () => { hash.close(); finished.current = true; onLeave(); };
  /** The writing mark behind the words, for whoever comes to the line. @param {HTMLTextAreaElement} el */
  const behind = (el) => el.setSelectionRange(el.value.length, el.value.length);
  return (
    <textarea ref={field} id={id} className="tp-line-edit" rows={1} autoComplete="off" spellCheck={false} value={line} maxLength={maxLength} aria-labelledby={labelledBy} disabled={disabled} {...hash.spoken(id)}
      onFocus={(e) => { finished.current = true; came.current = true; onLook?.(e.currentTarget); behind(e.currentTarget); }}
      onClick={(e) => { const el = e.currentTarget; if (came.current && el.selectionStart === el.selectionEnd) behind(el); came.current = false; }}
      onChange={(e) => write(e.currentTarget)}
      onKeyDown={(e) => { came.current = false; if (hash.onKey(e)) return; if (e.key === 'Enter') { e.preventDefault(); leave(); } }}
      onBlur={leave} />
  );
}
