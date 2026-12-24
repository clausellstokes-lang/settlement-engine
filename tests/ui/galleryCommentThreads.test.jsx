/** @vitest-environment jsdom */
/**
 * tests/ui/galleryCommentThreads.test.jsx: R2 of COMMUNITY REPLIES 1, the page half of replies, @names, the order, the pin and the
 * pages (the chair's ruling of 08:35 UTC on 2026-12-16, its orders of 09:25, 09:35 and 10:03, and the word table approved at
 * 10:44 UTC). The server's rules are pinned by tests/security/galleryCommentReplies.pglite.test.js; this file pins what the page
 * draws and which call each press makes.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, act, within } from '@testing-library/react';

const fetchGalleryComments = vi.fn();
const replyToGalleryComment = vi.fn();
const fetchGalleryCommentReplies = vi.fn();
const pinGalleryComment = vi.fn();
const unpinGalleryComment = vi.fn();
const fetchGalleryCommentMentionNames = vi.fn();
const MOBILE = vi.hoisted(() => ({ on: false }));
vi.mock('../../src/lib/supabase.js', () => ({ supabase: { rpc: vi.fn(async () => ({ data: [], error: null })) } }));
vi.mock('../../src/lib/gallery.js', () => ({
  fetchGalleryComments: (...a) => fetchGalleryComments(...a),
  addGalleryComment: vi.fn(),
  deleteGalleryComment: vi.fn(),
}));
vi.mock('../../src/lib/galleryCommentReplies.js', async (importOriginal) => ({
  ...(await importOriginal()),
  replyToGalleryComment: (...a) => replyToGalleryComment(...a),
  fetchGalleryCommentReplies: (...a) => fetchGalleryCommentReplies(...a),
  pinGalleryComment: (...a) => pinGalleryComment(...a),
  unpinGalleryComment: (...a) => unpinGalleryComment(...a),
  fetchGalleryCommentMentionNames: (...a) => fetchGalleryCommentMentionNames(...a),
}));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => MOBILE.on }));

afterEach(() => { cleanup(); vi.clearAllMocks(); MOBILE.on = false; });

const row = (id, extra = {}) => ({
  id, moderated: false, body: `words of ${id}`, canDelete: false, authorLabel: 'Ann_Writes', createdAt: `2026-12-0${(id.length % 9) + 1}T00:00:00Z`,
  updatedAt: null, replyToId: null, threadId: null, isMaker: false, isPinned: false, likeCount: 0, replyCount: 0, answeringLabel: null, ...extra,
});

async function mount(rows, { auth = { user: { id: 'u1' } }, isMaker = false, dossier = { id: 'd1' } } = {}) {
  fetchGalleryComments.mockResolvedValueOnce(rows);
  const GalleryComments = (await import('../../src/components/gallery/GalleryComments.jsx')).default;
  const v = render(<GalleryComments dossier={dossier} auth={auth} onSignIn={vi.fn()} isMaker={isMaker} />);
  await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
  return v;
}

describe('R2: the threads, the order, the pin and the pages on the page', () => {
  test('the first page asks for "top"; while likes are off no order is offered', async () => {
    await mount([row('c1')]);
    expect(fetchGalleryComments).toHaveBeenCalledWith('d1', { order: 'top', after: null });
    expect(screen.queryByText('Top')).toBeNull();
    expect(screen.queryByText('Newest')).toBeNull();
  });

  test('replies stand under their comment, in a list named for it', async () => {
    await mount([row('c1', { replyCount: 1 }), row('r1', { replyToId: 'c1', threadId: 'c1', authorLabel: 'BenOfTheHill' })]);
    const thread = screen.getByRole('list', { name: 'Replies to Ann_Writes' });
    expect(within(thread).getByText('words of r1')).toBeTruthy();
    expect(thread.closest('li').textContent).toContain('words of c1');
  });

  test('the MAKER mark stands beside the maker\'s name only', async () => {
    await mount([row('c1', { isMaker: true, authorLabel: 'QuietCartographer418' }), row('c2')]);
    const marks = screen.getAllByText('Maker');
    expect(marks).toHaveLength(1);
    expect(marks[0].closest('article').textContent).toContain('words of c1');
  });

  test('a pinned comment is headed "Pinned"; a pinned reply "Pinned" and "Reply to {name}", and stays in its thread', async () => {
    await mount([
      row('pr', { isPinned: true, replyToId: 'c1', threadId: 'c1', answeringLabel: 'BenOfTheHill', body: 'the pinned reply' }),
      row('c1', { authorLabel: 'BenOfTheHill', replyCount: 1 }),
      row('pr', { replyToId: 'c1', threadId: 'c1', body: 'the pinned reply' }),
    ]);
    expect(screen.getByText('Pinned')).toBeTruthy();
    // RE-AIMED (MAKERS 1, the chair's named re-aim of STOP-1, 2026-12-21): the head span's whole text, the words unchanged, and the
    // replied-to name one link to that person's settlements
    const answering = document.querySelector('.gv-comment__answering');
    expect(answering.textContent).toBe('Reply to BenOfTheHill');
    expect([...answering.querySelectorAll('a')].map((a) => [a.textContent, a.getAttribute('href')])).toEqual([['BenOfTheHill', '/gallery/by/BenOfTheHill']]);
    expect(screen.getAllByText('the pinned reply')).toHaveLength(2);
    expect(within(screen.getByRole('list', { name: 'Replies to BenOfTheHill' })).getByText('the pinned reply')).toBeTruthy();
  });

  test('Reply opens a line that starts with the @name of the one answered, and posts the reply', async () => {
    replyToGalleryComment.mockResolvedValue('r9');
    fetchGalleryCommentReplies.mockResolvedValue({ replies: [], nextAfter: null });
    await mount([row('c1')]);
    fireEvent.click(screen.getByRole('button', { name: 'Reply' }));
    const line = screen.getByPlaceholderText('Add a reply');
    expect(line.value).toBe('@Ann_Writes ');
    // the line takes the keyboard with its caret after the @name, so what is typed follows it (seen in the pictures of 11:15 UTC)
    expect(document.activeElement).toBe(line);
    expect(line.selectionStart).toBe(line.value.length);
    fireEvent.change(line, { target: { value: '@Ann_Writes agreed' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Post reply' })); });
    expect(replyToGalleryComment).toHaveBeenCalledWith('c1', '@Ann_Writes agreed');
  });

  test('a reply refused by a pause names its ticket, and what was written stands (263)', async () => {
    const words = "You can't comment until your ticket SF-000123 is resolved. It's in your account, under \u201cSupport\u201d.";
    replyToGalleryComment.mockRejectedValueOnce(new Error(words));
    await mount([row('c1')]);
    fireEvent.click(screen.getByRole('button', { name: 'Reply' }));
    fireEvent.change(screen.getByPlaceholderText('Add a reply'), { target: { value: '@Ann_Writes agreed' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Post reply' })); });
    expect(screen.getByRole('alert').textContent).toBe('You cannot comment until your ticket SF-000123 is resolved. It is in Account, under “Support”.');
    expect(screen.getByPlaceholderText('Add a reply').value).toBe('@Ann_Writes agreed');
  });

  test('a commenter shown as "A DM" can be answered but not named; Cancel closes the line', async () => {
    await mount([row('c1', { authorLabel: 'A DM' })]);
    fireEvent.click(screen.getByRole('button', { name: 'Reply' }));
    expect(screen.getByPlaceholderText('Add a reply').value).toBe('');
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByPlaceholderText('Add a reply')).toBeNull();
  });

  test('signed out, Reply opens the sign-in pop-up by the host\'s press', async () => {
    fetchGalleryComments.mockResolvedValueOnce([row('c1')]);
    const onSignIn = vi.fn();
    const GalleryComments = (await import('../../src/components/gallery/GalleryComments.jsx')).default;
    render(<GalleryComments dossier={{ id: 'd1' }} auth={null} onSignIn={onSignIn} />);
    await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
    fireEvent.click(screen.getByRole('button', { name: 'Reply' }));
    expect(onSignIn).toHaveBeenCalled();
    expect(screen.queryByPlaceholderText('Add a reply')).toBeNull();
  });

  test('Pin and Unpin are the maker\'s alone', async () => {
    pinGalleryComment.mockResolvedValue(undefined);
    fetchGalleryComments.mockResolvedValue([row('c1')]);
    await mount([row('c1')]);
    expect(screen.queryByRole('button', { name: 'Pin' })).toBeNull();
    cleanup();
    fetchGalleryComments.mockResolvedValue([row('c1'), row('c2', { isPinned: true })]);
    await mount([row('c1'), row('c2', { isPinned: true })], { isMaker: true });
    await act(async () => { fireEvent.click(screen.getAllByRole('button', { name: 'Pin' })[0]); });
    expect(pinGalleryComment).toHaveBeenCalledWith('c1');
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Unpin' })); });
    expect(unpinGalleryComment).toHaveBeenCalledWith('c2');
  });

  test('"Show more comments" loads the next page after the last unpinned top comment', async () => {
    const page = [row('p0', { isPinned: true })];
    for (let i = 0; i < 20; i += 1) page.push(row(`c${i}`, { likeCount: 20 - i, createdAt: `2026-12-02T00:00:${String(i).padStart(2, '0')}Z` }));
    await mount(page);
    fetchGalleryComments.mockResolvedValueOnce([row('c20', { body: 'the next page' })]);
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Show more comments' })); });
    expect(fetchGalleryComments).toHaveBeenLastCalledWith('d1', { order: 'top', after: { likeCount: 1, createdAt: '2026-12-02T00:00:19Z', id: 'c19' } });
    expect(screen.getByText('the next page')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Show more comments' })).toBeNull();
  });

  test('"Show more replies" loads a thread\'s further replies after the last one shown', async () => {
    await mount([row('c1', { replyCount: 2 }), row('r1', { replyToId: 'c1', threadId: 'c1', createdAt: '2026-12-03T00:00:00Z' })]);
    fetchGalleryCommentReplies.mockResolvedValueOnce({ replies: [row('r2', { replyToId: 'c1', threadId: 'c1', body: 'a later reply' })], nextAfter: null });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Show more replies' })); });
    expect(fetchGalleryCommentReplies).toHaveBeenCalledWith('c1', { createdAt: '2026-12-03T00:00:00Z', id: 'r1' });
    expect(screen.getByText('a later reply')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Show more replies' })).toBeNull();
  });

  test('typing @ offers the names of the page by public name; choosing one writes it into the line', async () => {
    fetchGalleryCommentMentionNames.mockResolvedValue(['BenOfTheHill', 'QuietCartographer418']);
    await mount([row('c1')]);
    const line = screen.getByPlaceholderText('Add a public comment');
    await act(async () => { fireEvent.change(line, { target: { value: 'hello @Be', selectionStart: 9, selectionEnd: 9 } }); });
    expect(fetchGalleryCommentMentionNames).toHaveBeenCalledWith('d1');
    const list = screen.getByRole('listbox', { name: 'People you can mention' });
    expect(within(list).getAllByRole('option').map((o) => o.textContent)).toEqual(['BenOfTheHill']);
    fireEvent.mouseDown(within(list).getByRole('option', { name: 'BenOfTheHill' }));
    expect(line.value).toBe('hello @BenOfTheHill ');
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  test('the heading counts comments and replies together, by the stored count', async () => {
    const v = await mount([row('c1', { replyCount: 3 })], { dossier: { id: 'd1', commentCount: 4 } });
    expect(v.container.querySelector('.gv-comments__count').textContent).toBe('4');
  });

  test('on a phone, Like, Reply and Report stand under the words, in that order', async () => {
    MOBILE.on = true;
    const v = await mount([row('c1')]);
    const foot = v.container.querySelector('.gv-comment__foot');
    const words = [...foot.querySelectorAll('button')].map((b) => b.textContent);
    expect(words.slice(-2)).toEqual(['Reply', 'Report']);
  });

  test('(c2) a pin or an unpin that fails says so in its own words', async () => {
    pinGalleryComment.mockRejectedValueOnce(new Error(''));
    unpinGalleryComment.mockRejectedValueOnce(new Error(''));
    await mount([row('c1'), row('c2', { isPinned: true })], { isMaker: true });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Pin' })); });
    expect(screen.getByRole('alert').textContent).toBe('The comment was not pinned. Try again.');
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Unpin' })); });
    expect(screen.getByRole('alert').textContent).toBe('The comment is still pinned. Try again.');
  });
});
