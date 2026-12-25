/** @vitest-environment jsdom */
/**
 * tests/design/galleryHubForm.test.jsx: THE HUBS' FORM (SITE-PAGE GALLERY 10; the site roadmap's row Take out 2; the
 * accepted form, `docs/chair/2026-12-08/seventeenth/site-pages/gallery/STATE.md` section HUBS, accepted at its line
 * 270, ordered as written by the twenty-first chair's seating of GALLERY 10).
 *
 * A hub (`/gallery/terrain/<v>`, `/gallery/tier/<v>`, `/gallery/at-war`, `/gallery/most-alive`) is the Gallery list's
 * sheet without the search, the switch and the folds:
 *   1. the grammar's sheet (`.sg > .sg-sheet`); ONE plain link back to the Gallery above the title, printing the
 *      product's own string; the grammar's head (`.sg-head`: the h1, the blurb as `.sg-deck`), then the count;
 *   2. each listing drawn by the LIST'S OWN CARD (`li.gx-card`, with no box since SITE-PAGE GALLERY 12) in the list's columns (`.gx-results
 *      .sg-cards`), and nothing of the old card (no `GalleryCard` is mounted);
 *   3. "More collections" a rubric head (`.sg-roll-group`) over a ruled list of links (`ul.sg-roll`);
 *   4. the hub loading, failed, empty and not found in the notice's form (`.sg-notice`), their words unchanged;
 *   5. no size, colour or spacing set inline by the hub's own file.
 * THE GUARANTEE: a hub shows of a listing nothing the Gallery's list does not: the card on a hub prints exactly the
 * text the list's card prints for the same listing.
 */
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import { en } from '../../src/copy/en.js';

const mocks = vi.hoisted(() => ({
  galleryApi: { fetchPublicGallery: vi.fn(), toggleGalleryVote: vi.fn() },
  seo: { setGalleryHubMeta: vi.fn() },
  nav: { navigate: vi.fn(), navigatePath: vi.fn() },
  storeState: { auth: null },
}));
vi.mock('../../src/lib/gallery.js', async (importOriginal) => ({ ...(await importOriginal()), ...mocks.galleryApi }));
vi.mock('../../src/lib/seoDossier.js', () => mocks.seo);
vi.mock('../../src/hooks/useRoute.js', () => mocks.nav);
vi.mock('../../src/store/index.js', () => ({ useStore: (selector) => selector(mocks.storeState) }));

const { default: GalleryHubPage } = await import('../../src/components/gallery/GalleryHubPage.jsx');
const { default: GalleryListCard } = await import('../../src/components/gallery/GalleryListCard.jsx');

const TILE = {
  id: 'settlement-1', slug: 'thornwick', name: 'Thornwick', tier: 'town', publishedAt: '2026-07-01',
  updatedAt: '2026-07-02', viewCount: 3, curated: true, description: '<p>A quiet town.</p>', imageUrl: '',
  tags: ['harbor'], population: 900, terrain: 'forest', netVotes: 2, commentCount: 4,
  reactions: {}, aliveness: 87, governmentType: 'council',
};

afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe('THE HUBS\' FORM: a hub is the list\'s sheet without the search, the switch and the folds', () => {
  test('the sheet, the one link back above the title, the grammar\'s head, the count', async () => {
    mocks.galleryApi.fetchPublicGallery.mockResolvedValue({ items: [TILE], total: 1, hasMore: false });
    const { container } = render(<GalleryHubPage routeHub={{ facet: 'terrain', value: 'forest' }} />);
    await screen.findByText('Thornwick');
    const sheet = container.querySelector('.sg > .sg-sheet');
    expect(sheet, 'the grammar\'s sheet').toBeTruthy();
    const back = screen.getAllByText(en.gallery.backToList);
    expect(back, 'ONE link back').toHaveLength(1);
    expect(back[0].tagName, 'a plain link').toBe('A');
    expect(back[0].getAttribute('href')).toBe('/gallery');
    const h1 = sheet.querySelector('.sg-head h1');
    expect(h1.textContent).toBe('Forest settlements'); // RE-AIMED (STRICT D, D91)
    expect(back[0].compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING, 'the link stands above the title').toBeTruthy();
    expect(sheet.querySelectorAll('h1')).toHaveLength(1);
    expect(sheet.querySelector('.sg-head .sg-deck').textContent).toMatch(/forest terrain/i);
    expect(sheet.querySelector('.gx-count').textContent).toBe('1 settlement');
    // none of the list's own search, switch or folds
    expect(sheet.querySelector('[role="search"], .gx-tabs, .gx-side, .gx-phonefilters')).toBeNull();
  });

  test('each listing is the list\'s own card in the list\'s columns, and prints what the list prints', async () => {
    mocks.galleryApi.fetchPublicGallery.mockResolvedValue({ items: [TILE], total: 1, hasMore: false });
    const { container } = render(<GalleryHubPage routeHub={{ facet: 'terrain', value: 'forest' }} />);
    await screen.findByText('Thornwick');
    const cards = container.querySelectorAll('.gx-results ul.sg-cards > li.gx-card') // RE-AIMED (GALLERY 12): the listing is no longer the kit's boxed .sg-card;
    expect(cards).toHaveLength(1);
    const onHub = cards[0].textContent;
    cleanup();
    const list = render(<ul><GalleryListCard item={TILE} onOpen={() => {}} onVote={() => {}} voting={false} /></ul>);
    expect(onHub, 'the hub prints of a listing exactly what the list prints').toBe(list.container.querySelector('li').textContent);
  });

  test('"More collections": a rubric head over a ruled list of links, P2\'s words standing', async () => {
    mocks.galleryApi.fetchPublicGallery.mockResolvedValue({ items: [], total: 0, hasMore: false });
    render(<GalleryHubPage routeHub={{ facet: 'tier', value: 'town' }} />);
    const mesh = await screen.findByRole('navigation', { name: /^more collections$/i });
    expect(mesh.querySelector('.sg-roll-group').textContent).toBe('More collections');
    const links = mesh.querySelectorAll('ul.sg-roll > li > a[href^="/gallery/"]');
    expect(links).toHaveLength(12); // RE-AIMED (NEW WORDS 3, the second pass's row 145): at-war is no collection while the Realm is closed, was 13; before that (51), the owner's word of 2026-12-16: was 14; the most-alive collection is gone
    expect([...links].map((a) => a.textContent)).toContain('Forest');
  });

  test('the hub empty, failed and not found stand in the notice\'s form, their words unchanged', async () => {
    mocks.galleryApi.fetchPublicGallery.mockResolvedValue({ items: [], total: 0, hasMore: false });
    const empty = render(<GalleryHubPage routeHub={{ facet: 'tier', value: 'town' }} />);
    const line = await screen.findByText('No settlements here yet.'); // RE-AIMED (STRICT D, the chair's ruling of 08:59 UTC), D99
    expect(line.closest('.sg-notice')).toBeTruthy();
    empty.unmount();

    mocks.galleryApi.fetchPublicGallery.mockRejectedValue(new Error('raw transport words'));
    const failed = render(<GalleryHubPage routeHub={{ facet: 'tier', value: 'town' }} />);
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toBe(en.errors.galleryLoadFail);
    expect(alert.closest('.sg-notice')).toBeTruthy();
    failed.unmount();

    render(<GalleryHubPage routeHub={{ facet: 'terrain', value: 'lava_fields' }} />);
    const none = screen.getByRole('heading', { level: 1, name: 'Page not found' }); // RE-AIMED (NOT FOUND 1, n2): the site's page not found
    expect(none.closest('.sg > .sg-sheet > .sg-head')).toBeTruthy(); // one paper for every page (the owner, 2026-12-25)
    expect(screen.getByRole('button', { name: 'Go to the Gallery' }).closest('.sg-actions')).toBeTruthy();
  });

  test('the hub\'s own file sets no size, colour or spacing inline, and mounts no old card', () => {
    const src = fs.readFileSync(path.resolve(process.cwd(), 'src/components/gallery/GalleryHubPage.jsx'), 'utf8');
    expect(src.length).toBeGreaterThan(0);
    // anchored: the file is read non-empty just above and the list's card import is matched positively below
    expect(src, 'no inline style on the hub').not.toMatch(/\bstyle=\{/);
    // anchored: the same source, read non-empty above
    expect(src, 'no theme sizes or inks').not.toMatch(/from '\.\.\/theme\.js'/);
    expect(src, 'the list\'s own card').toMatch(/import GalleryListCard from '\.\/GalleryListCard\.jsx'/);
    // anchored: the list's card import is matched in the same source on the line above
    expect(src, 'no old card').not.toMatch(/import GalleryCard from/);
    // The hub's head is the grammar's, as the list's is (aboutSplit's Gallery arm holds the list's files): the shared
    // page header is neither imported nor rendered by the hub, in any writing.
    // anchored: the same source, read non-empty above
    expect(src, 'no shared page header').not.toMatch(/primitives\/PageHeader\b|<PageHeader\b/);
  });
});
