/** @vitest-environment jsdom */
/**
 * WHAT THE GALLERY'S LISTS SAY OF THEMSELVES (NEW WORDS 3, the second pass's rows 92, 93, 95, 97, 106, 107, 121 and 146): a list
 * that comes whole names itself alone and greys what does not apply to it; a private link's card prints no counts it does not
 * keep; a next page that failed is told beside the press, which asks for that same page again; a like that failed is told under
 * its own card; the thumb under "From the maker" likes.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

const H = vi.hoisted(() => ({ list: vi.fn(), vote: vi.fn(), byMaker: vi.fn(), after: vi.fn(), signIn: vi.fn(), state: { auth: { user: { id: 'u1' } } }, narrow: 0 }));
vi.mock('../../src/lib/gallery.js', async (orig) => ({ ...(await orig()), fetchPublicGallery: H.list, toggleGalleryVote: H.vote }));
vi.mock('../../src/lib/galleryByMaker.js', () => ({ fetchByMaker: H.byMaker, BY_MAKER_PAGE: 2 }));
vi.mock('../../src/lib/galleryFromMaker.js', () => ({ fetchFromMakerAfter: H.after, FROM_MAKER_PAGE: 2 }));
vi.mock('../../src/hooks/useRoute.js', () => ({ navigate: vi.fn(), navigatePath: vi.fn() }));
vi.mock('../../src/store/index.js', () => ({ useStore: (selector) => selector(H.state) }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: (width = 640) => H.narrow > 0 && H.narrow < width }));

const { default: GalleryList } = await import('../../src/components/gallery/GalleryList.jsx');
const { default: GalleryListCard } = await import('../../src/components/gallery/GalleryListCard.jsx');
const { default: GalleryHubPage } = await import('../../src/components/gallery/GalleryHubPage.jsx');
const { default: GalleryMakerPage } = await import('../../src/components/gallery/GalleryMakerPage.jsx');
const { default: FromTheMaker } = await import('../../src/components/gallery/FromTheMaker.jsx');

const MORE = 'More settlements did not load. Try again.';
const LIKE = 'Your like was not saved. Try again.';
const tile = (n) => ({ id: `id-${n}`, slug: `s-${n}`, name: `Town ${n}`, tier: 'town', netVotes: 1, viewCount: 2, commentCount: 3 });
const noop = () => {};
const list = (over = {}) => render(<GalleryList items={[]} total={0} sort="newest" setSort={noop} search="" setSearch={noop} filters={{}}
  loadMore={noop} openDossier={noop} toggleArrayFilter={noop} toggleBoolFilter={noop} clearFilters={noop} voteOn={noop} isSignedIn {...over} />);

beforeEach(() => { H.state = { auth: { user: { id: 'u1' } }, setAuthModalOpen: H.signIn }; H.narrow = 0; vi.spyOn(console, 'error').mockImplementation(noop); });
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.restoreAllMocks(); });

describe('a list that comes whole (rows 92 and 93)', () => {
  test.each([['mine', 'Only yours'], ['unlistedMine', 'Only private links'], ['featuredOnly', 'Featured']])('%s: search and sort greyed, the line named, the filters named alone', (key, name) => {
    const { container } = list({ filters: { [key]: true, tier: ['town'], hasImage: true } });
    expect(container.querySelector('#gallery-search').disabled).toBe(true);
    expect(container.querySelector('#gallery-sort').disabled).toBe(true);
    expect(container.querySelector('#gallery-search-off').textContent).toBe(`Search and sort are off while \u201C${name}\u201D is ticked`);
    expect(container.querySelector('.sg-applied > span').textContent).toBe(`Filters: ${name}`);
  });
  test('without one, both fields stand open and every tick is named', () => {
    const { container } = list({ filters: { tier: ['town'], hasImage: true } });
    expect(container.querySelector('#gallery-search').disabled || container.querySelector('#gallery-sort').disabled).toBe(false);
    expect(container.querySelector('.sg-applied > span').textContent).toBe('Filters: With a cover image, Town'); // the groups A to Z (LISTS 128): "Show only" before "Size"
  });
});

describe('an empty list of one\'s own says how it fills (row 106)', () => {
  test('"Only yours", at a desk and on a phone', () => {
    list({ filters: { mine: true } });
    expect(screen.getByText('You have shared no settlements yet. Share one from its page, under “Community”, “Sharing”.')).toBeTruthy();
    cleanup();
    H.narrow = 390;
    list({ filters: { mine: true } });
    expect(screen.getByText('You have shared no settlements yet.')).toBeTruthy();
  });
  test('"Only private links", and a search that finds nothing', () => {
    list({ filters: { unlistedMine: true } });
    expect(screen.getByText('None of your settlements has a private link.')).toBeTruthy();
    cleanup();
    list({ search: 'zq' });
    expect(screen.getByText('No settlements match.')).toBeTruthy();
  });
});

describe('a card', () => {
  test('a private link\'s foot holds "Share" alone (row 95); a listed one keeps its three figures', () => {
    const foot = (item) => render(<ul><GalleryListCard item={item} onOpen={noop} onVote={noop} /></ul>).container.querySelector('.gx-foot').textContent;
    expect(foot({ ...tile(1), unlisted: true })).toBe('Share');
    cleanup();
    expect(foot(tile(1))).toBe('1 \u00B7 2 views \u00B7 3 commentsShare');
  });
});

describe('a next page that failed (rows 97 and 146)', () => {
  test('a collection: told at the foot, and the next press asks for the page that failed', async () => {
    H.list.mockResolvedValueOnce({ items: [tile(1)], total: 3, hasMore: true }).mockRejectedValueOnce(new Error('raw'))
      .mockResolvedValueOnce({ items: [tile(2)], total: 3, hasMore: true });
    render(<GalleryHubPage routeHub={{ facet: 'tier', value: 'town' }} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Show more' }));
    const line = await screen.findByRole('alert');
    expect(line.textContent).toBe(MORE);
    expect(line.closest('.gx-more')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Show more' }));
    expect(await screen.findByText('Town 2')).toBeTruthy();
    expect(H.list.mock.calls.map(([q]) => q.page)).toEqual([0, 1, 1]);
    expect(screen.queryByRole('alert')).toBeNull();
  });
  test('a collection whose first page fails (row 148)', async () => {
    H.list.mockRejectedValueOnce(new Error('raw'));
    render(<GalleryHubPage routeHub={{ facet: 'tier', value: 'town' }} />);
    expect((await screen.findByRole('alert')).textContent).toBe('These settlements did not load. Reload the page.');
  });
  test('a maker\'s page and "From the maker"', async () => {
    H.byMaker.mockResolvedValueOnce({ found: true, name: 'Ash', count: 4, items: [tile(1), tile(2)] }).mockRejectedValueOnce(new Error('raw'));
    render(<GalleryMakerPage routeMaker="Ash" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Show more' }));
    expect((await screen.findByRole('alert')).textContent).toBe(MORE);
    cleanup();
    H.after.mockResolvedValueOnce(null);
    const { container } = render(<FromTheMaker slug="s" first={[tile(1), tile(2)]} onOpen={noop} />);
    fireEvent.click(screen.getByRole('button', { name: 'Show more' }));
    expect((await screen.findByRole('alert')).closest('.gv-more')).toBeTruthy();
    expect(container.querySelector('.gv-more [role="alert"]').textContent).toBe(MORE);
  });
});

describe('the thumb', () => {
  test('a like that failed is told under its own card (row 107)', async () => {
    H.list.mockResolvedValue({ items: [tile(1), tile(2)], total: 2, hasMore: false });
    H.vote.mockRejectedValueOnce(new Error('raw'));
    const { container } = render(<GalleryHubPage routeHub={{ facet: 'tier', value: 'town' }} />);
    fireEvent.click(await screen.findByRole('button', { name: /^Like Town 2/ }));
    await screen.findByRole('alert');
    const cards = [...container.querySelectorAll('li.gx-card')];
    expect(within(cards[1]).getByRole('alert').textContent).toBe(LIKE);
    expect(within(cards[0]).queryByRole('alert')).toBeNull();
    cleanup();
    const own = list({ items: [tile(1), tile(2)], total: 2, voteFailedId: 'id-1' }).container;
    expect(within(own.querySelectorAll('li.gx-card')[0]).getByRole('alert').textContent).toBe(LIKE);
  });
  test('under "From the maker" it likes and never opens (row 121)', async () => {
    const onOpen = vi.fn();
    H.vote.mockResolvedValueOnce({ netVotes: 9, voted: true });
    render(<FromTheMaker slug="s" first={[tile(1)]} onOpen={onOpen} />);
    fireEvent.click(screen.getByRole('button', { name: /^Like Town 1/ }));
    await waitFor(() => expect(screen.getByRole('button', { name: /^Remove like from Town 1 \(9 likes\)/ })).toBeTruthy());
    expect(H.vote).toHaveBeenCalledWith('id-1');
    expect(onOpen).not.toHaveBeenCalled();
  });
  test('and opens the sign-in for a reader who is not signed in (row 121)', () => {
    H.state.auth = { user: null };
    const onOpen = vi.fn();
    render(<FromTheMaker slug="s" first={[tile(1)]} onOpen={onOpen} />);
    fireEvent.click(screen.getByRole('button', { name: /^Like Town 1/ }));
    expect(H.signIn).toHaveBeenCalledWith(true);
    expect(H.vote.mock.calls.length + onOpen.mock.calls.length).toBe(0);
  });
});
