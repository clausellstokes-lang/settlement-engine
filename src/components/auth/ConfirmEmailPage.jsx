/**
 * components/auth/ConfirmEmailPage.jsx — the minimal /confirm-email landing.
 *
 * This is where the sign-up confirmation link lands (emailRedirectTo, threaded
 * through supabaseSignUp in lib/auth.js). It is DELIBERATELY a dead-end status
 * page, NOT the app: the ORIGINAL signup window is the one that signs the user
 * in (it polls signInWithPassword and succeeds the instant this link is
 * clicked). So all this page does is:
 *
 *   - reflect that the confirmation was processed (Supabase's detectSessionInUrl
 *     parses the token on load and flips auth state via the onAuthStateChange
 *     listener App wires in initAuth),
 *   - tell the user their original window is signing them in, and they can close
 *     this tab,
 *   - offer a best-effort "close this tab" — honest that browsers block scripts
 *     from closing tabs the user opened, so it may no-op.
 *
 * It establishes no session itself and reads no token directly — it only
 * reflects the result, so there is nothing here to spoof or replay. It never
 * navigates into the app (that would race the original window's auto-login).
 */
import { useEffect } from 'react';
import { useStore } from '../../store/index.js';
import { navigate } from '../../hooks/useRoute.js';
import { SheetButton as Button, SheetAlert as Alert } from './sheetControls.jsx';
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

  // Best-effort tab close. Browsers only honour window.close() for windows a
  // script actually opened (not user-typed/navigated tabs), so this commonly
  // no-ops — the copy below sets that expectation honestly.
  const closeTab = () => {
    try { window.close(); } catch { /* blocked by the browser — expected */ }
  };

  // ⛔ THE HEADING FOLLOWS THE PAGE (P7, 2026-12-06). It read "Email confirmed" over
  // "We could not confirm this link". Until the confirmation has landed the card
  // carries the family's heading for this step, the one /verify-email prints;
  // tests/ui/confirmEmailHeadingContract.test.jsx.
  return (
    // THE SITE GRAMMAR'S SHEET (SITE-PAGE SIGNIN 6, the plate Sign in took, 2026-12-08): SignInSheet in AuthPageShell's
    // place, the heading by the phase as before; the page is no one else's, so each control is its twin in
    // sheetControls.jsx (the notice SheetAlert, the gold "Close this tab" SheetButton, the ghost "Go to sign in"
    // SheetButton's ghost); the note under the close button is the grammar's help line. Words, order and presses as before.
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
            <Button onClick={closeTab}>
              {t('auth.confirm.closeTab')}
            </Button>
            <p className="sg-help-line">
              {t('auth.confirm.closeNote')}
            </p>
          </>
        ) : (
          <>
            <Alert type="error">
              {t('auth.confirm.failed')}
            </Alert>
            <Button variant="ghost" onClick={() => navigate('signin')}>
              {t('auth.confirm.goSignIn')}
            </Button>
          </>
        )}
      </div>
    </SignInSheet>
  );
}
