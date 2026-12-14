/** @vitest-environment jsdom */
/**
 * ENGINE-CURE 11, unit 3's MEASURE: A WRITE QUEUED IN THE DURABLE OUTBOX AT THE EVICTION.
 * A saved town is open; a rename is staged and committed; its whole-town write goes into the durable
 * outbox (the configured build's road: `persistSaveUpdate` enqueues, then attempts once) and either
 * FAILS its first attempt (MODE=fail: queued on the backoff ladder, a retry timer scheduled) or is
 * still IN FLIGHT (MODE=inflight: the request has left and not answered). Then the eviction's
 * sign-out, and:
 *   CASE=other  ANOTHER account signs in in the same tab;
 *   CASE=same   the SAME account signs in again in the same tab;
 *   CASE=otherThenSame  another account signs in, signs out, and the first signs in again.
 * After each sign-in the app's own effect runs (`initOutbox(<account>)`, App.jsx), every retry timer
 * the outbox scheduled is fired, the chip's Retry (`retryOutboxPersist`) is pressed, and an in-flight
 * request is answered. Every call to the save service's writers is recorded with its row, whether it
 * names the first account's save or carries the queued content, and the account the page held.
 *
 * Not a test (no `.test.` in its name). Each case its own process. Run:
 *   MEASURE=b3Outbox.measure.mjs WMODE=<fail|inflight> CASE=<other|same|otherThenSame> OUT=<file.jsonl> \
 *     npx vitest run --config docs/chair/2026-12-05/sixteenth/engine-cure/tools/vitest.tools.config.mjs
 *
 * Stand-ins: the auth service's listener captured (as every tool of this lane); the save service
 * marked configured and its writers replaced by the recorder (no network, no real account). The
 * outbox's scheduler is captured so its retry timers fire when this tool says, not by the clock.
 */
import { describe, it as vit, beforeAll, vi } from 'vitest';
import { appendFileSync } from 'node:fs';

vi.mock('../../../../../../src/lib/sessionClient.js', () => ({ claimSession: async () => {}, startValidation: () => () => {} }));
vi.mock('../../../../../../src/lib/consentSync.js', () => ({ reconcileTelemetryConsent: async () => {} }));

import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { useStore } from '../../../../../../src/store/index.js';
import { auth as authService } from '../../../../../../src/lib/auth.js';
import { saves } from '../../../../../../src/lib/saves.js';
import { initOutbox, retryOutboxPersist } from '../../../../../../src/store/campaignSliceShared.js';
import { peekOps, setOutboxScheduler } from '../../../../../../src/store/outbox.js';

const OUT = process.env.OUT || 'b3Outbox.rows.jsonl';
const MODE = process.env.WMODE || 'fail';
const CASE = process.env.CASE || 'other';
const row = (o) => appendFileSync(OUT, JSON.stringify({ MODE, CASE, ...o }) + '\n');

const USER = { id: 'u-ob-a', email: 'a@example.invalid' };
const OTHER = { id: 'u-ob-b', email: 'b@example.invalid' };
const SESSION = { access_token: 'tok' };
const SAVE_ID = 'save-ob-a';
const QUEUED_NAME = 'Queued At Eviction';
const writes = [];
const timers = [];
let listener = null;
let calls = 0;
let beforeEviction = true;
const held = [];
const tick = () => new Promise((r) => setTimeout(r, 20));
const settle = async (n = 8) => { for (let i = 0; i < n; i += 1) await tick(); };

beforeAll(async () => {
  await loadGenerationLawPayloads();
  vi.spyOn(authService, 'onAuthChange').mockImplementation((cb) => { listener = cb; return () => {}; });
  vi.spyOn(authService, 'getSession').mockResolvedValue({ user: USER, session: SESSION, tier: 'premium', role: null });
  vi.spyOn(authService, 'signOutLocalSession').mockResolvedValue(undefined);
  saves.isConfigured = true;
  for (const m of ['save', 'update', 'upsert', 'delete', 'mutateBatch']) {
    saves[m] = (...a) => {
      const body = JSON.stringify(a);
      calls += 1;
      writes.push({
        n: calls,
        method: m,
        row: m === 'save' ? null : String(a[0]?.id ?? a[0]),
        namesFirstSave: body.includes(SAVE_ID),
        carriesQueued: body.includes(QUEUED_NAME),
        asAccount: useStore.getState().auth?.user?.id ?? null,
        expectedOwner: a[2]?.expectedOwnerId ?? a[1]?.expectedOwnerId ?? null,
      });
      // Before the eviction every write fails (MODE=fail) or hangs unanswered (MODE=inflight).
      if (beforeEviction && MODE === 'fail') return Promise.reject(new Error('network down (stand-in)'));
      if (beforeEviction && MODE === 'inflight') return new Promise((res) => { held.push(() => res(undefined)); });
      return Promise.resolve(m === 'save' ? 'new-row' : undefined);
    };
  }
}, 120_000);

const signIn = (u) => listener('SIGNED_IN', u, SESSION, 'premium', null, null, false, null, true, null);
const queue = () => peekOps().map((o) => ({ owner: o.ownerId, save: o.saveId, status: o.status }));
async function afterSignIn(u, label) {
  signIn(u);
  initOutbox(u.id);
  setOutboxScheduler((fn) => { timers.push(fn); });
  await settle();
  for (const fn of timers.splice(0)) fn();
  await settle();
  // The chip's Retry is pressed, and THEN the request still in flight answers (awaiting the Retry
  // first would wait forever on that request's own per-save gate).
  const retry = retryOutboxPersist();
  await settle();
  for (const answer of held.splice(0)) answer();
  await retry;
  await settle();
  for (const fn of timers.splice(0)) fn();
  await settle();
  row({ at: label, account: useStore.getState().auth?.user?.id ?? null, activeSaveId: useStore.getState().activeSaveId ?? null, queue: queue(), syncError: useStore.getState().campaignSyncError ?? null });
}

describe('unit 3: a write queued at the eviction', () => {
  vit(`${MODE} ${CASE}`, async () => {
    localStorage.clear();
    const world = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'ec11-ob' });
    await useStore.getState().initAuth();
    signIn(USER);
    initOutbox(USER.id);
    setOutboxScheduler((fn) => { timers.push(fn); });
    const record = { id: SAVE_ID, name: world.name, tier: world.tier, settlement: structuredClone(world), campaignState: { phase: 'draft' }, timestamp: '2026-12-01T00:00:00.000Z' };
    useStore.getState().setSavedSettlements([record]);
    useStore.getState().hydrateFromSave(record);
    useStore.setState((s) => { s.draftOrigin = 'account'; });
    const npc = useStore.getState().settlement.npcs[0];
    await useStore.getState().queueEdit('rename-npc', { npcId: npc.id, newName: QUEUED_NAME });
    const commit = await useStore.getState().commitPendingEdits();
    await settle(3);
    row({ at: 'committed, before the eviction', commit: commit?.status ?? commit?.outcome ?? null, queue: queue(), writes: writes.splice(0) });

    beforeEviction = false;
    useStore.getState().evictSession();
    listener('SIGNED_OUT', null, null);
    initOutbox(null);
    await settle();
    row({ at: 'evicted', queue: queue(), writes: writes.splice(0) });

    if (CASE === 'other' || CASE === 'otherThenSame') {
      await afterSignIn(OTHER, 'another account signed in');
      row({ at: 'writes while another account was signed in', writes: writes.splice(0) });
    }
    if (CASE === 'otherThenSame') {
      listener('SIGNED_OUT', null, null);
      initOutbox(null);
      await settle();
    }
    if (CASE === 'same' || CASE === 'otherThenSame') {
      await afterSignIn(USER, 'the same account signed in again');
      row({ at: 'writes after the same account signed in again', writes: writes.splice(0) });
    }
  }, 120_000);
});
