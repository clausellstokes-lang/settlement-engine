/** @vitest-environment jsdom */
/**
 * lookSiteLibraryFinds.test.jsx (LOOK SITE 3, unit 3): THE FINDS ON THE LIBRARY'S LIST (the chair's T-43 point 6 (a)
 * and (b)).
 *
 * On a saved settlement's row (`settlements/SettlementCard.jsx`) the verb "Open" leaves its tinted box and is the kit's
 * word (no ground and no edge, the words in the page's ink and underlined in the hairline, as the kit's verb draws
 * them), the first of the row's words the heavier (a size above "More" beside it). Its spoken name, its handler and its
 * place are unchanged. The status of a saved settlement not yet canon prints the lifecycle's own label for that stage,
 * "Saved" (`lifecycle.labels.saved`), never "Draft", on the desk's row and in
 * the phone's folded line; "Canon" as before. The Library's search field (`library/LibraryToolbar.jsx`) stands on the
 * paper's token, on its three faces, its hairline kept.
 *
 * RE-AIMED (the owner, 2026-12-24: "The problem with action is that it creates a box"; "change action to visit"): the row's
 * "Actions" is gone, so the name is compared with the line's own presses, "Visit" and "Delete"; and the search and the sort stand
 * in the Gallery's form, drawn by the sheet (styles/libraryToolbar.css): no ground, no box, the line beneath.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import LibraryToolbar from '../../src/components/library/LibraryToolbar.jsx';
import { SettlementCard } from '../../src/components/settlements/SettlementCard.jsx';
import { BORDER, INK } from '../../src/components/theme.js';
import { t } from '../../src/copy/index.js';
import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
import { customPropertiesOf, everySheetUnderSrc, resolveLength } from '../helpers/sheetReader.js';

// A width-driven matchMedia, as tests/components/lookSiteLibraryList.test.jsx sets it.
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

/** What a sheet says for one selector, its comments left out. */
const sheet = (file) => readFileSync(join(import.meta.dirname, '../../src/styles', file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const said = (file, selector) => sheet(file).split('}').map((r) => r.split('{')).filter(([sel]) => sel.trim() === selector).map(([, body]) => body.trim()).join(' ');
/** A colour as jsdom serializes it in an inline style. */
const asDrawn = (colour) => { const el = document.createElement('i'); el.style.color = colour; return el.style.color; };
const px = (size) => Number.parseFloat(String(size));

const save = (phase) => ({
  id: `s-${phase}`, name: 'Greenhollow', tier: 'town', timestamp: Date.UTC(2026, 11, 15, 3, 36), savedAt: Date.UTC(2026, 11, 15, 3, 36),
  campaignState: { phase },
  settlement: {
    economicState: { prosperity: 'Comfortable' },
    config: { monsterThreat: 'safe', tradeRouteAccess: 'road' },
    powerStructure: { factions: [{ faction: 'Council', power: 100 }] },
  },
});
const props = () => ({
  allModifiers: new Map(), onView: vi.fn(), deleteId: null, setDeleteId: vi.fn(), deleteConfirmed: vi.fn(),
  removeFromCampaign: vi.fn(), onCanonize: vi.fn(), currentCampaignId: null,
});
const row = (s, p = props()) => render(<table><tbody><SettlementCard s={s} {...p} /></tbody></table>);

describe('a saved settlement\'s row: "Open" is the kit\'s word, the first the heavier', () => {
  test('no tinted box: no ground, no edge; the page\'s ink, underlined in the hairline; a size above the line\'s presses', () => {
    setViewportWidth(1024);
    const p = props();
    row(save('draft'), p);
    // RE-AIMED BY LIBRARY SHEET 1 (unit 3; X-5 point 2 (i), point 27: a settlement's name is the link that opens it,
    // and the separate "Open" goes; X-7 point 2 (a)): the control spoken "Visit Greenhollow" ("Open" before 2026-12-25) now prints the name, drawn
    // as the kit's word was, its weight the heading's; no separate "Open" stands in the row.
    const open = screen.getAllByRole('button', { name: 'Visit Greenhollow' })[0];
    expect(open.textContent.trim()).toBe('Greenhollow');
    expect(open.closest('h3'), 'the name link stands in the row\'s heading').toBeTruthy();
    expect(screen.queryByText('Open'), 'no separate "Open"').toBeNull();
    expect(open.style.getPropertyValue('--sf-btn-bg'), 'no ground').toBe('transparent');
    expect(open.style.borderStyle === 'none' || /^0(px)?/.test(open.style.border), 'no drawn edge').toBe(true);
    expect(open.style.color, 'the page\'s ink').toBe(asDrawn(INK));
    expect(open.style.textDecorationLine || open.style.textDecoration, 'the kit\'s word is underlined').toContain('underline');
    expect(open.style.textDecorationColor, 'in the hairline').toBe(asDrawn(BORDER));
    expect(open.style.fontSize, 'the name takes its heading\'s size').toBe('inherit');
    expect(open.closest('h3').style.fontSize, 'which is the sheet\'s').toBe('');
    // the sheet's sizes follow the window since the site has one wide paper, so the rule is resolved at the desk's width
    const heading = resolveLength(/font-size:\s*([^;]+);/.exec(said('siteGrammar.css', '.sg h3'))[1], 1024, customPropertiesOf(everySheetUnderSrc()));
    expect(heading, 'a size is read').toBeGreaterThan(0);
    for (const press of ['Visit Greenhollow', 'Delete Greenhollow']) {
      expect(heading, `the first the heavier: ${press}`).toBeGreaterThan(px(screen.getAllByRole('button', { name: press }).at(-1).style.fontSize));
    }
    fireEvent.click(open);
    expect(p.onView).toHaveBeenCalledTimes(1);
  });
});

describe('the status of a saved settlement not yet canon prints the lifecycle\'s label, never "Draft"', () => {
  const faces = [['the desk\'s row', 1024], ['the phone\'s folded line', 390]];
  for (const [name, width] of faces) {
    test(name, () => {
      setViewportWidth(width);
      expect(t('lifecycle.labels.saved')).toBe('Saved');
      const { container, unmount } = row(save('draft'));
      const text = container.textContent || '';
      expect(text).toContain('Greenhollow');
      // anchored: the row's own name is asserted present in the same text on the line above. In the Library every row is saved, so none says it.
      expect(text).not.toMatch(/Draft|Saved\b|, saved/);
      unmount();
      const canon = row(save('canon'));
      expect(canon.container.textContent).toContain('Canon');
      // anchored: the same row's status word "Canon" is asserted present in the same text on the line above.
      expect(canon.container.textContent).not.toContain('Saved');
    });
  }
});

describe('the Library\'s search field stands on the paper\'s token, on its three faces', () => {
  const faces = [['search alone', 1024, { minimal: true, totalCount: 3, visibleCount: 3 }], ['the desk\'s row', 1024, {}], ['the phone\'s stack', 390, {}]];
  for (const [name, width, overrides] of faces) {
    test(name, () => {
      setViewportWidth(width);
      const { container } = render(<LibraryToolbar query="" setQuery={vi.fn()} sort="recent" setSort={vi.fn()} filters={{}} setFilters={vi.fn()}
        totalCount={6} visibleCount={6} selectMode={false} onToggleSelectMode={vi.fn()} {...overrides} />);
      // RE-AIMED (the second pass, sheet 8, row 799): under five settlements the bar is not drawn at all.
      if (overrides.minimal) { expect(container.innerHTML).toBe(''); return; }
      const box = screen.getByRole('searchbox', { name: 'Search' }).parentElement;
      // RE-AIMED BY LIBRARY SHEET 1 (unit 3; X-5 point 2 (i), point 28: search a ruled line to write on): the field
      // stands on the sheet's own paper (no ground of its own, so the paper's token shows through) and its hairline is
      // kept as the line under it, no box round it.
      expect(box.getAttribute('style'), 'nothing of its own: no ground, no box').toBeNull();
      expect(box.className).toBe('lib-search');
      expect(said('libraryToolbar.css', '.sg .lib-search'), 'its hairline kept, as the line under it').toContain('border-bottom: 1px solid var(--oc-btn-border)');
      expect(/(^|[;\s])(background|border|border-(top|left|right))\s*:/.test(said('libraryToolbar.css', '.sg .lib-search')), 'no ground, no box').toBe(false);
      expect(said('libraryToolbar.css', '.sg .lib-search input.sf-library-search'), 'the sheet\'s own paper').toContain('background: transparent');
    });
  }
});

// LOOK SITE 4, unit 2 (the chair's T-46 point 6 (b)): the sort box beside the search, drawn once a library holds five
// saves or more, takes the field's own ground, the paper's token, on its two faces; its hairline, its word "Sort:" and
// its choices are unchanged. RE-AIMED (the Library's last boxes, 2026-12-24): the box is gone, the field is the Gallery's: its
// words "Sort by" above it, the paper itself its ground, the hairline the line beneath.
describe('the Library\'s sort stands on the paper as the search does, on its two faces', () => {
  const faces = [['the desk\'s row', 1024], ['the phone\'s stack', 390]];
  for (const [name, width] of faces) {
    test(name, () => {
      setViewportWidth(width);
      const setSort = vi.fn();
      render(<LibraryToolbar query="" setQuery={vi.fn()} sort="recent" setSort={setSort} filters={{}} setFilters={vi.fn()}
        totalCount={6} visibleCount={6} selectMode={false} onToggleSelectMode={vi.fn()} />);
      const select = screen.getByRole('combobox');
      const box = select.closest('label');
      expect(screen.getByLabelText('Sort by')).toBe(select);
      expect([box, select, box.parentElement].map((el) => el.getAttribute('style')), 'no ground and no box of its own').toEqual([null, null, null]);
      expect(box.parentElement.className).toBe('sg-field lib-find__sort');
      expect(said('libraryToolbar.css', '.sg .lib-find__sort > label'), 'its hairline kept, as the line under it').toBe('display: block; border-bottom: 1px solid var(--oc-btn-border);');
      fireEvent.change(select, { target: { value: select.options[1].value } });
      expect(setSort).toHaveBeenCalledWith(select.options[1].value);
    });
  }
});
