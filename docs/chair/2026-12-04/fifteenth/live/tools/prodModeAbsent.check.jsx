/** @vitest-environment jsdom */
// SCRATCH, not committed: production's client (813e14228) on the party link with `$veil.mode`/`$veil.at` present vs absent.
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
const answer = vi.hoisted(() => ({ row: null }));
vi.mock('../../src/lib/supabase.js', () => ({
  supabase: { from: vi.fn(), rpc: vi.fn((name) => Promise.resolve({ data: name === 'get_unlisted_dossier' ? answer.row : [], error: null })) },
  isConfigured: true,
}));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));
vi.mock('../../src/lib/seoDossier.js', () => ({ setSharedDossierMeta: vi.fn() }));
vi.mock('../../src/components/PublicDossierView.jsx', () => ({ default: ({ dossier }) => <pre data-testid="dossier-body">{JSON.stringify(dossier)}</pre> }));
vi.mock('../../src/components/gallery/GalleryComments.jsx', () => ({ default: () => <div /> }));
vi.mock('../../src/components/gallery/GalleryMoreByCreator.jsx', () => ({ default: () => <div /> }));
vi.mock('../../src/components/gallery/GalleryImage.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/gallery/GalleryReactionChips.jsx', () => ({ default: () => <div /> }));
vi.mock('../../src/components/gallery/GalleryReportDialog.jsx', () => ({ default: () => <button type="button">Report</button> }));
vi.mock('../../src/components/gallery/VoteButton.jsx', () => ({ default: () => <div /> }));
vi.mock('../../src/components/gallery/AlivenessBadge.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/ShareToGallery.jsx', () => ({ default: () => <div /> }));
const state = { savedSettlements: [] };
vi.mock('../../src/store/index.js', () => { function useStore(sel) { return sel(state); } useStore.subscribe = () => () => {}; useStore.getState = () => state; return { useStore }; });
import { fetchPublicDossier } from '../../src/lib/gallery.js';
import { writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import GalleryDetail from '../../src/components/gallery/GalleryDetail.jsx';
afterEach(() => cleanup());
const SLUG = 'u'.repeat(42);
const TOWNS = ['village', 'town', 'city'].map((settType, i) => JSON.parse(JSON.stringify(generateSettlementPipeline({ settType }, null, { seed: `mode-absent-${i}`, customContent: {} }))));
const firstNpc = (t) => (t.npcs || [])[0]?.id || 'none';
function shapes(mode, deltas) {
  const a = writeShareVeil({}, deltas, { mode, at: '2026-12-01T10:00:00.000Z', snapshot: { name: 'FROZEN' } });
  delete a.$veil.snapshot;
  const b = JSON.parse(JSON.stringify(a)); delete b.$veil.at; delete b.$veil.mode;
  return [a, b];
}
const row = (town, overrides) => ({ id: 'set-1', name: town.name, tier: town.tier, slug: SLUG, unlisted: true, author_name: 'The Owner', is_owner: false, gallery_share_dm: false, live: true, gallery_member_overrides: overrides, dossier: town });
async function read(r) { answer.row = r; return fetchPublicDossier(SLUG); }
async function html(d) { const v = render(<GalleryDetail dossier={d} auth={{ user: null }} onNavigate={vi.fn()} onVote={vi.fn()} onOpen={vi.fn()} onReport={vi.fn()} />); await v.findByTestId('dossier-body'); const h = v.container.innerHTML; cleanup(); return h; }
describe('production 813e14228: the link with mode/at absent', () => {
  for (const [i, town] of TOWNS.entries()) for (const mode of ['snapshot', 'live']) for (const veiled of [false, true]) {
    it(`town ${i} ${mode}${veiled ? ' veiled' : ''}`, async () => {
      const [a, b] = shapes(mode, veiled ? [{ address: `card:npc:${firstNpc(town)}`, hidden: true }] : []);
      expect(a.$veil.mode).toBe(mode);
      const before = await read(row(town, a));
      const after = await read(row(town, b));
      expect(after).toEqual(before);
      expect(await html(after)).toBe(await html(before));
    });
  }
});
