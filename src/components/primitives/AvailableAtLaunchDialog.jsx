/**
 * AvailableAtLaunchDialog.jsx - WHAT A LAUNCH-GATED CONTROL UNFOLDS WHEN PRESSED.
 *
 * THE OWNER (2026-11-03): "Actually change it. Every purple gold button should say what ot is
 * but have a pill once hovered that says available at launch. Or opens a pop up ( everything
 * outside of the pop up goes dark opaque) that in theme that says available at launch. They can
 * click an okay button or the close button to the pop up or outside if the pop up to close it
 * and continue on."
 *
 * One component, so the behaviour cannot drift between controls: the title is the pill's own
 * words; one plain sentence; OK. Since POP-UPS 8 ($3, below) it is drawn in the page's flow under
 * its control, no longer a pop-up. `data-launch-dialog` lets a host popover (a menu that closes on
 * an outside press) recognise a press inside the part as its own.
 *
 * Served today by the export controls (LaunchGatedExport.jsx) and, with their own sentence, the
 * three paths a build without an engine cannot serve (lib/engineAbsentPaths.js, ENGINE-5);
 * ready to serve the purchase controls if the owner moves them onto the same interaction.
 */
import { useEffect, useId, useRef } from 'react';
import { BODY, FS, INK, SP, sans } from '../theme.js';
import Button from './Button.jsx';
import { launchControlsShown } from '../../lib/launchGate.js';
import { AVAILABLE_AT_LAUNCH } from './AvailableAtLaunchPill.jsx';

/** The one sentence. The owner may rewrite it; it lives here and nowhere else. */
export const AVAILABLE_AT_LAUNCH_SENTENCE = 'Exports open at launch. Your saved work stays in your Library.';

/**
 * MOVED INTO THE PAGE (POP-UPS 8, unit (8) MONEY, $3; the owner's order of 13:01:52 UTC on 2026-12-20: the sign-in is the one
 * pop-up the site keeps). It was a plate on a near-opaque dimmed ground, portalled to the body, with a title bar, a Close
 * mark and OK. It is now a part drawn where its control stands (LaunchGatedExport.jsx draws it under the control, in the
 * page's flow), WORD FOR WORD: the title "Available at launch", the one sentence, and OK. No ground, no portal, no dialog, no
 * Close mark (OK does it). OK and Escape inside fold it; the control takes the mark back (its host does that). The part keeps
 * `data-launch-dialog`, so a host menu still reads a press inside it as its own.
 * @param {{ open: boolean, onClose: () => void, sentence?: string }} props
 *   sentence: the one sentence, when the control is not an export (a path a build without an
 *   engine cannot serve, `lib/engineAbsentPaths.js`); the export sentence otherwise
 */
export default function AvailableAtLaunchDialog({ open, onClose, sentence = AVAILABLE_AT_LAUNCH_SENTENCE }) {
  const titleId = useId();
  const partRef = useRef(/** @type {HTMLElement | null} */ (null));
  // the mark to the part's title as it unfolds
  useEffect(() => { if (open) partRef.current?.focus(); }, [open]);
  if (!open) return null;
  return (
    // $3 IN PLACE: a part of the page's flow; Escape inside it answers OK, as the dialog's did (the K2 form, ExportSheet.jsx).
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <section
      ref={partRef}
      aria-labelledby={titleId}
      data-launch-dialog=""
      tabIndex={-1}
      onKeyDown={(event) => { if (event.key === 'Escape') { event.stopPropagation(); onClose(); } }}
      // THE PART'S PRESSES END IN THE PART, as the dialog's ground ended them: a press on OK must not reach the host (a menu that
      // closes on a button press, a folder header that toggles). OK's own click still folds the part.
      onClick={(event) => event.stopPropagation()}
      onMouseDown={(event) => event.stopPropagation()}
      style={{ display: 'flex', flexDirection: 'column', gap: SP.xs, padding: `${SP.sm}px 0`, fontFamily: sans, textAlign: 'left', whiteSpace: 'normal', outline: 'none' }}
    >
      <p id={titleId} style={{ margin: 0, color: INK, fontSize: FS.sm, lineHeight: 1.3, fontWeight: 800 }}>
        {AVAILABLE_AT_LAUNCH}
      </p>
      <p style={{ margin: 0, color: BODY, fontSize: FS.sm, lineHeight: 1.45 }}>
        {sentence}
      </p>
      <div>
        <Button type="button" variant={launchControlsShown() ? 'launch' : 'primary'} size="sm" onClick={onClose}>OK</Button>
      </div>
    </section>
  );
}
