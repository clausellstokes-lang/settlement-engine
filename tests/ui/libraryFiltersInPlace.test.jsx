/**
 * @vitest-environment jsdom
 *
 * libraryFiltersInPlace.test.jsx: K4, THE LIBRARY'S FILTERS AT A PHONE'S WIDTH UNFOLD AS A ROW IN PLACE (POP-UPS 7, unit (5); the
 * owner's order of 13:01:52 UTC on 2026-12-20, the sign-in the one pop-up kept; the chair's ruling of 19:43 UTC: the Filters
 * sheets become a row that unfolds under the Filters control at a phone's width). No scrim, no fixed layer, no dialog: the
 * Filters press opens and folds a row under it holding the same status lens and chips. The desk's face is not touched.
 */

import React from 'react';
import { describe, test, expect, afterEach, beforeAll, afterAll, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import LibraryToolbar from '../../src/components/library/LibraryToolbar.jsx';
// RE-AIMED (the second pass, sheet 8, row 797): the "Filters" press stands only while the Realm is open, so this file
// reads that face with the Realm opened by the one helper; the closed face is held by doorsCuresLibraryFilters.
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) =>
  (await import('../helpers/openDoors.js')).openDoors(await importOriginal(), ['realm']));
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), launchControlsShown: () => true }));

// ── matchMedia width shim ─────────────────────────────────────────────────────
const ORIGINAL_INNER_WIDTH = window.innerWidth;
let currentWidth = ORIGINAL_INNER_WIDTH;
const liveMqls = new Set();

function evaluate(query) {
  const m = /max-width:\s*(\d+)px/.exec(query);
  return m ? currentWidth <= Number(m[1]) : false;
}

if (typeof window.matchMedia !== 'function') {
  window.matchMedia = (query) => {
    const listeners = new Set();
    const mql = {
      media: query,
      matches: evaluate(query),
      addEventListener: (_e, fn) => listeners.add(fn),
      removeEventListener: (_e, fn) => listeners.delete(fn),
      __reevaluate: () => {
        const next = evaluate(query);
        if (next !== mql.matches) {
          mql.matches = next;
          listeners.forEach((fn) => fn({ matches: next }));
        }
      },
    };
    liveMqls.add(mql);
    return mql;
  };
}

function setViewportWidth(width) {
  currentWidth = width;
  Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: width });
  liveMqls.forEach((mql) => mql.__reevaluate());
}

beforeAll(() => setViewportWidth(1024));
afterAll(() => setViewportWidth(ORIGINAL_INNER_WIDTH));
afterEach(cleanup);

function toolbarProps(overrides = {}) {
  return {
    query: '', setQuery: vi.fn(), sort: 'recent', setSort: vi.fn(), filters: {}, setFilters: vi.fn(),
    totalCount: 3, visibleCount: 3, selectMode: false, onToggleSelectMode: vi.fn(), ...overrides,
  };
}

describe('K4: the phone Filters row', () => {
  test('the press unfolds a row under it in the flow: no dialog, no fixed layer; a second press folds it', () => {
    setViewportWidth(360);
    const { container } = render(<LibraryToolbar {...toolbarProps({ filters: { inCrisis: true } })} />);
    const trigger = screen.getByRole('button', { name: /Filters/i });
    expect(trigger.getAttribute('aria-haspopup')).toBeNull();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.textContent).toContain('1');
    fireEvent.click(trigger);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect([...container.querySelectorAll('*')].some((el) => el.style.position === 'fixed')).toBe(false);
    const panel = screen.getByTestId('library-filter-panel');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.getAttribute('aria-controls')).toBe('library-filter-panel');
    expect(trigger.compareDocumentPosition(panel) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Needs attention' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Not canon' })).toBeTruthy();
    fireEvent.click(trigger);
    expect(screen.queryByTestId('library-filter-panel')).toBeNull();
  });
});
