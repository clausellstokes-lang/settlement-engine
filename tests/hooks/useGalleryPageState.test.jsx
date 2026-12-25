/**
 * @vitest-environment jsdom
 *
 * tests/hooks/useGalleryPageState.test.jsx — search-debounce contract.
 *
 * The bug: every keystroke updated `search`, which fed `galleryQuery`, which
 * the fetch effect keyed on — so typing fired one fetchPublicGallery per
 * character. The fix debounces search → query (~250ms), while an empty search
 * (clear) still propagates immediately.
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
  reporter: { reportError: vi.fn() },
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
vi.mock('../../src/lib/errorReporter.js', async (actual) => ({ ...(await actual()), reportError: mocks.reporter.reportError }));
vi.mock('../../src/store/index.js', () => ({
  useStore: Object.assign(
    selector => selector(mocks.storeState),
    { getState: () => mocks.storeState },
  ),
}));

import { OPEN_WAIT_MS, useGalleryPageState } from '../../src/hooks/useGalleryPageState.js';

beforeEach(() => {
  vi.useFakeTimers();
  mocks.gallery.fetchPublicGallery.mockResolvedValue({ items: [], total: 0, hasMore: false });
  mocks.gallery.fetchPublicDossier.mockResolvedValue({ id: 'd-1', slug: 'fen-hollow' });
  mocks.gallery.fetchUnlistedCampaign.mockResolvedValue(null);
  mocks.gallery.fetchGalleryMap.mockResolvedValue(null);
});

afterEach(() => {
  cleanup();
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe('useGalleryPageState — search debounce', () => {
  test('typing several characters fires a single fetch after the debounce', () => {
    const { result } = renderHook(() => useGalleryPageState());

    // The initial mount fetch (empty query) runs once.
    expect(mocks.gallery.fetchPublicGallery).toHaveBeenCalledTimes(1);

    // Type "fen" one character at a time.
    act(() => { result.current.setSearch('f'); });
    act(() => { result.current.setSearch('fe'); });
    act(() => { result.current.setSearch('fen'); });

    // No new fetch yet — the debounce hasn't elapsed.
    expect(mocks.gallery.fetchPublicGallery).toHaveBeenCalledTimes(1);

    // After the debounce window, exactly one new fetch fires with the settled term.
    act(() => { vi.advanceTimersByTime(300); });
    expect(mocks.gallery.fetchPublicGallery).toHaveBeenCalledTimes(2);
    const lastCall = mocks.gallery.fetchPublicGallery.mock.calls.at(-1)[0];
    expect(lastCall.search).toBe('fen');
  });

  test('clearing the search propagates immediately (no debounce wait)', () => {
    const { result } = renderHook(() => useGalleryPageState());

    // Settle a non-empty search first.
    act(() => { result.current.setSearch('fen'); });
    act(() => { vi.advanceTimersByTime(300); });
    const afterTypeCount = mocks.gallery.fetchPublicGallery.mock.calls.length;

    // Clear to empty — should refetch right away without advancing timers.
    act(() => { result.current.setSearch(''); });
    expect(mocks.gallery.fetchPublicGallery.mock.calls.length).toBe(afterTypeCount + 1);
    const lastCall = mocks.gallery.fetchPublicGallery.mock.calls.at(-1)[0];
    expect(lastCall.search).toBe('');
  });
});

describe('useGalleryPageState: the words that came too late for the first answer (SEARCH IDEAS, 2026-12-25)', () => {
  const answer = (name, later) => ({ items: [{ slug: name, name }], total: 1, hasMore: false, ...(later ? { later } : {}) });
  const settle = () => act(async () => { for (let i = 0; i < 6; i += 1) await Promise.resolve(); });
  test('the same words are asked once more when the table is there, and the first answer stands until then', async () => {
    let come;
    const { result } = renderHook(() => useGalleryPageState());
    await settle();
    mocks.gallery.fetchPublicGallery.mockResolvedValueOnce(answer('typed alone', new Promise((ok) => { come = ok; }))).mockResolvedValueOnce(answer('with the words'));
    act(() => { result.current.setSearch('heist'); });
    act(() => { vi.advanceTimersByTime(300); });
    await settle();
    const asked = mocks.gallery.fetchPublicGallery.mock.calls.length;
    expect(result.current.items.map((i) => i.name)).toEqual(['typed alone']);
    come(true);
    await settle();
    expect(mocks.gallery.fetchPublicGallery).toHaveBeenCalledTimes(asked + 1);
    expect(mocks.gallery.fetchPublicGallery.mock.calls.at(-1)[0].search).toBe('heist');
    expect(result.current.items.map((i) => i.name)).toEqual(['with the words']);
  });
  test('nothing is asked again once other words are typed', async () => {
    let come;
    const { result } = renderHook(() => useGalleryPageState());
    await settle();
    mocks.gallery.fetchPublicGallery.mockResolvedValueOnce(answer('heist alone', new Promise((ok) => { come = ok; })));
    act(() => { result.current.setSearch('heist'); });
    act(() => { vi.advanceTimersByTime(300); });
    await settle();
    act(() => { result.current.setSearch('harbour'); });
    act(() => { vi.advanceTimersByTime(300); });
    await settle();
    const asked = mocks.gallery.fetchPublicGallery.mock.calls.length;
    come(true);
    await settle();
    expect(mocks.gallery.fetchPublicGallery).toHaveBeenCalledTimes(asked);
  });
});

describe('useGalleryPageState — card click does not double-fetch the dossier', () => {
  test('an initial hard deep link fetches its dossier exactly once', async () => {
    const dossier = { id: 'd-deep', slug: 'fen-hollow' };
    mocks.gallery.fetchPublicDossier.mockResolvedValue(dossier);

    const { result } = renderHook(() => useGalleryPageState('fen-hollow'));
    expect(result.current.activeSlug).toBe('fen-hollow');
    expect(result.current.dossierLoading).toBe(true);

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(mocks.gallery.fetchPublicDossier).toHaveBeenCalledTimes(1);
    expect(mocks.gallery.fetchPublicDossier).toHaveBeenCalledWith('fen-hollow', { throwOnError: true });
    expect(result.current.dossier).toEqual(dossier);
    expect(result.current.dossierLoading).toBe(false);
  });

  test('openDossier + the route-sync rerender fetch the dossier exactly once', async () => {
    // A card click calls openDossier(slug) (fetch #1) and navigate(); the real
    // router then re-renders Gallery with routeSlug=slug, re-running the
    // route-sync effect. Without an already-open guard that effect fires a
    // second identical fetchPublicDossier. Model that rerender here.
    const { result, rerender } = renderHook(
      ({ slug }) => useGalleryPageState(slug),
      { initialProps: { slug: null } },
    );

    await act(async () => { await result.current.openDossier('fen-hollow'); });
    expect(mocks.gallery.fetchPublicDossier).toHaveBeenCalledTimes(1);

    // navigate() landed us on /gallery/fen-hollow → routeSlug now mirrors it.
    rerender({ slug: 'fen-hollow' });
    await act(async () => { await Promise.resolve(); await Promise.resolve(); });

    // Still one fetch — the open dossier was reused, not re-fetched.
    expect(mocks.gallery.fetchPublicDossier).toHaveBeenCalledTimes(1);
    expect(mocks.gallery.fetchPublicDossier).toHaveBeenCalledWith('fen-hollow', { throwOnError: true });
  });

  test('a different routeSlug after open still fetches the new dossier', async () => {
    const { result, rerender } = renderHook(
      ({ slug }) => useGalleryPageState(slug),
      { initialProps: { slug: null } },
    );

    await act(async () => { await result.current.openDossier('fen-hollow'); });
    expect(mocks.gallery.fetchPublicDossier).toHaveBeenCalledTimes(1);

    // Deep-link / route change to a genuinely different slug must re-fetch.
    rerender({ slug: 'salt-marsh' });
    await act(async () => { await Promise.resolve(); await Promise.resolve(); });

    expect(mocks.gallery.fetchPublicDossier).toHaveBeenCalledTimes(2);
    expect(mocks.gallery.fetchPublicDossier).toHaveBeenLastCalledWith('salt-marsh', { throwOnError: true });
  });

  test('a stale success and finally cannot overwrite or unlock a newer request', async () => {
    let resolveA;
    let resolveB;
    const pendingA = new Promise(resolve => {
      resolveA = resolve;
    });
    const pendingB = new Promise(resolve => {
      resolveB = resolve;
    });
    mocks.gallery.fetchPublicDossier.mockImplementation(slug =>
      slug === 'fen-hollow' ? pendingA : pendingB);

    const { result } = renderHook(() => useGalleryPageState());
    let openA;
    let openB;
    act(() => {
      openA = result.current.openDossier('fen-hollow');
    });
    act(() => {
      openB = result.current.openDossier('salt-marsh');
    });

    await act(async () => {
      resolveA({ id: 'd-a', slug: 'fen-hollow' });
      await openA;
    });

    expect(result.current.activeSlug).toBe('salt-marsh');
    expect(result.current.dossier).toBeNull();
    expect(result.current.dossierLoading).toBe(true);

    const dossierB = { id: 'd-b', slug: 'salt-marsh' };
    await act(async () => {
      resolveB(dossierB);
      await openB;
    });

    expect(result.current.dossier).toEqual(dossierB);
    expect(result.current.dossierError).toBeNull();
    expect(result.current.dossierLoading).toBe(false);
  });

  test('a stale rejection and finally cannot error or unlock a newer request', async () => {
    let rejectA;
    let resolveB;
    const pendingA = new Promise((_resolve, reject) => {
      rejectA = reject;
    });
    const pendingB = new Promise(resolve => {
      resolveB = resolve;
    });
    mocks.gallery.fetchPublicDossier.mockImplementation(slug =>
      slug === 'fen-hollow' ? pendingA : pendingB);

    const { result } = renderHook(() => useGalleryPageState());
    let openA;
    let openB;
    act(() => {
      openA = result.current.openDossier('fen-hollow');
    });
    act(() => {
      openB = result.current.openDossier('salt-marsh');
    });

    await act(async () => {
      rejectA(new Error('stale network failure'));
      await openA;
    });

    expect(result.current.dossierError).toBeNull();
    expect(result.current.dossierLoading).toBe(true);

    const dossierB = { id: 'd-b', slug: 'salt-marsh' };
    await act(async () => {
      resolveB(dossierB);
      await openB;
    });

    expect(result.current.dossier).toEqual(dossierB);
    expect(result.current.dossierError).toBeNull();
    expect(result.current.dossierLoading).toBe(false);
  });
});

// LINEAGE NOTE (master merge W6): the `map share deep-link is kind-aware`
// describe block (mapDetail / fetchGalleryMap fallback) was removed. It pins the
// fenced master-only MapGalleryDetail viewer — openDossier's fetchGalleryMap
// fallback and the `mapDetail` state are master architecture not carried onto
// this lineage. The debounce + double-fetch-guard fixes above ARE ported.

// NEW WORDS 3, the second pass's row 122.
describe('useGalleryPageState: an import that did not happen', () => {
  test('a failure is one line with an act, never the machine\'s words; a refusal keeps its own', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const importGallerySettlement = vi.fn()
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockRejectedValueOnce(Object.assign(new Error('That settlement is not available to import.'), { refusal: true }));
    mocks.storeState.importGallerySettlement = importGallerySettlement;
    const { result } = renderHook(() => useGalleryPageState());
    await act(async () => { await result.current.importDossier({ slug: 's' }); });
    expect([result.current.actionError, result.current.actionAt]).toEqual(['The settlement was not imported. Try again.', 'import']);
    await act(async () => { await result.current.importDossier({ slug: 's' }); });
    expect(result.current.actionError).toBe('That settlement is not available to import.');
    delete mocks.storeState.importGallerySettlement;
    log.mockRestore();
  });
});

// NEW WORDS 3, the second pass's rows 108 and 143.
describe('useGalleryPageState: a press that needs an account, signed out', () => {
  test('the thumb on a card and Report at a private link open the sign-in, ask the server nothing and print no line', async () => {
    const auth = mocks.storeState.auth;
    mocks.storeState.auth = { user: null };
    mocks.storeState.setAuthModalOpen = vi.fn();
    const { result } = renderHook(() => useGalleryPageState());
    await act(async () => { await result.current.voteOn({ id: 'x' }); });
    expect(mocks.storeState.setAuthModalOpen).toHaveBeenCalledTimes(1);
    await act(async () => { expect(await result.current.reportOn({ id: 'x' })).toBe(false); });
    expect(mocks.storeState.setAuthModalOpen).toHaveBeenCalledTimes(2);
    expect(mocks.storeState.setAuthModalOpen).toHaveBeenLastCalledWith(true);
    expect(mocks.gallery.toggleGalleryVote.mock.calls.length + mocks.gallery.reportGalleryDossier.mock.calls.length).toBe(0);
    expect(result.current.actionError).toBeNull();
    mocks.storeState.auth = auth;
    delete mocks.storeState.setAuthModalOpen;
  });
});

describe('what stands beside a shared settlement comes when it comes', () => {
  test('the settlement is drawn before its likes, which then take their place; a like pressed meanwhile is newer than the answer on its way', async () => {
    let votes = (/** @type {any} */ _said) => {};
    const page = { id: 'd-1', slug: 'fen-hollow', netVotes: 1, voteState: null, reactionState: null, moreByCreator: [] };
    mocks.gallery.fetchPublicDossier.mockImplementation(async () => ({ ...page, beside: [new Promise((done) => { votes = done; }), Promise.resolve({ reactionState: { counts: {}, mine: {} } })] }));
    const { result } = renderHook(() => useGalleryPageState('fen-hollow'));
    await act(async () => { await vi.advanceTimersByTimeAsync(10); });
    expect(result.current.dossierLoading).toBe(false);
    expect(result.current.dossier).toMatchObject({ id: 'd-1', netVotes: 1, reactionState: { counts: {}, mine: {} } });
    expect(result.current.dossier).not.toHaveProperty('beside');
    // until the reader's own like has come a press takes nothing away
    await act(async () => { await result.current.voteOn(result.current.dossier); });
    expect(mocks.gallery.toggleGalleryVote).not.toHaveBeenCalled();
    await act(async () => { votes({ netVotes: 5, voteState: { netVotes: 5, voted: true } }); });
    expect(result.current.dossier).toMatchObject({ netVotes: 5, voteState: { voted: true } });

    mocks.gallery.toggleGalleryVote.mockResolvedValue({ netVotes: 2, voted: true });
    const again = renderHook(() => useGalleryPageState('fen-hollow'));
    await act(async () => { await vi.advanceTimersByTimeAsync(10); });
    await act(async () => { await again.result.current.voteOn({ id: 'd-1' }); }); // from its card, which knows its own like
    await act(async () => { votes({ netVotes: 1, voteState: { netVotes: 1, voted: false } }); });
    expect(again.result.current.dossier).toMatchObject({ netVotes: 2, voteState: { voted: true } });
  });
});

describe('an open that does not come', () => {
  test('a slow line is no broken settlement, and an open that is no longer the current one is told to nobody; one that failed is', async () => {
    const { reportError } = mocks.reporter;
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    reportError.mockClear();
    mocks.gallery.fetchPublicDossier.mockImplementation(() => new Promise(() => {}));
    const slow = renderHook(() => useGalleryPageState('fen-hollow'));
    await act(async () => { await vi.advanceTimersByTimeAsync(OPEN_WAIT_MS + 10); });
    expect(slow.result.current.dossierError).toBe('This settlement did not open');
    expect(reportError).not.toHaveBeenCalled();
    slow.unmount();

    let fails = (/** @type {any} */ _e) => {};
    mocks.gallery.fetchPublicDossier.mockImplementation(() => new Promise((_, no) => { fails = no; }));
    const left = renderHook(({ slug }) => useGalleryPageState(slug), { initialProps: { slug: /** @type {string | null} */ ('fen-hollow') } });
    await act(async () => { await vi.advanceTimersByTimeAsync(10); });
    left.rerender({ slug: null });
    await act(async () => { fails(new Error('x is broken')); });
    expect(reportError).not.toHaveBeenCalled();
    left.unmount();

    mocks.gallery.fetchPublicDossier.mockRejectedValue(new Error('x is broken'));
    renderHook(() => useGalleryPageState('fen-hollow'));
    await act(async () => { await vi.advanceTimersByTimeAsync(10); });
    expect(reportError.mock.calls.map(([, said]) => said)).toEqual([{ kind: 'dossier.open.shared', codes: undefined, seed: null }]);
    log.mockRestore();
  });
});
