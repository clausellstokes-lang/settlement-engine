/** @vitest-environment jsdom */
/**
 * tests/ui/galleryCommentVotesSwitch.test.jsx: A GALLERY COMMENT'S UP VOTE STANDS BEHIND ITS ONE SWITCH (GALLERY VISITOR 1, unit
 * 2; src/config/galleryCommentVotes.js; migration 218 written and never applied by a seat).
 *
 * OFF (as it ships until the owner applies the migration): no comment draws an arrow or a count and no vote is read or written,
 * so nothing promises a vote that cannot be stored. ON: each live comment carries one up arrow and its count (no down vote), a
 * press toggles the reader's vote through the migration's own function, and a signed-out press opens the sign-in pop-up by the
 * host's press; a tombstone carries no vote.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, act } from '@testing-library/react';

const fetchGalleryComments = vi.fn();
const rpc = vi.fn();
vi.mock('../../src/lib/supabase.js', () => ({ supabase: { rpc: (...a) => rpc(...a) } }));
vi.mock('../../src/lib/gallery.js', () => ({
  fetchGalleryComments: (...a) => fetchGalleryComments(...a),
  addGalleryComment: vi.fn(),
  deleteGalleryComment: vi.fn(),
}));

afterEach(() => { cleanup(); vi.clearAllMocks(); vi.resetModules(); vi.doUnmock('../../src/config/galleryCommentVotes.js'); });

const ROWS = [
  { id: 'c1', moderated: true, body: '', canDelete: false, authorLabel: '', createdAt: '2026-07-01T00:00:00Z' },
  { id: 'c2', moderated: false, body: 'A fine dossier.', canDelete: false, authorLabel: 'A DM', createdAt: '2026-07-02T00:00:00Z' },
];
async function mount({ on, auth = { user: { id: 'u1' } }, onSignIn = vi.fn() }) {
  if (on !== undefined) vi.doMock('../../src/config/galleryCommentVotes.js', () => ({ GALLERY_COMMENT_VOTES_ON: on }));
  fetchGalleryComments.mockResolvedValue(ROWS);
  const GalleryComments = (await import('../../src/components/gallery/GalleryComments.jsx')).default;
  const v = render(<GalleryComments dossier={{ id: 'd1' }} auth={auth} onSignIn={onSignIn} />);
  await screen.findByText('A fine dossier.');
  await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
  return v;
}
const voteCalls = () => rpc.mock.calls.filter(([name]) => /comment_vote/.test(name));

describe('a comment\'s up vote stands behind its one switch', () => {
  test('the switch ships OFF', async () => {
    const { GALLERY_COMMENT_VOTES_ON } = await import('../../src/config/galleryCommentVotes.js');
    expect(GALLERY_COMMENT_VOTES_ON).toBe(false);
  });

  test('off: no arrow, no count, and no vote read or written', async () => {
    const c = await mount({});
    expect(c.container.querySelector('.gv-comment__vote')).toBeNull();
    expect(voteCalls()).toEqual([]);
  });

  test('on: one thumbs-up mark and its count on each live comment; a tombstone carries none; no down vote', async () => {
    rpc.mockImplementation(async (name) => (name === 'get_gallery_comment_votes' ? { data: [{ comment_id: 'c2', vote_count: 3, voted: false }], error: null } : { data: null, error: null }));
    const c = await mount({ on: true });
    expect(rpc).toHaveBeenCalledWith('get_gallery_comment_votes', { target_settlement_id: 'd1' });
    const marks = c.container.querySelectorAll('.gv-comment__vote');
    expect(marks.length).toBe(1);
    expect(marks[0].textContent).toBe('3');
    // the like's mark: the shared thumbs-up ink mark, unspoken
    expect(marks[0].querySelector('.sf-ink-mark.sf-ink-mark--thumb').getAttribute('aria-hidden')).toBe('true');
    // anchored: the like's mark is asserted in this container above, its count '3'
    expect(c.container.textContent).not.toMatch(/▾|down/i);
  });

  test('on, signed in: a press votes and a second takes it back, through the migration\'s own function', async () => {
    let voted = false;
    rpc.mockImplementation(async (name, args) => {
      if (name === 'get_gallery_comment_votes') return { data: [], error: null };
      voted = !voted;
      expect(args).toEqual({ target_comment_id: 'c2' });
      return { data: [{ vote_count: voted ? 1 : 0, voted }], error: null };
    });
    const c = await mount({ on: true });
    const press = () => c.container.querySelector('.gv-comment__vote .lk-act__press');
    await act(async () => { fireEvent.click(press()); });
    expect(press().getAttribute('aria-pressed')).toBe('true');
    expect(c.container.querySelector('.gv-comment__vote').textContent).toBe('1');
    await act(async () => { fireEvent.click(press()); });
    expect(press().getAttribute('aria-pressed')).toBe('false');
    expect(voteCalls().filter(([n]) => n === 'toggle_gallery_comment_vote').length).toBe(2);
  });

  test('on, signed out: the press opens the sign-in pop-up by the host\'s press and writes nothing', async () => {
    rpc.mockResolvedValue({ data: [], error: null });
    const onSignIn = vi.fn();
    const c = await mount({ on: true, auth: null, onSignIn });
    await act(async () => { fireEvent.click(c.container.querySelector('.gv-comment__vote .lk-act__press')); });
    expect(onSignIn).toHaveBeenCalledTimes(1);
    expect(voteCalls().filter(([n]) => n === 'toggle_gallery_comment_vote')).toEqual([]);
  });
});
