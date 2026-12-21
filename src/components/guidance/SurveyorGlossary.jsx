/**
 * components/guidance/SurveyorGlossary — THE "WHAT AM I READING?" AFFORDANCE (W-GUIDE-2 §6).
 *
 * A uniform, in-place glossary touch target for instrument displays: a term is
 * wrapped as an accessible trigger (built on the Button primitive — native
 * button semantics, focus ring, and zero raw-button budget), and pressing it
 * unfolds a note right after the word that names the term, gives its
 * code-truthful definition, and deep-links into the Compendium (?tab= + #anchor).
 * Since POP-UPS 1, unit (3) the note unfolds in place (no dialog); pressed again or
 * Escape, it folds.
 *
 * HONESTY GATE (§9): the term becomes interactive ONLY when it resolves to a real
 * glossary entry (glossary.js, derived from code). Otherwise it renders as plain
 * text — a word with no backing definition is never dressed up as clickable, and
 * the card never invents a fact.
 *
 * FIRST-PAINT: this imports the glossary derivation (glossary.js), so it must be
 * mounted ONLY on lazy instrument surfaces (settlement cards, dossier panels,
 * the realm inspector — all lazy). The glossary lazy-leaf guard in vendorPdfLazy
 * fails if it ever reaches the entry closure.
 */

import { useEffect, useId, useRef, useState } from 'react';
import Button from '../primitives/Button.jsx';
import { BODY, FS, GOLD, INK, SP, sans, swatch } from '../theme.js';
import { glossaryEntryFor } from '../../domain/display/glossary.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';
import { sectionSlugForTab } from '../../lib/compendiumSections.js';

/**
 * THE NOTE, UNFOLDED IN PLACE (POP-UPS 1, unit (3); the owner's order of 13:01 UTC on 2026-12-20, "the only pop up in the whole
 * site is now just the sign in"): right after the word that was pressed, in the page's own flow, no layer, no box; its words as
 * the card printed them. Pressed again, or Escape, it folds, the writing mark on the word. A press inside it reaches nothing it
 * stands in (a Library card opens on a press). Pinned in tests/ui/notesInPlace.test.jsx.
 */
function GlossaryNote({ id, entry }) {
  const mobile = useIsMobile();
  // The section's own page since the owner's word of 2026-11-10 (/compendium/<slug>);
  // a tab with no section page keeps the old address, which the compendium redirects.
  const sectionSlug = sectionSlugForTab(entry.tab);
  const href = sectionSlug
    ? `/compendium/${sectionSlug}#${encodeURIComponent(entry.anchor)}`
    : `/compendium?tab=${encodeURIComponent(entry.tab)}#${encodeURIComponent(entry.anchor)}`;
  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- the press is only held from the card it stands in
    <span id={id} className="lk-note" aria-label={`${entry.term} (glossary)`} onClick={(event) => event.stopPropagation()}
      style={{ display: 'block', margin: `${SP.xs}px 0`, textAlign: 'left', whiteSpace: 'normal' }}>
      <span style={{ display: 'block', fontSize: chromeFontSize(FS.micro, mobile), fontWeight: 800, color: swatch['#7A4F0F'], textTransform: 'uppercase', letterSpacing: '0.08em' }}>
        What am I reading?
      </span>
      <span style={{ display: 'block', margin: `${SP.xs}px 0 0`, color: INK, fontFamily: sans, fontSize: FS.lg, lineHeight: 1.25, fontWeight: 900 }}>
        {entry.term}
      </span>
      {/* THE FLOORS (FIXES 1, rows i-44 and i-43; the census's table, ruled by the chair at 12:59 UTC on 2026-12-19): the
          sentence and the link at 14 px, and the link's ink to the house's #6B5340. */}
      <span style={{ display: 'block', margin: `${SP.xs}px 0`, color: BODY, fontFamily: sans, fontSize: FS['14'], lineHeight: 1.5 }}>
        {entry.definition}
      </span>
      <a href={href} style={{ fontSize: FS['14'], color: swatch['#6B5340'], fontFamily: sans, textDecoration: 'underline', textUnderlineOffset: 3 }}>
        Read more in the Compendium
      </a>
    </span>
  );
}

/**
 * @param {Object} props
 * @param {string} props.id            The glossary entry id (glossary.js).
 * @param {import('react').ReactNode} [props.children]  Visible label (defaults to the term).
 * @param {import('react').CSSProperties} [props.style]
 */
export default function SurveyorGlossary({ id, children, style }) {
  const [open, setOpen] = useState(false);
  const noteId = useId();
  const wordRef = useRef(/** @type {HTMLElement | null} */ (null));
  const entry = glossaryEntryFor(id);
  // Escape folds the note, the writing mark on the word (as the card's Escape closed it and gave the mark back). It is not a
  // layer (POP-UPS 3, unit (a)): an Escape pressed inside another field does nothing to it and leaves the mark where it is.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      const t = event.target;
      const elsewhere = t instanceof Element && t !== document.body && t !== wordRef.current && !document.getElementById(noteId)?.contains(t);
      if (elsewhere) return;
      setOpen(false);
      wordRef.current?.focus?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, noteId]);

  // Honesty gate: no backing entry ⇒ plain text (or nothing).
  if (!entry) return children != null ? <span style={style}>{children}</span> : null;
  const label = children ?? entry.term;

  const openCard = (event) => { event?.stopPropagation?.(); setOpen((o) => !o); };
  const onKeyDown = (event) => { if (event.key === 'Enter' || event.key === ' ') event.stopPropagation(); };

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={openCard}
        onKeyDown={onKeyDown}
        ref={wordRef}
        aria-expanded={open}
        aria-controls={open ? noteId : undefined}
        aria-label={`${typeof label === 'string' ? label : entry.term}, what is “${entry.term}”?`}
        style={{
          display: 'inline', minHeight: 0, padding: 0, border: 'none', background: 'transparent',
          color: 'inherit', fontFamily: 'inherit', fontSize: 'inherit', fontWeight: 'inherit',
          lineHeight: 'inherit', textDecoration: 'underline', textDecorationStyle: 'dotted',
          textDecorationColor: `${GOLD}99`, textUnderlineOffset: 3, cursor: 'help', whiteSpace: 'normal',
          ...style,
        }}
      >
        {label}
        {/* THE MARK AT THE LABEL FLOOR (CURES LOOK B 3, the chair's order of 17:58 UTC on 2026-12-16): 0.72 of its word, never
            under 12 px (beside a 12 px word, as the Library's health word at a phone, it stood at 8.6 px). */}
        <span aria-hidden="true" style={{ fontSize: 'max(0.72em, 12px)', color: GOLD, verticalAlign: 'super', marginLeft: 2, fontWeight: 800 }}>?</span>
      </Button>
      {open && <GlossaryNote id={noteId} entry={entry} />}
    </>
  );
}
