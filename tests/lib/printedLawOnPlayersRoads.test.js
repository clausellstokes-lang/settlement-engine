/**
 * tests/lib/printedLawOnPlayersRoads.test.js — THE STAMP'S LAW TRAVELS EVERY PLAYERS' ROAD THE STAMP TRAVELS (FIGURES, the
 * fifteenth chair's ruling of 2026-12-05 on the reader's three conditions). A born, stamped town is read through the client's
 * own reads (`lib/gallery.js :: fetchPublicDossier`): the gallery read and the party link's unlisted read. On each the page
 * carries the stamp's law as saved, and its printed shares sum to 100. The hosted sanitizer's half is pinned by execution in
 * tests/security/traditionsPublicProse.pglite.test.js and tests/security/gallerySanitizer.pglite.test.js.
 */
import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest';

vi.mock('../../src/lib/supabase.js', () => {
  const builder = () => {
    const b = {};
    for (const m of ['select', 'eq', 'in', 'order', 'range', 'limit', 'maybeSingle', 'single', 'update']) b[m] = vi.fn(() => b);
    b.then = (resolve) => resolve({ data: [], error: null, count: 0 });
    return b;
  };
  return {
    supabase: { from: vi.fn(() => builder()), rpc: vi.fn(() => Promise.resolve({ data: [], error: null })) },
    isConfigured: true,
  };
});

import { supabase } from '../../src/lib/supabase.js';
import { fetchPublicDossier } from '../../src/lib/gallery.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { PUBLIC_PROSE_LAW, withPublicProse } from '../../src/domain/display/publicProse.js';

afterEach(() => vi.clearAllMocks());

/** @type {any} */ let STAMPED;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'city', priorityCriminal: 90 }), null, { seed: 'printed-law-roads', customContent: {} });
  STAMPED = withPublicProse(s, composePublicProse(s));
}, 600000);

/** Route rpc calls by name: the gallery read hits or misses, the unlisted read answers. */
function serve({ galleryRow, unlistedRow }) {
  supabase.rpc.mockImplementation((name) => {
    if (name === 'get_gallery_dossier') return Promise.resolve({ data: galleryRow ? [galleryRow] : [], error: null });
    if (name === 'get_unlisted_dossier') return Promise.resolve({ data: unlistedRow, error: null });
    return Promise.resolve({ data: null, error: null });
  });
}
const sum = (rows, key) => (rows || []).reduce((a, r) => a + r[key], 0);

describe('the stamp\'s law on every players\' road', () => {
  it('the gallery read and the party link carry the law as saved, and print shares summing to 100', async () => {
    expect(STAMPED.publicProse.law).toBe(PUBLIC_PROSE_LAW);
    serve({ galleryRow: { id: 'set-law', public_slug: 'lawroads01', name: STAMPED.name, tier: STAMPED.tier, data: STAMPED, gallery_share_dm: false, gallery_member_overrides: null } });
    const listed = await fetchPublicDossier('lawroads01');
    serve({ galleryRow: null, unlistedRow: { id: 'set-law', name: STAMPED.name, tier: STAMPED.tier, slug: 'u'.repeat(42), unlisted: true, author_name: 'The Owner', dossier: STAMPED, gallery_share_dm: false, gallery_member_overrides: null } });
    const linked = await fetchPublicDossier('u'.repeat(42));
    for (const [road, page] of [['gallery', listed], ['party link', linked]]) {
      expect(page.settlement.publicProse.law, road).toBe(PUBLIC_PROSE_LAW);
      expect(sum(page.settlement.economicState?.incomeSources, 'percentage'), road).toBe(100);
      expect(sum(page.settlement.powerStructure?.factions, 'power'), road).toBe(100);
    }
    expect(linked.unlisted).toBe(true);
  }, 600000);
});
