/** @vitest-environment jsdom */
/**
 * tests/components/galleryFocusOrder.test.jsx — P11 of the sixteenth chair's site
 * defects (section C): on the Gallery the search box is reached before the filters.
 *
 * Measured before the cure at /gallery, signed out, 1440 wide: the search box was
 * keyboard stop 53 of 86, after the six tick boxes and every filter chip. The cure
 * puts the search strip first in the document and places it by grid area, so the
 * page looks as it did and the order a keyboard walks starts at the search box.
 * The three gallery tabs share one design (the owner's order of 2026-07-22), so
 * the source arm holds the Maps and Campaigns tabs to the same order.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import GalleryList from '../../src/components/gallery/GalleryList.jsx';

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

const noop = () => {};
const PROPS = {
  items: [], total: 0, hasMore: false, listLoading: false, listError: null,
  actionError: '', actionNotice: '', sort: 'relevant', setSort: noop, search: '', setSearch: noop,
  filters: {}, voteBusyId: null, loadMore: noop, onRetryList: noop, openDossier: noop,
  toggleArrayFilter: noop, toggleBoolFilter: noop, clearFilters: noop, voteOn: noop,
  onNavigate: noop, isSignedIn: false,
};

describe('P11: the Gallery search box comes first in the keyboard order', () => {
  afterEach(() => cleanup());

  it('the search box is the first stop of the Settlements tab, before any filter', () => {
    const { container } = render(<GalleryList {...PROPS} />);
    const stops = [...container.querySelectorAll(FOCUSABLE)];
    const search = container.querySelector('#gallery-search');
    expect(search).toBeTruthy();
    const filterStops = stops.filter((el) => el.closest('aside') || el.closest('[aria-label*="ilter"]'));
    expect(filterStops.length).toBeGreaterThan(0);
    expect(stops.indexOf(search)).toBe(0);
  });

  // RE-KEYED for GalleryList.jsx (SITE-PAGE GALLERY 2, 2026-12-08): the list stands in the site grammar, its search
  // and sort in the find row (`gx-find`, `<GalleryFindFields`) written before either form of the filters
  // (`<GallerySidebar`); it was the shared layout grid (`gallery-main-layout`, `<GalleryTopbar`). The two tabs behind
  // their doors kept the old form until NEW WORDS 3 (the second pass's row 194): both draw GalleryShares.jsx, in the list's own order.
  const FORMS = {
    'GalleryList.jsx': ['className="gx-find"', '<GalleryFindFields'],
    'GalleryShares.jsx': ['className="gx-find"', '<GalleryFindFields'],
  };
  for (const file of Object.keys(FORMS)) {
    it(`${file}: the search strip is written before the filter sidebar`, () => {
      const src = readFileSync(join(process.cwd(), 'src/components/gallery', file), 'utf8');
      const layout = src.indexOf(FORMS[file][0]);
      const topbar = src.indexOf(FORMS[file][1], layout);
      const sidebar = src.search(/<Gallery(Maps)?Sidebar\b/);
      expect(layout).toBeGreaterThan(-1);
      expect(topbar).toBeGreaterThan(layout);
      expect(topbar).toBeLessThan(sidebar);
    });
  }
  it.each(['GalleryMaps.jsx', 'GalleryCampaigns.jsx'])('%s draws its list by GalleryShares.jsx and writes no strip or filter of its own', (file) => {
    const src = readFileSync(join(process.cwd(), 'src/components/gallery', file), 'utf8');
    expect(src).toContain('<GalleryShares');
    expect(/<Gallery(FindFields|MapsSidebar|Sidebar|Topbar)\b/.test(src)).toBe(false);
  });
});
