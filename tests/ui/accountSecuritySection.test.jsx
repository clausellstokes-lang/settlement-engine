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
    // The failure is said in the site's words; the button label must NOT flip to the success copy.
    expect(screen.queryByText('Network down')).toBeNull(); // anchored: the site's line is awaited just below
    await screen.findByText('The reset link was not sent. Try again.');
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

// NEW WORDS 13, rows 892, 893, 896, 922 to 924, 929, 952: what the section says when a thing fails, and beside its fields.
describe('AccountSecuritySection: a failure is said, and a failed reading is never "none"', () => {
  const show = () => render(<AccountSecuritySection auth={AUTH} onSignOut={vi.fn()} />);
  afterEach(() => window.history.replaceState(null, '', '/'));

  it('a list that does not load offers no "Link", and says so', async () => {
    getIdentities.mockRejectedValue(new Error('offline'));
    show();
    expect(await screen.findByText('Your sign-in methods did not load. Reload the page.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Link / })).toBeNull();
  });

  it('a link that fails prints the section\'s own line, whatever was thrown', async () => {
    getIdentities.mockResolvedValue([{ id: 'e', provider: 'email' }]);
    linkIdentity.mockRejectedValueOnce(new Error('Failed to fetch'));
    show();
    fireEvent.click(await screen.findByRole('button', { name: 'Link Google' }));
    expect(await screen.findByText('This sign-in method was not linked. Try again.')).toBeTruthy();
    expect(screen.queryByText('Failed to fetch')).toBeNull();
  });

  it('a provider that refused is read from the address the reader came back to, and the address is cleared', async () => {
    window.history.replaceState(null, '', '/account?section=security#error=access_denied&error_description=x');
    show();
    expect(await screen.findByText('This sign-in method was not linked. Try again.')).toBeTruthy();
    expect(window.location.pathname + window.location.search + window.location.hash).toBe('/account?section=security');
  });

  it('"Sign out everywhere" that fails says so beside the press', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    signOutEverywhere.mockRejectedValueOnce(new Error('offline'));
    show();
    fireEvent.click(await screen.findByText('Sign out everywhere'));
    const line = await screen.findByText('You were not signed out. Try again.');
    expect(line.parentElement.contains(screen.getByText('Sign out everywhere'))).toBe(true);
    log.mockRestore();
  });

  it('"Sign out everywhere" that ended the other sessions and left this browser signed in says so too', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    signOutEverywhere.mockResolvedValueOnce(undefined);
    render(<AccountSecuritySection auth={AUTH} onSignOut={vi.fn().mockResolvedValue(false)} />);
    fireEvent.click(await screen.findByText('Sign out everywhere'));
    expect((await screen.findByRole('alert')).textContent).toBe('You were not signed out. Try again.');
    log.mockRestore();
  });

  it('each password field keeps its name above it, and says what it takes', async () => {
    show();
    fireEvent.click(screen.getByText('Change password'));
    const said = (name) => document.getElementById(screen.getByLabelText(name).getAttribute('aria-describedby') || '')?.textContent;
    expect(said('Current password')).toBe('If you have never set a password, “Email me a reset link” sets one.');
    expect(said('New password')).toBe('At least eight characters.');
    for (const name of ['Current password', 'New password', 'Confirm new password']) {
      expect(screen.getByLabelText(name).getAttribute('placeholder')).toBeNull(); // anchored: the field was found by its name
    }
  });
});

// NEW WORDS 13, rows 957, 961, 982.
it('the password is a method like the others: a row, its name and its state; the address is said at the page\'s head alone', async () => {
  render(<AccountSecuritySection auth={AUTH} onSignOut={vi.fn()} />);
  const row = (await screen.findByText('Email and password')).parentElement;
  expect(row.textContent).toBe('Email and passwordLinked');
  expect(screen.getByText('Where you are signed in')).toBeTruthy();
  expect(screen.queryByText(/me@example\.test/)).toBeNull(); // anchored: the section is drawn
});

// The owner's word of 2026-12-25: the company's own mark before each name, once a row, and none in the button.
it('"Discord" and "Google" each stand after their own mark, one a row, with the sign-in form\'s gap', async () => {
  getIdentities.mockResolvedValue([{ id: 'g', provider: 'google' }, { id: 'e', provider: 'email' }]);
  render(<AccountSecuritySection auth={AUTH} onSignOut={vi.fn()} />);
  for (const [name, provider] of [['Discord', 'discord'], ['Google', 'google']]) {
    const said = await screen.findByText(name);
    expect(said.style.gap).toBe('10px');
    expect(said.firstElementChild.getAttribute('data-provider-mark')).toBe(provider);
    expect(said.parentElement.querySelectorAll('[data-provider-mark]')).toHaveLength(1);
  }
  expect(document.querySelectorAll('button [data-provider-mark]')).toHaveLength(0);
});
