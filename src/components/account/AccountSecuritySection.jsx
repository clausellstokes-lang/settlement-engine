/**
 * AccountSecuritySection.jsx — "Login & Security" section of the Account page.
 *
 * The headline account gap. Self-contained (owns its own local state and calls
 * the auth service directly) so AccountPage stays a thin composition root.
 *
 * Covers:
 *   • Change password — re-auth with the CURRENT password, confirm the new one,
 *     then updateUser({ password }). Errors are the site's own lines, never the service's. Progressive disclosure: the form is collapsed behind a button.
 *   • Reset via email — reuses the existing resetPasswordForEmail path.
 *   • Linked accounts — lists the connected identities (getUserIdentities) and
 *     offers link (linkIdentity) / unlink (unlinkIdentity) for Google & Discord,
 *     plus an email/magic-link note. Server enforces "keep one provider".
 *   • Sign out everywhere — signOut({ scope: 'global' }) to revoke all sessions.
 *   (RULED-8 SE11: the two-factor block is cut.)
 */
import { useEffect, useId, useState } from 'react'; import { usedTool } from '../../lib/usage.js';
import { auth as authService } from '../../lib/auth.js';
import { t } from '../../copy/index.js';
import { PASSWORD_MIN_LENGTH } from '../../lib/passwordRule.js';
import { authReturnRefusal } from '../../lib/routes.js';
import { replacePath } from '../../hooks/useRoute.js';
import Button from '../primitives/Button.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import { DiscordMark, GoogleMark, MARKED_ACTION } from '../auth/providerMarks.jsx';
import CaptchaGate from '../perimeter/CaptchaGate.jsx';
import useHumanCheck, { humanCheckLine } from '../perimeter/useHumanCheck.js';
import {
  INK, SECOND, BODY, sans, SP, swatch } from '../theme.js';
import { BLOT_CLEAR, FS, LINE_FIELD, SHORT_FIELD } from './accountTheme.js';
import Section from './AccountSection.jsx';
import { accountDate } from '../../lib/accountDates.js';

const PROVIDER_LABELS = { google: 'Google', discord: 'Discord', email: 'Email and password' };
// Each with its company's own mark, before its name, as the sign-in form draws them.
const LINKABLE = [
  { provider: 'google', label: 'Google', Mark: GoogleMark },
  { provider: 'discord', label: 'Discord', Mark: DiscordMark },
];

const NOT_LINKED = 'This sign-in method was not linked. Try again.';

/** A field with its name above it, where it stays, and a line under it (NEW WORDS 13, rows 893, 896, 952). */
function PasswordField({ label, help, value, onChange, autoComplete }) {
  const id = useId();
  return (
    <div>
      <span id={id} style={{ display: 'block', fontSize: FS['14'], fontWeight: 700, color: SECOND, fontFamily: sans, marginBottom: SP.xs }}>{label}</span>
      <input aria-labelledby={id} type="password" value={value} onChange={e => onChange(e.target.value)} autoComplete={autoComplete}
        aria-describedby={help ? `${id}-help` : undefined} style={{ ...LINE_FIELD, ...SHORT_FIELD, width: '100%' }} />
      {help && <p id={`${id}-help`} style={{ margin: `${SP.xs}px 0 0`, fontSize: FS['14'], color: BODY, lineHeight: 1.5 }}>{help}</p>}
    </div>
  );
}

function ErrorBanner({ children }) {
  return (
    <div role="alert" style={{ fontSize: FS['14'], color: swatch.danger }}>
      {children}
    </div>
  );
}

function OkBanner({ children }) {
  return (
    <div style={{ fontSize: FS['14'], color: BODY }}>
      {children}
    </div>
  );
}

export default function AccountSecuritySection({ auth, onSignOut }) {
  // Mobile reflow: the description-plus-right-pinned-action rows (2FA, sign-out
  // everywhere) and the linked-accounts rows have no wrap fallback, so a narrow
  // phone squeezes the copy against the button. `actionRow` stacks the action
  // below the text on mobile; desktop keeps the single centred row byte-identical.
  const isMobile = useIsMobile();
  const actionRow = {
    display: 'flex',
    flexDirection: isMobile ? 'column' : 'row',
    alignItems: isMobile ? 'flex-start' : 'center',
    gap: BLOT_CLEAR,
  };
  // ── Change password ───────────────────────────────────────────────────────
  const [pwOpen, setPwOpen] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwBusy, setPwBusy] = useState(false);
  const [pwError, setPwError] = useState(null);
  const [pwDone, setPwDone] = useState(false);

  // ── Reset via email ───────────────────────────────────────────────────────
  const [resetBusy, setResetBusy] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [resetError, setResetError] = useState(null);

  // The check that a person is there (lib/humanCheck.js), one for the two calls of this block that the service checks.
  const check = useHumanCheck();

  // ── Linked accounts ───────────────────────────────────────────────────────
  const [identities, setIdentities] = useState(null); // null = loading
  const [identityBusy, setIdentityBusy] = useState(null); // provider being mutated
  // A provider that refused sends the reader back here with the refusal in the address (rows 892, 929).
  const [identityError, setIdentityError] = useState(() => (authReturnRefusal() ? NOT_LINKED : null));
  const [identitiesFailed, setIdentitiesFailed] = useState(false);

  // ── Sign out everywhere ───────────────────────────────────────────────────
  const [globalBusy, setGlobalBusy] = useState(false);
  const [globalFailed, setGlobalFailed] = useState(false);

  // ── Active session (§7.4, M-9e) ───────────────────────────────────────────
  // The current device + signed-in-at, read from current_account_session (owner-SELECT
  // RLS, 161). Lazy import of fetchActiveSession DIRECTLY — no eager auth.js wrapper
  // (this panel is already on the lazy account route). Fails closed to null.
  const [activeSession, setActiveSession] = useState(null); // {deviceLabel, signedInAt} | null
  const [deviceFallback, setDeviceFallback] = useState(null);

  useEffect(() => {
    let alive = true;
    authService.getIdentities().then((list) => {
      if (alive) setIdentities(Array.isArray(list) ? list : []);
    }).catch(() => { if (alive) setIdentitiesFailed(true); });
    return () => { alive = false; };
  }, []);

  // The refusal is read; the address goes back to this section's own.
  useEffect(() => { if (authReturnRefusal()) replacePath('/account?section=security'); }, []);

  useEffect(() => {
    let alive = true;
    import('../../lib/authSecurity.js')
      .then(async ({ fetchActiveSession, sessionDeviceLabel }) => {
        const s = await fetchActiveSession();
        if (!alive) return;
        setActiveSession(s);
        try { setDeviceFallback(sessionDeviceLabel()); } catch { /* ignore */ }
      })
      .catch(() => { if (alive) setActiveSession(null); });
    return () => { alive = false; };
  }, []);

  const handleChangePassword = async () => {
    setPwError(null);
    setPwDone(false);
    if (!currentPw || !newPw) {
      setPwError(t('errors.pwEnterBoth'));
      return;
    }
    if (newPw.length < PASSWORD_MIN_LENGTH) {
      setPwError(t('errors.pwTooShort')); usedTool('account', 'refused');
      return;
    }
    if (newPw !== confirmPw) {
      setPwError(t('errors.pwMismatch')); usedTool('account', 'refused');
      return;
    }
    setPwBusy(true);
    try {
      await check.run((captchaToken) => authService.changePassword({
        currentPassword: currentPw, newPassword: newPw, ...(captchaToken ? { captchaToken } : {}),
      }));
      setPwDone(true); usedTool('account', 'password_changed');
      setCurrentPw(''); setNewPw(''); setConfirmPw('');
      setPwOpen(false);
    } catch (e) {
      usedTool('account', 'failed'); setPwError(humanCheckLine(e, e?.userMessage || 'Your password was not changed. Try again.'));
    } finally {
      setPwBusy(false);
    }
  };

  const handleResetEmail = async () => {
    if (!auth.user?.email) return;
    setResetBusy(true);
    setResetError(null);
    try {
      await check.run((...token) => authService.resetPassword(auth.user.email, ...token));
      setResetSent(true); usedTool('account', 'reset_link_sent');
    } catch (e) {
      console.error('Reset link failed:', e); usedTool('account', 'failed');
      // Anti-enumeration doesn't apply here: the user is authenticated and the
      // address is their own, so a failure is a genuine one (network, outage,
      // rate limit). Surface it with a retry cue rather than a false "sent".
      setResetError(humanCheckLine(e, t('auth.error.resetFailed')));
    } finally {
      setResetBusy(false);
    }
  };

  const connectedProviders = new Set((identities || []).map(i => i.provider));

  // After an act that was done, a list that does not load is its own failure, never the act's.
  const readIdentities = () => authService.getIdentities()
    .then((list) => { setIdentities(Array.isArray(list) ? list : []); setIdentitiesFailed(false); })
    .catch(() => setIdentitiesFailed(true));

  const handleLink = async (provider) => {
    setIdentityError(null);
    setIdentityBusy(provider);
    try {
      await authService.linkIdentity(provider); usedTool('account', 'way_link_begun');
      // Real mode redirects away; mock mode returns immediately — refresh list.
      await readIdentities();
    } catch (e) {
      setIdentityError(e?.userMessage || NOT_LINKED); usedTool('account', 'failed');
    } finally {
      setIdentityBusy(null);
    }
  };

  const handleUnlink = async (identity) => {
    setIdentityError(null);
    setIdentityBusy(identity.provider);
    try {
      await authService.unlinkIdentity(identity); usedTool('account', 'way_unlinked');
      await readIdentities();
    } catch (e) {
      setIdentityError(e?.userMessage || 'This sign-in method was not unlinked. Try again.'); usedTool('account', 'failed');
    } finally {
      setIdentityBusy(null);
    }
  };

  const handleSignOutEverywhere = async () => {
    let ended = false; setGlobalBusy(true);
    setGlobalFailed(false);
    try {
      await authService.signOutEverywhere(); usedTool('account', 'signed_out_everywhere'); ended = true;
      // Clear local auth state too (same end-state as a normal sign-out).
      if (typeof onSignOut === 'function' && (await onSignOut()) === false) throw new Error('This browser is still signed in.');
    } catch (e) {
      console.error('Sign out everywhere failed:', e); if (!ended) usedTool('account', 'failed');
      setGlobalFailed(true);
      setGlobalBusy(false);
    }
  };

  const onlyOneIdentity = (identities || []).length <= 1;

  return (
    <Section title="Security">
      <div style={{ display: 'flex', flexDirection: 'column', gap: SP.xl }}>

        {/* ── Password ──────────────────────────────────────────────────── */}
        <div>
          <div style={{ fontSize: FS['14'], fontWeight: 700, color: INK }}>
            Password
          </div>
          {pwDone && <div style={{ marginTop: SP.sm }}><OkBanner>Password changed.</OkBanner></div>}
          {resetError && <div style={{ marginTop: SP.sm }}><ErrorBanner>{resetError}</ErrorBanner></div>}
          {!pwOpen ? (
            <div style={{ display: 'flex', gap: BLOT_CLEAR, flexWrap: 'wrap', marginTop: SP.sm }}>
              <Button variant="secondary" size="md" onClick={() => { setPwOpen(true); setPwDone(false); setPwError(null); }}>
                Change password
              </Button>
              <Button variant="secondary" size="md" busy={resetBusy} onClick={handleResetEmail}>
                {resetSent ? 'Reset link sent' : 'Email me a reset link'}
              </Button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm, marginTop: SP.sm }}>
              {pwError && <ErrorBanner>{pwError}</ErrorBanner>}
              <PasswordField label="Current password" value={currentPw} onChange={setCurrentPw} autoComplete="current-password"
                help="If you have never set a password, “Email me a reset link” sets one." />
              <PasswordField label="New password" value={newPw} onChange={setNewPw} autoComplete="new-password" help={t('auth.passwordHelp')} />
              <PasswordField label="Confirm new password" value={confirmPw} onChange={setConfirmPw} autoComplete="new-password" />
              <div style={{ display: 'flex', gap: BLOT_CLEAR, flexWrap: 'wrap' }}>
                <Button variant="primary" size="md" busy={pwBusy} onClick={handleChangePassword}>
                  Save password
                </Button>
                <Button variant="secondary" size="md" disabled={pwBusy} onClick={() => { setPwOpen(false); setPwError(null); setCurrentPw(''); setNewPw(''); setConfirmPw(''); }}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
          <CaptchaGate action="account" check={check} />
          {check.blocked && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: SP.sm, marginTop: SP.sm }}>
              <ErrorBanner>{t('auth.error.humanCheckBlocked')}</ErrorBanner>
              <Button variant="secondary" size="md" onClick={check.retry}>{t('auth.button.tryAgain')}</Button>
            </div>
          )}
        </div>

        {/* ── Linked accounts ───────────────────────────────────────────── */}
        <div>
          <div style={{ fontSize: FS['14'], fontWeight: 700, color: INK }}>
            Sign-in methods
          </div>
          <p style={{ fontSize: FS['14'], color: BODY, margin: `${SP.xs}px 0 ${SP.sm}px`, lineHeight: 1.5 }}>
            Keep at least one sign-in method linked.
          </p>
          {identityError && <div style={{ marginBottom: SP.sm }}><ErrorBanner>{identityError}</ErrorBanner></div>}

          {identitiesFailed ? (
            <div role="alert" style={{ fontSize: FS['14'], color: swatch.danger }}>Your sign-in methods did not load. Reload the page.</div>
          ) : identities === null ? (
            <div style={{ fontSize: FS['14'], color: BODY }}>Loading sign-in methods…</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: SP.xs }}>
              {orderByName(LINKABLE, (p) => p.label).map(({ provider, label, Mark }) => {
                const linked = (identities || []).find(i => i.provider === provider);
                const busy = identityBusy === provider;
                return (
                  <div key={provider} style={{ display: 'flex', alignItems: 'center', gap: SP.md, padding: `${SP.xs}px 0`, flexWrap: isMobile ? 'wrap' : 'nowrap' }}>
                    <span style={{ ...MARKED_ACTION, display: 'flex', alignItems: 'center', flex: isMobile ? '1 1 100%' : 1, fontSize: FS['14'], color: INK, fontWeight: 600 }}><Mark />{label}</span>
                    {linked ? (
                      <>
                        <span style={{ fontSize: FS['14'], color: BODY, fontWeight: 700 }}>
                          Linked
                        </span>
                        <Button
                          variant="secondary" size="md" busy={busy}
                          disabled={onlyOneIdentity}
                          onClick={() => handleUnlink(linked)}
                        >
                          Unlink {label}
                        </Button>
                      </>
                    ) : (
                      <Button variant="secondary" size="md" busy={busy} onClick={() => handleLink(provider)}>
                        Link {label}
                      </Button>
                    )}
                  </div>
                );
              })}
              {connectedProviders.has('email') && (
                <div style={{ display: 'flex', alignItems: 'center', gap: SP.md, padding: `${SP.xs}px 0`, flexWrap: isMobile ? 'wrap' : 'nowrap' }}>
                  <span style={{ flex: isMobile ? '1 1 100%' : 1, fontSize: FS['14'], color: INK, fontWeight: 600 }}>{PROVIDER_LABELS.email}</span>
                  <span style={{ fontSize: FS['14'], color: BODY, fontWeight: 700 }}>Linked</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* RULED-8 SE11: the two-factor block is cut. Nothing stored changes. */}

        {/* ── Active session + sign out everywhere (§7.4, M-9e) ──────────── */}
        <div>
          <div style={actionRow}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: FS['14'], fontWeight: 700, color: INK }}>Where you are signed in</div>
              <div style={{ fontSize: FS['14'], color: INK, marginTop: 2, lineHeight: 1.45 }}>
                {activeSession?.deviceLabel || deviceFallback || 'This device'}
                {accountDate(activeSession?.signedInAt)
                  ? <span style={{ color: BODY }}> · since {accountDate(activeSession?.signedInAt)}</span>
                  : null}
              </div>
              <div style={{ fontSize: FS['14'], color: BODY, marginTop: 2, lineHeight: 1.45 }}>
                One device at a time: signing in on another signs this one out.
              </div>
            </div>
            <div>
              <Button variant="secondary" size="md" busy={globalBusy} onClick={handleSignOutEverywhere}>
                Sign out everywhere
              </Button>
              {globalFailed && (
                <div role="alert" style={{ fontSize: FS['14'], color: swatch.danger, marginTop: SP.xs }}>You were not signed out. Try again.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 29; at the end of the file, so no cited line moves
