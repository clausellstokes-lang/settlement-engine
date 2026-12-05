/**
 * @vitest-environment jsdom
 *
 * tests/hooks/partyLiveRefresh.test.jsx — LIVE (2026-12-05): the players' page follows the game
 * master's saves in place (src/hooks/useGalleryPageState.js :: refreshDossier, and
 * src/hooks/usePartyLiveRefresh.js).
 *
 * Guarantees: with the switch off the page runs no poll (no stamp read, ever); with it on the poll
 * runs for that link only; a moved stamp re-reads through the party link's own read and takes the new
 * copy without a loading state; a re-read that changes nothing on the page changes nothing; a failed
 * re-read keeps the page; a link that no longer resolves shows today's "not available"; a re-read that
 * says the switch is now off ends the poll.
 */
import { describe, test, expect, afterEach, beforeEach, vi } from 'vitest';
import { renderHook, waitFor, cleanup, act } from '@testing-library/react';

const SLUG = 'u'.repeat(42);
const mocks = vi.hoisted(() => ({
  gallery: {
    fetchPublicGallery: vi.fn(),
    fetchPublicDossier: vi.fn(),
    fetchPartyLinkDossier: vi.fn(),
    fetchMyGallery: vi.fn(),
    fetchMyUnlistedDossiers: vi.fn(),
    fetchFeaturedGallery: vi.fn(),
    fetchUnlistedCampaign: vi.fn(),
    reportGalleryDossier: vi.fn(),
    toggleGalleryVote: vi.fn(),
    toggleGalleryReaction: vi.fn(),
  },
  unlisted: { fetchUnlistedDossierVersion: vi.fn() },
  saves: { list: vi.fn() },
  nav: { navigate: vi.fn() },
  storeState: {},
}));

vi.mock('../../src/lib/gallery.js', () => mocks.gallery);
vi.mock('../../src/lib/galleryUnlisted.js', () => mocks.unlisted);
vi.mock('../../src/lib/saves.js', () => ({ saves: mocks.saves }));
vi.mock('../../src/hooks/useRoute.js', () => mocks.nav);
vi.mock('../../src/store/index.js', () => ({
  useStore: Object.assign(
    selector => selector(mocks.storeState),
    { getState: () => mocks.storeState },
  ),
}));

import { useGalleryPageState, LIVE_UPDATED_NOTICE } from '../../src/hooks/useGalleryPageState.js';

const page = (over = {}) => ({ id: 'set-1', slug: SLUG, name: 'Saltmoor', settlement: { name: 'Saltmoor', npcs: [{ id: 'n1', name: 'Ada' }] }, unlisted: true, isOwner: false, liveUpdates: true, ...over });
const flush = () => act(async () => { await vi.advanceTimersByTimeAsync(0); });

beforeEach(() => {
  for (const k of Object.keys(mocks.storeState)) delete mocks.storeState[k];
  Object.assign(mocks.storeState, {
    auth: { user: null }, savedSettlements: [], savedSettlementsLoaded: true,
    savedSettlementsOwnerId: null, savedSettlementsHydrationGeneration: 0, setSavedSettlements: vi.fn(),
  });
  mocks.gallery.fetchPublicGallery.mockResolvedValue({ items: [], total: 0, hasMore: false });
  mocks.gallery.fetchUnlistedCampaign.mockResolvedValue(null);
  vi.useFakeTimers({ shouldAdvanceTime: true });
});
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.useRealTimers(); });

async function open(first) {
  mocks.gallery.fetchPublicDossier.mockResolvedValue(first);
  const hook = renderHook(() => useGalleryPageState(SLUG));
  await waitFor(() => expect(hook.result.current.dossier?.id).toBe('set-1'));
  return hook;
}

describe("the players' page with the switch off", () => {
  test('runs no poll: no stamp read, however long the page stays open', async () => {
    await open(page({ liveUpdates: false }));
    await act(async () => { await vi.advanceTimersByTimeAsync(120_000); });
    expect(mocks.unlisted.fetchUnlistedDossierVersion).not.toHaveBeenCalled();
    expect(mocks.gallery.fetchPartyLinkDossier).not.toHaveBeenCalled();
  });

  test('a listed gallery page runs no poll either', async () => {
    await open(page({ unlisted: false, liveUpdates: true }));
    await act(async () => { await vi.advanceTimersByTimeAsync(60_000); });
    expect(mocks.unlisted.fetchUnlistedDossierVersion).not.toHaveBeenCalled();
  });
});

describe("the players' page with the switch on", () => {
  test('a moved stamp re-reads through the party link read and takes the new copy in place', async () => {
    mocks.unlisted.fetchUnlistedDossierVersion.mockResolvedValueOnce('v1').mockResolvedValue('v2');
    const next = page({ settlement: { name: 'Saltmoor', npcs: [{ id: 'n1', name: 'Ada the Bold' }] } });
    mocks.gallery.fetchPartyLinkDossier.mockResolvedValue(next);
    const { result } = await open(page());
    const loadingSeen = [];
    await flush();
    expect(mocks.unlisted.fetchUnlistedDossierVersion).toHaveBeenCalledWith(SLUG);
    await act(async () => { await vi.advanceTimersByTimeAsync(5000); });
    loadingSeen.push(result.current.dossierLoading);
    await waitFor(() => expect(result.current.dossier).toBe(next));
    expect(mocks.gallery.fetchPartyLinkDossier).toHaveBeenCalledWith(SLUG, { throwOnError: true });
    expect(mocks.gallery.fetchPublicDossier).toHaveBeenCalledTimes(1); // the open alone
    expect(loadingSeen).toEqual([false]);
    expect(result.current.dossierLoading).toBe(false);
    expect(result.current.actionNotice).toBe(LIVE_UPDATED_NOTICE);
    await act(async () => { await vi.advanceTimersByTimeAsync(8000); });
    expect(result.current.actionNotice).toBeNull();
  });

  test('a re-read that changes nothing on the page keeps the same copy and says nothing', async () => {
    mocks.unlisted.fetchUnlistedDossierVersion.mockResolvedValueOnce('v1').mockResolvedValue('v2');
    const first = page();
    mocks.gallery.fetchPartyLinkDossier.mockResolvedValue(page());
    const { result } = await open(first);
    await flush();
    await act(async () => { await vi.advanceTimersByTimeAsync(5000); });
    await waitFor(() => expect(mocks.gallery.fetchPartyLinkDossier).toHaveBeenCalled());
    await flush();
    expect(result.current.dossier).toBe(first);
    expect(result.current.actionNotice).toBeNull();
  });

  test('a failed re-read keeps the page as it is', async () => {
    mocks.unlisted.fetchUnlistedDossierVersion.mockResolvedValueOnce('v1').mockResolvedValue('v2');
    const first = page();
    mocks.gallery.fetchPartyLinkDossier.mockRejectedValue(new Error('down'));
    const { result } = await open(first);
    await flush();
    await act(async () => { await vi.advanceTimersByTimeAsync(5000); });
    await waitFor(() => expect(mocks.gallery.fetchPartyLinkDossier).toHaveBeenCalled());
    await flush();
    expect(result.current.dossier).toBe(first);
    expect(result.current.dossierError).toBeNull();
  });

  test("a link that no longer resolves shows today's not-available state and ends the poll", async () => {
    mocks.unlisted.fetchUnlistedDossierVersion.mockResolvedValueOnce('v1').mockResolvedValue(null);
    mocks.gallery.fetchPartyLinkDossier.mockResolvedValue(null);
    const { result } = await open(page());
    await flush();
    await act(async () => { await vi.advanceTimersByTimeAsync(5000); });
    await waitFor(() => expect(result.current.dossier).toBeNull());
    expect(result.current.dossierError).toBe('This settlement is not available.');
    const asked = mocks.unlisted.fetchUnlistedDossierVersion.mock.calls.length;
    await act(async () => { await vi.advanceTimersByTimeAsync(60_000); });
    expect(mocks.unlisted.fetchUnlistedDossierVersion.mock.calls.length).toBe(asked);
  });

  test('a re-read that says the switch is now off keeps the copy it reads and ends the poll', async () => {
    mocks.unlisted.fetchUnlistedDossierVersion.mockResolvedValueOnce('v1').mockResolvedValue(null);
    const off = page({ liveUpdates: false, settlement: { name: 'Saltmoor', npcs: [{ id: 'n1', name: 'Ada the Last' }] } });
    mocks.gallery.fetchPartyLinkDossier.mockResolvedValue(off);
    const { result } = await open(page());
    await flush();
    await act(async () => { await vi.advanceTimersByTimeAsync(5000); });
    await waitFor(() => expect(result.current.dossier).toBe(off));
    const asked = mocks.unlisted.fetchUnlistedDossierVersion.mock.calls.length;
    await act(async () => { await vi.advanceTimersByTimeAsync(60_000); });
    expect(mocks.unlisted.fetchUnlistedDossierVersion.mock.calls.length).toBe(asked);
  });
});
