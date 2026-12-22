/**
 * @vitest-environment jsdom
 *
 * tests/ui/accountSecuritySection.test.jsx — Phase A2 Login & Security UI.
 *
 * Pins the security-sensitive UI behaviours against a mocked auth service:
 *   • Change password calls changePassword with the current + new password
 *     (re-auth + confirmation), only after the confirm field matches.
 *   • A mismatched confirmation is blocked client-side (no service call).
 *   • Sign-in methods list renders the loaded identities; Link/Unlink invoke
 *     the matching service calls.
 *   • Sign out everywhere calls signOutEverywhere (global scope) + onSignOut.
 *   • The MFA "coming soon" stub renders and its button is disabled.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, cleanup, fireEvent, waitFor, screen } from '@testing-library/react';

afterEach(cleanup);

const changePassword = vi.fn().mockResolvedValue(undefined);
const resetPassword = vi.fn().mockResolvedValue(undefined);
const getIdentities = vi.fn();
const linkIdentity = vi.fn().mockResolvedValue({});
const unlinkIdentity = vi.fn().mockResolvedValue(undefined);
const signOutEverywhere = vi.fn().mockResolvedValue(undefined);

vi.mock('../../src/lib/auth.js', () => ({
  auth: { changePassword, resetPassword, getIdentities, linkIdentity, unlinkIdentity, signOutEverywhere },
}));

let AccountSecuritySection;
const AUTH = { user: { id: 'u1', email: 'me@example.test' } };

beforeEach(async () => {
  vi.clearAllMocks();
  getIdentities.mockResolvedValue([{ id: 'g', provider: 'google' }, { id: 'e', provider: 'email' }]);
  ({ default: AccountSecuritySection } = await import('../../src/components/account/AccountSecuritySection.jsx'));
});

function typeInto(label, value) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

describe('AccountSecuritySection — change password', () => {
  it('calls changePassword with re-auth + new password after confirmation matches', async () => {
    render(<AccountSecuritySection auth={AUTH} onSignOut={vi.fn()} />);

    fireEvent.click(screen.getByText('Change password'));
    typeInto('Current password', 'old-pass');
    typeInto('New password', 'brand-new-pass');
    typeInto('Confirm new password', 'brand-new-pass');
    fireEvent.click(screen.getByText('Save password'));

    await waitFor(() => expect(changePassword).toHaveBeenCalledTimes(1));
    expect(changePassword).toHaveBeenCalledWith({ currentPassword: 'old-pass', newPassword: 'brand-new-pass' });
  });

  it('blocks a mismatched confirmation client-side (no service call)', async () => {
    render(<AccountSecuritySection auth={AUTH} onSignOut={vi.fn()} />);

    fireEvent.click(screen.getByText('Change password'));
    typeInto('Current password', 'old-pass');
    typeInto('New password', 'brand-new-pass');
    typeInto('Confirm new password', 'different-pass');
    fireEvent.click(screen.getByText('Save password'));

    await screen.findByText(/do not match/i);
    expect(changePassword).not.toHaveBeenCalled();
  });
});

describe('AccountSecuritySection — reset via email', () => {
  it('shows the sent confirmation on success', async () => {
    resetPassword.mockResolvedValueOnce(undefined);
    render(<AccountSecuritySection auth={AUTH} onSignOut={vi.fn()} />);

    fireEvent.click(screen.getByText('Email me a reset link'));
    await waitFor(() => expect(resetPassword).toHaveBeenCalledWith('me@example.test'));
    await screen.findByText('Reset link sent');
  });

  it('surfaces a genuine failure instead of a false "sent" (own authenticated account)', async () => {
    resetPassword.mockRejectedValueOnce(new Error('Network down'));
    render(<AccountSecuritySection auth={AUTH} onSignOut={vi.fn()} />);

    fireEvent.click(screen.getByText('Email me a reset link'));
    // The genuine error is shown; the button label must NOT flip to the success copy.
    await screen.findByText('Network down');
    expect(screen.queryByText('Reset link sent')).toBeNull();
  });
});

describe('AccountSecuritySection — linked accounts', () => {
  it('lists the providers and links a not-yet-connected one', async () => {
    // Only email connected → Google and Discord each offer "Link <provider>".
    getIdentities.mockResolvedValue([{ id: 'e', provider: 'email' }]);
    render(<AccountSecuritySection auth={AUTH} onSignOut={vi.fn()} />);

    const linkButtons = await screen.findAllByRole('button', { name: /^Link (Google|Discord)$/ });
    expect(linkButtons.length).toBeGreaterThan(0);
    fireEvent.click(linkButtons.find((b) => /Google/.test(b.textContent))); // Google by its name (LISTS 154: Discord stands first, A to Z)
    await waitFor(() => expect(linkIdentity).toHaveBeenCalledWith('google'));
  });

  it('unlinks a connected provider', async () => {
    // Two identities so unlink is allowed (server keeps one).
    getIdentities.mockResolvedValue([{ id: 'g', provider: 'google' }, { id: 'e', provider: 'email' }]);
    render(<AccountSecuritySection auth={AUTH} onSignOut={vi.fn()} />);

    const unlinkBtn = await screen.findByRole('button', { name: /Unlink/ });
    fireEvent.click(unlinkBtn);
    await waitFor(() => expect(unlinkIdentity).toHaveBeenCalledTimes(1));
    expect(unlinkIdentity.mock.calls[0][0].provider).toBe('google');
  });
});

describe('AccountSecuritySection — sessions + MFA stub', () => {
  it('sign out everywhere calls the global sign-out and onSignOut', async () => {
    const onSignOut = vi.fn().mockResolvedValue(undefined);
    render(<AccountSecuritySection auth={AUTH} onSignOut={onSignOut} />);

    fireEvent.click(await screen.findByText('Sign out everywhere'));
    await waitFor(() => expect(signOutEverywhere).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(onSignOut).toHaveBeenCalledTimes(1));
  });

  it('the two-factor block is cut (RULED-8 SE11): no pill, no sentence, no button', async () => {
    render(<AccountSecuritySection auth={AUTH} onSignOut={vi.fn()} />);
    // anchored: the section rendered (its sign-out button is there).
    expect(await screen.findByText('Sign out everywhere')).toBeTruthy();
    expect(screen.queryByText('Coming soon')).toBeNull();
    expect(screen.queryByText(/two-factor/i)).toBeNull();
    expect(screen.queryByRole('button', { name: /two-factor/i })).toBeNull();
  });
});
