/**
 * components/auth/VerifyEmailPage.jsx — the dedicated /verify-email route.
 *
 * This is the landing page for the confirmation link in the sign-up email.
 * The Supabase client parses the token from the URL on load (detectSessionInUrl)
 * and establishes the session, which flips the store's auth tier via the
 * onAuthStateChange listener wired in initAuth (App mounts that on start).
 *
 * So this page is a thin status surface over auth state:
 *   - loading            → "Confirming your email…"
 *   - signed in (≠ anon) → "Email confirmed" then redirect to /forge
 *   - still anon         → link was invalid/expired; offer Sign In
 *
 * It establishes no session itself and reads no token — it only reflects the
 * result, so there's nothing here to spoof or replay.
 */
import { useEffect } from 'react';
import { useStore } from '../../store/index.js';
import { navigate, navigatePath } from '../../hooks/useRoute.js';
import { SheetAlert as Alert } from './sheetControls.jsx';
import Button from '../primitives/Button.jsx';
import SignInSheet from './SignInSheet.jsx';
import { t } from '../../copy/index.js';
import { setViewStateTitle } from '../../lib/seo.js';

export default function VerifyEmailPage() {
  const authTier = useStore(s => s.auth.tier);
  const authLoading = useStore(s => s.auth.loading);

  const confirmed = !authLoading && authTier !== 'anon';

  // The tab says what the heading says, as /confirm-email's does.
  useEffect(() => {
    setViewStateTitle('verify-email', confirmed ? t('auth.verify.confirmedTitle') : null);
  }, [confirmed]);
  useEffect(() => () => setViewStateTitle('verify-email', null), []);

  // Once confirmed, give the user a beat to read the success state, then
  // drop them into the app. Replace (not push) so Back doesn't loop here.
  useEffect(() => {
    if (!confirmed) return undefined;
    const id = setTimeout(() => navigatePath('/forge', { replace: true }), 1600);
    return () => clearTimeout(id);
  }, [confirmed]);

  return (
    // THE SITE GRAMMAR'S SHEET (SITE-PAGE SIGNIN 6, the plate Sign in took, 2026-12-08): SignInSheet in AuthPageShell's
    // place; the notice is SheetAlert. THE NEW LOOK (CURES LOOK 5, unit (l), 2026-12-16): the actions are the house Button
    // as the page not found has it, each at its own width in the centre (`.sg-actions`): the gold blot for "Continue", the
    // sepia blot for "Go to sign in". Words, order and presses as before.
    <SignInSheet title={confirmed ? t('auth.verify.confirmedTitle') : t('auth.verify.title')}>
      <div className="sg-signin-form">
        {authLoading ? (
          <>
            <p role="status" aria-live="polite" className="sg-signin-prose">
              {t('auth.verify.confirming')}
            </p>
          </>
        ) : confirmed ? (
          <>
            <Alert type="success">
              {t('auth.verify.confirmed')}
            </Alert>
            <p className="sg-actions">
              <Button variant="primary" size="lg" onClick={() => navigatePath('/forge', { replace: true })}>
                {t('auth.verify.continue')}
              </Button>
            </p>
          </>
        ) : (
          <>
            <Alert type="error">
              {t('auth.verify.expired')}
            </Alert>
            <p className="sg-actions">
              <Button variant="secondary" size="lg" onClick={() => navigate('signin')}>
                {t('auth.verify.goSignIn')}
              </Button>
            </p>
          </>
        )}
      </div>
    </SignInSheet>
  );
}
