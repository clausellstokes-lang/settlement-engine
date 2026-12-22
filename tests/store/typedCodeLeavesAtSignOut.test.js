/** @vitest-environment jsdom */
/** typedCodeLeavesAtSignOut.test.js (PAGES 1, A5): the code a person typed for a purchase is theirs. On the real store. */
import { expect, test, vi } from 'vitest';
import { useStore } from '../../src/store/index.js';
import { getPendingRedeemCode, setPendingRedeemCode } from '../../src/lib/referralRedeem.js';

test('it leaves at sign-out; a visit that never signed in keeps its own', async () => {
  setPendingRedeemCode('ZQ-CODE');
  useStore.getState().clearAuth();
  await new Promise((r) => setTimeout(r, 0));
  expect(getPendingRedeemCode()).toBe('ZQ-CODE');
  useStore.getState().setAuth({ id: 'u1' }, { access_token: 'u1' }, 'free', 'user', 'Zq');
  useStore.getState().clearAuth();
  await vi.waitFor(() => expect(getPendingRedeemCode()).toBe(''));
});
