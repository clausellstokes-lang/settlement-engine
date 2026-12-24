/**
 * components/auth/sheetControls.jsx: the sign-in form's controls as the site grammar draws them (SITE-PAGE SIGNIN 2,
 * the seventeenth chair's plate, ruled 2026-12-08).
 *
 * ONE PAGE AT A TIME. These are the twins of authUI.jsx's Input, Checkbox, Button, Alert, OAuthButton and OrDivider,
 * for a page that stands on the grammar's sheet (`AuthPanel sheet`). authUI.jsx is NOT changed: the pages of the family
 * not yet rebuilt and the modal keep drawing from it, to the pixel. Each twin keeps its original's element, kind,
 * label, accessible name, role and handler exactly (the family's field table holds it, base beside tip); only the
 * drawing moves, from inline styles to the grammar's classes and `src/styles/signinSheet.css`.
 *
 * The actions are the house's Button primitive used as it is (its fill and ink), with the grammar's two differences
 * passed through its own `style` prop: no corner (GRAMMAR.md device 7, "the product's Button, size lg, without a
 * corner"), and the label at the grammar's 14 px (its `.sg-btn`, the floor of W-48), where the Button's `lg` draws 13
 * px at a desk (SITE-PAGE SIGNIN 8: no text of the family under 14 px at a desk; tests/design/signinSheet.test.jsx).
 */
import { useState, useId } from 'react';
import DSButton from '../primitives/Button.jsx';
import { t } from '../../copy/index.js';
import { refusalCopy } from '../primitives/RefusalNotice.jsx';
import { MARKED_ACTION } from './providerMarks.jsx';

// THE BOXES AGAIN (FIXES 5, unit (SG); the owner's word of about 18:16 UTC on 2026-12-19, "Also revert the sign in back to
// its boxes and regular buttons. That is the only place it's allowed to be geometric"): the corner is asked once more, so
// the shared Button reads the sheet's actions as a look of their own and draws each as the box it drew before the blots
// (its fill, its line and its words, the house's variant pairs). These actions stand inside the sign-in pop-up alone.
const SHEET_ACTION = Object.freeze({ borderRadius: 0, fontSize: 14 });
// "Sign in with Discord" and "Sign in with Google" carry the company's mark (the owner's word of 2026-12-24): the same box,
// white behind the mark (providerMarks.jsx says why). The mark stands among the words, because the shared Button draws its
// `icon` on the Realm map alone.
const SHEET_MARKED = Object.freeze({ ...SHEET_ACTION, ...MARKED_ACTION });
const QUIET_REVEAL = Object.freeze({ color: 'var(--oc-ink-secondary)', fontWeight: 600 });

/**
 * A labelled field: the label above, the input the full column, 16 px, 44 px tall (device 8). `quiet` (CURES LOOK 5,
 * unit (l)): the reveal's word in the secondary ink at the body's weight, for the three pages a mail leads to; the pop-up
 * never passes it and draws as before.
 */
export function SheetInput({ type = 'text', placeholder, value, onChange, onKeyDown, label, help, quiet = false }) {
  const [reveal, setReveal] = useState(false);
  const isPassword = type === 'password';
  const effectiveType = isPassword && reveal ? 'text' : type;
  const labelId = useId();

  const field = (
    <input
      type={effectiveType}
      placeholder={placeholder}
      aria-label={placeholder}
      {...(label ? { 'aria-labelledby': labelId } : {})}
      {...(help ? { 'aria-describedby': `${labelId}-help` } : {})}
      value={value}
      onChange={e => onChange(e.target.value)}
      onKeyDown={onKeyDown}
      className={isPassword ? 'sg-signin-input sg-signin-input--secret' : 'sg-signin-input'}
    />
  );

  const control = !isPassword ? field : (
    <div className="sg-signin-secret">
      {field}
      <div className="sg-signin-reveal">
        {/* The reveal prints the first word of its spoken name (LOOK SITE 2, the chair's ruling). */}
        <DSButton
          variant="ghost"
          size="sm"
          aria-label={reveal ? t('auth.password.hide') : t('auth.password.show')}
          aria-pressed={reveal}
          onClick={() => setReveal(r => !r)}
          // On the field's own ground in every state (LOOK SITE 3, the seating's find TWO): the shared button's hover
          // rule reads this ground first, so no tile is laid under the word, under the pointer or after a tap.
          style={{ minHeight: 44, '--sf-btn-hover-bg': 'transparent', ...(quiet ? QUIET_REVEAL : null) }}
        >
          {reveal ? 'Hide' : 'Show'}
        </DSButton>
      </div>
    </div>
  );

  if (!label) return control;
  return (
    <div className="sg-field sg-signin-field">
      <span id={labelId} className="sg-field-label">{label}</span>
      {control}
      {help && <p id={`${labelId}-help`} className="sg-help-line">{help}</p>}
    </div>
  );
}

/** The checkbox, its id and accessible name as authUI's. */
export function SheetCheckbox({ checked, onChange, label }) {
  const id = `checkbox-${String(label).replace(/\s+/g, '-').toLowerCase()}`;
  return (
    <label htmlFor={id} className="sg-signin-check">
      <input
        id={id}
        type="checkbox"
        aria-label={label}
        checked={checked}
        onChange={e => onChange(e.target.checked)}
      />
      {label}
    </label>
  );
}

/** The ONE gold action (primary), or a plain one (ghost: the instrument face), the full column. */
export function SheetButton({ onClick, children, variant = 'primary', disabled }) {
  return (
    <DSButton
      variant={variant === 'primary' ? 'primary' : 'secondary'}
      size="lg"
      fullWidth
      onClick={onClick}
      disabled={disabled}
      style={SHEET_ACTION}
    >
      {children}
    </DSButton>
  );
}

/**
 * A plain action. At its own width, at the column's start (Back to sign in, Start over); or, with `full`, the full
 * column with its words centred, the box of "Continue with Google" (Forgot password?, Resend, Use a different email: the
 * owner's word, 2026-12-09, "the same size as the other buttons and centered").
 */
export function SheetPlainButton({ onClick, children, disabled, full = false }) {
  if (full) {
    return (
      <DSButton variant="secondary" size="lg" fullWidth onClick={onClick} disabled={disabled} style={SHEET_ACTION}>
        {children}
      </DSButton>
    );
  }
  return (
    <span className="sg-signin-aside">
      <DSButton variant="secondary" size="lg" onClick={onClick} disabled={disabled} style={SHEET_ACTION}>
        {children}
      </DSButton>
    </span>
  );
}

/** Another way in: plain, the full column, the provider's mark kept. */
export function SheetOAuthButton({ glyph, label, onClick, disabled }) {
  return (
    <DSButton
      variant="secondary"
      size="lg"
      fullWidth
      onClick={onClick}
      disabled={disabled}
      style={SHEET_MARKED}
    >
      {glyph}
      <span>Sign in with {label}</span>
    </DSButton>
  );
}

/** "OR": the label voice between two hairlines. */
export function SheetOrDivider({ label = 'or with email' }) {
  return (
    <div className="sg-signin-or" aria-hidden="true">
      <span className="sg-signin-or-line" />
      <span className="sg-label">{label}</span>
      <span className="sg-signin-or-line" />
    </div>
  );
}

/** A notice (device 13), above the first field: an error in rubric ink, a success or an information in the body's. */
export function SheetAlert({ type, children }) {
  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      aria-live={type === 'error' ? 'assertive' : 'polite'}
      className={type === 'error' ? 'sg-notice sg-signin-note sg-signin-note--error' : 'sg-notice sg-signin-note'}
    >
      <span>{children}</span>
    </div>
  );
}

/**
 * The refusal line (a guarded page sent the visitor here), as a notice: RefusalNotice's sentence and role, drawn by the
 * grammar. Its rubric is not printed: the dialog's heading right above, "Sign in", says it.
 */
export function SheetRefusal({ refusal }) {
  const copy = refusal ? refusalCopy(refusal.reason, refusal.vars ?? null) : null;
  if (!copy) return null;
  return (
    <div role="alert" className="sg-notice sg-signin-note sg-signin-refusal">
      <div>{copy.body}</div>
    </div>
  );
}
