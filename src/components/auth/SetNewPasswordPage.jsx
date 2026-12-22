/**
 * components/auth/SetNewPasswordPage.jsx — the /set-new-password landing.
 *
 * Where the recovery email link (minted by the auth-recovery edge function,
 * redirectTo = this page) lands. The Supabase client is created with
 * detectSessionInUrl:true, so on load it parses the recovery token out of the
 * URL and fires a 'PASSWORD_RECOVERY' auth event, establishing a short-lived
 * recovery session. With that session active we show a "set a new password"
 * form (new + confirm) → authUpdatePassword (updateUser({ password })) → on
 * success the page says so, signs the reset link's session out and goes to the sign-in.
 *
 * Authorization rests on the PASSWORD_RECOVERY event alone (latched at client
 * creation in supabase.js so a pre-mount firing is not lost). A URL marker such
 * as 'type=recovery' is forgeable and is never trusted.
 *
 * Two states:
 *   - recovery event observed → the completion form.
 *   - no recovery event (someone opened the page directly, or forged a marker)
 *     → a calm fallback that points them at the email-link reset request, so the
 *     page is never a dead end.
 *
 * The recovery session IS the proof of identity (it came from a link mailed to
 * the account's own address on a correct security answer), so there is no
 * current-password re-auth gate here — that gate is for an already-signed-in
 * user changing their password from Account.
 *
 * Conventions: calm voice via the copy registry, no icons beyond the loading
 * spinner shared with the confirm page, theme tokens, every control labelled,
 * no raw button elements, under the 600-line ratchet.
 */
import { useEffect, useState } from 'react';
import { useStore } from '../../store/index.js';
import { navigate } from '../../hooks/useRoute.js';
import { viewToPath } from '../../lib/routes.js';
import { PASSWORD_MIN_LENGTH, isSamePasswordError } from '../../lib/passwordRule.js';
import { supabase, isConfigured, hasActiveRecoveryFlow, consumeRecoveryFlow } from '../../lib/supabase.js';
import { t } from '../../copy/index.js';
import { FooterLink } from './authUI.jsx';
import { SheetInput as Input, SheetAlert as Alert } from './sheetControls.jsx';
import Button from '../primitives/Button.jsx';
import SignInSheet from './SignInSheet.jsx';
import { notePasswordSet } from './passwordSetNotice.js';

export default function SetNewPasswordPage() {
  const authUpdatePassword = useStore(s => s.authUpdatePassword);
  const authSignOut = useStore(s => s.authSignOut);

  // 'checking' until we know whether a recovery session is present, then
  // 'ready' (show the form) or 'no-session' (show the fallback). In mock /
  // unconfigured mode there is no real token to parse, so we start 'ready'
  // (the lazy initializer keeps this out of the effect — no cascading render).
  const [phase, setPhase] = useState(() => (!isConfigured || !supabase ? 'ready' : 'checking'));
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  // Authorize ONLY on a genuine PASSWORD_RECOVERY signal — never on a bare
  // session. An ordinary logged-in (or stolen) session reaching this page must
  // NOT be able to rotate the password without the current-password re-auth the
  // Account security panel requires. A URL marker like 'type=recovery' is
  // forgeable (any user can append it), so it is NOT an authorization source.
  // The only accepted signals are:
  //   • a live PASSWORD_RECOVERY event on this subscription, or
  //   • hasActiveRecoveryFlow() — the same event already latched at client
  //     creation, which covers the race where detectSessionInUrl fired the
  //     event before this page mounted and subscribed.
  // A SIGNED_IN event or a getSession() session is NOT accepted.
  useEffect(() => {
    // Mock / unconfigured: no real recovery token to parse (phase already
    // initialized to 'ready'); nothing to subscribe to.
    if (!isConfigured || !supabase) return undefined;

    let active = true;
    let authorized = false;
    const authorize = () => {
      authorized = true;
      consumeRecoveryFlow(); // one-shot: don't let the flag authorize a later session
      if (active) setPhase('ready');
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') authorize();
    });

    // The event may have already fired (and latched) during detectSessionInUrl's
    // async hash parse, before we subscribed. Honour that latch synchronously.
    if (hasActiveRecoveryFlow()) authorize();
    else {
      // Give the event a brief moment to arrive (it may fire just after mount),
      // then conclude no-session. LATCH: once authorized, this can never
      // downgrade — a late no-session conclusion must not undo a real recovery.
      setTimeout(() => {
        if (active && !authorized) setPhase('no-session');
      }, 1200);
    }

    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  const handleSubmit = async () => {
    if (!password) { setError(t('auth.error.passwordRequired')); return; }
    if (password.length < PASSWORD_MIN_LENGTH) { setError(t('auth.error.passwordTooShort')); return; }
    if (password !== confirm) { setError(t('auth.error.passwordMismatch')); return; }
    setError(null);
    setLoading(true);
    try {
      await authUpdatePassword(password);
      setDone(true);
      // THE OWNER'S WORD (2026-12-09; SITE-PAGE SIGNIN 9): once the password is set, the person goes to the sign-in. A
      // beat lets the success line read; then the reset link's session is ended by the site's own sign-out (the
      // store's authSignOut, called as the Account page calls it), and the sign-in is reached as "Back to sign in"
      // goes, the line that the password is set carried in memory alone (passwordSetNotice.js).
      setTimeout(async () => {
        // Only a session that is truly ended goes to a sign-in that says "Sign in with the new one".
        if ((await authSignOut?.()) !== false) notePasswordSet();
        navigate('signin');
      }, 1500);
    } catch (e) {
      // The service says which of the two it is: a password the account already has, or a link that no longer works.
      console.error('Set password failed:', e);
      setError(t(isSamePasswordError(e) ? 'auth.error.samePassword' : 'auth.setNew.failed'));
    } finally {
      setLoading(false);
    }
  };

  const onEnter = (e) => { if (e.key === 'Enter') handleSubmit(); };

  return (
    // THE SITE GRAMMAR'S SHEET (SITE-PAGE SIGNIN 5, the plate Sign in took, 2026-12-08): SignInSheet in AuthPageShell's
    // place, no deck (the plain surface's S14). THE NEW LOOK (CURES LOOK 5, unit (l), the owner's word of 2026-12-16): the
    // fields are underlines and their "Show" a quiet word (SheetInput's `quiet`, which the pop-up never passes); the
    // actions are the house Button as the page not found has it, each at its own width in the centre (`.sg-actions`):
    // the gold blot for "Set password", the sepia blot for "Reset password". Words, fields, order, presses as before.
    <SignInSheet
      title={t('auth.setNew.title')}
      footer={
        <FooterLink
          href={viewToPath('signin')}
          onClick={(e) => { e.preventDefault(); navigate('signin'); }}
        >
          {t('auth.button.backToSignIn')}
        </FooterLink>
      }
    >
      {phase === 'checking' && (
        <div className="sg-signin-form">
          <p role="status" aria-live="polite" className="sg-signin-prose">
            {t('auth.setNew.checking')}
          </p>
        </div>
      )}

      {phase === 'ready' && !done && (
        <div className="sg-signin-form">
          {error && <Alert type="error">{error}</Alert>}
          <Input
            type="password"
            label={t('auth.setNew.newLabel')}
            help={t('auth.passwordHelp')}
            value={password}
            onChange={setPassword}
            onKeyDown={onEnter}
            quiet
          />
          <Input
            type="password"
            label={t('auth.setNew.confirmLabel')}
            value={confirm}
            onChange={setConfirm}
            onKeyDown={onEnter}
            quiet
          />
          <p className="sg-actions">
            <Button variant="primary" size="lg" onClick={handleSubmit} disabled={loading}>
              {loading ? t('auth.button.settingPassword') : t('auth.setNew.submit')}
            </Button>
          </p>
        </div>
      )}

      {phase === 'ready' && done && (
        <Alert type="success">{t('auth.setNew.success')}</Alert>
      )}

      {phase === 'no-session' && (
        <div className="sg-signin-form">
          <p className="sg-signin-prose">
            {t('auth.setNew.requestProse')}
          </p>
          <p className="sg-actions">
            <Button variant="secondary" size="lg" onClick={() => navigate('reset-password')}>
              {t('auth.setNew.requestLink')}
            </Button>
          </p>
        </div>
      )}
    </SignInSheet>
  );
}
