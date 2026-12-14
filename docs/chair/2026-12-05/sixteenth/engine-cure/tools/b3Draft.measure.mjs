/** @vitest-environment jsdom */
/**
 * ENGINE-CURE 7, unit B3's MEASURE: what the store can tell, after the eviction's sign-out, about
 * the settlement on screen. (1) Does the New control's draft test (a settlement, no save id) still
 * tell a made, unsaved settlement from a saved one once SIGNED_OUT has run? (2) Clause (d) of the
 * ruling: can a settlement that HAS a save hold changes not yet saved at that moment, can the store
 * tell, and what of them does a page loaded again have?
 *
 * Not a test (no `.test.` in its name). Run:
 *   MEASURE=b3Draft.measure.mjs OUT=<file.jsonl> npx vitest run \
 *     --config docs/chair/2026-12-05/sixteenth/engine-cure/tools/vitest.tools.config.mjs
 *
 * The real store and its persist middleware; only the auth service is stood in for (its session
 * read, its local sign-out, and its change listener captured so the store's own listener is the
 * one driven), as in `evictionDraft.measure.mjs`.
 */
import { describe, it, beforeAll, vi } from 'vitest';
import { appendFileSync } from 'node:fs';

const OUT = process.env.OUT || 'b3Draft.rows.jsonl';
const row = (o) => appendFileSync(OUT, JSON.stringify(o) + '\n');

import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { useStore } from '../../../../../../src/store/index.js';
import { auth as authService } from '../../../../../../src/lib/auth.js';

const USER = { id: 'u-b3', email: 'e@example.invalid' };
const SESSION = { access_token: 'tok' };
const draftTest = (s) => !!s.settlement && !s.activeSaveId;      // the New control's first two clauses
let world;
let listener = null;

beforeAll(async () => {
  await loadGenerationLawPayloads();
  world = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'ec7-b3' });
  vi.spyOn(authService, 'onAuthChange').mockImplementation((cb) => { listener = cb; return () => {}; });
  vi.spyOn(authService, 'getSession').mockResolvedValue({ user: USER, session: SESSION, tier: 'premium', role: null });
  vi.spyOn(authService, 'signOutLocalSession').mockResolvedValue(undefined);
}, 120_000);

async function signedInWith(prepare) {
  localStorage.clear();
  useStore.setState((s) => { s.sessionEvicted = false; s.settlement = null; s.activeSaveId = null; });
  await useStore.getState().initAuth();
  listener('SIGNED_IN', USER, SESSION, 'premium', null, null, false, null, true, null);
  useStore.setState((s) => { s.settlement = structuredClone(world); s.lastSeed = 'ec7-b3'; s.draftOrigin = 'account'; });
  prepare();
}

function snapshot(label) {
  const s = useStore.getState();
  const intents = (s.pendingEditsQueue || []).filter((e) => !e?.reverted);
  return {
    label,
    settlementOnScreen: s.settlement?.name ?? null,
    activeSaveId: s.activeSaveId ?? null,
    loadedFromSave: s.loadedFromSave ?? null,
    savedSettlementsCount: (s.savedSettlements || []).length,
    draftTestReads: draftTest(s),
    stagedEditsInMemory: intents.length,
    userEdits: s.settlement?.userEdits ? Object.keys(s.settlement.userEdits).length : 0,
  };
}

function persistedBlob() {
  const out = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    const v = localStorage.getItem(k) || '';
    out[k] = v.length;
  }
  const main = localStorage.getItem('settlementforge');
  const st = main ? JSON.parse(main).state : null;
  return { keys: out, mainCarriesSettlement: !!(st && (st.settlement || st.anonDraft)), mainKeys: st ? Object.keys(st) : null };
}

describe('unit B3 measure', () => {
  it('(1) the draft test across the sign-out: unsaved and saved', async () => {
    for (const saved of [false, true]) {
      await signedInWith(() => {
        if (saved) {
          useStore.setState((s) => { s.savedSettlements = [{ id: 'save-1', name: s.settlement.name, settlement: s.settlement }]; });
          useStore.getState().setActiveSaveId?.('save-1');
          useStore.setState((s) => { if (!s.activeSaveId) s.activeSaveId = 'save-1'; });
        }
      });
      const before = snapshot(saved ? 'saved, before' : 'unsaved, before');
      useStore.getState().evictSession();
      listener('SIGNED_OUT', null, null);
      const after = snapshot(saved ? 'saved, after SIGNED_OUT' : 'unsaved, after SIGNED_OUT');
      row({ part: 1, saved, before, after });
    }
  }, 120_000);

  it('(d) a saved settlement with a change not yet saved', async () => {
    await signedInWith(() => {
      useStore.setState((s) => { s.savedSettlements = [{ id: 'save-1', name: s.settlement.name, settlement: s.settlement }]; s.activeSaveId = 'save-1'; });
    });
    const npc = (useStore.getState().settlement?.npcs || [])[0];
    let queued = null;
    try {
      queued = await useStore.getState().queueEdit?.('rename-npc', { npcId: npc?.id, newName: 'Measured Name' });
    } catch (e) { queued = { threw: String(e?.message || e) }; }
    const before = snapshot('saved + staged edit, before');
    useStore.getState().evictSession();
    listener('SIGNED_OUT', null, null);
    const after = snapshot('saved + staged edit, after SIGNED_OUT');
    row({ part: 'd', npcId: npc?.id ?? null, queuedResult: queued && typeof queued === 'object' ? { ok: queued.ok, reason: queued.before?.reason ?? queued.reason ?? null, threw: queued.threw ?? null } : queued, before, after, pageLoadedAgain: persistedBlob() });
  }, 120_000);
});
