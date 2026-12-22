import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { sanitizeGalleryHtml } from '../../lib/sanitizeGalleryHtml.js';
import { cleanWriting, dropWriting, pasteWriting } from '../../lib/descriptionWriting.js';
import { capVisible, exec } from '../GalleryDescriptionEditor.jsx';
import { CircleArrow } from './editMarks.jsx';
import { markNames } from './nameMarks.js';
import Button from '../primitives/Button.jsx';

/**
 * editKit/EditingField.jsx: ONE FIELD OF THE EDITING PAGE (EDIT KIT 2, unit K5; the drawing's THE FIELDS and THE CIRCLE ARROW).
 * Its words in the dossier's own face and size, on a hairline as wide as the words' column, in the field's own font, size and
 * ink classes (the fixed sets); a writing area the browser edits in place, uncontrolled so the caret never jumps (as the
 * Description's editor), every change cleaned by the Description's cleaner and capped at its visible length before it leaves.
 * Where the field holds the maker's words, the circle arrow stands at the end of its hairline: "Put back the original".
 *
 * @typedef {{ html: string, font: string, size: string, ink: string }} FieldState
 * @param {{ id: string, name: string, state: FieldState, seed: number, maker: boolean, onChange: (html: string) => void,
 *   onFocus: () => void, onPutBack: () => void, hash?: ReturnType<typeof import('./useHashNames.jsx').useHashNames> | null, onFound?: (words: string, length: number) => void,
 *   names?: object | null }} props
 *   `hash`: the names a "#" finds (useHashNames.jsx); `onFound`: a name picked there, and the letters before the mark it takes the place of;
 *   `names`: the settlement's names, for the line under those that will be links (nameMarks.js)
 */
export const MAX_VISIBLE = 4000;
const NO_BOX = Object.freeze({ display: undefined, alignItems: undefined, justifyContent: undefined, gap: undefined,
  minHeight: undefined, padding: undefined, border: undefined, '--sf-btn-bg': undefined,
  color: undefined, fontFamily: undefined, fontSize: undefined, fontWeight: undefined, cursor: undefined, opacity: undefined,
  transition: undefined, whiteSpace: undefined });

const escapeText = (/** @type {string} */ s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const EditingField = forwardRef(function EditingField({ id, name, state, seed, maker, onChange, onFocus, onPutBack, hash = null, onFound = () => {}, names = null }, ref) {
  const area = useRef(/** @type {HTMLDivElement|null} */ (null));
  const drawn = useRef(/** @type {Range[]} */ ([]));
  const mark = () => { drawn.current = markNames(area.current, names, drawn.current); };
  useEffect(() => () => { drawn.current = markNames(null, null, drawn.current); }, []);
  const range = useRef(/** @type {Range|null} */ (null));
  // THE LIMIT IS SAID ONCE IT IS REACHED (NEW WORDS 16, row 1209): words past it stay on the page and are not saved
  const [full, setFull] = useState(false);
  const measure = () => setFull((area.current?.textContent || '').length >= MAX_VISIBLE);
  useImperativeHandle(ref, () => ({
    /** A name in place of the "#" and the letters written after it, which end at the writing mark. @param {string} words @param {number} length @returns {string} */
    putOver: (words, length) => {
      const sel = window.getSelection();
      const node = sel?.anchorNode;
      if (sel && node?.nodeType === 3 && area.current?.contains(node)) {
        const over = document.createRange();
        over.setStart(node, Math.max(0, sel.anchorOffset - length)); over.setEnd(node, sel.anchorOffset);
        sel.removeAllRanges(); sel.addRange(over);
        range.current = over.cloneRange();
      }
      return putIn(words);
    },
    focus: (/** @type {FocusOptions | undefined} */ how) => area.current?.focus(how),
    /** Put the selection back in the field (the keyboard path of a tool), then act. */
    restore: () => {
      area.current?.focus();
      const sel = typeof window !== 'undefined' ? window.getSelection() : null;
      if (range.current && sel) { sel.removeAllRanges(); sel.addRange(range.current); }
    },
    remember: () => keep(),
    emit: () => emit(),
    /** Other words put in whole without the helper, at once, so that no later leaving of the field tells the old ones again. @param {string} html */
    set: (html) => { if (area.current) area.current.innerHTML = sanitizeGalleryHtml(html); mark(); },
    /** Other words put in whole, by the writing helper, so that the field's own undo takes them back. @param {string} html @returns {string} */
    lay: (html) => { area.current?.focus(); exec('selectAll'); if (html) exec('insertHTML', html); else exec('delete'); keep(); return emit(); },
  }));
  // seeded once and again whenever the page puts other words in (the circle arrow): never on the maker's own typing
  useEffect(() => {
    if (area.current) area.current.innerHTML = sanitizeGalleryHtml(state.html || '');
    measure();
    mark();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed]);
  const keep = () => {
    const sel = typeof window !== 'undefined' ? window.getSelection() : null;
    if (sel && sel.rangeCount && area.current && area.current.contains(sel.anchorNode)) range.current = sel.getRangeAt(0).cloneRange();
  };
  /** What stands before the writing mark in its own run of letters; null where words are marked. */
  const tell = () => {
    const sel = typeof window !== 'undefined' ? window.getSelection() : null;
    const node = sel?.anchorNode;
    const before = sel?.rangeCount && sel.isCollapsed && node?.nodeType === 3 && area.current?.contains(node) ? (node.nodeValue || '').slice(0, sel.anchorOffset) : null;
    hash?.read(id, before, (_found, words, length) => onFound(words, length));
  };
  /** Words put in over the words that are marked, apart from a letter that touches them, so that a name stands as a word of its own. @param {string} name */
  const putIn = (name) => {
    const el = area.current;
    const sel = typeof window !== 'undefined' ? window.getSelection() : null;
    const at = sel?.rangeCount ? sel.getRangeAt(0) : null;
    const beside = (/** @type {boolean} */ left) => {
      if (!at || !el) return '';
      const run = document.createRange();
      run.selectNodeContents(el);
      if (left) run.setEnd(at.startContainer, at.startOffset); else run.setStart(at.endContainer, at.endOffset);
      return run.toString();
    };
    const words = `${/[\p{L}\p{N},.;:!?]$/u.test(beside(true)) ? ' ' : ''}${name}${/^[\p{L}\p{N}]/u.test(beside(false)) ? ' ' : ''}`;
    const stood = el?.innerHTML;
    exec('insertHTML', escapeText(words));
    if (at && el && el.innerHTML === stood) { // a browser without the writing helper: put in by hand
      const text = document.createTextNode(words);
      at.deleteContents(); at.insertNode(text); at.setStartAfter(text); at.collapse(true);
      sel?.removeAllRanges(); sel?.addRange(at);
    }
    keep();
    return emit();
  };
  const emit = () => {
    const clean = capVisible(cleanWriting(area.current?.innerHTML || ''), MAX_VISIBLE);
    onChange(clean);
    measure();
    mark();
    return clean;
  };
  const cls = ['ek-field__words', `ek-font-${state.font}`, `ek-size-${state.size}`, `ek-ink-${state.ink}`].join(' ');
  return (
    <div className="ek-field">
      <div ref={area} id={id} className={cls} contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true"
        aria-label={name} tabIndex={0} {...hash?.spoken(id)} onKeyDown={(e) => { hash?.onKey(e); }} onInput={() => { emit(); tell(); }} onBlur={() => { hash?.close(); emit(); }} onFocus={onFocus}
        onKeyUp={() => { keep(); tell(); }} onMouseUp={() => { keep(); tell(); }} onPaste={pasteWriting} onDrop={dropWriting} />
      {full && <p className="ek-field__limit" role="status">The limit is {MAX_VISIBLE.toLocaleString('en-GB')} characters. Anything past it is cut.</p>}
      {maker && (
        <Button variant="ghost" style={NO_BOX} className="ek-mark ek-field__back" aria-label="Put back the original"
          title="Put back the original" onClick={onPutBack}>
          <CircleArrow />
        </Button>
      )}
    </div>
  );
});

export default EditingField;
