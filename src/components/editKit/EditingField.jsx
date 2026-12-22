import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { sanitizeGalleryHtml } from '../../lib/sanitizeGalleryHtml.js';
import { cleanWriting, dropWriting, pasteWriting } from '../../lib/descriptionWriting.js';
import { capVisible } from '../GalleryDescriptionEditor.jsx';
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
