/**
 * founders/ChairDrawer.jsx — THE BIO DRAWER (§2, owner order 2026-08-02).
 *
 * Clicking a plate opens a RIGHT-SIDE PANEL carrying that founder's bio and the
 * register in miniature: the numeral, the name (or the numeral standing alone),
 * the role, the seating year.
 *
 * KEYBOARD-REACHABLE BY CONSTRUCTION. The trigger is a real button (ChairPlate),
 * the panel is a labelled dialog, Escape closes it, and focus returns to the
 * plate that opened it — all of which the shared useDialogFocusTrap already
 * guarantees for every other modal in the product. A bespoke drawer that
 * reimplemented half of that is how the other half goes missing.
 *
 * THE BIO IS OPTIONAL AND CONSENTED. It rides the SAME single display-identity
 * opt-in as the name and the image — one consent, everywhere — so a chair with
 * no released bio simply says so, in the covenant's register, and is no less of
 * a chair for it. The drawer never invents a biography from an account.
 *
 * THE DEDICATION LINE stays PARKED (§9.3); the layout reserves its place under
 * the seating year rather than pretending the space was never designed.
 *
 * MOVED INTO THE PAGE (POP-UPS 9, MONEY $2; the owner's order of 13:01:52 UTC on 2026-12-20: the sign-in is the one pop-up
 * the site keeps). It was a right-side panel on a dimmed ground (the ground a button spoken "Close this founder's plate"),
 * a modal dialog. It is now a part of the Hall's sheet, drawn under the roll (FoundersHallPage.jsx), WORD FOR WORD: the
 * numeral, the name or "This chair is held", the ring, the seating year, the bio or its absence line, the consent line,
 * and its "Close". No ground, no panel, no dialog. Close and Escape inside fold it; the mark goes to the part as it
 * unfolds and back to the plate that opened it.
 */
import { useLayoutEffect, useRef } from 'react';
import { HALL, RING_TONE, RING_LABEL, numeralStyle, covenantProseStyle, quietLineStyle } from './hallRegister.js';
import { chairNumeral, seatedLabel } from '../../lib/foundersHall.js';
import IconButton from '../primitives/IconButton.jsx';
import { SP, FS, serif_, sans } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

/**
 * @param {Object} props
 * @param {import('../../lib/foundersHall.js').HallChair|null} props.chair  null ⇒ closed
 * @param {() => void} props.onClose
 */
export default function ChairDrawer({ chair, onClose }) {
  const mobile = useIsMobile();
  const open = Boolean(chair);
  const partRef = useRef(/** @type {HTMLElement | null} */ (null));
  const fromRef = useRef(/** @type {HTMLElement | null} */ (null));
  // The mark to the part as it unfolds; back to the plate that opened it as it folds.
  useLayoutEffect(() => {
    if (open) {
      // (f1): when the chair changes, the control last pressed outside the part is the return mark (plate B, not A).
      const active = document.activeElement;
      if (active instanceof HTMLElement && active !== document.body && !partRef.current?.contains(active)) {
        fromRef.current = active;
      }
      partRef.current?.focus();
    } else if (fromRef.current) {
      const from = fromRef.current;
      fromRef.current = null;
      if (from.isConnected) from.focus();
    }
  }, [open, chair?.chair]);
  if (!open) return null;

  const numeral = chairNumeral(chair.chair);
  const seated = seatedLabel(chair.seatedAt);
  const ring = chair.ringRole || null;
  const named = Boolean(chair.displayName);
  const titleId = 'sf-hall-drawer-title';

  return (
    // $2 IN PLACE: a part of the Hall's sheet; Escape inside it folds it, as the dialog's did.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <section
      ref={partRef}
      aria-labelledby={titleId}
      tabIndex={-1}
      onKeyDown={(event) => { if (event.key === 'Escape') { event.stopPropagation(); onClose(); } }}
      style={{
        boxSizing: 'border-box',
        padding: `${SP.md}px 0`,
        display: 'flex', flexDirection: 'column', gap: SP.md,
        outline: 'none',
      }}
    >
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: SP.md }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: SP.xs, minWidth: 0 }}>
            <span style={numeralStyle(mobile)}>Chair {numeral}</span>
            <h2
              id={titleId}
              style={{
                margin: 0, fontFamily: serif_, fontSize: FS['22'], fontWeight: 700,
                // the sheet's own ink, as the plates' names (the panel's light ink stood on the dark ground it left)
                color: 'var(--oc-ink-strong)', lineHeight: 1.2,
                fontStyle: named ? 'normal' : 'italic',
              }}
            >
              {named ? chair.displayName : 'This chair is held'}
            </h2>
            {ring && (
              <span style={{
                fontFamily: sans, fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 700,
                letterSpacing: '0.08em', textTransform: 'uppercase', color: RING_TONE[ring],
              }}>
                {RING_LABEL[ring]}
              </span>
            )}
            {seated && <span style={quietLineStyle(mobile)}>{seated}</span>}
          </div>
          <IconButton glyph="×" label="Close" onClick={onClose} tone="ghost" size="lg" />
        </div>

        <hr style={{ border: 0, borderTop: `1px solid ${HALL.rule}`, margin: 0, width: '100%' }} />

        {chair.bio ? (
          <p style={{ ...covenantProseStyle, color: 'var(--oc-ink-body)' }}>{chair.bio}</p>
        ) : (
          <p style={{ ...covenantProseStyle, color: 'var(--oc-ink-body)', fontStyle: 'italic' }}>
            This founder has not written a line for their plate.
          </p>
        )}

        <p style={{ ...quietLineStyle(mobile), color: HALL.faint, marginTop: 'auto' }}>
          Nothing on this plate is shown without its holder&rsquo;s consent.
        </p>
    </section>
  );
}
