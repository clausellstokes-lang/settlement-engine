/** @vitest-environment jsdom */
/**
 * galleryTabsSwitch.test.jsx: THE OWNER (2026-12-19): "Oh in the gallery hide the maps and campaigns tab for the time
 * being". Hidden, not removed: one switch of the launch family (src/lib/launchGate.js galleryMapsCampaignsShown), the
 * build flag VITE_GALLERY_MAPS_CAMPAIGNS_SHOWN set to exactly "true" shows the two tabs; a missing, empty or misspelled
 * value hides them. With the switch off "Settlements" stands alone in the Gallery's view switch, and every way into the
 * Gallery opens Settlements: the page's first paint (the tab is a local state that starts on Settlements and is not in
 * the address, in storage or in any link), an address under /gallery that names a tab (it is read as a settlement's
 * slug, never as a tab), and the way back from a settlement's page. With the switch on the three tabs stand as today.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

import GalleryPage from '../../src/components/GalleryPage.jsx';
import { galleryMapsCampaignsShown } from '../../src/lib/launchGate.js';
import { everyRow } from '../helpers/everyRow.js';

const mocks = vi.hoisted(() => ({
  galleryApi: {
    fetchPublicGallery: vi.fn(),
    fetchPublicDossier: vi.fn(),
    fetchGalleryComments: vi.fn(),
    fetchGalleryMaps: vi.fn(),
    fetchUnlistedCampaign: vi.fn(),
    addGalleryComment: vi.fn(),
    deleteGalleryComment: vi.fn(),
    toggleGalleryVote: vi.fn(),
    reportGalleryDossier: vi.fn(),
    GALLERY_SORT_OPTIONS: [
      ['relevant', 'Most relevant'],
      ['top_voted', 'Most liked'],
    ],
  },
  storeState: {
    auth: { user: { id: 'user-1' } },
    savedSettlementsLoaded: true,
    savedSettlementsOwnerId: 'user-1',
    savedSettlementsHydrationGeneration: 0,
    setSavedSettlements: vi.fn(),
  },
  nav: { navigate: vi.fn() },
}));

vi.mock('../../src/lib/gallery.js', () => mocks.galleryApi);
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) {
    return selector(mocks.storeState);
  }
  useStore.getState = () => mocks.storeState;
  return { useStore };
});
vi.mock('../../src/hooks/useRoute.js', () => mocks.nav);
vi.mock('../../src/components/PublicDossierView.jsx', () => ({
  default: ({ dossier }) => <div data-testid="public-dossier">{dossier?.settlement?.name}</div>,
}));
vi.mock('../../src/components/gallery/GalleryMaps.jsx', () => ({
  default: () => <div data-testid="maps-body">maps body</div>,
}));
vi.mock('../../src/components/gallery/GalleryCampaigns.jsx', () => ({
  default: () => <div data-testid="campaigns-body">campaigns body</div>,
}));
// The doors in front of the two tabs are opened here, so a hidden tab could not hide behind its door's words.
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) =>
  (await import('../helpers/openDoors.js')).openDoors(await importOriginal()));

function listOf(items) {
  mocks.galleryApi.fetchPublicGallery.mockResolvedValue({ items, total: items.length, hasMore: false });
}
const XTOWN = { id: 's1', slug: 'xtown', name: 'Xtown', tier: 'town', netVotes: 0, viewCount: 0, commentCount: 0 };

// RE-AIMED (CURES AFTER 18, unit (GT); the owner's word of about 17:17 UTC on 2026-12-19, verbatim: "And in the gallery you
// can hide the settlements label at the top as it is redundant with the rest of the page"; the chair's ruling of 18:06
// UTC): while the switch hides Maps and Campaigns the Gallery draws no tab row; the lone "Settlements" is not drawn.
function noTabRow() {
  expect(screen.queryByRole('group', { name: 'Gallery view' }), 'the tab row is drawn').toBeNull();
  expect(screen.queryByRole('button', { name: 'Settlements' }), 'the lone "Settlements" is drawn').toBeNull();
  expect(document.querySelector('.gx-tabs'), 'the row\'s box is drawn').toBeNull();
}
function tabNames() {
  const group = screen.getByRole('group', { name: 'Gallery view' });
  return within(group).getAllByRole('button').map(b => b.textContent);
}

const afterRow = () => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllEnvs();
};
afterEach(afterRow);

describe('the switch itself', () => {
  test('only exactly "true" shows the two tabs', () => {
    expect(galleryMapsCampaignsShown({ VITE_GALLERY_MAPS_CAMPAIGNS_SHOWN: 'true' })).toBe(true);
    for (const v of [undefined, '', 'TRUE', 'True', '1', 'yes', true, ' true']) {
      expect(galleryMapsCampaignsShown({ VITE_GALLERY_MAPS_CAMPAIGNS_SHOWN: v })).toBe(false);
    }
    expect(galleryMapsCampaignsShown({})).toBe(false);
    expect(galleryMapsCampaignsShown(null)).toBe(false);
    // Purchases opening does not bring them back.
    expect(galleryMapsCampaignsShown({ VITE_PURCHASES_OPEN: 'true' })).toBe(false);
  });
});

describe('switch off (the build as it is)', () => {
  test('first paint: no tab row is drawn (the lone "Settlements" with it), and the list is drawn', async () => {
    listOf([XTOWN]);
    render(<GalleryPage onNavigate={vi.fn()} />);
    await screen.findByText('Xtown');
    noTabRow();
    expect(screen.queryByRole('button', { name: 'Maps' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Campaigns' })).toBeNull();
    expect(screen.queryByTestId('maps-body')).toBeNull();
    expect(screen.queryByTestId('campaigns-body')).toBeNull();
  });

  test('an address /gallery/%s is a settlement\'s slug, never a tab; back from it opens Settlements', () => everyRow(['maps', 'campaigns'], async (word) => {
    listOf([XTOWN]);
    mocks.galleryApi.fetchPublicDossier.mockResolvedValue(null);
    mocks.galleryApi.fetchGalleryComments.mockResolvedValue([]);
    mocks.galleryApi.fetchUnlistedCampaign.mockResolvedValue(null);
    const { rerender } = render(<GalleryPage onNavigate={vi.fn()} routeSlug={word} />);
    await waitFor(() => expect(mocks.galleryApi.fetchPublicDossier).toHaveBeenCalledWith(word));
    expect(screen.queryByTestId('maps-body')).toBeNull();
    expect(screen.queryByTestId('campaigns-body')).toBeNull();
    rerender(<GalleryPage onNavigate={vi.fn()} routeSlug={null} />);
    await screen.findByText('Xtown');
    noTabRow();
    expect(screen.queryByTestId('maps-body')).toBeNull();
    expect(screen.queryByTestId('campaigns-body')).toBeNull();
  }, afterRow));

  test('a misspelled value (%j) hides them too', () => everyRow(['', 'TRUE', '1'], async (v) => {
    vi.stubEnv('VITE_GALLERY_MAPS_CAMPAIGNS_SHOWN', v);
    listOf([XTOWN]);
    render(<GalleryPage onNavigate={vi.fn()} />);
    await screen.findByText('Xtown');
    noTabRow();
  }, afterRow));
});

describe('switch on (VITE_GALLERY_MAPS_CAMPAIGNS_SHOWN=true)', () => {
  test('the three tabs stand as today, and each opens its body', async () => {
    vi.stubEnv('VITE_GALLERY_MAPS_CAMPAIGNS_SHOWN', 'true');
    listOf([XTOWN]);
    render(<GalleryPage onNavigate={vi.fn()} />);
    await screen.findByText('Xtown');
    expect(tabNames()).toEqual(['Settlements', 'Campaigns', 'Maps']);
    fireEvent.click(screen.getByRole('button', { name: 'Maps' }));
    expect(screen.getByTestId('maps-body')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Maps' }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Campaigns' }));
    expect(screen.getByTestId('campaigns-body')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Settlements' }));
    expect(await screen.findByText('Xtown')).toBeTruthy();
  });
});
