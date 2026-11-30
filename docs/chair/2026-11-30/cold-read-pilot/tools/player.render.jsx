/** @vitest-environment jsdom */
/**
 * COLD-READ PILOT (2026-11-30) — the PLAYERS' page of each plan row, read the way a party link reads it: the product's
 * own client read (src/lib/gallery.js :: fetchPublicDossier, whose gallery miss falls to the unlisted read and runs
 * sanitizeDossier(row, { partyLink: true }) — the projection, then the DEFAULT veil, since a link-only share carries no
 * veil marker: VEIL-FIX R4), handed the row the server's get_unlisted_dossier returns (`dossier` is the saved row's
 * data: the born record with its public prose stamped, as src/lib/saves.js writes it), then PartyLinkView, walked like
 * the owner's page. supabase is mocked as configured, with its two reads answered; the viewer is signed out.
 */
import { afterEach, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { storeFor } from '../../../../../tests/components/pageCensusWalk.shared.mjs';
import { walkDossierTaps, pageText } from './walk.shared.mjs';

const mocks = vi.hoisted(() => ({ store: {}, unlisted: null }));
vi.mock('../../../../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store;
  return { useStore };
});
vi.mock('../../../../../src/lib/supabase.js', () => {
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
vi.mock('../../../../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../../../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import PartyLinkView from '../../../../../src/components/PartyLinkView.jsx';
import { fetchPublicDossier } from '../../../../../src/lib/gallery.js';
import { bornAndStamped } from './birth.shared.mjs';

const OUT = String(process.env.CRP_OUT);
const PLAN = JSON.parse(readFileSync(String(process.env.CRP_PLAN), 'utf8'));
const viewport = { matches: false, listeners: new Set() };
window.matchMedia = Object.assign(vi.fn((q) => ({ media: q, get matches() { return viewport.matches; }, addEventListener: (_t, f) => viewport.listeners.add(f), removeEventListener: (_t, f) => viewport.listeners.delete(f), addListener: (f) => viewport.listeners.add(f), removeListener: (f) => viewport.listeners.delete(f) })), { SF_CONTROLLED: true });
const SLUG = 'u'.repeat(42);

/** The players' store: a signed-out reader with no settlement of their own and no custom library. */
const playerStore = (town) => ({ ...storeFor(town, vi.fn), settlement: null, savedSettlements: [], auth: { tier: 'anon' }, customContent: { traditions: [] }, systemState: null });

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
  const { container } = render(<PartyLinkView dossier={d} auth={{ tier: 'anon' }} onReport={vi.fn()} reportBusy={false} />);
  await walkDossierTaps(container);
  warmed = true;
}, 600000);

for (const row of PLAN) {
  test(row.seed, async () => {
    if (!warmed) throw new Error('warm-up failed');
    const dir = `${OUT}/${row.seed}`; mkdirSync(dir, { recursive: true });
    const { town, fingerprint } = await bornAndStamped(row);
    const d = await linked(town);
    writeFileSync(`${dir}/player.payload.json`, JSON.stringify(d, null, 1));
    mocks.store = playerStore(town);
    const { container } = render(<PartyLinkView dossier={d} auth={{ tier: 'anon' }} onReport={vi.fn()} reportBusy={false} />);
    const walked = await walkDossierTaps(container);
    writeFileSync(`${dir}/player.json`, JSON.stringify(walked));
    writeFileSync(`${dir}/player.txt`, pageText(walked));
    writeFileSync(`${dir}/player.fingerprint`, `${fingerprint}\n`);
  }, 600000);
}
