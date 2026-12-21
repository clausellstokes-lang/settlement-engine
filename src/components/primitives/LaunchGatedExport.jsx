/**
 * LaunchGatedExport.jsx - wraps ONE export control and, while exports are closed for this
 * viewer (exportLaunchGate.js :: exportsOpenFor), turns it into the launch teaser the owner
 * asked for on 2026-11-03 (verbatim in AvailableAtLaunchDialog.jsx):
 *
 *   - the control KEEPS ITS OWN LABEL and wears the launch skin (the regal purple ground with
 *     the gold letters): a Button child is given `variant="launch"`, any other child `launch`;
 *   - it is NOT disabled, so it still takes focus and hover;
 *   - the control is described by the "Available at launch" pill's words (`aria-describedby`), so
 *     a screen reader announces "Export PDF, available at launch"; the pill is drawn for no eye
 *     (POP-UPS 8, MONEY $4: it was a tooltip shown on hover and on keyboard focus);
 *   - a click (any device, touch included) is caught in the capture phase before the control's
 *     own handler, which never fires, and unfolds AvailableAtLaunchDialog's words UNDER THE
 *     CONTROL, IN THE PAGE'S FLOW (POP-UPS 8, MONEY $3: it was a pop-up on a dimmed ground). A
 *     press inside the unfolded part is the part's own: it neither reopens it nor reaches the
 *     control's handler. OK or Escape inside folds it, and the mark comes back to the control.
 *
 * Whether it is gated is exportLaunchGate.js :: exportsOpenFor's answer for this viewer (a
 * staff account, the gallery's own export, or a launched build: open), read here so every call
 * site asks the same question; `gated` overrides it (tests, a host that already knows).
 * Not gated: the child renders exactly as given.
 *
 * Contract for a non-Button child: forward `aria-describedby`, `aria-expanded`,
 * `data-launch-gated` and `launch` to the real <button>.
 */
import { Children, cloneElement, isValidElement, useId, useRef, useState } from 'react';
import Button from './Button.jsx';
import AvailableAtLaunchPill from './AvailableAtLaunchPill.jsx';
import AvailableAtLaunchDialog from './AvailableAtLaunchDialog.jsx';
import { exportsOpenFor, selectExportStaff } from './exportLaunchGate.js';
import { launchControlsShown } from '../../lib/launchGate.js';
import { useStore } from '../../store/index.js';

/**
 * @param {{ gated?: boolean, gallery?: boolean, block?: boolean, sentence?: string, children: import('react').ReactElement }} props
 *   gated: overrides the gate's answer; gallery: the export is the gallery's own (never gated);
 *   block: the control fills its row; sentence: the dialog's sentence when the control is not an
 *   export (the dialog's own export sentence otherwise)
 */
/** Drawn for no eye: the description's words, read by a screen reader, taking no room and showing nothing (no layer). */
const UNDRAWN = /** @type {const} */ ({
  display: 'block', width: 1, height: 1, margin: -1, padding: 0, border: 0, overflow: 'hidden',
  clip: 'rect(0 0 0 0)', clipPath: 'inset(50%)', whiteSpace: 'nowrap',
});

export default function LaunchGatedExport({ gated: gatedOverride, gallery = false, block = false, sentence, children }) {
  const staff = useStore(selectExportStaff);
  const gated = typeof gatedOverride === 'boolean' ? gatedOverride : !exportsOpenFor({ staff, gallery });
  const pillId = useId();
  const wrapRef = useRef(/** @type {HTMLSpanElement | null} */ (null));
  const partRef = useRef(/** @type {HTMLSpanElement | null} */ (null));
  const [open, setOpen] = useState(false);
  if (!gated) return children;

  const child = Children.only(children);
  if (!isValidElement(child)) return children;
  // THE OWNER (2026-12-18): "For now we can hide the purple buttons because that's for launch". While the switch is off
  // (lib/launchGate.js :: launchControlsShown) a teaser that would wear the launch skin (a Button child, or a child that
  // marks itself `launchSkinned`) is not drawn at all; a child drawn as a plain line ("At launch", no skin) stays as it is.
  const skinned = child.type === Button || /** @type {any} */ (child.type)?.launchSkinned === true;
  if (skinned && !launchControlsShown()) return null;
  const own = /** @type {{ 'aria-describedby'?: string }} */ (child.props)['aria-describedby'];
  const gatedChild = cloneElement(/** @type {import('react').ReactElement<any>} */ (child), {
    'aria-describedby': own ? `${own} ${pillId}` : pillId,
    'aria-expanded': open,
    'data-launch-gated': '',
    ...(child.type === Button ? { variant: 'launch' } : { launch: true }),
  });

  /** @param {import('react').SyntheticEvent} event */
  const intercept = (event) => {
    // Only a press on the control itself; a press inside the unfolded part is the part's own and
    // must reach it untouched.
    const node = wrapRef.current;
    if (!node || !(event.target instanceof Node) || !node.contains(event.target)) return;
    if (partRef.current?.contains(event.target)) return;
    event.preventDefault();
    event.stopPropagation();
    setOpen(true);
  };

  // Folded by OK or Escape: the mark goes back to the control (the first focusable inside the wrapper, before the part).
  const fold = () => {
    setOpen(false);
    const control = wrapRef.current?.querySelector('button, [href], [tabindex]:not([tabindex="-1"])');
    if (control instanceof HTMLElement && !partRef.current?.contains(control)) control.focus();
  };

  return (
    <span
      ref={wrapRef}
      role="presentation"
      data-launch-gate=""
      style={{ position: 'relative', display: block ? 'block' : 'inline-flex', flexDirection: 'column', alignItems: 'flex-start', width: block ? '100%' : undefined }}
      onClickCapture={intercept}
    >
      {gatedChild}
      {/* $4 (POP-UPS 8, MONEY): the pill drawn under the control on hover and focus was a layer (a tooltip); it is drawn no
          more. Its words stay the control's description, word for word, drawn for no eye, and stand in plain sight in the
          part the press unfolds. */}
      <span id={pillId} style={UNDRAWN}>
        <AvailableAtLaunchPill />
      </span>
      <span ref={partRef} style={{ display: 'block' }}>
        <AvailableAtLaunchDialog open={open} onClose={fold} {...(sentence ? { sentence } : {})} />
      </span>
    </span>
  );
}
