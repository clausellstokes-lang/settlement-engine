/** @vitest-environment jsdom */
/**
 * tests/ui/galleryMakerLinksComments.test.jsx: A COMMENT'S HEAD AND A REPLY'S HEAD NAME THEIR PERSON BY ONE LINK
 * (MAKERS 1, (d) and (e)). The commenter's public name is ONE link to `/gallery/by/<public name>`. A posted reply's
 * "Reply to {name}" names the replied-to person's public name alone by one link (the chair's ruling of Q2). Never a link: "A DM",
 * "Creator", a removed comment, an @name inside a comment's own words.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, act } from '@testing-library/react';

const fetchGalleryComments = vi.fn();
vi.mock('../../src/lib/supabase.js', () => ({ supabase: { rpc: vi.fn(async () => ({ data: [], error: null })) } }));
vi.mock('../../src/lib/gallery.js', () => ({
  fetchGalleryComments: (...a) => fetchGalleryComments(...a),
  addGalleryComment: vi.fn(),
  deleteGalleryComment: vi.fn(),
}));
vi.mock('../../src/lib/galleryCommentReplies.js', async (importOriginal) => ({
  ...(await importOriginal()),
  fetchGalleryCommentReplies: vi.fn(async () => []),
  fetchGalleryCommentMentionNames: vi.fn(async () => []),
}));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));

afterEach(() => { cleanup(); vi.clearAllMocks(); });

const row = (id, extra = {}) => ({
  id, moderated: false, body: `words of ${id}`, canDelete: false, authorLabel: 'Ann_Writes', createdAt: '2026-12-01T00:00:00Z',
  updatedAt: null, replyToId: null, threadId: null, isMaker: false, isPinned: false, likeCount: 0, replyCount: 0, answeringLabel: null, ...extra,
});
async function mount(rows) {
  fetchGalleryComments.mockResolvedValueOnce(rows);
  const GalleryComments = (await import('../../src/components/gallery/GalleryComments.jsx')).default;
  const v = render(<GalleryComments dossier={{ id: 'd1' }} auth={{ user: { id: 'u1' } }} onSignIn={vi.fn()} isMaker={false} />);
  await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
  return v;
}
const makerLinks = (root) => [...root.querySelectorAll('a[href^="/gallery/by/"]')].map((a) => [a.textContent, a.getAttribute('href')]);

describe('the heads of comments and replies', () => {
  test('a comment\'s head and a reply\'s head: the person\'s public name, one link each', async () => {
    const { container } = await mount([row('c1', { replyCount: 1 }), row('r1', { replyToId: 'c1', threadId: 'c1', authorLabel: 'Ben_Hill' })]);
    expect(screen.getByText('words of r1')).toBeTruthy();
    expect(makerLinks(container)).toEqual([['Ann_Writes', '/gallery/by/Ann_Writes'], ['Ben_Hill', '/gallery/by/Ben_Hill']]);
  });

  test('never a link: "A DM", "Creator", a removed comment, an @name in the words', async () => {
    const { container } = await mount([
      row('c1', { authorLabel: 'A DM', body: 'hello @Ben_Hill there' }),
      row('c2', { authorLabel: 'Creator' }),
      row('c3', { moderated: true, authorLabel: '' }),
      row('pr', { isPinned: true, replyToId: 'c2', threadId: 'c2', answeringLabel: null, authorLabel: 'A DM' }),
    ]);
    expect(screen.getByText('Removed by moderation.')).toBeTruthy();
    expect(screen.getByText('Reply to A DM')).toBeTruthy();
    expect(container.textContent).toContain('@Ben_Hill');
    expect(makerLinks(container)).toEqual([]); // anchored: the names and words are found on the lines above
  });

  // READER 1's rule: the head takes the served public name alone; a row with none and a display name shaped like one: no link
  test('a row with no public name and a display name shaped like one: no link', async () => {
    const { normalizeGalleryCommentRow } = await import('../../src/lib/galleryCommentReplies.js');
    const c = normalizeGalleryCommentRow({ id: 'c9', body: 'words of c9', author_label: '', display_name: 'Ashen_Quill', external_name: '', created_at: '2026-12-01T00:00:00Z' });
    const { container } = await mount([c]);
    expect(screen.getByText('words of c9')).toBeTruthy();
    expect(makerLinks(container)).toEqual([]); // anchored: the comment is found above
  });

  test('a posted reply\'s head: "Reply to" in words, the name alone a link; "A DM" none', async () => {
    const { container } = await mount([
      row('pr', { isPinned: true, replyToId: 'c1', threadId: 'c1', answeringLabel: 'Ben_Hill', authorLabel: 'Ann_Writes', body: 'the pinned reply' }),
      row('c1', { authorLabel: 'Ben_Hill', replyCount: 1 }),
    ]);
    const head = container.querySelector('.gv-comment__answering');
    expect(head.textContent).toBe('Reply to Ben_Hill');
    expect([...head.querySelectorAll('a')].map((a) => [a.textContent, a.getAttribute('href')])).toEqual([['Ben_Hill', '/gallery/by/Ben_Hill']]);
  });

  // READER 1's nit (the chair's (T)): a removed or moderated comment's or reply's head draws no link to a person's page even if a
  // name arrives with it (the server sends none today): the row keeps no name, and the head links none
  test('a removed comment and a removed reply that arrive with a name: no name kept, no link', async () => {
    const { normalizeGalleryCommentRow } = await import('../../src/lib/galleryCommentReplies.js');
    const removed = normalizeGalleryCommentRow({ id: 'c8', moderated: true, author_label: 'Ben_Hill', body: null, created_at: '2026-12-01T00:00:00Z' });
    const removedReply = normalizeGalleryCommentRow({ id: 'r8', moderated: true, author_label: 'Ben_Hill', reply_to_id: 'c1', thread_id: 'c1', created_at: '2026-12-01T00:00:00Z' });
    expect([removed.authorLabel, removedReply.authorLabel]).toEqual(['', '']);
    const { container } = await mount([row('c1', { replyCount: 1 }), removedReply, removed]);
    expect(screen.getAllByText('Removed by moderation.')).toHaveLength(2);
    expect(container.textContent).not.toContain('Ben_Hill'); // anchored: the two tombstones are found above
    expect(makerLinks(container)).toEqual([['Ann_Writes', '/gallery/by/Ann_Writes']]);
  });
});
