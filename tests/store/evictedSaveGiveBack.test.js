/** @vitest-environment jsdom */
/**
 * UNIT B3-2 (ENGINE-CURE 9): WHEN THE SAME ACCOUNT SIGNS IN AGAIN IN THE SAME TAB AFTER THE
 * EVICTION, THE SAVED TOWN STILL ON SCREEN IS ITS SAVE'S AGAIN, AND EVERY EDIT ON SCREEN REACHES
 * THAT SAVE AT ITS COMMIT OR THE PERSON IS TOLD IT DID NOT. Nothing is dropped without a word; no
 * second row is written for the same town.
 *
 * The real store and its own auth listener; the auth service is stood in for (its listener
 * captured, so the store's own SIGNED_OUT / SIGNED_IN branches run); the save service's writers are
 * wrapped so every write is recorded with its row, its arguments and the account the page held at
 * the call (they still run, in this build's local mode). No real account, no network.
 * Measured first by docs/chair/2026-12-05/sixteenth/engine-cure/tools/b3Resign.measure.mjs and
 * b3Between.measure.mjs.
 */
import { describe, it, expect, beforeAll, beforeEach, vi } from 'vitest';

vi.mock('../../src/lib/sessionClient.js', () => ({ claimSession: async () => {}, startValidation: () => () => {} }));
vi.mock('../../src/lib/consentSync.js', () => ({ reconcileTelemetryConsent: async () => {} }));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { useStore } from '../../src/store/index.js';
import { auth as authService } from '../../src/lib/auth.js';
import { saves } from '../../src/lib/saves.js';
import { forgetEvictedSave, holdsEvictedSave } from '../../src/store/evictedSaveMemory.js';

const USER = { id: 'u-b3-a', email: 'a@example.invalid' };
const OTHER_USER = { id: 'u-b3-b', email: 'b@example.invalid' };
const SESSION = { access_token: 'tok' };
const SAVE_ID = 'save-b3-a';
const OTHER_SAVE_ID = 'save-b3-other';
const TS = '2026-12-01T00:00:00.000Z';
let world;
let otherWorld;
let listener = null;
const writes = [];
const tick = () => new Promise((r) => setTimeout(r, 25));
const settle = async () => { for (let i = 0; i < 8; i += 1) await tick(); };

beforeAll(async () => {
  await loadGenerationLawPayloads();
  world = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'ec9-b3-a' });
  otherWorld = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'ec9-b3-other' });
  vi.spyOn(authService, 'onAuthChange').mockImplementation((cb) => { listener = cb; return () => {}; });
  vi.spyOn(authService, 'getSession').mockResolvedValue({ user: USER, session: SESSION, tier: 'premium', role: null });
  vi.spyOn(authService, 'signOutLocalSession').mockResolvedValue(undefined);
  vi.spyOn(authService, 'signOut').mockImplementation(async () => { listener?.('SIGNED_OUT', null, null); });
  for (const m of ['save', 'update', 'upsert', 'mutateBatch']) {
    const real = saves[m];
    if (typeof real !== 'function') continue;
    saves[m] = (...a) => {
      writes.push({
        method: m,
        row: m === 'save' ? null : String(a[0]?.id ?? a[0]),
        args: JSON.stringify(a),
        asAccount: useStore.getState().auth?.user?.id ?? null,
      });
      return real(...a);
    };
  }
}, 120_000);

const signIn = (user = USER) => listener('SIGNED_IN', user, SESSION, 'premium', null, null, false, null, true, null);
const recordOf = (id = SAVE_ID, w = world) => ({
  id, name: w.name, tier: w.tier, settlement: structuredClone(w), campaignState: { phase: 'draft' }, timestamp: TS,
});
const npcs = () => useStore.getState().settlement?.npcs || [];
const nameOf = (npcId) => npcs().find((n) => n.id === npcId)?.name ?? null;
const stagedOwners = () => (useStore.getState().pendingEditsQueue || [])
  .filter((e) => !e?.reverted && !e?.committed).map((e) => e.ownerRef?.id ?? null);

/** A signed-in page with the saved town open; returns its first two people. */
async function openSavedTown() {
  await useStore.getState().initAuth();
  signIn();
  const record = recordOf();
  useStore.getState().setSavedSettlements([record]);
  useStore.getState().hydrateFromSave(record);
  useStore.setState((s) => { s.draftOrigin = 'account'; });
  const [a, b] = npcs();
  return { record, a, b };
}

function evict() {
  useStore.getState().evictSession();
  listener('SIGNED_OUT', null, null);
}

beforeEach(() => {
  localStorage.clear();
  writes.length = 0;
  forgetEvictedSave();
  useStore.setState((s) => {
    s.sessionEvicted = false; s.settlement = null; s.activeSaveId = null;
    s.pendingEditsQueue = []; s.pendingEditReceipts = []; s.pendingEditsClock = 0; s.savedSettlements = [];
  });
});

describe('B3-2: the saved town gets its save back when the same account signs in again in the tab', () => {
  it('the same account: the save comes back, and the rename staged before the eviction commits to its own row (no insert)', async () => {
    const { record, a } = await openSavedTown();
    await useStore.getState().queueEdit('rename-npc', { npcId: a.id, newName: 'Arm One Before' });
    evict();
    expect(useStore.getState().activeSaveId).toBe(null);
    signIn();
    expect(useStore.getState().activeSaveId).toBe(SAVE_ID);
    useStore.getState().setSavedSettlements([record]);
    writes.length = 0;
    const commit = await useStore.getState().commitPendingEdits();
    await settle();
    expect(commit?.ok).toBe(true);
    expect((commit?.applied || []).length).toBe(1);
    expect(nameOf(a.id)).toBe('Arm One Before');
    expect(writes.length).toBeGreaterThan(0);
    expect(writes.filter((w) => w.method === 'save')).toEqual([]);
    expect(writes.every((w) => w.row === SAVE_ID)).toBe(true);
    expect(stagedOwners()).toEqual([]);
  }, 120_000);

  it('ANOTHER account signs in: the page holds no save id, and no write names the first account\'s save', async () => {
    const { a } = await openSavedTown();
    await useStore.getState().queueEdit('rename-npc', { npcId: a.id, newName: 'Arm Two Before' });
    evict();
    signIn(OTHER_USER);
    expect(useStore.getState().activeSaveId).toBe(null);
    expect(holdsEvictedSave()).toBe(false);
    writes.length = 0;
    await useStore.getState().commitPendingEdits();
    const b = npcs()[1];
    await useStore.getState().queueEdit('rename-npc', { npcId: b.id, newName: 'Arm Two Other Account' });
    await useStore.getState().commitPendingEdits();
    await settle();
    // The other account signs out; the first signs in again: the memory was spent, nothing comes back.
    listener('SIGNED_OUT', null, null);
    signIn();
    expect(useStore.getState().activeSaveId).toBe(null);
    await useStore.getState().commitPendingEdits();
    await settle();
    for (const w of writes) {
      expect(w.row).not.toBe(SAVE_ID);
      expect(w.args).not.toContain(SAVE_ID); // anchored: `args` is the write's own arguments as JSON, set for every write by the spy above
    }
  }, 120_000);

  it('a sign-out the person asked for drops the memory', async () => {
    await openSavedTown();
    evict();
    expect(holdsEvictedSave()).toBe(true);
    await useStore.getState().authSignOut();
    expect(holdsEvictedSave()).toBe(false);
    signIn();
    expect(useStore.getState().activeSaveId).toBe(null);
  }, 120_000);

  describe('leaving the town drops the memory, one arm a road', () => {
    it('a new town set', async () => {
      await openSavedTown();
      evict();
      useStore.getState().setSettlement(structuredClone(otherWorld));
      expect(holdsEvictedSave()).toBe(false);
      signIn();
      expect(useStore.getState().activeSaveId).toBe(null);
    }, 120_000);

    it('the town cleared', async () => {
      await openSavedTown();
      evict();
      useStore.getState().clearSettlement();
      expect(holdsEvictedSave()).toBe(false);
      signIn();
      expect(useStore.getState().activeSaveId).toBe(null);
    }, 120_000);

    it('another save opened', async () => {
      await openSavedTown();
      evict();
      useStore.getState().hydrateFromSave(recordOf(OTHER_SAVE_ID, otherWorld));
      expect(useStore.getState().activeSaveId).toBe(OTHER_SAVE_ID);
      expect(holdsEvictedSave()).toBe(false);
      signIn();
      // The sign-in's own owner boundary empties the save id (savedSettlementsHydration); the
      // first save's id is not put in its place.
      expect(useStore.getState().activeSaveId).toBe(null);
    }, 120_000);

    it('a new generation', async () => {
      await openSavedTown();
      evict();
      await useStore.getState().generateSettlement('ec9-b3-new-generation');
      expect(useStore.getState().settlement).toBeTruthy();
      expect(holdsEvictedSave()).toBe(false);
      signIn();
      expect(useStore.getState().activeSaveId).toBe(null);
    }, 120_000);
  });

  it('the same account with a DIFFERENT town on screen, by no road at all: nothing is given back', async () => {
    await openSavedTown();
    evict();
    useStore.setState((s) => { s.settlement = structuredClone(otherWorld); });
    signIn();
    expect(useStore.getState().activeSaveId).toBe(null);
    expect(holdsEvictedSave()).toBe(false);
  }, 120_000);

  it('the same account and town, but the page already holds a save id: it is not replaced', async () => {
    await openSavedTown();
    evict();
    useStore.setState((s) => { s.activeSaveId = OTHER_SAVE_ID; });
    signIn();
    // The sign-in's own owner boundary empties it; the remembered save is not put in its place.
    expect(useStore.getState().activeSaveId).toBe(null);
    expect(holdsEvictedSave()).toBe(false);
  }, 120_000);

  it('an edit made between the eviction and the sign-in reaches the save at the commit, after the rename staged before, and the later edit wins its target', async () => {
    const { record, a, b } = await openSavedTown();
    await useStore.getState().queueEdit('rename-npc', { npcId: a.id, newName: 'Arm Six Before' });
    evict();
    await useStore.getState().queueEdit('rename-npc', { npcId: b.id, newName: 'Arm Six Between' });
    await useStore.getState().queueEdit('rename-npc', { npcId: a.id, newName: 'Arm Six Between Wins' });
    signIn();
    expect(stagedOwners()).toEqual([`save:${SAVE_ID}`, `save:${SAVE_ID}`, `save:${SAVE_ID}`]);
    useStore.getState().setSavedSettlements([record]);
    writes.length = 0;
    const commit = await useStore.getState().commitPendingEdits();
    await settle();
    expect(commit?.ok).toBe(true);
    expect((commit?.applied || []).length).toBe(3);
    expect(nameOf(b.id)).toBe('Arm Six Between');
    expect(nameOf(a.id)).toBe('Arm Six Between Wins');
    expect(stagedOwners()).toEqual([]);
    expect(writes.filter((w) => w.method === 'save')).toEqual([]);
    expect(writes.every((w) => w.row === SAVE_ID)).toBe(true);
    const saved = (useStore.getState().savedSettlements || []).find((e) => e.id === SAVE_ID);
    const savedNames = (saved?.settlement?.npcs || []).map((n) => n.name);
    expect(savedNames).toContain('Arm Six Between');
    expect(savedNames).toContain('Arm Six Between Wins');
  }, 120_000);
});
