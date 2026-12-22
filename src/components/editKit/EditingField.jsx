import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { sanitizeGalleryHtml } from '../../lib/sanitizeGalleryHtml.js';
import { cleanWriting, dropWriting, pasteWriting } from '../../lib/descriptionWriting.js';
import { capVisible, exec } from '../GalleryDescriptionEditor.jsx';
import { CircleArrow } from './editMarks.jsx';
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
 *   onFocus: () => void, onPutBack: () => void }} props
 */
export const MAX_VISIBLE = 4000;
const NO_BOX = Object.freeze({ display: undefined, alignItems: undefined, justifyContent: undefined, gap: undefined,
  minHeight: undefined, padding: undefined, border: undefined, '--sf-btn-bg': undefined,
  color: undefined, fontFamily: undefined, fontSize: undefined, fontWeight: undefined, cursor: undefined, opacity: undefined,
  transition: undefined, whiteSpace: undefined });

const escapeText = (/** @type {string} */ s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const EditingField = forwardRef(function EditingField({ id, name, state, seed, maker, onChange, onFocus, onPutBack }, ref) {
  const area = useRef(/** @type {HTMLDivElement|null} */ (null));
  const range = useRef(/** @type {Range|null} */ (null));
  // THE LIMIT IS SAID ONCE IT IS REACHED (NEW WORDS 16, row 1209): words past it stay on the page and are not saved
  const [full, setFull] = useState(false);
  const measure = () => setFull((area.current?.textContent || '').length >= MAX_VISIBLE);
  useImperativeHandle(ref, () => ({
    focus: () => area.current?.focus(),
    /** Put the selection back in the field (the keyboard path of a tool), then act. */
    restore: () => {
      area.current?.focus();
      const sel = typeof window !== 'undefined' ? window.getSelection() : null;
      if (range.current && sel) { sel.removeAllRanges(); sel.addRange(range.current); }
    },
    remember: () => keep(),
    emit: () => emit(),
    /** A name put in at the writing mark, or in place of the words that are marked (QUILLS 1): apart from a letter that touches it, so that it
     *  stands as a word of its own. Where no mark was set in the field yet, at the end of its words. @param {string} name @returns {string} */
    put: (name) => {
      const el = area.current;
      const sel = typeof window !== 'undefined' ? window.getSelection() : null;
      const live = !!range.current && !!el && !!sel?.rangeCount && el.contains(sel.anchorNode) ? sel?.getRangeAt(0).cloneRange() : null;
      el?.focus();
      if (el && sel) {
        const to = live || (range.current && el.contains(range.current.startContainer) ? range.current : document.createRange());
        if (!live && to !== range.current) { to.selectNodeContents(el); to.collapse(false); }
        sel.removeAllRanges(); sel.addRange(to);
      }
      const at = sel?.rangeCount ? sel.getRangeAt(0) : null;
      const beside = (/** @type {boolean} */ left) => {
        if (!at || !el) return '';
        const run = document.createRange();
        run.selectNodeContents(el);
        if (left) run.setEnd(at.startContainer, at.startOffset); else run.setStart(at.endContainer, at.endOffset);
        return run.toString();
      };
      const before = beside(true);
      const after = beside(false);
      const words = `${/[\p{L}\p{N},.;:!?]$/u.test(before) ? ' ' : ''}${name}${/^[\p{L}\p{N}]/u.test(after) ? ' ' : ''}`;
      const stood = el?.innerHTML;
      exec('insertHTML', escapeText(words));
      if (at && el && el.innerHTML === stood) { // a browser without the writing helper: put in by hand
        const text = document.createTextNode(words);
        at.deleteContents(); at.insertNode(text); at.setStartAfter(text); at.collapse(true);
        sel?.removeAllRanges(); sel?.addRange(at);
      }
      keep();
      return emit();
    },
    /** The first time a name stands in the field, marked, so that a press on another name takes its place. @param {string} name @returns {boolean} */
    choose: (name) => {
      const el = area.current;
      const walk = el ? document.createTreeWalker(el, 4) : null;
      for (let node = walk?.nextNode(); node; node = walk?.nextNode()) {
        const from = (node.nodeValue || '').indexOf(name);
        if (from < 0) continue;
        el?.focus();
        const at = document.createRange();
        at.setStart(node, from); at.setEnd(node, from + name.length);
        const sel = window.getSelection();
        sel?.removeAllRanges(); sel?.addRange(at);
        range.current = at.cloneRange();
        return true;
      }
      return false;
    },
    /** The field's own undo or redo (UNDO 1), by the writing helper. @param {'undo'|'redo'} way @returns {string} the words as they then stand */
    step: (way) => { area.current?.focus(); exec(way); return emit(); },
    /** Other words put in whole without the helper, at once, so that no later leaving of the field tells the old ones again. @param {string} html */
    set: (html) => { if (area.current) area.current.innerHTML = sanitizeGalleryHtml(html); },
    /** Other words put in whole, by the writing helper, so that the field's own undo takes them back. @param {string} html @returns {string} */
    lay: (html) => { area.current?.focus(); exec('selectAll'); if (html) exec('insertHTML', html); else exec('delete'); keep(); return emit(); },
  }));
  // seeded once and again whenever the page puts other words in (the circle arrow): never on the maker's own typing
  useEffect(() => {
    if (area.current) area.current.innerHTML = sanitizeGalleryHtml(state.html || '');
    measure();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed]);
  const keep = () => {
    const sel = typeof window !== 'undefined' ? window.getSelection() : null;
    if (sel && sel.rangeCount && area.current && area.current.contains(sel.anchorNode)) range.current = sel.getRangeAt(0).cloneRange();
  };
  const emit = () => {
    const clean = capVisible(cleanWriting(area.current?.innerHTML || ''), MAX_VISIBLE);
    onChange(clean);
    measure();
    return clean;
  };
  const cls = ['ek-field__words', `ek-font-${state.font}`, `ek-size-${state.size}`, `ek-ink-${state.ink}`].join(' ');
  return (
    <div className="ek-field">
      <div ref={area} id={id} className={cls} contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true"
        aria-label={name} tabIndex={0} onInput={emit} onBlur={emit} onFocus={onFocus} onKeyUp={keep} onMouseUp={keep} onPaste={pasteWriting} onDrop={dropWriting} />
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
