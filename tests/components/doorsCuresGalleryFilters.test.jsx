/** @vitest-environment jsdom */
/**
 * doorsCuresGalleryFilters.test.jsx: WHILE THE REALM AND CUSTOM CONTENT ARE BOTH CLOSED, THE GALLERY DOES NOT DRAW
 * "Has patron deity", AND A FILTER THAT IS NOT DRAWN IS NOT APPLIED: a state naming it narrows nothing, is not counted
 * as an active filter, and is not sent with the listing's query (src/lib/underDevelopment.js; the chair's ruling E-51
 * point 5 (d), row U3; the Gallery half of DOORS 26's unit 2 (c), whose Library half is
 * tests/components/doorsCuresLibraryFilters.test.jsx).
 *
 * DOORS 26's measure (b): no open road gives a town a patron deity while both doors are closed. Either door opened by
 * the one helper: the filter is drawn, counted and sent as today.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';

const H = vi.hoisted(() => ({ open: null }));
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});
vi.mock('../../src/lib/supabase.js', () => ({
  supabase: { rpc: vi.fn(() => Promise.resolve({ data: [], error: null })), from: vi.fn() },
  isConfigured: true,
}));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));

const { default: GallerySidebar } = await import('../../src/components/gallery/GallerySidebar.jsx');
const { default: GalleryList } = await import('../../src/components/gallery/GalleryList.jsx');
const { activeFilterCount } = await import('../../src/components/gallery/galleryUtils.js');
const { fetchPublicGallery } = await import('../../src/lib/gallery.js');
const { supabase } = await import('../../src/lib/supabase.js');
const { EMPTY_GALLERY_FILTERS } = await import('../../src/hooks/useGalleryPageState.js');
const { DOOR } = await import('../../src/lib/underDevelopment.js');

const noop = () => {};
const NAMING = { ...EMPTY_GALLERY_FILTERS, hasDeity: true, hasImage: true };
const DEITY_ONLY = { ...EMPTY_GALLERY_FILTERS, hasDeity: true };

// THE GALLERY'S FORM (SITE-PAGE GALLERY 8, the merge; T-25 point 2 (b)): the filters' column is the list's `aside`
// named "Filters", each group a fold of tick boxes, and the clear of the filters is the applied line's "Clear all",
// drawn by the list only when a filter is counted. The two helpers read that form; what each case asserts is as before.
const LIST = {
  items: [], total: 0, hasMore: false, listLoading: false, listError: null, actionError: null, actionNotice: null,
  sort: 'newest', setSort: noop, search: '', setSearch: noop, voteBusyId: null, loadMore: noop, onRetryList: noop,
  openDossier: noop, toggleArrayFilter: noop, toggleBoolFilter: noop, clearFilters: noop, voteOn: noop,
  onNavigate: noop, isSignedIn: false,
};

/** Whether the list offers the filters' clear for a state (it draws "Clear all" only when a filter is counted). */
function offersClear(filters) {
  render(<GalleryList {...LIST} filters={filters} />);
  expect(screen.getByRole('complementary', { name: 'Filters' }), 'anchor: the sidebar is drawn').toBeTruthy();
  return screen.queryByRole('button', { name: 'Clear filters' }) !== null; // RE-AIMED (STRICT D, D56): was 'Clear all'
}

/** The toggles the sidebar draws, by their spoken names (the Surface group's tick boxes). */
function toggles(filters) {
  render(<GallerySidebar filters={filters} onToggleArray={noop} onToggleBool={noop} onClear={noop} isSignedIn={false} />);
  const surface = screen.getByText('Show only', { selector: 'summary' }).closest('details'); // RE-AIMED (STRICT D, D48): was 'Surface'
  return within(surface).getAllByRole('checkbox').map((el) => el.getAttribute('aria-label'));
}

/** What the listing's query sends for a state. */
async function sent(filters) {
  supabase.rpc.mockClear();
  await fetchPublicGallery({ page: 0, filters });
  return supabase.rpc.mock.calls.find(([name]) => name === 'list_gallery_dossiers')[1].filters;
}

beforeEach(() => { H.open = null; });
afterEach(cleanup);

describe('the Realm and custom content closed: "Has patron deity" is neither drawn nor applied', () => {
  test('the sidebar does not draw it; the other toggles stand', () => {
    expect(toggles(NAMING)).toEqual(['Curated', 'Featured', 'With a cover image', 'With comments']); // LISTS 131: A to Z // RE-AIMED (STRICT D, D50 to D53; NEW WORDS 3, rows 96 and 103: no "Importable" while no Import line is drawn)
  });

  test('a state naming it is not counted and narrows nothing', async () => {
    expect(activeFilterCount(NAMING), 'anchor: "Has image" alone is counted').toBe(1);
    expect(activeFilterCount(DEITY_ONLY)).toBe(0);
    expect(offersClear(DEITY_ONLY)).toBe(false);
    expect(await sent(NAMING)).toEqual({ hasImage: true });
  });
});

describe.each([
  ['custom content opened', () => [DOOR.CUSTOM_CONTENT]],
  ['the Realm opened', () => [DOOR.REALM]],
])('%s by the one helper: drawn, counted and sent as today', (_label, doors) => {
  test('drawn, counted, sent', async () => {
    H.open = doors();
    expect(toggles(NAMING)).toEqual(['Curated', 'Featured', 'With a cover image', 'With a patron deity', 'With comments']); // LISTS 131: A to Z // RE-AIMED (STRICT D, D50 to D54; NEW WORDS 3, rows 96 and 103)
    expect(activeFilterCount(NAMING)).toBe(2);
    cleanup();
    expect(offersClear(DEITY_ONLY)).toBe(true);
    expect(await sent(NAMING)).toEqual({ hasImage: true, hasDeity: true });
  });
});
