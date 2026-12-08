/**
 * components/auth/RegisterPage.jsx — the dedicated /register route.
 *
 * Sign-up twin of SignInPage. AuthPanel starts in 'signup' mode with tabs
 * hidden; if the project requires email confirmation the panel flips to its
 * inline "check your inbox" view (no route change). If sign-up returns a live
 * session (confirmation disabled), onAuthed + the authTier effect redirect to
 * ?next= / /create, same as sign-in.
 */
import { useEffect } from 'react';
import { useStore } from '../../store/index.js';
import { navigate, navigatePath } from '../../hooks/useRoute.js';
import { viewToPath } from '../../lib/routes.js';
import AuthPanel, { AUTH_MODE_VIEW } from './AuthPanel.jsx';
import { FooterLink } from './authUI.jsx';
import SignInSheet from './SignInSheet.jsx';

function readNext() {
  if (typeof window === 'undefined') return '/create';
  return new URLSearchParams(window.location.search).get('next') || '/create';
}

export default function RegisterPage() {
  const authTier = useStore(s => s.auth.tier);
  const authLoading = useStore(s => s.auth.loading);

  useEffect(() => {
    if (!authLoading && authTier !== 'anon') {
      navigatePath(readNext(), { replace: true });
    }
  }, [authTier, authLoading]);

  const goNext = () => navigatePath(readNext(), { replace: true });
  const goMode = (mode) => navigate(AUTH_MODE_VIEW[mode] || 'signin');

  return (
    // THE SITE GRAMMAR'S SHEET (SITE-PAGE SIGNIN 4, the plate Sign in took, 2026-12-08): SignInSheet in AuthPageShell's
    // place and AuthPanel's `sheet` drawing. The words, the fields, their order and every press are as before.
    <SignInSheet
      title="Create your account"
      // ⛔ NO `subtitle` HERE, for the reason SignInPage records: AuthPanel renders
      // auth.signupSubtitle itself, one line below this card header, so passing the
      // same token to the shell printed it twice on every visit to /register. P11's
      // point was that both surfaces read from ONE token rather than a hand-written
      // twin, and they still do — through the panel, once.
      footer={
        <>
          Already have an account?{' '}
          <FooterLink
            href={viewToPath('signin')}
            onClick={(e) => { e.preventDefault(); navigate('signin'); }}
          >
            Sign in
          </FooterLink>
        </>
      }
    >
      <AuthPanel
        initialMode="signup"
        showTabs={false}
        sheet
        onAuthed={goNext}
        onModeChange={goMode}
      />
    </SignInSheet>
  );
}
