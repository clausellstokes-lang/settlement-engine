/** @vitest-environment jsdom */
/**
 * Row 1015 of the second pass (money), READER 5's cases (c) and (d): a count of credits belongs to the account it was read
 * for. On the real store.
 */
import { beforeEach, describe, expect, test } from 'vitest';
import { useStore } from '../../src/store/index.js';

const count = () => { const s = useStore.getState(); return [s.creditBalance, s.creditReadFailed]; };
const signIn = (id) => useStore.getState().setAuth({ id }, { access_token: id }, 'free', 'user', 'Zq');

describe('a count of credits is its own account\'s', () => {
  beforeEach(() => { useStore.getState().clearAuth(); signIn('u1'); useStore.getState().setCreditBalance(12); });

  test('the same account signing in again keeps it', () => {
    signIn('u1');
    expect(count()).toEqual([12, false]);
  });

  test('(c) another account signing in does not take it over, nor a failed reading of the first', () => {
    useStore.getState().setCreditBalance(null, { failed: true });
    expect(count()).toEqual([12, true]);
    signIn('u2');
    expect(count()).toEqual([null, false]);
  });

  test('(d) it leaves at sign-out', () => {
    useStore.getState().setCreditBalance(null, { failed: true });
    useStore.getState().clearAuth();
    expect(count()).toEqual([null, false]);
  });
});
