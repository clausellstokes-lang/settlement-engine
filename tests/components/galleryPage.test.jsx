/** @vitest-environment jsdom */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

import GalleryPage from '../../src/components/GalleryPage.jsx';
import { en } from '../../src/copy/en.js';

const mocks = vi.hoisted(() => ({
  galleryApi: {
    fetchPublicGallery: vi.fn(),
    fetchPublicDossier: vi.fn(),
    fetchGalleryComments: vi.fn(),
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
    // GalleryPage's owner-card hydration reads the same owner-scoped cache
    // contract as the Library. These tests start from an already-hydrated cache
    // because they exercise gallery behavior, not the hydration seam itself.
    savedSettlementsLoaded: true,
    savedSettlementsOwnerId: 'user-1',
    savedSettlementsHydrationGeneration: 0,
    setSavedSettlements: vi.fn(),
  },
  nav: {
    navigate: vi.fn(),
  },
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
  // RE-AIMED (CURES AFTER 13, (8), the chair's ruling of 09:09 UTC on 2026-12-19): since 3d3b80d515 (GALLERY VISITOR 1 unit 1) the
  // visitor's actions stand in the dossier's box, reached through `rail`; this stub draws the box's Report line beside the name
  // (was: the name alone, the old card above the dossier carrying "Report settlement").
  default: ({ dossier, rail }) => (
    <div data-testid="public-dossier">
      {dossier?.settlement?.name}
      {rail?.visit?.acts?.find((a) => a.id === 'gv-report')?.node}
    </div>
  ),
}));

describe('GalleryPage', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    vi.unstubAllEnvs();
    mocks.storeState.auth = { user: { id: 'user-1' } };
  });

  // The second pass, row 1047: signed out, the like opens the sign-in itself, and nothing is asked of the server.
  test('a like pressed signed out in the Gallery opens the sign-in', async () => {
    mocks.storeState.auth = { user: null };
    mocks.storeState.setAuthModalOpen = vi.fn();
    mocks.galleryApi.fetchPublicGallery.mockResolvedValue({ items: [{ id: 's-1', slug: 'zq-ford', name: 'Zq Ford', tier: 'town', publishedAt: '2026-01-01', updatedAt: '2026-01-02', viewCount: 1, description: '', imageUrl: '', tags: [], population: 900, netVotes: 0, commentCount: 0 }], total: 1, hasMore: false });
    render(<GalleryPage onNavigate={vi.fn()} />);
    await screen.findByText('Zq Ford');
    fireEvent.click(screen.getByRole('button', { name: /sign in to like|^like/i }));
    expect(mocks.storeState.setAuthModalOpen).toHaveBeenCalledWith(true);
    expect(mocks.galleryApi.toggleGalleryVote).not.toHaveBeenCalled();
    expect(screen.queryByText('Sign in to like.')).toBeNull(); // anchored: the sign-in above
  });

  test('renders filterable cards and opens a gallery detail page', async () => {
    mocks.galleryApi.fetchPublicGallery.mockResolvedValue({
      items: [{
        id: 'settlement-1',
        slug: 'bramblefen',
        name: 'Bramblefen',
        tier: 'town',
        publishedAt: '2026-01-01',
        updatedAt: '2026-01-02',
        viewCount: 12,
        curated: true,
        description: 'A wetland market town.',
        imageUrl: '',
        tags: ['market'],
        population: 1200,
        terrain: 'forest',
        netVotes: 4,
        commentCount: 2,
      }],
      total: 1,
      hasMore: false,
    });
    mocks.galleryApi.fetchPublicDossier.mockResolvedValue({
      id: 'settlement-1',
      slug: 'bramblefen',
      name: 'Bramblefen',
      tier: 'town',
      settlement: { name: 'Bramblefen', population: 1200, config: { terrain: 'forest' } },
      description: 'A wetland market town.',
      tags: ['market'],
      netVotes: 4,
      viewCount: 12,
      commentCount: 2,
      moreByCreator: [],
      voteState: { voted: false },
    });
    mocks.galleryApi.fetchGalleryComments.mockResolvedValue([]);

    render(<GalleryPage onNavigate={vi.fn()} />);

    expect(await screen.findByText('Bramblefen')).toBeTruthy();
    // RE-KEYED (SITE-PAGE GALLERY 2): the desk's filters are a column named "Filters" (the sample's), where a
    // bordered box printed the heading "Filters".
    expect(screen.getByRole('complementary', { name: 'Filters' })).toBeTruthy();
    expect(screen.getByText('A wetland market town.')).toBeTruthy();
    // The vote box says what it counts (P24, 2026-12-06): this pinned its bare "4", then "4 votes". RE-AIMED
    // (SITE-PAGE GALLERY 11 unit (e), X-4 point 2 (j)): the card prints the up triangle and the figure; what it counts
    // is in its spoken name, unchanged.
    // the like's mark is the thumbs-up, drawn (CURES LOOK B 1, unit (32)): the figure alone is text
    expect(screen.getByRole('button', { name: /^Like .+ \(4 likes\)$/ }) /* RE-AIMED (STRICT D, D82): names its settlement */.textContent).toBe('4');

    fireEvent.click(screen.getByText('Bramblefen'));
    await waitFor(() => {
      expect(mocks.nav.navigate).toHaveBeenCalledWith('gallery', { params: { slug: 'bramblefen' } });
      expect(mocks.galleryApi.fetchPublicDossier).toHaveBeenCalledWith('bramblefen');
      // RE-AIMED (CURES AFTER 13, (8)): since 3d3b80d515 (GALLERY VISITOR 1 unit 1) the first card with its "Back to the Gallery"
      // is gone whole (X-4 point 2 (i) to (k)); the visitor's page stands; was: getByText('Back to the Gallery') (STRICT D's re-aim of
      // 'Back to gallery').
      expect(screen.getByTestId('public-dossier')).toBeTruthy();
    });
  });

  // RESTORATION #10 — the shared Page frame + PageHeader identity and the
  // Segmented view switch were dropped at the composite (the tabs went
  // identity-less). This pins that the index carries the page title, the
  // labelled 3-tab switch. RE-AIMED (GALLERY VISITOR 1, unit (45); the owner's word of 2026-12-16, "Also remove the forge
  // your own in the gallery page"): the head carries NO "Forge your own"; was: it carried one.
  test('carries the shared page identity: header, no forge CTA, and the tab switch', async () => {
    // THE GALLERY'S TABS SWITCH (src/lib/launchGate.js galleryMapsCampaignsShown; the owner, 2026-12-19: "Oh in the gallery hide
    // the maps and campaigns tab for the time being"): this case holds the tabs as drawn when the build shows them, its
    // assertions as they were; tests/components/galleryTabsSwitch.test.jsx holds the hidden branch (the build as it is).
    vi.stubEnv('VITE_GALLERY_MAPS_CAMPAIGNS_SHOWN', 'true');
    // A non-empty gallery so the empty-state's own forge invitation stays hidden
    // and the ONE forge CTA on screen is the shared page header's (the identity
    // under test). A duplicate here would mean GalleryList kept its old header.
    mocks.galleryApi.fetchPublicGallery.mockResolvedValue({
      items: [{ id: 's1', slug: 'x', name: 'Xtown', tier: 'town', netVotes: 0, viewCount: 0, commentCount: 0 }],
      total: 1,
      hasMore: false,
    });
    render(<GalleryPage onNavigate={vi.fn()} />);

    await screen.findByText('Xtown');
    // Exactly one page title (the shared PageHeader), not two.
    expect(screen.getByRole('heading', { name: 'Gallery' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /forge your own/i })).toBeNull();

    const group = screen.getByRole('group', { name: 'Gallery view' });
    expect(group).toBeTruthy();
    for (const label of ['Settlements', 'Maps', 'Campaigns']) {
      expect(screen.getByRole('button', { name: label })).toBeTruthy();
    }
  });

  // A failed list read used to render the BACKEND's own words at the reader:
  // "Could not load the gallery: <PostgREST/network message>", while the copy
  // register's own `gallery.loadError` sat unused. The raw text is a diagnostic
  // and belongs in the console; the reader gets the house line.
  test('a failed list read shows the house error line, never the raw backend message', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.galleryApi.fetchPublicGallery.mockRejectedValue(
      new Error('FetchError: request to https://db.example/rest/v1/gallery failed, reason: ECONNREFUSED'),
    );

    render(<GalleryPage onNavigate={vi.fn()} />);

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toBe(en.gallery.loadError);
    // Anchored negative: the alert IS on screen (above), and neither the raw
    // message nor the old hand-written prefix appears anywhere on the page.
    expect(screen.queryByText(/ECONNREFUSED/)).toBeNull();
    expect(screen.queryByText(/Could not load the gallery/)).toBeNull();
    // The diagnostic still reaches the console for whoever has to fix it.
    expect(consoleError).toHaveBeenCalledWith('[gallery] list fetch failed', expect.any(Error));
    consoleError.mockRestore();
  });

  // The empty-gallery whisper's dismiss control was a <Button> with neither
  // children nor an icon, then a unicode cross alone. The new look (T-42 point 4
  // (c); T-45 point 2 (d)): an icon-alone control prints a word, the shortest
  // plain word its spoken name begins with, and the spoken name is unchanged by
  // one letter. So the control prints "Dismiss" and is still named
  // "Dismiss the gallery invitation".
  test('the empty-gallery whisper carries a visible dismiss word, not an empty box or a cross', async () => {
    mocks.galleryApi.fetchPublicGallery.mockResolvedValue({ items: [], total: 0, hasMore: false });

    render(<GalleryPage onNavigate={vi.fn()} />);

    const dismiss = await screen.findByRole('button', { name: 'Dismiss' });
    // LOOK PANELS 4, P4-1: the visible mark is the word, the first of its spoken name.
    expect(dismiss.textContent.trim()).toBe('Dismiss');
    // P1 (the chair's ruling, SITE-PAGE GALLERY 9, on the proof in shareToGalleryPublicWords.test.jsx): the empty
    // Gallery's one line is the product's own "No settlements yet."; the sentence about what a share shows leaves.
    expect(screen.getByText(en.gallery.emptyTitle)).toBeTruthy();
    expect(screen.queryByText(en.gallery.emptyBody)).toBeNull();
  });

  test('upvotes through the gallery API when signed in', async () => {
    mocks.galleryApi.fetchPublicGallery.mockResolvedValue({
      items: [{ id: 'settlement-1', slug: 'bramblefen', name: 'Bramblefen', tier: 'town', netVotes: 0, viewCount: 0, commentCount: 0 }],
      total: 1,
      hasMore: false,
    });
    mocks.galleryApi.toggleGalleryVote.mockResolvedValue({ netVotes: 1, voted: true });

    render(<GalleryPage />);

    await screen.findByText('Bramblefen');
    fireEvent.click(screen.getByTitle('Like'));
    await waitFor(() => {
      expect(mocks.galleryApi.toggleGalleryVote).toHaveBeenCalledWith('settlement-1');
      expect(screen.getByTitle('Remove like')).toBeTruthy();
    });
  });

  test('reports a settlement from the detail view when signed in', async () => {
    mocks.galleryApi.fetchPublicGallery.mockResolvedValue({
      items: [{ id: 'settlement-1', slug: 'bramblefen', name: 'Bramblefen', tier: 'town', netVotes: 0, viewCount: 0, commentCount: 0 }],
      total: 1,
      hasMore: false,
    });
    mocks.galleryApi.fetchPublicDossier.mockResolvedValue({
      id: 'settlement-1',
      slug: 'bramblefen',
      name: 'Bramblefen',
      tier: 'town',
      settlement: { name: 'Bramblefen', population: 1200, config: { terrain: 'forest' } },
      description: 'A wetland market town.',
      tags: [],
      netVotes: 0,
      viewCount: 0,
      commentCount: 0,
      moreByCreator: [],
      voteState: { voted: false },
    });
    mocks.galleryApi.fetchGalleryComments.mockResolvedValue([]);
    mocks.galleryApi.reportGalleryDossier.mockResolvedValue('report-1');

    render(<GalleryPage />);

    fireEvent.click(await screen.findByText('Bramblefen'));
    // RE-AIMED (CURES AFTER 13, (8)): since 3d3b80d515 (GALLERY VISITOR 1 unit 1) Report is the box's line "Report"; was:
    // findByText('Back to the Gallery') then getByTitle('Report settlement') on the old card.
    await screen.findByTestId('public-dossier');
    fireEvent.click(await screen.findByRole('button', { name: 'Report' }));
    fireEvent.change(screen.getByLabelText('Notes'), { target: { value: 'Needs review' } });
    fireEvent.click(screen.getByRole('button', { name: /send report/i }));

    await waitFor(() => {
      expect(mocks.galleryApi.reportGalleryDossier).toHaveBeenCalledWith('settlement-1', 'unsafe_content', 'Needs review');
      expect(screen.getByText('Report sent.')).toBeTruthy();
    });
  });
});
