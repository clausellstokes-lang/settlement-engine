import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { foldSearchText as plain } from '../../domain/dossier/dossierSearch.js';
import { TOWN_PAGE_WORDS as W } from '../../copy/townPages.js';

/**
 * townPages/NameField.jsx: ONE OF THE SETTLEMENT'S NAMES, CHOSEN IN ONE LINE (R106; the owner's words of 2026-12-22, about 14:20 UTC: "the shortcut
 * for names I meant to replace all the long list of institutions powers trade goods... objects in every edit mode"). The line shows who or
 * what is chosen. A letter typed in it finds the names that match in the list at the head of the page's right column (editKit/useHashNames.jsx),
 * and a press there, or Enter, chooses; whoever comes to the line writes over what stands.
 *
 * A NAME IS CHOSEN FROM THE LIST, NEVER LEFT HALF TYPED (R122; the owner's words of about 19:49 UTC the same day: "a name must be chosen for the list
 * before being able to save"). What was typed stays in the line, a line under it says so, and the page saves nothing until it is settled
 * (`hash.unfinished`). The whole name typed is a choice; Escape brings back the name that stood; an emptied line chooses nobody where a page
 * allows that (`onNone`).
 *
 * A LINE THAT MAY HOLD THE MAKER'S OWN WORDS (a role, a temperament, a flaw: `onWrite`) finds what is ready the same way and is never half typed: it
 * hands on every letter, and at Enter or when it is left what it holds. Enter takes a found one there only once an arrow points at it.
 * @param {{ id: string, value: string, names: ReadonlyArray<import('../editKit/hashNames.js').Found>, hash: ReturnType<typeof import('../editKit/useHashNames.jsx').useHashNames>,
 *   onChoose: (key: string) => void, onNone?: (() => void) | null, onWrite?: ((words: string, left: boolean) => void) | null, onLook?: (line: HTMLElement) => void,
 *   label?: string, labelledBy?: string, placeholder?: string, maxLength?: number, disabled?: boolean }} props  `onLook`: somebody came to the line
 */
export default function NameField({ id, value, names, hash, onChoose, onNone = null, onWrite = null, onLook, label, labelledBy, placeholder, maxLength, disabled = false }) {
  const [typed, setTyped] = useState(/** @type {string | null} */ (null));
  const [left, setLeft] = useState(false);
  const line = useRef(/** @type {HTMLInputElement | null} */ (null));
  const wrote = useRef(false); // the name was typed whole: the writing mark stays behind it
  // a choice made here stands marked while the line keeps the writing mark, so that the next letters write over it
  useLayoutEffect(() => {
    if (typed === null && !wrote.current && line.current && document.activeElement === line.current) line.current.select();
    wrote.current = false;
  }, [typed, value]);
  const { half } = hash;
  const own = !!onWrite;
  useEffect(() => { half(id, typed !== null && !own); return () => half(id, false); }, [half, id, typed, own]);

  const rest = () => { hash.close(); setTyped(null); setLeft(false); };
  const found = (/** @type {import('../editKit/hashNames.js').Found} */ name) => { rest(); if (name.key != null) onChoose(name.key); };
  /** The one name that is typed whole. @param {string} words */
  const whole = (words) => { const same = names.filter((n) => plain(n.name) === plain(words)); return words.trim() && same.length === 1 ? same[0] : null; };
  const write = (/** @type {string} */ words) => {
    const name = whole(words);
    if (name && !names.some((n) => n !== name && plain(n.name).startsWith(plain(words)))) { wrote.current = true; found(name); return; }
    setTyped(words);
    onWrite?.(words, false);
    hash.choose(id, words, names, found, own);
  };
  const leave = () => {
    hash.close();
    if (typed === null) return;
    const name = whole(typed);
    if (name) found(name);
    else if (onWrite) { rest(); onWrite(typed, true); }
    else if (!typed.trim() && onNone) { rest(); if (value) onNone(); } else setLeft(true);
  };
  const under = left && typed !== null;
  return (
    <>
      <input ref={line} id={id} type="text" className="tp-line-edit" autoComplete="off" spellCheck={false} value={typed ?? value} placeholder={placeholder} maxLength={maxLength}
        aria-label={label} aria-labelledby={labelledBy} disabled={disabled} aria-invalid={under || undefined} aria-describedby={under ? `${id}-half` : undefined} {...hash.spoken(id)}
        onFocus={(e) => { onLook?.(e.currentTarget); e.currentTarget.select(); if (typed) hash.choose(id, typed, names, found, own); }} onChange={(e) => write(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && typed !== null && !own) { e.preventDefault(); e.stopPropagation(); rest(); return; }
          if (hash.onKey(e)) return;
          if (e.key === 'Enter') { e.preventDefault(); leave(); }
        }}
        onBlur={leave} />
      {under && <p className="tp-half" id={`${id}-half`} role="status">{W.chooseName}</p>}
    </>
  );
}
