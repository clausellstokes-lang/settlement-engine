/** @vitest-environment jsdom */
/**
 * A SETTLEMENT'S OWN PAGE IN THE GALLERY SAYS WHAT IS SO (NEW WORDS 3, the second pass's rows 115 to 125, 135 to 137 and 150):
 * the tab carries the settlement's name, one view is one, a share is said as it was made; a comments' read that failed is no
 * empty list and its press stays; a posted reply is never told as lost; each line stands beside what it is about.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

const H = vi.hoisted(() => ({ page: vi.fn(), replies: vi.fn(), reply: vi.fn(), pin: vi.fn(), del: vi.fn(), rpc: vi.fn(), rail: null, bar: null, state: { savedSettlements: [], setAuthModalOpen: vi.fn() } }));
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: true, supabase: { rpc: (...a) => H.rpc(...a) } }));
vi.mock('../../src/lib/galleryCommentReplies.js', async (orig) => ({
  ...(await orig()), fetchGalleryCommentPage: H.page, fetchGalleryCommentReplies: H.replies, replyToGalleryComment: H.reply,
  pinGalleryComment: H.pin, unpinGalleryComment: H.pin, fetchGalleryCommentMentionNames: async () => [],
}));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));
vi.mock('../../src/hooks/useRoute.js', () => ({ navigate: vi.fn() }));
vi.mock('../../src/store/index.js', () => ({ useStore: (selector) => selector(H.state) }));
vi.mock('../../src/components/PublicDossierView.jsx', () => ({ default: ({ rail, barVisit }) => { H.rail = rail; H.bar = barVisit; return <div data-testid="page" />; } }));

const { default: GalleryComments } = await import('../../src/components/gallery/GalleryComments.jsx');
const { default: GalleryDetail } = await import('../../src/components/gallery/GalleryDetail.jsx');
const { makerCommunityPages } = await import('../../src/components/gallery/MakerCommunity.jsx');
const { applyDocumentHead } = await import('../../src/lib/seo.js');

const ME = { user: { id: 'u1' } };
const row = (id, over = {}) => ({ id, moderated: false, body: `words of ${id}`, canDelete: false, authorLabel: 'Ann_Writes', createdAt: '2026-12-01T00:00:00Z', replyToId: null, threadId: null, isMaker: false, isPinned: false, replyCount: 0, ...over });
const page = (rows) => ({ comments: rows });
const mount = async (props = {}) => {
  const view = render(<GalleryComments dossier={{ id: 'd1' }} auth={ME} onSignIn={() => {}} {...props} />);
  await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
  return view;
};
const press = async (name, scope = screen) => act(async () => { fireEvent.click(scope.getByRole('button', { name })); });
const rowOf = (words) => screen.getByText(words).closest('li');

beforeEach(() => { vi.spyOn(console, 'error').mockImplementation(() => {}); H.rpc.mockResolvedValue({ data: [], error: null }); });
afterEach(() => { cleanup(); vi.clearAllMocks(); H.page.mockReset(); vi.restoreAllMocks(); });

describe('the comments', () => {
  test('a failed read is no empty list (row 119); nobody having written keeps its line and prints no zero (row 135)', async () => {
    H.page.mockRejectedValueOnce(new Error('raw'));
    await mount();
    expect(screen.getByRole('alert').textContent).toBe('Comments did not load. Reload the page.');
    expect(screen.queryByText('No comments yet.')).toBeNull();
    cleanup();
    H.page.mockResolvedValueOnce(page([]));
    const { container } = await mount();
    expect(screen.getByText('No comments yet.')).toBeTruthy();
    expect(container.querySelector('.gv-comments__head').textContent).toBe('Comments');
  });

  test('a next page that failed keeps its press and says so beside it (row 120)', async () => {
    const twenty = Array.from({ length: 20 }, (_, i) => row(`c${i}`));
    H.page.mockResolvedValueOnce(page(twenty)).mockRejectedValueOnce(new Error('raw')).mockResolvedValueOnce(page([row('c20')]));
    await mount();
    await press('Show more comments');
    expect(screen.getByRole('alert').textContent).toBe('More comments did not load. Try again.');
    expect(screen.getByRole('alert').closest('.gv-comments__more')).toBeTruthy();
    await press('Show more comments');
    expect(screen.getByText('words of c20')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  test('"Show more replies" that failed says so under its own thread (row 120)', async () => {
    H.page.mockResolvedValueOnce(page([row('c1', { replyCount: 3 }), row('c2')]));
    H.replies.mockRejectedValueOnce(new Error('raw'));
    await mount();
    await press('Show more replies');
    expect(within(rowOf('words of c1')).getByRole('alert').textContent).toBe('More comments did not load. Try again.');
  });

  test('a reply posted whose thread cannot be read again is told as posted; one that was not, beside its line (rows 124 and 137)', async () => {
    H.page.mockResolvedValue(page([row('c1'), row('c2')]));
    H.reply.mockResolvedValueOnce('r9').mockRejectedValueOnce(new Error('raw'));
    H.replies.mockRejectedValueOnce(new Error('raw'));
    await mount();
    const write = async () => {
      await press('Reply', within(rowOf('words of c2')));
      fireEvent.change(screen.getByPlaceholderText('Add a reply'), { target: { value: 'an answer' } });
      await press('Post reply');
    };
    await write();
    expect(within(rowOf('words of c2')).getByRole('status').textContent).toBe('Your reply was posted. Reload the page to see it.');
    expect(screen.queryByRole('alert')).toBeNull();
    await write();
    const alert = within(rowOf('words of c2')).getByRole('alert');
    expect(alert.textContent).toBe('The reply was not posted. Try again.');
    expect(alert.closest('.gv-comments__write--reply')).toBeTruthy();
  });

  test('a pin that failed is told in its own comment (row 137)', async () => {
    H.page.mockResolvedValueOnce(page([row('c1'), row('c2')]));
    H.pin.mockRejectedValueOnce(new Error('raw'));
    await mount({ isMaker: true });
    await press('Pin', within(rowOf('words of c2')));
    expect(within(rowOf('words of c2')).getByRole('alert')).toBeTruthy();
    expect(within(rowOf('words of c1')).queryByRole('alert')).toBeNull();
  });

  test('a sent report says so under its comment (row 125), and no one reports their own (row 136)', async () => {
    H.page.mockResolvedValueOnce(page([row('c1'), row('c2', { canDelete: true })]));
    await mount();
    expect(within(rowOf('words of c2')).queryByRole('button', { name: 'Report' })).toBeNull();
    await press('Report', within(rowOf('words of c1')));
    await press('Send report');
    expect(within(rowOf('words of c1')).getByRole('status').textContent).toBe('Report sent.');
  });

  test('the question before a delete names the replies, and the count falls by them (row 123)', async () => {
    H.page.mockResolvedValue(page([row('c1', { canDelete: true, replyCount: 2 }), row('c2', { canDelete: true })]));
    const onCountChange = vi.fn();
    await mount({ dossier: { id: 'd1', commentCount: 4 }, onCountChange });
    await press('Delete', within(rowOf('words of c2')));
    expect(screen.getByText('This removes the comment for every reader. It cannot be undone.')).toBeTruthy();
    await press('Cancel', within(rowOf('words of c2')));
    await press('Delete', within(rowOf('words of c1')));
    expect(screen.getByText('This removes the comment and its replies for every reader. It cannot be undone.')).toBeTruthy();
    await press('Delete comment');
    expect(onCountChange).toHaveBeenLastCalledWith(1);
  });

  test('on a settlement that is not in the Gallery one sentence stands for the field (row 150)', async () => {
    H.page.mockResolvedValue(page([]));
    const show = async (save) => {
      const tab = makerCommunityPages({ save, saveId: 's1', auth: ME }).find((p) => p.id === 'community_comments');
      const view = render(tab.node);
      await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
      return view.container;
    };
    // RE-AIMED (MERGE 2, row 234 over row 150): the sentence stands alone, with no head over it and no field
    const shut = await show({ id: 's1', user_id: 'u1', is_public: false });
    expect(shut.textContent).toBe('Once this settlement is in the Gallery, readers can comment here.');
    expect(shut.querySelector('#maker-comments-part')).toBeNull();
    cleanup();
    const open = (await show({ id: 's1', user_id: 'u1', is_public: true, public_slug: 's' })).querySelector('#maker-comments-part');
    expect(within(open).getByRole('button', { name: 'Post comment' })).toBeTruthy();
    expect(open.textContent).toContain('No comments yet.');
  });
});

describe('the settlement\'s page', () => {
  const dossier = { id: 'd1', slug: 's', name: 'Fen Hollow', viewCount: 1, settlement: { name: 'Fen Hollow' }, reactionState: {}, voteState: {} };
  const show = async (props) => { H.page.mockResolvedValue(page([])); const v = render(<GalleryDetail dossier={dossier} auth={ME} {...props} />); await act(async () => { await new Promise((r) => setTimeout(r, 0)); }); return v; };
  const line = (id) => { const a = H.rail.visit.acts.find((x) => x.id === id); return a ? render(a.node).container.textContent : null; };

  test('the tab carries its name through a second run of the route\'s head, and "unavailable" where it does not open (row 115)', async () => {
    applyDocumentHead('gallery', { slug: 's' });
    await show();
    applyDocumentHead('gallery', { slug: 's' });
    expect(document.title).toBe('Fen Hollow \u00B7 SettlementForge');
    cleanup();
    render(<GalleryDetail dossier={null} error="x" auth={ME} />);
    applyDocumentHead('gallery', { slug: 's' });
    expect(document.title).toBe('This settlement is unavailable \u00B7 SettlementForge');
  });

  test('Like rests for a signed-in reader until their own like is known, and is free for a visitor and where the read failed', async () => {
    const off = () => H.rail.visit.acts.find((/** @type {any} */ x) => x.id === 'gv-vote').disabled;
    for (const [voteState, auth, rests] of /** @type {const} */ ([[null, ME, true], [null, {}, false], [{ netVotes: 1, voted: false }, ME, false]])) {
      await show({ dossier: { ...dossier, voteState }, auth });
      expect(off(), JSON.stringify([voteState, auth])).toBe(rests);
      cleanup();
    }
  });

  test('one view is one (row 118)', async () => { await show(); expect(H.bar.end).toContain('1 view'); });

  test('a share through the device\'s own sheet says "Shared", a copied link "Link copied" (row 117)', async () => {
    const shareWith = async (nav) => {
      vi.stubGlobal('navigator', nav);
      await show();
      await act(async () => { await H.rail.visit.acts.find((a) => a.id === 'gv-copy').onAction(); });
      const said = H.rail.visit.acts.find((a) => a.id === 'gv-copy').state;
      vi.unstubAllGlobals(); cleanup();
      return said;
    };
    expect(await shareWith({ share: async () => {} })).toBe('Shared');
    expect(await shareWith({ clipboard: { writeText: async () => {} } })).toBe('Link copied');
  });

  test('a line stands under the press it is about, and never at the page\'s head (rows 137 and 140)', async () => {
    const { container } = await show({ actionError: 'Your like was not saved. Try again.', actionAt: 'like' });
    const ids = H.rail.visit.acts.map((a) => a.id);
    expect(ids.indexOf('gv-said-like')).toBe(ids.indexOf('gv-vote') + 1);
    expect(line('gv-said-like')).toBe('Your like was not saved. Try again.');
    expect(within(container).queryByRole('alert')).toBeNull();
    cleanup();
    await waitFor(() => expect(H.rail).toBeTruthy());
    await show({ actionNotice: 'Report sent.', actionAt: 'report' });
    expect(line('gv-said-report')).toBe('Report sent.');
  });
});
