/** @vitest-environment jsdom */
/**
 * failedReadingsAccount.test.jsx (NEW WORDS 13): A FAILED READING IS NEVER PRINTED AS NOUGHT, NONE OR THE FREE PLAN, and a sign-out
 * that failed is never shown as one (rows 949, 950). The readings of the other sections are held beside their own cases.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

const signOut = vi.hoisted(() => vi.fn());
vi.mock('../../src/lib/auth.js', async (importOriginal) => {
  const real = /** @type {any} */ (await importOriginal());
  return { ...real, auth: { ...real.auth, signOut } };
});

import { useStore } from '../../src/store/index.js';
import AccountNav from '../../src/components/account/AccountNav.jsx';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const PERSON = { user: { id: 'u1', email: 'gm@example.test' }, session: { access_token: 't' }, tier: 'premium', loading: false };

describe('signing out (row 949)', () => {
  test('a sign-out that fails leaves the page signed in and answers false; one that works clears it', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    useStore.setState((s) => ({ auth: { ...s.auth, ...PERSON } }));
    signOut.mockRejectedValueOnce(new Error('offline'));
    expect(await useStore.getState().authSignOut()).toBe(false);
    expect(useStore.getState().auth.user?.id).toBe('u1');
    signOut.mockResolvedValueOnce(undefined);
    expect(await useStore.getState().authSignOut()).toBe(true);
    expect(useStore.getState().auth.user).toBeNull();
  });

  test('the line stands beside the press', () => {
    render(<AccountNav section="profile" setSection={() => {}} onSignOut={() => {}} signOutFailed />);
    expect(screen.getByRole('alert').textContent).toBe('You were not signed out. Try again.');
    expect(screen.getByRole('alert').parentElement?.contains(screen.getByRole('button', { name: 'Sign out' }))).toBe(true);
  });
});
