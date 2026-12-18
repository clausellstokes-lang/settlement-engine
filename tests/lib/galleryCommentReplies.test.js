/**
 * tests/lib/galleryCommentReplies.test.js: the client of migration 221 calls the right RPCs with the right arguments and
 * normalizes their rows fail-closed (COMMUNITY REPLIES 1, half R1). The rules themselves are pinned by
 * tests/security/galleryCommentReplies.pglite.test.js against the real SQL.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../../src/lib/supabase.js', () => ({
  supabase: { rpc: vi.fn(() => Promise.resolve({ data: [], error: null })) },
  isConfigured: true,
}));

const { supabase } = await import('../../src/lib/supabase.js');
const {
  replyToGalleryComment, fetchGalleryCommentMentionNames, listMyGalleryCommentNotices, normalizeGalleryCommentNotice,
  getMyGalleryCommentNoticeUnreadCount, markGalleryCommentNoticeRead, clearGalleryCommentNotice,
  fetchGalleryCommentPage, fetchGalleryCommentReplies, pinGalleryComment, unpinGalleryComment,
} = await import('../../src/lib/galleryCommentReplies.js');
const { fetchGalleryComments } = await import('../../src/lib/gallery.js');

const NOTICE = {
  id: 'n1', kind: 'reply', created_at: '2026-12-16T09:00:00Z', read_at: null,
  settlement_name: 'Harrowmere', settlement_slug: 'harrowmere-x1', author_label: 'BenOfTheHill', excerpt: '@Ann_Writes agreed.',
};

beforeEach(() => { supabase.rpc.mockReset(); });

describe('gallery comment replies: the client', () => {
  it('a reply goes to reply_gallery_comment with the answered comment and the words; the server error is the one thrown', async () => {
    supabase.rpc.mockResolvedValueOnce({ data: 'r1', error: null });
    await expect(replyToGalleryComment('c1', '@Ann_Writes agreed.')).resolves.toBe('r1');
    expect(supabase.rpc).toHaveBeenCalledWith('reply_gallery_comment', { target_comment_id: 'c1', reply_body: '@Ann_Writes agreed.' });
    supabase.rpc.mockResolvedValueOnce({ data: null, error: { message: 'Comment is not available' } });
    await expect(replyToGalleryComment('c1', 'x')).rejects.toThrow('Comment is not available');
  });

  it('the @ list keeps public names only, once each, and is empty on a failure', async () => {
    supabase.rpc.mockResolvedValueOnce({ data: [{ name: 'BenOfTheHill' }, { name: 'benofthehill' }, { name: 'A DM' }, { name: '' }, { name: 'QuietCartographer418' }], error: null });
    await expect(fetchGalleryCommentMentionNames('s1')).resolves.toEqual(['BenOfTheHill', 'QuietCartographer418']);
    expect(supabase.rpc).toHaveBeenCalledWith('list_gallery_comment_mention_names', { target_settlement_id: 's1' });
    supabase.rpc.mockResolvedValueOnce({ data: null, error: { message: 'x' } });
    await expect(fetchGalleryCommentMentionNames('s1')).resolves.toEqual([]);
  });

  it('notices: listed through the caller\'s own reader, normalized, and a row outside the shape dropped', async () => {
    supabase.rpc.mockResolvedValueOnce({ data: [NOTICE, { ...NOTICE, id: 'n2', kind: 'other' }, { ...NOTICE, id: 'n3', settlement_slug: '' }], error: null });
    const list = await listMyGalleryCommentNotices();
    expect(supabase.rpc).toHaveBeenCalledWith('list_my_gallery_comment_notices', { p_limit: 50 });
    expect(list).toEqual([{
      id: 'n1', kind: 'reply', settlementName: 'Harrowmere', settlementSlug: 'harrowmere-x1', authorLabel: 'BenOfTheHill',
      excerpt: '@Ann_Writes agreed.', createdAt: '2026-12-16T09:00:00Z', readAt: null,
    }]);
    expect(normalizeGalleryCommentNotice({ ...NOTICE, user_id: 'u1', email: 'x@y' })).toHaveProperty('id', 'n1');
    // anchored: the line above proves the same normalized notice carries its fields
    expect(normalizeGalleryCommentNotice({ ...NOTICE, user_id: 'u1', email: 'x@y' })).not.toHaveProperty('email');
    await expect(listMyGalleryCommentNotices({ limit: 101 })).rejects.toThrow();
  });

  it('the unread count, the mark and the clear call the caller\'s own RPCs', async () => {
    supabase.rpc.mockResolvedValueOnce({ data: 3, error: null });
    await expect(getMyGalleryCommentNoticeUnreadCount()).resolves.toBe(3);
    supabase.rpc.mockResolvedValueOnce({ data: -1, error: null });
    await expect(getMyGalleryCommentNoticeUnreadCount()).rejects.toThrow();
    supabase.rpc.mockResolvedValueOnce({ data: '2026-12-16T09:05:00Z', error: null });
    await expect(markGalleryCommentNoticeRead('n1')).resolves.toBe('2026-12-16T09:05:00Z');
    expect(supabase.rpc).toHaveBeenCalledWith('mark_gallery_comment_notice_read', { p_notice_id: 'n1' });
    supabase.rpc.mockResolvedValueOnce({ data: null, error: null });
    await clearGalleryCommentNotice('n1');
    expect(supabase.rpc).toHaveBeenCalledWith('clear_gallery_comment_notice', { p_notice_id: 'n1' });
    await expect(markGalleryCommentNoticeRead('')).rejects.toThrow();
    await expect(clearGalleryCommentNotice(' ')).rejects.toThrow();
  });

  it('a comment\'s row carries its thread and the maker\'s mark; a tombstone never the mark', async () => {
    supabase.rpc.mockResolvedValueOnce({ data: [
      { id: 'c1', body: 'Welcome.', author_label: 'QuietCartographer418', moderated: false, reply_to_id: null, thread_id: null, is_maker: true },
      { id: 'r1', body: 'Thanks.', author_label: 'BenOfTheHill', moderated: false, reply_to_id: 'c1', thread_id: 'c1', is_maker: false },
      { id: 'r2', body: null, author_label: null, moderated: true, reply_to_id: 'r1', thread_id: 'c1', is_maker: true },
    ], error: null });
    const rows = await fetchGalleryComments('s1');
    expect(rows.map(({ id, replyToId, threadId, isMaker }) => ({ id, replyToId, threadId, isMaker }))).toEqual([
      { id: 'c1', replyToId: null, threadId: null, isMaker: true },
      { id: 'r1', replyToId: 'c1', threadId: 'c1', isMaker: false },
      { id: 'r2', replyToId: 'r1', threadId: 'c1', isMaker: false },
    ]);
  });

  it('R1b: a page in an order after a cursor; the next cursor is the last unpinned top comment, none past a short page', async () => {
    const top = (id, likes, at, extra = {}) => ({ id, body: id, created_at: at, updated_at: at, can_delete: false, author_label: 'Ann_Writes',
      moderated: false, reply_to_id: null, thread_id: null, is_maker: false, is_pinned: false, like_count: likes, reply_count: 0, ...extra });
    const rows = [top('p', 0, '2026-12-01', { is_pinned: true })];
    for (let i = 0; i < 20; i += 1) rows.push(top(`c${i}`, 20 - i, `2026-12-02T00:00:${String(i).padStart(2, '0')}Z`));
    rows.push({ ...top('r1', 1, '2026-12-03'), reply_to_id: 'c0', thread_id: 'c0', reply_count: null });
    supabase.rpc.mockResolvedValueOnce({ data: rows, error: null });
    const first = await fetchGalleryCommentPage('s1');
    expect(supabase.rpc).toHaveBeenCalledWith('list_gallery_comments', {
      target_settlement_id: 's1', p_order: 'top', p_after_likes: null, p_after_created_at: null, p_after_id: null,
    });
    expect(first.comments[0]).toMatchObject({ id: 'p', isPinned: true, likeCount: 0, replyCount: 0 });
    expect(first.comments[0].answeringLabel).toBeNull();
    const head = { ...rows[0], id: 'pr', reply_to_id: 'c0', thread_id: 'c0', answering_label: 'BenOfTheHill', reply_count: null };
    supabase.rpc.mockResolvedValueOnce({ data: [head], error: null });
    expect((await fetchGalleryCommentPage('s1')).comments[0]).toMatchObject({ id: 'pr', isPinned: true, answeringLabel: 'BenOfTheHill' });
    expect(first.comments.at(-1)).toMatchObject({ id: 'r1', replyToId: 'c0', threadId: 'c0', replyCount: null });
    expect(first.nextAfter).toEqual({ likeCount: 1, createdAt: '2026-12-02T00:00:19Z', id: 'c19' });
    supabase.rpc.mockResolvedValueOnce({ data: [top('c20', 0, '2026-12-01')], error: null });
    const second = await fetchGalleryCommentPage('s1', { order: 'newest', after: first.nextAfter });
    expect(supabase.rpc).toHaveBeenLastCalledWith('list_gallery_comments', {
      target_settlement_id: 's1', p_order: 'newest', p_after_likes: 1, p_after_created_at: '2026-12-02T00:00:19Z', p_after_id: 'c19',
    });
    expect(second.nextAfter).toBeNull();
    // the pin is not counted in the page: a pin and 19 top comments is a short page
    supabase.rpc.mockResolvedValueOnce({ data: rows.slice(0, 20), error: null });
    expect((await fetchGalleryCommentPage('s1')).nextAfter).toBeNull();
    await expect(fetchGalleryCommentPage('s1', { order: 'loudest' })).rejects.toThrow();
  });

  it('R1b: further replies 20 at a time after a cursor; the pin and the unpin call their RPCs', async () => {
    const rep = (i) => ({ id: `r${i}`, body: 'x', created_at: `2026-12-02T00:00:${String(i).padStart(2, '0')}Z`, author_label: 'A DM',
      moderated: false, reply_to_id: 'c1', thread_id: 'c1', is_maker: false, is_pinned: false, like_count: 0, reply_count: null });
    supabase.rpc.mockResolvedValueOnce({ data: Array.from({ length: 20 }, (_, i) => rep(i)), error: null });
    const more = await fetchGalleryCommentReplies('c1', { createdAt: '2026-12-01T00:00:00Z', id: 'r0' });
    expect(supabase.rpc).toHaveBeenCalledWith('list_gallery_comment_replies', {
      target_comment_id: 'c1', p_after_created_at: '2026-12-01T00:00:00Z', p_after_id: 'r0',
    });
    expect(more.replies).toHaveLength(20);
    expect(more.nextAfter).toEqual({ createdAt: '2026-12-02T00:00:19Z', id: 'r19' });
    supabase.rpc.mockResolvedValueOnce({ data: [rep(0)], error: null });
    expect((await fetchGalleryCommentReplies('c1', more.nextAfter)).nextAfter).toBeNull();
    supabase.rpc.mockResolvedValueOnce({ data: null, error: null });
    await pinGalleryComment('c1');
    expect(supabase.rpc).toHaveBeenLastCalledWith('pin_gallery_comment', { target_comment_id: 'c1' });
    supabase.rpc.mockResolvedValueOnce({ data: null, error: null });
    await unpinGalleryComment('c1');
    expect(supabase.rpc).toHaveBeenLastCalledWith('unpin_gallery_comment', { target_comment_id: 'c1' });
    supabase.rpc.mockResolvedValueOnce({ data: null, error: { message: 'Comment is not available' } });
    await expect(pinGalleryComment('c2')).rejects.toThrow('Comment is not available');
  });
});
