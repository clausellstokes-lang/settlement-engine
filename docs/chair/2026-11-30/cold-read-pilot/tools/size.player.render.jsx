/** @vitest-environment jsdom */
/**
 * COLD-READ PILOT, SIZING (2026-11-30, the chair's follow-up): for each C or V plan row (born as bornAsSameness births it),
 * the PLAYERS' printed page through the product's own party-link read (player.render.jsx's mocks and linked()), walked by
 * the census walk, and THE GRADES: deriveCausalState over the owner's record and over the players' (sanitized, default-
 * veiled) record, each variable's score and contributor sources, so a divergence is explained by its inputs. One jsonl
 * line a town into <CRP_OUT>/player.<CRP_SHARD>.jsonl; resumable. Run by size-run.sh only.
 */
import { afterEach, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { storeFor } from '../../../../../tests/components/pageCensusWalk.shared.mjs';
import { walkCensus } from './walk.shared.mjs';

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
import { deriveCausalState } from '../../../../../src/domain/causalState.js';
import { bornAsSameness } from './birth.shared.mjs';

const OUT = String(process.env.CRP_OUT); const SHARD = String(process.env.CRP_SHARD);
const FILE = `${OUT}/player.${SHARD}.jsonl`;
const PLAN = JSON.parse(readFileSync(String(process.env.CRP_PLAN), 'utf8'));
const done = new Set(existsSync(FILE) ? readFileSync(FILE, 'utf8').split('\n').filter(Boolean).map((l) => { try { const j = JSON.parse(l); return `${j.corpus}:${j.seed}`; } catch { return ''; } }) : []);
const viewport = { matches: false, listeners: new Set() };
window.matchMedia = Object.assign(vi.fn((q) => ({ media: q, get matches() { return viewport.matches; }, addEventListener: (_t, f) => viewport.listeners.add(f), removeEventListener: (_t, f) => viewport.listeners.delete(f), addListener: (f) => viewport.listeners.add(f), removeListener: (f) => viewport.listeners.delete(f) })), { SF_CONTROLLED: true });
const SLUG = 'u'.repeat(42);
const playerStore = (town) => ({ ...storeFor(town, vi.fn), settlement: null, savedSettlements: [], auth: { tier: 'anon' }, customContent: { traditions: [] }, systemState: null });
async function linked(town) {
  mocks.unlisted = { id: 'save-1', name: town.name, tier: town.tier, slug: SLUG, unlisted: true, author_name: '', dossier: town, gallery_share_dm: false, gallery_member_overrides: null, is_owner: false };
  const d = await fetchPublicDossier(SLUG);
  if (!d) throw new Error('fetchPublicDossier returned nothing');
  return d;
}
/** Each causal variable: score and the sources of its contributors. */
function grades(rec) {
  const m = deriveCausalState(rec); const vars = m?.variables || m || {};
  const out = {};
  for (const [k, v] of Object.entries(vars)) if (v && typeof v === 'object' && 'score' in v) out[k] = { s: v.score, c: (v.contributors || []).map((x) => `${x.source ?? x.id}:${x.delta ?? x.value}`) };
  return out;
}

afterEach(cleanup);
let warmed = false;
test('warm-up (discarded)', async () => {
  const { town } = await bornAsSameness(PLAN[0]);
  const d = await linked(town);
  mocks.store = playerStore(town);
  const { container } = render(<PartyLinkView dossier={d} auth={{ tier: 'anon' }} onReport={vi.fn()} reportBusy={false} />);
  await walkCensus(container);
  warmed = true;
}, 900000);

for (const row of PLAN) {
  test(`${row.corpus}:${row.seed}`, async () => {
    if (!warmed) throw new Error('warm-up failed');
    if (done.has(`${row.corpus}:${row.seed}`)) return;
    const t0 = Date.now();
    const { town } = await bornAsSameness(row);
    const d = await linked(town);
    mocks.store = playerStore(town);
    const { container } = render(<PartyLinkView dossier={d} auth={{ tier: 'anon' }} onReport={vi.fn()} reportBusy={false} />);
    const player = await walkCensus(container);
    cleanup();
    const line = { corpus: row.corpus, seed: row.seed, size: row.size, player, grades: { owner: grades(town), players: grades(d.settlement) }, ms: Date.now() - t0 };
    appendFileSync(FILE, `${JSON.stringify(line)}\n`);
  }, 900000);
}
