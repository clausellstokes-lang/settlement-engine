/** @vitest-environment jsdom */
/**
 * ACCEPT READ B (2026-12-04) — the PLAYERS' page ON PRODUCTION'S TREE (master 813e14228), for the (S2) comparison. The
 * same client read as ../player.render.jsx (master's fetchPublicDossier: the unlisted fallback, atRestDossier =
 * sanitizeDossier with the default veil), then what master's party link renders for the dossier: master has no
 * PartyLinkView; GalleryPage routes a slug to GalleryDetail, whose dossier body is
 * `<PublicDossierView dossier={dossier} showHeader={false} />` (GalleryDetail.jsx). That body is rendered here, without
 * GalleryDetail's vote, comment and report chrome. run.sh copies this file over player.render.jsx in production's copy.
 */
import { afterEach, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { storeFor } from './store.shared.mjs';
import { walkDossierTaps, pageText } from './walk.shared.mjs';

const mocks = vi.hoisted(() => ({ store: {}, unlisted: null }));
vi.mock('../../../../../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store;
  return { useStore };
});
vi.mock('../../../../../../src/lib/supabase.js', () => {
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
vi.mock('../../../../../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../../../../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import PublicDossierView from '../../../../../../src/components/PublicDossierView.jsx';
import { fetchPublicDossier } from '../../../../../../src/lib/gallery.js';
import { bornAndStamped } from './birth.shared.mjs';

const OUT = String(process.env.CRP_OUT);
const PLAN_RAW = JSON.parse(readFileSync(String(process.env.CRP_PLAN), 'utf8'));
const PLAN = (Array.isArray(PLAN_RAW) ? PLAN_RAW : PLAN_RAW.towns).filter((r) => !process.env.CRP_ONLY || process.env.CRP_ONLY.split(',').includes(r.id));
const viewport = { matches: false, listeners: new Set() };
window.matchMedia = Object.assign(vi.fn((q) => ({ media: q, get matches() { return viewport.matches; }, addEventListener: (_t, f) => viewport.listeners.add(f), removeEventListener: (_t, f) => viewport.listeners.delete(f), addListener: (f) => viewport.listeners.add(f), removeListener: (f) => viewport.listeners.delete(f) })), { SF_CONTROLLED: true });
const SLUG = 'u'.repeat(42);

const playerStore = (town) => ({ ...storeFor(town, vi.fn), settlement: null, savedSettlements: [], auth: { tier: 'anon' }, customContent: { traditions: [] }, systemState: null });
const errors = [];
const origError = console.error;
console.error = (...a) => { errors.push(a.map((x) => (x instanceof Error ? x.stack : String(x))).join(' ').slice(0, 600)); origError(...a); };

async function linked(town) {
  mocks.unlisted = {
    id: 'save-1', name: town.name, tier: town.tier, slug: SLUG, unlisted: true, author_name: '',
    dossier: town, gallery_share_dm: false, gallery_member_overrides: null, is_owner: false,
  };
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
    errors.length = 0;
    const { town, fingerprint } = await bornAndStamped(row);
    const d = await linked(town);
    writeFileSync(`${dir}/player.payload.json`, JSON.stringify(d, null, 1));
    mocks.store = playerStore(town);
    const { container } = render(<PublicDossierView dossier={d} showHeader={false} />);
    const walked = await walkDossierTaps(container);
    writeFileSync(`${dir}/player.json`, JSON.stringify(walked));
    writeFileSync(`${dir}/player.txt`, pageText(walked));
    writeFileSync(`${dir}/player.errors.txt`, errors.join('\n----\n'));
    writeFileSync(`${dir}/player.fingerprint`, `${fingerprint}\n`);
  }, 1800000);
}
