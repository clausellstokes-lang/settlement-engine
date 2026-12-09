/** @vitest-environment jsdom */
/**
 * ENGINE-CURE 12, unit 2a's MEASURE, BY EXECUTION: every way the town on screen can change while the
 * eviction's memory is held, on the Library road. The real Library (SettlementsPanel), the real
 * generate page (GenerateWizard) and the real DM Screen (DmScreen) are routed by the real `useRoute`
 * over the real store. Steps: sign in, open the save in the Library, evict; then, signed out, the page
 * is snapshotted (what is drawn: the town, every button's label), the person goes to the page that
 * holds the control and uses it (ROW), comes back to the Library, and the same account signs in.
 * After the reopen: is the change in the live town, in the stored row, and what is said.
 *
 *   MEASURE=b3Hole.measure.mjs ROW=<name> OUT=<file.jsonl> npx vitest run \
 *     --config docs/chair/2026-12-05/sixteenth/engine-cure/tools/vitest.tools.config.mjs
 * ROW: none | commit | ledger | ledger-bar | failed | prose | rename-town | reroll | discard
 * Not a test (no `.test.` in its name). Stand-ins as `b3LibraryE2E.measure.mjs`: the auth listener
 * captured; `saves.list` answers the first account its rows; the writers recorded and run (local mode).
 */
import { describe, it, beforeAll, vi } from 'vitest';
import React, { Suspense } from 'react';
import { render, act, cleanup, fireEvent } from '@testing-library/react';
import { appendFileSync } from 'node:fs';

const OUT = process.env.OUT || 'b3Hole.rows.jsonl';
const ROW = process.env.ROW || 'none';
const out = (o) => appendFileSync(OUT, JSON.stringify(o) + '\n');

vi.mock('../../../../../../src/lib/sessionClient.js', () => ({ claimSession: async () => {}, startValidation: () => () => {} }));
vi.mock('../../../../../../src/lib/consentSync.js', () => ({ reconcileTelemetryConsent: async () => {} }));

import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { useStore } from '../../../../../../src/store/index.js';
import { auth as authService } from '../../../../../../src/lib/auth.js';
import { saves } from '../../../../../../src/lib/saves.js';
import { useRoute, navigate } from '../../../../../../src/hooks/useRoute.js';
import { loadCampaignRuntimeView } from '../../../../../../src/store/campaignRuntimeView.js';
import { holdsEvictedSave } from '../../../../../../src/store/evictedSaveMemory.js';

const USER = { id: 'u-hole-a', email: 'a@example.invalid' };
const SESSION = { access_token: 'tok' };
const SAVE_ID = 'save-hole-a';
const LOCAL_KEY = 'dnd_settlement_saves';
let world; let record; let listener = null;
const Views = {};
let Banner = null;
const writes = [];
const tick = () => new Promise((r) => setTimeout(r, 30));
const settle = async (n = 14) => { for (let i = 0; i < n; i++) await act(async () => { await tick(); }); };

beforeAll(async () => {
  await loadGenerationLawPayloads();
  world = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'ec12-hole' });
  record = { id: SAVE_ID, name: world.name, tier: world.tier, settlement: structuredClone(world), campaignState: { phase: 'draft' }, timestamp: '2026-12-01T00:00:00.000Z' };
  vi.spyOn(authService, 'onAuthChange').mockImplementation((cb) => { listener = cb; return () => {}; });
  vi.spyOn(authService, 'getSession').mockResolvedValue({ user: USER, session: SESSION, tier: 'premium', role: null });
  vi.spyOn(authService, 'signOutLocalSession').mockResolvedValue(undefined);
  const realList = saves.list;
  saves.list = async () => (useStore.getState().auth?.user?.id === USER.id ? realList() : []);
  for (const m of ['save', 'update', 'upsert', 'mutateBatch']) {
    const real = saves[m];
    if (typeof real !== 'function') continue;
    saves[m] = (...a) => { writes.push({ method: m, account: useStore.getState().auth?.user?.id ?? null, namesSave: JSON.stringify(a).includes(SAVE_ID) }); return real(...a); };
  }
  Banner = (await import('../../../../../../src/components/SessionEvictedBanner.jsx')).default;
  Views.settlements = (await loadCampaignRuntimeView(useStore, () => import('../../../../../../src/components/SettlementsPanel.jsx'))).default;
  Views.generate = (await loadCampaignRuntimeView(useStore, () => import('../../../../../../src/components/GenerateWizard.jsx'))).default;
  Views.screen = (await loadCampaignRuntimeView(useStore, () => import('../../../../../../src/components/screen/DmScreen.jsx'))).default;
}, 180_000);

const signIn = (u) => listener('SIGNED_IN', u, SESSION, 'premium', null, null, false, null, true, null);
function Shell() {
  const r = useRoute();
  const V = Views[r.view];
  if (!V) return null;
  const props = r.view === 'settlements' ? { onNavigate: () => {}, routeId: r.params?.id } : { onNavigate: () => {}, isMobile: false, onSignIn: () => {} };
  return React.createElement(Suspense, { fallback: null }, Banner ? React.createElement(Banner) : null, React.createElement(V, props));
}
const npcNames = (s) => (s?.npcs || []).map((n) => n.name);
const storedRow = () => (JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]')).find((r) => String(r.id) === SAVE_ID) || null;
const buttons = (c) => [...c.querySelectorAll('button')].map((b) => (b.textContent || b.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ')).filter(Boolean);
const said = (c) => [...c.querySelectorAll('[role="alert"],[role="status"]')].map((e) => e.textContent.trim().replace(/\s+/g, ' ')).filter(Boolean);
function snap(c, extra = {}) {
  const s = useStore.getState();
  const text = c.textContent || '';
  return {
    path: window.location.pathname, signedIn: !!s.auth?.user, evicted: !!s.sessionEvicted, memoryHeld: holdsEvictedSave(),
    activeSaveId: s.activeSaveId ?? null, townOnScreen: text.includes(world.name), liveTown: s.settlement?.id === world.id,
    staged: (s.pendingEditsQueue || []).filter((e) => !e?.reverted && !e?.committed).map((e) => `${e.kind}:${e.status}:${e.ownerRef?.id}`),
    buttons: buttons(c).slice(0, 80), said: said(c), ...extra,
  };
}

const MARK = 'Changed While Signed Out';
let appliedTown = null; let ledgerChangedTown = null;
async function useControl(c) {
  const s = useStore.getState();
  const npc = s.settlement.npcs[1];
  if (ROW === 'commit' || ROW === 'discard') {
    await act(async () => { navigate('generate'); });
    await settle();
    // The control a signed-out person has: the town's name, click to edit, Enter (DossierHeaderRow).
    // ENGINE-CURE 13: the trigger found by its aria-label (its text carries the pencil glyph too).
    const trigger = c.querySelector('[role="button"][aria-label="Edit settlement name"]')
      || [...c.querySelectorAll('[role="button"]')].find((x) => x.textContent.trim() === world.name);
    if (trigger) {
      await act(async () => { fireEvent.click(trigger); });
      await settle(3);
      const input = c.querySelector('input[aria-label]') || c.querySelector('input');
      if (input) {
        await act(async () => { fireEvent.change(input, { target: { value: MARK } }); });
        await act(async () => { fireEvent.keyDown(input, { key: 'Enter' }); });
      }
    } else {
      await act(async () => { await useStore.getState().queueEdit('rename-npc', { npcId: npc.id, newName: MARK }); });
    }
    await settle();
    const page = snap(c, { nameControlDrawn: !!trigger,
      // ENGINE-CURE 13: every click-to-edit control drawn on the signed-out page (role="button", not <button>).
      editables: [...c.querySelectorAll('[role="button"]')].map((x) => (x.getAttribute('aria-label') || x.textContent || '').trim().slice(0, 40)) });
    const label = ROW === 'commit' ? 'Commit' : 'Discard';
    const btn = [...c.querySelectorAll('button')].find((b) => b.textContent.trim() === label);
    if (btn) await act(async () => { fireEvent.click(btn); });
    await settle();
    return { page, drawn: !!btn, after: snap(c), liveHasMark: JSON.stringify(useStore.getState().settlement || {}).includes(MARK) };
  }
  if (ROW === 'ledger' || ROW === 'ledger-bar' || ROW === 'failed') {
    await act(async () => { navigate('screen'); });
    await settle();
    const page = snap(c, { editables: [...c.querySelectorAll('[role="button"]')].map((x) => (x.getAttribute('aria-label') || x.textContent || '').trim().slice(0, 40)) });
    const ledgerDrawn = /table ledger|record/i.test(c.textContent || '');
    // ENGINE-CURE 13: the entry recorded and applied by the panel's own controls ("Record it", then
    // "Apply them"): a kind that needs neither the canon phase nor a hand-picked target when one is offered.
    const kindSel = c.querySelector('select[aria-label="What happened"]');
    if (kindSel) await act(async () => { fireEvent.change(kindSel, { target: { value: 'obligation' } }); });
    await settle(3);
    const targetSel = c.querySelector('select[aria-label="Who or what"]');
    const firstTarget = targetSel ? [...targetSel.options].map((o) => o.value).find(Boolean) : null;
    if (targetSel && firstTarget) await act(async () => { fireEvent.change(targetSel, { target: { value: firstTarget } }); });
    const flavor = c.querySelector('textarea[aria-label="In your own words"]');
    if (flavor) await act(async () => { fireEvent.change(flavor, { target: { value: MARK } }); });
    const recordBtn = [...c.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Record it');
    const recordEnabled = !!recordBtn && !recordBtn.disabled;
    if (recordEnabled) await act(async () => { fireEvent.click(recordBtn); });
    await settle();
    const recorded = snap(c);
    if (ROW === 'failed') {
      // ENGINE-CURE 13, unit 2b's measure (i) to (iii), BEFORE the build: the commit answered as the ruled
      // form will answer it (nothing applied, the intents left staged), by a stand-in for the store's
      // action; what each caller prints in that state, beside the eviction's banner.
      const realCommit = useStore.getState().commitPendingEdits;
      const calls = [];
      const stub = async (sel) => { calls.push(sel); return { ok: false, status: 'failed', applied: [], failed: [], receipts: [] }; };
      useStore.setState({ commitPendingEdits: stub });
      await settle(2);
      const stubInPlace = useStore.getState().commitPendingEdits === stub;
      const banner = () => /Signed out because your account signed in on another device/.test(c.textContent || '');
      const ledgerApply = [...c.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Apply them');
      if (ledgerApply) await act(async () => { fireEvent.click(ledgerApply); });
      await settle();
      const ledgerFailed = snap(c, { banner: banner() });
      await act(async () => { navigate('generate'); });
      await settle();
      const barCommit = [...c.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Commit');
      if (barCommit) await act(async () => { fireEvent.click(barCommit); });
      await settle();
      const barFailed = snap(c, { banner: banner() });
      useStore.setState({ commitPendingEdits: realCommit });
      // (iii) the direct callers of the whole-town writer, while evicted: every write recorded.
      const storedBefore = JSON.stringify(storedRow());
      writes.length = 0;
      await act(async () => { useStore.getState().applyUserEditAction('npc', 1, 'secret.what', MARK); });
      await act(async () => { useStore.getState().revertUserEditAction('npc', 1, 'secret.what'); });
      await act(async () => { useStore.getState().persistActiveSaveEdit(); });
      await settle();
      const direct = { writes: writes.splice(0), storedUnchanged: JSON.stringify(storedRow()) === storedBefore };
      return { page, recordEnabled, recorded, stubInPlace, ledgerApplyDrawn: !!ledgerApply, barCommitDrawn: !!barCommit, ledgerFailed, barFailed, commitCalls: calls.length, direct };
    }
    if (ROW === 'ledger-bar') {
      // ENGINE-CURE 13: the entry staged by the Ledger, seen from the generate page: is the bar drawn, and its Commit?
      await act(async () => { navigate('generate'); });
      await settle();
      const onGenerate = snap(c);
      const commitBtn = [...c.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Commit');
      if (commitBtn) await act(async () => { fireEvent.click(commitBtn); });
      await settle();
      return { page, recordEnabled, recorded, onGenerate, barCommitDrawn: !!commitBtn, afterBarCommit: snap(c) };
    }
    const apply = [...c.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Apply them');
    const townBefore = JSON.stringify(useStore.getState().settlement);
    if (apply) await act(async () => { fireEvent.click(apply); });
    await settle();
    appliedTown = JSON.stringify(useStore.getState().settlement);
    ledgerChangedTown = appliedTown !== townBefore;
    return { page, ledgerDrawn, recordEnabled, firstTarget, recorded, applyDrawn: !!apply, after: snap(c),
      liveHasMark: JSON.stringify(useStore.getState().settlement || {}).includes(MARK),
      campaignHasMark: JSON.stringify({ l: useStore.getState().eventLog, c: useStore.getState().campaignState }).includes(MARK) };
  }
  if (ROW === 'prose') {
    await act(async () => { navigate('generate'); });
    await settle();
    const page = snap(c);
    await act(async () => { useStore.getState().applyUserEditAction('npc', 1, 'secret.what', MARK); });
    await settle();
    return { page, after: snap(c), liveHasMark: JSON.stringify(useStore.getState().settlement.npcs[1]).includes(MARK) };
  }
  if (ROW === 'rename-town') {
    await act(async () => { navigate('generate'); });
    await settle();
    const page = snap(c);
    let r; await act(async () => { r = await useStore.getState().renameSettlement?.(null, MARK); });
    await settle();
    return { page, result: r ?? null, after: snap(c), liveHasMark: useStore.getState().settlement?.name === MARK };
  }
  if (ROW === 'reroll') {
    await act(async () => { navigate('generate'); });
    await settle();
    const page = snap(c);
    const before = JSON.stringify(npcNames(useStore.getState().settlement));
    let r; try { await act(async () => { r = await useStore.getState().regenSection('npcs'); }); } catch (e) { r = { threw: String(e?.message || e) }; }
    await settle();
    return { page, result: r ?? null, after: snap(c), liveChanged: JSON.stringify(npcNames(useStore.getState().settlement)) !== before };
  }
  await act(async () => { navigate('generate'); });
  await settle();
  // ROW=scan: every tab of the signed-out generate page opened; the union of its buttons.
  const seen = new Set(buttons(c));
  for (const tab of ['Summary', 'Systems', 'World', 'Notes', 'Overview', 'Foundations', 'Plot Hooks', 'People', 'NPCs', 'History']) {
    const b = [...c.querySelectorAll('button,[role="tab"]')].find((x) => x.textContent.trim() === tab);
    if (!b) continue;
    await act(async () => { fireEvent.click(b); });
    await settle(4);
    for (const x of buttons(c)) seen.add(`${tab}> ${x}`.slice(0, 90));
  }
  return { page: snap(c), scan: [...seen].filter((x) => /reroll|re-roll|edit|narrat|rename|lock|phase|canon|regenerat|write|save/i.test(x)) };
}

describe('unit 2a (ENGINE-CURE 12): every way the town changes while signed out, the Library road', () => {
  it(`row ${ROW}`, async () => {
    localStorage.clear();
    localStorage.setItem(LOCAL_KEY, JSON.stringify([structuredClone(record)]));
    window.history.replaceState(null, '', '/settlements');
    useStore.setState((s) => { s.sessionEvicted = false; s.settlement = null; s.activeSaveId = null; s.pendingEditsQueue = []; s.pendingEditReceipts = []; s.pendingEditsClock = 0; });
    await useStore.getState().initAuth();
    await act(async () => { signIn(USER); });
    const view = render(React.createElement(Shell));
    await settle();
    await act(async () => { navigate('settlements', { params: { id: SAVE_ID } }); });
    await settle();
    const opened = snap(view.container);
    await act(async () => { useStore.getState().evictSession(); listener('SIGNED_OUT', null, null); });
    await settle();
    const signedOutLibrary = snap(view.container);
    const used = await useControl(view.container);
    await act(async () => { navigate('settlements'); });
    await settle();
    const beforeSignIn = snap(view.container);
    writes.length = 0;
    await act(async () => { signIn(USER); });
    await settle(20);
    const afterReopen = snap(view.container);
    const live = useStore.getState().settlement;
    const stored = storedRow();
    out({
      row: ROW, opened: { activeSaveId: opened.activeSaveId, townOnScreen: opened.townOnScreen },
      signedOutLibrary, used, beforeSignIn, afterReopen, writesAtSignIn: writes.splice(0),
      liveHasMark: JSON.stringify(live || {}).includes(MARK), storedHasMark: JSON.stringify(stored || {}).includes(MARK),
      ledgerChangedTown, liveIsApplied: appliedTown ? JSON.stringify(live) === appliedTown : null,
      storedIsApplied: appliedTown ? JSON.stringify(stored?.settlement) === appliedTown : null,
    });
    cleanup();
  }, 240_000);
});
