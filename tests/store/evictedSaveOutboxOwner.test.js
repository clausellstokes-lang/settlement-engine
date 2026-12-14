/** @vitest-environment jsdom */
/**
 * B3-2 unit 3 (ENGINE-CURE 11): A WRITE QUEUED IN THE DURABLE OUTBOX AT THE EVICTION belongs to the
 * account that queued it. A saved town is open; a rename is committed; its whole-town write rides
 * the durable outbox (the configured build's road) and is still there when the account is signed
 * out because it signed in on another device: its first attempt failed (queued on the backoff
 * ladder) or it is still in flight.
 *   - ANOTHER account signing in in the same tab: no call to the save service names the first
 *     account's save or carries its content, not after the app's own replay, not after every retry
 *     timer, not after the Retry chip, not after the in-flight request answers.
 *   - The SAME account signing in again: the queued write reaches the save's own row, under that
 *     account, once; nothing is left queued; no row is inserted.
 *   - Another account in between, then the first again: the first account's write is held across
 *     and sent as in the case above.
 * Measured first by `docs/chair/2026-12-05/sixteenth/engine-cure/tools/b3Outbox.measure.mjs`; plants
 * E-60 and E-61 (`tools/plants-ec11.mjs`). Stand-ins: the auth service's listener captured; the
 * save service marked configured and its writers replaced by a recorder (no network, no account).
 */
import { describe, it, expect, beforeAll, beforeEach, vi } from 'vitest';

vi.mock('../../src/lib/sessionClient.js', () => ({ claimSession: async () => {}, startValidation: () => () => {} }));
vi.mock('../../src/lib/consentSync.js', () => ({ reconcileTelemetryConsent: async () => {} }));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { useStore } from '../../src/store/index.js';
import { auth as authService } from '../../src/lib/auth.js';
import { saves } from '../../src/lib/saves.js';
import { forgetEvictedSave } from '../../src/store/evictedSaveMemory.js';
import { initOutbox, retryOutboxPersist } from '../../src/store/campaignSliceShared.js';
import { peekOps, resetOutbox, setOutboxScheduler } from '../../src/store/outbox.js';

const USER = { id: 'u-ob-a', email: 'a@example.invalid' };
const OTHER_USER = { id: 'u-ob-b', email: 'b@example.invalid' };
const SESSION = { access_token: 'tok' };
// A save id of its own per arm: a commit's applied receipt outlives a queue reset in one process.
let SAVE_ID = 'save-ob-a';
let arm = 0;
const QUEUED_NAME = 'Queued At The Eviction';
let world;
let listener = null;
let mode = 'fail';
let beforeEviction = true;
const writes = [];
const held = [];
const timers = [];
const tick = () => new Promise((r) => setTimeout(r, 20));
const settle = async (n = 8) => { for (let i = 0; i < n; i += 1) await tick(); };

beforeAll(async () => {
  await loadGenerationLawPayloads();
  world = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'ec11-ob' });
  vi.spyOn(authService, 'onAuthChange').mockImplementation((cb) => { listener = cb; return () => {}; });
  vi.spyOn(authService, 'getSession').mockResolvedValue({ user: USER, session: SESSION, tier: 'premium', role: null });
  vi.spyOn(authService, 'signOutLocalSession').mockResolvedValue(undefined);
  saves.isConfigured = true;
  for (const m of ['save', 'update', 'upsert', 'delete', 'mutateBatch']) {
    saves[m] = (...a) => {
      const body = JSON.stringify(a);
      writes.push({
        method: m,
        row: m === 'save' ? null : String(a[0]?.id ?? a[0]),
        namesFirstSave: body.includes(SAVE_ID),
        carriesQueued: body.includes(QUEUED_NAME),
        asAccount: useStore.getState().auth?.user?.id ?? null,
      });
      // Before the eviction every write fails (queued on the backoff ladder) or hangs in flight.
      if (beforeEviction && mode === 'fail') return Promise.reject(new Error('network down (stand-in)'));
      if (beforeEviction && mode === 'inflight') return new Promise((res) => { held.push(() => res(undefined)); });
      return Promise.resolve(m === 'save' ? 'new-row' : undefined);
    };
  }
}, 120_000);

beforeEach(() => {
  localStorage.clear();
  resetOutbox();
  forgetEvictedSave();
  writes.length = 0;
  held.length = 0;
  timers.length = 0;
  beforeEviction = true;
  useStore.setState((s) => {
    s.sessionEvicted = false; s.settlement = null; s.activeSaveId = null;
    s.pendingEditsQueue = []; s.pendingEditReceipts = []; s.pendingEditsClock = 0; s.savedSettlements = [];
  });
});

const signIn = (user) => listener('SIGNED_IN', user, SESSION, 'premium', null, null, false, null, true, null);
const captureTimers = () => setOutboxScheduler((fn) => { timers.push(fn); });

/** The app's own effect at a sign-in (App.jsx: initOutbox), then every road that could send. */
async function signInAndReplay(user) {
  signIn(user);
  initOutbox(user.id);
  captureTimers();
  await settle();
  for (const fn of timers.splice(0)) fn();
  await settle();
  const retry = retryOutboxPersist();
  await settle();
  for (const answer of held.splice(0)) answer();
  await retry;
  await settle();
  for (const fn of timers.splice(0)) fn();
  await settle();
}

async function commitThenEvict(withMode) {
  mode = withMode;
  arm += 1;
  SAVE_ID = `save-ob-a-${arm}`;
  await useStore.getState().initAuth();
  signIn(USER);
  initOutbox(USER.id);
  captureTimers();
  const record = { id: SAVE_ID, name: world.name, tier: world.tier, settlement: structuredClone(world), campaignState: { phase: 'draft' }, timestamp: '2026-12-01T00:00:00.000Z' };
  useStore.getState().setSavedSettlements([record]);
  useStore.getState().hydrateFromSave(record);
  useStore.setState((s) => { s.draftOrigin = 'account'; });
  const npc = useStore.getState().settlement.npcs[0];
  await useStore.getState().queueEdit('rename-npc', { npcId: npc.id, newName: QUEUED_NAME });
  const commit = await useStore.getState().commitPendingEdits();
  await settle(3);
  expect(commit.status).toBe('applied');
  // The write is in the outbox, the first account's, not yet landed.
  expect(peekOps().filter((o) => o.saveId === SAVE_ID && o.ownerId === USER.id).length).toBeGreaterThan(0);
  beforeEviction = false;
  useStore.getState().evictSession();
  listener('SIGNED_OUT', null, null);
  initOutbox(null);
  await settle();
  writes.length = 0;
}

describe('B3-2 unit 3: a write queued in the outbox at the eviction', () => {
  for (const withMode of ['fail', 'inflight']) {
    it(`another account signing in: no call names the first account's save or carries its content (${withMode})`, async () => {
      await commitThenEvict(withMode);
      await signInAndReplay(OTHER_USER);
      expect(useStore.getState().auth?.user?.id).toBe(OTHER_USER.id);
      expect(writes.filter((w) => w.namesFirstSave || w.carriesQueued)).toEqual([]);
      expect(writes).toEqual([]);
      expect(peekOps().filter((o) => o.saveId === SAVE_ID)).toEqual([]);
    }, 60_000);

    it(`the same account signing in again: the queued write reaches the save's own row once, under that account (${withMode})`, async () => {
      await commitThenEvict(withMode);
      await signInAndReplay(USER);
      const carrying = writes.filter((w) => w.carriesQueued);
      expect(carrying.length).toBe(1);
      expect(carrying[0]).toMatchObject({ method: 'update', row: SAVE_ID, asAccount: USER.id });
      expect(writes.every((w) => w.method === 'update' && w.row === SAVE_ID && w.asAccount === USER.id)).toBe(true);
      expect(peekOps()).toEqual([]);
    }, 60_000);
  }

  it('another account in between, then the first again: the first account\'s write is held across and sent under it', async () => {
    await commitThenEvict('fail');
    await signInAndReplay(OTHER_USER);
    expect(writes).toEqual([]);
    listener('SIGNED_OUT', null, null);
    initOutbox(null);
    await settle();
    await signInAndReplay(USER);
    const carrying = writes.filter((w) => w.carriesQueued);
    expect(carrying.length).toBe(1);
    expect(carrying[0]).toMatchObject({ method: 'update', row: SAVE_ID, asAccount: USER.id });
    expect(peekOps()).toEqual([]);
  }, 60_000);
});
