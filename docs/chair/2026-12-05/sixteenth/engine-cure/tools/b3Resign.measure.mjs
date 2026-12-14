/** @vitest-environment jsdom */
/**
 * ENGINE-CURE 8, unit B3-2's MEASURE: does a SAVED settlement come loose from its save across the
 * eviction's sign-out and a sign-in in the same tab by the SAME account (the password road)?
 *   (i)   is `activeSaveId` the save's id again after the SIGNED_IN?
 *   (ii)  what does a save then do: update that save, or write a second one?
 *   (iii) does a rename staged before the eviction reach the save?
 * A control row runs the same steps with no eviction.
 *
 * Not a test (no `.test.` in its name). Run:
 *   MEASURE=b3Resign.measure.mjs OUT=<file.jsonl> npx vitest run \
 *     --config docs/chair/2026-12-05/sixteenth/engine-cure/tools/vitest.tools.config.mjs
 *
 * The real store and its persist middleware; the auth service is stood in for as in
 * `b3Draft.measure.mjs` (its listener captured, so the store's own listener is driven). The save
 * service's write methods are spied (they still run, in this build's local mode) so every write and
 * the row it names is recorded. No real account, no network.
 */
import { describe, it, beforeAll, vi } from 'vitest';
import { appendFileSync } from 'node:fs';

const OUT = process.env.OUT || 'b3Resign.rows.jsonl';
const row = (o) => appendFileSync(OUT, JSON.stringify(o) + '\n');

vi.mock('../../../../../../src/lib/sessionClient.js', () => ({ claimSession: async () => {}, startValidation: () => () => {} }));
vi.mock('../../../../../../src/lib/consentSync.js', () => ({ reconcileTelemetryConsent: async () => {} }));

import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { useStore } from '../../../../../../src/store/index.js';
import { auth as authService } from '../../../../../../src/lib/auth.js';
import { saves } from '../../../../../../src/lib/saves.js';

const USER = { id: 'u-b3r', email: 'e@example.invalid' };
const SESSION = { access_token: 'tok' };
const SAVE_ID = 'save-b3r';
let world;
let listener = null;
const writes = [];
const tick = () => new Promise((r) => setTimeout(r, 30));

beforeAll(async () => {
  await loadGenerationLawPayloads();
  world = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'ec8-b3r' });
  vi.spyOn(authService, 'onAuthChange').mockImplementation((cb) => { listener = cb; return () => {}; });
  vi.spyOn(authService, 'getSession').mockResolvedValue({ user: USER, session: SESSION, tier: 'premium', role: null });
  vi.spyOn(authService, 'signOutLocalSession').mockResolvedValue(undefined);
  for (const m of ['save', 'update', 'upsert', 'mutateBatch']) {
    const real = saves[m];
    if (typeof real !== 'function') continue;
    saves[m] = (...a) => {
      writes.push({ method: m, id: m === 'save' ? null : (m === 'mutateBatch' ? JSON.stringify(a[0]).slice(0, 120) : String(a[0]?.id ?? a[0])), keys: m === 'update' ? Object.keys(a[1] || {}) : null });
      return real(...a);
    };
  }
}, 120_000);

const signIn = () => listener('SIGNED_IN', USER, SESSION, 'premium', null, null, false, null, true, null);

function snap() {
  const s = useStore.getState();
  const staged = (s.pendingEditsQueue || []).filter((e) => !e?.reverted && !e?.committed);
  return {
    activeSaveId: s.activeSaveId ?? null,
    librarySize: (s.savedSettlements || []).length,
    stagedInMemory: staged.length,
    stagedOwners: staged.map((e) => e.ownerRef?.id ?? null),
    stagedForThisOwner: s.pendingEditCommandScope ? null : undefined,
  };
}

async function run(evict) {
  localStorage.clear();
  writes.length = 0;
  useStore.setState((s) => { s.sessionEvicted = false; s.settlement = null; s.activeSaveId = null; s.pendingEditsQueue = []; });
  await useStore.getState().initAuth();
  signIn();
  const record = { id: SAVE_ID, name: world.name, tier: world.tier, settlement: structuredClone(world), campaignState: { phase: 'draft' } };
  useStore.getState().setSavedSettlements([record]);
  useStore.getState().hydrateFromSave(record);
  useStore.setState((s) => { s.draftOrigin = 'account'; });
  const npc = (useStore.getState().settlement?.npcs || [])[0];
  const queued = await useStore.getState().queueEdit('rename-npc', { npcId: npc?.id, newName: 'Staged Before Eviction' });
  const before = snap();
  if (evict) {
    useStore.getState().evictSession();
    listener('SIGNED_OUT', null, null);
  }
  const afterSignOut = snap();
  if (evict) signIn();
  const afterSignIn = snap();
  // The Library lists the account's saves again (what the Library's hydration does after a sign-in).
  useStore.getState().setSavedSettlements([record]);
  const afterLibrary = snap();
  // (iii) the staged rename committed.
  let commit;
  try { commit = await useStore.getState().commitPendingEdits(); } catch (e) { commit = { threw: String(e?.message || e) }; }
  for (let i = 0; i < 10; i++) await tick();
  const npcAfter = (useStore.getState().settlement?.npcs || []).find((n) => n.id === npc?.id);
  const commitWrites = writes.splice(0);
  // (ii) an edit made after the sign-in, staged and committed as the person would: where it is written.
  const npc2 = (useStore.getState().settlement?.npcs || [])[1];
  await useStore.getState().queueEdit('rename-npc', { npcId: npc2?.id, newName: 'Edited After Sign-In' });
  const newOwner = (useStore.getState().pendingEditsQueue || []).filter((e) => !e?.reverted).map((e) => e.ownerRef?.id).pop() ?? null;
  let commit2;
  try { commit2 = await useStore.getState().commitPendingEdits(); } catch (e) { commit2 = { threw: String(e?.message || e) }; }
  for (let i = 0; i < 10; i++) await tick();
  const townRename = { ownerOfNewEdit: newOwner, ok: commit2?.ok ?? null, status: commit2?.status ?? null, threw: commit2?.threw ?? null,
    npc2OnScreen: (useStore.getState().settlement?.npcs || []).find((n) => n.id === npc2?.id)?.name ?? null };
  const renameWrites = writes.splice(0);
  row({
    evict, queued: queued ? { ok: queued.ok ?? null, status: queued.status ?? null } : queued,
    before, afterSignOut, afterSignIn, afterLibrary,
    commit: commit ? { ok: commit.ok ?? null, status: commit.status ?? null, applied: (commit.applied || []).length, failed: (commit.failed || []).map((f) => f.reason ?? f.status ?? f), stale: (commit.stale || []).map((f) => f.reason ?? f), threw: commit.threw ?? null, keys: Object.keys(commit) } : commit,
    npcNameOnScreen: npcAfter?.name ?? null,
    commitWrites,
    afterSignInEdit: townRename,
    renameWrites,
    stagedLeft: snap().stagedInMemory,
  });
}

describe('unit B3-2 measure', () => {
  it('control: no eviction', async () => { await run(false); }, 120_000);
  it('the eviction, then the same account by password in the same tab', async () => { await run(true); }, 120_000);
});
