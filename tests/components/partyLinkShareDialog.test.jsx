/**
 * @vitest-environment jsdom
 *
 * tests/components/partyLinkShareDialog.test.jsx: the share dialog's private link (SW-B7a; SHARE MODEL, S2 (b)).
 *
 * (e) The private link's caption says what the link does: the same link until a new one is made, the settlement's
 *     changes shown through it, and what players do not see.
 * (g) ONE WAY AT A TIME (repeals SW-B7 row (g), "both at once", by the owner's words of 2026-12-16 and the chair's
 *     ruling (a)): a Private link town draws the link's controls and none of Public's; a Public town switched to a
 *     Private link is told it leaves the Gallery, shares by `share_settlement_unlisted` (which ends Public), and
 *     is cached as not Public; no line says a town may be both.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, waitFor } from '@testing-library/react';
import { applyButton, choose } from '../helpers/shareChoice.js';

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
  stopSharingSettlement: vi.fn(async () => {}),
}));

afterEach(() => { cleanup(); vi.clearAllMocks(); });

const SETTLEMENT = { name: 'Saltmoor', tier: 'town', npcs: [] };
const CANON = { phase: 'canon', eventLog: [], locks: {} };

async function renderDialog(props) {
  const { default: ShareToGallery } = await import('../../src/components/ShareToGallery.jsx');
  return render(<ShareToGallery saveId="s1" settlement={SETTLEMENT} campaignState={CANON} {...props} />);
}

describe('the share dialog: the private link (row (e))', () => {
  test('not shared: choosing "Private link" and "Share" makes the link; its controls and caption follow; no line says both', async () => {
    await renderDialog({ isPublic: false });
    expect(screen.queryByRole('radio', { name: 'Stop sharing' })).toBeNull();
    choose('Private link');
    expect(screen.queryByRole('button', { name: /^copy link$/i })).toBeNull();
    fireEvent.click(applyButton('Share'));
    await waitFor(() => expect(screen.getByRole('button', { name: /^copy link$/i })).toBeTruthy());
    expect(gallery.shareSettlementUnlisted).toHaveBeenCalledWith('s1');
    expect(gallery.publishSettlement).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /^make new link$/i })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Stop sharing' })).toBeTruthy();
    expect(document.body.textContent).toContain('Stop sharing');
    expect(document.body.textContent).not.toMatch(/An unlisted link is for your players|Rotate it to get a new link|at the same time/); // anchored: the same body is found to hold "Stop sharing" on the line above
  });
});

describe('the share dialog: one way at a time (row (g), as ruled on 2026-12-16)', () => {
  test('a Public town switched to a private link: the note, the switch by share_settlement_unlisted, cached as not Public', async () => {
    await renderDialog({ isPublic: true, publicSlug: 'highkeep01' });
    expect(screen.getByRole('radio', { name: 'Public' }).checked).toBe(true);
    choose('Private link');
    // RE-AIMED to the ruled line (row 37 of the apple pass, ruled by the chair at 12:18 UTC on 2026-12-19)
    expect(screen.getByText('It leaves the Gallery, and its Gallery address stops working.')).toBeTruthy();
    fireEvent.click(applyButton('Switch to private link'));
    await waitFor(() => expect(screen.getByRole('button', { name: /^make new link$/i })).toBeTruthy());
    expect(gallery.shareSettlementUnlisted).toHaveBeenCalledWith('s1');
    expect(gallery.unpublishSettlement).not.toHaveBeenCalled();
    const patch = storeState.updateSavedSettlement.mock.calls.at(-1)[1];
    expect(patch).toEqual({ is_public: false, visibility: 'unlisted', unlisted_slug: 'u'.repeat(42), gallery_share_narrated: false });
    expect(screen.queryByText(/Your email stays private\./)).toBeNull();
    expect(screen.queryByText(/at the same time/)).toBeNull();
  });

  test('a private link town draws the link and none of Public; switching to Public says the link stops working while it is public (RE-AIMED, NEW WORDS 4, row 195)', async () => {
    await renderDialog({ isPublic: false, unlistedSlug: 'u'.repeat(42) });
    expect(screen.getByRole('radio', { name: 'Private link' }).checked).toBe(true);
    expect(screen.getAllByRole('button', { name: /^copy link$/i })).toHaveLength(1);
    expect(screen.queryByRole('checkbox', { name: 'Reveal DM-private content' })).toBeNull();
    choose('Public');
    expect(screen.getByText('Your private link stops working while the settlement is public.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^make new link$/i })).toBeNull();
    expect(applyButton('Switch to Public')).toBeTruthy();
    expect(screen.queryByText(/at the same time/)).toBeNull();
  });
});

describe("the private link's caption (row 35, the chair's ruling)", () => {
  test('says what the link does now: it lasts until a new link is made, it shows the changes, and what players do not see', async () => {
    await renderDialog({ isPublic: false, unlistedSlug: 'u'.repeat(42) });
    const caption = screen.getByText(/It stays the same until you make a new link/);
    expect(caption.textContent.replace(/\s+/g, ' ').trim()).toBe('It stays the same until you make a new link, and it shows the settlement as of your last update. Players who open this link do not see what the settlement hides by default, such as criminal institutions.');
    expect(caption.textContent).not.toMatch(/exact link|neither ends|Rotate|never appears in the public gallery/); // anchored: the caption is asserted whole above
  });
});
