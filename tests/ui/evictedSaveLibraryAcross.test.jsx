/** @vitest-environment jsdom */
/**
 * UNIT B3-2, THE LIBRARY ACROSS THE SIGN-IN (ENGINE-CURE 10, unit 1). In the Library, after the SAME
 * account signs in again in the same tab with the SAME save open, the page is as the control (no
 * eviction) leaves it: the save's id held, the detail open on that save with the LIVE town bound
 * (not re-read from the stored row), and its staged edits the save's, committing to its own row.
 * For any other owner the Library's owner-boundary clear is what it is today; the give-back's mark
 * is memory only and spent once.
 *
 * The real store, the real SettlementsPanel and SettlementDetail routed by the real `useRoute`; the
 * auth service stood in for (its listener captured); the save service's `list` answers the signed-in
 * account's own rows; its writers are wrapped so every call is recorded with its row, its arguments
 * and the account the page held (they still run, in this build's local mode). No real account, no
 * network. Measured first by docs/chair/2026-12-05/sixteenth/engine-cure/tools/b3LibraryE2E.measure.mjs.
 */
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import React from 'react';
import { render, act, cleanup } from '@testing-library/react';

vi.mock('../../src/lib/sessionClient.js', () => ({ claimSession: async () => {}, startValidation: () => () => {} }));
vi.mock('../../src/lib/consentSync.js', () => ({ reconcileTelemetryConsent: async () => {} }));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { useStore } from '../../src/store/index.js';
import { auth as authService } from '../../src/lib/auth.js';
import { saves } from '../../src/lib/saves.js';
import { useRoute, navigate } from '../../src/hooks/useRoute.js';
import { loadCampaignRuntimeView } from '../../src/store/campaignRuntimeView.js';
import {
  forgetEvictedSave, rememberEvictedSave, takeEvictedSaveFor, markGivenBack, takeGivenBackFor,
} from '../../src/store/evictedSaveMemory.js';
import { clearSavedSettlementsCache } from '../../src/store/savedSettlementsHydration.js';

const USER = { id: 'u-lib-a', email: 'a@example.invalid' };
const OTHER_USER = { id: 'u-lib-b', email: 'b@example.invalid' };
const SESSION = { access_token: 'tok' };
const SAVE_ID = 'save-lib-a';
const TS = '2026-12-01T00:00:00.000Z';
let world;
let record;
let SettlementsPanel;
let listener = null;
const writes = [];
const tick = () => new Promise((r) => setTimeout(r, 25));
const settle = async (n = 12) => { for (let i = 0; i < n; i += 1) await act(async () => { await tick(); }); };

beforeAll(async () => {
  await loadGenerationLawPayloads();
  world = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'ec10-lib' });
  record = { id: SAVE_ID, name: world.name, tier: world.tier, settlement: structuredClone(world), campaignState: { phase: 'draft' }, timestamp: TS };
  vi.spyOn(authService, 'onAuthChange').mockImplementation((cb) => { listener = cb; return () => {}; });
  vi.spyOn(authService, 'getSession').mockResolvedValue({ user: USER, session: SESSION, tier: 'premium', role: null });
  vi.spyOn(authService, 'signOutLocalSession').mockResolvedValue(undefined);
  vi.spyOn(authService, 'signOut').mockImplementation(async () => { listener?.('SIGNED_OUT', null, null); });
  // The stand-in store: the rows live in this build's local store (the real local writers write
  // there); `list` answers them to the first account only.
  const realList = saves.list;
  saves.list = async () => (useStore.getState().auth?.user?.id === USER.id ? realList() : []);
  for (const m of ['save', 'update', 'upsert', 'mutateBatch']) {
    const real = saves[m];
    if (typeof real !== 'function') continue;
    saves[m] = (...a) => {
      writes.push({
        method: m,
        row: m === 'save' || m === 'mutateBatch' ? null : String(a[0]?.id ?? a[0]),
        args: JSON.stringify(a),
        asAccount: useStore.getState().auth?.user?.id ?? null,
      });
      return real(...a);
    };
  }
  const m = await loadCampaignRuntimeView(useStore, () => import('../../src/components/SettlementsPanel.jsx'));
  SettlementsPanel = m.default;
}, 180_000);

const signIn = (user = USER) => listener('SIGNED_IN', user, SESSION, 'premium', null, null, false, null, true, null);
function Shell() {
  const r = useRoute();
  return r.view === 'settlements' ? React.createElement(SettlementsPanel, { onNavigate: () => {}, routeId: r.params?.id }) : null;
}
const npcs = () => useStore.getState().settlement?.npcs || [];
const nameOf = (npcId) => npcs().find((n) => n.id === npcId)?.name ?? null;
const stagedOwners = () => (useStore.getState().pendingEditsQueue || [])
  .filter((e) => !e?.reverted && !e?.committed).map((e) => e.ownerRef?.id ?? null);
// The saved page is open where the dossier's bar is drawn (the bar's "‹ Library" was the mark until the owner's words of 2026-12-15
// took the way back from the bar, X-2 point 3 (a); re-aimed by the place, DRAFT ACTIONS 6: the Library's list draws no bar).
const detailOpen = (view) => !!view.container.querySelector('.lk-db');

const LOCAL_KEY = 'dnd_settlement_saves';
const storedRow = () => (JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]')).find((r) => String(r.id) === SAVE_ID) || null;

/** Signed in, the Library mounted, the save opened in its detail view. */
async function openInLibrary() {
  window.history.replaceState(null, '', '/settlements');
  localStorage.setItem(LOCAL_KEY, JSON.stringify([structuredClone(record)]));
  await useStore.getState().initAuth();
  await act(async () => { signIn(); });
  const view = render(React.createElement(Shell));
  await settle();
  await act(async () => { navigate('settlements', { params: { id: SAVE_ID } }); });
  await settle();
  return view;
}
async function evict() {
  await act(async () => { useStore.getState().evictSession(); listener('SIGNED_OUT', null, null); });
  await settle();
}

/** What a page shows and holds after the sign-in, and where a staged rename's commit writes. */
async function outcome(view, liveBefore, npcId, newName) {
  const atSignIn = {
    activeSaveId: useStore.getState().activeSaveId ?? null,
    path: window.location.pathname,
    detailOpen: detailOpen(view),
    townReRead: useStore.getState().settlement !== liveBefore,
    stagedTheSave: stagedOwners().length > 0 && stagedOwners().every((o) => o === `save:${SAVE_ID}`),
  };
  writes.length = 0;
  const commit = await useStore.getState().commitPendingEdits();
  await settle();
  return {
    ...atSignIn,
    committed: commit?.ok === true && (commit?.applied || []).length === 1 && nameOf(npcId) === newName,
    inserts: writes.filter((w) => w.method === 'save').length,
    rows: [...new Set(writes.map((w) => w.row))],
    leftStaged: stagedOwners().length,
  };
}

beforeEach(() => {
  localStorage.clear();
  writes.length = 0;
  forgetEvictedSave();
  window.history.replaceState(null, '', '/settlements');
  useStore.setState((s) => {
    s.sessionEvicted = false; s.settlement = null; s.activeSaveId = null;
    s.pendingEditsQueue = []; s.pendingEditReceipts = []; s.pendingEditsClock = 0;
  });
});
afterEach(() => { cleanup(); });

describe('B3-2 unit 1: the Library mounted across the sign-in', () => {
  it('the same account, the Library mounted across with the save open: the page is as the control leaves it, the town re-read from the stored row', async () => {
    // THE CONTROL: no eviction; the same account signs in again.
    let view = await openInLibrary();
    let a = npcs()[0];
    await useStore.getState().queueEdit('rename-npc', { npcId: a.id, newName: 'Library Control Rename' });
    let live = useStore.getState().settlement;
    await act(async () => { signIn(); });
    await settle();
    const control = await outcome(view, live, a.id, 'Library Control Rename');
    cleanup();
    forgetEvictedSave();
    useStore.setState((s) => { s.settlement = null; s.activeSaveId = null; s.pendingEditsQueue = []; });

    // THE EVICTION: the Library stays mounted across the sign-out and the sign-in.
    view = await openInLibrary();
    a = npcs()[0];
    await useStore.getState().queueEdit('rename-npc', { npcId: a.id, newName: 'Library Across Rename' });
    await evict();
    live = useStore.getState().settlement;
    await act(async () => { signIn(); });
    await settle();
    const across = await outcome(view, live, a.id, 'Library Across Rename');

    expect(control).toEqual({
      activeSaveId: SAVE_ID, path: `/settlements/${SAVE_ID}`, detailOpen: true, townReRead: false,
      stagedTheSave: true, committed: true, inserts: 0, rows: [SAVE_ID], leftStaged: 0,
    });
    // The one difference, ruled: the reopen is the Library's own open, which re-reads the stored row.
    expect(across).toEqual({ ...control, townReRead: true });
  }, 180_000);

  it('the stored row changed by another device while this page was evicted: nothing it wrote is overwritten, and the edits staged on the page are said, not written over it', async () => {
    const view = await openInLibrary();
    const [a, b, c, , e] = npcs();
    await useStore.getState().queueEdit('rename-npc', { npcId: a.id, newName: 'Library Changed Before' });
    await evict();
    await useStore.getState().queueEdit('rename-npc', { npcId: b.id, newName: 'Library Changed Between' });
    // ANOTHER DEVICE (the same account) writes the row: the person this page renamed, and one it never touched.
    const rows = JSON.parse(localStorage.getItem(LOCAL_KEY));
    rows[0].settlement.npcs[0].name = 'Other Device Same Person';
    rows[0].settlement.npcs[4].name = 'Other Device Untouched';
    rows[0].timestamp = '2026-12-05T00:00:00.000Z';
    localStorage.setItem(LOCAL_KEY, JSON.stringify(rows));
    await act(async () => { signIn(); });
    await settle();
    expect(useStore.getState().activeSaveId).toBe(SAVE_ID);
    expect(detailOpen(view)).toBe(true);
    await useStore.getState().queueEdit('rename-npc', { npcId: c.id, newName: 'Library Changed After' });
    writes.length = 0;
    const commit = await useStore.getState().commitPendingEdits();
    await settle();
    const stored = storedRow().settlement.npcs;
    expect(stored.find((n) => n.id === e.id).name).toBe('Other Device Untouched');
    expect(stored.find((n) => n.id === a.id).name).toBe('Other Device Same Person');
    expect(stored.find((n) => n.id === c.id).name).toBe('Library Changed After');
    expect((commit?.applied || []).length).toBe(1);
    expect((commit?.failed || []).length).toBe(2);
    expect(view.container.textContent).toContain('2 changes need attention');
    expect(writes.filter((w) => w.method === 'save')).toEqual([]);
    expect(writes.every((w) => w.row === SAVE_ID)).toBe(true);
  }, 180_000);

  it('ANOTHER account signs in with the Library mounted across and the first account\'s save open: no id, nothing of the first on screen, and no write names the first account\'s save', async () => {
    const view = await openInLibrary();
    const [a, b] = npcs();
    await useStore.getState().queueEdit('rename-npc', { npcId: a.id, newName: 'Library Other Before' });
    await evict();
    await useStore.getState().queueEdit('rename-npc', { npcId: b.id, newName: 'Library Other Between' });
    await act(async () => { signIn(OTHER_USER); });
    await settle();
    expect(useStore.getState().activeSaveId).toBe(null);
    expect(detailOpen(view)).toBe(false);
    expect(window.location.pathname).toBe('/settlements');
    expect(view.container.textContent.trim().length, 'the Library page prints').toBeGreaterThan(0);
    expect(view.container.textContent).not.toContain(world.name); // anchored: the Library page prints, on the line above
    await useStore.getState().commitPendingEdits();
    const c = npcs()[2];
    await useStore.getState().queueEdit('rename-npc', { npcId: c.id, newName: 'Library Other After' });
    await useStore.getState().commitPendingEdits();
    await settle();
    expect(useStore.getState().activeSaveId).toBe(null);
    for (const w of writes) {
      expect(w.row).not.toBe(SAVE_ID);
      expect(w.args).not.toContain(SAVE_ID); // anchored: `args` is the write's own arguments as JSON, set for every write by the spy above
    }
    expect(writes.filter((w) => w.asAccount === OTHER_USER.id && w.args.includes(SAVE_ID))).toEqual([]);
  }, 180_000);

  it('a sign-out the person asked for after the eviction, with the Library mounted: nothing is given back at the next sign-in', async () => {
    const view = await openInLibrary();
    await evict();
    await act(async () => { await useStore.getState().authSignOut(); });
    await settle();
    await act(async () => { signIn(); });
    await settle();
    expect(useStore.getState().activeSaveId).toBe(null);
    expect(detailOpen(view)).toBe(false);
    expect(window.location.pathname).toBe('/settlements');
  }, 180_000);

  it('the Library mounted only AFTER the sign-in, on the bare list: unchanged from today (the mount empties the id)', async () => {
    const view = await openInLibrary();
    cleanup();
    window.history.replaceState(null, '', '/settlements');
    await evict();
    await act(async () => { signIn(); });
    await settle();
    expect(useStore.getState().activeSaveId).toBe(SAVE_ID);
    void view;
    const after = render(React.createElement(Shell));
    await settle();
    expect(useStore.getState().activeSaveId).toBe(null);
    expect(detailOpen(after)).toBe(false);
  }, 180_000);

  it('the give-back\'s mark: kept only for that account, that save and that town; spent once; dropped by every road that drops the memory; the clear keeps only that very id', () => {
    const at = { ownerId: USER.id, activeSaveId: SAVE_ID, townId: 'town-1' };
    const mark = () => markGivenBack({ userId: USER.id, saveId: SAVE_ID, townId: 'town-1' });
    mark();
    expect(takeGivenBackFor(at)).toBe(SAVE_ID);
    expect(takeGivenBackFor(at)).toBe(null);
    mark();
    expect(takeGivenBackFor({ ...at, ownerId: OTHER_USER.id })).toBe(null);
    expect(takeGivenBackFor(at)).toBe(null);
    mark();
    expect(takeGivenBackFor({ ...at, activeSaveId: 'another-save' })).toBe(null);
    mark();
    expect(takeGivenBackFor({ ...at, townId: 'town-2' })).toBe(null);
    mark(); forgetEvictedSave();
    expect(takeGivenBackFor(at)).toBe(null);
    mark(); rememberEvictedSave({ userId: USER.id, saveId: SAVE_ID, townId: 'town-1' });
    expect(takeGivenBackFor(at)).toBe(null);
    mark(); takeEvictedSaveFor({ userId: USER.id, townId: 'town-1', activeSaveId: null });
    expect(takeGivenBackFor(at)).toBe(null);
    const state = { savedSettlements: [1], savedSettlementsLoaded: true, savedSettlementsOwnerId: USER.id, savedSettlementsHydrationGeneration: 0, activeSaveId: SAVE_ID };
    const set = (fn) => fn(state);
    clearSavedSettlementsCache(set, USER.id, { keepActiveSaveId: 'another-save' });
    expect(state.activeSaveId).toBe(null);
    state.activeSaveId = SAVE_ID;
    clearSavedSettlementsCache(set, USER.id, { keepActiveSaveId: SAVE_ID });
    expect(state.activeSaveId).toBe(SAVE_ID);
    expect(state.savedSettlements).toEqual([]);
    expect(state.savedSettlementsHydrationGeneration).toBe(2);
    clearSavedSettlementsCache(set, OTHER_USER.id);
    expect(state.activeSaveId).toBe(null);
  });
});
