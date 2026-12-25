/** @vitest-environment jsdom */
/**
 * tests/design/galleryMakerPage.test.jsx: A PERSON'S SETTLEMENTS BY THEIR PUBLIC NAME, THE PAGE (MAKERS 1, (c) and (e)).
 * `/gallery/by/<public name>` in the exact form of a Gallery collection (tests/design/galleryHubForm.test.jsx):
 *   1. the grammar's sheet; ONE plain link back to the Gallery above the title; the title "Settlements by {name}" with the
 *      name in its STORED form; the count; the list's own cards in the list's columns; "Show more" as the list pages;
 *   2. the loading, failed and empty lines in the notice's form, their words those of a collection;
 *   3. a name that is not the public name of an active account: the site's page not found, as an unknown collection is;
 *      a name that breaks the public name's rule is never sent to the server;
 *   4. a person who has not chosen to be shown: the title and the empty line, never a card;
 *   5. "Write a message" under the title, only where the person can be written to by this name and the page is not one's own;
 *      signed out it opens the sign-in, and the writing page follows it (MESSAGES 3);
 *   6. the head: robots noindex and no canonical; no site map lists the page; the page is its own lazy chunk.
 */
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { en } from '../../src/copy/en.js';

const mocks = vi.hoisted(() => ({
  rpc: vi.fn(),
  nav: { navigate: vi.fn(), navigatePath: vi.fn() },
  storeState: { auth: null },
  own: { name: 'Someone_Else' },
}));
vi.mock('../../src/lib/supabase.js', () => ({ // the makers' Summaries (MEND 1 (B)) are a second read of their own: none here
  supabase: { rpc: (fn, args) => (fn === 'get_gallery_summaries' ? Promise.resolve({ data: [], error: null }) : mocks.rpc(fn, args)),
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: mocks.own.name && { external_name: mocks.own.name }, error: null }) }) }) }) }, isConfigured: true }));
vi.mock('../../src/hooks/useRoute.js', () => mocks.nav);
vi.mock('../../src/store/index.js', () => ({ useStore: (selector) => selector(mocks.storeState) }));

const { default: GalleryMakerPage } = await import('../../src/components/gallery/GalleryMakerPage.jsx');
const { default: GalleryListCard } = await import('../../src/components/gallery/GalleryListCard.jsx');
const { sanitizeTile } = await import('../../src/lib/gallery.js');
const { applyDocumentHead } = await import('../../src/lib/seo.js');
const { ROUTES } = await import('../../src/lib/routes.js');
const { INTENTS, _resetForTests, readPending, setPending } = await import('../../src/lib/authIntents.js');

const row = (i) => ({
  id: `s-${i}`, public_slug: `town-${i}`, name: `Town ${i}`, tier: 'town', published_at: '2026-10-01T00:00:00Z',
  updated_at: '2026-10-02T00:00:00Z', view_count: i, is_curated: false, gallery_description: '', gallery_image_url: '',
  gallery_image_alt: '', gallery_tags: [], population: 900, terrain: 'forest', government_type: 'council', net_votes: 0,
  comment_count: 0, aliveness: 50, reactions: {},
});
const answer = (n, count = n, name = 'Ashen_Quill') => ({ data: { maker_name: name, settlement_count: count, settlements: Array.from({ length: n }, (_, i) => row(i + 1)) }, error: null });

afterEach(() => { cleanup(); vi.clearAllMocks(); _resetForTests(); mocks.storeState = { auth: null }; mocks.own.name = 'Someone_Else'; });

describe('a person\'s settlements: the page in the form of a collection', () => {
  test('the sheet, the one link back above the title, the title with the stored name, the count, the list\'s own cards', async () => {
    mocks.rpc.mockResolvedValue(answer(3));
    const { container } = render(<GalleryMakerPage routeMaker="ashen_quill" />);
    const h1 = await screen.findByRole('heading', { level: 1, name: 'Settlements by Ashen_Quill' });
    expect(mocks.rpc).toHaveBeenCalledWith('list_gallery_by_maker_name', { maker_name: 'ashen_quill' });
    const sheet = container.querySelector('.sg > .sg-sheet');
    expect(sheet).toBeTruthy();
    const back = screen.getAllByText(en.gallery.backToList);
    expect(back).toHaveLength(1);
    expect(back[0].tagName).toBe('A');
    expect(back[0].getAttribute('href')).toBe('/gallery');
    expect(back[0].compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING, 'the link back sits above the title').toBeTruthy();
    expect(h1.closest('.sg-head')).toBeTruthy();
    expect(sheet.querySelector('.gx-count').textContent).toBe('3 settlements');
    const cards = sheet.querySelectorAll('.gx-results ul.sg-cards > li.gx-card');
    expect(cards).toHaveLength(3);
    // the card prints exactly what the list's card prints for the same listing
    const alone = render(<GalleryListCard item={sanitizeTile(row(1))} onOpen={() => {}} onVote={() => {}} voting={false} />);
    expect(cards[0].textContent).toBe(alone.container.querySelector('li.gx-card').textContent);
    expect(screen.queryByText('Show more'), 'three rows: no more to show').toBeNull();
  });

  // The second pass, row 1047: signed out, the like opens the sign-in itself, and nothing is asked of the server.
  test('a like pressed signed out opens the sign-in', async () => {
    mocks.rpc.mockResolvedValue(answer(1));
    mocks.storeState.setAuthModalOpen = vi.fn();
    render(<GalleryMakerPage routeMaker="Ashen_Quill" />);
    fireEvent.click(await screen.findByRole('button', { name: /^like/i }));
    expect(mocks.storeState.setAuthModalOpen).toHaveBeenCalledWith(true);
    expect(mocks.rpc.mock.calls.map(([fn]) => fn)).toEqual(['list_gallery_by_maker_name']);
    expect(screen.queryByText('Sign in to like.')).toBeNull(); // anchored: the sign-in above
  });

  describe('"Write a message"', () => {
    const takes = (over = {}) => { const a = answer(1); return { ...a, data: { ...a.data, takes_messages: true, ...over } }; };
    const link = () => screen.queryByRole('link', { name: 'Write a message' });
    const drawn = async () => {
      const view = render(<GalleryMakerPage routeMaker="ashen_quill" />);
      const h1 = await screen.findByRole('heading', { level: 1 });
      await act(async () => {});
      return { ...view, h1 };
    };

    test('under the title, to the writing page with the stored name; nothing is sent', async () => {
      mocks.rpc.mockResolvedValue(takes());
      mocks.storeState = { auth: { user: { id: 'u1' } } };
      const { h1 } = await drawn();
      expect(link().getAttribute('href')).toBe('/account?section=messages&to=Ashen_Quill');
      expect(h1.compareDocumentPosition(link()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      fireEvent.click(link());
      expect(mocks.nav.navigatePath).toHaveBeenCalledWith('/account?section=messages&to=Ashen_Quill');
      expect(mocks.rpc.mock.calls.map(([fn]) => fn)).toEqual(['list_gallery_by_maker_name']);
    });

    test('not where the person cannot be written to by this name, nor on one\'s own page, nor before that is known', async () => {
      mocks.storeState = { auth: { user: { id: 'u1' } } };
      for (const said of [answer(1), takes({ takes_messages: false }), takes({ takes_messages: 'yes' })]) {
        mocks.rpc.mockResolvedValue(said);
        const { unmount } = await drawn();
        expect(link()).toBeNull(); // anchored: the title is found
        unmount();
      }
      mocks.rpc.mockResolvedValue(takes());
      mocks.own.name = 'ASHEN_quill';
      const own = await drawn();
      expect(link()).toBeNull(); // anchored: the title is found, and the case below draws it
      own.unmount();
      mocks.own.name = null;
      await drawn();
      expect(link()).toBeTruthy();
    });

    test('signed out it opens the sign-in and the writing page waits for it; closed unsigned, nothing waits', async () => {
      mocks.rpc.mockResolvedValue(takes());
      const setAuthModalOpen = vi.fn();
      mocks.storeState = { auth: null, setAuthModalOpen, authModalOpen: false };
      const { rerender } = await drawn();
      const now = (/** @type {any} */ state) => act(async () => { Object.assign(mocks.storeState, state); rerender(<GalleryMakerPage routeMaker="ashen_quill" />); });
      fireEvent.click(link());
      expect(setAuthModalOpen).toHaveBeenCalledWith(true);
      expect(mocks.nav.navigatePath).not.toHaveBeenCalled();
      expect(readPending()).toEqual({ type: INTENTS.WRITE_MESSAGE, payload: { name: 'Ashen_Quill' } });
      await now({ authModalOpen: true });
      await now({ authModalOpen: false });
      expect(readPending()).toBeNull(); // anchored: it was found waiting above
      fireEvent.click(link());
      await now({ authModalOpen: true });
      await now({ authModalOpen: false, auth: { user: { id: 'u1' } } }); // signed in: the store closes the sign-in with it
      expect(readPending()).toMatchObject({ type: INTENTS.WRITE_MESSAGE });
    });

    test('a settlement that waits to be saved at the sign-in is not written over', async () => {
      mocks.rpc.mockResolvedValue(takes());
      mocks.storeState = { auth: null, setAuthModalOpen: vi.fn() };
      setPending(INTENTS.SAVE_SETTLEMENT, { name: 'Greycairn' });
      await drawn();
      fireEvent.click(link());
      expect(mocks.storeState.setAuthModalOpen).toHaveBeenCalledWith(true);
      expect(readPending()).toMatchObject({ type: INTENTS.SAVE_SETTLEMENT });
    });
  });

  test('"Show more" as the list pages, by the keyset of the last card', async () => {
    mocks.rpc.mockResolvedValueOnce(answer(20, 25)).mockResolvedValueOnce({ data: { maker_name: 'Ashen_Quill', settlement_count: 25, settlements: [21, 22, 23, 24, 25].map(row) }, error: null });
    const { container } = render(<GalleryMakerPage routeMaker="Ashen_Quill" />);
    const more = await screen.findByText('Show more');
    expect(container.querySelector('.gx-count').textContent).toBe('25 settlements');
    fireEvent.click(more);
    await waitFor(() => expect(container.querySelectorAll('li.gx-card')).toHaveLength(25));
    expect(mocks.rpc).toHaveBeenLastCalledWith('list_gallery_by_maker_name', {
      maker_name: 'Ashen_Quill', after_score: 20, after_published: '2026-10-01T00:00:00Z', after_id: 's-20',
    });
    expect(screen.queryByText('Show more')).toBeNull();
  });

  test('the loading, failed and empty lines in the notice\'s form, their words a collection\'s', async () => {
    let release;
    mocks.rpc.mockReturnValueOnce(new Promise((r) => { release = r; }));
    const loading = render(<GalleryMakerPage routeMaker="Ashen_Quill" />);
    expect(screen.getByText('Loading settlements…').closest('.sg-notice')).toBeTruthy();
    release(answer(0));
    await screen.findByText('No settlements here yet.');
    loading.unmount();

    mocks.rpc.mockResolvedValueOnce({ data: null, error: { message: 'raw transport words' } });
    const failed = render(<GalleryMakerPage routeMaker="Ashen_Quill" />);
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toBe(en.errors.galleryLoadFail);
    expect(alert.closest('.sg-notice')).toBeTruthy();
    expect(screen.queryByText(/raw transport/)).toBeNull(); // anchored: the alert is found above
    failed.unmount();
  });

  test('a person who has not chosen to be shown: the title and the empty line, never a card', async () => {
    mocks.rpc.mockResolvedValue({ data: { maker_name: 'Quiet_Hand', settlement_count: 0, settlements: [] }, error: null });
    const { container } = render(<GalleryMakerPage routeMaker="quiet_hand" />);
    await screen.findByRole('heading', { level: 1, name: 'Settlements by Quiet_Hand' });
    const line = await screen.findByText('No settlements here yet.');
    expect(line.closest('.sg-notice')).toBeTruthy();
    expect(container.querySelectorAll('li.gx-card')).toHaveLength(0); // anchored: the title and the line are found above
    expect(container.querySelector('.gx-count')).toBeNull(); // anchored: as above
  });

  test('a name that is no one\'s public name: the site\'s page not found, as an unknown collection is', async () => {
    mocks.rpc.mockResolvedValue({ data: null, error: null });
    render(<GalleryMakerPage routeMaker="No_Such_Name" />);
    const none = await screen.findByRole('heading', { level: 1, name: 'Page not found' });
    expect(none.closest('.sg > .sg-sheet > .sg-head')).toBeTruthy(); // one paper for every page (the owner, 2026-12-25)
    expect(screen.getByRole('button', { name: 'Go to the Gallery' }).closest('.sg-actions')).toBeTruthy();
    expect(mocks.rpc).toHaveBeenCalledTimes(1);
  });

  test('a name that breaks the public name\'s rule is never sent: the page not found', async () => {
    for (const bad of ['ab', 'Ashen-Quill', 'Ashen%20Quill', 'A'.repeat(25)]) {
      const view = render(<GalleryMakerPage routeMaker={bad} />);
      await screen.findByRole('heading', { level: 1, name: 'Page not found' });
      view.unmount();
    }
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  test('the head: robots noindex and no canonical while the page shows; given back when it goes', async () => {
    mocks.rpc.mockResolvedValue(answer(1));
    applyDocumentHead('gallery', { maker: 'Ashen_Quill' });
    const view = render(<GalleryMakerPage routeMaker="Ashen_Quill" />);
    await screen.findByRole('heading', { level: 1, name: 'Settlements by Ashen_Quill' });
    expect(document.head.querySelector('meta[name="robots"]').getAttribute('content')).toMatch(/noindex/);
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull(); // anchored: the robots line is read above
    expect(document.title).toMatch(/^Settlements by Ashen_Quill/);
    view.unmount();
    applyDocumentHead('gallery', {});
    expect(document.head.querySelector('meta[name="robots"]').getAttribute('content')).not.toMatch(/noindex/); // anchored: the same robots line is found to say noindex above, so this reads the real line after it is given back
  });

  test('no site map lists the page; it is its own lazy chunk; its file sets nothing inline', () => {
    expect(ROUTES.length).toBeGreaterThan(0);
    expect(ROUTES.filter((r) => /\/gallery\/by/.test(r.path))).toEqual([]); // anchored: the table is read non-empty above
    const gallery = fs.readFileSync(path.resolve(process.cwd(), 'src/components/GalleryPage.jsx'), 'utf8');
    expect(gallery).toMatch(/lazy\(\(\) => import\('\.\/gallery\/GalleryMakerPage\.jsx'\)\)/);
    expect(gallery).not.toMatch(/^import GalleryMakerPage/m); // anchored: the lazy import is matched above
    const src = fs.readFileSync(path.resolve(process.cwd(), 'src/components/gallery/GalleryMakerPage.jsx'), 'utf8');
    expect(src).toMatch(/import GalleryListCard from '\.\/GalleryListCard\.jsx'/);
    expect(src).not.toMatch(/\bstyle=\{/); // anchored: the source is matched above
  });
});
