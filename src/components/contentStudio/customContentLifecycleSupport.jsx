import { BODY, FS, swatch, seenThrough } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { getCustomContentCategory, getCustomContentField } from '../../domain/content/customContentManifest.js';
import { statusCase } from '../../domain/display/labelCase.js';
import { customContentFieldLabel } from '../compendium/customContentEditorCopy.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';

export function definitionIdOf(item) {
  return String(item?.definitionId || item?.id || '');
}

export function definitionName(item, fallback = 'Untitled definition') {
  return String(item?.name || fallback);
}

/** The printed name of a kind (rows 1791, 1827). @param {string} category */
export function kindPrinted(category) {
  if (category === 'stressors') return 'Crisis';
  return String(statusCase(getCustomContentCategory(category)?.singular || ''));
}

/** The printed name of a field: a link's own label, else the name the editor prints. @param {string} category @param {string} field */
export function fieldPrinted(category, field) {
  return getCustomContentField(category, field)?.label || customContentFieldLabel(field);
}

/** The program's own reason, for whoever builds it; a person reads the written sentence alone (row 1786). */
export function warnReason(place, reason) {
  console.warn(`${place}:`, reason);
}

export function receiptIsConfirmed(receipt) {
  return (
    receipt?.ok === true
    && receipt?.status === 'applied'
    && receipt?.persistence?.state === 'confirmed'
  );
}

/** Whether nobody can say if the change was made: no answer came, or one that proves nothing (row 1787). */
export function receiptIsAmbiguous(receipt) {
  return receipt?.ok !== false
    || receipt.status === 'reconcile-required'
    || ['ambiguous', 'unconfirmed', 'unknown'].includes(receipt.persistence?.state);
}

export function readableFailure(receipt, fallback) {
  if (receipt?.status === 'stale') {
    return 'This definition changed before the action completed. Reload it and try again.';
  }
  if (receipt?.reason) warnReason('custom content command refused', receipt.reason);
  return fallback; // each fallback is its whole line (the second pass, rows 1067 and 1069)
}

export function StatusNotice({ children }) {
  const mobile = useIsMobile();
  if (!children) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        marginTop: 8,
        padding: '7px 9px',
        borderLeft: `3px solid ${swatch.success}`,
        background: seenThrough(swatch.success, '0d'),
        color: BODY,
        fontSize: proseFontSize(FS.xs, mobile),
        lineHeight: 1.45,
      }}
    >
      {children}
    </div>
  );
}

export function ErrorNotice({ children }) {
  const mobile = useIsMobile();
  if (!children) return null;
  return (
    <div
      role="alert"
      style={{
        marginTop: 8,
        padding: '7px 9px',
        borderLeft: `3px solid ${swatch.danger}`,
        background: seenThrough(swatch.danger, '0d'),
        color: BODY,
        fontSize: proseFontSize(FS.xs, mobile),
        lineHeight: 1.45,
      }}
    >
      {children}
    </div>
  );
}
