/** @vitest-environment jsdom */
/**
 * B3-2 (ENGINE-CURE 14, unit 2): WHAT THE COMMIT'S REVIEW COMPARES AGAINST AFTER THE SAME ACCOUNT'S
 * RETURN. After the same account signs in again in this tab, every edit staged before or during the
 * signed-out time commits to the save's own row once at the next commit, on every page, in every
 * order of sign-ins and evictions, whatever the Library's list holds. An entry is refused as changed
 * underneath only when the save's stored row truly changed under it (the Library's reopen, which
 * re-reads the stored row: `tests/ui/evictedSaveLibraryAcross.test.jsx`); the person is then told
 * and the entry remains. No list is loaded by hand: the page's own steps only.
 *
 * The real store; the real Library (SettlementsPanel), generate page (GenerateWizard) and DM Screen
 * (DmScreen) routed by the real `useRoute`; the auth service stood in for (its listener captured);
 * the save service's `list` answers the first account its rows; its writers wrapped so every call is
 * recorded (they still run, in this build's local mode). No real account, no network.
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

const USER = { id: 'u-basis-a', email: 'a@example.invalid' };
const SESSION = { access_token: 'tok' };
const SAVE_ID = 'save-basis-a';
const LOCAL_KEY = 'dnd_settlement_saves';
// Each arm records its own words (see recordOnLedger).
const MARK = 'Basis';
let world;
let record;
let listener = null;
const Views = {};
const writes = [];
const tick = () => new Promise((r) => setTimeout(r, 25));
const settle = async (n = 12) => { for (let i = 0; i < n; i += 1) await act(async () => { await tick(); }); };

beforeAll(async () => {
  await loadGenerationLawPayloads();
  world = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'ec14-basis' });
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
const staged = () => (useStore.getState().pendingEditsQueue || [])
  .filter((e) => !e?.reverted && !e?.committed && e?.status === 'staged')
  .map((e) => `${e.kind}:${e.ownerRef?.id ?? null}`);
const storedRow = () => (JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]')).find((r) => String(r.id) === SAVE_ID) || null;
const said = (view) => [...view.container.querySelectorAll('[role="alert"]')].map((e) => e.textContent.trim());
const button = (view, label) => [...view.container.querySelectorAll('button')].find((b) => b.textContent.trim() === label) || null;
const click = async (el) => { await act(async () => { fireEvent.click(el); }); await settle(40); };
const go = async (to, opts) => { await act(async () => { navigate(to, opts); }); await settle(); };

/** Signed in, the Library mounted, the save opened; an entry recorded while signed in (when named); the eviction. */
async function openThenEvictAfter(before) {
  window.history.replaceState(null, '', '/settlements');
  localStorage.setItem(LOCAL_KEY, JSON.stringify([structuredClone(record)]));
  await useStore.getState().initAuth();
  await act(async () => { signIn(); });
  const view = render(React.createElement(Shell));
  await settle();
  await go('settlements', { params: { id: SAVE_ID } });
  if (before) await recordOnLedger(view, before);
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
  const before = staged().length;
  await click(button(view, 'Record it'));
  expect(staged().length, 'the Ledger staged the entry').toBe(before + 1);
}

const ORIGINAL = () => JSON.stringify(record.settlement);
const storedTown = () => JSON.stringify(storedRow()?.settlement ?? null);
const liveTown = () => JSON.stringify(useStore.getState().settlement ?? null);

// Every applied entry appends one line to the town's reconciliation log: the count in the stored row
// is how many entries the save holds (the entries' words are not part of the row).
const appliesIn = (town) => (Array.isArray(town?.reconciliationLog) ? town.reconciliationLog.length : 0);
const evict = async () => {
  await act(async () => { useStore.getState().evictSession(); listener('SIGNED_OUT', null, null); });
  await settle();
};
async function returnOn(view, page) {
  await go(page);
  await act(async () => { signIn(); });
  await settle(20);
  expect(useStore.getState().activeSaveId, 'the save is given back').toBe(SAVE_ID);
}
async function commitBy(view, caller) {
  if (caller === 'bar') await go('generate');
  else await go('screen');
  const control = button(view, caller === 'bar' ? 'Commit' : 'Apply them');
  expect(control, `the ${caller}'s commit control is drawn`).not.toBeNull();
  writes.length = 0;
  await click(control);
}
async function outcome(view, expectedApplies) {
  const firstWrites = writes.splice(0);
  const result = {
    said: said(view).filter((t) => !t.startsWith('Signed out')),
    commitsInTheSave: appliesIn(storedRow()?.settlement),
    storedIsLive: storedTown() === liveTown(),
    rows: [...new Set(firstWrites.map((w) => w.row))],
    inserts: firstWrites.filter((w) => w.method === 'save').length,
    asAccount: [...new Set(firstWrites.map((w) => w.asAccount))],
    leftStaged: staged().length,
  };
  const again = await useStore.getState().commitPendingEdits();
  await settle();
  result.secondCommitApplies = (again?.applied || []).length;
  result.secondCommitWrites = writes.length;
  expect(result).toEqual({
    said: [], commitsInTheSave: expectedApplies, storedIsLive: true, rows: [SAVE_ID], inserts: 0,
    asAccount: [USER.id], leftStaged: 0, secondCommitApplies: 0, secondCommitWrites: 0,
  });
}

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

describe('B3-2 unit 2: the review after the same account\'s return compares against the save', () => {
  for (const [page, caller, label] of [['screen', 'ledger', 'the DM Screen'], ['generate', 'bar', 'the generate page']]) {
    it(`THE SAME ACCOUNT RETURNS ON ${label.toUpperCase()} (the Library not mounted): the entry recorded while signed out, and the one recorded before, commit to the save's own row once at the next commit`, async () => {
      const view = await openThenEvictAfter(`${MARK} before ${caller}`);
      await recordOnLedger(view, `${MARK} during ${caller}`);
      await returnOn(view, page);
      await commitBy(view, caller);
      await outcome(view, 2);
    }, 180_000);
  }

  it('A SECOND EVICTION IN THE SAME TURN AS THE RETURN, before the Library\'s list reloads: the entry recorded after it commits at the next return, beside the first, once', async () => {
    const view = await openThenEvictAfter(null);
    await recordOnLedger(view, `${MARK} first window`);
    await go('settlements');
    await act(async () => { signIn(); useStore.getState().evictSession(); listener('SIGNED_OUT', null, null); });
    await settle(20);
    await recordOnLedger(view, `${MARK} second window`);
    await returnOn(view, 'settlements');
    await commitBy(view, 'ledger');
    await outcome(view, 2);
  }, 180_000);
});

describe('B3-2 (ENGINE-CURE 14, unit 3): a token refresh after the eviction', () => {
  const refresh = (user) => listener('TOKEN_REFRESHED', user, SESSION, 'premium', null, null, false, null, true, null);

  it('A COMMIT IS HELD FOR THE EVICTION ONLY WHILE THE PAGE SHOWS THE PERSON AS SIGNED OUT: a token refresh for the same account after the eviction shows the person signed in, and the entry recorded while signed out commits to the save\'s own row once at the next commit', async () => {
    const view = await openThenEvictAfter(null);
    await recordOnLedger(view, `${MARK} refresh same`);
    await act(async () => { refresh(USER); });
    await settle(20);
    expect({
      signedIn: useStore.getState().auth?.user?.id ?? null,
      banner: (view.container.textContent || '').includes('Signed out'),
      activeSaveId: useStore.getState().activeSaveId ?? null,
    }).toEqual({ signedIn: USER.id, banner: false, activeSaveId: SAVE_ID });
    await commitBy(view, 'ledger');
    await outcome(view, 1);
  }, 180_000);

  it('a token refresh for ANOTHER account after the eviction: nothing of the first account\'s save is given back, and no write names it', async () => {
    const view = await openThenEvictAfter(null);
    await recordOnLedger(view, `${MARK} refresh other`);
    writes.length = 0;
    await act(async () => { refresh({ id: 'u-basis-b', email: 'b@example.invalid' }); });
    await settle(20);
    await go('screen');
    const control = button(view, 'Apply them');
    if (control) await click(control);
    expect({
      activeSaveId: useStore.getState().activeSaveId ?? null,
      writesNamingTheSave: writes.filter((w) => w.namesSave).length,
      storedUnchanged: storedTown() === ORIGINAL(),
    }).toEqual({ activeSaveId: null, writesNamingTheSave: 0, storedUnchanged: true });
  }, 180_000);

  it('a ROUTINE token refresh after the return (no eviction pending) changes nothing: the entries recorded before and while signed out still commit to the save\'s own row once at the next commit, off the Library', async () => {
    const view = await openThenEvictAfter(`${MARK} routine before`);
    await recordOnLedger(view, `${MARK} routine during`);
    await returnOn(view, 'screen');
    await act(async () => { refresh(USER); });
    await settle(20);
    await commitBy(view, 'ledger');
    await outcome(view, 2);
  }, 180_000);
});

describe('B3-2 (ENGINE-CURE 15, unit 2): a later sign-in event of the same account after the return', () => {
  const refresh = (user) => listener('TOKEN_REFRESHED', user, SESSION, 'premium', null, null, false, null, true, null);
  const OTHER = { id: 'u-basis-b', email: 'b@example.invalid' };

  it('AFTER THE SAME ACCOUNT\'S RETURN, A LATER SIGN-IN EVENT OF THAT SAME ACCOUNT CHANGES NOTHING OF WHAT WAS GIVEN BACK: the entries recorded before and while signed out commit to the save\'s own row once at the next commit, off the Library', async () => {
    const view = await openThenEvictAfter(`${MARK} later before`);
    await recordOnLedger(view, `${MARK} later during`);
    await returnOn(view, 'screen');
    await act(async () => { signIn(); });
    await settle(20);
    await commitBy(view, 'ledger');
    await outcome(view, 2);
  }, 180_000);

  it('A TOKEN RENEWAL WHILE SIGNED OUT, THEN A LATER SIGN-IN EVENT OF THE SAME ACCOUNT: the entries recorded before and while signed out commit to the save\'s own row once at the next commit', async () => {
    const view = await openThenEvictAfter(`${MARK} renew before`);
    await recordOnLedger(view, `${MARK} renew during`);
    await go('screen');
    await act(async () => { refresh(USER); });
    await settle(20);
    await act(async () => { signIn(); });
    await settle(20);
    await commitBy(view, 'ledger');
    await outcome(view, 2);
  }, 180_000);

  for (const [how, event] of [['sign-in', (u) => signIn(u)], ['token renewal', (u) => refresh(u)]]) {
    it(`AFTER THE RETURN, ANOTHER ACCOUNT'S ${how.toUpperCase()}: nothing of the first account's save is given to it, and no write names the save`, async () => {
      const view = await openThenEvictAfter(`${MARK} other ${how} before`);
      await recordOnLedger(view, `${MARK} other ${how} during`);
      await returnOn(view, 'screen');
      writes.length = 0;
      await act(async () => { event(OTHER); });
      await settle(20);
      await go('screen');
      const control = button(view, 'Apply them');
      if (control) await click(control);
      await useStore.getState().commitPendingEdits();
      await settle();
      expect({
        activeSaveId: useStore.getState().activeSaveId ?? null,
        writesNamingTheSave: writes.filter((w) => w.namesSave).length,
        writesAsOther: writes.filter((w) => w.asAccount === OTHER.id && w.namesSave).length,
        storedUnchanged: storedTown() === ORIGINAL(),
      }).toEqual({ activeSaveId: null, writesNamingTheSave: 0, writesAsOther: 0, storedUnchanged: true });
    }, 180_000);
  }
});
