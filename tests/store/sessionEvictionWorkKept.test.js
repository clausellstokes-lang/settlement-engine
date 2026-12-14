/** @vitest-environment jsdom */
/**
 * sessionEvictionWorkKept.test.js: the eviction banner's keeping clauses, by execution
 * (RULED-9 row SE1, re-pointed by ENGINE-CURE 8, B3-1).
 *
 * The signed-out banner (src/components/SessionEvictedBanner.jsx) tells the reader
 * "Anything on this page that is not saved yet is kept only while this page stays
 * open. To keep it, sign in again here with your password, ..." Those clauses hold on
 * one condition this file runs: the work behind the banner is still there after the
 * person signs in again in the same tab. THE LIFECYCLE PIN (sessionEvictionLifecycle.pin.test.js) stops before the
 * auth service's SIGNED_OUT; this file runs the whole path through the store's own
 * auth listener: eviction, SIGNED_OUT (clearAuth), then SIGNED_IN, and reads the
 * town in the editor and the persisted settings at the end.
 */
import { describe, test, expect, vi, afterEach } from 'vitest';
import { useStore } from '../../src/store/index.js';
import { auth as authService } from '../../src/lib/auth.js';

const PERSIST_KEY = 'settlementforge';

// The SIGNED_IN branch fires three lazy, fire-and-forget imports; they are stubbed so
// nothing logs after the test ends. Nothing here reads them.
vi.mock('../../src/lib/sessionClient.js', () => ({ claimSession: async () => {} }));
vi.mock('../../src/lib/consentSync.js', () => ({ reconcileTelemetryConsent: async () => {} }));
vi.mock('../../src/lib/authIntents.js', () => ({ consume: () => {} }));

afterEach(() => { vi.restoreAllMocks(); });

describe('SE1 (B3-1): the work on the page is kept through eviction and a sign-in in the same tab', () => {
  test('the town in the editor and the persisted settings survive SIGNED_OUT and SIGNED_IN', async () => {
    /** @type {null | ((...a: any[]) => void)} */
    let listener = null;
    vi.spyOn(authService, 'getSession').mockResolvedValue(/** @type {any} */ ({ user: null, session: null }));
    vi.spyOn(authService, 'onAuthChange').mockImplementation((cb) => { listener = cb; return () => {}; });
    vi.spyOn(authService, 'signOutLocalSession').mockResolvedValue(undefined);
    await useStore.getState().initAuth();
    expect(listener, 'the store subscribed to the auth service').toBeTypeOf('function');

    localStorage.setItem('sf_welcomed_u1', '1');
    const town = { name: 'Kept-Town-SE1', seed: 'se1-seed' };
    useStore.setState((s) => {
      s.auth = { ...s.auth, user: { id: 'u1' }, tier: 'premium', loading: false };
      s.config = { ...s.config, __se1Seed: 'UNSAVED-SETTINGS-SE1' };
      s.settlement = town;
      s.draftOrigin = 'account';
    });
    expect(localStorage.getItem(PERSIST_KEY)).toContain('UNSAVED-SETTINGS-SE1');

    useStore.getState().evictSession();
    expect(useStore.getState().sessionEvicted).toBe(true);
    listener('SIGNED_OUT', null, null, 'anon', null);
    expect(useStore.getState().auth.user).toBe(null);
    listener('SIGNED_IN', { id: 'u1' }, { access_token: 't' }, 'premium', null, null, false, null, true, null);

    const after = useStore.getState();
    expect(after.sessionEvicted, 'the new sign-in clears the banner').toBe(false);
    expect(after.auth.user?.id).toBe('u1');
    expect(after.settlement?.name, 'the town on the page is still there').toBe('Kept-Town-SE1');
    expect(after.config.__se1Seed, 'the settings on the page are still there').toBe('UNSAVED-SETTINGS-SE1');
    expect(localStorage.getItem(PERSIST_KEY)).toContain('UNSAVED-SETTINGS-SE1');
  });
});
