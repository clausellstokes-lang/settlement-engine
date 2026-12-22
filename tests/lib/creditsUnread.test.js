/**
 * Row 1015 of the second pass: a failed reading of the credits is never printed as nought. The readers throw where the
 * server could not be asked, a phone that wakes with no connection is not "nobody is signed in", and the store keeps the
 * last count that was read.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';

const S = vi.hoisted(() => ({ user: { data: { user: { id: 'u1' } } }, rpc: { data: 7, error: null }, row: { data: null, error: { message: 'offline' } } }));
vi.mock('../../src/lib/supabase.js', async (importOriginal) => ({
  ...(await importOriginal()), isConfigured: true,
  supabase: {
    auth: { getUser: async () => S.user },
    rpc: async () => S.rpc,
    from: () => ({ select: () => ({ eq: () => ({ single: async () => S.row }) }) }),
  },
}));
const { fetchCreditBalance } = await import('../../src/lib/stripe.js');
const { createCreditsSlice } = await import('../../src/store/creditsSlice.js');

const slice = () => {
  let state = {};
  state = { ...createCreditsSlice((f) => { f(state); }, () => state), isElevated: () => false, auth: {} };
  return state;
};
afterEach(() => {
  S.user = { data: { user: { id: 'u1' } } }; S.rpc = { data: 7, error: null }; S.row = { data: null, error: { message: 'offline' } };
  vi.restoreAllMocks();
});

describe('a reading of the credits', () => {
  test('a good reading is a count, and the older column answers where the ledger does not', async () => {
    expect(await fetchCreditBalance()).toBe(7);
    S.rpc = { data: null, error: { message: 'no such function' } }; S.row = { data: { credits: 4 }, error: null };
    expect(await fetchCreditBalance()).toBe(4);
  });

  test('a failed one throws, and is not a count of nought', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    S.rpc = { data: null, error: { message: 'offline' } };
    await expect(fetchCreditBalance()).rejects.toBeTruthy();
  });

  test('the account that could not be asked for is a failure; nobody signed in is no count', async () => {
    S.user = { data: { user: null }, error: { name: 'AuthRetryableFetchError' } };
    await expect(fetchCreditBalance()).rejects.toBeTruthy();
    S.user = { data: { user: null }, error: { name: 'AuthSessionMissingError' } };
    expect(await fetchCreditBalance()).toBeNull();
  });

  test('the store keeps the last count read, and unread affords nothing', () => {
    const s = slice();
    expect([s.creditBalance, s.creditReadFailed, s.canAfford('narrative')]).toEqual([null, false, false]);
    s.setCreditBalance(null, { failed: true });
    expect([s.creditBalance, s.creditReadFailed]).toEqual([null, true]);
    s.setCreditBalance(12);
    s.setCreditBalance(null, { failed: true });
    expect([s.creditBalance, s.creditReadFailed]).toEqual([12, true]);
    s.setCreditBalance(0);
    expect([s.creditBalance, s.creditReadFailed]).toEqual([0, false]);
  });
});
