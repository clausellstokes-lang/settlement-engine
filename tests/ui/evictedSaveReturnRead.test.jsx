/** @vitest-environment jsdom */
/**
 * B3-2 (ENGINE-CURE 17): THE READ AT THE RETURN OFF THE LIBRARY. After the same account signs in
 * again on a page other than the Library (the DM Screen, the generate page), a commit never writes
 * the town on screen over a change another device stored while this page was signed out without the
 * person being told first. The page makes ONE read of the save's row at the return (the owner's
 * word, E-48 point 8 (b), the sixth) and, where the row changed, does what the Library does on that
 * road, in its words: the commit is refused and said; after "Review again" the other device's change
 * is kept and the person's entries are applied on it. Where nothing changed, the entries apply once
 * and nothing is said. Bounded by ENGINE-CURE 14 unit 2's ruled guarantee: an entry is refused as
 * changed only when the stored row truly changed.
 *
 * The harness is `tests/ui/evictedSaveReviewBasis.test.jsx`'s: the real store; the real Library,
 * generate page and DM Screen routed by the real `useRoute`; the auth service stood in for (its
 * listener captured); the save service's `list` answers the first account its rows (and counts its
 * calls); its writers wrapped so every call is recorded (they still run, in this build's local
 * mode). "Another device" is stood in for by writing the save's stored row. No real account, no
 * network.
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

const USER = { id: 'u-read-a', email: 'a@example.invalid' };
const OTHER_USER = { id: 'u-read-b', email: 'b@example.invalid' };
const SESSION = { access_token: 'tok' };
const SAVE_ID = 'save-read-a';
const LOCAL_KEY = 'dnd_settlement_saves';
const ELSEWHERE = 'Renamed On Another Device';
const REFUSED = {
  ledger: 'Those entries could not be applied. They remain here for review.',
  bar: 'Nothing was applied. The changes remain here for review.',
};
let world;
let record;
let listener = null;
const Views = {};
const writes = [];
const reads = { list: 0, fail: 0 };
const tick = () => new Promise((r) => setTimeout(r, 25));
const settle = async (n = 12) => { for (let i = 0; i < n; i += 1) await act(async () => { await tick(); }); };

beforeAll(async () => {
  await loadGenerationLawPayloads();
  world = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'ec17-read' });
  record = { id: SAVE_ID, name: world.name, tier: world.tier, settlement: structuredClone(world), campaignState: { phase: 'draft' }, timestamp: '2026-12-01T00:00:00.000Z' };
  vi.spyOn(authService, 'onAuthChange').mockImplementation((cb) => { listener = cb; return () => {}; });
  vi.spyOn(authService, 'getSession').mockResolvedValue({ user: USER, session: SESSION, tier: 'premium', role: null });
  vi.spyOn(authService, 'signOutLocalSession').mockResolvedValue(undefined);
  const realList = saves.list;
  saves.list = async () => {
    reads.list += 1;
    if (reads.fail > 0) { reads.fail -= 1; throw new Error('network unavailable'); }
    return useStore.getState().auth?.user?.id === USER.id ? realList() : [];
  };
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
// The entries that remain for review: staged, or refused as changed and kept (not applied, not reverted).
const staged = () => (useStore.getState().pendingEditsQueue || [])
  .filter((e) => !e?.reverted && !e?.committed && e?.status !== 'applied').length;
const rawRows = () => localStorage.getItem(LOCAL_KEY) || '[]';
const storedRow = () => (JSON.parse(rawRows())).find((r) => String(r.id) === SAVE_ID) || null;
const said = (view) => [...view.container.querySelectorAll('[role="alert"]')]
  .map((e) => e.textContent.trim()).filter((t) => t && !t.startsWith('Signed out'));
const button = (view, label) => [...view.container.querySelectorAll('button')].find((b) => b.textContent.trim() === label) || null;
const click = async (el) => { await act(async () => { fireEvent.click(el); }); await settle(40); };
const go = async (to, opts) => { await act(async () => { navigate(to, opts); }); await settle(); };
const appliesIn = (town) => (Array.isArray(town?.reconciliationLog) ? town.reconciliationLog.length : 0);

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
  const before = staged();
  await click(button(view, 'Record it'));
  expect(staged(), 'the Ledger staged the entry').toBe(before + 1);
}

/** Signed in, the Library mounted, the save opened; an entry recorded; the eviction; an entry recorded while signed out. */
async function openRecordEvict(words) {
  window.history.replaceState(null, '', '/settlements');
  localStorage.setItem(LOCAL_KEY, JSON.stringify([structuredClone(record)]));
  await useStore.getState().initAuth();
  await act(async () => { signIn(); });
  const view = render(React.createElement(Shell));
  await settle();
  await go('settlements', { params: { id: SAVE_ID } });
  await recordOnLedger(view, `${words} before`);
  await act(async () => { useStore.getState().evictSession(); listener('SIGNED_OUT', null, null); });
  await settle();
  await recordOnLedger(view, `${words} during`);
  return view;
}

/** Another device (the same account) stores a change to the save while this page is signed out. */
function storeElsewhere() {
  const all = JSON.parse(rawRows()).map((r) => (String(r.id) === SAVE_ID
    ? { ...r, name: ELSEWHERE, settlement: { ...r.settlement, name: ELSEWHERE }, timestamp: '2026-12-02T00:00:00.000Z' }
    : r));
  localStorage.setItem(LOCAL_KEY, JSON.stringify(all));
}

async function returnOn(page, user = USER) {
  await go(page);
  await act(async () => { signIn(user); });
  await settle(20);
}

async function commitBy(view, caller) {
  await go(caller === 'bar' ? 'generate' : 'screen');
  const control = button(view, caller === 'bar' ? 'Commit' : 'Apply them');
  expect(control, `the ${caller}'s commit control is drawn`).not.toBeNull();
  writes.length = 0;
  await click(control);
}

/** What a person does next on a refusal: the generate page's bar, "Review again", then "Commit". */
async function reviewAgainThenCommit(view) {
  await go('generate');
  const again = button(view, 'Review again');
  expect(again, '"Review again" is offered').not.toBeNull();
  await click(again);
  const control = button(view, 'Commit');
  expect(control, 'the bar\'s commit control is drawn').not.toBeNull();
  writes.length = 0;
  await click(control);
}

beforeEach(() => {
  localStorage.clear();
  writes.length = 0;
  reads.list = 0;
  reads.fail = 0;
  forgetEvictedSave();
  window.history.replaceState(null, '', '/settlements');
  useStore.setState((s) => {
    s.sessionEvicted = false; s.settlement = null; s.activeSaveId = null;
    s.pendingEditsQueue = []; s.pendingEditReceipts = [];
  });
});
afterEach(() => { cleanup(); forgetEvictedSave(); });

const PAGES = [['screen', 'ledger', 'the DM Screen'], ['generate', 'bar', 'the generate page']];

describe('B3-2 (ENGINE-CURE 17): the read at the return off the Library', () => {
  for (const [page, caller, label] of PAGES) {
    it(`ANOTHER DEVICE CHANGED THE SAVE WHILE THIS PAGE WAS SIGNED OUT, THE RETURN ON ${label.toUpperCase()}: the commit is refused and said in the page's own words, nothing is written over the change; after "Review again" the change is KEPT and the entries are applied on it once`, async () => {
      const view = await openRecordEvict(`Read od ${caller}`);
      storeElsewhere();
      await returnOn(page);
      expect(useStore.getState().activeSaveId, 'the save is given back').toBe(SAVE_ID);
      await commitBy(view, caller);
      expect({
        said: said(view),
        writesNamingTheSave: writes.filter((w) => w.namesSave).length,
        storedName: storedRow()?.settlement?.name ?? null,
        entriesInSave: appliesIn(storedRow()?.settlement),
        leftStaged: staged(),
      }).toEqual({ said: [REFUSED[caller]], writesNamingTheSave: 0, storedName: ELSEWHERE, entriesInSave: 0, leftStaged: 2 });
      await reviewAgainThenCommit(view);
      expect({
        storedName: storedRow()?.settlement?.name ?? null,
        entriesInSave: appliesIn(storedRow()?.settlement),
        leftStaged: staged(),
        inserts: writes.filter((w) => w.method === 'save').length,
        rows: [...new Set(writes.map((w) => w.row))],
        asAccount: [...new Set(writes.map((w) => w.asAccount))],
      }).toEqual({ storedName: ELSEWHERE, entriesInSave: 2, leftStaged: 0, inserts: 0, rows: [SAVE_ID], asAccount: [USER.id] });
    }, 240_000);

    it(`the control, NOTHING CHANGED ELSEWHERE, the return on ${label}: the entries are applied once and nothing is said`, async () => {
      const view = await openRecordEvict(`Read nc ${caller}`);
      await returnOn(page);
      await commitBy(view, caller);
      const first = {
        said: said(view),
        entriesInSave: appliesIn(storedRow()?.settlement),
        leftStaged: staged(),
        rows: [...new Set(writes.map((w) => w.row))],
        inserts: writes.filter((w) => w.method === 'save').length,
      };
      writes.length = 0;
      const again = await useStore.getState().commitPendingEdits();
      await settle();
      expect({ ...first, secondApplies: (again?.applied || []).length, secondWrites: writes.length })
        .toEqual({ said: [], entriesInSave: 2, leftStaged: 0, rows: [SAVE_ID], inserts: 0, secondApplies: 0, secondWrites: 0 });
    }, 240_000);
  }

  it('THE READ WRITES NOTHING, and it is ONE read at the return: between the sign-in and the commit no write is made and the stored rows are untouched, whether the row changed or not', async () => {
    for (const changed of [true, false]) {
      const view = await openRecordEvict(`Read writes ${changed}`);
      if (changed) storeElsewhere();
      const rowsBefore = rawRows();
      writes.length = 0;
      reads.list = 0;
      await returnOn('screen');
      expect({ changed, writes: writes.length, rowsUnchanged: rawRows() === rowsBefore, reads: reads.list })
        .toEqual({ changed, writes: 0, rowsUnchanged: true, reads: 1 });
      cleanup();
      void view;
      forgetEvictedSave();
      localStorage.clear();
    }
  }, 300_000);

  it('NO READ IS MADE WITH NO RETURN: signed in throughout on the DM Screen, an entry recorded and committed, no read of the list is made by the commit', async () => {
    window.history.replaceState(null, '', '/settlements');
    localStorage.setItem(LOCAL_KEY, JSON.stringify([structuredClone(record)]));
    await useStore.getState().initAuth();
    await act(async () => { signIn(); });
    const view = render(React.createElement(Shell));
    await settle();
    await go('settlements', { params: { id: SAVE_ID } });
    await recordOnLedger(view, 'Read no return');
    reads.list = 0;
    await commitBy(view, 'ledger');
    expect({ reads: reads.list, entriesInSave: appliesIn(storedRow()?.settlement), said: said(view) })
      .toEqual({ reads: 0, entriesInSave: 1, said: [] });
  }, 240_000);

  it('AN ACCOUNT OTHER THAN THE ONE THAT LEFT IS GIVEN NOTHING: another account signing in on the DM Screen after the eviction gets no save id, no read is made for it, and no write names the first account\'s save', async () => {
    const view = await openRecordEvict('Read other');
    storeElsewhere();
    const rowsBefore = rawRows();
    reads.list = 0;
    writes.length = 0;
    await returnOn('screen', OTHER_USER);
    const control = button(view, 'Apply them');
    if (control) await click(control);
    expect({
      activeSaveId: useStore.getState().activeSaveId ?? null,
      reads: reads.list,
      writesNamingTheSave: writes.filter((w) => w.namesSave).length,
      rowsUnchanged: rawRows() === rowsBefore,
    }).toEqual({ activeSaveId: null, reads: 0, writesNamingTheSave: 0, rowsUnchanged: true });
  }, 240_000);

  it('THE READ THAT FAILS: the read at the return and the one made again at the commit both fail; the commit applies nothing and writes nothing, the page says its own refusal, and the entries remain', async () => {
    const view = await openRecordEvict('Read fails');
    storeElsewhere();
    reads.fail = 2;
    await returnOn('screen');
    await commitBy(view, 'ledger');
    expect({
      said: said(view),
      writesNamingTheSave: writes.filter((w) => w.namesSave).length,
      storedName: storedRow()?.settlement?.name ?? null,
      entriesInSave: appliesIn(storedRow()?.settlement),
      leftStaged: staged(),
    }).toEqual({ said: [REFUSED.ledger], writesNamingTheSave: 0, storedName: ELSEWHERE, entriesInSave: 0, leftStaged: 2 });
  }, 240_000);

  it('the read that fails at the return only: the commit makes it again, and the change is refused and said as when the first read answered', async () => {
    const view = await openRecordEvict('Read fails once');
    storeElsewhere();
    reads.fail = 1;
    await returnOn('screen');
    await commitBy(view, 'ledger');
    expect({
      said: said(view),
      writesNamingTheSave: writes.filter((w) => w.namesSave).length,
      storedName: storedRow()?.settlement?.name ?? null,
      leftStaged: staged(),
    }).toEqual({ said: [REFUSED.ledger], writesNamingTheSave: 0, storedName: ELSEWHERE, leftStaged: 2 });
  }, 240_000);
});
