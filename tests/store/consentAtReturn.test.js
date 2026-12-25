/** @vitest-environment jsdom */
/**
 * consentAtReturn.test.js: what the account has off is read at a sign-in AND at a return with a session kept (initAuth), for the sign-in library
 * announces no SIGNED_IN for a session it restores. An account of before migration 267 that stays signed in would else be shown "on" by its browser.
 */
import { beforeEach, expect, it, vi } from 'vitest';

const reconcile = vi.hoisted(() => vi.fn(async () => ({ applied: null })));
vi.mock('../../src/lib/sessionClient.js', () => ({ claimSession: async () => {}, startValidation: () => () => {} }));
vi.mock('../../src/lib/consentSync.js', () => ({ reconcileTelemetryConsent: reconcile }));

import { useStore } from '../../src/store/index.js';
import { auth as authService } from '../../src/lib/auth.js';

const USER = { id: 'u-return', email: 'r@example.invalid' };
let tell = /** @type {any} */ (null);

beforeEach(() => {
  reconcile.mockClear();
  vi.spyOn(authService, 'onAuthChange').mockImplementation((cb) => { tell = cb; return () => {}; });
});

it('a return with a session kept reads it once; a visitor with none reads nothing', async () => {
  vi.spyOn(authService, 'getSession').mockResolvedValue(null);
  await useStore.getState().initAuth();
  vi.spyOn(authService, 'getSession').mockResolvedValue({ user: USER, session: { access_token: 'tok' }, tier: 'free', role: null });
  expect(reconcile).not.toHaveBeenCalled(); // anchored: the same call answers just below for a kept session
  await useStore.getState().initAuth();
  await vi.waitFor(() => expect(reconcile).toHaveBeenCalledTimes(1));
});

it('a sign-in reads it, and a renewal of the session does not', async () => {
  vi.spyOn(authService, 'getSession').mockResolvedValue(null);
  await useStore.getState().initAuth();
  tell('SIGNED_IN', USER, { access_token: 'tok' }, 'free', null, null);
  await vi.waitFor(() => expect(reconcile).toHaveBeenCalledTimes(1));
  tell('TOKEN_REFRESHED', USER, { access_token: 'tok-2' }, 'free', null, null);
  await new Promise((done) => { setTimeout(done, 20); });
  expect(reconcile).toHaveBeenCalledTimes(1);
});
