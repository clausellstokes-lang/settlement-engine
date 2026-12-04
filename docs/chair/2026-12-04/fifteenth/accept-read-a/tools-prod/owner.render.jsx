/** @vitest-environment jsdom */
/**
 * ACCEPT READ A (2026-12-04) — the OWNER's pages on PRODUCTION's tree (master @ 813e14228): OutputContainer walked,
 * and SessionMode. The release copy with production's modules; production has no tests/components/pageCensusWalk.shared.mjs,
 * so the census's storeFor is inlined here verbatim from the release tree (the owner as premium, draft phase).
 */
import { afterEach, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { walkDossierTaps, pageText, plainText } from './walk.shared.mjs';

const mocks = vi.hoisted(() => ({ store: {} }));
vi.mock('/home/user/prod/src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store;
  return { useStore };
});
vi.mock('/home/user/prod/src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('/home/user/prod/src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('/home/user/prod/src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import OutputContainer from '/home/user/prod/src/components/OutputContainer.jsx';
import SessionMode from '/home/user/prod/src/components/session/SessionMode.jsx';
import { deriveSystemState } from '/home/user/prod/src/domain/state/deriveSystemState.js';
import { bornAndStamped } from './birth.shared.mjs';

/** tests/components/pageCensusWalk.shared.mjs :: storeFor (release tree), verbatim. */
function storeFor(town, fn) {
  return { settlement: town, aiSettlement: null, setAiSettlement: fn(), clearAiSettlement: fn(), regenSection: fn(), requestNarrative: fn(), getCost: () => 0, creditBalance: 0, aiLoading: false, aiRegenerating: false, aiError: null, aiProgress: '', aiPartialFailure: null, aiViolations: null, clearAiViolations: fn(), lastRegenerationDelta: null, clearLastRegenerationDelta: fn(), showNarrative: false, setShowNarrative: fn(), savedSettlements: [{ id: 'save-1', settlement: town }], campaigns: [], eventLog: [], systemState: null, pinNpc: fn(), unpinNpc: fn(), queueEdit: fn(), applyUserEditAction: fn(), revertUserEditAction: fn(), focusEntity: fn(), editMode: false, phase: 'draft', auth: { tier: 'premium' }, isElevated: () => false, isSettlementClockBound: () => false, userPrefs: { tableViewOpen: false }, setUserPref: fn() };
}

const OUT = String(process.env.CRP_OUT);
const PLAN = JSON.parse(readFileSync(String(process.env.CRP_PLAN), 'utf8')).filter((r) => !process.env.CRP_ONLY || process.env.CRP_ONLY.split(',').includes(r.id));
const viewport = { matches: false, listeners: new Set() };
window.matchMedia = Object.assign(vi.fn((q) => ({ media: q, get matches() { return viewport.matches; }, addEventListener: (_t, f) => viewport.listeners.add(f), removeEventListener: (_t, f) => viewport.listeners.delete(f), addListener: (f) => viewport.listeners.add(f), removeListener: (f) => viewport.listeners.delete(f) })), { SF_CONTROLLED: true });

const ownerStore = (town, born, customContent) => ({
  ...storeFor(town, vi.fn),
  customContent,
  systemState: deriveSystemState(born),
});

afterEach(cleanup);
let warmed = false;
test('warm-up (discarded)', async () => {
  const { born, town, customContent } = await bornAndStamped(PLAN[0]);
  mocks.store = ownerStore(town, born, customContent);
  const { container } = render(<OutputContainer settlement={town} />);
  await walkDossierTaps(container);
  warmed = true;
}, 900000);

for (const row of PLAN) {
  test(row.id, async () => {
    if (!warmed) throw new Error('warm-up failed');
    const dir = `${OUT}/${row.id}`; mkdirSync(dir, { recursive: true });
    const { born, town, config, fingerprint, customContent } = await bornAndStamped(row);
    writeFileSync(`${dir}/record.json`, JSON.stringify({ id: row.id, seed: row.seed, size: row.size, fingerprint, config, town }, null, 1));
    mocks.store = ownerStore(town, born, customContent);
    {
      const { container } = render(<OutputContainer settlement={town} />);
      const walked = await walkDossierTaps(container);
      writeFileSync(`${dir}/owner.json`, JSON.stringify(walked));
      writeFileSync(`${dir}/owner.txt`, pageText(walked));
      cleanup();
    }
    {
      const { container } = render(<SessionMode settlement={town} onClose={vi.fn()} />);
      await new Promise((r) => setTimeout(r, 50));
      writeFileSync(`${dir}/session.txt`, plainText(container));
      cleanup();
    }
    writeFileSync(`${dir}/owner.fingerprint`, `${fingerprint}\n`);
  }, 900000);
}
