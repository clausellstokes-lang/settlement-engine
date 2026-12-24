/**
 * components/auth/authUI.jsx — shared auth presentational primitives.
 *
 * Extracted verbatim from AuthModal so the modal and the dedicated
 * /signin · /register · /reset-password pages render byte-identical
 * controls from one source. No logic lives here — just inputs, buttons,
 * alerts, the OAuth button, and the page shell chrome.
 */
import { useState, useId } from 'react';
import {
  GOLD, INK, INK_DEEP, MUTED, SECOND, BORDER, BORDER_STRONG, CARD, sans, serif_,
  SP, FS, swatch, SLATE, SLATE_BG, FORM_MAX,
} from '../theme.js';
import DSButton from '../primitives/Button.jsx';
import Page from '../primitives/Page.jsx';
import { t } from '../../copy/index.js';
import { navigate } from '../../hooks/useRoute.js';
import { viewToPath } from '../../lib/routes.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';
import { MARKED_ACTION } from './providerMarks.jsx';

export function OAuthButton({ glyph, label, onClick, disabled, soonNote }) {
  const mobile = useIsMobile();
  return (
    <DSButton
      variant="secondary"
      size="lg"
      fullWidth
      onClick={onClick}
      disabled={disabled}
      title={soonNote || `Continue with ${label}`}
      style={MARKED_ACTION}
      trailingIcon={soonNote && (
        <span style={{
          fontSize: chromeFontSize(FS.micro, mobile), fontWeight: 800, letterSpacing: '0.06em',
          textTransform: 'uppercase', color: SLATE,
          background: SLATE_BG, padding: '2px 5px',
          marginLeft: 4,
        }}>
          Soon
        </span>
      )}
    >
      {/* the mark stands among the words: the shared Button's `icon` is drawn on the Realm map alone */}
      {glyph}
      <span>Continue with {label}</span>
    </DSButton>
  );
}

/**
 * FooterLink — a text link for the auth-page footers ("Create an account",
 * "Sign in", "Forgot your password?"). Presentational only: the page passes
 * the real `href` (for crawlers + middle-click/open-in-new-tab) and an
 * `onClick` that preventDefault()s and calls the SPA navigator.
 *
 * ⛔ THE BODY'S INK, UNDERLINED (P3, 2026-12-06). It was GOLD with no underline,
 * set straight on the painted ground under the card, and the study read /signin as
 * having no link to register at all. A link in running text takes the ink of the
 * sentence it sits in and is underlined (the house law);
 * tests/ui/authCrossLinkContract.test.jsx.
 */
export function FooterLink({ href, onClick, children }) {
  return (
    <a
      href={href}
      onClick={onClick}
      style={{
        color: 'inherit', fontWeight: 600, textDecoration: 'underline', fontFamily: sans,
      }}
    >
      {children}
    </a>
  );
}

export function OrDivider({ label = 'or with email' }) {
  const mobile = useIsMobile();
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: SP.sm,
      fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 700, color: MUTED,
      textTransform: 'uppercase', letterSpacing: '0.08em',
    }} aria-hidden="true">
      <span style={{ flex: 1, height: 1, background: BORDER }} />
      <span>{label}</span>
      <span style={{ flex: 1, height: 1, background: BORDER }} />
    </div>
  );
}

export function Input({ type = 'text', placeholder, value, onChange, onKeyDown, label, help }) {
  // Password fields get an in-field show/hide toggle so the user can verify what
  // they typed (a real a11y + typo-safety win, load-bearing for the confirm-
  // password field). The toggle is a keyboard-operable IconButton (a native
  // button element, aria-pressed + aria-label from the copy registry) at the 44px
  // usability target (Fitts's Law), without changing the Input prop API its call
  // sites depend on.
  const [reveal, setReveal] = useState(false);
  const isPassword = type === 'password';
  const effectiveType = isPassword && reveal ? 'text' : type;
  // Stable id for a VISIBLE, persistent label (a <span> wired via
  // aria-labelledby) when `label` is given — this replaces the
  // placeholder-as-only-name anti-pattern where the sighted name vanished the
  // instant the user typed. aria-label stays as the fallback (so call sites
  // without a `label` render byte-identically); when a visible label exists
  // aria-labelledby takes precedence per ARIA. A <span> + labelledby (not a
  // <label> element) avoids the password toggle tripping a <label>'s
  // focus-the-input default.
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
      style={{
        width: '100%',
        // Leave room for the trailing 44px toggle on password fields so the
        // text never runs under it.
        padding: isPassword
          ? `${SP.md}px ${SP.huge}px ${SP.md}px ${SP.lg - 2}px`
          : `${SP.md}px ${SP.lg - 2}px`,
        // The ruled slip stays square-cut (restraint law — the plainest pages,
        // no rounded input chrome), but the outline uses BORDER_STRONG (3.44:1
        // on white), not the decorative parchment-200 BORDER (1.40:1): the field
        // outline is the input's only affordance cue, so it must clear the WCAG
        // 1.4.11 3:1 UI-boundary floor.
        border: `1px solid ${BORDER_STRONG}`,
        fontSize: FS['14'], fontFamily: sans,
        // ⛔ NO `outline` HERE (P2, 2026-12-06): an inline `outline: none` beat the
        // house ring in styles/a11y.css, and the Email address and Password fields
        // took keyboard focus with no mark. tests/ui/authFieldFocusContract.test.jsx.
        background: swatch.white,
        boxSizing: 'border-box',
      }}
    />
  );

  const control = !isPassword ? field : (
    <div style={{ position: 'relative' }}>
      {field}
      <div style={{ position: 'absolute', top: '50%', right: SP.xs, transform: 'translateY(-50%)' }}>
        {/* The reveal prints the first word of its spoken name (LOOK SITE 2, the chair's ruling). */}
        <DSButton
          variant="ghost"
          size="sm"
          aria-label={reveal ? t('auth.password.hide') : t('auth.password.show')}
          aria-pressed={reveal}
          onClick={() => setReveal(r => !r)}
          // On the field's own ground in every state (LOOK SITE 3, the seating's find TWO): the shared button's hover
          // rule reads this ground first, so no tile is laid under the word, under the pointer or after a tap.
          style={{ minHeight: 44, minWidth: 44, '--sf-btn-hover-bg': 'transparent' }}
        >
          {reveal ? 'Hide' : 'Show'}
        </DSButton>
      </div>
    </div>
  );

  // No label → the bare control (aria-label carries the name, byte-identical to
  // before). With a label, render it visibly above the control as a <span>
  // wired via aria-labelledby so the name persists after the placeholder clears.
  if (!label) return control;
  return (
    <div>
      <span id={labelId} style={{
        display: 'block', marginBottom: SP.xs,
        fontSize: FS.sm, fontWeight: 700, color: SECOND, fontFamily: sans,
      }}>
        {label}
      </span>
      {control}
      {help && (
        <p id={`${labelId}-help`} style={{ margin: `${SP.xs}px 0 0`, fontSize: FS.sm, color: SECOND, fontFamily: sans }}>{help}</p>
      )}
    </div>
  );
}

/**
 * A labelled <select> matching Input's chrome — used by the security-question
 * pickers at sign-up. `ariaLabel` names the control (the visible label is the
 * chosen option text, not a persistent label), so it stays accessible without a
 * separate <label> element.
 */
export function Select({ value, onChange, ariaLabel, children }) {
  return (
    <select
      aria-label={ariaLabel}
      value={value}
      onChange={e => onChange(e.target.value)}
      style={{
        width: '100%',
        padding: `${SP.md}px ${SP.lg - 2}px`,
        // Same BORDER_STRONG outline as Input (clears the WCAG 1.4.11 3:1
        // UI-boundary floor) so the picker and the answer field below it match.
        border: `1px solid ${BORDER_STRONG}`,
        fontSize: FS['14'], fontFamily: sans,
        // ⛔ NO `outline` HERE (P2's rule, 2026-12-06): the same inline `outline: none`
        // beat the house ring on the sign-up's question pickers.
        // tests/ui/authSelectFocusContract.test.jsx.
        background: swatch.white, color: INK,
        boxSizing: 'border-box', cursor: 'pointer',
      }}
    >
      {children}
    </select>
  );
}

export function Checkbox({ checked, onChange, label }) {
  const id = `checkbox-${String(label).replace(/\s+/g, '-').toLowerCase()}`;
  return (
    <label htmlFor={id} style={{
      display: 'flex', alignItems: 'center', gap: SP.sm,
      cursor: 'pointer', fontSize: FS.sm, color: SECOND,
      fontFamily: sans, userSelect: 'none',
    }}>
      <input
        id={id}
        type="checkbox"
        aria-label={label}
        checked={checked}
        onChange={e => onChange(e.target.checked)}
        style={{ accentColor: GOLD, width: 16, height: 16, cursor: 'pointer' }}
      />
      {label}
    </label>
  );
}

export function Button({ onClick, children, variant = 'primary', disabled, style: extra }) {
  // Map this auth-CTA primitive's variants onto the design-system Button.
  // `ghost` here is gold-on-transparent with a gold border → DS `gold` (the
  // softest gold variant) is the closest faithful match.
  const variantMap = {
    primary: 'primary',
    success: 'success',
    danger:  'danger',
    ghost:   'gold',
  };
  return (
    <DSButton
      variant={variantMap[variant] || 'primary'}
      size="lg"
      fullWidth
      onClick={onClick}
      disabled={disabled}
      style={extra}
    >
      {children}
    </DSButton>
  );
}

export function Alert({ type, children }) {
  const colors = {
    error:   { bg: '#fdf4f4', border: '#e8b0b0', text: '#8b1a1a' },
    success: { bg: '#f0faf2', border: '#a8d8b0', text: INK },
    info:    { bg: '#fef9ee', border: GOLD, text: SECOND },
  };
  const c = colors[type] || colors.info;
  // A+ design-a11y.4 — conditionally-rendered errors are the textbook live-region
  // case (the content appears after the user acts), so assistive tech must
  // announce it: errors assertively (role=alert), everything else politely
  // (role=status). Mirrors the Toast primitive's role=status pattern.
  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      aria-live={type === 'error' ? 'assertive' : 'polite'}
      style={{
        // A rubric-ruled note above the form (never a tinted wash box): one drawn
        // rule in the tone's ink, the message in that ink. Roles + strings kept.
        display: 'flex', alignItems: 'flex-start', gap: SP.sm,
        padding: `${SP.sm + 2}px 0 ${SP.sm + 2}px ${SP.md}px`,
        borderLeft: `3px solid ${c.text}`,
        fontSize: FS.sm, color: c.text, lineHeight: 1.5,
      }}>
      <span>{children}</span>
    </div>
  );
}

/** Role badge (developer / admin). Returns null for ordinary users. */
export function RoleBadge({ role }) {
  const mobile = useIsMobile();
  if (role === 'user') return null;
  const cfg = {
    developer: { color: '#7c3aed', bg: 'rgba(124,58,237,0.12)', label: 'Developer' },
    admin:     { color: '#dc2626', bg: 'rgba(220,38,38,0.12)', label: 'Admin' },
  };
  const c = cfg[role] || cfg.admin;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 3,
      padding: '2px 8px',
      background: c.bg, color: c.color,
      fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 700,
      textTransform: 'uppercase', letterSpacing: '0.04em',
    }}>
      {c.label}
    </span>
  );
}

/**
 * AuthPageShell — centered card chrome for the full-page auth routes.
 * Renders the brand lockup, a title/subtitle, the form body (children),
 * and optional footer links. The parchment background + site header/footer
 * come from App's layout; this is just the card.
 */
export function AuthPageShell({ title, subtitle, children, footer }) {
  return (
    // Route the shell through the shared Page primitive at form width instead of
    // hand-rolling maxWidth + margin, so the auth routes share the one layout cap
    // every other top-level surface uses (P12). Materials stay flat — the plainest
    // page in the app (no scrim panel, no elevation); only the layout frame moves.
    <Page
      max={FORM_MAX}
      pad={`${SP.xxl}px 0`}
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}
    >
      {/* Brand lockup doubles as the way back to the app. The dedicated auth
          routes render full-bleed (App suppresses the persistent nav on these
          surfaces), so without a home affordance here the only exits would be the
          browser Back button and the inter-mode footer links. The wordmark is a
          real anchor to /forge (crawlable, middle-click-friendly) whose onClick
          preventDefaults into the SPA navigator — the same pattern the footer
          FooterLinks use. */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: SP.lg,
      }}>
        <a
          href={viewToPath('generate')}
          onClick={(e) => { e.preventDefault(); navigate('generate'); }}
          aria-label="SettlementForge home"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: SP.sm,
            textDecoration: 'none',
          }}
        >
          {/* ⛔ NO `textTransform: 'lowercase'`. The span says SettlementForge and
              the anchor's accessible name says SettlementForge, and the rule
              rendered "settlementforge" over the sign-in and register cards — the
              two surfaces where a visitor first reads the product's name, and the
              one place the brand was spelled a second way. The transform was the
              only thing doing it; the markup was always right. */}
          <span style={{
            fontSize: FS.xl, fontWeight: 700, color: GOLD, fontFamily: serif_,
            letterSpacing: '0.02em',
          }}>
            SettlementForge
          </span>
        </a>
      </div>

      <div style={{
        // The register-desk plate: a hairline frame, square-cut, no elevation
        // shadow (the plainest page in the app — the restraint law).
        background: CARD,
        border: `1px solid ${BORDER}`,
        overflow: 'hidden',
      }}>
        <div style={{
          padding: `${SP.lg}px ${SP.xl}px`,
          background: `linear-gradient(to right, ${INK}, ${INK_DEEP})`,
          color: GOLD,
        }}>
          <h1 style={{ margin: 0, fontSize: FS.xl + 1, fontFamily: serif_, fontWeight: 600 }}>
            {title}
          </h1>
          {subtitle && (
            <p style={{ margin: `${SP.xs}px 0 0`, fontSize: FS.sm, color: MUTED, lineHeight: 1.4 }}>
              {subtitle}
            </p>
          )}
        </div>
        <div style={{ padding: `${SP.xxl}px ${SP.xl}px` }}>
          {children}
        </div>
      </div>

      {footer && (
        <div style={{
          marginTop: SP.lg, textAlign: 'center',
          fontSize: FS.sm, color: SECOND, fontFamily: sans, lineHeight: 1.6,
        }}>
          {footer}
        </div>
      )}
    </Page>
  );
}
