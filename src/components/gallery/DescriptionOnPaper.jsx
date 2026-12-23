/**
 * DescriptionOnPaper.jsx: THE DESCRIPTION ON THE PAPER (EDIT PAGE 3, UNIT D; the owner's word of about 23:28 UTC on 2026-12-18,
 * "no text box just paper", and the chair's ruling of 23:43 UTC: EDIT MODE 1's start file, point (6), "a real writing area; its
 * toolbar shows its icons, each keeping its word as its name and tooltip, a pressed one on a short black blot, all eight on one
 * row at 390 px").
 *
 * THE LOOK: no box. The writing area stands on the paper with one rule beneath, the form's own, in the form's ink and size for
 * typed words; above it the eight tools on one row, the kit's marks for the same eight acts on the editing page
 * (`editKit/toolMarks.jsx`), the four letters in their own styles, each keeping today's word as its name and its tooltip; a
 * tool whose state the browser can tell (Bold, Italic, Underline, Heading, the two lists) is the shared Button's chosen black
 * blot while pressed at the caret; one rule under the tools, ending where the writing area's ends; the count at the right in
 * the Summary's count's form; the link's small field an underline.
 *
 * WHAT IT DOES IS TODAY'S, letter for letter: `GalleryDescriptionEditor.jsx` (unchanged, still drawn by the Realm map's share
 * editor) gives the commands (`exec`), the cleaner (`sanitizeGalleryHtml`), the cap of 4,000 seen letters (`capVisible`,
 * `visibleText`), the path by keyboard (a press's click with no pointer puts the selection back first) and the value handed on.
 */
import { useEffect, useRef, useState } from 'react';
import { sanitizeGalleryHtml } from '../../lib/sanitizeGalleryHtml.js';
import { cleanWriting, dropWriting, pasteWriting, quoteChosen, webAddress } from '../../lib/descriptionWriting.js';
import { exec, visibleText, capVisible } from '../GalleryDescriptionEditor.jsx';
import { BulletsMark, NumbersMark, LinkMark, ClearMark, ApplyMark, CancelMark } from '../editKit/toolMarks.jsx';
import Button from '../primitives/Button.jsx';

/** A tool's press: close set, a tap's height, no box of its own (the shared Button draws the blot when pressed). */
const TOOL = Object.freeze({ padding: '0 0.4rem', minHeight: 40, gap: 0 });
const TALL_TOOL = Object.freeze({ ...TOOL, minHeight: 44 });
/** A mark's press with no state (Link, Clear, and the link field's two): the body's ink, as an unpressed tool. */
const PLAIN = Object.freeze({ ...TOOL, color: 'var(--oc-ink-body)' });

/** The browser's word on a state at the caret; none where it has none to give. @param {string} cmd */
function stateOf(cmd) {
  try {
    if (cmd === 'quote') return quoteChosen();
    if (cmd === 'formatBlock') return String(document.queryCommandValue?.('formatBlock') || '').toLowerCase() === 'h3';
    return document.queryCommandState?.(cmd) === true;
  } catch { return false; }
}
const STATEFUL = ['bold', 'italic', 'underline', 'formatBlock', 'insertUnorderedList', 'insertOrderedList', 'quote'];

/** The Description's own cleaner; a private message brings its own (`writing`: no link, a quote; MESSAGES 2). */
const DESCRIPTION = Object.freeze({ name: 'Description', clean: sanitizeGalleryHtml, written: cleanWriting, quotes: false });

/** @param {{ value?: string, onChange?: (html: string) => void, maxLength?: number,
 *   writing?: { name: string, clean: (html: string) => string, written: (html: string) => string, quotes: boolean, tall?: boolean } }} props */
export default function DescriptionOnPaper({ value = '', onChange, maxLength = 4000, writing = DESCRIPTION }) {
  const ref = useRef(/** @type {HTMLDivElement|null} */ (null));
  const savedRange = useRef(/** @type {Range|null} */ (null));
  const [linkUrl, setLinkUrl] = useState('');
  const [linkOpen, setLinkOpen] = useState(false);
  const [used, setUsed] = useState(() => visibleText(writing.clean(value || '')).length);
  const [pressed, setPressed] = useState(/** @type {Record<string, boolean>} */ ({}));

  // Seed the writing area once; thereafter it is uncontrolled (cleaned on the way out), as today's editor.
  useEffect(() => {
    if (ref.current) ref.current.innerHTML = writing.clean(value || '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const readPressed = () => {
    const inside = typeof document !== 'undefined' && ref.current && ref.current.contains(document.activeElement);
    const next = Object.fromEntries(STATEFUL.map((c) => [c, !!inside && stateOf(c)]));
    setPressed((p) => (STATEFUL.every((c) => !!p[c] === next[c]) ? p : next));
  };
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const on = () => { if (ref.current && ref.current.contains(document.activeElement)) readPressed(); };
    document.addEventListener('selectionchange', on);
    return () => document.removeEventListener('selectionchange', on);
  }, []);

  const emit = () => {
    const raw = ref.current?.innerHTML || '';
    let clean = writing.written(raw);
    const capped = capVisible(clean, maxLength, writing.clean);
    if (capped !== clean && ref.current) {
      ref.current.innerHTML = capped;
      const sel = typeof window !== 'undefined' ? window.getSelection() : null;
      if (sel && typeof document !== 'undefined') {
        const range = document.createRange();
        range.selectNodeContents(ref.current);
        range.collapse(false);
        sel.removeAllRanges();
        sel.addRange(range);
      }
    }
    clean = capped;
    setUsed(visibleText(clean).length);
    onChange?.(clean);
  };

  const saveSelection = () => {
    const sel = typeof window !== 'undefined' ? window.getSelection() : null;
    if (sel && sel.rangeCount && ref.current && ref.current.contains(sel.anchorNode)) savedRange.current = sel.getRangeAt(0).cloneRange();
  };
  const restoreSelection = () => {
    ref.current?.focus();
    const sel = typeof window !== 'undefined' ? window.getSelection() : null;
    if (savedRange.current && sel) { sel.removeAllRanges(); sel.addRange(savedRange.current); }
  };
  const runCommand = (command, val) => { exec(command, val); emit(); readPressed(); };
  const cmdMouseDown = (e, command, val) => { e.preventDefault(); runCommand(command, val); };
  const cmdClick = (e, command, val) => { if (e.detail !== 0) return; restoreSelection(); runCommand(command, val); };

  const openLinkPopover = () => { saveSelection(); setLinkUrl(''); setLinkOpen(true); };
  const applyLink = () => {
    const url = webAddress(linkUrl);
    setLinkOpen(false);
    if (!url) return;
    const sel = typeof window !== 'undefined' ? window.getSelection() : null;
    if (savedRange.current && sel) { sel.removeAllRanges(); sel.addRange(savedRange.current); }
    ref.current?.focus();
    exec('createLink', url);
    emit();
  };

  /** One stateful tool: the shared Button's choice, black while pressed at the caret. */
  // a mark takes the site's black blot under the pointer as the letters beside it do (the shared Button gives it to words alone), no square
  const tool = (mark, name, command, val, state = command) => (
    <Button key={name} variant="secondary" aria-pressed={!!pressed[state]} data-sf-words={pressed[state] ? undefined : ''} aria-label={name} title={name} style={writing.tall ? TALL_TOOL : TOOL}
      onMouseDown={(e) => cmdMouseDown(e, command, val)} onClick={(e) => cmdClick(e, command, val)}>
      <span aria-hidden="true">{mark}</span>
    </Button>
  );

  return (
    <div className="ms-desc">
      <div role="toolbar" aria-label="Formatting" className="ms-desc__tools">
        {tool(<b>B</b>, 'Bold', 'bold')}
        {tool(<i>I</i>, 'Italic', 'italic')}
        {tool(<u>U</u>, 'Underline', 'underline')}
        {tool('H', 'Heading', 'formatBlock', 'h3')}
        {tool(<BulletsMark />, 'Bulleted list', 'insertUnorderedList')}
        {tool(<NumbersMark />, 'Numbered list', 'insertOrderedList')}
        {writing.quotes && tool('\u201c', 'Quote', 'formatBlock', 'blockquote', 'quote')}
        {!writing.quotes && <Button variant="ghost" data-sf-words="" aria-label="Add link" title="Add link" style={PLAIN}
          onMouseDown={(e) => { e.preventDefault(); openLinkPopover(); }} onClick={(e) => { if (e.detail === 0) openLinkPopover(); }}>
          <span aria-hidden="true"><LinkMark /></span>
        </Button>}
        <Button variant="ghost" data-sf-words="" aria-label="Clear formatting" title="Clear formatting" style={writing.tall ? { ...PLAIN, minHeight: 44 } : PLAIN}
          onMouseDown={(e) => cmdMouseDown(e, 'removeFormat')} onClick={(e) => cmdClick(e, 'removeFormat')}>
          <span aria-hidden="true"><ClearMark /></span>
        </Button>
      </div>
      {linkOpen && (
        <span className="ms-desc__link">
          <input className="ms-desc__url" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyLink(); } if (e.key === 'Escape') setLinkOpen(false); }}
            placeholder="https://…" aria-label="Link address"
            // eslint-disable-next-line jsx-a11y/no-autofocus -- the link field opens to be typed in, as today's editor's does
            autoFocus />
          <Button variant="ghost" data-sf-words="" aria-label="Apply link" title="Apply link" style={PLAIN}
            onMouseDown={(e) => { e.preventDefault(); applyLink(); }} onClick={(e) => { if (e.detail === 0) applyLink(); }}>
            <span aria-hidden="true"><ApplyMark /></span>
          </Button>
          <Button variant="ghost" data-sf-words="" aria-label="Cancel" title="Cancel" style={PLAIN}
            onMouseDown={(e) => { e.preventDefault(); setLinkOpen(false); }} onClick={(e) => { if (e.detail === 0) setLinkOpen(false); }}>
            <span aria-hidden="true"><CancelMark /></span>
          </Button>
        </span>
      )}
      <div ref={ref} className="ms-desc__area" contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true"
        aria-label={writing.name} tabIndex={0} onInput={() => { emit(); readPressed(); }} onBlur={() => { emit(); readPressed(); }}
        onKeyUp={() => { saveSelection(); readPressed(); }} onMouseUp={() => { saveSelection(); readPressed(); }} onFocus={readPressed}
        onPaste={(e) => pasteWriting(e, writing.written)} onDrop={dropWriting} />
      <span className="ms-count" aria-live="polite">
        {used >= maxLength && <>The limit is {maxLength.toLocaleString('en-US')} characters. Anything past it is cut. </>}
        {used.toLocaleString('en-US')} / {maxLength.toLocaleString('en-US')}
      </span>
    </div>
  );
}
