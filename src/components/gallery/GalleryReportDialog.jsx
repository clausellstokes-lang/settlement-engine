import { useCallback, useEffect, useRef, useState } from 'react';

import {
  BODY,
  BORDER,
  CARD_ALT,
  FS,
  INK,
  RED,
  SP,
  sans,
} from '../theme.js';
import Button from '../primitives/Button.jsx';
import { ActionLine } from '../organic/ActionLine.jsx';
import { t } from '../../copy/index.js';
import { REPORT_REASON_OPTIONS, REPORTS_GO } from './galleryUtils.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';

// A to Z by the words printed, "Other" last (LISTS 137); the box opens on the same reason as before, by its key.
const REASONS_DRAWN = [...orderByName(REPORT_REASON_OPTIONS.filter(([id]) => id !== 'other'), ([, label]) => label), ...REPORT_REASON_OPTIONS.filter(([id]) => id === 'other')];

/**
 * `trigger` (GALLERY VISITOR 1): a host that draws the press itself (the Gallery settlement's box draws it as an action line) hands
 * a function given `{ onClick, disabled }`; without one the press is the button below, as it was. The dialog is the same either way.
 */
export default function GalleryReportDialog({ dossier, auth, disabled, onReport, label = 'settlement', trigger = null, onSignIn = null }) {
  const mobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('unsafe_content');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  // K6 IN PLACE (POP-UPS 7, unit (5)): no trap and no layer. On opening, the mark goes to the first field; Escape inside the form,
  // Cancel, or a sent report folds it and the mark goes back to what held it when it opened (the press). Escape is ignored while
  // a report is mid-flight, as it was.
  const formRef = useRef(/** @type {HTMLFormElement | null} */ (null));
  const heldRef = useRef(/** @type {HTMLElement | null} */ (null));
  const fold = useCallback(() => {
    setOpen(false);
    const back = heldRef.current;
    heldRef.current = null;
    if (back && back.isConnected) back.focus?.();
  }, []);
  const onCancel = useCallback(() => { if (!busy) fold(); }, [busy, fold]);
  useEffect(() => {
    if (open) formRef.current?.querySelector('select, textarea, button')?.focus();
  }, [open]);

  const requestOpen = () => {
    if (!auth?.user) {
      onSignIn?.(); // the sign-in, as on a listed page (NEW WORDS 4, row 260)
      return;
    }
    setError(null);
    const now = typeof document !== 'undefined' ? document.activeElement : null;
    heldRef.current = now instanceof HTMLElement && now !== document.body ? now : null;
    setOpen(true);
  };

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const ok = await onReport?.(dossier, reason, body);
      if (ok) {
        fold();
        setBody('');
        setReason('unsafe_content');
      } else {
        setError(t('errors.reportSendFail'));
      }
    } catch (err) {
      setError(t('errors.reportSendFail'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {trigger ? trigger({ onClick: requestOpen, disabled }) : (
        <Button
          variant="secondary"
          size="sm"
          onClick={requestOpen}
          disabled={disabled}
          title={`Report ${label}`}
        >
          Report
        </Button>
      )}
      {open && (
        // K6 IN PLACE (POP-UPS 7, unit (5)): the form unfolds in the page's flow right after its press; no layer, no dim, no frame.
        // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Escape inside folds it, as the dialog's did
        <form
          ref={formRef}
          aria-label={`Report ${label}`}
          onSubmit={submit}
          onKeyDown={event => { if (event.key === 'Escape') { event.stopPropagation(); onCancel(); } }}
          style={{ display: 'grid', gap: SP.md, padding: `${SP.sm}px 0`, minWidth: 0 }}
        >
          <h2 style={{ margin: 0, color: INK, fontFamily: sans, fontSize: FS.lg, fontWeight: 950 }}>
            Report {label}
          </h2>
          <label htmlFor="gallery-report-reason" style={{ display: 'grid', gap: 6, color: INK, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 900 }}>
            Reason
            <select
              id="gallery-report-reason"
              value={reason}
              onChange={event => setReason(event.target.value)}
              style={{
                minHeight: 44,
                border: `1px solid ${BORDER}`,
                background: CARD_ALT,
                color: INK,
                fontFamily: sans,
                fontSize: FS.sm,
                padding: '8px 10px',
              }}
            >
              {REASONS_DRAWN.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
          <label htmlFor="gallery-report-notes" style={{ display: 'grid', gap: 6, color: INK, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 900 }}>
            Notes
            <textarea
              id="gallery-report-notes"
              aria-label="Notes"
              value={body}
              onChange={event => setBody(event.target.value)}
              maxLength={2000}
              rows={5}
              style={{
                resize: 'vertical',
                border: `1px solid ${BORDER}`,
                background: CARD_ALT,
                color: INK,
                fontFamily: sans,
                fontSize: FS.sm,
                lineHeight: 1.5,
                padding: SP.sm,
              }}
            />
          </label>
          <div style={{ color: BODY, fontFamily: sans, fontSize: proseFontSize(FS.xs, mobile), lineHeight: 1.45 }}>
            {REPORTS_GO}
          </div>
          {error && (
            // role=alert (SB5): the failure appears after the user acts, so it must interrupt assistive tech (WCAG 4.1.3).
            <div role="alert" style={{ paddingLeft: SP.md + 2, color: RED, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 850, lineHeight: 1.5 }}>
              {error}
            </div>
          )}
          {trigger ? (
            // in a host that draws its presses as lines (the Gallery's bookmark, where no button may stand), the two answers are lines
            <div style={{ display: 'grid', gap: 2 }}>
              <ActionLine words="Cancel" onClick={onCancel} disabled={busy} />
              <ActionLine type="submit" words={busy ? 'Sending…' : 'Send report'} busy={busy} />
            </div>
          ) : (
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: SP.sm, flexWrap: 'wrap' }}>
              <Button
                variant="secondary"
                size="md"
                onClick={onCancel}
                disabled={busy}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="md"
                busy={busy}
              >
                {busy ? 'Sending…' : 'Send report'}
              </Button>
            </div>
          )}
        </form>
      )}
    </>
  );
}
