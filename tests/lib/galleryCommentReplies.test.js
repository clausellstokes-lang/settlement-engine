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
});
