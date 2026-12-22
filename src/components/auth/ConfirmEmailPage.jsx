/**
 * components/auth/ConfirmEmailPage.jsx — the minimal /confirm-email landing.
 *
 * This is where the sign-up confirmation link lands (emailRedirectTo, threaded
 * through supabaseSignUp in lib/auth.js). It is a thin status page over auth
 * state, the twin of /verify-email:
 *
 *   - Supabase's detectSessionInUrl parses the token on load and flips auth state
 *     via the onAuthStateChange listener App wires in initAuth, so THIS tab is the
 *     one that is signed in; no other window signs anyone in,
 *   - once it has, the page says so and leads on to Forge.
 *
 * It establishes no session itself and reads no token directly — it only
 * reflects the result, so there is nothing here to spoof or replay.
 */
import { useEffect } from 'react';
import { useStore } from '../../store/index.js';
import { navigate, navigatePath } from '../../hooks/useRoute.js';
import { SheetAlert as Alert } from './sheetControls.jsx';
import Button from '../primitives/Button.jsx';
import SignInSheet from './SignInSheet.jsx';
import { t } from '../../copy/index.js';
import { setViewStateTitle } from '../../lib/seo.js';

export default function ConfirmEmailPage() {
  const authTier = useStore(s => s.auth.tier);
  const authLoading = useStore(s => s.auth.loading);

  const confirmed = !authLoading && authTier !== 'anon';

  // ⛔ THE TAB SAYS WHAT THE HEADING SAYS (P30, 2026-12-06): the route opens titled
  // "Verify your email" and the page names "Email confirmed" once it is;
  // tests/ui/routeTitleContract.test.jsx.
  useEffect(() => {
    setViewStateTitle('confirm-email', confirmed ? t('auth.confirm.title') : null);
  }, [confirmed]);
  useEffect(() => () => setViewStateTitle('confirm-email', null), []);

  // ⛔ THE HEADING FOLLOWS THE PAGE (P7, 2026-12-06). It read "Email confirmed" over
  // "We could not confirm this link". Until the confirmation has landed the card
  // carries the family's heading for this step, the one /verify-email prints;
  // tests/ui/confirmEmailHeadingContract.test.jsx.
  return (
    // THE SITE GRAMMAR'S SHEET (SITE-PAGE SIGNIN 6, the plate Sign in took, 2026-12-08): SignInSheet in AuthPageShell's
    // place, the heading by the phase as before; the notice is SheetAlert. THE NEW LOOK (CURES LOOK 5, unit (l),
    // 2026-12-16): the actions are the house Button as the page not found has it, each at its own width in the centre
    // (`.sg-actions`): the gold blot for "Go to Forge", the sepia blot for "Sign in".
    <SignInSheet title={confirmed ? t('auth.confirm.title') : t('auth.verify.title')}>
      <div className="sg-signin-form">
        {authLoading ? (
          <>
            <p role="status" aria-live="polite" className="sg-signin-prose">
              {t('auth.confirm.confirming')}
            </p>
          </>
        ) : confirmed ? (
          <>
            <Alert type="success">
              {t('auth.confirm.confirmed')}
            </Alert>
            <p className="sg-actions">
              <Button variant="primary" size="lg" onClick={() => navigatePath('/forge', { replace: true })}>
                {t('auth.confirm.continue')}
              </Button>
            </p>
          </>
        ) : (
          <>
            <Alert type="error">
              {t('auth.confirm.failed')}
            </Alert>
            <p className="sg-actions">
              <Button variant="secondary" size="lg" onClick={() => navigate('signin')}>
                {t('auth.confirm.goSignIn')}
              </Button>
            </p>
          </>
        )}
      </div>
    </SignInSheet>
  );
}
