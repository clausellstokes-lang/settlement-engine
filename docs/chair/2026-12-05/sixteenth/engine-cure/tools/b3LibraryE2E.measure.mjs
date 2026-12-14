/** @vitest-environment jsdom */
/**
 * ENGINE-CURE 10, unit 1's MEASURE, END TO END: the Library (the real SettlementsPanel and the real
 * SettlementDetail, routed by the real `useRoute`) is mounted with a save open in its detail view
 * ACROSS the eviction's sign-out and a sign-in in the same tab. After the sign-in:
 *   - what is on screen: is the detail still open, and does it show the live town (with its edits)
 *     or the stored row; the save id the page holds; the route;
 *   - where an edit made after the sign-in goes at its commit (the save's own row, an insert, nowhere);
 *   - what becomes of the edits staged before the eviction and between it and the sign-in;
 *   - whether anything is lost or written twice without a word.
 * Rows: CONTROL (no eviction, the same account signs in again), SAME (eviction, the same account),
 * OTHER (eviction, another account signs in), AFTER (eviction, the Library mounted only after the sign-in).
 *
 * This extends `b3Library.measure.mjs` (ENGINE-CURE 9, which measured the save id alone) to the page
 * a person sees. Not a test (no `.test.` in its name). Each case in its own process (a commit's
 * applied receipt outlives a queue reset inside one process). Run:
 *   MEASURE=b3LibraryE2E.measure.mjs CASE=<1..4> OUT=<file.jsonl> npx vitest run \
 *     --config docs/chair/2026-12-05/sixteenth/engine-cure/tools/vitest.tools.config.mjs
 *
 * Stand-ins: the auth service's listener captured (as every tool of this lane); the save service's
 * `list` answers the signed-in account's own rows (the first account owns the one save; the other
 * owns none); its writers are wrapped to record every call with its row and the account the page
 * held, and still run (this build's local mode). No real account, no network.
 */
import { describe, it as vit, beforeAll, vi } from 'vitest';
import React from 'react';
import { render, act, cleanup } from '@testing-library/react';
import { appendFileSync } from 'node:fs';

const OUT = process.env.OUT || 'b3LibraryE2E.rows.jsonl';
const row = (o) => appendFileSync(OUT, JSON.stringify(o) + '\n');

vi.mock('../../../../../../src/lib/sessionClient.js', () => ({ claimSession: async () => {}, startValidation: () => () => {} }));
vi.mock('../../../../../../src/lib/consentSync.js', () => ({ reconcileTelemetryConsent: async () => {} }));

import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { useStore } from '../../../../../../src/store/index.js';
import { auth as authService } from '../../../../../../src/lib/auth.js';
import { saves } from '../../../../../../src/lib/saves.js';
import { useRoute, navigate } from '../../../../../../src/hooks/useRoute.js';
import { loadCampaignRuntimeView } from '../../../../../../src/store/campaignRuntimeView.js';

const USER = { id: 'u-lib-a', email: 'a@example.invalid' };
const OTHER = { id: 'u-lib-b', email: 'b@example.invalid' };
const SESSION = { access_token: 'tok' };
const SAVE_ID = 'save-lib-a';
let world;
let record;
let SettlementsPanel;
let listener = null;
const writes = [];
const tick = () => new Promise((r) => setTimeout(r, 30));
const settle = async (n = 12) => { for (let i = 0; i < n; i++) await act(async () => { await tick(); }); };

beforeAll(async () => {
  await loadGenerationLawPayloads();
  world = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'ec10-lib' });
  record = { id: SAVE_ID, name: world.name, tier: world.tier, settlement: structuredClone(world), campaignState: { phase: 'draft' }, timestamp: '2026-12-01T00:00:00.000Z' };
  vi.spyOn(authService, 'onAuthChange').mockImplementation((cb) => { listener = cb; return () => {}; });
  vi.spyOn(authService, 'getSession').mockResolvedValue({ user: USER, session: SESSION, tier: 'premium', role: null });
  vi.spyOn(authService, 'signOutLocalSession').mockResolvedValue(undefined);
  // The stand-in store: the rows live in this build's local store (the real local writers write
  // there); `list` answers them to the first account only. OTHER_DEVICE writes the row directly.
  const realList = saves.list;
  saves.list = async () => (useStore.getState().auth?.user?.id === USER.id ? realList() : []);
  for (const m of ['save', 'update', 'upsert', 'mutateBatch']) {
    const real = saves[m];
    if (typeof real !== 'function') continue;
    saves[m] = (...a) => {
      const body = JSON.stringify(a);
      writes.push({
        method: m,
        row: m === 'save' ? null : (m === 'mutateBatch' ? null : String(a[0]?.id ?? a[0])),
        namesFirstSave: body.includes(SAVE_ID),
        account: useStore.getState().auth?.user?.id ?? null,
      });
      return real(...a);
    };
  }
}, 120_000);

const loadPanel = async () => { const m = await loadCampaignRuntimeView(useStore, () => import('../../../../../../src/components/SettlementsPanel.jsx')); SettlementsPanel = m.default; };
const signIn = (u) => listener('SIGNED_IN', u, SESSION, 'premium', null, null, false, null, true, null);
function Shell() {
  const r = useRoute();
  return r.view === 'settlements' ? React.createElement(SettlementsPanel, { onNavigate: () => {}, routeId: r.params?.id }) : null;
}
const npcNames = (s) => (s?.npcs || []).map((n) => n.name);
function staged() {
  const s = useStore.getState();
  return (s.pendingEditsQueue || []).filter((e) => !e?.reverted && !e?.committed)
    .map((e) => ({ owner: `${e.ownerRef?.scope ?? ''}:${e.ownerRef?.id ?? ''}`, kind: e.kind }));
}
function screenNow(container) {
  const s = useStore.getState();
  const text = container.textContent || '';
  const live = s.settlement;
  return {
    path: window.location.pathname,
    activeSaveId: s.activeSaveId ?? null,
    detailOpen: /Back to|Edit Dossier|Dossier/i.test(text) && text.includes(world.name),
    // The live town's edits, and whether the page text shows them (the detail renders the live
    // town only when it is bound; otherwise the stored row).
    liveHasBefore: npcNames(live).includes('Staged Before Eviction'),
    liveHasBetween: npcNames(live).includes('Edited While Signed Out'),
    textShowsBefore: text.includes('Staged Before Eviction'),
    textShowsBetween: text.includes('Edited While Signed Out'),
    textShowsFirstTown: text.includes(world.name),
    liveTownIsFirst: live?.id != null && String(live.id) === String(world.id),
    staged: staged(),
  };
}

const LOCAL_KEY = 'dnd_settlement_saves';
const storedRow = () => (JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]')).find((r) => String(r.id) === SAVE_ID) || null;
/** ANOTHER DEVICE writes the stored row while this page is evicted (CHANGE=same: renames the person
 * this page renamed before; CHANGE=untouched: renames a person this page never touches). */
function otherDeviceWrites(change) {
  const rows = JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]');
  const r = rows.find((x) => String(x.id) === SAVE_ID);
  if (change === 'same') r.settlement.npcs[0].name = 'Other Device Rename';
  else r.settlement.npcs[4].name = 'Other Device Untouched';
  r.timestamp = '2026-12-05T00:00:00.000Z';
  localStorage.setItem(LOCAL_KEY, JSON.stringify(rows));
}
const CHANGE = process.env.CHANGE || '';

async function run(label, { evict, who, mounted }) {
  localStorage.clear();
  localStorage.setItem(LOCAL_KEY, JSON.stringify([structuredClone(record)]));
  writes.length = 0;
  window.history.replaceState(null, '', '/settlements');
  useStore.setState((s) => { s.sessionEvicted = false; s.settlement = null; s.activeSaveId = null; s.pendingEditsQueue = []; s.pendingEditReceipts = []; s.pendingEditsClock = 0; });
  await useStore.getState().initAuth();
  await act(async () => { signIn(USER); });
  await loadPanel();
  let view = render(React.createElement(Shell));
  await settle();
  await act(async () => { navigate('settlements', { params: { id: SAVE_ID } }); });
  await settle();
  const opened = screenNow(view.container);
  const [n0, n1, n2] = useStore.getState().settlement.npcs;
  const before = await useStore.getState().queueEdit('rename-npc', { npcId: n0.id, newName: 'Staged Before Eviction' });
  if (mounted === 'after' || mounted === 'none') { cleanup(); }
  let between = null;
  let atSignOut = null;
  if (evict) {
    await act(async () => { useStore.getState().evictSession(); listener('SIGNED_OUT', null, null); });
    await settle();
    atSignOut = mounted === 'after' || mounted === 'none' ? null : screenNow(view.container);
    between = await useStore.getState().queueEdit('rename-npc', { npcId: n1.id, newName: 'Edited While Signed Out' });
    if (CHANGE) otherDeviceWrites(CHANGE);
  }
  writes.length = 0;
  await act(async () => { signIn(who === 'other' ? OTHER : USER); });
  await settle();
  if (mounted === 'after') { view = render(React.createElement(Shell)); await settle(); }
  const afterSignIn = screenNow(view.container);
  const writesAtSignIn = writes.splice(0);
  const after = await useStore.getState().queueEdit('rename-npc', { npcId: n2.id, newName: 'Edited After Sign-In' });
  let commit;
  try { commit = await useStore.getState().commitPendingEdits(); } catch (e) { commit = { threw: String(e?.message || e) }; }
  await settle(15);
  const atCommit = screenNow(view.container);
  const listed = storedRow();
  const alerts = [...view.container.querySelectorAll('[role="alert"],[role="status"]')].map((e) => e.textContent.trim()).filter(Boolean);
  row({
    label, evict, who, mounted,
    opened: { activeSaveId: opened.activeSaveId, detailOpen: opened.detailOpen, path: opened.path },
    queued: { before: before?.ok ?? before?.status ?? !!before, between: between ? (between.ok ?? between.status ?? true) : null, after: after ? (after.ok ?? after.status ?? true) : null },
    atSignOut,
    afterSignIn,
    writesAtSignIn,
    commit: commit ? { ok: commit.ok ?? null, status: commit.status ?? null, applied: (commit.applied || []).length, failed: (commit.failed || []).length, threw: commit.threw ?? null } : commit,
    atCommit,
    writes: writes.splice(0),
    change: CHANGE || null,
    alerts,
    liveAfterCommit: { otherDeviceRename: npcNames(useStore.getState().settlement).includes('Other Device Rename'), otherDeviceUntouched: npcNames(useStore.getState().settlement).includes('Other Device Untouched') },
    storedAfterCommit: listed ? { otherDeviceRename: npcNames(listed.settlement).includes('Other Device Rename'), otherDeviceUntouched: npcNames(listed.settlement).includes('Other Device Untouched'), timestamp: listed.timestamp ?? null } : null,
    savedRowHas: listed ? { before: npcNames(listed.settlement).includes('Staged Before Eviction'), between: npcNames(listed.settlement).includes('Edited While Signed Out'), after: npcNames(listed.settlement).includes('Edited After Sign-In') } : null,
  });
  cleanup();
}

const CASE = Number(process.env.CASE || 0);
let n = 0;
const it = (name, fn, t) => { n += 1; return (CASE === 0 || CASE === n) ? vit(name, fn, t) : vit.skip(name, fn, t); };
describe('unit 1 (ENGINE-CURE 10): the Library across the sign-in, end to end', () => {
  it('1 control: no eviction, the same account signs in again', async () => { await run('control', { evict: false, who: 'same', mounted: 'across' }); }, 180_000);
  it('2 eviction, the same account, the Library mounted across', async () => { await run('same', { evict: true, who: 'same', mounted: 'across' }); }, 180_000);
  it('3 eviction, ANOTHER account, the Library mounted across', async () => { await run('other', { evict: true, who: 'other', mounted: 'across' }); }, 180_000);
  it('4 eviction, the same account, the Library mounted after the sign-in', async () => { await run('after', { evict: true, who: 'same', mounted: 'after' }); }, 180_000);
  it('5 eviction, the same account, NO Library after the eviction (the give-back alone)', async () => { await run('none', { evict: true, who: 'same', mounted: 'none' }); }, 180_000);
});
