/**
 * tests/lib/authSecurity.test.js — Phase A2 Login & Security service wiring.
 *
 * Locks the contract for the new auth-service security methods, all against a
 * mocked Supabase client (no real network):
 *   • changePassword re-authenticates with the CURRENT password first, then
 *     calls updateUser({ password }). A wrong current password throws a single,
 *     generic message and never reaches updateUser.
 *   • getIdentities returns the identities array (and degrades to [] on error).
 *   • linkIdentity / unlinkIdentity dispatch to the matching Supabase calls.
 *   • signOutEverywhere calls signOut({ scope: 'global' }).
 *
 * isConfigured:true selects the Supabase-backed code paths (not the mocks).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const ORIGIN = 'https://app.example.test';

let auth;
let getUser, signInWithPassword, updateUser, getUserIdentities, linkIdentity, unlinkIdentity, signOut;

async function loadAuth() {
  vi.resetModules();

  getUser = vi.fn().mockResolvedValue({ data: { user: { id: 'u1', email: 'me@example.test' } } });
  signInWithPassword = vi.fn().mockResolvedValue({ data: {}, error: null });
  updateUser = vi.fn().mockResolvedValue({ data: {}, error: null });
  getUserIdentities = vi.fn().mockResolvedValue({ data: { identities: [{ id: 'g', provider: 'google' }] }, error: null });
  linkIdentity = vi.fn().mockResolvedValue({ data: { url: `${ORIGIN}/link` }, error: null });
  unlinkIdentity = vi.fn().mockResolvedValue({ error: null });
  signOut = vi.fn().mockResolvedValue({ error: null });

  vi.doMock('../../src/lib/supabase.js', () => ({
    isConfigured: true,
    setSessionPersistence: vi.fn(),
    supabase: {
      auth: { getUser, signInWithPassword, updateUser, getUserIdentities, linkIdentity, unlinkIdentity, signOut },
    },
  }));

  ({ auth } = await import('../../src/lib/auth.js'));
}

beforeEach(async () => {
  vi.resetModules();
  vi.clearAllMocks();
  vi.stubGlobal('window', { location: { origin: ORIGIN } });
  await loadAuth();
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('auth.changePassword — re-auth gated', () => {
  it('re-authenticates with the current password, then updates', async () => {
    await auth.changePassword({ currentPassword: 'old-pass', newPassword: 'new-pass-123' });

    expect(signInWithPassword).toHaveBeenCalledTimes(1);
    expect(signInWithPassword).toHaveBeenCalledWith({ email: 'me@example.test', password: 'old-pass' });
    expect(updateUser).toHaveBeenCalledTimes(1);
    expect(updateUser).toHaveBeenCalledWith({ password: 'new-pass-123' });
    // re-auth happened before the update.
    expect(signInWithPassword.mock.invocationCallOrder[0]).toBeLessThan(updateUser.mock.invocationCallOrder[0]);
  });

  it('a wrong current password is said to be wrong, in the site\'s words, and never updates', async () => {
    signInWithPassword.mockResolvedValue({ data: {}, error: { code: 'invalid_credentials', message: 'Invalid login credentials' } });

    await expect(auth.changePassword({ currentPassword: 'wrong', newPassword: 'whatever-123' }))
      .rejects.toMatchObject({ userMessage: 'That is not your current password. Check it and try again.' });

    // Generic — must NOT leak the raw provider detail.
    await auth.changePassword({ currentPassword: 'wrong', newPassword: 'whatever-123' }).catch((e) => {
      expect(e.message).not.toMatch(/invalid login credentials/i);
    });
    expect(updateUser).not.toHaveBeenCalled();
  });

  it.each([
    ['the check could not be made (no network)', () => signInWithPassword.mockResolvedValue({ data: {}, error: { message: 'Failed to fetch' } }), 'Your password was not changed. Try again.'],
    ['the new password is the one the account has', () => updateUser.mockResolvedValue({ data: {}, error: { code: 'same_password', message: 'New password should be different from the old password.' } }), 'That is already your password. Choose another.'],
    ['the change is refused', () => updateUser.mockResolvedValue({ data: {}, error: { message: 'internal' } }), 'Your password was not changed. Try again.'],
  ])('%s: its own line, and the service is never quoted', async (_what, refuse, line) => {
    refuse();
    await expect(auth.changePassword({ currentPassword: 'old-pass', newPassword: 'new-pass-123' })).rejects.toMatchObject({ userMessage: line });
  });
});

describe('auth.reauthenticateWithPassword, asked by a dialog that changes no password', () => {
  it('a check that could not be made says that the password was not checked, never that it was not changed', async () => {
    signInWithPassword.mockResolvedValue({ data: {}, error: { message: 'Failed to fetch' } });
    await expect(auth.reauthenticateWithPassword('pw')).rejects.toMatchObject({ userMessage: 'The password was not checked. Try again.' });
    getUser.mockResolvedValue({ data: { user: null } });
    await expect(auth.reauthenticateWithPassword('pw')).rejects.toMatchObject({ userMessage: 'The password was not checked. Try again.' });
  });
  it('a wrong password is still said to be wrong', async () => {
    signInWithPassword.mockResolvedValue({ data: {}, error: { code: 'invalid_credentials', message: 'Invalid login credentials' } });
    await expect(auth.reauthenticateWithPassword('pw')).rejects.toMatchObject({ userMessage: 'That is not your current password. Check it and try again.' });
  });
});

describe('auth.getIdentities', () => {
  it('returns the identities array', async () => {
    const list = await auth.getIdentities();
    expect(list).toEqual([{ id: 'g', provider: 'google' }]);
  });

  it('a failed reading is thrown, never answered with an empty list (row 924)', async () => {
    getUserIdentities.mockResolvedValue({ data: null, error: { message: 'boom' } });
    await expect(auth.getIdentities()).rejects.toMatchObject({ userMessage: 'Your sign-in methods did not load. Reload the page.' });
  });
});

describe('auth.linkIdentity / unlinkIdentity', () => {
  it('linkIdentity dispatches to supabase.auth.linkIdentity and comes back to Account, Security (row 929)', async () => {
    await auth.linkIdentity('discord');
    expect(linkIdentity).toHaveBeenCalledTimes(1);
    const arg = linkIdentity.mock.calls[0][0];
    expect(arg.provider).toBe('discord');
    expect(arg.options.redirectTo).toBe(`${ORIGIN}/account?section=security`);
  });

  it('unlinkIdentity dispatches to supabase.auth.unlinkIdentity', async () => {
    const identity = { provider: 'google', identity_id: 'g' };
    await auth.unlinkIdentity(identity);
    expect(unlinkIdentity).toHaveBeenCalledWith(identity);
  });

  it('a failed link and a failed unlink each have the site\'s own line', async () => {
    unlinkIdentity.mockResolvedValue({ error: { message: 'last identity' } });
    await expect(auth.unlinkIdentity({ provider: 'google' })).rejects.toMatchObject({ userMessage: 'This sign-in method was not unlinked. Try again.' });
    linkIdentity.mockResolvedValue({ data: null, error: { message: 'Unsupported provider' } });
    await expect(auth.linkIdentity('google')).rejects.toMatchObject({ userMessage: 'This sign-in method was not linked. Try again.' });
  });
});

describe('auth.signOutEverywhere', () => {
  it('calls signOut with global scope', async () => {
    await auth.signOutEverywhere();
    expect(signOut).toHaveBeenCalledTimes(1);
    expect(signOut).toHaveBeenCalledWith({ scope: 'global' });
  });
});

describe('reauthenticateWithPassword: the session it makes is the account\'s current one before it answers', () => {
  /** @type {string[]} */
  let order;

  /** The claim lands on a later tick, so an answer that does not wait for it comes first. */
  async function loadSecurity(signInError = null) {
    order = [];
    vi.resetModules();
    vi.doMock('../../src/lib/supabase.js', () => ({
      isConfigured: true,
      supabase: {
        auth: {
          getUser,
          getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
          signInWithPassword: vi.fn(async () => { order.push('password'); return { data: {}, error: signInError }; }),
        },
        rpc: vi.fn(async (name) => {
          await new Promise((done) => { setTimeout(done, 0); });
          order.push(name);
          return { data: true, error: null };
        }),
      },
    }));
    return import('../../src/lib/authSecurity.js');
  }

  it('claims the new session once the password is accepted, and answers after the claim', async () => {
    const { reauthenticateWithPassword } = await loadSecurity();
    await reauthenticateWithPassword('my-pass');
    order.push('answered');
    expect(order).toEqual(['password', 'claim_current_session', 'answered']);
  });

  it('claims nothing when the password is refused', async () => {
    const { reauthenticateWithPassword } = await loadSecurity({ message: 'Invalid login credentials' });
    await expect(reauthenticateWithPassword('not-mine')).rejects.toThrow();
    expect(order).toEqual(['password']);
  });
});
