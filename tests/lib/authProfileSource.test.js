import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

let auth;
let stubs;

async function loadAuthWithProfile(profileResult) {
  vi.resetModules();

  const single = vi.fn().mockResolvedValue(profileResult);
  const eq = vi.fn(() => ({ single }));
  const select = vi.fn(() => ({ eq }));
  const from = vi.fn(() => ({ select }));

  stubs = {
    from,
    select,
    eq,
    single,
    getSession: vi.fn().mockResolvedValue({
      error: null,
      data: {
        session: {
          access_token: 'token',
          user: {
            id: 'user-1',
            email: 'user@example.com',
            user_metadata: {
              tier: 'premium',
              role: 'developer',
              is_founder: true,
              display_name: 'Metadata Name',
            },
          },
        },
      },
    }),
  };

  vi.doMock('../../src/lib/supabase.js', () => ({
    isConfigured: true,
    supabase: {
      from,
      auth: {
        getSession: stubs.getSession,
      },
    },
  }));

  ({ auth } = await import('../../src/lib/auth.js'));
}

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
});

afterEach(() => {
  vi.doUnmock('../../src/lib/supabase.js');
});

describe('auth profile source of truth', () => {
  it('uses profiles tier/role/founder over spoofable user_metadata', async () => {
    await loadAuthWithProfile({
      error: null,
      data: {
        tier: 'free',
        role: 'user',
        display_name: 'Profile Name',
        is_founder: false,
      },
    });

    const session = await auth.getSession();

    expect(stubs.from).toHaveBeenCalledWith('profiles');
    expect(stubs.select).toHaveBeenCalledWith('role, display_name, tier, is_founder, avatar_url, email_notifications, model_preference, email');
    expect(session.tier).toBe('free');
    expect(session.role).toBe('user');
    expect(session.isFounder).toBe(false);
    expect(session.displayName).toBe('Profile Name');
  });

  it('falls back to safe non-privileged grants when the profile read fails', async () => {
    await loadAuthWithProfile({
      error: { message: 'RLS denied' },
      data: null,
    });

    const session = await auth.getSession();

    expect(session.tier).toBe('free');
    expect(session.role).toBe('user');
    expect(session.isFounder).toBe(false);
    expect(session.displayName).toBe('Metadata Name');
  });

  // T9 (2026-10-30): the server's `support` role (migration 050, admin-actions)
  // used to collapse to 'user' here, so a support account met the staff-only
  // refusal at /admin. It now reaches the client as itself; any other unknown
  // value still collapses to 'user'.
  it('keeps a support profile role as support, and still collapses unknown roles to user', async () => {
    await loadAuthWithProfile({ error: null, data: { tier: 'free', role: 'support', display_name: 'Desk' } });
    expect((await auth.getSession()).role).toBe('support');

    await loadAuthWithProfile({ error: null, data: { tier: 'free', role: 'owner', display_name: 'Nobody' } });
    expect((await auth.getSession()).role).toBe('user');
  });
});

// NEW WORDS 13, row 950: a reading that failed was answered with the free plan, to a person who pays.
describe('an account\'s record that does not load', () => {
  const PAID = { error: null, data: { tier: 'premium', role: 'user', display_name: 'P', is_founder: false } };
  const FAILED = { error: { message: 'offline' }, data: null };

  it('with no earlier reading the plan is said to be unread, and nothing is unlocked', async () => {
    await loadAuthWithProfile(FAILED);
    expect(await auth.getSession()).toMatchObject({ planUnread: true, tier: 'free', role: 'user', isFounder: false });
  });

  it('an earlier good reading of this visit goes on standing', async () => {
    await loadAuthWithProfile(PAID);
    expect(await auth.getSession()).toMatchObject({ planUnread: false, tier: 'premium' });
    stubs.single.mockResolvedValue(FAILED);
    expect(await auth.getSession()).toMatchObject({ planUnread: false, tier: 'premium' });
  });

  it('another account never reads the earlier one\'s plan', async () => {
    await loadAuthWithProfile(PAID);
    await auth.getSession();
    stubs.single.mockResolvedValue(FAILED);
    stubs.getSession.mockResolvedValue({ error: null, data: { session: { access_token: 't', user: { id: 'user-2', email: 'b@example.com' } } } });
    expect(await auth.getSession()).toMatchObject({ planUnread: true, tier: 'free' });
  });
});
