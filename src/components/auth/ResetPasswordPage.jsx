/**
 * components/auth/ResetPasswordPage.jsx — the dedicated /reset-password route.
 *
 * Wraps AuthPanel in 'reset' mode: collect an email, fire the reset link,
 * show the "check your email" confirmation. No post-auth redirect here — the
 * actual password change happens on the Supabase-hosted recovery link, not on
 * this request form. A "Back to sign in" affordance lives inside AuthPanel;
 * the footer offers the same as a crawlable link.
 */
import { navigate } from '../../hooks/useRoute.js';
import { viewToPath } from '../../lib/routes.js';
import { t } from '../../copy/index.js';
import AuthPanel, { AUTH_MODE_VIEW } from './AuthPanel.jsx';
import { FooterLink } from './authUI.jsx';
import SignInSheet from './SignInSheet.jsx';

export default function ResetPasswordPage() {
  const goMode = (mode) => navigate(AUTH_MODE_VIEW[mode] || 'signin');

  return (
    // THE SITE GRAMMAR'S SHEET (SITE-PAGE SIGNIN 5, the plate Sign in took, 2026-12-08): SignInSheet in AuthPageShell's
    // place, the subtitle its deck, and the `sheet` drawing through AuthPanel to ForgotPasswordFlow. The words, the
    // fields, their order and every press are as before.
    <SignInSheet
      title="Reset your password"
      subtitle={t('auth.resetPageSubtitle')}
      footer={
        <>
          Remembered it?{' '}
          <FooterLink
            href={viewToPath('signin')}
            onClick={(e) => { e.preventDefault(); navigate('signin'); }}
          >
            {t('auth.button.backToSignIn')}
          </FooterLink>
        </>
      }
    >
      <AuthPanel
        initialMode="reset"
        showTabs={false}
        sheet
        onModeChange={goMode}
      />
    </SignInSheet>
  );
}
