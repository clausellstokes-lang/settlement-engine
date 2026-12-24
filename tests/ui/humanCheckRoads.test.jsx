/**
 * @vitest-environment jsdom
 *
 * tests/ui/humanCheckRoads.test.jsx: the check that a person is there, on every road of the sign-in service that takes
 * its token. The forms, the store's own sign-in actions and the service layer (lib/auth.js, lib/authSecurity.js) are the
 * shipped ones; the service and Cloudflare's widget are stand-ins. The service here keeps the real one's rule: with the
 * check on, a call without a token, or with one that was used already, is refused, whatever else it says.
 *
 * With the check off (no key in the build) every call goes out exactly as it does with no check at all.
 */
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { turnstileStandIn } from '../helpers/turnstileStandIn.js';
import { t } from '../../src/copy/index.js';

const EMAIL = 'gm@example.com';
const RIGHT = 'the-right-one';
const REFUSED = 'The check against bots did not finish. Try again.';
const BLOCKED = 'The check against bots did not finish. Press “Try again”. If your browser or network blocks challenges.cloudflare.com, allow it first.';
const BLOCKED_WAYS = 'The check against bots did not finish. Press “Try again”, or sign in with Google or Discord. If your browser or network blocks challenges.cloudflare.com, allow it first.';

const service = vi.hoisted(() => ({ sent: [], used: new Set(), enforces: false, answer: null }));

vi.mock('../../src/lib/supabase.js', () => {
  /** @param {string} name @param {any[]} said @param {string | undefined} token */
  const checked = async (name, said, token, password) => {
    service.sent.push([name, ...said]);
    if (service.answer) return service.answer();
    const refuse = (code) => ({ data: {}, error: Object.assign(new Error(code), { code, status: 400 }) });
    if (service.enforces && (!token || service.used.has(token))) return refuse('captcha_failed');
    service.used.add(token);
    if (password && password !== 'the-right-one') return refuse('invalid_credentials');
    return { data: { user: { id: 'u1', email: 'gm@example.com' }, session: { access_token: 's' } }, error: null };
  };
  const row = { select: () => row, eq: () => row, single: async () => ({ data: { tier: 'free', role: 'user' }, error: null }) };
  return {
    isConfigured: true,
    setSessionPersistence: () => {},
    supabase: {
      from: () => row,
      rpc: async () => ({ data: null, error: null }),
      auth: {
        signUp: (args) => checked('signUp', [args], args.options?.captchaToken),
        signInWithPassword: (args) => checked('signInWithPassword', [args], args.options?.captchaToken, args.password),
        signInWithOtp: (args) => checked('signInWithOtp', [args], args.options?.captchaToken),
        resetPasswordForEmail: (email, options) => checked('resetPasswordForEmail', [email, options], options?.captchaToken),
        updateUser: async (args) => { service.sent.push(['updateUser', args]); return { data: {}, error: null }; },
        getUser: async () => ({ data: { user: { id: 'u1', email: 'gm@example.com' } } }),
        getSession: async () => ({ data: { session: null }, error: null }),
        getUserIdentities: async () => ({ data: { identities: [{ id: 'e', provider: 'email' }] }, error: null }),
      },
    },
  };
});

// The store's own sign-in actions, over a state of their own.
vi.mock('../../src/store/index.js', async () => {
  const { createAuthSlice } = await import('../../src/store/authSlice.js');
  /** @type {any} */
  const state = {};
  Object.assign(state, createAuthSlice((change) => { change(state); }, () => state));
  const useStore = (selector) => selector(state);
  useStore.getState = () => state;
  useStore.subscribe = () => () => {};
  return { useStore };
});

const { default: AuthPanel } = await import('../../src/components/auth/AuthPanel.jsx');
const { default: AccountSecuritySection } = await import('../../src/components/account/AccountSecuritySection.jsx');
const { default: AdminTwoKeyDialog } = await import('../../src/components/admin/AdminTwoKeyDialog.jsx');

let cloudflare;
const type = (label, value) => fireEvent.change(screen.getByLabelText(label, { selector: 'input' }), { target: { value } });
const button = (name) => screen.getAllByRole('button', { name }).find((b) => !b.hasAttribute('aria-pressed'));
const press = (name) => act(async () => { fireEvent.click(button(name)); });
const settle = () => act(async () => { await new Promise((done) => { setTimeout(done, 20); }); });
const sentTokens = () => service.sent.filter(([name]) => name !== 'updateUser').map(([, first, options]) => (options ?? first.options)?.captchaToken);

const onAuthed = vi.fn();
const onConfirmed = vi.fn(async () => {});
const DIALOG = { title: 'Ban', expectedText: 'user-1', confirmLabel: 'Ban' };
const signIn = () => render(<AuthPanel initialMode="signin" showTabs={false} onAuthed={onAuthed} />);
const account = () => render(<AccountSecuritySection auth={{ user: { id: 'u1', email: EMAIL } }} onSignOut={vi.fn()} />);

/** Every road: how its form opens, what is typed, the press that sends the call, and today's call to the letter. */
const ROADS = [
  { road: 'create account', open: () => render(<AuthPanel initialMode="signup" showTabs={false} onAuthed={onAuthed} />), words: BLOCKED,
    fill: () => { type('Email', EMAIL); type('Password', RIGHT); type('Confirm password', RIGHT); }, send: 'Create account',
    today: ['signUp', { email: EMAIL, password: RIGHT }] },
  { road: 'password sign-in', open: signIn, words: BLOCKED_WAYS,
    fill: () => { type('Email', EMAIL); type('Password', RIGHT); }, send: 'Sign in',
    today: ['signInWithPassword', { email: EMAIL, password: RIGHT }] },
  { road: 'the sign-in link', open: signIn, words: BLOCKED_WAYS,
    fill: () => type('Email', EMAIL), send: 'Email me a sign-in link',
    today: ['signInWithOtp', { email: EMAIL, options: { emailRedirectTo: window.location.origin, shouldCreateUser: true } }] },
  { road: 'Account\'s reset link', open: account, words: BLOCKED,
    fill: () => {}, send: 'Email me a reset link',
    today: ['resetPasswordForEmail', EMAIL, { redirectTo: `${window.location.origin}/reset-password` }] },
  { road: 'the current password, when a password is changed', open: account, words: BLOCKED,
    fill: () => { fireEvent.click(button('Change password')); type('Current password', RIGHT); type('New password', 'another-one'); type('Confirm new password', 'another-one'); }, send: 'Save password',
    today: ['signInWithPassword', { email: EMAIL, password: RIGHT }] },
  { road: 'the staff\'s confirmation', open: () => render(<AdminTwoKeyDialog config={DIALOG} onCancel={vi.fn()} onConfirmed={onConfirmed} />), words: BLOCKED,
    fill: () => { type('Type this ID: user-1', 'user-1'); type('Your account password', RIGHT); }, send: 'Ban',
    today: ['signInWithPassword', { email: EMAIL, password: RIGHT }] },
];
/** Today's call with a token in the place the service reads it from. */
const withToken = ([name, first, options], captchaToken) => (options
  ? [name, first, { ...options, captchaToken }]
  : [name, { ...first, options: { ...first.options, captchaToken } }]);

beforeEach(() => {
  Object.assign(service, { sent: [], used: new Set(), enforces: true, answer: null });
  vi.stubEnv('VITE_TURNSTILE_SITE_KEY', 'a-key');
  vi.spyOn(console, 'error').mockImplementation(() => {});
  onAuthed.mockClear();
  onConfirmed.mockClear();
  cloudflare = turnstileStandIn();
});
afterEach(() => {
  cleanup();
  cloudflare.leave();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe.each(ROADS)('$road', ({ open, fill, send, today, words }) => {
  it('sends exactly today\'s call with the check off, and asks for no script', async () => {
    vi.unstubAllEnvs();
    service.enforces = false;
    open(); fill();
    await press(send);
    await waitFor(() => expect(service.sent.length).toBeGreaterThan(0));
    expect(service.sent[0]).toStrictEqual(today);
    expect(cloudflare.tags()).toHaveLength(0);
  });

  it('carries its token with the check on', async () => {
    open(); fill();
    await cloudflare.load();
    const token = await cloudflare.answer();
    await press(send);
    await waitFor(() => expect(service.sent.length).toBeGreaterThan(0));
    expect(service.sent[0]).toStrictEqual(withToken(today, token));
  });

  it('holds a press made before the token, busy, and sends it when the token comes', async () => {
    open(); fill();
    const pressed = button(send);
    await press(send);
    await settle();
    expect(service.sent).toEqual([]);
    expect(pressed.disabled).toBe(true);
    await cloudflare.load();
    const token = await cloudflare.answer();
    await waitFor(() => expect(service.sent).toHaveLength(send === 'Save password' ? 2 : 1));
    expect(service.sent[0]).toStrictEqual(withToken(today, token));
  });

  it('says that the check did not finish when the service refuses the token, and the next try goes out with another', async () => {
    open(); fill();
    await cloudflare.load();
    const first = await cloudflare.answer();
    service.used.add(first);
    await press(send);
    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe(REFUSED));
    const second = await cloudflare.answer();
    expect(second).not.toBe(first);
    await press(send);
    await waitFor(() => expect(sentTokens()).toEqual([first, second]));
    await waitFor(() => expect(screen.queryByText(REFUSED)).toBeNull());
  });

  it('blocked: says so, sends nothing, and "Try again" works once the script is let through', async () => {
    open(); fill();
    await press(send); // held while the check is asked for
    await cloudflare.fail();
    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe(words));
    await press(send);
    await settle();
    expect(service.sent).toEqual([]);
    expect(screen.getByRole('alert').textContent).toBe(words);
    await press('Try again');
    expect(screen.queryByRole('alert')).toBeNull();
    await cloudflare.load();
    const token = await cloudflare.answer();
    await press(send);
    await waitFor(() => expect(sentTokens()).toEqual([token]));
  });

  it('sends no expired token: the press waits for the new one', async () => {
    open(); fill();
    await cloudflare.load();
    const old = await cloudflare.answer();
    await cloudflare.call('expired-callback');
    await press(send);
    await settle();
    expect(service.sent).toEqual([]);
    const fresh = await cloudflare.answer();
    await waitFor(() => expect(sentTokens()).toEqual([fresh]));
    expect(fresh).not.toBe(old);
  });
});

describe('a wrong password, then the right one', () => {
  it('gets in at the sign-in form', async () => {
    signIn();
    type('Email', EMAIL); type('Password', 'a-wrong-one');
    await cloudflare.load();
    const first = await cloudflare.answer();
    await press('Sign in');
    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe(t('auth.error.invalid')));
    type('Password', RIGHT);
    await press('Sign in'); // before the next token is there
    const second = await cloudflare.answer();
    await waitFor(() => expect(onAuthed).toHaveBeenCalledTimes(1));
    expect(sentTokens()).toEqual([first, second]);
    expect(cloudflare.resets.length).toBeGreaterThan(0);
  });

  it('confirms the staff\'s action', async () => {
    render(<AdminTwoKeyDialog config={DIALOG} onCancel={vi.fn()} onConfirmed={onConfirmed} />);
    type('Type this ID: user-1', 'user-1'); type('Your account password', 'a-wrong-one');
    await cloudflare.load();
    await cloudflare.answer();
    await press('Ban');
    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe('That is not your current password. Check it and try again.'));
    expect(onConfirmed).not.toHaveBeenCalled(); // anchored: it is called once the right password is there, below
    type('Your account password', RIGHT);
    await cloudflare.answer();
    await press('Ban');
    await waitFor(() => expect(onConfirmed).toHaveBeenCalledTimes(1));
  });
});

describe('the "link sent" screen', () => {
  const RESEND = t('auth.button.resend');
  async function linkSent() {
    signIn();
    type('Email', EMAIL);
    await cloudflare.load();
    const first = await cloudflare.answer();
    await press('Email me a sign-in link');
    await waitFor(() => expect(button(RESEND)).toBeTruthy());
    return first;
  }

  it('keeps the check: "Resend link" carries a token of its own', async () => {
    const first = await linkSent();
    const second = await cloudflare.answer();
    await press(RESEND);
    await waitFor(() => expect(sentTokens()).toEqual([first, second]));
  });

  it('shows why a link was not sent again', async () => {
    await linkSent();
    await cloudflare.answer();
    service.answer = () => ({ data: {}, error: Object.assign(new Error('relay'), { status: 500 }) });
    await press(RESEND);
    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe(t('auth.error.magicLinkFailed')));
  });
});

describe('a form that is left', () => {
  it('sends nothing for a press that was still held', async () => {
    const { rerender } = render(<AdminTwoKeyDialog config={DIALOG} onCancel={vi.fn()} onConfirmed={onConfirmed} />);
    type('Type this ID: user-1', 'user-1'); type('Your account password', RIGHT);
    await press('Ban');
    rerender(<AdminTwoKeyDialog config={null} onCancel={vi.fn()} onConfirmed={onConfirmed} />);
    await settle();
    rerender(<AdminTwoKeyDialog config={{ ...DIALOG }} onCancel={vi.fn()} onConfirmed={onConfirmed} />);
    await cloudflare.load();
    await cloudflare.answer();
    await settle();
    expect(service.sent).toEqual([]);
  });

  it('the staff\'s dialog asks for the script when it opens, not before', async () => {
    const { rerender } = render(<AdminTwoKeyDialog config={null} onCancel={vi.fn()} onConfirmed={onConfirmed} />);
    await settle();
    expect(cloudflare.tags()).toHaveLength(0);
    rerender(<AdminTwoKeyDialog config={DIALOG} onCancel={vi.fn()} onConfirmed={onConfirmed} />);
    expect(cloudflare.tags()).toHaveLength(1);
  });
});
