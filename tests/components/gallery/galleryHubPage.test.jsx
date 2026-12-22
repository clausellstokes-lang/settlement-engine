/** @vitest-environment jsdom */
/**
 * galleryHubPage.test.jsx — the facet-hub landing page (GALLERY-2 phase 2).
 *
 * The load-bearing assertion (the phase-1 finding carried into this wave):
 * HUBS RENDER FOR ANON. A signed-out crawler/visitor gets the full landing —
 * heading, blurb, the matching dossier cards, and the sibling-hub crawl mesh;
 * only the ACTIONS are capped (a vote press yields the sign-in notice).
 *
 * Also pinned: the locked query per hub kind (terrain filter / most_alive
 * sort with curated INCLUDED), and the in-page not-found for an unknown hub.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import GalleryHubPage from '../../../src/components/gallery/GalleryHubPage.jsx';

const mocks = vi.hoisted(() => ({
  galleryApi: {
    fetchPublicGallery: vi.fn(),
    toggleGalleryVote: vi.fn(),
  },
  seo: { setGalleryHubMeta: vi.fn() },
  nav: { navigate: vi.fn(), navigatePath: vi.fn() },
  storeState: { auth: null }, // ANON by default.
}));

vi.mock('../../../src/lib/gallery.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, ...mocks.galleryApi };
});
vi.mock('../../../src/lib/seoDossier.js', () => mocks.seo);
vi.mock('../../../src/hooks/useRoute.js', () => mocks.nav);
vi.mock('../../../src/store/index.js', () => ({ useStore: selector => selector(mocks.storeState) }));

const TILE = {
  id: 'settlement-1',
  slug: 'thornwick',
  name: 'Thornwick',
  tier: 'town',
  publishedAt: '2026-07-01',
  updatedAt: '2026-07-02',
  viewCount: 3,
  curated: false,
  description: '',
  imageUrl: '',
  tags: [],
  population: 900,
  terrain: 'forest',
  netVotes: 2,
  commentCount: 0,
  reactions: {},
  aliveness: 87,
};

describe('GalleryHubPage', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    mocks.storeState.auth = null;
  });

  test('ANON gets the full landing: heading, blurb, matching cards, crawl mesh — and the locked terrain filter', async () => {
    mocks.galleryApi.fetchPublicGallery.mockResolvedValue({ items: [TILE], total: 1, hasMore: false });
    render(<GalleryHubPage routeHub={{ facet: 'terrain', value: 'forest' }} />);

    expect(await screen.findByText('Thornwick')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Forest settlements' })).toBeTruthy(); // RE-AIMED (STRICT D, D91): was 'Forest Settlements'
    expect(screen.getByText(/forest terrain/i)).toBeTruthy();
    // The locked query: terrain filter, curated INCLUDED.
    expect(mocks.galleryApi.fetchPublicGallery).toHaveBeenCalledWith(
      expect.objectContaining({
        filters: { terrain: ['forest'] },
        sort: 'relevant',
        excludeCurated: false,
      }),
    );
    // The crawl mesh: sibling hubs as REAL anchors (crawlable hrefs).
    const mesh = screen.getByRole('navigation', { name: /^more collections$/i });
    expect(mesh.querySelectorAll('a[href^="/gallery/"]').length).toBe(12); // 13 − self (RE-AIMED: the second pass, row 1045, was 13; (51), the owner's word of 2026-12-16: was 14, 15 − self)
    // The mesh's links print the value alone (the chair's ruling of P2, SITE-PAGE GALLERY 9): "Town", not
    // "Town Settlements"; the two named collections keep their names; the hub's own title is not changed (above).
    const words = [...mesh.querySelectorAll('a')].map(a => a.textContent.trim());
    expect(words).toContain('Town');
    expect(words).toContain('Settlements at war'); // RE-AIMED (STRICT D, D105): was 'Settlements at War'
    // anchored: the same words are asserted above to hold 'Town' and 'Settlements at war'
    expect(words).not.toContain('The Most Alive Worlds'); // RE-AIMED (51), the owner's word of 2026-12-16: the collection is gone
    expect(words.filter(w => / [Ss]ettlements$/.test(w) && w !== 'Settlements at war')).toEqual([]); // RE-AIMED (STRICT D, D105)
    // The head upgrade fired with this hub.
    expect(mocks.seo.setGalleryHubMeta).toHaveBeenCalledWith(
      expect.objectContaining({ path: '/gallery/terrain/forest' }),
    );
  });

  // RE-AIMED (51), the owner's word of 2026-12-16: was "the most-alive hub locks the most_alive sort". The collection ranked by the living world's
  // figure, which no Gallery view prints; its address reaches the Gallery's own handling of an unknown collection.
  test('the old most-alive address reaches the unknown collection\'s notice and asks for no listing', async () => {
    mocks.galleryApi.fetchPublicGallery.mockResolvedValue({ items: [], total: 0, hasMore: false });
    render(<GalleryHubPage routeHub={{ facet: 'most-alive' }} />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Page not found' })).toBeTruthy(); // RE-AIMED (NOT FOUND 1, n2): was 'This collection does not exist.'
    expect(screen.queryByRole('heading', { name: 'The Most Alive Worlds' })).toBeNull();
    expect(mocks.galleryApi.fetchPublicGallery).not.toHaveBeenCalledWith(expect.objectContaining({ sort: 'most_alive' }));
  });

  test('anon caps bind ACTIONS: a vote press opens the sign-in, never a hidden page', async () => {
    mocks.storeState.setAuthModalOpen = vi.fn();
    mocks.galleryApi.fetchPublicGallery.mockResolvedValue({ items: [TILE], total: 1, hasMore: false });
    render(<GalleryHubPage routeHub={{ facet: 'tier', value: 'town' }} />);
    await screen.findByText('Thornwick');
    fireEvent.click(screen.getByRole('button', { name: /^like/i }));
    expect(mocks.storeState.setAuthModalOpen).toHaveBeenCalledWith(true); // RE-AIMED (the second pass, row 1047): was the sentence 'Sign in to like.'
    expect(screen.queryByText('Sign in to like.')).toBeNull(); // anchored: the sign-in above, over the tile pressed
    expect(mocks.galleryApi.toggleGalleryVote).not.toHaveBeenCalled();
  });

  test('an unknown hub renders the in-page not-found with a way back', () => {
    render(<GalleryHubPage routeHub={{ facet: 'terrain', value: 'lava_fields' }} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeTruthy(); // RE-AIMED (NOT FOUND 1, n2): the site's page not found
    fireEvent.click(screen.getByRole('button', { name: 'Go to the Gallery' }));
    expect(mocks.nav.navigatePath).toHaveBeenCalledWith('/gallery'); // RE-AIMED (NOT FOUND 1, n2): the page takes an address
    expect(mocks.galleryApi.fetchPublicGallery).not.toHaveBeenCalled();
  });

  // NOT FOUND 1, unit (n2), the chair's X-18 point 1 (g): the unknown collection's head says what the page not found's
  // says while it shows (lib/seo.js, the head's one writer): noindex and no canonical; a known collection's is its own.
  test('an unknown hub\'s head: noindex and no canonical while it shows, its own head back when it goes', async () => {
    const { applyDocumentHead } = await import('../../../src/lib/seo.js');
    const routeHub = { facet: 'terrain', value: 'lava_fields' };
    applyDocumentHead('gallery', { hub: routeHub }); // App's head for the route, as the shell applies it
    const canonical = () => document.head.querySelector('link[rel="canonical"]');
    const robots = () => document.head.querySelector('meta[name="robots"]').getAttribute('content');
    expect(canonical()).not.toBeNull();
    const { unmount } = render(<GalleryHubPage routeHub={routeHub} />);
    expect(canonical()).toBeNull();
    expect(robots()).toBe('noindex, nofollow');
    expect(document.head.querySelector('meta[property="og:url"]')).toBeNull();
    unmount();
    expect(canonical().getAttribute('href')).toBe('https://settlementforge.com/gallery/terrain/lava_fields');
    expect(robots()).toBe('noai, noimageai');
  });

  test('CONTROL: a known hub keeps its own head, indexable with its canonical', async () => {
    mocks.galleryApi.fetchPublicGallery.mockResolvedValue({ items: [], total: 0, hasMore: false });
    const { applyDocumentHead } = await import('../../../src/lib/seo.js');
    const routeHub = { facet: 'tier', value: 'town' };
    applyDocumentHead('gallery', { hub: routeHub });
    render(<GalleryHubPage routeHub={routeHub} />);
    await screen.findByText('No settlements here yet.');
    expect(document.head.querySelector('link[rel="canonical"]').getAttribute('href')).toBe('https://settlementforge.com/gallery/tier/town');
    expect(document.head.querySelector('meta[name="robots"]').getAttribute('content')).toBe('noai, noimageai');
  });

  test('pagination state is isolated when client navigation switches to a sibling hub', async () => {
    const forestPageTwo = { ...TILE, id: 'settlement-2', slug: 'pinewatch', name: 'Pinewatch' };
    const coastalTile = {
      ...TILE,
      id: 'settlement-3',
      slug: 'salt-harbor',
      name: 'Salt Harbor',
      terrain: 'coastal',
    };
    mocks.galleryApi.fetchPublicGallery.mockImplementation(({ page, filters }) => {
      const terrain = filters?.terrain?.[0];
      if (terrain === 'forest' && page === 0) {
        return Promise.resolve({ items: [TILE], total: 2, hasMore: true });
      }
      if (terrain === 'forest' && page === 1) {
        return Promise.resolve({ items: [forestPageTwo], total: 2, hasMore: false });
      }
      return Promise.resolve({ items: [coastalTile], total: 1, hasMore: false });
    });

    const { rerender } = render(<GalleryHubPage routeHub={{ facet: 'terrain', value: 'forest' }} />);
    await screen.findByText('Thornwick');
    fireEvent.click(screen.getByRole('button', { name: /load more/i }));
    await screen.findByText('Pinewatch');

    rerender(<GalleryHubPage routeHub={{ facet: 'terrain', value: 'coastal' }} />);
    expect(await screen.findByText('Salt Harbor')).toBeTruthy();
    expect(screen.queryByText('Thornwick')).toBeNull();
    expect(screen.queryByText('Pinewatch')).toBeNull();
    expect(mocks.galleryApi.fetchPublicGallery).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 0, filters: { terrain: ['coastal'] } }),
    );
  });
});
