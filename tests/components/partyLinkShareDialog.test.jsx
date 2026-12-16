/**
 * @vitest-environment jsdom
 *
 * tests/components/partyLinkShareDialog.test.jsx — the share dialog's party link
 * (SW-B7a).
 *
 * (e) The unlisted button's copy says what the link does: the same link for the
 *     settlement's life, its changes shown through it, Rotate for a new one.
 * (g) Both at once: the link is independent of the listing — sharing a listed town
 *     by link keeps it listed, a listed-and-linked town shows both controls, and
 *     the copy says a town may be listed and linked at once.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, waitFor } from '@testing-library/react';

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));
const storeState = { auth: { user: { id: 'u1' } }, savedSettlements: [], campaigns: [], updateSavedSettlement: vi.fn() };
vi.mock('../../src/store/index.js', () => ({ useStore: (selector) => selector(storeState) }));
const gallery = vi.hoisted(() => ({}));
vi.mock('../../src/lib/gallery.js', () => Object.assign(gallery, {
  publishSettlement: vi.fn(async () => 'pub-slug'),
  unpublishSettlement: vi.fn(async () => {}),
  updateGalleryMetadata: vi.fn(async (_id, m) => m),
  shareSettlementUnlisted: vi.fn(async () => 'u'.repeat(42)),
  rotateSettlementUnlistedSlug: vi.fn(async () => 'r'.repeat(42)),
  revokeSettlementUnlisted: vi.fn(async () => {}),
}));

afterEach(() => { cleanup(); vi.clearAllMocks(); });

const SETTLEMENT = { name: 'Saltmoor', tier: 'town', npcs: [] };
const CANON = { phase: 'canon', eventLog: [], locks: {} };

async function renderDialog(props) {
  const { default: ShareToGallery } = await import('../../src/components/ShareToGallery.jsx');
  return render(<ShareToGallery saveId="s1" settlement={SETTLEMENT} campaignState={CANON} {...props} />);
}

describe('the share dialog — the party link (row (e))', () => {
  test('the unlisted button carries no tooltip, and the old lines about the link are gone (the word table, rows 11 to 14)', async () => {
    await renderDialog({ isPublic: false });
    // PLAIN REST 1: the button's tooltip went (it instructed).
    expect(screen.getByRole('button', { name: /unlisted link/i }).getAttribute('title')).toBeNull();
    // SHARE MODEL, the words: the promise line stands; the lines about the unlisted link are gone (ruled at 13:18 UTC).
    const copy = screen.getByText(/Your email stays private\./);
    expect(copy.textContent).toBe('Your email stays private. Your settlement’s event chronicle (event titles and summaries) is publicly visible on the gallery page.');
    expect(document.body.textContent).not.toMatch(/An unlisted link is for your players|Rotate it to get a new link|at the same time/);
  });
});

describe('the share dialog — listed and linked at once (row (g))', () => {
  test('share unlisted keeps the listing: the Public controls stand beside the party link', async () => {
    await renderDialog({ isPublic: true, publicSlug: 'highkeep01' });
    fireEvent.click(screen.getByRole('button', { name: /unlisted link/i }));
    await waitFor(() => expect(screen.getAllByRole('button', { name: /^copy link$/i })).toHaveLength(2));
    expect(gallery.shareSettlementUnlisted).toHaveBeenCalledWith('s1');
    expect(screen.getByText('Public')).toBeTruthy();
    const patch = storeState.updateSavedSettlement.mock.calls.at(-1)[1];
    expect(patch).toEqual({ visibility: 'unlisted', unlisted_slug: 'u'.repeat(42) });
    expect('is_public' in patch).toBe(false);
  });

  test('a listed-and-linked town shows both controls on mount; a private linked town keeps Export', async () => {
    await renderDialog({ isPublic: true, publicSlug: 'highkeep01', visibility: 'unlisted', unlistedSlug: 'u'.repeat(42) });
    expect(screen.getByText('Public')).toBeTruthy();
    expect(screen.getAllByRole('button', { name: /^copy link$/i })).toHaveLength(2);
    // SHARE MODEL, the words: no page says a settlement can be both (ruling (b); the word table, row 14).
    expect(screen.getByText(/Your email stays private\./)).toBeTruthy();
    expect(screen.queryByText(/at the same time/)).toBeNull();
    cleanup();
    await renderDialog({ isPublic: false, unlistedSlug: 'u'.repeat(42) });
    expect(screen.getByRole('button', { name: /export to gallery/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /^copy link$/i })).toBeTruthy();
    expect(screen.getByText(/Your email stays private\./)).toBeTruthy();
    expect(screen.queryByText(/at the same time/)).toBeNull();
  });
});

describe("the party link's bar caption (row (g), the chair's ruling)", () => {
  test('says what the link does now: it lasts until a new link is made, it shows the changes, and what players do not see (row 35)', async () => {
    await renderDialog({ isPublic: true, publicSlug: 'highkeep01', unlistedSlug: 'u'.repeat(42) });
    const caption = screen.getByText(/It stays the same until you make a new link/);
    expect(caption.textContent.replace(/\s+/g, ' ').trim()).toBe('It stays the same until you make a new link, and it shows the settlement as it changes. Players who open this link do not see what the settlement hides by default, such as criminal institutions.');
    expect(caption.textContent).not.toMatch(/exact link|neither ends|Rotate|never appears in the public gallery/); // anchored: the caption is asserted whole above
  });
});
