/**
 * @vitest-environment jsdom
 *
 * tests/ui/authPanelSignInErrorWords.test.jsx — a failed sign-in prints the site's own
 * line, never the sign-in service's message (the words ruling RULED-3, section 1.3,
 * row S34; built by WORDS-BUILD B, 2026-12-08).
 *
 * Measured on the base (e5ce0621e7): AuthPanel printed `e.message` first at its three
 * sign-in catch sites (OAuth, password, email link), so a wrong password read
 * "Invalid login credentials", the service's own words, while the site's lines for a
 * wrong password, too many attempts and no network (`auth.error.invalid`,
 * `rateLimit`, `network`) were read by no component. The cure adds no words: each
 * failure maps onto a line the copy file already holds, and an unknown failure takes
 * the catch site's own written fallback (`signInFailed`, `magicLinkFailed`,
 * `oauthFailed`). The OAuth path keeps `userMessage`, the site's own line written by
 * lib/auth.js (describeOAuthError) for a provider that is not enabled.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { setFlagOverride } from '../../src/lib/flags.js';
import { t } from '../../src/copy/index.js';

const storeState = {
  authSignUp: vi.fn(),
  authSignIn: vi.fn(),
  authResetPassword: vi.fn(),
  authMagicLink: vi.fn(),
  authOAuth: vi.fn(),
};

vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: true }));

beforeEach(() => {
  setFlagOverride('googleOauth', true);
  setFlagOverride('discordOauth', false);
});
afterEach(() => {
  setFlagOverride('googleOauth', null);
  setFlagOverride('discordOauth', null);
  cleanup();
  vi.clearAllMocks();
});

async function renderPanel() {
  const AuthPanel = (await import('../../src/components/auth/AuthPanel.jsx')).default;
  return render(<AuthPanel initialMode="signin" showTabs={false} onAuthed={vi.fn()} />);
}

/** A rejection shaped like the sign-in service's AuthError. */
function serviceError(message, extra = {}) {
  return Object.assign(new Error(message), extra);
}

async function signInRejectedWith(err) {
  storeState.authSignIn.mockRejectedValueOnce(err);
  const { getByLabelText } = await renderPanel();
  fireEvent.change(getByLabelText('Email', { selector: 'input' }), { target: { value: 'gm@example.com' } });
  fireEvent.change(getByLabelText('Password', { selector: 'input' }), { target: { value: 'hunter22' } });
  fireEvent.click(screen.getByRole('button', { name: /^sign in$/i }));
}

describe('AuthPanel: a failed sign-in prints the site\'s own line (S34)', () => {
  it('a wrong password prints the site\'s line, not the service\'s', async () => {
    await signInRejectedWith(serviceError('Invalid login credentials', { status: 400, code: 'invalid_credentials' }));
    await waitFor(() => expect(screen.getByText(t('auth.error.invalid'))).toBeTruthy());
    expect(screen.queryByText(/Invalid login credentials/)).toBeNull();
  });

  it('an unconfirmed address prints its own line, not the general one (T-29)', async () => {
    await signInRejectedWith(serviceError('Email not confirmed', { status: 400, code: 'email_not_confirmed' }));
    await waitFor(() => expect(screen.getByText(t('auth.error.emailNotConfirmed'))).toBeTruthy());
    expect(screen.queryByText(t('auth.error.signInFailed'))).toBeNull();
    expect(screen.queryByText(/^Email not confirmed$/)).toBeNull();
  });

  it('an unconfirmed address with no code is read from the message alone', async () => {
    await signInRejectedWith(serviceError('Email not confirmed', { status: 400 }));
    await waitFor(() => expect(screen.getByText(t('auth.error.emailNotConfirmed'))).toBeTruthy());
  });

  it('too many attempts prints the site\'s rate line', async () => {
    await signInRejectedWith(serviceError('Request rate limit reached', { status: 429, code: 'over_request_rate_limit' }));
    await waitFor(() => expect(screen.getByText(t('auth.error.rateLimit'))).toBeTruthy());
    expect(screen.queryByText(/rate limit reached/)).toBeNull();
  });

  it('no network prints the site\'s network line', async () => {
    await signInRejectedWith(new TypeError('Failed to fetch'));
    await waitFor(() => expect(screen.getByText(t('auth.error.network'))).toBeTruthy());
    expect(screen.queryByText(/Failed to fetch/)).toBeNull();
  });

  it('any other failure prints the written fallback', async () => {
    await signInRejectedWith(serviceError('upstream said something internal'));
    await waitFor(() => expect(screen.getByText(t('auth.error.signInFailed'))).toBeTruthy());
    expect(screen.queryByText(/upstream said something internal/)).toBeNull();
  });

  it('a failed email link prints the site\'s line', async () => {
    storeState.authMagicLink.mockRejectedValueOnce(serviceError('smtp relay refused'));
    const { getByLabelText } = await renderPanel();
    fireEvent.change(getByLabelText('Email', { selector: 'input' }), { target: { value: 'gm@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: t('auth.button.emailLink') }));
    await waitFor(() => expect(screen.getByText(t('auth.error.magicLinkFailed'))).toBeTruthy());
    expect(screen.queryByText(/smtp relay refused/)).toBeNull();
  });

  it('a failed OAuth start prints the site\'s line; lib/auth.js\'s own line still wins', async () => {
    storeState.authOAuth.mockRejectedValueOnce(serviceError('provider exploded'));
    await renderPanel();
    fireEvent.click(screen.getByRole('button', { name: /continue with google/i }));
    await waitFor(() => expect(screen.getByText(t('auth.error.oauthFailed'))).toBeTruthy());
    expect(screen.queryByText(/provider exploded/)).toBeNull();
    cleanup();

    const own = 'That sign-in option is not available. Use your email instead.';
    storeState.authOAuth.mockRejectedValueOnce(serviceError('Unsupported provider', { userMessage: own }));
    await renderPanel();
    fireEvent.click(screen.getByRole('button', { name: /continue with google/i }));
    await waitFor(() => expect(screen.getByText(own)).toBeTruthy());
  });
});

// NEW WORDS 13, rows 887, 888, 889, 893, 900: create account speaks as sign in does.
describe('AuthPanel: create account', () => {
  const CREATE = { name: 'Create account' };
  async function renderCreate(given = {}) {
    const AuthPanel = (await import('../../src/components/auth/AuthPanel.jsx')).default;
    render(<AuthPanel initialMode="signup" showTabs={false} onAuthed={vi.fn()} />);
    for (const [name, value] of Object.entries(given)) {
      fireEvent.change(screen.getByLabelText(name, { selector: 'input' }), { target: { value } });
    }
    fireEvent.click(screen.getByRole('button', CREATE));
  }
  const WHOLE = { Email: 'gm@example.com', Password: 'hunter22', 'Confirm password': 'hunter22' };

  it('a failure prints the site\'s line; the service\'s own words go to the log alone', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    storeState.authSignUp.mockRejectedValueOnce(serviceError('Password is known to be weak'));
    await renderCreate(WHOLE);
    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe('The account was not created. Try again.'));
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });

  it('a press with a field empty says which one, here and in sign in', async () => {
    await renderCreate();
    expect(screen.getByRole('alert').textContent).toBe('Enter your email.');
    cleanup();
    await renderCreate({ Email: 'gm@example.com' });
    expect(screen.getByRole('alert').textContent).toBe('Enter your password.');
    cleanup();
    await renderPanel();
    fireEvent.click(screen.getByRole('button', { name: /^sign in$/i }));
    expect(screen.getByRole('alert').textContent).toBe('Enter your email.');
    expect(storeState.authSignUp).not.toHaveBeenCalled(); // anchored: each press above was answered
    expect(storeState.authSignIn).not.toHaveBeenCalled(); // anchored: each press above was answered
  });

  it('the length is said under the password, and the consent under the press, with its two links', async () => {
    const AuthPanel = (await import('../../src/components/auth/AuthPanel.jsx')).default;
    render(<AuthPanel initialMode="signup" showTabs={false} onAuthed={vi.fn()} />);
    expect(screen.getByLabelText('Password', { selector: 'input' }).getAttribute('aria-describedby')).toBe(screen.getByText('At least eight characters.').id);
    const terms = screen.getByRole('link', { name: 'Terms' });
    expect(terms.parentElement.textContent).toBe('By creating an account you agree to the Terms and the Privacy policy. Usage and research data are recorded until you turn them off in your account.'); // the second sentence: the owner's word of 2026-12-25
    expect([terms, screen.getByRole('link', { name: 'Privacy policy' })].map((a) => a.getAttribute('href'))).toEqual(['/terms', '/privacy']);
    expect(screen.getByRole('button', CREATE).compareDocumentPosition(terms) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  // The chair's word of 2026-12-25: Discord, Google and the email link make an account too.
  it.each([['with the two companies', true], ['with the email link alone', false]])('the sign-in side says the same two sentences under the presses that can make an account, %s', async (_which, companies) => {
    setFlagOverride('googleOauth', companies);
    setFlagOverride('discordOauth', companies);
    await renderPanel();
    const terms = screen.getByRole('link', { name: 'Terms' });
    expect(terms.parentElement.textContent).toBe('By creating an account you agree to the Terms and the Privacy policy. Usage and research data are recorded until you turn them off in your account.');
    const presses = [...(companies ? [/Discord/, /Google/] : []), /sign-in link/i].map((name) => screen.getByRole('button', { name }));
    for (const press of presses) expect(press.compareDocumentPosition(terms) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('once it is made, the closing line names the address and the hour', async () => {
    storeState.authSignUp.mockResolvedValueOnce({ needsVerification: true });
    await renderCreate(WHOLE);
    await waitFor(() => expect(screen.getByRole('status').textContent).toBe('Check gm@example.com for a confirmation link. It works for one hour.'));
  });
});
