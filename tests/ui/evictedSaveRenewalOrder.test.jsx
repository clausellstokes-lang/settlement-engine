/** @vitest-environment jsdom */
/**
 * B3-2 (ENGINE-CURE 16, unit C; the lane's unit 4): WHAT AN EVICTED PAGE SHOWS AND SAYS HOLDS WHATEVER
 * ORDER A SAME-ACCOUNT RENEWAL OR SIGN-IN EVENT AND THE EVICTION'S SIGN-OUT REACH THE STORE IN; NOTHING
 * IS GIVEN BACK TO ANYONE BY THAT RENEWAL. Measured by ENGINE-CURE 15 with the installed sign-in
 * library: when the eviction's local sign-out is called while a renewal of the same account is still
 * being handed on, the library holds the sign-out until the renewal's handler returns, so the store
 * receives the renewal FIRST. These arms drive the store's own listener in that order, and in the
 * other order as the control. The harness is `tests/ui/evictedSaveReviewBasis.test.jsx`'s, whole.
 *
 * (The harness's own note follows.) WHAT THE COMMIT'S REVIEW COMPARES AGAINST AFTER THE SAME ACCOUNT'S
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
import SessionEvictedBanner from '../../src/components/SessionEvictedBanner.jsx';

const USER = { id: 'u-order-a', email: 'a@example.invalid' };
const SESSION = { access_token: 'tok' };
const SAVE_ID = 'save-order-a';
const LOCAL_KEY = 'dnd_settlement_saves';
// Each arm records its own words (see recordOnLedger).
const MARK = 'Order';
let world;
let record;
let listener = null;
const Views = {};
const writes = [];
const tick = () => new Promise((r) => setTimeout(r, 25));
const settle = async (n = 12) => { for (let i = 0; i < n; i += 1) await act(async () => { await tick(); }); };

beforeAll(async () => {
  await loadGenerationLawPayloads();
  world = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'ec16-order' });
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
  // The product's own banner beside the routed view, as App mounts it, so what the page SAYS is read.
  return React.createElement(Suspense, { fallback: null },
    React.createElement(SessionEvictedBanner), React.createElement(V, props));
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
// RE-AIMED (CURES AFTER 18, unit (R18); the chair's ruling of 16:44 UTC on 2026-12-19): the eviction notice is read by
// its ruled start; its line was reworded from "Signed out because ..." by `2a4e0474ba` (STRICT J 1).
// RE-AIMED 2026-12-22 (RUN 2, row 1019): the line begins "Signed out: your account signed in on another device."
const NOTICE_START = 'Signed out: your account signed in on another device.';
async function outcome(view, expectedApplies) {
  const firstWrites = writes.splice(0);
  const result = {
    said: said(view).filter((t) => !t.startsWith(NOTICE_START)),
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

const OTHER = { id: 'u-order-b', email: 'b@example.invalid' };
const refresh = (user) => listener('TOKEN_REFRESHED', user, SESSION, 'premium', null, null, false, null, true, null);
const RENEWALS = [['token renewal', (u) => refresh(u)], ['sign-in event', (u) => signIn(u)]];
const banner = (view) => (view.container.textContent || '').includes(NOTICE_START);

/** Signed in, the save opened on the Library, an entry recorded; then the eviction, with `between`
 *  reaching the store after the eviction's flag is up and before its sign-out (null: no renewal). */
async function openThenEvictWith(between) {
  window.history.replaceState(null, '', '/settlements');
  localStorage.setItem(LOCAL_KEY, JSON.stringify([structuredClone(record)]));
  await useStore.getState().initAuth();
  await act(async () => { signIn(); });
  const view = render(React.createElement(Shell));
  await settle();
  await go('settlements', { params: { id: SAVE_ID } });
  await recordOnLedger(view, `${MARK} before ${between ? between[0] : 'none'}`);
  writes.length = 0;
  await act(async () => {
    useStore.getState().evictSession();
    if (between) between[1](USER);
    listener('SIGNED_OUT', null, null);
  });
  await settle(20);
  return view;
}

const shownAfterSignOut = (view) => ({
  signedIn: useStore.getState().auth?.user?.id ?? null,
  banner: banner(view),
  activeSaveId: useStore.getState().activeSaveId ?? null,
  writesNamingTheSave: writes.filter((w) => w.namesSave).length,
});
const SIGNED_OUT_WITH_NOTICE = { signedIn: null, banner: true, activeSaveId: null, writesNamingTheSave: 0 };

describe('B3-2 (ENGINE-CURE 16, unit C): a same-account renewal between the eviction and its sign-out', () => {
  for (const [how, event] of RENEWALS) {
    it(`A SAME-ACCOUNT ${how.toUpperCase()} REACHING THE STORE BETWEEN THE EVICTION AND ITS SIGN-OUT: the page shows the person signed out WITH the notice, and the return on the DM Screen gives the save back; the entries commit to the save's own row once`, async () => {
      const view = await openThenEvictWith([how, event]);
      expect(shownAfterSignOut(view), 'what the evicted page shows and says').toEqual(SIGNED_OUT_WITH_NOTICE);
      await recordOnLedger(view, `${MARK} during ${how}`);
      await returnOn(view, 'screen');
      await commitBy(view, 'ledger');
      await outcome(view, 2);
    }, 180_000);
  }

  it('the control, the other order (no renewal before the sign-out): the notice shows, and the return gives the save back; the entries commit to the save\'s own row once', async () => {
    const view = await openThenEvictWith(null);
    expect(shownAfterSignOut(view), 'what the evicted page shows and says').toEqual(SIGNED_OUT_WITH_NOTICE);
    await recordOnLedger(view, `${MARK} during none`);
    await returnOn(view, 'screen');
    await commitBy(view, 'ledger');
    await outcome(view, 2);
  }, 180_000);

  for (const [how, event] of RENEWALS) {
    it(`NOTHING IS GIVEN BACK TO ANYONE BY THAT ${how.toUpperCase()}: after it and the sign-out, ANOTHER account signing in gets nothing of the first account's save, and no write names the save`, async () => {
      const view = await openThenEvictWith([how, event]);
      expect(shownAfterSignOut(view)).toEqual(SIGNED_OUT_WITH_NOTICE);
      writes.length = 0;
      await act(async () => { signIn(OTHER); });
      await settle(20);
      await go('screen');
      const control = button(view, 'Apply them');
      if (control) await click(control);
      await useStore.getState().commitPendingEdits();
      await settle();
      expect({
        activeSaveId: useStore.getState().activeSaveId ?? null,
        writesNamingTheSave: writes.filter((w) => w.namesSave).length,
        storedUnchanged: storedTown() === ORIGINAL(),
      }).toEqual({ activeSaveId: null, writesNamingTheSave: 0, storedUnchanged: true });
    }, 180_000);
  }
});
