/** @vitest-environment jsdom */
/**
 * ENGINE-CURE 9, unit B3-2's LIBRARY MEASURE (after the cure): is the save id given back still held
 * when the Library's own owner-scoped list hook (`useOwnerScopedSaves`, SettlementsPanel) is mounted
 * across the sign-in, or mounted after it? A control row: the same hook, no eviction.
 * (The rest of this header is the B3-2 resign measure's, whose setup this reuses.)
 * ENGINE-CURE 8, unit B3-2's MEASURE: does a SAVED settlement come loose from its save across the
 * eviction's sign-out and a sign-in in the same tab by the SAME account (the password road)?
 *   (i)   is `activeSaveId` the save's id again after the SIGNED_IN?
 *   (ii)  what does a save then do: update that save, or write a second one?
 *   (iii) does a rename staged before the eviction reach the save?
 * A control row runs the same steps with no eviction.
 *
 * Not a test (no `.test.` in its name). Run:
 *   MEASURE=b3Resign.measure.mjs OUT=<file.jsonl> npx vitest run \
 *     --config docs/chair/2026-12-05/sixteenth/engine-cure/tools/vitest.tools.config.mjs
 *
 * The real store and its persist middleware; the auth service is stood in for as in
 * `b3Draft.measure.mjs` (its listener captured, so the store's own listener is driven). The save
 * service's write methods are spied (they still run, in this build's local mode) so every write and
 * the row it names is recorded. No real account, no network.
 */
import { describe, it, beforeAll, vi } from 'vitest';
import React from 'react';
import { render, act, cleanup } from '@testing-library/react';
import { useOwnerScopedSaves } from '../../../../../../src/hooks/useOwnerScopedSaves.js';
import { appendFileSync } from 'node:fs';

const OUT = process.env.OUT || 'b3Library.rows.jsonl';
const row = (o) => appendFileSync(OUT, JSON.stringify(o) + '\n');

vi.mock('../../../../../../src/lib/sessionClient.js', () => ({ claimSession: async () => {}, startValidation: () => () => {} }));
vi.mock('../../../../../../src/lib/consentSync.js', () => ({ reconcileTelemetryConsent: async () => {} }));

import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { useStore } from '../../../../../../src/store/index.js';
import { auth as authService } from '../../../../../../src/lib/auth.js';
import { saves } from '../../../../../../src/lib/saves.js';

const USER = { id: 'u-b3r', email: 'e@example.invalid' };
const SESSION = { access_token: 'tok' };
const SAVE_ID = 'save-b3r';
let world;
let listener = null;
const writes = [];
const tick = () => new Promise((r) => setTimeout(r, 30));

beforeAll(async () => {
  await loadGenerationLawPayloads();
  world = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'ec8-b3r' });
  vi.spyOn(authService, 'onAuthChange').mockImplementation((cb) => { listener = cb; return () => {}; });
  vi.spyOn(authService, 'getSession').mockResolvedValue({ user: USER, session: SESSION, tier: 'premium', role: null });
  vi.spyOn(authService, 'signOutLocalSession').mockResolvedValue(undefined);
  for (const m of ['save', 'update', 'upsert', 'mutateBatch']) {
    const real = saves[m];
    if (typeof real !== 'function') continue;
    saves[m] = (...a) => {
      writes.push({ method: m, id: m === 'save' ? null : (m === 'mutateBatch' ? JSON.stringify(a[0]).slice(0, 120) : String(a[0]?.id ?? a[0])), keys: m === 'update' ? Object.keys(a[1] || {}) : null });
      return real(...a);
    };
  }
}, 120_000);

const signIn = () => listener('SIGNED_IN', USER, SESSION, 'premium', null, null, false, null, true, null);
function Library() { const owner = useStore((s) => s.auth?.user?.id ?? null); useOwnerScopedSaves(owner); return null; }

async function run(label, { evict, mounted }) {
  localStorage.clear();
  useStore.setState((s) => { s.sessionEvicted = false; s.settlement = null; s.activeSaveId = null; s.pendingEditsQueue = []; });
  await useStore.getState().initAuth();
  await act(async () => { signIn(); });
  const record = { id: SAVE_ID, name: world.name, tier: world.tier, settlement: structuredClone(world), campaignState: { phase: 'draft' } };
  if (mounted === 'across') render(React.createElement(Library));
  await act(async () => { await tick(); });
  useStore.getState().hydrateFromSave(record);
  const opened = useStore.getState().activeSaveId ?? null;
  if (evict) await act(async () => { useStore.getState().evictSession(); listener('SIGNED_OUT', null, null); await tick(); });
  await act(async () => { signIn(); await tick(); });
  const afterSignIn = useStore.getState().activeSaveId ?? null;
  if (mounted === 'after') { render(React.createElement(Library)); await act(async () => { await tick(); }); }
  row({ label, evict, mounted, opened, afterSignIn, afterLibrary: useStore.getState().activeSaveId ?? null });
  cleanup();
}

describe('unit B3-2 Library measure', () => {
  it('control, Library mounted across', async () => { await run('control', { evict: false, mounted: 'across' }); }, 120_000);
  it('eviction, Library mounted across the sign-in', async () => { await run('evict', { evict: true, mounted: 'across' }); }, 120_000);
  it('control, Library mounted after', async () => { await run('control', { evict: false, mounted: 'after' }); }, 120_000);
  it('eviction, Library mounted after the sign-in', async () => { await run('evict', { evict: true, mounted: 'after' }); }, 120_000);
});
