/** @vitest-environment jsdom */
/**
 * cultureTrueGrid.players.test.jsx — POINT 127, ARM B (the players' page): the 24 towns of cultureTrueGrid.shared.mjs,
 * born as the census births them, stamped as the save stamps them, served through the product's own party-link read
 * (lib/gallery.js :: fetchPublicDossier over a mocked unlisted row) into PartyLinkView, walked and judged exactly as the
 * owner's twin (cultureTrueGrid.owner.test.jsx). The ruling: the thirteenth chair's 127-2 (2026-11-30).
 * SHRINK-ONLY: every allowance naming the players' page must be read by a line of the grid here.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { storeFor, walkDossier } from './pageCensusWalk.shared.mjs';
import { ALLOWANCES, ALLOWANCE_CEILING, ARM_B_ROWS as ROWS, ARM_B_WORD_RE, GRID, judgePage, rowConfig, splitFaithViews } from './cultureTrueGrid.shared.mjs';
import { FROZEN_WORD_RE } from '../helpers/cultureTrueWords.js';

const mocks = vi.hoisted(() => ({ store: {}, unlisted: null }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => {
  const builder = () => {
    const b = {};
    for (const m of ['select', 'eq', 'in', 'order', 'range', 'limit', 'maybeSingle', 'single', 'update']) b[m] = () => b;
    b.then = (resolve) => resolve({ data: [], error: null, count: 0 });
    return b;
  };
  return {
    supabase: {
      from: () => builder(),
      rpc: (name) => Promise.resolve(name === 'get_unlisted_dossier' ? { data: mocks.unlisted, error: null } : { data: name === 'get_gallery_dossier' ? [] : null, error: null }),
      auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    },
    isConfigured: true,
  };
});
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import PartyLinkView from '../../src/components/PartyLinkView.jsx';
import { fetchPublicDossier } from '../../src/lib/gallery.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { resolveSettlementCulture } from '../../src/domain/resolveCulture.js';

const viewport = { matches: false, listeners: new Set() };
window.matchMedia = Object.assign(vi.fn((q) => ({ media: q, get matches() { return viewport.matches; }, addEventListener: (_t, f) => viewport.listeners.add(f), removeEventListener: (_t, f) => viewport.listeners.delete(f), addListener: (f) => viewport.listeners.add(f), removeListener: (f) => viewport.listeners.delete(f) })), { SF_CONTROLLED: true });
afterEach(cleanup);
const SLUG = 'u'.repeat(42);

const used = new Set();
// THE WARM-UP (discarded; the pilot's tool's own): the file's first party-link render does not reach its tabs inside the walk's
// wait while the modules load, so one town is rendered first and thrown away. It judges nothing.
test('warm-up (discarded)', async () => {
  await loadGenerationLawPayloads();
  const born = generateSettlementPipeline(birthConfig({ settType: 'hamlet' }), null, { seed: GRID[11].seed, customContent: {} });
  const town = withPublicProse(born, composePublicProse(born));
  mocks.unlisted = { id: 'save-0', name: town.name, tier: town.tier, slug: SLUG, unlisted: true, author_name: '', dossier: town, gallery_share_dm: false, gallery_member_overrides: null, is_owner: false };
  const d = await fetchPublicDossier(SLUG);
  mocks.store = { ...storeFor(town, vi.fn), settlement: null, savedSettlements: [], auth: { tier: 'anon' }, customContent: { traditions: [] }, systemState: null };
  const { container } = render(<PartyLinkView dossier={d} auth={{ tier: 'anon' }} onReport={vi.fn()} reportBusy={false} />);
  await walkDossier(container, { fireEvent, waitFor, expect }).catch(() => null);
}, 300000);
describe('127 arm B, the players\' page: no frozen word prints in the grid (a culture\'s own word and the shrink-only allowances excepted)', () => {
  for (const row of ROWS) {
    test(`${row.seed} (${row.culture})`, async () => {
      await loadGenerationLawPayloads();
      const born = generateSettlementPipeline(birthConfig(rowConfig(row)), null, { seed: row.seed, customContent: {} });
      expect(resolveSettlementCulture(born), 'the grid row\'s culture is pinned').toBe(row.culture);
      const town = withPublicProse(born, composePublicProse(born));
      mocks.unlisted = { id: 'save-1', name: town.name, tier: town.tier, slug: SLUG, unlisted: true, author_name: '', dossier: town, gallery_share_dm: false, gallery_member_overrides: null, is_owner: false };
      const d = await fetchPublicDossier(SLUG);
      expect(d, 'the party link served the town').toBeTruthy();
      mocks.store = { ...storeFor(town, vi.fn), settlement: null, savedSettlements: [], auth: { tier: 'anon' }, customContent: { traditions: [] }, systemState: null };
      const { container } = render(<PartyLinkView dossier={d} auth={{ tier: 'anon' }} onReport={vi.fn()} reportBusy={false} />);
      const views = await walkDossier(container, { fireEvent, waitFor, expect });
      expect(Object.keys(views).length, 'anti-vacuity: the walk reached the tabs').toBeGreaterThanOrEqual(10);
      // FAITH-CURE AR-8: the faith views on every row with arm B's words; the rest of a census row's page as before
      // (cultureTrueGrid.shared.mjs :: isFaithView says why)
      const { faith, rest } = splitFaithViews(views);
      const judged = [judgePage(faith, row.culture, ARM_B_WORD_RE), ...(GRID.includes(row) ? [judgePage(rest, row.culture, FROZEN_WORD_RE)] : [])];
      const violations = judged.flatMap((j) => j.violations);
      for (const j of judged) for (const id of j.used) used.add(id);
      expect(violations.length, `the frozen words this page prints:\n${violations.join('\n')}`).toBe(0);
    }, 300000);
  }
  test('the allowances are shrink-only: never above the ceiling, and every one naming this page is read here', () => {
    expect(ALLOWANCES.length).toBeLessThanOrEqual(ALLOWANCE_CEILING);
    expect(ALLOWANCES.filter((a) => a.pages.includes('players') && !used.has(a.id)).map((a) => a.id)).toEqual([]);
  });
});
