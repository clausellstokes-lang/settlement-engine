/** @vitest-environment jsdom */
/**
 * ENGINE-CURE 9, unit B3-2, ruling 4(c)'s MEASURE: an edit made BETWEEN the eviction and the sign-in
 * is staged under a draft's owner. Once the save's id is given back, what becomes of it at the next
 * commit: does it reach the save, or stay on screen and never be written?
 *
 * Not a test (no `.test.` in its name). Run:
 *   MEASURE=b3Between.measure.mjs OUT=<file.jsonl> GIVEBACK=sim|cure npx vitest run \
 *     --config docs/chair/2026-12-05/sixteenth/engine-cure/tools/vitest.tools.config.mjs
 * GIVEBACK=sim puts the save's id back by hand at the SIGNED_IN (what the cure's give-back does,
 * before the cure exists); GIVEBACK=cure leaves it to the store's own listener (after the cure).
 *
 * Same stand-ins as `b3Resign.measure.mjs`: the real store and persist middleware, the auth service's
 * listener captured, the save service's writers wrapped to record every write and its row.
 */
import { describe, it as vit, beforeAll, vi } from 'vitest';
import { appendFileSync } from 'node:fs';

const OUT = process.env.OUT || 'b3Between.rows.jsonl';
const GIVEBACK = process.env.GIVEBACK || 'sim';
const row = (o) => appendFileSync(OUT, JSON.stringify(o) + '\n');

vi.mock('../../../../../../src/lib/sessionClient.js', () => ({ claimSession: async () => {}, startValidation: () => () => {} }));
vi.mock('../../../../../../src/lib/consentSync.js', () => ({ reconcileTelemetryConsent: async () => {} }));

import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { useStore } from '../../../../../../src/store/index.js';
import { auth as authService } from '../../../../../../src/lib/auth.js';
import { saves } from '../../../../../../src/lib/saves.js';

const USER = { id: 'u-b3b', email: 'e@example.invalid' };
const SESSION = { access_token: 'tok' };
const SAVE_ID = 'save-b3b';
let world;
let listener = null;
const writes = [];
const tick = () => new Promise((r) => setTimeout(r, 30));

beforeAll(async () => {
  await loadGenerationLawPayloads();
  world = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'ec9-b3b' });
  vi.spyOn(authService, 'onAuthChange').mockImplementation((cb) => { listener = cb; return () => {}; });
  vi.spyOn(authService, 'getSession').mockResolvedValue({ user: USER, session: SESSION, tier: 'premium', role: null });
  vi.spyOn(authService, 'signOutLocalSession').mockResolvedValue(undefined);
  for (const m of ['save', 'update', 'upsert', 'mutateBatch']) {
    const real = saves[m];
    if (typeof real !== 'function') continue;
    saves[m] = (...a) => {
      writes.push({ method: m, id: m === 'save' ? null : (m === 'mutateBatch' ? JSON.stringify(a[0]).slice(0, 120) : String(a[0]?.id ?? a[0])) });
      return real(...a);
    };
  }
}, 120_000);

const signIn = () => listener('SIGNED_IN', USER, SESSION, 'premium', null, null, false, null, true, null);
const names = () => (useStore.getState().settlement?.npcs || []).map((n) => n.name);
function staged() {
  const s = useStore.getState();
  return (s.pendingEditsQueue || []).filter((e) => !e?.reverted && !e?.committed)
    .map((e) => ({ owner: e.ownerRef?.id ?? null, scope: e.ownerRef?.scope ?? null, kind: e.kind }));
}

async function run(withBefore, { ts = null, commitBetween = false, listLibrary = false, editAfter = false } = {}) {
  localStorage.clear();
  writes.length = 0;
  useStore.setState((s) => { s.sessionEvicted = false; s.settlement = null; s.activeSaveId = null; s.pendingEditsQueue = []; s.pendingEditReceipts = []; s.pendingEditsClock = 0; s.savedSettlements = []; });
  await useStore.getState().initAuth();
  signIn();
  const record = { id: SAVE_ID, name: world.name, tier: world.tier, settlement: structuredClone(world), campaignState: { phase: 'draft' }, ...(ts ? { timestamp: ts } : {}) };
  useStore.getState().setSavedSettlements([record]);
  useStore.getState().hydrateFromSave(record);
  useStore.setState((s) => { s.draftOrigin = 'account'; });
  const [n0, n1] = useStore.getState().settlement.npcs;
  if (withBefore) await useStore.getState().queueEdit('rename-npc', { npcId: n0.id, newName: 'Staged Before Eviction' });
  useStore.getState().evictSession();
  listener('SIGNED_OUT', null, null);
  // THE EDIT MADE BETWEEN: signed out, the town still on screen.
  const between = await useStore.getState().queueEdit('rename-npc', { npcId: n1.id, newName: 'Edited While Signed Out' });
  let betweenCommit = null;
  if (commitBetween) {
    writes.length = 0;
    const c = await useStore.getState().commitPendingEdits();
    for (let i = 0; i < 10; i++) await tick();
    betweenCommit = { ok: c?.ok ?? null, status: c?.status ?? null, onScreen: names()[1] === 'Edited While Signed Out', writes: writes.splice(0) };
  }
  const stagedBetween = staged();
  signIn();
  if (GIVEBACK === 'sim') useStore.setState((s) => { if (s.activeSaveId == null) s.activeSaveId = SAVE_ID; });
  const afterSignIn = { activeSaveId: useStore.getState().activeSaveId ?? null, staged: staged() };
  if (listLibrary) useStore.getState().setSavedSettlements([record]);
  writes.length = 0;
  let savedPayloadHasBetween = null;
  if (editAfter) {
    const n2 = useStore.getState().settlement.npcs[2];
    await useStore.getState().queueEdit('rename-npc', { npcId: n2.id, newName: 'Edited After Sign-In' });
  }
  let commit;
  try { commit = await useStore.getState().commitPendingEdits(); } catch (e) { commit = { threw: String(e?.message || e) }; }
  for (let i = 0; i < 10; i++) await tick();
  const after = names();
  const savedEntry = (useStore.getState().savedSettlements || []).find((e) => e.id === SAVE_ID);
  savedPayloadHasBetween = savedEntry ? (savedEntry.settlement?.npcs || [])[1]?.name === 'Edited While Signed Out' : null;
  row({
    giveBack: GIVEBACK, withBefore, ts: !!ts, commitBetween, listLibrary, editAfter, betweenCommit, savedPayloadHasBetween,
    between: between ? { ok: between.ok ?? null, status: between.status ?? null } : between,
    stagedBetween, afterSignIn,
    commit: commit ? { ok: commit.ok ?? null, status: commit.status ?? null, applied: (commit.applied || []).length, failed: (commit.failed || []).length, threw: commit.threw ?? null } : commit,
    n0OnScreen: after[0] === 'Staged Before Eviction', n1OnScreen: after[1] === 'Edited While Signed Out',
    writes: writes.splice(0),
    stagedLeft: staged(),
  });
}

// Each case runs in its own process (CASE=1..6): a commit's applied-receipt memory outlives a
// queue reset inside one process, so a repeated case would read 'already-applied'.
const CASE = Number(process.env.CASE || 0);
let n = 0;
const it = (name, fn, t) => { n += 1; return (CASE === 0 || CASE === n) ? vit(name, fn, t) : vit.skip(name, fn, t); };
describe('unit B3-2 ruling 4(c) measure', () => {
  it('only an edit made between', async () => { await run(false); }, 120_000);
  it('a rename staged before, and an edit made between', async () => { await run(true); }, 120_000);
  it('a save with a timestamp: a rename staged before; the Library lists the save after the sign-in', async () => { await run(true, { ts: '2026-12-01T00:00:00.000Z', listLibrary: true }); }, 120_000);
  it('a save with a timestamp: a rename staged before; no Library listing', async () => { await run(true, { ts: '2026-12-01T00:00:00.000Z' }); }, 120_000);
  it('an edit made AND committed between; after the sign-in, a fresh edit committed', async () => { await run(false, { commitBetween: true, listLibrary: true, editAfter: true }); }, 120_000);
  it('an edit made AND committed between; nothing after', async () => { await run(false, { commitBetween: true, listLibrary: true }); }, 120_000);
});
