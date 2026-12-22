/** @vitest-environment jsdom */
/**
 * galleryReportUnfoldsInPlace.test.jsx: POP-UPS 10, (g) (the chair's order of 2026-12-21: the sign-in is the one pop-up the
 * site keeps). The gallery's Report form (`gallery/GalleryComments.jsx`) was drawn absolute over the page in its own box. It
 * unfolds IN PLACE UNDER THE COMMENT, in the page's flow, with no box, as a reply's ruled line does; its words, Escape,
 * Cancel, Send report and its failure line unchanged.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

const fetchGalleryComments = vi.fn();
const rpc = vi.fn(async () => ({ data: [], error: null }));
vi.mock('../../src/lib/supabase.js', () => ({ supabase: { rpc: (...a) => rpc(...a) } }));
vi.mock('../../src/lib/gallery.js', () => ({
  fetchGalleryComments: (...a) => fetchGalleryComments(...a),
  addGalleryComment: vi.fn(),
  deleteGalleryComment: vi.fn(),
}));
vi.mock('../../src/lib/galleryCommentReplies.js', async (importOriginal) => ({
  ...(await importOriginal()),
  fetchGalleryCommentReplies: vi.fn(async () => []),
}));
const MOBILE = vi.hoisted(() => ({ on: false }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => MOBILE.on }));

afterEach(() => { cleanup(); vi.clearAllMocks(); MOBILE.on = false; });

const row = {
  id: 'c1', moderated: false, body: 'words of c1', canDelete: false, authorLabel: 'Ann_Writes', createdAt: '2026-12-01T00:00:00Z',
  updatedAt: null, replyToId: null, threadId: null, isMaker: false, isPinned: false, likeCount: 0, replyCount: 0, answeringLabel: null,
};

async function openReport() {
  fetchGalleryComments.mockResolvedValueOnce([row]);
  const GalleryComments = (await import('../../src/components/gallery/GalleryComments.jsx')).default;
  render(<GalleryComments dossier={{ id: 'd1' }} auth={{ user: { id: 'u1' } }} onSignIn={vi.fn()} />);
  await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
  fireEvent.click(screen.getByRole('button', { name: 'Report' }));
  return screen.getByRole('button', { name: 'Send report' }).closest('form');
}

describe('(g): the Report form unfolds in place under the comment', () => {
  for (const phone of [false, true]) {
    test(`${phone ? 'phone' : 'desk'}: in the page's flow, under the comment's words, with no box`, async () => {
      MOBILE.on = phone;
      const form = await openReport();
      expect(form.style.position).toBe('');
      expect(form.style.zIndex).toBe('');
      expect(form.style.background).toBe('');
      expect(form.style.border).toBe('');
      expect(form.style.width).toBe('');
      const words = screen.getByText('words of c1');
      expect(words.compareDocumentPosition(form) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(form.closest('.gv-comment__acts')).toBeNull();
      expect(form.closest('article')).toBe(words.closest('article'));
      expect(form.classList.contains('gv-comments__write')).toBe(true);
      expect(form.classList.contains('gv-comments__write--reply')).toBe(true);
    });
  }

  test('its words, Cancel and Escape unchanged', async () => {
    const form = await openReport();
    // RE-AIMED (NEW WORDS 3, the second pass's row 129): the form takes the settlement's report's heading, its printed "Notes" and its line
    for (const w of ['Report comment', 'Reason', 'Notes', 'Reports go to the site\u2019s team.', 'Cancel', 'Send report']) expect(form.textContent).toContain(w);
    expect(screen.getByRole('textbox', { name: 'Notes' }).getAttribute('placeholder')).toBeNull(); // RE-AIMED too (NEW WORDS 4, row 250): its label is printed
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('button', { name: 'Send report' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Report' }));
    expect(screen.getByRole('button', { name: 'Send report' })).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('button', { name: 'Send report' })).toBeNull();
  });

  test('Send report sends; its failure line unchanged', async () => {
    rpc.mockResolvedValueOnce({ data: null, error: { message: 'no' } });
    await openReport();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Send report' })); });
    expect(rpc).toHaveBeenCalledWith('report_gallery_comment', { target_comment_id: 'c1', report_reason: 'unsafe_content', report_body: '' });
    expect(screen.getByRole('alert').textContent).toBe('The report was not sent. Try again.');
  });
});
