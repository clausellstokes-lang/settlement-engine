/** @vitest-environment jsdom */
/**
 * lookSiteLibraryList.test.jsx (LOOK SITE 2, unit 2b): A SAVED SETTLEMENT'S LIST IN THE LIBRARY KEEPS THE LOOK'S LAWS.
 *
 * The Library's toolbar (`library/LibraryToolbar.jsx`), on its three faces (search alone under five saves, the desk's
 * row, the phone's stack), draws no rounded box: its strip, its search box and its sort box stand square, each box's
 * hairline kept. On a saved settlement's row (`settlements/SettlementCard.jsx`) the clock beside the saved date leaves,
 * since the date says it, and the round dot beside the health word (`settlements/HealthPip.jsx`) leaves, since the word
 * says it. Every word and control stays. Two icon-alone controls print a word (unit 2d, the chair's ruling of T-42 point
 * 4 (c)): a row's overflow "More" (spoken "More actions") and the search's "Clear" (spoken "Clear search").
 *
 * RE-AIMED (the owner, 2026-12-24: "The problem with action is that it creates a box"; "change action to visit"): the overflow is
 * gone, and the row's presses, "Visit" and "Delete", print words and open no menu; the search and the sort keep their hairline as
 * the line beneath them, drawn by the sheet (styles/libraryToolbar.css), as the Gallery's are.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import LibraryToolbar from '../../src/components/library/LibraryToolbar.jsx';
import { SettlementCard } from '../../src/components/settlements/SettlementCard.jsx';
import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';

// A width-driven matchMedia, as tests/components/libraryMobile.test.jsx sets it.
const ORIGINAL_INNER_WIDTH = window.innerWidth;
let currentWidth = 1024;
const liveMqls = new Set();
const evaluate = (q) => { const m = /max-width:\s*(\d+)px/.exec(q); return m ? currentWidth <= Number(m[1]) : false; };
if (typeof window.matchMedia !== 'function') {
  window.matchMedia = (query) => {
    const listeners = new Set();
    const mql = {
      media: query, matches: evaluate(query),
      addEventListener: (_e, fn) => listeners.add(fn), removeEventListener: (_e, fn) => listeners.delete(fn),
      addListener: (fn) => listeners.add(fn), removeListener: (fn) => listeners.delete(fn),
      __reevaluate: () => { const n = evaluate(query); if (n !== mql.matches) { mql.matches = n; listeners.forEach((fn) => fn({ matches: n })); } },
    };
    liveMqls.add(mql);
    return mql;
  };
}
function setViewportWidth(width) {
  currentWidth = width;
  Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: width });
  liveMqls.forEach((mql) => mql.__reevaluate?.());
}

beforeAll(async () => { await preloadCampaignRuntimeForStore(useStore); });
afterAll(() => setViewportWidth(ORIGINAL_INNER_WIDTH));
afterEach(cleanup);

const toolbarProps = (overrides = {}) => ({
  query: '', setQuery: vi.fn(), sort: 'recent', setSort: vi.fn(), filters: {}, setFilters: vi.fn(),
  totalCount: 6, visibleCount: 6, selectMode: false, onToggleSelectMode: vi.fn(), ...overrides,
});

/** What a sheet says for one selector, its comments left out. */
const sheet = (file) => readFileSync(join(import.meta.dirname, '../../src/styles', file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const said = (file, selector) => sheet(file).split('}').map((r) => r.split('{')).filter(([sel]) => sel.trim() === selector).map(([, body]) => body.trim()).join(' ');
/** Every element of the toolbar's own markup whose inline style rounds a corner. */
const rounded = (root) => [...root.querySelectorAll('*')].filter((el) => el.style && el.style.borderRadius
  && !/^0(px)?$/.test(el.style.borderRadius) && !el.closest('.sf-btn'));

describe('the Library\'s toolbar stands square on its three faces', () => {
  const faces = [
    ['search alone', 1024, { minimal: true, totalCount: 3, visibleCount: 3 }],
    ['the desk\'s row', 1024, {}],
    ['the phone\'s stack', 390, {}],
  ];
  for (const [name, width, overrides] of faces) {
    test(name, () => {
      setViewportWidth(width);
      const { container } = render(<LibraryToolbar {...toolbarProps(overrides)} />);
      // RE-AIMED (the second pass, sheet 8, row 799): under five settlements the bar is not drawn at all.
      if (overrides.minimal) { expect(container.innerHTML).toBe(''); return; }
      expect(rounded(container).map((el) => el.outerHTML.slice(0, 80))).toEqual([]);
      const search = screen.getByRole('searchbox', { name: 'Search' });
      // RE-AIMED BY LIBRARY SHEET 1 (unit 3; X-5 point 2 (i), point 28: search a ruled line to write on): the box went;
      // its hairline is kept as the line under the field, and nothing rounds it.
      expect(search.parentElement.style.border, 'no box round the search').toBe('');
      expect(said('libraryToolbar.css', '.sg .lib-search'), 'the search line keeps its hairline').toContain('border-bottom: 1px solid var(--oc-btn-border)');
      const sort = screen.getByRole('combobox', { name: 'Sort by' });
      expect(sort.closest('label').style.border, 'no box round the sort').toBe('');
      expect(said('libraryToolbar.css', '.sg .lib-find__sort > label'), 'the sort keeps its hairline').toContain('border-bottom: 1px solid var(--oc-btn-border)');
      expect(sheet('libraryToolbar.css').includes('radius'), 'and the sheet rounds nothing').toBe(false);
    });
  }
});

describe('a saved settlement\'s row: the words stand without their icons', () => {
  const save = {
    id: 's-peace', name: 'Greenhollow', tier: 'town', timestamp: Date.UTC(2026, 11, 15, 3, 36), savedAt: Date.UTC(2026, 11, 15, 3, 36),
    campaignState: { phase: 'draft' },
    settlement: {
      economicState: { prosperity: 'Comfortable' },
      config: { monsterThreat: 'safe', tradeRouteAccess: 'road' },
      powerStructure: { factions: [{ faction: 'Council', power: 100 }] },
    },
  };
  const props = {
    allModifiers: new Map(), onView: vi.fn(), deleteId: null, setDeleteId: vi.fn(), deleteConfirmed: vi.fn(),
    removeFromCampaign: vi.fn(), onCanonize: vi.fn(), currentCampaignId: null,
  };

  test('the saved date has no clock; the health word has no dot', () => {
    setViewportWidth(1024);
    render(<table><tbody><SettlementCard s={save} {...props} /></tbody></table>);
    const pip = screen.getByTestId('health-pip');
    expect(pip.textContent.trim(), 'the health word stays').not.toBe('');
    expect([...pip.querySelectorAll('span')].filter((s) => s.style.borderRadius), 'no round dot').toEqual([]);
    const dateLine = screen.getByText(/2026/).closest('div');
    expect(dateLine.querySelector('svg'), 'no clock beside the date').toBeNull();
    expect(screen.getByText('Greenhollow')).toBeTruthy();
    expect(screen.getAllByRole('button', { name: 'Visit Greenhollow' })[0]).toBeTruthy();
  });

  test('its presses print words, no sign; none of them opens a menu', () => {
    setViewportWidth(1024);
    const onView = vi.fn();
    render(<table><tbody><SettlementCard s={save} {...props} onView={onView} /></tbody></table>);
    const presses = [...document.querySelectorAll('[data-card-actions] button')];
    expect(presses.map((b) => b.textContent.trim())).toEqual(['Visit', 'Delete']);
    expect(presses.map((b) => b.querySelector('svg'))).toEqual([null, null]);
    expect(presses.map((b) => b.getAttribute('aria-haspopup'))).toEqual([null, null]);
    fireEvent.click(presses[0]);
    expect(onView.mock.calls).toEqual([[save]]);
    expect(screen.queryByRole('menu')).toBeNull();
  });
});

describe('the search\'s clear prints "Clear" on the three faces', () => {
  const faces = [['search alone', 1024, { minimal: true }], ['the desk\'s row', 1024, {}], ['the phone\'s stack', 390, {}]];
  for (const [name, width, overrides] of faces) {
    test(name, () => {
      setViewportWidth(width);
      const setQuery = vi.fn();
      const { container } = render(<LibraryToolbar {...toolbarProps({ query: 'green', setQuery, ...overrides })} />);
      if (overrides.minimal) { expect(container.innerHTML).toBe(''); return; } // row 799: nothing is drawn, so no Clear
      const clear = screen.getByRole('button', { name: 'Clear search' });
      expect(clear.textContent.trim()).toBe('Clear');
      fireEvent.click(clear);
      expect(setQuery).toHaveBeenCalledWith('');
    });
  }
});
