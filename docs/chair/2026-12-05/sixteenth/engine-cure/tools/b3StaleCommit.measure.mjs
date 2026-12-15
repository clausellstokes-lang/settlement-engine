/** @vitest-environment jsdom */
/**
 * ENGINE-CURE 16, unit A: THE MEASURE OWED ON THE BASE (the close of ENGINE-CURE 15's unit 1). Two
 * roads, on the two pages off the Library (the DM Screen, its Table Ledger's "Apply them"; the
 * generate page, its bar's "Commit"):
 *   remake: signed in, the save opened on the Library, an entry recorded; the eviction; an entry
 *           recorded while signed out; ANOTHER DEVICE stores a change to the save; the same account
 *           signs in again on the page; the person records the same two entries again by hand and
 *           commits.
 *   stale:  no sign-out at all. Signed in, the save opened on the Library; ANOTHER TAB of the same
 *           account stores a change to the save; this page records an entry and commits.
 *   Each with its control (nothing stored elsewhere).
 * Read per row: is the other device's change still in the stored row, what the page says (its
 * alerts), how many entries the stored row holds, which rows were written and as whom.
 *
 * Built by ENGINE-CURE 16 from the arms' own harness (`tests/ui/evictedSaveReviewBasis.test.jsx`)
 * and STATE's description of each road; the predecessor's tool for these roads was never pushed.
 * "Another device" is stood in for by writing the save's stored row in this build's local mode, the
 * row the page's save service reads and writes (the page listens for no storage event).
 *
 * Not a test (no `.test.` in its name). One case per process. Run:
 *   MEASURE=b3StaleCommit.measure.mjs CASE=<road>:<page>:<od|nc> OUT=<file.jsonl> npx vitest run \
 *     --config docs/chair/2026-12-05/sixteenth/engine-cure/tools/vitest.tools.config.mjs
 * It imports nothing this lane added, so it runs unchanged on the lane's base tree.
 */
import { describe, it, beforeAll, vi } from 'vitest';
import { appendFileSync } from 'node:fs';
import React, { Suspense } from 'react';
import { render, act, fireEvent } from '@testing-library/react';

vi.mock('../../../../../../src/lib/sessionClient.js', () => ({ claimSession: async () => {}, startValidation: () => () => {} }));
vi.mock('../../../../../../src/lib/consentSync.js', () => ({ reconcileTelemetryConsent: async () => {} }));

import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { useStore } from '../../../../../../src/store/index.js';
import { auth as authService } from '../../../../../../src/lib/auth.js';
import { saves } from '../../../../../../src/lib/saves.js';
import { useRoute, navigate } from '../../../../../../src/hooks/useRoute.js';
import { loadCampaignRuntimeView } from '../../../../../../src/store/campaignRuntimeView.js';

const OUT = process.env.OUT || 'b3StaleCommit.rows.jsonl';
const [ROAD, PAGE, KIND] = String(process.env.CASE || 'stale:screen:od').split(':');
const USER = { id: 'u-ec16-a', email: 'a@example.invalid' };
const SESSION = { access_token: 'tok' };
const SAVE_ID = 'save-ec16-a';
const LOCAL_KEY = 'dnd_settlement_saves';
const ELSEWHERE = 'Renamed On Another Device';
let record;
let listener = null;
const Views = {};
const writes = [];
const tick = () => new Promise((r) => setTimeout(r, 25));
const settle = async (n = 12) => { for (let i = 0; i < n; i += 1) await act(async () => { await tick(); }); };

beforeAll(async () => {
  await loadGenerationLawPayloads();
  const world = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'ec16-unit-a' });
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
      writes.push({ method: m, namesSave: JSON.stringify(a).includes(SAVE_ID), asAccount: useStore.getState().auth?.user?.id ?? null });
      return real(...a);
    };
  }
  Views.settlements = (await loadCampaignRuntimeView(useStore, () => import('../../../../../../src/components/SettlementsPanel.jsx'))).default;
  Views.generate = (await loadCampaignRuntimeView(useStore, () => import('../../../../../../src/components/GenerateWizard.jsx'))).default;
  Views.screen = (await loadCampaignRuntimeView(useStore, () => import('../../../../../../src/components/screen/DmScreen.jsx'))).default;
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
const rows = () => JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]');
const storedRow = () => rows().find((r) => String(r.id) === SAVE_ID) || null;
const said = (view) => [...view.container.querySelectorAll('[role="alert"],[role="status"]')]
  .map((e) => e.textContent.trim()).filter((t) => t && !t.startsWith('Signed out'));
const button = (view, label) => [...view.container.querySelectorAll('button')].find((b) => b.textContent.trim() === label) || null;
const click = async (el) => { await act(async () => { fireEvent.click(el); }); await settle(40); };
const go = async (to, opts) => { await act(async () => { navigate(to, opts); }); await settle(); };
const staged = () => (useStore.getState().pendingEditsQueue || []).filter((e) => !e?.reverted && !e?.committed && e?.status === 'staged').length;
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
  const control = button(view, 'Record it');
  if (control) await click(control);
  return Boolean(control);
}

/** Another device (or another tab of the same account) stores a change to the save. */
function storeElsewhere() {
  const all = rows().map((r) => (String(r.id) === SAVE_ID
    ? { ...r, name: ELSEWHERE, settlement: { ...r.settlement, name: ELSEWHERE }, timestamp: '2026-12-02T00:00:00.000Z' }
    : r));
  localStorage.setItem(LOCAL_KEY, JSON.stringify(all));
}

describe(`ENGINE-CURE 16 unit A: ${process.env.CASE}`, () => {
  it('measures', async () => {
    localStorage.clear();
    window.history.replaceState(null, '', '/settlements');
    localStorage.setItem(LOCAL_KEY, JSON.stringify([structuredClone(record)]));
    await useStore.getState().initAuth();
    await act(async () => { signIn(); });
    const view = render(React.createElement(Shell));
    await settle();
    await go('settlements', { params: { id: SAVE_ID } });
    const opened = useStore.getState().activeSaveId ?? null;
    const recorded = [];
    if (ROAD === 'remake') {
      recorded.push(await recordOnLedger(view, 'Unit A before'));
      await act(async () => { useStore.getState().evictSession(); listener('SIGNED_OUT', null, null); });
      await settle();
      recorded.push(await recordOnLedger(view, 'Unit A during'));
      if (KIND === 'od') storeElsewhere();
      await go(PAGE);
      await act(async () => { signIn(); });
      await settle(20);
      // The person makes the same two entries again by hand.
      recorded.push(await recordOnLedger(view, 'Unit A before'));
      recorded.push(await recordOnLedger(view, 'Unit A during'));
    } else {
      if (KIND === 'od') storeElsewhere();
      recorded.push(await recordOnLedger(view, 'Unit A stale'));
    }
    const saveIdAtCommit = useStore.getState().activeSaveId ?? null;
    await go(PAGE === 'generate' ? 'generate' : 'screen');
    const label = PAGE === 'generate' ? 'Commit' : 'Apply them';
    const control = button(view, label);
    writes.length = 0;
    if (control) await click(control);
    const first = {
      said: said(view),
      writes: writes.length,
      writesNamingSave: writes.filter((w) => w.namesSave).length,
      inserts: writes.filter((w) => w.method === 'save').length,
      asAccount: [...new Set(writes.map((w) => w.asAccount))],
    };
    // "Review again", where the page offers it, then the commit again (what a person does next).
    const again = button(view, 'Review again');
    if (again) {
      await click(again);
      const c2 = button(view, label);
      if (c2) await click(c2);
    }
    const stored = storedRow();
    appendFileSync(OUT, JSON.stringify({
      case: process.env.CASE,
      opened,
      recorded,
      saveIdAtCommit,
      controlDrawn: Boolean(control),
      first,
      reviewAgainOffered: Boolean(again),
      saidAfter: said(view),
      elsewhereKept: stored?.settlement?.name === ELSEWHERE,
      storedName: stored?.settlement?.name ?? null,
      entriesInSave: appliesIn(stored?.settlement),
      rowsStored: rows().length,
      leftStaged: staged(),
      writesTotal: writes.length,
      writesNamingSaveTotal: writes.filter((w) => w.namesSave).length,
    }) + '\n');
  }, 300_000);
});
