import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'; import { usedTool } from '../../lib/usage.js';
import Button from '../primitives/Button.jsx';
import { hashAt, hashNamesOf, foundIn, wordsOf } from './hashNames.js';
import { foundKey } from '../townPages/nameTold.js';
import { TOWN_PAGE_WORDS as W } from '../../copy/townPages.js';

/** A name drawn as a page draws an option: its words wrap and stand at the left. */
const AS_ROW = Object.freeze({ whiteSpace: 'normal', textAlign: 'left', justifyContent: 'flex-start', height: 'auto', lineHeight: 1.4 });
const LIST = 'ek-found';

const POINTED = Object.freeze({ pointerType: 'mouse' });
/**
 * One found name. The mouse over it, or an arrow at it, tells of it under the list (townPages/useTeller.js), as the names of the "Change" pages do; a tap,
 * which also takes it, leaves what it told until the next tap.
 * @param {{ found: Found & { at: number }, on: boolean, onPick: () => void, says: ReturnType<typeof import('../townPages/useTeller.js').useTeller>['says'] | null }} props
 */
function FoundName({ found, on, onPick, says }) {
  const key = foundKey(found);
  useEffect(() => { if (on) says?.enter(POINTED, key); return () => says?.leave(POINTED, key); }, [on, says, key]);
  return (
    <Button id={`${LIST}-${found.at}`} role="option" aria-selected={on} tabIndex={-1} variant="secondary" size="sm" style={AS_ROW} data-ek-name={found.name} data-town-choice={says ? key : undefined}
      onPointerEnter={(e) => says?.enter(e, key)} onPointerLeave={(e) => says?.leave(e, key)} onMouseDown={(e) => e.preventDefault()} onClick={() => { says?.press(key); onPick(); }}>{found.name}</Button>
  );
}

/**
 * editKit/useHashNames.jsx: A NAME FOUND WHILE ONE WRITES (the owner's words of 2026-12-22, about 13:56 and 14:20 UTC). In any field of words of a page
 * that edits a settlement, "#" and a letter open the names that match at the top of the page's right column; each further letter leaves
 * fewer; a press puts the name in place of what was written, and the list goes again. No name stands on the black blot before the mouse or an
 * arrow points at it (the owner, about 16:01); Enter takes the one an arrow points at, else the first. A "#" that is followed by no letter, or whose name is not picked, stays as it was typed; Escape puts the list away for
 * that one. The writing mark never leaves the field: the names are presses that do not take it.
 *
 * A LINE THAT CHOOSES ONE OF THE SETTLEMENT'S NAMES (townPages/NameField.jsx) finds it through the same list, with no "#": the whole line is
 * the search there (`choose`). Such a line tells whether it stands half typed (`half`); a page asks before it saves (`unfinished`), and where one
 * does, the writing mark goes to that line and nothing is saved. Where the line may hold words of one's own (`own`), what is found is only offered: the
 * list stands while something matches, and Enter takes one only once an arrow points at it.
 *
 * @typedef {import('./hashNames.js').Found} Found
 * @typedef {{ owner: string, query: string, at: number, place: string, length: number, before: string, names: ReadonlyArray<Found>|null, own?: boolean }} Open
 *   `at`: the name an arrow points at, -1 before one does
 * @param {any} record @param {ReturnType<typeof import('../townPages/useTeller.js').useTeller> | null} [teller] the page's one teller: what the mouse is on is told
 */
export function useHashNames(record, teller = null) {
  const [open, setOpen] = useState(/** @type {Open|null} */ (null));
  const shut = useRef(''); // the "#" whose list was put away
  const put = useRef(/** @type {(found: Found, words: string, length: number) => void} */ (() => {}));
  const caret = useRef(/** @type {null | { el: HTMLTextAreaElement, at: number }} */ (null));
  const wanted = !!open && !open.names;
  const own = useMemo(() => (wanted ? hashNamesOf(record) : []), [wanted, record]);
  const got = useMemo(() => (open ? foundIn(open.names || own, open.query) : null), [open, own]);
  // words that go on past a name nobody has are words again
  const stands = !!open && !!got && (got.rows.length > 0 || (open.names ? !open.own : !/\s/.test(open.query.trim())));

  // the writing mark of a plain line goes after the words that went in, once they are laid
  useLayoutEffect(() => {
    const to = caret.current;
    if (!to) return;
    caret.current = null;
    to.el.focus({ preventScroll: true });
    to.el.setSelectionRange(to.at, to.at);
  });

  const close = () => setOpen(null);
  const halves = useRef(/** @type {Set<string>} */ (new Set()));
  /** A line that chooses a name tells whether what stands in it is no choice yet. @param {string} owner @param {boolean} yes */
  const half = useCallback((/** @type {string} */ owner, /** @type {boolean} */ yes) => { if (yes) halves.current.add(owner); else halves.current.delete(owner); }, []);
  /** Whether a line stands half typed: the page goes to the first of them, which says so, and saves nothing. @returns {boolean} */
  const unfinished = useCallback(() => {
    const [line] = [...halves.current].flatMap((id) => document.getElementById(id) ?? []);
    if (!line) return false;
    line.scrollIntoView?.({ block: 'center' });
    line.focus({ preventScroll: true });
    return true;
  }, []);
  /** What stands before the writing mark of a field, told at each letter and each move of the mark. @param {string} owner @param {string|null} before null where
   *  words are marked @param {(found: Found, words: string, length: number) => void} by how a name goes into this field */
  const read = (owner, before, by) => {
    const now = before === null ? null : hashAt(before);
    if (!now || before === null) { shut.current = ''; if (open?.owner === owner && !open.names) close(); return; }
    const place = `${owner}|${before.length - now.length}`;
    if (shut.current === place) return;
    put.current = by; if (open?.place !== place) usedTool('hash_names', 'open');
    if (open?.place !== place || open.query !== now.query) setOpen({ owner, place, query: now.query, length: now.length, before: before.slice(0, -now.length), at: -1, names: null });
  };
  /** A line that is the search itself. @param {string} owner @param {string} query @param {ReadonlyArray<Found>} names @param {(found: Found) => void} by @param {boolean} [mine] */
  const choose = (owner, query, names, by, mine = false) => {
    put.current = by;
    if (query.trim()) setOpen({ owner, place: owner, query, length: query.length, before: '', at: -1, names, own: mine }); else close();
  };
  const pick = (/** @type {Found|undefined} */ found) => {
    if (!found || !open) return;
    close(); usedTool('hash_names', 'chosen');
    put.current(found, wordsOf(found, open.before), open.length);
  };
  /** @param {{ key: string, preventDefault: () => void, stopPropagation: () => void }} e @returns {boolean} whether the list took the key */
  const onKey = (e) => {
    if (!stands || !open || !got) return false;
    const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (e.key === 'Escape') { shut.current = open.place; close(); }
    else if (step && got.rows.length) setOpen({ ...open, at: (Math.max(open.at, step > 0 ? -1 : 0) + step + got.rows.length) % got.rows.length });
    else if (e.key === 'Enter' && got.rows.length && !(open.own && open.at < 0)) pick(got.rows[Math.max(open.at, 0)]);
    else return false;
    e.preventDefault();
    e.stopPropagation();
    return true;
  };
  /** What a field tells a screen reader of the list. @param {string} owner */
  const spoken = (owner) => ({ 'aria-autocomplete': /** @type {const} */ ('list'), ...(stands && open?.owner === owner
    ? { 'aria-controls': LIST, 'aria-activedescendant': got?.rows.length && open.at >= 0 ? `${LIST}-${open.at}` : undefined } : {}) });
  /** A line of words in a plain field. @param {string} owner @param {(words: string) => void} write lays the line's words anew */
  const line = (owner, write) => {
    const tell = (/** @type {any} */ e) => {
      const el = e.currentTarget;
      read(owner, el.selectionStart === el.selectionEnd ? el.value.slice(0, el.selectionStart) : null, (_found, words, length) => {
        const at = el.selectionStart;
        caret.current = { el, at: at - length + words.length };
        write(`${el.value.slice(0, at - length)}${words}${el.value.slice(at)}`);
      });
    };
    return { ...spoken(owner), onSelect: tell, onKeyUp: tell };
  };

  // a line whose names are all of one group is headed by that group's word, once
  const only = open?.names?.length && open.names.every((n) => n.group === open.names?.[0].group) ? open.names[0].group : '';
  const head = only || W.namesFound;
  const list = stands && got && open ? (
    <section className="ek-found" aria-label={head} data-ek-found={open.owner}>
      <h3 className="ek-page__sub">{head}</h3>
      {got.rows.length === 0 ? <p className="ek-page__note" role="status">{W.nothingFound}</p> : (
        <div id={LIST} role="listbox" aria-label={head} data-blot-set="">
          {got.groups.map((g) => (
            <div key={g.label || 'names'} role="group" aria-label={g.label || head} className="ek-found__group">
              {g.label && !only && <h4 className="ek-page__lead">{g.label}</h4>}
              {g.members.map((n) => <FoundName key={n.key ?? n.name} found={n} on={n.at === open.at} onPick={() => pick(n)} says={teller?.says ?? null} />)}
            </div>
          ))}
        </div>
      )}
      {got.more && <p className="ek-page__note">{W.moreNames}</p>}
    </section>
  ) : null;
  return { list, read, choose, close, onKey, line, spoken, half, unfinished };
}

/** The one line under a page's words: how a name is found. */
export function HashHint() {
  return <p className="ek-page__note ek-hint">{W.hashHint}</p>;
}
