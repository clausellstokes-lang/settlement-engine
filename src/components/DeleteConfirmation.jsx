/**
 * DeleteConfirmation — Reusable inline delete confirmation panel.
 *
 * Renders an expandable question with context-aware messaging, written on the paper (no box).
 * Used by the Library's lines, its campaigns and its Select bar, the Compendium and the Gallery's comments.
 */
import { useEffect, useRef } from 'react';
import { ARROW_CLEAR, BOTTOM_NAV_H, FOOTER_INSET, FS, swatch } from './theme.js';
import Button from './primitives/Button.jsx';

// Tier 7.19 — local BODY alias. The body-copy color used to be a
// hard-coded '#6b5340' literal; surfacing it as a named constant means
// a future contrast tweak is one edit. (We don't import from tabConstants
// because that's a tabs-only concern; this component is reused outside
// the tab system.)
const BODY = swatch['#6B5340'];

// THE ANSWERS AND THE QUOTATION MARKS (STRICT F 1, rows 83, 112, 124, 126): a caller may name its own answers and leave a
// count unquoted; the defaults stay as they were for the pages that keep them.
export default function DeleteConfirmation({ entityName, details, onConfirm, onCancel, confirmLabel = 'Yes, delete permanently', cancelLabel = 'Cancel', quoted = true, verb = 'Delete', ordinary = false }) {
  // IT COMES INTO VIEW: unfolded under a line at the window's foot, it would stand behind the bar there and the press would
  // seem to do nothing. The page moves no further than it must.
  const at = useRef(/** @type {HTMLDivElement | null} */ (null));
  useEffect(() => { at.current?.scrollIntoView?.({ block: 'nearest' }); }, []);
  // ESCAPE KEEPS, as the answer that keeps does: pressed inside the question, or on the press that opened it (the one that names
  // it by `aria-controls`). Pressed anywhere else it is not the question's.
  useEffect(() => {
    /** @param {KeyboardEvent} e */
    const onKey = (e) => {
      if (e.key !== 'Escape' || e.defaultPrevented || !(e.target instanceof Element)) return;
      const names = e.target.closest('[aria-controls]')?.getAttribute('aria-controls');
      if (at.current?.contains(e.target) || (names && document.getElementById(names)?.contains(at.current))) onCancel();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onCancel]);
  return (
    // WRITTEN ON THE PAPER (CARDS 1, the owner's word of 2026-12-20, AA-9 point 4: "I refuse any of those cards"): no ground,
    // no border, no side bar; the question in the danger ink, the line under it in the body ink, then the two answers.
    <div ref={at} style={{ marginTop: 6, padding: '11px 0', scrollMarginTop: ARROW_CLEAR, scrollMarginBottom: `calc(${BOTTOM_NAV_H} + ${FOOTER_INSET} + 24px)` }}>
      <div style={{ fontSize: FS['14'], color: ordinary ? BODY : swatch.danger, fontWeight: 600, marginBottom: 5 }}>
        {quoted ? <>{verb} “{entityName}”?</> : <>{verb} {entityName}?</>}
      </div>
      {details && (
        <div style={{ fontSize: FS['14'], color: BODY, lineHeight: 1.5, marginBottom: 8 }}>
          {details}
        </div>
      )}
      {/* far enough apart that the two blots never meet, and no finger takes one for the other */}
      <div style={{ display: 'flex', gap: 16 }}>
        {/* An act that deletes nothing (an archive) takes the ordinary press, never the red one. */}
        <Button variant={ordinary ? 'secondary' : 'danger'} size="sm" onClick={onConfirm}>
          {confirmLabel}
        </Button>
        <Button variant="secondary" size="sm" onClick={onCancel}>
          {cancelLabel}
        </Button>
      </div>
    </div>
  );
}
