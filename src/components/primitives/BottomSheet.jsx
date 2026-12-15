/**
 * primitives/BottomSheet — a mobile bottom-anchored sheet for filters and
 * light actions.
 *
 * The pattern: a compact trigger ("Filters", with an optional active count)
 * that opens a sheet which slides up from the bottom edge over a scrim. The
 * sheet carries the same modal contract as Dialog — role="dialog",
 * aria-modal, a labelled title, a focus trap with Tab cycling, Escape and
 * scrim-tap to dismiss, and focus restore to the trigger on close (all via
 * the shared useDialogFocusTrap hook).
 *
 * Mobile-shaped on purpose: it anchors to the bottom (thumb reach), caps its
 * height at 85vh so the scrim above stays tappable, scrolls its own body when
 * the content is tall, and pads the bottom with the safe-area inset so the
 * close affordance clears the home indicator. This is a presentation
 * primitive only — a later sub-wave wires it onto the filter surfaces; it
 * ships unwired.
 *
 * Children are the sheet body (the filter or action content). The trigger is
 * a real Button primitive, so it inherits the 44px-floor sizing and tokens.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.title           accessible sheet title (header text + aria-label)
 * @param {React.ReactNode} [props.triggerLabel='Filters']  text on the opener
 * @param {number} [props.count]                  optional active-filter count badge on the trigger
 * @param {React.ReactNode} props.children        sheet body content
 * @param {'primary'|'secondary'|'ghost'|'gold'} [props.triggerVariant='secondary']
 * @param {boolean} [props.fullWidthTrigger=false] stretch the trigger to its container
 * @param {() => void} [props.onOpen]             fired when the sheet opens
 * @param {() => void} [props.onClose]            fired when the sheet closes
 */
import { useCallback, useId, useState } from 'react';
import { X } from 'lucide-react';
import {
  CARD, EDITOR_GROUND, FS, GOLD, PARCH_100, SP, houseBloom, sans,
} from '../theme.js';
import Button from './Button.jsx';
import Badge from './Badge.jsx';
import { useDialogFocusTrap } from './useDialogFocusTrap.js';
import { useIconsOn } from './IconsContext.js';

// THE NEW LOOK (LOOK PANELS 6, unit 3): one sheet of the paper over the dimmed page, as the export's sheet is: square, no
// shadow, its top edge and the rule under its head the root's hairline (the forge's gold rim when the editor's halo is
// lit), the head on the sheet's own paper with no band, the title and the close in the page's inks read from the root
// (`organicVars.css`, which the first paint loads). The scrim, the trigger, the dialog's contract, the close's name and
// every other word unchanged. Pinned in tests/components/lookPanelsBottomSheet.test.jsx.
// LOOK PANELS 7, unit (a) (T-42 point 4: no control a picture alone): outside the map's gate the close prints its spoken
// name "Close" where it printed a cross, as the shared door does; inside the gate it is the icon it was; its 44 floor kept.
export default function BottomSheet({
  title,
  triggerLabel = 'Filters',
  count,
  children,
  triggerVariant = 'secondary',
  fullWidthTrigger = false,
  onOpen,
  onClose,
  editorHalo = false,
}) {
  const [open, setOpen] = useState(false);
  const labelId = useId();
  const iconsOn = useIconsOn();

  const close = useCallback(() => {
    setOpen(false);
    onClose?.();
  }, [onClose]);

  // Focus trap + Escape + focus restore. onCancel is read through a ref inside
  // the hook, so a fresh `close` identity each render won't re-run focus-in.
  const sheetRef = useDialogFocusTrap(open, close);

  const openSheet = () => {
    setOpen(true);
    onOpen?.();
  };

  const hasCount = typeof count === 'number' && count > 0;

  return (
    <>
      <Button
        variant={triggerVariant}
        onClick={openSheet}
        fullWidth={fullWidthTrigger}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        {triggerLabel}
        {hasCount && <Badge tone="muted">{count}</Badge>}
      </Button>

      {open && (
        <div
          role="presentation"
          className={editorHalo ? 'oc-m-warmdim' : undefined}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 300,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            background: editorHalo ? EDITOR_GROUND : 'rgba(27,20,8,0.46)',
            ...(editorHalo ? {
              backgroundImage: houseBloom(PARCH_100),
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'center bottom',
              backgroundSize: '100% 40vh',
            } : null),
          }}
          onMouseDown={event => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <section
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelId}
            tabIndex={-1}
            style={{
              width: '100%',
              maxHeight: '85vh',
              display: 'flex',
              flexDirection: 'column',
              borderTop: editorHalo ? `1px solid ${GOLD}` : '1px solid var(--oc-ink-hairline)',
              background: CARD,
              animation: 'sf-sheet-up 180ms ease-out',
            }}
          >
            <header style={{
              display: 'flex',
              alignItems: 'center',
              gap: SP.md,
              padding: `${SP.md}px ${SP.lg}px`,
              borderBottom: '1px solid var(--oc-ink-hairline)',
            }}>
              <h2 id={labelId} style={{
                flex: 1,
                minWidth: 0,
                margin: 0,
                color: 'var(--oc-ink-deepest)',
                fontFamily: sans,
                fontSize: FS.lg,
                lineHeight: 1.25,
                fontWeight: 900,
              }}>
                {title}
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={close}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--oc-ink-secondary)',
                  cursor: 'pointer',
                  // 44px tap floor (mobile surface).
                  minWidth: 44,
                  minHeight: 44,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {iconsOn
                  ? <X size={18} />
                  : <span aria-hidden="true" style={{ fontSize: FS.xl, lineHeight: 1, fontWeight: 700, color: 'var(--oc-ink-body)' }}>Close</span>}
              </button>
            </header>
            <div style={{
              overflowY: 'auto',
              WebkitOverflowScrolling: 'touch',
              padding: SP.lg,
              // Clear the home indicator on notched phones.
              paddingBottom: `calc(${SP.lg}px + env(safe-area-inset-bottom, 0px))`,
            }}>
              {children}
            </div>
          </section>
        </div>
      )}
    </>
  );
}
