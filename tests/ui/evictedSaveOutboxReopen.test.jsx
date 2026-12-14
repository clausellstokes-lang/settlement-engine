/** @vitest-environment jsdom */
/**
 * B3-2 (ENGINE-CURE 14, units 1 and 2): A WRITE OF THE SAVE WAITING IN THE OUTBOX AT THE EVICTION.
 * A saved town is open on the Library; a Table Ledger entry is committed while signed in; its
 * whole-town write fails and waits in the durable outbox (the configured build's road); then this
 * page is signed out because the account signed in on another device, and the same account signs
 * in again here with the Library mounted.
 *
 * THE GUARANTEE (unit 1): the town the give-back leaves on screen holds every commit this page made
 * before the eviction, whether its write has landed or not; no commit of this page is overwritten in
 * the save by its own later commit. THE GUARANTEE (unit 2, this road): an entry staged while signed
 * out commits to the save's own row once at the next commit after the return.
 *
 * The real store; the real Library and DM Screen routed by the real `useRoute`; the auth service
 * stood in for (its listener captured); the save service marked configured, its `list` answering the
 * first account its rows, its writers failing before the eviction and running (this build's local
 * mode) after it, every call recorded. The outbox's retry timers are captured and fired by hand.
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
import { forgetEvictedSave } from '../../src/store/evictedSaveMemory.js';
import { initOutbox, retryOutboxPersist } from '../../src/store/campaignSliceShared.js';
import { peekOps, resetOutbox, setOutboxScheduler } from '../../src/store/outbox.js';

const USER = { id: 'u-obr-a', email: 'a@example.invalid' };
const SESSION = { access_token: 'tok' };
const LOCAL_KEY = 'dnd_settlement_saves';
// A save id of its own per arm: a commit's journal and receipts outlive a reset in one process.
let SAVE_ID = 'save-obr-0';
let arm = 0;
let world;
let record;
let listener = null;
let failing = false;
const Views = {};
const writes = [];
const timers = [];
const tick = () => new Promise((r) => setTimeout(r, 25));
const settle = async (n = 12) => { for (let i = 0; i < n; i += 1) await act(async () => { await tick(); }); };

beforeAll(async () => {
  await loadGenerationLawPayloads();
  world = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'ec14-obr' });
  vi.spyOn(authService, 'onAuthChange').mockImplementation((cb) => { listener = cb; return () => {}; });
  vi.spyOn(authService, 'getSession').mockResolvedValue({ user: USER, session: SESSION, tier: 'premium', role: null });
  vi.spyOn(authService, 'signOutLocalSession').mockResolvedValue(undefined);
  const realList = saves.list;
  saves.list = async () => (useStore.getState().auth?.user?.id === USER.id ? realList() : []);
  for (const m of ['save', 'update', 'upsert', 'mutateBatch', 'delete']) {
    const real = saves[m];
    if (typeof real !== 'function') continue;
    saves[m] = (...a) => {
      writes.push({ method: m, namesSave: JSON.stringify(a).includes(SAVE_ID), asAccount: useStore.getState().auth?.user?.id ?? null });
      if (failing) return Promise.reject(new Error('network down (stand-in)'));
      return real(...a);
    };
  }
  saves.isConfigured = true;
  Views.settlements = (await loadCampaignRuntimeView(useStore, () => import('../../src/components/SettlementsPanel.jsx'))).default;
  Views.screen = (await loadCampaignRuntimeView(useStore, () => import('../../src/components/screen/DmScreen.jsx'))).default;
}, 180_000);

const signIn = () => listener('SIGNED_IN', USER, SESSION, 'premium', null, null, false, null, true, null);
function Shell() {
  const r = useRoute();
  const V = Views[r.view];
  if (!V) return null;
  const props = r.view === 'settlements'
    ? { onNavigate: () => {}, routeId: r.params?.id }
    : { onNavigate: () => {}, isMobile: false, onSignIn: () => {} };
  return React.createElement(Suspense, { fallback: null }, React.createElement(V, props));
}
const staged = () => (useStore.getState().pendingEditsQueue || [])
  .filter((e) => !e?.reverted && !e?.committed && e?.status === 'staged');
const storedRow = () => (JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]')).find((r) => String(r.id) === SAVE_ID) || null;
const storedTown = () => JSON.stringify(storedRow()?.settlement ?? null);
const liveTown = () => JSON.stringify(useStore.getState().settlement ?? null);
const said = (view) => [...view.container.querySelectorAll('[role="alert"]')].map((e) => e.textContent.trim()).filter((t) => !t.startsWith('Signed out'));
const button = (view, label) => [...view.container.querySelectorAll('button')].find((b) => b.textContent.trim() === label) || null;
const click = async (el) => { await act(async () => { fireEvent.click(el); }); await settle(40); };
const go = async (to, opts) => { await act(async () => { navigate(to, opts); }); await settle(); };
// Every applied entry appends one line to the town's reconciliation log: the count in the stored row
// is how many of this page's commits the save holds (the entries' words are not part of the row).
const appliesIn = (town) => (Array.isArray(town?.reconciliationLog) ? town.reconciliationLog.length : 0);
const waiting = () => peekOps().filter((op) => op.kind !== 'barrier' && String(op.saveId) === SAVE_ID).length;
async function fireRetries() {
  for (let i = 0; i < 3; i += 1) { for (const fn of timers.splice(0)) fn(); await settle(4); }
  const r = retryOutboxPersist(); await settle(6); await r; await settle(4);
}

/** An entry recorded by the Table Ledger's own controls; each arm records its own words. */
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
  const before = staged().length;
  await click(button(view, 'Record it'));
  expect(staged().length, 'the Ledger staged the entry').toBe(before + 1);
}
async function applyOnLedger(view) {
  await go('screen');
  const control = button(view, 'Apply them');
  expect(control, 'the Ledger offers "Apply them"').not.toBeNull();
  await click(control);
}

/** Signed in, the Library open on the save; an entry committed while every write fails; the eviction. */
async function commitThenEvictWithWriteWaiting(words) {
  window.history.replaceState(null, '', '/settlements');
  localStorage.setItem(LOCAL_KEY, JSON.stringify([structuredClone(record)]));
  await useStore.getState().initAuth();
  await act(async () => { signIn(); });
  initOutbox(USER.id);
  setOutboxScheduler((fn) => { timers.push(fn); });
  const view = render(React.createElement(Shell));
  await settle();
  await go('settlements', { params: { id: SAVE_ID } });
  await recordOnLedger(view, words);
  failing = true;
  await applyOnLedger(view);
  await settle(10);
  const townAfterCommit = liveTown();
  expect(townAfterCommit, 'the commit changed the town').not.toBe(JSON.stringify(record.settlement));
  expect(waiting(), 'its write waits in the outbox').toBeGreaterThan(0);
  await act(async () => { useStore.getState().evictSession(); listener('SIGNED_OUT', null, null); });
  await settle();
  failing = false;
  return { view, townAfterCommit };
}
async function returnOnTheLibrary(view) {
  await go('settlements');
  await act(async () => { signIn(); });
  initOutbox(USER.id);
  setOutboxScheduler((fn) => { timers.push(fn); });
  await settle(20);
  expect(useStore.getState().activeSaveId, 'the save is given back').toBe(SAVE_ID);
}

beforeEach(() => {
  arm += 1;
  SAVE_ID = `save-obr-${arm}`;
  record = { id: SAVE_ID, name: world.name, tier: world.tier, settlement: structuredClone(world), campaignState: { phase: 'draft' }, timestamp: '2026-12-01T00:00:00.000Z' };
  localStorage.clear();
  resetOutbox();
  forgetEvictedSave();
  writes.length = 0;
  timers.length = 0;
  failing = false;
  window.history.replaceState(null, '', '/settlements');
  useStore.setState((s) => {
    s.sessionEvicted = false; s.settlement = null; s.activeSaveId = null;
    s.pendingEditsQueue = []; s.pendingEditReceipts = [];
  });
});
afterEach(() => { cleanup(); forgetEvictedSave(); });

describe('B3-2: a write of the save waiting in the outbox at the eviction, the same account returning on the Library', () => {
  it('THE COMMIT MADE BEFORE THE EVICTION, ITS WRITE WAITING: after the return, the retries and the next commit, the save holds that commit AND the next commit\'s edit, and nothing of the page is overwritten by its own later commit', async () => {
    const { view, townAfterCommit } = await commitThenEvictWithWriteWaiting('Obr Before The Eviction');
    await returnOnTheLibrary(view);
    const keptAtReturn = liveTown() === townAfterCommit;
    await fireRetries();
    await recordOnLedger(view, 'Obr After The Return');
    await applyOnLedger(view);
    await fireRetries();
    expect({
      keptAtReturn,
      commitsInTheSave: appliesIn(storedRow()?.settlement),
      storedIsLive: storedTown() === liveTown(),
      leftWaiting: waiting(),
      inserts: writes.filter((w) => w.method === 'save').length,
      said: said(view),
    }).toEqual({
      keptAtReturn: true, commitsInTheSave: 2,
      storedIsLive: true, leftWaiting: 0, inserts: 0, said: [],
    });
  }, 180_000);

  it('AN ENTRY RECORDED WHILE SIGNED OUT, A WRITE WAITING: after the return on the Library it commits to the save\'s own row once at the next commit, beside the commit made before', async () => {
    const { view } = await commitThenEvictWithWriteWaiting('Obr Waiting Before');
    await recordOnLedger(view, 'Obr Waiting During');
    await returnOnTheLibrary(view);
    await fireRetries();
    await applyOnLedger(view);
    const ledgerSaid = said(view);
    await fireRetries();
    const commitsInTheSave = appliesIn(storedRow()?.settlement);
    writes.length = 0;
    const again = await useStore.getState().commitPendingEdits();
    await settle(10);
    await fireRetries();
    expect({
      ledgerSaid,
      commitsInTheSave,
      storedIsLive: storedTown() === liveTown(),
      leftStaged: staged().length,
      secondCommitApplies: (again?.applied || []).length,
      secondCommitWrites: writes.length,
    }).toEqual({
      ledgerSaid: [], commitsInTheSave: 2, storedIsLive: true,
      leftStaged: 0, secondCommitApplies: 0, secondCommitWrites: 0,
    });
  }, 180_000);
});
