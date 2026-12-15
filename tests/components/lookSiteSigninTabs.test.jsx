/** @vitest-environment jsdom */
/**
 * lookSiteSigninTabs.test.jsx (LOOK SITE 4, find (d); the roadmap's section 6.4 cure 4): THE SIGN-IN'S TWO TABS IN
 * SENTENCE CASE. FOR THE OWNER'S VETO.
 *
 * Old: "Sign In" and "Create Account". New: "Sign in" and "Create account"; their spoken names follow (a tab's name is
 * its text). Nothing else of the sign-in moves: the tabs' handler, pressed state, place and order, and the form's own
 * actions ("Sign in", "Create account"), which now read as the tab beside them does; a tab is told apart from the
 * action by its pressed state. The header's own "Sign In" is not touched.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const storeState = {
  auth: { tier: 'anon', loading: false },
  authSignUp: vi.fn(), authSignIn: vi.fn(), authResetPassword: vi.fn(), authMagicLink: vi.fn(), authOAuth: vi.fn(),
  authSetSecurityAnswers: vi.fn(), authRecoveryLookup: vi.fn(), authRecoveryVerify: vi.fn(),
};
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: true }));
vi.mock('../../src/hooks/useRoute.js', () => ({ navigate: vi.fn(), navigatePath: vi.fn() }));

import AuthPanel from '../../src/components/auth/AuthPanel.jsx';

afterEach(cleanup);

describe('the sign-in\'s two tabs read in sentence case', () => {
  test('"Sign in" and "Create account", named so; a press moves between the two forms', () => {
    render(<AuthPanel initialMode="signin" onAuthed={() => {}} />);
    const signIn = screen.getByRole('button', { name: 'Sign in', pressed: true });
    const create = screen.getByRole('button', { name: 'Create account', pressed: false });
    expect(signIn.textContent).toBe('Sign in');
    expect(create.textContent).toBe('Create account');
    // anchored: the old title-case words are read from the same two tabs found by name on the lines above.
    expect([signIn.textContent, create.textContent]).not.toContain('Sign In');
    fireEvent.click(create);
    expect(screen.getByRole('button', { name: 'Create account', pressed: true })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Sign in', pressed: false })).toBeTruthy();
  });
});
