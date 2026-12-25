/**
 * @vitest-environment jsdom
 *
 * tests/ui/accountW4d.test.jsx — W4d Account wiring lock-in.
 *
 * Pins two load-bearing wire-ups of the Account reunification (the third, the export and the import
 * of the account's file, went with that file on 2026-12-25):
 *   1. Security section renders and routes through the lib/auth.js methods
 *      (getIdentities on mount, changePassword on submit, signOutEverywhere).
 *   2. OUR per-category email opt-out (migration 126) still renders — the
 *      OURS-ahead feature the reorg must preserve inside the new IA.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, screen, fireEvent, waitFor } from '@testing-library/react';

afterEach(cleanup);

// ── lib/auth.js — the Security section calls these directly ──────────────────
const authMock = {
  getIdentities: vi.fn().mockResolvedValue([{ provider: 'email', identity_id: 'e', email: 'x@y.z' }]),
  changePassword: vi.fn().mockResolvedValue(undefined),
  signOutEverywhere: vi.fn().mockResolvedValue(undefined),
  resetPassword: vi.fn().mockResolvedValue(undefined),
  linkIdentity: vi.fn().mockResolvedValue(undefined),
  unlinkIdentity: vi.fn().mockResolvedValue(undefined),
  getAccountNumber: vi.fn().mockResolvedValue('SF-TEST01'),
};
vi.mock('../../src/lib/auth.js', () => ({ auth: authMock }));

// ── lib/emailPreferences.js — the per-category opt-out (migration 126) ───────
vi.mock('../../src/lib/emailPreferences.js', () => ({
  EMAIL_CATEGORIES: [
    { id: 'product_updates', label: 'Product updates', description: 'Feature notes.' },
    { id: 'referral', label: 'Referral rewards', description: 'Reward notices.' },
    { id: 'lifecycle', label: 'Realm activity', description: 'Nudges.' },
  ],
  getMyEmailPreferences: vi.fn().mockResolvedValue({ product_updates: true, referral: true, lifecycle: true }),
  setMyEmailPreference: vi.fn().mockResolvedValue(undefined),
}));

const storeState = {
  savedSettlements: [],
  campaigns: [],
  auth: { user: { email: 'x@y.z' } },
};
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.getState = () => storeState;
  useStore.subscribe = () => () => {};
  return { useStore };
});

describe('W4d — Security section wires the auth methods', () => {
  test('loads identities on mount and renders the core controls', async () => {
    const AccountSecuritySection = (await import('../../src/components/account/AccountSecuritySection.jsx')).default;
    render(<AccountSecuritySection auth={{ user: { email: 'x@y.z' } }} onSignOut={vi.fn()} />);

    await waitFor(() => expect(authMock.getIdentities).toHaveBeenCalled());
    expect(screen.getByText('Security')).toBeTruthy();
    expect(screen.getByText('Sign-in methods')).toBeTruthy();
    // M-9e (§7.4): the sign-out-everywhere control now lives in the "Where you are signed in"
    // panel (device + signed-in-at), with the "Sign out all" button relocated beside it
    // (asserted by the next test). The standalone "Sign out everywhere" heading is gone.
    expect(screen.getByText('Where you are signed in')).toBeTruthy();
  });

  test('"Sign out everywhere" calls signOutEverywhere', async () => {
    const AccountSecuritySection = (await import('../../src/components/account/AccountSecuritySection.jsx')).default;
    const onSignOut = vi.fn();
    render(<AccountSecuritySection auth={{ user: { email: 'x@y.z' } }} onSignOut={onSignOut} />);

    fireEvent.click(screen.getByRole('button', { name: /^sign out everywhere$/i }));
    await waitFor(() => expect(authMock.signOutEverywhere).toHaveBeenCalled());
  });

  test('change-password flow calls changePassword with the entered values', async () => {
    const AccountSecuritySection = (await import('../../src/components/account/AccountSecuritySection.jsx')).default;
    render(<AccountSecuritySection auth={{ user: { email: 'x@y.z' } }} onSignOut={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: /^change password$/i }));
    fireEvent.change(screen.getByLabelText('Current password'), { target: { value: 'oldpass12' } });
    fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'newpass12' } });
    fireEvent.change(screen.getByLabelText('Confirm new password'), { target: { value: 'newpass12' } });
    fireEvent.click(screen.getByRole('button', { name: /save password/i }));

    await waitFor(() => expect(authMock.changePassword).toHaveBeenCalledWith({
      currentPassword: 'oldpass12', newPassword: 'newpass12',
    }));
  });
});

describe('W4d — per-category email opt-out preserved (OURS-ahead, migration 126)', () => {
  test('AccountEmailPreferencesSection still renders its category toggles', async () => {
    const AccountEmailPreferencesSection = (await import('../../src/components/account/AccountEmailPreferencesSection.jsx')).default;
    render(<AccountEmailPreferencesSection />);

    expect(screen.getByRole('heading', { name: 'Preferences' })).toBeTruthy();
    // The three opt-out categories render once the async load resolves.
    expect(await screen.findByText('Product updates')).toBeTruthy();
    expect(screen.getByText('Referral rewards')).toBeTruthy();
    expect(screen.getByText('Realm activity')).toBeTruthy();
  });
});
