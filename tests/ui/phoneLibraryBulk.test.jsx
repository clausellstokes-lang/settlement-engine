/** @vitest-environment jsdom */
/**
 * AT A PHONE'S WIDTH THE LIBRARY'S BULK BAR MOVES AND CANONIZES NO TOWN (PHONE VIEW 1; the chair's ruling of 06:32 UTC on
 * 2026-12-20, point (3)): at 390 the bar keeps Export, Delete and Done and draws no "Add to campaign" and no "Canonize"; at 601
 * and at 1440 it draws both, as before. A phone's width is `(max-width: 600px)`, the width the sheets turn at.
 * What is drawn, never what is allowed: the bulk actions' own checks are not touched.
 */
import React from 'react';
import { describe, test, expect, afterEach, afterAll, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import BulkActionBar from '../../src/components/settlements/BulkActionBar.jsx';
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), launchControlsShown: () => true }));

// a width shim for the hook's one store (src/hooks/useIsMobile.js): `max-width: Npx` read against the width set
const ORIGINAL = typeof window.matchMedia === 'function' ? window.matchMedia : null;
let width = 1440;
const live = new Set();
const evaluate = (q) => { const m = /max-width:\s*(\d+)px/.exec(q); return m ? width <= Number(m[1]) : false; };
window.matchMedia = (query) => {
  const subs = new Set();
  const mql = { media: query, matches: evaluate(query), addEventListener: (_e, fn) => subs.add(fn), removeEventListener: (_e, fn) => subs.delete(fn),
    renew: () => { const next = evaluate(query); if (next !== mql.matches) { mql.matches = next; subs.forEach((fn) => fn({ matches: next })); } } };
  live.add(mql);
  return mql;
};
const setWidth = (w) => { width = w; live.forEach((m) => m.renew()); };
afterEach(cleanup);
afterAll(() => { if (ORIGINAL) window.matchMedia = ORIGINAL; });

const bulk = () => ({ selectedIds: new Set(['a']), addToCampaignBulk: vi.fn(), canonizeBulk: vi.fn(), exportBulk: vi.fn(),
  setDeleteConfirm: vi.fn(), clear: vi.fn(), confirmDelete: vi.fn(), deleteConfirm: false, exportError: null });

describe('the bulk bar at a phone\'s width', () => {
  for (const w of [390, 601, 1440]) {
    test(`at ${w}`, () => {
      setWidth(w);
      render(<BulkActionBar bulk={bulk()} campaigns={[{ id: 'c1', name: 'Ravens' }]} canManageCampaigns />);
      expect(screen.getByRole('button', { name: /^Delete$/ }), 'Delete stays').toBeTruthy();
      expect(screen.getByRole('button', { name: /^Done$/ }), 'Done stays').toBeTruthy();
      const moves = screen.queryAllByRole('button', { name: /^(Add to campaign|Canonize)$/ }).length;
      // RE-AIMED (MEND 2 (H)): "Canonize" stands behind its closed switch (config/bookmarkLines.js): OLD 2 above a phone's width, NEW 1, "Add to campaign".
      expect(moves, w <= 600 ? 'no move and no canonize at a phone\'s width' : 'the move alone drawn above a phone\'s width').toBe(w <= 600 ? 0 : 1);
    });
  }
});
