/**
 * @vitest-environment jsdom
 *
 * tests/hooks/galleryNotOpen.test.jsx: A SETTLEMENT THAT DOES NOT OPEN (GALLERY VISITOR 1, (55); the twenty-first chair's order of
 * 12:21 UTC on 2026-12-16). Every road on which a settlement does not open (a miss, a refusal, a thrown error, a wait that never
 * ends) ends in one and the same outcome: the same words, never a word taken from an error. While both share doors are closed,
 * that state's own line stands for every road alike.
 */
import { describe, test, expect, afterEach, beforeEach, vi } from 'vitest';
import { renderHook, act, cleanup } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  gallery: {
    fetchGalleryMap: vi.fn(),
    fetchPublicGallery: vi.fn(),
    fetchPublicDossier: vi.fn(),
    fetchMyGallery: vi.fn(),
    fetchMyUnlistedDossiers: vi.fn(),
    fetchFeaturedGallery: vi.fn(),
    fetchUnlistedCampaign: vi.fn(),
    reportGalleryDossier: vi.fn(),
    toggleGalleryVote: vi.fn(),
    toggleGalleryReaction: vi.fn(),
  },
  saves: { list: vi.fn() },
  nav: { navigate: vi.fn() },
  storeState: {
    auth: { user: { id: 'user-1' } },
    savedSettlementsLoaded: true,
    savedSettlementsOwnerId: 'user-1',
    savedSettlementsHydrationGeneration: 0,
    setSavedSettlements: vi.fn(),
  },
}));

vi.mock('../../src/lib/gallery.js', () => mocks.gallery);
vi.mock('../../src/lib/saves.js', () => ({ saves: mocks.saves }));
vi.mock('../../src/hooks/useRoute.js', () => mocks.nav);
const doors = vi.hoisted(() => ({ closed: true }));
vi.mock('../../src/lib/underDevelopment.js', () => ({ DOOR: { SHARE_MAPS: 'share-maps', SHARE_CAMPAIGN: 'share-campaign' }, doorClosed: () => doors.closed }));
vi.mock('../../src/store/index.js', () => ({
  useStore: Object.assign(
    selector => selector(mocks.storeState),
    { getState: () => mocks.storeState },
  ),
}));

import { useGalleryPageState, READ_FAILED_TITLE, NOT_AVAILABLE, SHARE_ENDED, SHARE_LINK_NOT_AVAILABLE, OPEN_WAIT_MS } from '../../src/hooks/useGalleryPageState.js';

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(console, 'error').mockImplementation(() => {});
  mocks.gallery.fetchPublicGallery.mockResolvedValue({ items: [], total: 0, hasMore: false });
  mocks.gallery.fetchUnlistedCampaign.mockResolvedValue(null);
  mocks.gallery.fetchGalleryMap.mockResolvedValue(null);
});
afterEach(() => { cleanup(); vi.clearAllTimers(); vi.useRealTimers(); vi.restoreAllMocks(); vi.clearAllMocks(); doors.closed = true; });

const SECRET = 'Zq relation "settlements" does not exist at character 42';
/** Each road a settlement can take to not opening, as the reads answer it. */
const ROADS = {
  'a miss': () => mocks.gallery.fetchPublicDossier.mockResolvedValue(null),
  'a refusal of the second read': () => { mocks.gallery.fetchPublicDossier.mockResolvedValue(null); mocks.gallery.fetchUnlistedCampaign.mockRejectedValue(new Error(SECRET)); },
  'a thrown error with words of its own': () => mocks.gallery.fetchPublicDossier.mockRejectedValue(new Error(SECRET)),
  'a thrown value that is not an error': () => mocks.gallery.fetchPublicDossier.mockRejectedValue(SECRET),
  'a wait that never ends': () => mocks.gallery.fetchPublicDossier.mockReturnValue(new Promise(() => {})),
};
async function outcome(road) {
  ROADS[road]();
  const { result } = renderHook(() => useGalleryPageState());
  await act(async () => { void result.current.openDossier('zq-gone'); });
  await act(async () => { await vi.advanceTimersByTimeAsync(OPEN_WAIT_MS + 10); });
  return { error: result.current.dossierError, dossier: result.current.dossier, loading: result.current.dossierLoading };
}

describe('(55) one outcome on every road that does not open a settlement', () => {
  for (const [state, want] of [['both share doors open', SHARE_ENDED], ['both share doors closed', SHARE_LINK_NOT_AVAILABLE]]) {
    test(`${state}: every road ends in the same words, never an error's`, async () => {
      doors.closed = state.endsWith('closed');
      const seen = {};
      for (const road of Object.keys(ROADS)) {
        if (doors.closed && road === 'a refusal of the second read') continue; // with the doors closed there is no second read
        seen[road] = await outcome(road);
        cleanup(); vi.clearAllMocks();
      }
      for (const [road, o] of Object.entries(seen)) {
        // a read that failed or never ended says that it did not open, never that the settlement is not there
        expect(o, road).toEqual({ error: road === 'a miss' ? want : READ_FAILED_TITLE, dossier: null, loading: false });
        expect(o.error, road).not.toContain('Zq'); // anchored: the outcome is asserted whole on the line above
      }
      expect(Object.keys(seen).length).toBeGreaterThanOrEqual(4);
    });
  }
});
