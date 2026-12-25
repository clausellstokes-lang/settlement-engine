/**
 * @vitest-environment jsdom
 *
 * libraryMobile.test.jsx — the Library surface's mobile (Phase 5c) pass.
 *
 * Verifies the mobile branch of the Library toolbar + bulk-action bar, and that
 * the desktop rendering is unchanged. The mobile flag is the shared
 * matchMedia-backed store (src/hooks/useIsMobile.js); jsdom has no matchMedia,
 * so we install a width-driven shim (mirrors tests/ui/mobile.smoke.test.jsx)
 * and flip the simulated viewport between desktop (1024px) and phone (360px).
 *
 * What we pin:
 *   1. On mobile, LibraryToolbar collapses the inline filter wall into a
 *      Filters BottomSheet trigger; the secondary chips are NOT in the DOM until
 *      the sheet is opened.
 *   2. On desktop, LibraryToolbar keeps its inline Filters disclosure (opening
 *      it reveals the chips inline, no sheet).
 *   3. On mobile, BulkActionBar still exposes every bulk action, in the one row
 *      that wraps at every width (RE-AIMED 2026-12-24, the bar on the paper: it
 *      stacked as a column before), "Delete" and "Done" at its right end.
 */

import React from 'react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test, expect, afterEach, beforeAll, afterAll, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import LibraryToolbar from '../../src/components/library/LibraryToolbar.jsx';
import BulkActionBar from '../../src/components/settlements/BulkActionBar.jsx';
// RE-AIMED (the second pass, sheet 8, row 797): the "Filters" press stands only while the Realm is open, so this file
// reads that face with the Realm opened by the one helper; the closed face is held by doorsCuresLibraryFilters.
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) =>
  (await import('../helpers/openDoors.js')).openDoors(await importOriginal(), ['realm']));
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), launchControlsShown: () => true })); // the launch-locked controls drawn (the owner's word of 2026-12-18; CURES AFTER 17, (33))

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
    query: '', setQuery: vi.fn(),
    sort: 'recent', setSort: vi.fn(),
    filters: {}, setFilters: vi.fn(),
    totalCount: 3, visibleCount: 3,
    campaigns: [],
    selectMode: false, onToggleSelectMode: vi.fn(),
    ...overrides,
  };
}

describe('LibraryToolbar — mobile filter sheet', () => {
  test('desktop: the inline Filters disclosure reveals chips inline (no sheet)', () => {
    setViewportWidth(1024);
    render(<LibraryToolbar {...toolbarProps()} />);
    // The filter panel is closed by default and renders inline on open.
    expect(screen.queryByTestId('library-filter-panel')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Filters/i }));
    const panel = screen.getByTestId('library-filter-panel');
    expect(panel).toBeTruthy();
    // A secondary chip is present once the inline disclosure is open.
    // SPELLING 1 (the owner, 2026-12-19, "Do British spelling everywhere"; the chair's ruling of 17:09 UTC): the word moved to its British form.
    expect(screen.getByRole('button', { name: 'Has neighbours' })).toBeTruthy();
  });

  test('mobile: Filters is a sheet trigger; chips are hidden until opened', () => {
    setViewportWidth(360);
    render(<LibraryToolbar {...toolbarProps()} />);
    // Search + Sort + a Filters trigger; the secondary chips are NOT yet mounted.
    expect(screen.queryByRole('button', { name: 'Has neighbours' })).toBeNull();
    expect(screen.queryByTestId('library-filter-panel')).toBeNull();
    const trigger = screen.getByRole('button', { name: /Filters/i });
    // RE-AIMED (POP-UPS 7, K4: the Filters row unfolds in place): was aria-haspopup "dialog"; now no pop-up, a closed fold.
    expect(trigger.getAttribute('aria-haspopup')).toBeNull();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  test('mobile: opening the Filters sheet reveals the phase lens + secondary chips', () => {
    setViewportWidth(360);
    render(<LibraryToolbar {...toolbarProps()} />);
    fireEvent.click(screen.getByRole('button', { name: /Filters/i }));
    // RE-AIMED (POP-UPS 7, K4): was a modal dialog with the filter body inside; now no dialog, the row in the flow.
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByTestId('library-filter-panel')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Needs attention' })).toBeTruthy();
    // The phase lens (a Segmented control) is in the sheet too.
    expect(screen.getByRole('button', { name: 'Not canon' })).toBeTruthy();
  });
});

describe('BulkActionBar — one row that wraps, at every width', () => {
  function bulk(overrides = {}) {
    return {
      selectedIds: new Set(['a', 'b']),
      addToCampaignBulk: vi.fn(),
      canonizeBulk: vi.fn(),
      exportBulk: vi.fn(),
      setDeleteConfirm: vi.fn(),
      clear: vi.fn(),
      confirmDelete: vi.fn(),
      deleteConfirm: false,
      exportError: null,
      ...overrides,
    };
  }

  for (const [face, width] of [['desktop', 1024], ['mobile', 360]]) {
    test(`${face}: one row holds every action in one order, "Delete" and "Done" at its right end`, () => {
      setViewportWidth(width);
      render(<BulkActionBar bulk={bulk()} campaigns={[]} canManageCampaigns={false} />);
      const row = screen.getByTestId('bulk-action-bar').querySelector('.lib-bulk__row');
      expect([...row.querySelectorAll('button')].map((b) => b.textContent.replace('Available at launch', '').trim()))
        .toEqual(['Export settlements (JSON)', 'Delete', 'Done']);
      expect([...row.querySelectorAll('.lib-bulk__end button')].map((b) => b.textContent.trim())).toEqual(['Delete', 'Done']);
      expect(row.lastElementChild.className).toBe('lib-bulk__end');
    });
  }

  test('the sheet lets the row wrap and holds its end at the right', () => {
    const css = readFileSync(join(__dirname, '../../src/styles/librarySheet.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const rule = (sel) => css.match(new RegExp(`\\.sg ${sel.replace(/[.]/g, '\\.')} \\{([^}]*)\\}`))?.[1] || '';
    expect(rule('.lib-bulk__row')).toMatch(/flex-wrap:\s*wrap/);
    expect(rule('.lib-bulk__end')).toMatch(/margin-left:\s*auto/);
  });
});
