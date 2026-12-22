/** @vitest-environment jsdom */
/**
 * tests/ui/galleryFixedRefusalLines.test.jsx: when the Gallery's comments cannot be posted, loaded, deleted or pinned, the line
 * shown is the page's own fixed sentence alone, never the server's own message.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, act } from '@testing-library/react';

const fetchGalleryComments = vi.fn();
const addGalleryComment = vi.fn();
const SERVER = 'SERVER-SIDE WORDS 7731';
vi.mock('../../src/lib/supabase.js', () => ({ supabase: { rpc: vi.fn(async () => ({ data: [], error: null })) } }));
vi.mock('../../src/lib/gallery.js', () => ({
  fetchGalleryComments: (...a) => fetchGalleryComments(...a),
  addGalleryComment: (...a) => addGalleryComment(...a),
  deleteGalleryComment: vi.fn(),
}));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));

afterEach(() => { cleanup(); vi.clearAllMocks(); });

async function mount() {
  const GalleryComments = (await import('../../src/components/gallery/GalleryComments.jsx')).default;
  const v = render(<GalleryComments dossier={{ id: 'd1' }} auth={{ user: { id: 'u1' } }} onSignIn={vi.fn()} isMaker={false} />);
  await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
  return v;
}

describe('a refused comment action says its own fixed sentence, not the server\'s message', () => {
  test('a comment that cannot be posted', async () => {
    fetchGalleryComments.mockResolvedValue([]);
    addGalleryComment.mockRejectedValue(new Error(SERVER));
    const { container } = await mount();
    fireEvent.change(screen.getByPlaceholderText('Add a public comment'), { target: { value: 'hello' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Post comment' })); await new Promise((r) => setTimeout(r, 0)); });
    expect(container.textContent).toContain('The comment was not posted. Try again.');
    expect(container.textContent).not.toContain(SERVER); // anchored: the same text is found to hold the fixed refusal line on the line above
  });

  test('comments that cannot be loaded', async () => {
    fetchGalleryComments.mockRejectedValue(new Error(SERVER));
    const { container } = await mount();
    expect(container.textContent).toContain('Comments did not load. Reload the page.');
    expect(container.textContent).not.toContain(SERVER); // anchored: the same text is found to hold the fixed load line on the line above
  });
});
