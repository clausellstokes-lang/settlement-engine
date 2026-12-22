/**
 * RedeemCodeField.jsx — the inline "Have a code?" disclosure on the purchase
 * surfaces (PurchaseModal, PricingPage).
 *
 * The code is checked once the typing rests, by the same read-only RPC the
 * Account page's redeem block asks (lib/referralRedeem.js validateRedeemCode), and
 * its answer stands under the field. The check is a courtesy: the PARENT passes the
 * code into `startCheckout(product, { redeemCode })`, and create-checkout
 * re-validates and reserves it. A signed-out reader's code is not checked: a code
 * belongs to an account, and the purchase asks for the sign-in first.
 */

import { useEffect, useState } from 'react';
import { t } from '../../copy/index.js';
import { validateRedeemCode } from '../../lib/referralRedeem.js';
import Button from '../primitives/Button.jsx';
import { INK, BODY, SECOND, BORDER, sans, SP, FS } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';

/** How long the typing rests before the code is asked about. */
const CHECK_AFTER_MS = 500;

/** The line for one answer of the validator, or null where it could not be asked. */
function lineFor(answer) {
  if (answer.valid) return t(answer.kind === 'credits' ? 'purchase.codeCredits' : 'purchase.codeFreeMonth');
  if (answer.reason === 'already_used') return t('purchase.codeUsed');
  return answer.reason === 'invalid_code' ? t('purchase.codeInvalid') : null;
}

/**
 * @param {object} props
 * @param {string} props.code — controlled value, owned by the parent.
 * @param {(code: string) => void} props.onChange
 * @param {boolean} [props.signedIn] — a signed-out reader's code is not checked.
 * @param {string} [props.idPrefix]
 */
export default function RedeemCodeField({ code, onChange, signedIn = false, idPrefix = 'purchase' }) {
  // Opens pre-expanded when a code arrived via the Account-page handoff, so
  // the rider is visible rather than silently attached.
  const mobile = useIsMobile();
  const [open, setOpen] = useState(Boolean(code));
  const inputId = `${idPrefix}-redeem-code`;
  // The last answer and the code it is about: a line never stands under another code.
  const [checked, setChecked] = useState({ code: '', line: null });
  const typed = code.trim();
  useEffect(() => {
    if (!typed || !signedIn) return undefined;
    let cancelled = false;
    const timer = setTimeout(async () => {
      let line;
      try { line = lineFor(await validateRedeemCode(typed)); } catch { line = t('account.redeemCheckFailed'); }
      if (!cancelled) setChecked({ code: typed, line });
    }, CHECK_AFTER_MS);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [typed, signedIn]);
  const line = signedIn && checked.code === typed ? checked.line : null;

  if (!open) {
    return (
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setOpen(true)}
        aria-expanded={false}
        style={{ alignSelf: 'flex-start', minHeight: 44, color: SECOND }}
      >
        {t('purchase.haveCode')}
      </Button>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: SP.xs }}>
      {/* House label idiom (AccountProfileSection): the label WRAPS the input
          and carries htmlFor + id, satisfying both association modes the a11y
          config demands. */}
      <label
        htmlFor={inputId}
        style={{
          display: 'flex', flexDirection: 'column', gap: SP.xs,
          fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, color: SECOND,
        }}
      >
        {t('purchase.codeLabel')}
        <input
          id={inputId}
          aria-label={t('purchase.codeLabel')}
          value={code}
          onChange={e => onChange(e.target.value)}
          placeholder={t('purchase.codePlaceholder')}
          autoComplete="off"
          spellCheck={false}
          style={{
            minHeight: 44, maxWidth: 280,
            padding: `${SP.sm}px ${SP.md}px`,
            border: `1px solid ${BORDER}`,
            fontSize: FS.sm, fontFamily: sans, color: INK, fontWeight: 400,
          }}
        />
      </label>
      {Boolean(typed) && line && (
        <div role="status" style={{ fontSize: proseFontSize(FS.xs, mobile), color: BODY, lineHeight: 1.5, fontFamily: sans }}>
          {line}
        </div>
      )}
    </div>
  );
}
