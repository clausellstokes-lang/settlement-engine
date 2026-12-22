/** @vitest-environment jsdom */
/**
 * tests/ui/galleryDetailRestore.test.jsx — RESTORATION #13 pins.
 *
 * The composite dropped GalleryDetail's mobile DesktopOnlyGate listing-editor
 * deferral and the "forge your own" next-step CTA. These pin both back. The
 * realmArcSummary block is deliberately NOT restored — it was relocated to the
 * Campaigns tab (GalleryCampaigns renders d.realmArcSummary), not lost.
 * Heavy children are stubbed so the pin isolates GalleryDetail's own chrome.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, waitFor } from '@testing-library/react';

let mobile = false;
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => mobile }));
vi.mock('../../src/lib/seoDossier.js', () => ({ setSharedDossierMeta: vi.fn() }));
// The dossier is stubbed; the stub keeps the rail the page hands it, so a case can read the page's own acts.
const handed = vi.hoisted(() => ({ rail: null }));
vi.mock('../../src/components/PublicDossierView.jsx', () => ({ default: (p) => { handed.rail = p.rail; return null; } }));
vi.mock('../../src/components/gallery/GalleryComments.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/gallery/GalleryMoreByCreator.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/gallery/GalleryImage.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/gallery/GalleryReactionChips.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/gallery/GalleryReportDialog.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/gallery/VoteButton.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/ShareToGallery.jsx', () => ({ default: () => <div data-testid="share-to-gallery" /> }));

const state = { savedSettlements: [] };
vi.mock('../../src/store/index.js', () => {
  function useStore(sel) { return sel(state); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => state;
  return { useStore };
});

const baseDossier = {
  id: 'd1', slug: 'x', name: 'Xtown',
  settlement: { name: 'Xtown', population: 500, config: { terrain: 'forest' } },
  tags: [], importable: false, netVotes: 0, viewCount: 0, commentCount: 0,
  voteState: {}, reactionState: {},
};

afterEach(() => { cleanup(); mobile = false; state.savedSettlements = []; handed.rail = null; });

describe('GalleryDetail — restored affordances (RESTORATION #13)', () => {
  // RE-AIMED (GALLERY VISITOR 1, (45)(b); the owner's word of about 05:40 UTC on 2026-12-16, "No:" to the visitor page keeping
  // its own "Forge your own"): was "offers a forge your own next-step when the viewer cannot import".
  test('offers no "forge your own" when the viewer cannot import', async () => {
    mobile = false;
    const GalleryDetail = (await import('../../src/components/gallery/GalleryDetail.jsx')).default;
    const { container } = render(<GalleryDetail dossier={baseDossier} auth={{ user: { id: 'u1' }, tier: 'anon' }} onNavigate={vi.fn()} onVote={vi.fn()} />);
    expect(screen.queryByRole('button', { name: /forge your own/i })).toBeNull();
    // positive control: the page's own acts are handed to the dossier, and the list begins with Like (no first line)
    await waitFor(() => expect(handed.rail?.visit?.acts?.length, 'the page handed its acts').toBeGreaterThan(0));
    expect(handed.rail.visit.acts.map((a) => a.id)).toEqual(expect.arrayContaining(['gv-vote', 'gv-copy']));
    expect(handed.rail.visit.acts[0].id, 'the list begins with Like').toBe('gv-vote');
    // anchored: the page's acts are asserted above to be handed and to begin with Like, so no forge line stands among them
    expect(container.textContent).not.toMatch(/forge your own/i);
  });

  // RE-AIMED (EDIT PAGE 1, U2b; the chair's ruling of 17:10 UTC, point 2): was "defers the owner listing editor to desktop on
  // mobile" (the phone gate's words shown, the panel absent). The panel is mounted on no width now; one press leads to Sharing.
  test('the owner has no card and no listing editor on any width: one press, "Sharing", in the bookmark (RE-AIMED, NEW WORDS 4, row 257)', async () => {
    for (const m of [true, false]) {
      mobile = m;
      state.savedSettlements = [{ id: 's1', public_slug: 'x', is_public: true, settlement: { name: 'Xtown' } }];
      const GalleryDetail = (await import('../../src/components/gallery/GalleryDetail.jsx')).default;
      const view = render(<GalleryDetail dossier={baseDossier} auth={{ user: { id: 'u1' }, tier: 'premium' }} onNavigate={vi.fn()} onVote={vi.fn()} onOpen={vi.fn()} />);
      // RE-AIMED (NEW WORDS 3, the second pass's row 140): the gold box "Gallery listing" is gone; "Sharing" is a line in the bookmark's Actions
      await waitFor(() => expect(handed.rail?.visit?.acts?.map((a) => a.id)).toContain('gv-sharing'));
      const line = render(handed.rail.visit.acts.find((a) => a.id === 'gv-sharing').node);
      expect(line.getByRole('button', { name: 'Sharing' })).toBeTruthy();
      expect(handed.rail.visit.acts.map((a) => a.id), 'no one is offered to report their own (row 136)').not.toContain('gv-report'); // anchored: 'gv-sharing' is found in the same list above
      line.unmount();
      expect(view.queryByText('Gallery listing')).toBeNull(); // anchored: its press is drawn, the line above
      expect(view.queryByTestId('share-to-gallery')).toBeNull();
      expect(view.queryByText(/Edit your listing on a larger screen/i)).toBeNull();
      view.unmount();
    }
  });
});
