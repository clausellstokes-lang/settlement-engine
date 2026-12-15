/** @vitest-environment jsdom */
/**
 * tests/design/galleryHubBackLink.test.jsx — P34 of the sixteenth chair's site defects
 * (section C): a Gallery hub's way back reads as the dossier's does.
 *
 * Measured before the cure at /gallery/tier/town, signed out, 1440: the hub's link
 * back read "← Full gallery" (an arrow sign, and a second wording) where the public
 * dossier reads "Back to gallery" (copy gallery.backToList). One wording, no arrow sign.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import { en } from '../../src/copy/en.js';

const mocks = vi.hoisted(() => ({
  galleryApi: { fetchPublicGallery: vi.fn(async () => ({ items: [], total: 0, hasMore: false })), toggleGalleryVote: vi.fn() },
  seo: { setGalleryHubMeta: vi.fn() },
  nav: { navigate: vi.fn() },
  storeState: { auth: null },
}));
vi.mock('../../src/lib/gallery.js', async (importOriginal) => ({ ...(await importOriginal()), ...mocks.galleryApi }));
vi.mock('../../src/lib/seoDossier.js', () => mocks.seo);
vi.mock('../../src/hooks/useRoute.js', () => mocks.nav);
vi.mock('../../src/store/index.js', () => ({ useStore: (selector) => selector(mocks.storeState) }));

const { default: GalleryHubPage } = await import('../../src/components/gallery/GalleryHubPage.jsx');

describe('P34: the hub’s way back', () => {
  afterEach(() => cleanup());

  // RE-AIMED (SITE-PAGE GALLERY 10, the hubs' form, under the chair's signature in its seating, N-96): the way back was
  // a ghost button; it is now ONE plain link above the title (the accepted form), its words and its handler unchanged.
  // It pinned: the button's words and no arrow sign; it pins: the link's words, its one printing, its place above the
  // title, and no arrow sign.
  test('reads "Back to gallery", as the dossier does, with no arrow sign', async () => {
    render(<GalleryHubPage routeHub={{ facet: 'tier', value: 'town' }} />);
    const back = await screen.findByRole('link', { name: en.gallery.backToList });
    expect(back.textContent).toBe(en.gallery.backToList);
    expect(screen.getAllByText(en.gallery.backToList), 'one way back').toHaveLength(1);
    const h1 = screen.getByRole('heading', { level: 1 });
    expect(back.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING, 'above the title').toBeTruthy();
    expect(screen.queryByText(/Full gallery/)).toBeNull();
    // anchored: the back link is found by its words two lines above
    expect(document.body.textContent).not.toMatch(/[←→]/);
  });
});
