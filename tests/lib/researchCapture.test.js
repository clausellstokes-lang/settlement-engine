/**
 * @vitest-environment jsdom
 *
 * researchCapture.test.js: what a batch holds for whom, from the capture to the envelope, over the real consent, queue and flush.
 * The owner's word of 2026-12-25: with an account research and market are on until they are turned off; without one there is none of either.
 */
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const _auth = vi.hoisted(() => ({ tell: /** @type {any} */ (null) }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { auth: { onAuthStateChange: (fn) => { _auth.tell = (session) => fn('SIGNED_IN', session); } } },
}));

import { accountHeard, holdOff, setConsent, setConsentAccount } from '../../src/lib/consent.js';
import { captureFingerprint } from '../../src/lib/researchCapture.js';
import { track, EVENTS } from '../../src/lib/analytics.js';
import { debugSnapshot, flush, __loadFlushForTests, __resetQueueForTests } from '../../src/lib/analyticsQueue.js';

const TOWN = { id: '55555555-5555-4555-8555-555555555555', name: 'Ashford', tier: 'town', config: {}, npcs: [], institutions: [], _seed: 'a-seed' };
let account = null;
const signIn = (id) => {
  account = id;
  accountHeard(id); // its row has been read
  _auth.tell(id ? { access_token: 'jwt-1', expires_at: Math.floor(Date.now() / 1000) + 3600 } : null);
};

beforeEach(async () => {
  await __loadFlushForTests();
  __resetQueueForTests();
  localStorage.clear();
  vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co');
  vi.stubEnv('VITE_RESEARCH_LANES_OPEN', 'true');
  setConsentAccount(() => account);
  signIn(null);
});
afterEach(() => { setConsentAccount(null); vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

/** A page viewed and a settlement saved, and the batch that goes out of it. */
async function sent({ before = () => {} } = {}) {
  const fetchMock = vi.fn(() => new Promise(() => {}));
  vi.stubGlobal('fetch', fetchMock);
  track(EVENTS.HOMEPAGE_VIEW);
  captureFingerprint('saved', TOWN, { settlementUuid: TOWN.id });
  await vi.waitFor(() => expect(debugSnapshot().ring.length).toBeGreaterThan(0));
  await new Promise((done) => { setTimeout(done, 20); }); // the hashes of the capture
  before();
  flush();
  const body = JSON.parse(fetchMock.mock.calls[0][1].body);
  return {
    consent: body.consent, market: body.market, events: body.events.map((e) => e.event),
    structural: body.snapshots.filter((s) => s.structural).length, snapshots: body.snapshots.length, versions: [...new Set(body.snapshots.map((s) => s.consentVersion))],
  };
}
const NO_RESEARCH = { consent: 'product', market: undefined, events: ['homepage_view'], structural: 0, snapshots: 1, versions: [4] };

describe('what goes out, and for whom', () => {
  test('an account that has not chosen: research and market, stamped with the model in force', async () => {
    signIn('user-1');
    expect(await sent()).toEqual({
      consent: 'research', market: true, events: ['homepage_view', 'settlement_fingerprint_captured'], structural: 1, snapshots: 1, versions: [4],
    });
  });

  test('a signed-out visitor: product analytics alone, also where an earlier sign-in here had everything on', async () => {
    expect(await sent()).toEqual(NO_RESEARCH);
    __resetQueueForTests();
    signIn('user-1');
    setConsent({ research: true, market: true });
    signIn(null);
    expect(await sent()).toEqual(NO_RESEARCH);
  });

  // The breaker's finds (2026-12-25): consent was read when a batch left, not when a thing was done.
  test('what a visitor did goes out as product use alone, though an account with everything on is signed in by then', async () => {
    expect(await sent({ before: () => signIn('user-1') })).toEqual(NO_RESEARCH);
  });

  test('what one account did never goes out as the research of the next, nor under its market switch', async () => {
    signIn('user-1');
    expect(await sent({ before: () => signIn('user-2') })).toEqual({ ...NO_RESEARCH, snapshots: 0, versions: [] });
  });

  test('research still being built when its account leaves is not kept for the next', async () => {
    signIn('user-1');
    captureFingerprint('saved', TOWN, { settlementUuid: TOWN.id });
    signIn('user-2');
    await new Promise((done) => { setTimeout(done, 20); });
    expect(debugSnapshot().depth).toBe(0);
  });

  test('until the account\'s row has been read there is no research and no market', async () => {
    account = 'user-unread';
    expect(await sent()).toEqual(NO_RESEARCH);
  });

  test('whose a record is stays here: no batch names an account', async () => {
    signIn('user-1');
    const fetchMock = vi.fn(() => new Promise(() => {}));
    vi.stubGlobal('fetch', fetchMock);
    track(EVENTS.HOMEPAGE_VIEW);
    captureFingerprint('saved', TOWN, { settlementUuid: TOWN.id });
    await new Promise((done) => { setTimeout(done, 20); });
    flush();
    expect(fetchMock.mock.calls[0][1].body).toContain('homepage_view');
    expect(fetchMock.mock.calls[0][1].body).not.toMatch(/_who|_market|user-1/);
  });

  test('research captured before a sign-out does not go out after it', async () => {
    signIn('user-1');
    expect(await sent({ before: () => signIn(null) })).toEqual({ ...NO_RESEARCH, snapshots: 0, versions: [] });
  });

  test('an account of before migration 267, and one that turned both off: neither', async () => {
    signIn('user-1');
    holdOff('user-1', ['research', 'market']);
    expect(await sent()).toEqual(NO_RESEARCH);
    __resetQueueForTests();
    setConsent({ research: false, market: false });
    expect(await sent()).toEqual(NO_RESEARCH);
  });
});

test('the site tells consent.js who is signed in, over the store', () => {
  expect(readFileSync('src/main.jsx', 'utf8')).toMatch(/setConsentAccount\(\(\) => useStore\.getState\(\)\.auth\?\.user\?\.id\);/);
});
