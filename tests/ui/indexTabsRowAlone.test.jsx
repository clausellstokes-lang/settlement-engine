/** @vitest-environment jsdom */
/**
 * indexTabsRowAlone.test.jsx: THE INDEX'S ROW ALONE MOVES (LOOK CHROME 2, the twentieth chair, T-34 point 3, 2026-12-15).
 * The chair's joined preview found a settlement's page that a reader could not wheel down: the kit's `IndexTabs`, mounted
 * live with a handler new at each render of its container, called the platform's own "into view" at every re-render, and
 * that call moved the WINDOW. RULED: (a) the device never moves the window, nor any scroller but its own row: the selected
 * tab is brought into view in its row by the row's own sideways scroll alone; (b) only when the selection changes, and once
 * at mount: never on a re-render that changes no selection, whatever the handler's identity.
 *   (1) mounted with a selection, re-rendered with a NEW handler and the same selection: the call into view is made on no
 *       element, the window is asked to go nowhere, and the row's sideways scroll is not touched;
 *   (2) a new selection out of view to the right: the row's own sideways scroll brings it just into view; no element is
 *       called into view; the window is asked to go nowhere;
 *   (3) a new selection out of view to the left: the row scrolls back by exactly what hid it;
 *   (4) a tab already in view: the row stays as the reader left it, even when the selection changes.
 * The layout is drawn by a stub of the boxes (jsdom lays nothing out): three tabs 120 wide, 140 apart, in a row 300 wide.
 */
import React from 'react';
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { IndexTabs } from '../../src/components/organic/Devices.jsx';

const GROUPS = [{ id: 'summary', label: 'Summary' }, { id: 'systems', label: 'Systems' }];
const TABS = [{ id: 'overview', label: 'Overview' }, { id: 'crisis', label: 'Crisis', tone: 'crisis' }, { id: 'rumors', label: 'Rumors & News' }];
const ROW = { left: 0, right: 300 };
const AT = { 'sf-tab-overview': 0, 'sf-tab-crisis': 140, 'sf-tab-rumors': 280 };
// RE-AIMED 2026-12-22 (RUN 2, 063c02443a, "clear of the fade"): the row asks for the fade's 40 px past the chosen tab and leans on the
// platform to stop at the row's own end, so the stub stops there as a browser does (the last tab ends at 400, the row is 300 wide).
const ROW_END = 100;

let calledIntoView;
let windowAsked;
let rowSets;
const scrolled = new WeakMap();
const box = (left, right) => ({ left, right, top: 0, bottom: 40, width: right - left, height: 40, x: left, y: 0 });
const isRow = (el) => el.getAttribute && el.getAttribute('aria-label') === 'Dossier pages';

beforeEach(() => {
  calledIntoView = [];
  windowAsked = [];
  rowSets = [];
  vi.stubGlobal('requestAnimationFrame', () => 0);
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function rect() {
    if (isRow(this)) return box(ROW.left, ROW.right);
    if (this.id in AT) {
      const row = this.closest('[aria-label="Dossier pages"]');
      const x = AT[this.id] - (scrolled.get(row) || 0);
      return box(x, x + 120);
    }
    return box(0, 0);
  });
  Object.defineProperty(HTMLDivElement.prototype, 'scrollLeft', {
    configurable: true,
    get() { return scrolled.get(this) || 0; },
    set(v) { const at = isRow(this) ? Math.min(ROW_END, Math.max(0, v)) : v; if (isRow(this) && at !== (scrolled.get(this) || 0)) rowSets.push(at); scrolled.set(this, at); },
  });
  Element.prototype.scrollIntoView = function intoView(o) { calledIntoView.push([this.id, o]); };
  for (const k of ['scrollTo', 'scrollBy', 'scroll']) vi.spyOn(window, k).mockImplementation((...a) => { windowAsked.push([k, ...a]); });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  delete HTMLDivElement.prototype.scrollLeft;
  delete Element.prototype.scrollIntoView;
});

const sel = (props = {}) => (
  <IndexTabs groups={GROUPS} active="summary" tabs={TABS} activeTab="overview" onGroup={() => {}} onTab={() => {}} {...props} />
);
const row = (container) => container.querySelector('[role="tablist"][aria-label="Dossier pages"]');

describe('the index\'s row alone moves (T-34 point 3)', () => {
  it('(1) a re-render with a NEW handler and the same selection moves nothing', () => {
    const { rerender } = render(sel());
    calledIntoView = []; windowAsked = []; rowSets = [];
    for (let i = 0; i < 5; i += 1) rerender(sel({ onTab: () => {}, onGroup: () => {} }));
    expect(calledIntoView, 'the call into view is made on no element').toEqual([]);
    expect(windowAsked, 'the window is asked to go nowhere').toEqual([]);
    expect(rowSets, 'the row\'s sideways scroll is not touched').toEqual([]);
  });

  it('(2) a new selection out of view to the right: the row\'s own sideways scroll brings it just into view', () => {
    const { container, rerender } = render(sel());
    rerender(sel({ activeTab: 'rumors' }));
    expect(calledIntoView).toEqual([]);
    expect(windowAsked).toEqual([]);
    expect(row(container).scrollLeft).toBe(100);
    const t = container.querySelector('#sf-tab-rumors').getBoundingClientRect();
    expect(t.left >= ROW.left && t.right <= ROW.right, 'the chosen tab stands in view in its row').toBe(true);
  });

  it('(3) a new selection out of view to the left: the row scrolls back by exactly what hid it', () => {
    const { container, rerender } = render(sel({ activeTab: 'rumors' }));
    expect(row(container).scrollLeft, 'once at mount').toBe(100);
    rerender(sel({ activeTab: 'overview' }));
    expect(row(container).scrollLeft).toBe(0);
    expect(calledIntoView).toEqual([]);
    expect(windowAsked).toEqual([]);
  });

  it('(4) a tab already in view: the row stays as the reader left it', () => {
    const { container, rerender } = render(sel());
    rerender(sel({ activeTab: 'crisis' }));
    expect(rowSets).toEqual([]);
    expect(row(container).scrollLeft).toBe(0);
  });
});
