/** @vitest-environment jsdom */
/**
 * UNIT B3-2, UNIT 2b (ENGINE-CURE 13): THE COMMIT WHILE THE EVICTION'S MEMORY IS HELD. While this
 * page is signed out by the eviction and the town on screen is the saved town the memory names, a
 * commit applies nothing and writes nothing: the edits stay staged, the caller says so in its own
 * existing sentence, and after the same account signs in again they go through the existing commit
 * path to the save's own row. Another account gets none of them and writes nothing. A town the
 * memory does not name commits as today.
 *
 * THE HOLE (measured by execution, ENGINE-CURE 12 and 13, tools/b3Hole.measure.mjs): before this
 * unit, an edit committed while signed out (the generate page's bar, the DM Screen's Table Ledger)
 * was applied to the town on screen, written nowhere, and dropped unsaid when the Library reopened
 * the save from its stored row.
 *
 * The real store; the real Library (SettlementsPanel), generate page (GenerateWizard) and DM Screen
 * (DmScreen) routed by the real `useRoute`; the auth service stood in for (its listener captured);
 * the save service's `list` answers the first account its rows; its writers wrapped so every call is
 * recorded with the row and the account the page held (they still run, in this build's local mode).
 * No real account, no network.
 */
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import React, { Suspense } from 'react';
import { render, act, cleanup, fireEvent } from '@testing-library/react';

vi.mock('../../src/lib/sessionClient.js', () => ({ claimSession: async () => {}, startValidation: () => () => {} }));
vi.mock('../../src/lib/consentSync.js', () => ({ reconcileTelemetryConsent: async () => {} }));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { useStore } from '../../src/store/index.js';
import { auth as authService } from '../../src/lib/auth.js';
import { saves } from '../../src/lib/saves.js';
import { useRoute, navigate } from '../../src/hooks/useRoute.js';
import { loadCampaignRuntimeView } from '../../src/store/campaignRuntimeView.js';
import { forgetEvictedSave, rememberEvictedSave } from '../../src/store/evictedSaveMemory.js';

const USER = { id: 'u-held-a', email: 'a@example.invalid' };
const OTHER_USER = { id: 'u-held-b', email: 'b@example.invalid' };
const SESSION = { access_token: 'tok' };
const SAVE_ID = 'save-held-a';
const LOCAL_KEY = 'dnd_settlement_saves';
const BAR_SAYS = 'Nothing was applied. The changes remain here for review.';
const LEDGER_SAYS = 'Those entries could not be applied. They remain here for review.';
// Each arm records its own words (see recordOnLedger).
const MARK = 'Committed While Signed Out';
let world;
let record;
let listener = null;
const Views = {};
const writes = [];
const tick = () => new Promise((r) => setTimeout(r, 25));
const settle = async (n = 12) => { for (let i = 0; i < n; i += 1) await act(async () => { await tick(); }); };

beforeAll(async () => {
  await loadGenerationLawPayloads();
  world = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'ec13-held' });
  record = { id: SAVE_ID, name: world.name, tier: world.tier, settlement: structuredClone(world), campaignState: { phase: 'draft' }, timestamp: '2026-12-01T00:00:00.000Z' };
  vi.spyOn(authService, 'onAuthChange').mockImplementation((cb) => { listener = cb; return () => {}; });
  vi.spyOn(authService, 'getSession').mockResolvedValue({ user: USER, session: SESSION, tier: 'premium', role: null });
  vi.spyOn(authService, 'signOutLocalSession').mockResolvedValue(undefined);
  const realList = saves.list;
  saves.list = async () => (useStore.getState().auth?.user?.id === USER.id ? realList() : []);
  for (const m of ['save', 'update', 'upsert', 'mutateBatch']) {
    const real = saves[m];
    if (typeof real !== 'function') continue;
    saves[m] = (...a) => {
      writes.push({
        method: m,
        row: m === 'save' || m === 'mutateBatch' ? null : String(a[0]?.id ?? a[0]),
        namesSave: JSON.stringify(a).includes(SAVE_ID),
        asAccount: useStore.getState().auth?.user?.id ?? null,
      });
      return real(...a);
    };
  }
  Views.settlements = (await loadCampaignRuntimeView(useStore, () => import('../../src/components/SettlementsPanel.jsx'))).default;
  Views.generate = (await loadCampaignRuntimeView(useStore, () => import('../../src/components/GenerateWizard.jsx'))).default;
  Views.screen = (await loadCampaignRuntimeView(useStore, () => import('../../src/components/screen/DmScreen.jsx'))).default;
}, 180_000);

const signIn = (user = USER) => listener('SIGNED_IN', user, SESSION, 'premium', null, null, false, null, true, null);
function Shell() {
  const r = useRoute();
  const V = Views[r.view];
  if (!V) return null;
  const props = r.view === 'settlements'
    ? { onNavigate: () => {}, routeId: r.params?.id }
    : { onNavigate: () => {}, isMobile: false, onSignIn: () => {} };
  return React.createElement(Suspense, { fallback: null }, React.createElement(V, props));
}
const npcs = () => useStore.getState().settlement?.npcs || [];
const nameOf = (npcId) => npcs().find((n) => n.id === npcId)?.name ?? null;
const staged = () => (useStore.getState().pendingEditsQueue || [])
  .filter((e) => !e?.reverted && !e?.committed && e?.status === 'staged')
  .map((e) => `${e.kind}:${e.ownerRef?.id ?? null}`);
const storedRow = () => (JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]')).find((r) => String(r.id) === SAVE_ID) || null;
const said = (view) => [...view.container.querySelectorAll('[role="alert"]')].map((e) => e.textContent.trim());
const button = (view, label) => [...view.container.querySelectorAll('button')].find((b) => b.textContent.trim() === label) || null;
const click = async (el) => { await act(async () => { fireEvent.click(el); }); await settle(40); };
const go = async (to, opts) => { await act(async () => { navigate(to, opts); }); await settle(); };

/** Signed in, the Library mounted, the save opened in its detail view; then the eviction. */
async function openThenEvict() {
  window.history.replaceState(null, '', '/settlements');
  localStorage.setItem(LOCAL_KEY, JSON.stringify([structuredClone(record)]));
  await useStore.getState().initAuth();
  await act(async () => { signIn(); });
  const view = render(React.createElement(Shell));
  await settle();
  await go('settlements', { params: { id: SAVE_ID } });
  await act(async () => { useStore.getState().evictSession(); listener('SIGNED_OUT', null, null); });
  await settle();
  return view;
}

/**
 * Signed out, on the DM Screen: an entry recorded by the Table Ledger's own controls ("Record it"),
 * the one staging control a signed-out person has (measured, ENGINE-CURE 13 unit 2a-rest). Each arm
 * records its own words: the commit's journal is in memory for the page's life and keyed by the
 * command's content, so one entry in two arms would be answered from the journal in the second.
 */
async function recordOnLedger(view, words) {
  await go('screen');
  const kind = view.container.querySelector('select[aria-label="What happened"]');
  await act(async () => { fireEvent.change(kind, { target: { value: 'obligation' } }); });
  await settle(3);
  const target = view.container.querySelector('select[aria-label="Who or what"]');
  const first = [...target.options].map((o) => o.value).find(Boolean);
  await act(async () => { fireEvent.change(target, { target: { value: first } }); });
  const flavor = view.container.querySelector('textarea[aria-label="In your own words"]');
  await act(async () => { fireEvent.change(flavor, { target: { value: words } }); });
  await click(button(view, 'Record it'));
  expect(staged().filter((k) => k.startsWith('table-event:')).length, 'the Ledger staged the entry').toBe(1);
}

/** Still signed out: the entry committed by one of the commit's two callers. */
async function commitWhileSignedOut(view, caller) {
  if (caller === 'bar') await go('generate');
  const control = button(view, caller === 'bar' ? 'Commit' : 'Apply them');
  expect(control, `the ${caller}'s commit control is drawn signed out`).not.toBeNull();
  writes.length = 0;
  await click(control);
}

const ORIGINAL = () => JSON.stringify(record.settlement);
const storedTown = () => JSON.stringify(storedRow()?.settlement ?? null);
const liveTown = () => JSON.stringify(useStore.getState().settlement ?? null);

beforeEach(() => {
  localStorage.clear();
  writes.length = 0;
  forgetEvictedSave();
  window.history.replaceState(null, '', '/settlements');
  useStore.setState((s) => {
    s.sessionEvicted = false; s.settlement = null; s.activeSaveId = null;
    s.pendingEditsQueue = []; s.pendingEditReceipts = [];
  });
});
afterEach(() => { cleanup(); forgetEvictedSave(); });

describe('B3-2 unit 2b: a commit while the eviction\'s memory is held', () => {
  for (const caller of ['ledger', 'bar']) {
    const where = caller === 'ledger' ? 'the Table Ledger\'s "Apply them"' : 'the generate page\'s bar "Commit"';
    it(`THE HOLE, ${where}: an entry committed while signed out is, after the same account signs in again and the Library reopens the save, in the save or said`, async () => {
      const view = await openThenEvict();
      await recordOnLedger(view, `${MARK} hole ${caller}`);
      await commitWhileSignedOut(view, caller);
      await go('settlements');
      await act(async () => { signIn(); });
      await settle(20);
      const inSave = storedTown() !== ORIGINAL() && storedTown() === liveTown();
      const said = staged().includes(`table-event:save:${SAVE_ID}`) && /1 unsaved change/.test(view.container.textContent || '');
      expect({ activeSaveId: useStore.getState().activeSaveId, inSaveOrSaid: inSave || said })
        .toEqual({ activeSaveId: SAVE_ID, inSaveOrSaid: true });
    }, 180_000);
  }

  it('the bar\'s Commit while signed out applies nothing and writes nothing: the Ledger\'s entry stays staged, the town on screen is unchanged by it, and the bar says so', async () => {
    const view = await openThenEvict();
    await recordOnLedger(view, `${MARK} bar`);
    const townBefore = liveTown();
    await commitWhileSignedOut(view, 'bar');
    expect({
      said: said(view),
      staged: staged().filter((k) => k.startsWith('table-event:')).length,
      townUnchanged: liveTown() === townBefore,
      writes: writes.length,
      heading: /1 unsaved change/.test(view.container.textContent || ''),
    }).toEqual({ said: [BAR_SAYS], staged: 1, townUnchanged: true, writes: 0, heading: true });
  }, 180_000);

  it('the Table Ledger\'s "Apply them" while signed out applies nothing and writes nothing: the entry stays listed, the town on screen is unchanged by it, and the Ledger says so', async () => {
    const view = await openThenEvict();
    await recordOnLedger(view, `${MARK} ledger`);
    const townBefore = liveTown();
    await commitWhileSignedOut(view, 'ledger');
    expect({
      said: said(view).filter((t) => !t.startsWith('Signed out')),
      staged: staged().filter((k) => k.startsWith('table-event:')).length,
      townUnchanged: liveTown() === townBefore,
      writes: writes.length,
      stillListed: !!button(view, 'Apply them'),
    }).toEqual({ said: [LEDGER_SAYS], staged: 1, townUnchanged: true, writes: 0, stillListed: true });
  }, 180_000);

  it('after the give-back on the Library road the same entry commits to the save\'s own row, once', async () => {
    const view = await openThenEvict();
    await recordOnLedger(view, `${MARK} back`);
    await commitWhileSignedOut(view, 'ledger');
    await go('settlements');
    await act(async () => { signIn(); });
    await settle(20);
    writes.length = 0;
    const first = await useStore.getState().commitPendingEdits();
    await settle();
    const firstWrites = writes.splice(0);
    const again = await useStore.getState().commitPendingEdits();
    await settle();
    expect({
      status: first?.status,
      applied: (first?.applied || []).length,
      townChanged: liveTown() !== ORIGINAL(),
      storedIsLive: storedTown() === liveTown(),
      inserts: firstWrites.filter((w) => w.method === 'save').length,
      rows: [...new Set(firstWrites.map((w) => w.row))],
      asAccount: [...new Set(firstWrites.map((w) => w.asAccount))],
      secondCommitApplies: (again?.applied || []).filter((id) => !(first?.applied || []).includes(id)).length,
      secondCommitWrites: writes.length,
      leftStaged: staged().length,
    }).toEqual({
      status: 'applied', applied: 1, townChanged: true, storedIsLive: true, inserts: 0, rows: [SAVE_ID],
      asAccount: [USER.id], secondCommitApplies: 0, secondCommitWrites: 0, leftStaged: 0,
    });
  }, 180_000);

  it('WITH ANOTHER ACCOUNT SIGNING IN, THE EDITS STAGED AFTER THE EVICTION STAY STAGED ON THE DRAFT TOWN AND SHOWN; NOTHING IS APPLIED TO OR WRITTEN INTO THE FIRST ACCOUNT\'S SAVE, AND NO CALL NAMES IT', async () => {
    const view = await openThenEvict();
    await recordOnLedger(view, `${MARK} other`);
    await commitWhileSignedOut(view, 'ledger');
    await go('settlements');
    writes.length = 0;
    await act(async () => { signIn(OTHER_USER); });
    await settle(20);
    const town = useStore.getState().settlement?.id;
    const stagedOnTheDraft = staged().filter((k) => k === `table-event:draft:${town}`).length;
    await go('screen');
    const shown = !!button(view, 'Apply them');
    await useStore.getState().commitPendingEdits();
    await settle();
    expect({
      stagedOnTheDraft,
      shown,
      activeSaveId: useStore.getState().activeSaveId ?? null,
      stagedForTheSave: staged().filter((k) => k.endsWith(`save:${SAVE_ID}`)).length,
      writesNamingTheSave: writes.filter((w) => w.namesSave).length,
      writes: writes.length,
      storedUnchanged: storedTown() === ORIGINAL(),
    }).toEqual({ stagedOnTheDraft: 1, shown: true, activeSaveId: null, stagedForTheSave: 0, writesNamingTheSave: 0, writes: 0, storedUnchanged: true });
  }, 180_000);

  it('a town the memory does not name commits as today: an unsaved town with no memory, and an unsaved town while the memory names another', async () => {
    const town = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'ec13-unsaved' });
    const run = async (newName) => {
      useStore.setState((s) => { s.settlement = structuredClone(town); s.activeSaveId = null; s.pendingEditsQueue = []; });
      const npc = useStore.getState().settlement.npcs[1];
      await useStore.getState().queueEdit('rename-npc', { npcId: npc.id, newName });
      writes.length = 0;
      const r = await useStore.getState().commitPendingEdits();
      return { status: r?.status, renamed: nameOf(npc.id) === newName, leftStaged: staged().length, writes: writes.length };
    };
    const noMemory = await run('Unsaved Rename One');
    rememberEvictedSave({ userId: USER.id, saveId: SAVE_ID, townId: world.id });
    const memoryForAnother = await run('Unsaved Rename Two');
    expect({ noMemory, memoryForAnother }).toEqual({
      noMemory: { status: 'applied', renamed: true, leftStaged: 0, writes: 0 },
      memoryForAnother: { status: 'applied', renamed: true, leftStaged: 0, writes: 0 },
    });
  }, 180_000);
});
