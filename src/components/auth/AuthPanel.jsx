/**
 * components/auth/AuthPanel.jsx — the shared sign-in / sign-up / reset /
 * verify form body.
 *
 * This is the single implementation of the email + OAuth auth flow. It's
 * rendered two ways:
 *   - inside AuthModal (overlay chrome, tab toggle, internal mode switching)
 *   - inside the dedicated /signin · /register · /reset-password pages
 *     (page chrome, tabs hidden, mode switches navigate between pages)
 *
 * The only behavioural difference is how mode switches resolve, controlled
 * by the optional `onModeChange` prop:
 *   - omitted (modal)  → switch the internal mode state in place
 *   - provided (pages) → the parent navigates to the sibling route
 *
 * Password is the primary inline path (W5.1 design inversion): email +
 * password render directly, sign-up adds confirm-password. The email
 * sign-in link and the OAuth providers are explicit alternatives BELOW the
 * form — never above it — and sign-up is password-only (mirrors OAuth being
 * withheld from sign-up so account creation stays short).
 */
import { useState } from 'react';
import { useStore } from '../../store/index.js';
import { GOLD, INK, SECOND, MUTED, BORDER, sans, SP, FS, swatch } from '../theme.js';
import { isConfigured } from '../../lib/supabase.js';
import { getTierDisplayName } from '../../config/pricing.js';
import { flag } from '../../lib/flags.js';
import { PASSWORD_MIN_LENGTH } from '../../lib/passwordRule.js';
import { viewToPath } from '../../lib/routes.js';
import { t } from '../../copy/index.js';
import Button from '../primitives/Button.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import ForgotPasswordFlow from './ForgotPasswordFlow.jsx';
import CaptchaGate from '../perimeter/CaptchaGate.jsx';
import useHumanCheck, { humanCheckLine } from '../perimeter/useHumanCheck.js';
import {
  // `Button` here is the auth-page full-width CTA (its own prop API: always
  // width:100%, variants primary/success/danger/ghost) — kept under an alias so
  // the design-system Button primitive above can own the canonical name.
  Input as PanelInput, Checkbox as PanelCheckbox, Button as PanelCTAButton, Alert as PanelAlert,
  OAuthButton as PanelOAuthButton, OrDivider as PanelOrDivider,
} from './authUI.jsx';
import {
  SheetInput, SheetCheckbox, SheetButton, SheetPlainButton, SheetAlert, SheetOAuthButton, SheetOrDivider,
} from './sheetControls.jsx';
import { DiscordMark, GoogleMark } from './providerMarks.jsx';
import { chromeFontSize } from '../../design/proseScale.js';

// AuthPanel's internal mode vocabulary → the public route view id its
// dedicated page lives at. The modal switches modes in place and never
// touches this; the /signin · /register · /reset-password pages use it to
// turn an onModeChange(mode) callback into a navigate(view). 'verify' is
// absent on purpose — that transition stays inline ("check your inbox").
// THE TWO DRAWINGS OF THE ONE FORM (SITE-PAGE SIGNIN 2, 2026-12-08). The panel's (authUI.jsx) for the modal and
// every page not yet rebuilt; the sheet's (sheetControls.jsx, the site grammar) for a page that passes `sheet`.
// Each control of one is the other's twin: same element, kind, label, role and handler. Only the drawing differs.
const PanelPlainButton = ({ onClick, disabled, children }) => (
  <Button variant="ghost" size="sm" onClick={onClick} disabled={disabled}>{children}</Button>
);
const PANEL_UI = Object.freeze({
  Input: PanelInput, Checkbox: PanelCheckbox, AuthCTAButton: PanelCTAButton, Alert: PanelAlert,
  OAuthButton: PanelOAuthButton, OrDivider: PanelOrDivider, PlainButton: PanelPlainButton,
});
const SHEET_UI = Object.freeze({
  Input: SheetInput, Checkbox: SheetCheckbox, AuthCTAButton: SheetButton, Alert: SheetAlert,
  OAuthButton: SheetOAuthButton, OrDivider: SheetOrDivider, PlainButton: SheetPlainButton,
});

export const AUTH_MODE_VIEW = Object.freeze({
  signin: 'signin',
  signup: 'register',
  reset: 'reset-password',
});

/**
 * The site's own line for a failed sign-in (the words ruling RULED-3, 1.3, row S34).
 * The sign-in service's message never prints: a wrong password, too many attempts
 * and no network each take the line the copy file already holds for them, and any
 * other failure takes the catch site's own written fallback. No new words.
 * Held by tests/ui/authPanelSignInErrorWords.test.jsx.
 *
 * @param {any} e the rejection from the store's sign-in action
 * @param {string} fallbackKey the copy key for a failure of no known kind
 * @returns {string}
 */
function signInErrorLine(e, fallbackKey) {
  const code = String(e?.code || '');
  const raw = String(e?.message || '').toLowerCase();
  if (code === 'invalid_credentials' || raw.includes('invalid login credentials')) return t('auth.error.invalid');
  // An unconfirmed address is told so (T-29): by the service's code; by its message only when no code came.
  if (code === 'email_not_confirmed' || (!code && raw.includes('email not confirmed'))) return t('auth.error.emailNotConfirmed');
  if (e?.status === 429 || code.startsWith('over_') || raw.includes('rate limit')) return t('auth.error.rateLimit');
  if (e?.name === 'AuthRetryableFetchError' || raw.includes('failed to fetch') || raw.includes('networkerror')) return t('auth.error.network');
  return t(fallbackKey);
}

export default function AuthPanel({
  initialMode = 'signin',   // 'signin' | 'signup' | 'reset' | 'verify'
  onAuthed,                 // called after a session is established (password paths)
  onModeChange,             // (mode) => void — pages navigate; modal switches in place
  onModeShown,              // (mode) => void — told after an in-place switch (the pop-up's heading follows it)
  showTabs = true,          // modal shows the Sign in / Create account toggle (sentence case: LOOK SITE 4, find (d))
  sheet = false,            // a page on the site grammar's sheet: the grammar's drawing (off: the panel's, unchanged)
}) {
  const { Input, Checkbox, AuthCTAButton, Alert, OAuthButton, OrDivider, PlainButton } = sheet ? SHEET_UI : PANEL_UI;
  // On the sheet a wrapper takes the grammar's class in place of its inline drawing; off the sheet, the style as before.
  const box = (style, className) => (sheet ? { className } : { style });
  const mobile = useIsMobile();
  const authSignUp = useStore(s => s.authSignUp);
  const authSignIn = useStore(s => s.authSignIn);
  const authMagicLink = useStore(s => s.authMagicLink);
  const authOAuth = useStore(s => s.authOAuth);

  const [mode, setMode] = useState(initialMode); // 'signin' | 'signup' | 'reset' | 'verify'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState(''); // sign-up only
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [magicSent, setMagicSent] = useState(false); // email sign-in link dispatched
  const [magicSentAgain, setMagicSentAgain] = useState(false); // and once more, by "Resend link"
  // The check that a person is there (lib/humanCheck.js): every call below that the sign-in service checks goes
  // through `check.run`, which gives it a token of its own. Off, the call is made as it stands, with no token.
  const check = useHumanCheck();
  // The segmented Sign In / Create Account toggle is a RAW <button> (it can't be
  // the Button primitive without breaking the seamless borderless segments), so
  // it misses the primitive's mobile 44px tap floor — apply it inline on mobile.
  const isMobile = useIsMobile();

  // User-initiated mode switch. Pages hand this to the router (changes the
  // URL); the modal switches in place. The signup → verify transition is
  // NOT routed through here — it stays inline ("check your inbox").
  const requestMode = (next) => {
    setError(null);
    setMessage(null);
    setMagicSent(false);
    setMagicSentAgain(false);
    setConfirmPassword('');
    if (onModeChange) onModeChange(next);
    else { setMode(next); onModeShown?.(next); }
  };

  // OAuth is a sign-IN affordance only — keep the sign-up tab short (email +
  // password + recovery), so the provider buttons never render on 'signup'.
  const oauthAllowed = mode === 'signin';
  const showGoogle  = oauthAllowed && flag('googleOauth');
  const showDiscord = oauthAllowed && flag('discordOauth');

  const handleOAuth = async (provider) => {
    setError(null);
    setLoading(true);
    try {
      const result = await authOAuth(provider, rememberMe);
      if (result?.mock) {
        setMessage(`Sign-in with ${provider} is off here.`);
      }
      // Real mode: Supabase has navigated away; nothing more to do.
    } catch (e) {
      // `userMessage` is the safe, non-leaky string set by describeOAuthError in
      // lib/auth.js — e.g. a not-yet-enabled provider maps to a calm "sign-in
      // option is not available" rather than a raw Supabase error.
      setError(e.userMessage || signInErrorLine(e, 'auth.error.oauthFailed'));
    } finally {
      setLoading(false);
    }
  };

  // A press with a field empty says which one (row 888), as the sign-in link's press does.
  const missingField = () => {
    if (!email.trim()) { setError(t('auth.error.emailRequired')); return true; }
    if (!password) { setError(t('auth.error.signInPasswordRequired')); return true; }
    return false;
  };

  const handleSignIn = async () => {
    if (missingField()) return;
    setError(null);
    setLoading(true);
    try {
      await check.run((token) => authSignIn(email.trim(), password, rememberMe, token));
      onAuthed?.();
    } catch (e) {
      setError(humanCheckLine(e, signInErrorLine(e, 'auth.error.signInFailed')));
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async () => {
    if (missingField()) return;
    if (password.length < PASSWORD_MIN_LENGTH) { setError(t('auth.error.passwordTooShort')); return; }
    // Confirm-password mismatch guard: a typo'd password would otherwise create
    // an account the user can never sign back into. Block submit and say so.
    if (password !== confirmPassword) { setError(t('auth.error.passwordMismatch')); return; }
    setError(null);
    setLoading(true);
    try {
      const { needsVerification, existingAccount } = await check.run((token) => authSignUp(email.trim(), password, token));
      if (existingAccount) {
        // Supabase reports a signup for an already-registered email with empty
        // identities and no error / no email — the verify screen would never
        // resolve. Point the user at sign-in / reset instead of a dead end.
        setError(t('auth.error.emailMayExist'));
      } else if (needsVerification) {
        setMode('verify'); // inline "check your inbox" — no route change
      } else {
        onAuthed?.();
      }
    } catch (e) {
      console.error('Sign up failed:', e);
      setError(humanCheckLine(e, t('auth.error.signUpFailed')));
    } finally {
      setLoading(false);
    }
  };

  const handleMagicLink = async () => {
    if (!email.trim()) { setError(t('auth.error.emailRequired')); return; }
    setError(null);
    setMagicSentAgain(false);
    setLoading(true);
    try {
      await check.run((...token) => authMagicLink(email.trim(), ...token));
      setMagicSentAgain(magicSent);
      setMagicSent(true);
    } catch (e) {
      setError(humanCheckLine(e, signInErrorLine(e, 'auth.error.magicLinkFailed')));
    } finally {
      setLoading(false);
    }
  };

  // Password is the primary inline path: sign-up creates an account, anything
  // else signs in. The email sign-in link is an explicit alternative below.
  const submit = mode === 'signup' ? handleSignUp : handleSignIn;
  // While a request waits, Enter sends nothing more, as the disabled button does (SIGNIN 18).
  const onEnter = (e) => { if (e.key === 'Enter' && !loading) submit(); };

  // The check's place, and its words when the browser or the network keeps it out. The other ways in are named where
  // the form draws them.
  const personCheck = (action, ways = '') => (
    <>
      <CaptchaGate action={action} check={check} />
      {check.blocked && (
        <>
          <Alert type="error">{ways ? t('auth.error.humanCheckBlockedWays', { ways }) : t('auth.error.humanCheckBlocked')}</Alert>
          <PlainButton full onClick={check.retry}>{t('auth.button.tryAgain')}</PlainButton>
        </>
      )}
    </>
  );

  // ── Magic-link sent ("check your inbox") ──────────────────────────────────
  // The email sign-in link's close. An actionable note instead of a flat green
  // strip: resend for a lost/expired link, or step back to fix a typo'd email.
  if (magicSent) {
    return (
      <div {...box({ display: 'flex', flexDirection: 'column', gap: SP.lg, textAlign: 'center' }, 'sg-signin-form')}>
        <Alert type="success">
          {magicSentAgain ? t('auth.magic.sentAgain') : t('auth.magic.sent', { email: email.trim() })}
        </Alert>
        {error && <Alert type="error">{error}</Alert>}
        {personCheck('link')}
        <div {...box({ display: 'flex', flexDirection: 'column', gap: SP.xs }, 'sg-signin-ways')}>
          <PlainButton full onClick={handleMagicLink} disabled={loading}>
            {loading ? t('auth.button.sending') : t('auth.button.resend')}
          </PlainButton>
          <PlainButton full onClick={() => { setMagicSent(false); setMagicSentAgain(false); setError(null); }}>
            {t('auth.button.differentEmail')}
          </PlainButton>
        </div>
      </div>
    );
  }

  // ── Email verification (post sign-up "check your inbox") ──────────────────
  if (mode === 'verify') {
    return (
      <div {...box({ display: 'flex', flexDirection: 'column', gap: SP.lg, textAlign: 'center' }, 'sg-signin-form')}>
        <Alert type="success">
          Check <strong>{email}</strong> for a confirmation link. It works for one hour.
        </Alert>
        <AuthCTAButton variant="ghost" onClick={() => requestMode('signin')}>
          {t('auth.button.backToSignIn')}
        </AuthCTAButton>
      </div>
    );
  }

  // ── Forgot-password challenge (Auth Phase 2, gated recovery) ──────────────
  // The reset mode is the security-question challenge (email → one random
  // question → the auth-recovery edge function mails the set-new-password link),
  // NOT a bare "email me a link". The self-contained flow owns its own steps;
  // decision 8's "security questions + gated recovery" posture, as-shipped.
  if (mode === 'reset') {
    return <ForgotPasswordFlow sheet={sheet} onBackToSignIn={() => requestMode('signin')} />;
  }

  // THE TWO SENTENCES OF AN ACCOUNT BEING MADE: under "Create account", and under the presses of the sign-in side that make one too
  // (Discord, Google and the email link; the chair's word of 2026-12-25).
  const legalLine = (
    <p {...box({ fontSize: FS.md, color: SECOND, margin: 0, lineHeight: 1.5 }, 'sg-help-line')}>
      {t('auth.legal.before')}
      <a href={viewToPath('terms')} target="_blank" rel="noopener">{t('auth.legal.terms')}</a>
      {t('auth.legal.between')}
      <a href={viewToPath('privacy')} target="_blank" rel="noopener">{t('auth.legal.privacy')}</a>
      {t('auth.legal.after')}{' '}{t('auth.legal.usage')}
    </p>
  );

  // ── Sign-in / Sign-up ─────────────────────────────────────────────────────
  return (
    <div {...box({ display: 'flex', flexDirection: 'column', gap: SP.md }, mode === 'signup' ? 'sg-signin-form sg-signin-form--create' : 'sg-signin-form')}>
      {showTabs && (
        <div style={{ display: 'flex', overflow: 'hidden', border: `1px solid ${BORDER}` }}>
          {[['signin', 'Sign in'], ['signup', 'Create account']].map(([id, label]) => (
            // Bespoke segmented-control tab: flex:1 borderless square segments.
            // The active station is marked by a DRAWN gold rule + gold ink (the
            // nav idiom), never a tinted fill. The Button primitive forces its
            // own border + rounding, which would break the seamless segmented
            // look — so this stays raw (accessible via its text label).
            <button key={id} type="button" onClick={() => requestMode(id)}
              aria-pressed={mode === id}
              style={{
                flex: 1, padding: `${SP.sm}px 0`,
                background: 'transparent',
                border: 'none',
                borderBottom: mode === id ? `2px solid ${GOLD}` : '2px solid transparent',
                cursor: 'pointer',
                fontSize: FS['14'], fontWeight: mode === id ? 700 : 500,
                // THE TABS' INK: the current tab's letters in the deepest ink (they were gold on paper, 4.35 to 1, under the 4.5
                // that words need: docs/BRAND_AND_STYLE.md, 3), the other tab's in the quiet ink; the rule under the current one stays the gold.
                color: mode === id ? INK : swatch['#6B5340'], fontFamily: sans,
                // Mobile 44px tap floor (the primitive's floor doesn't reach this
                // raw segment, so it is applied inline). Desktop unchanged.
                ...(isMobile ? { minHeight: 44 } : null),
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {mode === 'signup' && (
        <p {...box({ fontSize: FS.md, color: SECOND, margin: 0, lineHeight: 1.5 }, 'sg-deck')}>
          {t('auth.signupSubtitle', { tier: getTierDisplayName('free') })}
        </p>
      )}

      {error && <Alert type="error">{error}</Alert>}
      {message && <Alert type="success">{message}</Alert>}

      {/* Primary path: email then password, always inline. Sign-up adds a
          confirm-password field directly below. Each field is named ONCE, by its
          visible label: the placeholder said the label again in the box (section g
          of the words-by-page digest, 2026-12-06;
          tests/ui/authLabelPlaceholderContract.test.jsx). */}
      <Input type="email" label={t('auth.placeholder.email')} value={email} onChange={setEmail} onKeyDown={onEnter} />
      <Input type="password" label={t('auth.placeholder.password')} value={password} onChange={setPassword} onKeyDown={onEnter}
        help={mode === 'signup' ? t('auth.passwordHelp') : undefined} />
      {mode === 'signup' && (
        <Input type="password" label={t('auth.placeholder.confirmPassword')} value={confirmPassword} onChange={setConfirmPassword} onKeyDown={onEnter} />
      )}

      {mode === 'signin' && (
        <Checkbox checked={rememberMe} onChange={setRememberMe} label={t('auth.rememberMe')} />
      )}

      {personCheck(mode === 'signup' ? 'signup' : 'signin', [showGoogle && 'Google', showDiscord && 'Discord'].filter(Boolean).join(' or '))}

      <AuthCTAButton onClick={submit} disabled={loading}>
        {loading
          ? (mode === 'signup' ? t('auth.button.creatingAcct') : t('auth.button.signingIn'))
          : (mode === 'signup' ? t('auth.button.createAcct') : t('auth.button.signIn'))}
      </AuthCTAButton>

      {/* Row 889 (HELD: the consent): under the gold press. Each link opens in a new tab, so nothing typed is lost. */}
      {mode === 'signup' && legalLine}

      {/* Forgot-password, surfaced directly for sign-in (no longer buried in a
          disclosure). Routes to the security-question reset mode. */}
      {mode === 'signin' && (
        <PlainButton full onClick={() => requestMode('reset')}>
          {t('auth.password.forgot')}
        </PlainButton>
      )}

      {/* ── Alternatives ──────────────────────────────────────────────────────
          Placed BELOW the email/password form, never above it: password stays
          the primary path. Order: Discord, Google, then the email sign-in link.
          Sign-up does NOT offer the link — account creation is password-only
          (mirrors OAuth being withheld from sign-up). */}
      {(showDiscord || showGoogle) && (
        <div data-testid="oauth-section" {...box({ display: 'flex', flexDirection: 'column', gap: SP.sm, marginTop: SP.sm }, 'sg-signin-ways')}>
          <OrDivider label={t('auth.oauth.divider')} />
          {showDiscord && (
            <OAuthButton
              glyph={<DiscordMark />}
              label="Discord"
              onClick={() => handleOAuth('discord')}
              disabled={loading || !isConfigured}
            />
          )}
          {showGoogle && (
            <OAuthButton
              glyph={<GoogleMark />}
              label="Google"
              onClick={() => handleOAuth('google')}
              disabled={loading || !isConfigured}
            />
          )}
          <AuthCTAButton variant="ghost" onClick={handleMagicLink} disabled={loading}>
            {t('auth.button.emailLink')}
          </AuthCTAButton>
          {legalLine}
        </div>
      )}
      {mode === 'signin' && !showDiscord && !showGoogle && (
        // Sign-in only, no OAuth providers enabled: the email sign-in link still
        // needs a home, so it gets its own full-width alternative under the
        // primary CTA.
        <div {...box({ display: 'flex', flexDirection: 'column', gap: SP.sm, marginTop: SP.sm }, 'sg-signin-ways')}>
          <OrDivider label={t('auth.oauth.divider')} />
          <AuthCTAButton variant="ghost" onClick={handleMagicLink} disabled={loading}>
            {t('auth.button.emailLink')}
          </AuthCTAButton>
          {legalLine}
        </div>
      )}

      {!isConfigured && (
        <div {...box({ textAlign: 'center', fontSize: chromeFontSize(FS.xxs, mobile), color: MUTED, fontStyle: 'italic' }, 'sg-help-line')}>
          {t('auth.localMode')}
        </div>
      )}
    </div>
  );
}
