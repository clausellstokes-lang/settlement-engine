/**
 * @vitest-environment jsdom
 *
 * tests/ui/routeTitleContract.test.jsx — Create and the sign-in family title the tab
 * with the page's own heading, in the heading's own case (P30, the sixteenth chair's
 * site-defects lane A, 2026-12-06).
 *
 * Measured on the e2e build, 1440: /create was titled with the bare site name
 * "SettlementForge". Its first screen is headed per visitor (the landing's line signed
 * out, "Welcome back, <name>." signed in); the heading that names the page, "Create a
 * settlement" (generate.introTitle), prints over the configuration once a mode is
 * chosen, and that is the title now. The sign-in family
 * was titled in Title Case words its pages do not print ("Sign In" over "Welcome
 * back", "Create Your Account" over "Create your account", "Reset Password" over
 * "Reset your password", "Set a New Password", "Verify Your Email", and "Email
 * Confirmed" over "Verify your email" while the link was still being checked). The
 * harness mounts each page the way App does (the page's effects first, then App's
 * per-route head), so the title read here is the one a visitor's tab shows.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { useEffect } from 'react';
import { render, cleanup, screen } from '@testing-library/react';

vi.mock('../../src/hooks/useRoute.js', () => ({ navigate: vi.fn(), navigatePath: vi.fn() }));

import { useStore } from '../../src/store/index.js';
import { t } from '../../src/copy/index.js';
import { applyDocumentHead } from '../../src/lib/seo.js';
import { titleForView } from '../../src/lib/routes.js';
import SignInPage from '../../src/components/auth/SignInPage.jsx';
import RegisterPage from '../../src/components/auth/RegisterPage.jsx';
import ResetPasswordPage from '../../src/components/auth/ResetPasswordPage.jsx';
import SetNewPasswordPage from '../../src/components/auth/SetNewPasswordPage.jsx';
import VerifyEmailPage from '../../src/components/auth/VerifyEmailPage.jsx';
import ConfirmEmailPage from '../../src/components/auth/ConfirmEmailPage.jsx';

afterEach(() => { cleanup(); vi.clearAllMocks(); });

function asApp(view, Page) {
  function AsApp() {
    useEffect(() => { applyDocumentHead(view, {}); }, []);
    return <Page />;
  }
  render(<AsApp />);
  return screen.getByRole('heading', { level: 1 }).textContent;
}

const SIGNED_OUT = { loading: false, tier: 'anon', user: null };

describe('each route of the sign-in family is titled by its own heading (P30)', () => {
  test('register, reset, set a new password and verify are each titled by their heading', () => {
    const pages = [
      ['register', RegisterPage],
      ['reset-password', ResetPasswordPage],
      ['set-new-password', SetNewPasswordPage],
      ['verify-email', VerifyEmailPage],
    ];
    for (const [view, Page] of pages) {
      useStore.setState((s) => ({ auth: { ...s.auth, ...SIGNED_OUT } }));
      const heading = asApp(view, Page);
      expect(document.title, view).toBe(`${heading} · SettlementForge`);
      cleanup();
    }
  });

  // The title names the page; where the heading is a greeting ("Welcome back"), the title
  // names the function instead (the chair's amend, 2026-12-06).
  test('sign in, whose heading is a greeting, is titled by its function', () => {
    useStore.setState((s) => ({ auth: { ...s.auth, ...SIGNED_OUT } }));
    expect(asApp('signin', SignInPage)).toBe('Welcome back');
    expect(document.title).toBe('Sign in · SettlementForge');
  });

  test('a confirmation link still being checked is not titled confirmed', () => {
    useStore.setState((s) => ({ auth: { ...s.auth, loading: true, tier: 'anon', user: null } }));
    const heading = asApp('confirm-email', ConfirmEmailPage);
    expect(heading).toBe('Verify your email');
    expect(document.title).toBe(`${heading} · SettlementForge`);
  });

  test('a confirmed link is titled by its heading, "Email confirmed"', () => {
    useStore.setState((s) => ({ auth: { ...s.auth, loading: false, tier: 'free', user: { id: 'u1', email: 'gm@example.test' } } }));
    const heading = asApp('confirm-email', ConfirmEmailPage);
    expect(heading).toBe('Email confirmed');
    expect(document.title).toBe(`${heading} · SettlementForge`);
  });
});

describe('Create is titled by its own heading, not the bare site name (P30)', () => {
  test('the title is the heading Create prints', () => {
    expect(titleForView('generate')).toBe(`${t('generate.introTitle')} · SettlementForge`);
  });
});
