/** @vitest-environment jsdom */
/**
 * tests/design/galleryListGuards.test.jsx: the Gallery's list (`/gallery`), the guards its recomposition in the
 * site grammar stands behind (SITE-PAGE GALLERY, seventeenth chair; lane STATE
 * `docs/chair/2026-12-08/seventeenth/site-pages/gallery/STATE.md`).
 *
 * THREE ARMS, each driven through the real GalleryPage, the real useGalleryPageState and the real
 * src/lib/gallery.js against a mocked Supabase client (the seam galleryListErrorSurface.test.jsx uses):
 *
 * 1. THE CEILING: the filter values a visitor sees at once on opening the page, with nothing applied, at a desk
 *    and on a phone (a tick box or a pressed-state chip not inside a closed fold). A ceiling that may ONLY FALL:
 *    the figure must equal the ceiling, so a fall is recorded by lowering the ceiling in the same change.
 *    Base (the join ea155aa2ad, measured in part 0): 40 at a desk (34 chips, 6 tick boxes), 0 on a phone.
 * 2. THE COMPOSITION: the list's root is the grammar's (`.sg` holding one `.sg-sheet`); no element of its body
 *    carries an inline font size, a left stripe, a rounded corner, a shadow or a fill of its own; the page's
 *    anchors resolve (`#gallery-search`, the polite count line, the tabs' group "Gallery view"). RED at the base.
 * 3. THE BEHAVIOUR: for a fixed set of choices the page asks the server the same question (every RPC name and its
 *    arguments, in order) and leaves the address as it was, equal to the record made at the base by execution
 *    (`galleryListGuards.base.json`; `GALLERY_GUARD_RECORD=1` rewrites it, at the base only).
 * 4. THE GROUND: in the real VIEW_GROUNDS (no seam), the list and its hubs stand on the wash (a hub since SITE-PAGE
 *    GALLERY 10); every other page of the view (a frame, the players' link) resolves field for field as on the base
 *    (`viewPages.today.json`).
 *    RED while the view was listed whole (the TEMPORARY entry of f80dcc145).
 * 5. THE CASE OF A VALUE OUTSIDE THE VOCABULARY (the chair's CHOICE (1), SITE-PAGE GALLERY 4), on the real
 *    GalleryListCard: in the facts line a tier or a terrain with no label prints inside the capitalising class
 *    (`.gx-cap`), as the base cased it; a value with a label prints its label to the character, with no wrapper.
 *    RED before the span; its plant (the wrapper removed) reds it.
 * 6. THE CLEAR CONTROL'S SPOKEN NAME (the chair's ruling on the reader's finding 1.1, SITE-PAGE GALLERY 5), with a
 *    filter applied, through the real page: at a desk the control speaks the words it shows, "Clear all", and nothing
 *    more; on a phone it speaks what the base's phone sheet spoke, "Clear all 1 active filters". RED at cec81e11fd
 *    (the desk spoke the phone's label).
 * 7. THE DOOR ON THE APPLIED LINE (SITE-PAGE GALLERY 8, the merge of the join's DOORS 28, U3): while the Realm and
 *    custom content are closed (the real doors, no seam), a state naming "Has patron deity" does not print it in the
 *    applied line, since a filter that is not drawn is not applied; the value applied beside it prints. The drawing
 *    and the count are held by tests/components/doorsCuresGalleryFilters.test.jsx. RED with the door's question taken
 *    off the applied line.
 */
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  supa: { rpc: null },
  nav: { navigate: null },
  mobile: false,
  storeState: {
    auth: { user: null },
    savedSettlementsLoaded: true,
    savedSettlementsOwnerId: null,
    savedSettlementsHydrationGeneration: 0,
    setSavedSettlements: () => {},
  },
}));

vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { rpc: (...args) => mocks.supa.rpc(...args), from: () => ({}) },
  setSessionPersistence: () => {},
  hasActiveRecoveryFlow: () => false,
  consumeRecoveryFlow: () => null,
}));
vi.mock('../../src/lib/saves.js', () => ({ saves: { list: () => Promise.resolve([]) } }));
vi.mock('../../src/hooks/useRoute.js', () => ({ navigate: (...a) => mocks.nav.navigate(...a) }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => mocks.mobile, isMobileNow: () => mocks.mobile }));
vi.mock('../../src/store/index.js', () => ({
  useStore: Object.assign(selector => selector(mocks.storeState), { getState: () => mocks.storeState }),
}));
vi.mock('../../src/components/PublicDossierView.jsx', () => ({ default: () => <div data-testid="public-dossier" /> }));

import GalleryPage from '../../src/components/GalleryPage.jsx';
import GalleryListCard from '../../src/components/gallery/GalleryListCard.jsx';
import { appliedValues } from '../../src/components/gallery/GallerySidebar.jsx';
import { DOOR, doorClosed } from '../../src/lib/underDevelopment.js';
import { resolveLocation } from '../../src/lib/routes.js';
import { resolveViewBackground, viewPage } from '../../src/config/pageBackgrounds.js';

// The ceiling (arm 1). Lowered, never raised: equal to the figure the page shows.
const CEILING = { desk: 0, phone: 0 };

const ROWS = [
  { id: 'd1', public_slug: 'dunham', name: 'Dunham', tier: 'town', terrain: 'riverside', population: 141, total_count: 2 },
  { id: 'm1', public_slug: 'mossgate', name: 'Mossgate', tier: 'town', terrain: 'coastal', population: 2392, total_count: 2 },
];

let calls;
beforeEach(() => {
  calls = [];
  mocks.mobile = false;
  mocks.nav.navigate = vi.fn();
  mocks.supa.rpc = vi.fn(async (name, args) => {
    // the listing's own question is the record; the summaries of what it answered are asked beside it (MEND 1 (B); tests/ui/gallerySummaryOnCard.test.jsx)
    if (name !== 'get_gallery_summaries') calls.push([name, args ?? null]);
    return { data: name === 'list_gallery_dossiers' ? ROWS : [], error: null };
  });
  window.localStorage.clear();
  window.history.replaceState(null, '', '/gallery');
});
afterEach(() => { cleanup(); });

/** The filter values shown at once: a tick box or a pressed-state chip, not a tab, not inside a closed fold. */
function shownFilterValues() {
  const all = [...document.querySelectorAll('input[type="checkbox"], button[aria-pressed]')];
  return all.filter(el => !el.closest('[aria-label="Gallery view"]')
    && !el.closest('details:not([open])')
    && !/^(Like|Remove like|Sign in to like)/.test(el.getAttribute('aria-label') || ''));
}

async function settle() {
  await waitFor(() => expect(screen.getByText(/2 settlements/)).toBeTruthy());
}

/** A filter value by its printed name, whichever control draws it (a chip at the base, a tick box at the tip). */
function filterControl(name) {
  const box = screen.queryAllByRole('checkbox', { name, hidden: true });
  if (box.length) return box[0];
  return screen.getAllByRole('button', { name, hidden: true }).find(b => b.hasAttribute('aria-pressed'));
}

describe('THE CEILING: filter values shown at once on opening, nothing applied (may only fall)', () => {
  for (const width of ['desk', 'phone']) {
    test(`${width}: the figure equals the ceiling ${CEILING[width]}`, async () => {
      mocks.mobile = width === 'phone';
      render(<GalleryPage onNavigate={() => {}} />);
      await settle();
      expect(shownFilterValues().length).toBe(CEILING[width]);
    });
  }
});

describe('THE COMPOSITION: the list stands in the grammar', () => {
  for (const width of ['desk', 'phone']) {
    test(`${width}: root .sg with one .sg-sheet; no inline size, stripe, corner, shadow or fill; anchors present`, async () => {
      mocks.mobile = width === 'phone';
      const { container } = render(<GalleryPage onNavigate={() => {}} />);
      await settle();
      const root = container.firstElementChild;
      expect(root?.classList.contains('sg')).toBe(true);
      expect(root.querySelectorAll(':scope > .sg-sheet').length).toBe(1);
      // A shared primitive (Button, IconButton: `.sf-btn`) is used as drawn, and the picture (`.gx-pic`) is the
      // subject's own material: neither is the page's own body text.
      const offenders = [...root.querySelectorAll('[style]')].filter(el => !el.closest('.sf-btn, .gx-pic')).filter((el) => {
        const s = el.style;
        return s.fontSize || s.borderLeft || s.borderLeftWidth || s.borderRadius || s.boxShadow
          || s.background || s.backgroundColor || s.backgroundImage;
      }).map(el => `${el.tagName.toLowerCase()}.${el.className}: ${el.getAttribute('style')}`);
      expect(offenders).toEqual([]);
      expect(root.querySelector('#gallery-search')).not.toBeNull();
      // RE-AIMED (CURES AFTER 18, unit (GT); the owner's word of about 17:17 UTC on 2026-12-19 and the chair's ruling of 18:06
      // UTC): while the switch hides Maps and Campaigns (the build as it is) the Gallery draws no tab row.
      expect(within(root).queryByRole('group', { name: 'Gallery view' })).toBeNull();
      const status = root.querySelector('[role="status"][aria-live="polite"]');
      expect(status?.textContent).toBe('2 settlements'); // RE-AIMED (STRICT D, the chair's ruling of 08:59 UTC), D58
    });
  }
});

const RECORD = path.join(path.dirname(new URL(import.meta.url).pathname), 'galleryListGuards.base.json');
const CHOICES = {
  none: [],
  sizeTown: [['filter', 'Town']],
  sizeTownRiverValley: [['filter', 'Town'], ['filter', 'River valley']], // RE-AIMED (STRICT D, D35 to D41, the chair's ruling of 08:59 UTC): was 'River Valley'
  hasImage: [['filter', 'With a cover image']], // RE-AIMED (STRICT D, D50)
  searchMoss: [['search', 'moss']],
  sortNewest: [['sort', 'newest']],
};

describe('THE BEHAVIOUR: the same choices ask the server the same question and leave the address as it was', () => {
  const record = {};
  for (const [key, steps] of Object.entries(CHOICES)) {
    test(key, async () => {
      render(<GalleryPage onNavigate={() => {}} />);
      await settle();
      for (const [kind, value] of steps) {
        const before = calls.length;
        if (kind === 'filter') fireEvent.click(filterControl(value));
        if (kind === 'search') fireEvent.change(document.querySelector('#gallery-search'), { target: { value } });
        if (kind === 'sort') fireEvent.change(screen.getByRole('combobox', { name: 'Sort by' }), { target: { value } });
        await waitFor(() => expect(calls.length).toBeGreaterThan(before), { timeout: 2000 });
        await settle();
      }
      const got = {
        calls,
        address: `${window.location.pathname}${window.location.search}`,
        navigated: mocks.nav.navigate.mock.calls,
      };
      // SET TO THE NEW TRUTH 2026-12-25 (SEARCH IDEAS): with typed words go those the site's table gives for them, two keys of `filters` and
      // nothing else (tests/domain/search/searchGalleryWords.test.js); the rest of the question is the recorded one.
      for (const [, ask] of calls) {
        const { words, related, ...filters } = ask.filters;
        if (ask.search_query) expect([...(words || []), ...(related || [])].length).toBeGreaterThan(0);
        else expect([words, related]).toEqual([undefined, undefined]);
        expect([...(words || []), ...(related || [])].length).toBeLessThanOrEqual(12);
        ask.filters = filters;
      }
      record[key] = got;
      if (process.env.GALLERY_GUARD_RECORD === '1') {
        const prior = fs.existsSync(RECORD) ? JSON.parse(fs.readFileSync(RECORD, 'utf8')) : {};
        fs.writeFileSync(RECORD, `${JSON.stringify({ ...prior, [key]: got }, null, 2)}\n`);
        return;
      }
      const base = JSON.parse(fs.readFileSync(RECORD, 'utf8'));
      expect(got).toEqual(base[key]);
    });
  }
});

describe("THE GROUND: the list and its hubs stand on the wash; every other page of the view keeps today's ground", () => {
  const FIELDS = ['url', 'href', 'type', 'isFlow', 'clean', 'paintedBelowHeader', 'scrimProfile', 'ground', 'washName', 'width'];
  const TODAY = JSON.parse(fs.readFileSync(path.join(path.dirname(RECORD), '../config/viewPages.today.json'), 'utf8'));
  const argsOf = (key) => {
    const address = key.slice(0, key.lastIndexOf(' '));
    const [mode, settled] = key.slice(key.lastIndexOf(' ') + 1).split('/');
    const { view, params } = resolveLocation(address);
    const search = address.includes('?') ? address.slice(address.indexOf('?')) : '';
    return { view, params, search, wizardMode: mode === 'null' ? null : mode, settlement: settled === 'true' };
  };
  const keys = Object.keys(TODAY).filter((k) => argsOf(k).view === 'gallery');
  const others = keys.filter((k) => viewPage(argsOf(k)) !== 'list');

  test('the table holds the list, a hub and a frame of the view', () => {
    const pages = new Set(keys.map((k) => viewPage(argsOf(k))));
    expect([...pages].sort()).toEqual(['frame', 'hub', 'list']);
  });
  test('the list: the wash named gallery on the working sheet, over the base painting', () => {
    const r = resolveViewBackground(argsOf('/gallery null/false'));
    expect([r.ground, r.washName, r.width]).toEqual(['wash', 'gallery', 'working']);
    expect(FIELDS.slice(0, 7).map((f) => r[f])).toEqual(TODAY['/gallery null/false'].slice(0, 7));
  });
  // RE-AIMED (SITE-PAGE GALLERY 10, the hubs' form, under the chair's signature in its seating, N-96): it pinned a hub
  // on today's ground field for field; a hub's ground becomes the list's (the scoped entry `pages.hub`), so it pins a
  // hub as it pins the list (the wash named gallery on the working sheet, over the base painting, field for field),
  // and every other page of the view (a frame, the players' link) still on today's ground, field for field.
  for (const key of others) {
    const page = viewPage(argsOf(key));
    if (page === 'hub') {
      test(`hub ${key}: the list's ground (the wash named gallery on the working sheet, over the base painting)`, () => {
        const r = resolveViewBackground(argsOf(key));
        expect([r.ground, r.washName, r.width]).toEqual(['wash', 'gallery', 'working']);
        expect(FIELDS.slice(0, 7).map((f) => r[f])).toEqual(TODAY[key].slice(0, 7));
      });
      continue;
    }
    // RE-AIMED BY CURES REDS 1 (X-7 point 5 (a): the one merge joined the public frame on the dossier's wash, and the joining
    // stands): a frame of the view stands on the wash named dossier on the dossier's sheet, the first seven fields today's, as the
    // hubs are pinned above; every other page of the view still on today's ground, field for field.
    if (page === 'frame') {
      test(`frame ${key}: the dossier's ground (the wash named dossier on the dossier's sheet)`, () => {
        const r = resolveViewBackground(argsOf(key));
        expect([r.ground, r.washName, r.width]).toEqual(['wash', 'dossier', 'dossier']);
        expect(FIELDS.slice(0, 7).map((f) => r[f])).toEqual(TODAY[key].slice(0, 7));
      });
      continue;
    }
    test(`${page} ${key}: today's ground, field for field`, () => {
      const r = resolveViewBackground(argsOf(key));
      expect(FIELDS.map((f) => r[f])).toEqual(TODAY[key]);
    });
  }
  test('the frame is among the pages that keep today\'s ground', () => {
    expect(others.filter((k) => viewPage(argsOf(k)) === 'frame').length).toBeGreaterThan(0);
  });
});

describe('THE CASE: a value outside the vocabulary is cased on the card as the base cased it', () => {
  const facts = (item) => {
    const { container } = render(
      <ul><GalleryListCard item={{ slug: 's', name: 'S', ...item }} onOpen={() => {}} onVote={() => {}} voting={false} /></ul>,
    );
    return container.querySelector('.sg-card-meta');
  };
  test('an unlabelled tier and an unlabelled terrain each print inside .gx-cap', () => {
    const line = facts({ tier: 'outpost', terrain: 'river', population: 141 });
    expect(line.textContent).toBe('outpost · river · population 141'); // RE-AIMED (SITE-PAGE GALLERY 12): the Founding Worlds' separator
    expect([...line.querySelectorAll('.gx-cap')].map((el) => el.textContent)).toEqual(['outpost', 'river']);
  });
  test('a labelled tier and a labelled terrain print their labels to the character, unwrapped', () => {
    const line = facts({ tier: 'town', terrain: 'riverside', population: 141 });
    expect(line.textContent).toBe('Town · River valley · population 141'); // RE-AIMED (STRICT D, D35 to D41, the chair's ruling of 08:59 UTC): was 'River Valley' // RE-AIMED (SITE-PAGE GALLERY 12): the Founding Worlds' separator
    expect(line.children.length).toBe(0);
  });
});

describe("THE CLEAR CONTROL'S SPOKEN NAME, a filter applied: at a desk the words it shows, on a phone the base's", () => {
  const SPOKEN = { desk: 'Clear filters', phone: 'Clear filters' }; // RE-AIMED (STRICT D, D56, D57): was 'Clear all' / 'Clear all 1 active filters'
  for (const width of ['desk', 'phone']) {
    test(`${width}: the control that shows "Clear all" speaks "${SPOKEN[width]}"`, async () => {
      mocks.mobile = width === 'phone';
      render(<GalleryPage onNavigate={() => {}} />);
      await settle();
      const before = calls.length;
      fireEvent.click(filterControl('Town'));
      await waitFor(() => expect(calls.length).toBeGreaterThan(before), { timeout: 2000 });
      await settle();
      const shown = screen.getAllByRole('button', { hidden: true }).filter((b) => b.textContent.trim() === 'Clear filters');
      expect(shown).toHaveLength(1);
      expect(screen.getByRole('button', { name: SPOKEN[width], hidden: true })).toBe(shown[0]);
    });
  }
});

describe('THE DOOR ON THE APPLIED LINE: a withheld filter is not printed as applied', () => {
  test('"Has patron deity" named in the state, the Realm and custom content closed: the line prints "Has image" alone', () => {
    expect(doorClosed(DOOR.REALM) && doorClosed(DOOR.CUSTOM_CONTENT), 'anchor: both doors stand closed').toBe(true);
    expect(appliedValues({ hasDeity: true, hasImage: true }).map(v => v.label)).toEqual(['With a cover image']); // RE-AIMED (STRICT D, D50)
  });
});
