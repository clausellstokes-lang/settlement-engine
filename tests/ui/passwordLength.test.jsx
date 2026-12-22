/** @vitest-environment jsdom */
/**
 * passwordLength.test.jsx: ONE LENGTH FOR A PASSWORD (MEND 2 (J), HELD: the sign-in).
 * An account was made, and a password reset, at six characters; the Account page asked for eight. It is eight in all three, by one
 * constant and one line. Signing in asks nothing of a password's length: an older, shorter one works as before.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const calls = vi.hoisted(() => ({ authSignUp: vi.fn(async () => ({ needsVerification: true })), authSignIn: vi.fn(async () => {}),
  authUpdatePassword: vi.fn(async () => {}), authSignOut: vi.fn(async () => {}), changePassword: vi.fn(async () => {}) }));
vi.mock('../../src/store/index.js', () => {
  const state = { ...calls, authMagicLink: vi.fn(), authOAuth: vi.fn() };
  const useStore = (/** @type {any} */ sel) => sel(state);
  useStore.getState = () => state; useStore.subscribe = () => () => {};
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: false, supabase: null, hasActiveRecoveryFlow: () => false, consumeRecoveryFlow: () => {} }));
vi.mock('../../src/lib/flags.js', () => ({ flag: () => false }));
vi.mock('../../src/hooks/useRoute.js', () => ({ navigate: vi.fn() }));
vi.mock('../../src/lib/auth.js', () => ({ auth: { changePassword: calls.changePassword, getIdentities: async () => [], resetPassword: vi.fn() } }));

import AuthPanel from '../../src/components/auth/AuthPanel.jsx';
import SetNewPasswordPage from '../../src/components/auth/SetNewPasswordPage.jsx';
import AccountSecuritySection from '../../src/components/account/AccountSecuritySection.jsx';
import { t } from '../../src/copy/index.js';

const SEVEN = 'seven77';
const EIGHT = 'eight888';
const LINE = 'Your password must be at least eight characters.';
const fill = (/** @type {any} */ el, /** @type {string} */ value) => fireEvent.change(el, { target: { value } });
/** The form's own press, not the tab that reads the same. */
const act = (/** @type {string} */ words) => fireEvent.click(/** @type {HTMLElement} */ (screen.getAllByRole('button', { name: words }).find((b) => !b.hasAttribute('aria-pressed'))));

const FORMS = /** @type {[string, (pw: string) => void, () => any][]} */ ([
  ['an account is made', (pw) => {
    render(<AuthPanel initialMode="signup" />);
    fill(screen.getByLabelText(t('auth.placeholder.email')), 'gm@example.test');
    fill(screen.getByLabelText(t('auth.placeholder.password')), pw);
    fill(screen.getByLabelText(t('auth.placeholder.confirmPassword')), pw);
    act(t('auth.button.createAcct'));
  }, () => calls.authSignUp],
  ['a password is reset', (pw) => {
    render(<SetNewPasswordPage />);
    for (const name of ['New password', 'Confirm new password']) fill(screen.getByLabelText(name, { selector: 'input' }), pw);
    act('Set password');
  }, () => calls.authUpdatePassword],
  ['a password is changed on the Account page', (pw) => {
    render(<AccountSecuritySection auth={{ user: { id: 'u1', email: 'gm@example.test' } }} onSignOut={() => {}} />);
    fireEvent.click(screen.getByText('Change password'));
    fill(screen.getByLabelText('Current password'), 'old');
    fill(screen.getByLabelText('New password'), pw);
    fill(screen.getByLabelText('Confirm new password'), pw);
    fireEvent.click(screen.getByText('Save password'));
  }, () => calls.changePassword],
]);

beforeEach(() => { for (const f of Object.values(calls)) f.mockClear(); });
afterEach(cleanup);

describe('eight characters wherever a password is set', () => {
  for (const [where, submit, call] of FORMS) {
    test(`where ${where}: seven refused with the one line, eight taken`, async () => {
      submit(SEVEN);
      expect(await screen.findByText(LINE)).toBeTruthy();
      expect(call()).not.toHaveBeenCalled();
      cleanup();
      submit(EIGHT);
      await waitFor(() => expect(call()).toHaveBeenCalledTimes(1));
      expect(screen.queryByText(LINE)).toBeNull(); // anchored: the call went out just above
    });
  }
});

test('signing in with an older, shorter password works as before', async () => {
  render(<AuthPanel initialMode="signin" />);
  fill(screen.getByLabelText(t('auth.placeholder.email')), 'gm@example.test');
  fill(screen.getByLabelText(t('auth.placeholder.password')), 'old666');
  act(t('auth.button.signIn'));
  await waitFor(() => expect(calls.authSignIn).toHaveBeenCalledTimes(1));
  expect(calls.authSignIn.mock.calls[0].slice(0, 2)).toEqual(['gm@example.test', 'old666']);
  expect(screen.queryByText(LINE)).toBeNull(); // anchored: the sign-in went out just above
});
