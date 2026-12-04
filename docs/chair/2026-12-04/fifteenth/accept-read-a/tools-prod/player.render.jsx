/** @vitest-environment jsdom */
/**
 * ACCEPT READ A (2026-12-04) — the PLAYERS' page on PRODUCTION's tree (master @ 813e14228), read as production reads a
 * party link: src/lib/gallery.js :: fetchPublicDossier (the gallery miss falls to fetchUnlistedDossier and returns
 * atRestDossier({ ..., data: unlisted.dossier }) — the projection under an empty, marked veil, i.e. the default veil —
 * plus `unlisted: true`), then src/components/gallery/GalleryDetail.jsx's dossier body:
 * <PublicDossierView dossier={dossier} showHeader={false} /> (production has no PartyLinkView).
 */
import { afterEach, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { walkDossierTaps, pageText } from './walk.shared.mjs';

const mocks = vi.hoisted(() => ({ store: {}, unlisted: null }));
vi.mock('/home/user/prod/src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store;
  return { useStore };
});
vi.mock('/home/user/prod/src/lib/supabase.js', () => {
  const builder = () => {
    const b = {};
    for (const m of ['select', 'eq', 'in', 'order', 'range', 'limit', 'maybeSingle', 'single', 'update']) b[m] = () => b;
    b.then = (resolve) => resolve({ data: [], error: null, count: 0 });
    return b;
  };
  return {
    supabase: {
      from: () => builder(),
      rpc: (name) => Promise.resolve(
        name === 'get_gallery_dossier' ? { data: [], error: null }
          : name === 'get_unlisted_dossier' ? { data: mocks.unlisted, error: null }
            : { data: null, error: null }),
      auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    },
    isConfigured: true,
  };
});
vi.mock('/home/user/prod/src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('/home/user/prod/src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import PublicDossierView from '/home/user/prod/src/components/PublicDossierView.jsx';
import { fetchPublicDossier } from '/home/user/prod/src/lib/gallery.js';
import { bornAndStamped } from './birth.shared.mjs';

function storeFor(town, fn) {
  return { settlement: town, aiSettlement: null, setAiSettlement: fn(), clearAiSettlement: fn(), regenSection: fn(), requestNarrative: fn(), getCost: () => 0, creditBalance: 0, aiLoading: false, aiRegenerating: false, aiError: null, aiProgress: '', aiPartialFailure: null, aiViolations: null, clearAiViolations: fn(), lastRegenerationDelta: null, clearLastRegenerationDelta: fn(), showNarrative: false, setShowNarrative: fn(), savedSettlements: [{ id: 'save-1', settlement: town }], campaigns: [], eventLog: [], systemState: null, pinNpc: fn(), unpinNpc: fn(), queueEdit: fn(), applyUserEditAction: fn(), revertUserEditAction: fn(), focusEntity: fn(), editMode: false, phase: 'draft', auth: { tier: 'premium' }, isElevated: () => false, isSettlementClockBound: () => false, userPrefs: { tableViewOpen: false }, setUserPref: fn() };
}

const OUT = String(process.env.CRP_OUT);
const PLAN = JSON.parse(readFileSync(String(process.env.CRP_PLAN), 'utf8')).filter((r) => !process.env.CRP_ONLY || process.env.CRP_ONLY.split(',').includes(r.id));
const viewport = { matches: false, listeners: new Set() };
window.matchMedia = Object.assign(vi.fn((q) => ({ media: q, get matches() { return viewport.matches; }, addEventListener: (_t, f) => viewport.listeners.add(f), removeEventListener: (_t, f) => viewport.listeners.delete(f), addListener: (f) => viewport.listeners.add(f), removeListener: (f) => viewport.listeners.delete(f) })), { SF_CONTROLLED: true });
const SLUG = 'u'.repeat(42);

const playerStore = (town) => ({ ...storeFor(town, vi.fn), settlement: null, savedSettlements: [], auth: { tier: 'anon' }, customContent: { traditions: [] }, systemState: null });

async function linked(town) {
  mocks.unlisted = { id: 'save-1', name: town.name, tier: town.tier, slug: SLUG, unlisted: true, author_name: '', dossier: town };
  const d = await fetchPublicDossier(SLUG);
  if (!d) throw new Error('fetchPublicDossier returned nothing');
  return d;
}

afterEach(cleanup);
let warmed = false;
test('warm-up (discarded)', async () => {
  const { town } = await bornAndStamped(PLAN[0]);
  const d = await linked(town);
  mocks.store = playerStore(town);
  const { container } = render(<PublicDossierView dossier={d} showHeader={false} />);
  await walkDossierTaps(container);
  warmed = true;
}, 900000);

for (const row of PLAN) {
  test(row.id, async () => {
    if (!warmed) throw new Error('warm-up failed');
    const dir = `${OUT}/${row.id}`; mkdirSync(dir, { recursive: true });
    const { town, fingerprint } = await bornAndStamped(row);
    const d = await linked(town);
    writeFileSync(`${dir}/player.payload.json`, JSON.stringify(d, null, 1));
    mocks.store = playerStore(town);
    const { container } = render(<PublicDossierView dossier={d} showHeader={false} />);
    const walked = await walkDossierTaps(container);
    writeFileSync(`${dir}/player.json`, JSON.stringify(walked));
    writeFileSync(`${dir}/player.txt`, pageText(walked));
    writeFileSync(`${dir}/player.fingerprint`, `${fingerprint}\n`);
  }, 900000);
}
