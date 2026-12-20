import { useId } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, X } from 'lucide-react';
import {
  BODY, BORDER, CARD, CARD_ALT, FS, GOLD, INK, MUTED, R, SP,
  RED, AMBER, sans,
} from '../theme.js';
import Button from './Button.jsx';
import { useDialogFocusTrap } from './useDialogFocusTrap.js';
import { useIconsOn } from './IconsContext.js';
import DialogClose from './DialogClose.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';
import { paperOffsets } from '../../design/paperNumber.js';
import '../../styles/paperPop.css';

// THE KEYS THE NEW FORM AND THE MAP'S OLD FORM SHARE, written once (the first paint's cure, T-48 point 5 (c)): each
// style below spreads them in the place they stood, so the map's old form keeps every key, value and order it had.
const PLATE = { width: 'min(100%, 460px)', maxHeight: 'min(90vh, 680px)', overflow: 'auto' };
/** A question's own name for its paper (PAPER 9, (11) (a)): its title, as a slug; its number is paperOffsets(`pop:<name>`), worked here. */
const popName = (title) => String(title ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'dialog';
const paperVars = (name) => { const o = paperOffsets(`pop:${name}`); return { '--paper-ol': `${o.l}px`, '--paper-or': `${o.r}px`, '--paper-ot': `${o.t}px`, '--paper-ob': `${o.b}px` }; };
const HEAD = { display: 'flex', alignItems: 'flex-start', gap: SP.md, padding: `${SP.lg}px ${SP.lg}px ${SP.md}px` };
const CHOICE_TAIL = { color: INK, textAlign: 'left', cursor: 'pointer', fontFamily: sans };
const FIELD_TAIL = { color: INK, fontFamily: sans, fontSize: FS.sm, outline: 'none' };

function Shell({ open, title, body, children, onCancel, tone = 'default' }) {
  // Shared focus trap: focus-in on open, Tab cycling, Escape-to-cancel, and
  // focus restore on close. onCancel is read through a ref inside the hook so a
  // new handler identity on a parent re-render does NOT re-run focus-in
  // mid-typing.
  const dialogRef = useDialogFocusTrap(open, onCancel);

  // THE NEW LOOK (LOOK PANELS 2, part 2): outside the map the plate is the page's paper over the dimmed page, its edge
  // and its head's rule the root's hairline, its head unfilled and without a mark, its close the shared door, which
  // prints "Close". THE MAP KEEPS ITS OLD FORM: inside the icons' gate (only the map's subtree opens it) every line below
  // draws as it did. Pinned in tests/components/lookPanelsDialog.test.jsx.
  const iconsOn = useIconsOn();
  if (!open) return null;
  const iconColor = tone === 'danger' ? RED : tone === 'warning' ? AMBER : GOLD;

  // OUTSIDE THE MAP the question is drawn through a portal to <body> (PAPER 9, (11); the chair's ruling of 10:57 UTC), as
  // AvailableAtLaunchDialog.jsx is: a host that draws it inside a mask, a filter or a transform (the bookmark's Actions menu below 1280 px)
  // can no longer cut its ground. Inside the icons' gate (the map) it is drawn in place, as it was.
  const portal = !iconsOn;
  const ground = (
    <div
      role="presentation"
      className="oc-m-warmdim"
      {...(portal ? { 'data-dialog-portal': '' } : {})}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 300,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: SP.lg,
        // The room dims warm behind the plate (organic motion #10 warm-dim). The
        // rgba is the token warm-dim value (58% ink-deepest, matching oc-m-warmdim);
        // the class supplies the fade-in, reduced-motion-safe.
        background: 'rgba(27,20,8,0.58)',
        // Drawn on <body>, the question no longer inherits the page's reading face and ink from the host it was drawn in; it sets them
        // itself, the values it had there (the `.sg` page's own, the root's body ink).
        ...(portal ? { fontFamily: "Lora, 'Crimson Text', Georgia, serif", color: 'var(--oc-ink-body)' } : {}),
      }}
      onMouseDown={event => {
        if (event.target === event.currentTarget) onCancel?.();
        // a portal's events still rise through the tree that drew it: the question's presses end here (keys are left alone:
        // the trap reads Escape on the window), so a host's outside-press close or a row's own press never takes them
        if (portal) event.stopPropagation();
      }}
      {...(portal ? { onClick: (event) => event.stopPropagation() } : {})}
    >
      {/* OUTSIDE THE MAP the plate wears the paper (PAPER 9, (11) (a)): the wrapper carries the mark, the plate's box, ground and
          (transparent) line; the scrolling plate sits inside it, so nothing clips the paper's layer. The dialog's roles, name, focus
          and scroll stay on the plate. Inside the icons' gate the old form below is drawn as it was. */}
      <div
        {...(!iconsOn ? { className: 'paper-pop', 'data-paper-pop': popName(title) } : {})}
        style={!iconsOn ? {
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          width: PLATE.width,
          maxHeight: PLATE.maxHeight,
          border: '1px solid transparent',
          background: CARD,
          ...paperVars(popName(title)),
        } : { display: 'contents' }}
      >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        style={!iconsOn ? {
          overflow: 'auto',
          minHeight: 0,
          flex: '1 1 auto',
          background: CARD,
        } : {
          ...PLATE,
          border: `1px solid ${BORDER}`,
          // The plate is rule-framed, not rounded, and holds no z-axis — depth is
          // the warm-dim ground, never elevation (organic craft §3/§6). The radius
          // and shadow lines are kept as value-swaps so the kill-list stays exact;
          // both are would-be burn-down deletions.
          borderRadius: 0,
          background: CARD,
          boxShadow: 'none',
        }}
      >
        <header style={!iconsOn ? {
          ...HEAD,
          borderBottom: '1px solid var(--oc-ink-hairline)',
        } : {
          ...HEAD,
          borderBottom: `1px solid ${BORDER}`,
          background: CARD_ALT,
        }}>
          {iconsOn && (
          <div style={{
            width: 32,
            height: 32,
            borderRadius: 0,
            border: `1px solid ${BORDER}`,
            background: CARD,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: iconColor,
            flexShrink: 0,
          }}>
            <AlertTriangle size={16} />
          </div>
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 style={{
              margin: 0,
              color: INK,
              fontFamily: sans,
              fontSize: FS.lg,
              lineHeight: 1.25,
              fontWeight: 900,
            }}>
              {title}
            </h2>
            {body && (
              <p style={{
                margin: `${SP.xs}px 0 0`,
                color: BODY,
                fontFamily: sans,
                fontSize: FS.sm,
                lineHeight: 1.45,
              }}>
                {body}
              </p>
            )}
          </div>
          {!iconsOn ? <DialogClose onClose={onCancel} /> : (
          <button
            type="button"
            aria-label="Close"
            onClick={onCancel}
            style={{
              border: 'none',
              background: 'transparent',
              color: MUTED,
              cursor: 'pointer',
              padding: SP.xs,
              display: 'inline-flex',
            }}
          >
            {iconsOn
              ? <X size={16} />
              : <span aria-hidden="true" style={{ fontSize: FS.xl, lineHeight: 1, fontWeight: 700 }}>×</span>}
          </button>
          )}
        </header>
        <div style={{ padding: SP.lg }}>
          {children}
        </div>
      </section>
      </div>
    </div>
  );
  if (!portal) return ground;
  if (typeof document === 'undefined') return null;
  return createPortal(ground, document.body);
}

export function ConfirmDialog({
  open,
  heading,
  title,
  body,
  // Optional extra content rendered ABOVE the action row — e.g. a toggle row or a
  // short scope list. Kept null by default so every existing call site renders
  // byte-identically (no extra DOM node when unused).
  extra = null,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  // Optional: disable the confirm action while a precondition is unmet (e.g. an
  // Advance dialog whose realm must be canonized first). Default false keeps every
  // existing call site unchanged.
  confirmDisabled = false,
  tone = 'danger',
  onConfirm,
  onCancel,
}) {
  const resolvedTitle = heading ?? title;
  return (
    <Shell open={open} title={resolvedTitle} body={body} tone={tone} onCancel={onCancel}>
      {extra}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: SP.sm, flexWrap: 'wrap' }}>
        <Button variant="secondary" onClick={onCancel}>{cancelLabel}</Button>
        <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={onConfirm} disabled={confirmDisabled}>{confirmLabel}</Button>
      </div>
    </Shell>
  );
}

export function ChoiceDialog({
  open,
  title,
  body,
  choices = [],
  // Optional: which choice takes focus when the dialog opens. Without it the
  // shared focus trap falls back to the first focusable, which is the header's
  // Close button — fine for a warning, wrong for a question whose recommended
  // answer should be one Enter away. Default null keeps every existing call site
  // rendering byte-identically (no autofocus attribute emitted).
  defaultChoiceId = null,
  cancelLabel = 'Cancel',
  // 'warning' is the shipped default (a fork the DM is being warned about);
  // 'default' is for a plain question that carries no hazard, e.g. the realm's
  // magic stance. Passed through to Shell's icon tone only.
  tone = 'warning',
  onChoose,
  onCancel,
}) {
  const mobile = useIsMobile();
  const iconsOn = useIconsOn();
  return (
    <Shell open={open} title={title} body={body} tone={tone} onCancel={onCancel}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm }}>
        {choices.map(choice => (
          <button
            key={choice.id}
            type="button"
            // eslint-disable-next-line jsx-a11y/no-autofocus -- intentional: the recommended answer takes focus when the question opens
            autoFocus={defaultChoiceId != null && choice.id === defaultChoiceId}
            onClick={() => onChoose?.(choice.id)}
            // THE NEW LOOK: outside the map a choice is an entry ruled off from the next, no fill and no corner.
            style={!iconsOn ? {
              display: 'block',
              width: '100%',
              padding: `${SP.md}px 0`,
              border: 'none',
              borderBottom: '1px solid var(--oc-ink-hairline)',
              background: 'none',
              ...CHOICE_TAIL,
            } : {
              display: 'block',
              width: '100%',
              padding: SP.md,
              border: `1px solid ${BORDER}`,
              borderRadius: R.lg,
              background: CARD_ALT,
              ...CHOICE_TAIL,
            }}
          >
            <div style={{ fontSize: FS.sm, fontWeight: 900 }}>{choice.label}</div>
            {choice.description && (
              <div style={{ marginTop: SP.xs, color: BODY, fontSize: proseFontSize(FS.xs, mobile), lineHeight: 1.4 }}>
                {choice.description}
              </div>
            )}
          </button>
        ))}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: SP.sm }}>
          <Button variant="secondary" onClick={onCancel}>{cancelLabel}</Button>
        </div>
      </div>
    </Shell>
  );
}

export function TextInputDialog({
  open,
  title,
  body,
  label,
  initialValue = '',
  confirmLabel = 'Save',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}) {
  const mobile = useIsMobile();
  const inputId = useId();
  const iconsOn = useIconsOn();
  return (
    <Shell open={open} title={title} body={body} tone="default" onCancel={onCancel}>
      <form
        onSubmit={event => {
          event.preventDefault();
          const input = event.currentTarget.elements.namedItem('dialog-value');
          onConfirm?.(input?.value || '');
        }}
        style={{ display: 'flex', flexDirection: 'column', gap: SP.md }}
      >
        {label && (
          // eslint-disable-next-line jsx-a11y/label-has-for -- associated via htmlFor/id; nesting the input would break the flex layout
          <label htmlFor={inputId} style={{ color: INK, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 900 }}>
            {label}
          </label>
        )}
        <input
          key={`${open}:${initialValue}`}
          id={inputId}
          name="dialog-value"
          defaultValue={initialValue || ''}
          aria-label={label || title}
          // eslint-disable-next-line jsx-a11y/no-autofocus -- intentional: focus the prompt field when the modal opens
          autoFocus
          // THE NEW LOOK: outside the map the field is a ruled slip on the paper, no fill and no corner.
          style={!iconsOn ? {
            minHeight: 38,
            padding: `${SP.sm}px 0`,
            border: 'none',
            borderBottom: '1px solid var(--oc-ink-hairline)',
            background: 'none',
            ...FIELD_TAIL,
          } : {
            minHeight: 38,
            padding: `${SP.sm}px ${SP.md}px`,
            border: `1px solid ${BORDER}`,
            borderRadius: R.md,
            background: CARD_ALT,
            ...FIELD_TAIL,
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: SP.sm, flexWrap: 'wrap' }}>
          <Button variant="secondary" onClick={onCancel}>{cancelLabel}</Button>
          <Button variant="primary" type="submit">{confirmLabel}</Button>
        </div>
      </form>
    </Shell>
  );
}
