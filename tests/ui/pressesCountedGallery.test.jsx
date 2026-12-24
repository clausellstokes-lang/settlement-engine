// @vitest-environment jsdom
/**
 * pressesCountedGallery.test.jsx - one press on a comment, on a shared settlement or on its card, one count, and the right code; one
 * that failed is counted as `failed`, one the page refused as `refused`, and one that only asks to sign in is not counted.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';

const h = vi.hoisted(() => ({ used: vi.fn(), rpc: vi.fn(), g: /** @type {any} */ ({}), state: /** @type {any} */ ({}), cover: vi.fn(), stop: vi.fn() }));
vi.mock('../../src/lib/usage.js', async (orig) => ({ ...(await orig()), usedTool: h.used }));
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: true, supabase: { rpc: h.rpc } }));
vi.mock('../../src/config/galleryCommentVotes.js', () => ({ GALLERY_COMMENT_VOTES_ON: true }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));
vi.mock('../../src/store/index.js', () => { const useStore = (sel) => sel(h.state); useStore.getState = () => h.state; useStore.subscribe = () => () => {}; return { useStore }; });
const handed = vi.hoisted(() => (names) => Object.fromEntries(names.map((n) => [n, (...a) => h.g[n](...a)])));
const OF_GALLERY = vi.hoisted(() => ['fetchGalleryComments', 'addGalleryComment', 'deleteGalleryComment', 'toggleGalleryVote', 'toggleGalleryReaction', 'reportGalleryDossier', 'fetchPublicGallery', 'fetchPublicDossier']);
const OF_REPLIES = vi.hoisted(() => ['replyToGalleryComment', 'fetchGalleryCommentReplies', 'pinGalleryComment', 'unpinGalleryComment', 'fetchGalleryCommentMentionNames']);
vi.mock('../../src/lib/gallery.js', async (orig) => ({ ...(await orig()), ...handed(OF_GALLERY) }));
vi.mock('../../src/lib/galleryCommentReplies.js', async (orig) => ({ ...(await orig()), ...handed(OF_REPLIES) }));
vi.mock('../../src/lib/imageUpload.js', () => ({ PICTURES_FULL: 'full', validateImageFile: () => ({ ok: true }), uploadGalleryCover: h.cover }));
vi.mock('../../src/components/gallery/ImageCropper.jsx', () => ({ default: ({ onCommit }) => <button type="button" onClick={() => onCommit(new Blob(['x']))}>Use this image</button> }));

const { default: GalleryComments } = await import('../../src/components/gallery/GalleryComments.jsx');
const { default: GalleryListCard } = await import('../../src/components/gallery/GalleryListCard.jsx');
const { default: CoverImageField } = await import('../../src/components/gallery/CoverImageField.jsx');
const { useGalleryCardVote } = await import('../../src/hooks/useGalleryCardVote.js');
const { useGalleryPageState } = await import('../../src/hooks/useGalleryPageState.js');

const no = () => Promise.reject(new Error('Failed to fetch'));
const settle = () => act(async () => { await new Promise((r) => setTimeout(r, 0)); });
const press = async (name) => { fireEvent.click(typeof name === 'string' || name instanceof RegExp ? screen.getAllByRole('button', { name })[0] : name); await settle(); };
const counted = (...codes) => expect(h.used.mock.calls).toEqual(codes.map((c) => c.split('.')));
const again = () => { cleanup(); h.used.mockClear(); };
const ITEM = { id: 'd1', slug: 's-1', name: 'Dunham', tier: 'town', netVotes: 1, viewCount: 2, commentCount: 3 };

beforeEach(() => {
  vi.clearAllMocks(); vi.spyOn(console, 'error').mockImplementation(() => {});
  for (const n of [...OF_GALLERY, ...OF_REPLIES]) h.g[n] = vi.fn(async () => ({}));
  h.g.fetchGalleryComments.mockResolvedValue([]); h.g.fetchGalleryCommentReplies.mockResolvedValue({ replies: [], nextAfter: null }); h.g.fetchGalleryCommentMentionNames.mockResolvedValue([]);
  h.g.fetchPublicGallery.mockResolvedValue({ items: [ITEM], total: 1, hasMore: false }); h.g.toggleGalleryVote.mockResolvedValue({ netVotes: 2, voted: true }); h.g.toggleGalleryReaction.mockResolvedValue({ counts: {}, mine: {} });
  h.rpc.mockResolvedValue({ data: [], error: null }); h.cover.mockResolvedValue({ url: 'new.jpg' });
  h.state = { auth: { user: { id: 'u1' } }, setAuthModalOpen: vi.fn(), savedSettlements: [] };
  Object.assign(navigator, { clipboard: { writeText: vi.fn(async () => {}) } });
  URL.createObjectURL = () => 'blob:x'; URL.revokeObjectURL = () => {};
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('comments', () => {
  const row = (id, extra = {}) => ({ id, moderated: false, body: `words of ${id}`, canDelete: false, authorLabel: 'Ann_Writes', createdAt: '2026-12-01T00:00:00Z', updatedAt: null, replyToId: null, threadId: null,
    isMaker: false, isPinned: false, likeCount: 0, replyCount: 0, answeringLabel: null, ...extra });
  const mount = async (rows = [], more = {}) => { h.g.fetchGalleryComments.mockResolvedValue(rows); render(<GalleryComments dossier={{ id: 'd1' }} auth={{ user: { id: 'u1' } }} onSignIn={vi.fn()} {...more} />); await settle(); };
  const write = async (words) => { await mount(); fireEvent.change(screen.getByPlaceholderText('Add a public comment'), { target: { value: words } }); await press(/^Post/); };
  test('posted, not posted, and refused by the page', async () => {
    await write('A fine town'); counted('comments.posted');
    again(); h.g.addGalleryComment.mockImplementation(no); await write('A fine town'); counted('comments.failed');
    again(); await write('fuck'); counted('comments.refused');
  });
  test('posted, where the list did not load again after it: still one count', async () => {
    await mount(); h.g.fetchGalleryComments.mockImplementation(no);
    fireEvent.change(screen.getByPlaceholderText('Add a public comment'), { target: { value: 'A fine town' } }); await press(/^Post/); counted('comments.posted');
  });
  test('answered, and not answered', async () => {
    const answer = async () => { await mount([row('c1')]); await press('Reply'); fireEvent.change(screen.getByPlaceholderText('Add a reply'), { target: { value: '@Ann_Writes yes' } }); await press('Post reply'); };
    await answer(); counted('comments.replied');
    again(); h.g.replyToGalleryComment.mockImplementation(no); await answer(); counted('comments.failed');
  });
  test('deleted, and not deleted', async () => {
    const remove = async () => { await mount([row('c1', { canDelete: true })]); await press('Delete'); await press('Delete comment'); };
    await remove(); counted('comments.deleted');
    again(); h.g.deleteGalleryComment.mockImplementation(no); await remove(); counted('comments.failed');
  });
  test('pinned, unpinned, and neither', async () => {
    await mount([row('c1')], { isMaker: true }); await press(/^Pin/); counted('comments.pinned');
    again(); await mount([row('c1', { isPinned: true })], { isMaker: true }); await press(/^Unpin/); counted('comments.unpinned');
    again(); h.g.pinGalleryComment.mockImplementation(no); await mount([row('c1')], { isMaker: true }); await press(/^Pin/); counted('comments.failed');
  });
  test('liked, and not liked; signed out the press asks to sign in and is not counted', async () => {
    await mount([row('c1')]); await press(/^Like/); counted('comments.liked');
    again(); await mount([row('c1')]); h.rpc.mockResolvedValue({ data: null, error: { message: 'no' } }); await press(/^Like/); counted('comments.failed');
    again(); await mount([row('c1')], { auth: { user: null } }); await press(/^Sign in to like/); counted();
  });
  test('reported, and not reported', async () => {
    const report = async (answer) => { await mount([row('c1')]); await press('Report'); h.rpc.mockResolvedValue(answer); await press('Send report'); };
    await report({ data: null, error: null }); counted('comments.reported');
    again(); await report({ data: null, error: { message: 'no' } }); counted('comments.failed');
  });
});

describe('a shared settlement and its card', () => {
  test('its link passed on from a card, and not', async () => {
    const card = () => render(<ul><GalleryListCard item={ITEM} onOpen={() => {}} onVote={() => {}} /></ul>);
    card(); await press(/^Share/); counted('shared_page.link_passed');
    again(); navigator.clipboard.writeText.mockImplementation(no); card(); await press(/^Share/); counted('shared_page.failed');
  });
  test('liked from a card of a collection, not liked, and signed out', async () => {
    const vote = async () => { const { result } = renderHook(() => useGalleryCardVote(() => {})); await act(async () => { await result.current.voteOn(ITEM); }); };
    await vote(); counted('shared_page.liked');
    again(); h.g.toggleGalleryVote.mockImplementation(no); await vote(); counted('shared_page.failed');
    again(); h.state.auth = { user: null }; await vote(); counted();
  });
  test('on the Gallery: liked, a phrase picked, reported, the filters cleared, and each that failed', async () => {
    const { result } = renderHook(() => useGalleryPageState()); await settle(); h.used.mockClear();
    const does = async (fn) => { h.used.mockClear(); await act(async () => { await fn(result.current); }); await settle(); };
    await does((s) => s.voteOn(ITEM)); counted('shared_page.liked');
    await does((s) => s.reactOn(ITEM, 'useful')); counted('shared_page.phrase_picked');
    await does((s) => s.reportOn(ITEM, 'other', 'words')); counted('shared_page.reported');
    await does((s) => s.clearFilters()); counted('gallery.filter');
    for (const n of ['toggleGalleryVote', 'toggleGalleryReaction', 'reportGalleryDossier']) h.g[n].mockImplementation(no);
    await does((s) => s.voteOn(ITEM)); counted('shared_page.failed');
    await does((s) => s.reactOn(ITEM, 'useful')); counted('shared_page.failed');
    await does((s) => s.reportOn(ITEM)); counted('shared_page.failed');
  });
  test('a cover image chosen, and one not uploaded', async () => {
    const pick = async () => {
      const { container } = render(<CoverImageField value="" onChange={() => {}} ownerId="o" settlementId="s" />);
      fireEvent.change(container.querySelector('input[type="file"]'), { target: { files: [new File(['x'], 'n.png', { type: 'image/png' })] } }); await settle(); await press('Use this image');
    };
    await pick(); counted('shared_page.cover_set');
    again(); h.cover.mockImplementation(no); await pick(); counted('shared_page.failed');
  });
});
