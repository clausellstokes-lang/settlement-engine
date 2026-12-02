/** @vitest-environment jsdom */
/**
 * galleryMapImportOffer.test.jsx — the map gallery offers Import exactly where the town
 * gallery does (point 129, ruling 129-S6 (1)).
 *
 * Since U6 a map the owner left closed ("Allow import" off) imports for no one through the
 * gallery, its owner included, as a town does. The TOWN's page, for the owner's own closed
 * town, offers no Import: it offers the forge next-step ("Forge your own"). The map page
 * now does the same for a closed map, on its tile and on its preview, rather than offering
 * an Import that can only refuse. An open map is offered Import as before.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  galleryApi: {
    fetchGalleryMaps: vi.fn().mockResolvedValue({ items: [] }),
    fetchGalleryMap: vi.fn(),
  },
  storeState: {
    auth: { user: { id: 'owner-1' }, tier: 'premium' },
    savedSettlements: [],
    importGalleryMap: vi.fn(),
    importGalleryMapWithCampaign: vi.fn(),
    setActiveCampaign: vi.fn(),
  },
}));

vi.mock('../../../src/lib/gallery.js', () => mocks.galleryApi);
vi.mock('../../../src/store/index.js', () => {
  function useStore(sel) { return sel(mocks.storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => mocks.storeState;
  return { useStore };
});
vi.mock('../../../src/store', () => ({ useStore: selector => selector(mocks.storeState) }));
// GalleryDetail's heavy children, stubbed as tests/ui/galleryDetailRestore.test.jsx does.
vi.mock('../../../src/lib/seoDossier.js', () => ({ setSharedDossierMeta: vi.fn() }));
vi.mock('../../../src/components/PublicDossierView.jsx', () => ({ default: () => null }));
vi.mock('../../../src/components/gallery/GalleryComments.jsx', () => ({ default: () => null }));
vi.mock('../../../src/components/gallery/GalleryMoreByCreator.jsx', () => ({ default: () => null }));
vi.mock('../../../src/components/gallery/GalleryImage.jsx', () => ({ default: () => null }));
vi.mock('../../../src/components/gallery/GalleryReactionChips.jsx', () => ({ default: () => null }));
vi.mock('../../../src/components/gallery/GalleryReportDialog.jsx', () => ({ default: () => null }));
vi.mock('../../../src/components/gallery/VoteButton.jsx', () => ({ default: () => null }));
vi.mock('../../../src/components/gallery/AlivenessBadge.jsx', () => ({ default: () => null }));
vi.mock('../../../src/components/ShareToGallery.jsx', () => ({ default: () => null }));

import GalleryMaps from '../../../src/components/gallery/GalleryMaps.jsx';
import GalleryDetail from '../../../src/components/gallery/GalleryDetail.jsx';

const tile = (slug, name, importable) => ({
  slug, name, kind: 'map', description: '', tags: [], backdrop_kind: 'fmg',
  thumb_url: '', image_url: '', published_at: '2026-07-01',
  view_count: 0, import_count: 0, member_count: 0, importable,
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  mocks.galleryApi.fetchGalleryMaps.mockResolvedValue({ items: [] });
  mocks.storeState.savedSettlements = [];
});

describe('the town page, for the owner\'s own closed town (the shape the map page mirrors)', () => {
  test('offers no Import; offers the forge next-step', () => {
    mocks.storeState.savedSettlements = [{ id: 's1', public_slug: 'own-town', is_public: true, settlement: { name: 'Own Town' } }];
    const dossier = {
      id: 'd1', slug: 'own-town', name: 'Own Town', settlement: { name: 'Own Town' },
      tags: [], importable: false, netVotes: 0, viewCount: 0, commentCount: 0, voteState: {}, reactionState: {},
    };
    render(<GalleryDetail dossier={dossier} auth={mocks.storeState.auth} onNavigate={vi.fn()} onVote={vi.fn()} onOpen={vi.fn()} />);
    expect(screen.getByRole('button', { name: /forge your own/i })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^import/i })).toBeNull();
  });
});

describe('the map page mirrors it', () => {
  test('a closed map\'s tile offers the forge next-step, not Import; an open map\'s tile offers Import', async () => {
    mocks.galleryApi.fetchGalleryMaps.mockResolvedValue({ items: [tile('closed-map', 'Closed Map', false), tile('open-map', 'Open Map', true)] });
    const onNavigate = vi.fn();
    render(<GalleryMaps onNavigate={onNavigate} />);
    expect(await screen.findByText('Closed Map')).toBeTruthy();
    expect(screen.getByText('Open Map'), 'anchor: both tiles rendered').toBeTruthy();
    const imports = screen.getAllByRole('button', { name: /^import$/i });
    expect(imports).toHaveLength(1);
    const forge = screen.getAllByRole('button', { name: /forge your own/i });
    expect(forge).toHaveLength(1);
    fireEvent.click(forge[0]);
    expect(onNavigate).toHaveBeenCalledWith('generate');
    expect(mocks.storeState.importGalleryMap).not.toHaveBeenCalled();
  });

  test('a closed map\'s preview offers the forge next-step, not Import', async () => {
    mocks.galleryApi.fetchGalleryMaps.mockResolvedValue({ items: [tile('closed-map', 'Closed Map', false)] });
    mocks.galleryApi.fetchGalleryMap.mockResolvedValue({ slug: 'closed-map', name: 'Closed Map', kind: 'map', members: [] });
    render(<GalleryMaps onNavigate={vi.fn()} />);
    expect(await screen.findByText('Closed Map')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^view$/i }));
    expect(await screen.findByText('← Back to maps')).toBeTruthy();
    await screen.findAllByText('Closed Map');
    expect(screen.queryByRole('button', { name: /^import map/i })).toBeNull();
    expect(screen.getByRole('button', { name: /forge your own/i })).toBeTruthy();
  });
});
