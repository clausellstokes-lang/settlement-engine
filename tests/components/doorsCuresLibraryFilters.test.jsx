/** @vitest-environment jsdom */
/**
 * doorsCuresLibraryFilters.test.jsx: THE LIBRARY'S FILTERS THAT CAN MATCH NOTHING (the doors lane,
 * DOORS 26 unit 2 (c), its Library half; the chair's ruling E-51 point 5 (d), rows 13 of the lane's
 * table, and the start file's measure (b), which found no open road to a patron deity).
 *
 * Guaranteed: WHILE THE REALM IS CLOSED THE LIBRARY DOES NOT DRAW "At war"; WHILE THE REALM AND
 * CUSTOM CONTENT ARE BOTH CLOSED IT DOES NOT DRAW "Has deity". A FILTER THAT IS NOT DRAWN IS NOT
 * APPLIED: a state naming a withheld filter narrows nothing and is not counted as an active filter
 * (the Library keeps its filters in the page's memory only: not in the address, not in the
 * browser). With the doors opened by the one helper: both chips, and both filters narrow as today.
 * RE-AIMED (the second pass, sheet 8, rows 773, 781, 782 and 797): "Has neighbours" waits with the Realm too, "Pending
 * edits" is gone, "In crisis" is "Needs attention", and while nothing but that one is left no "Filters" press is drawn.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const H = vi.hoisted(() => ({ open: null }));

vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});

import LibraryToolbar, { applyLibraryFilters } from '../../src/components/library/LibraryToolbar.jsx';

const SAVES = [
  { id: 'a', name: 'Alpha', settlement: { name: 'Alpha', config: { primaryDeitySnapshot: { name: 'Sol' } } } },
  { id: 'b', name: 'Beta', settlement: { name: 'Beta', config: {} } },
];
const WAR_CONTEXT = { liveWorldFor: () => null };
const ids = (list) => list.map((s) => s.id).sort();

function toolbar(filters = {}) {
  render(<LibraryToolbar query="" setQuery={() => {}} sort="recent" setSort={() => {}} filters={filters} setFilters={() => {}} totalCount={5} visibleCount={5} minimal={false} />);
  const press = [...document.querySelectorAll('button')].find((b) => b.textContent.startsWith('Filters'));
  if (press) fireEvent.click(press);
  return [...document.querySelectorAll('button')].map((b) => b.textContent);
}

beforeEach(() => { H.open = null; });
afterEach(cleanup);

describe('the doors closed: "At war" and "Has deity" are neither drawn nor applied', () => {
  test('no "Filters" press, and none of the chips that wait', () => {
    const chips = toolbar();
    for (const word of ['At war', 'Has deity', 'Has neighbours', 'Pending edits', 'In crisis']) {
      expectAbsentWithAnchor(chips, word, 'Not canon', 'the Library bar, doors closed');
    }
    expect(chips.filter((c) => c.startsWith('Filters'))).toEqual([]);
  });

  test('a state naming a withheld filter narrows nothing, and is not counted', () => {
    expect(ids(applyLibraryFilters(SAVES, { filters: { hasDeity: true } }))).toEqual(['a', 'b']);
    expect(ids(applyLibraryFilters(SAVES, { filters: { atWar: true } }, WAR_CONTEXT))).toEqual(['a', 'b']);
    expect(ids(applyLibraryFilters(SAVES, { filters: { hasNeighbours: true } }))).toEqual(['a', 'b']);
    toolbar({ hasDeity: true, atWar: true, hasNeighbours: true });
    expect(document.body.textContent).toContain('5 settlements');
    // anchored: this file reads words that stand in this same rendering or source, so an empty one reds there.
    expect(document.body.textContent).not.toContain('filter');
  });

  test('only custom content opened: "At war" still withheld; "Has deity" drawn and applied', () => {
    H.open = ['custom-content'];
    const chips = toolbar();
    expectAbsentWithAnchor(chips, 'At war', 'Has deity', 'the Library chips, custom content opened');
    expect(chips).toContain('Has deity');
    expect(chips).toContain('Needs attention');
    expect(ids(applyLibraryFilters(SAVES, { filters: { hasDeity: true } }))).toEqual(['a']);
    expect(ids(applyLibraryFilters(SAVES, { filters: { atWar: true } }, WAR_CONTEXT))).toEqual(['a', 'b']);
  });
});

describe('the doors opened by the helper: both chips, both filters as today', () => {
  test('the Realm opened: both chips drawn; both filters narrow', () => {
    H.open = ['realm'];
    const chips = toolbar({ hasDeity: true, atWar: true });
    expect(chips).toContain('At war');
    expect(chips).toContain('Has deity');
    expect(chips).toContain('Has neighbours');
    expect(chips.find((c) => c.startsWith('Filters'))).toMatch(/^Filters \(2\) [▾▴]$/);
    expect(ids(applyLibraryFilters(SAVES, { filters: { hasDeity: true } }))).toEqual(['a']);
    expect(ids(applyLibraryFilters(SAVES, { filters: { atWar: true } }, WAR_CONTEXT))).toEqual([]);
  });
});
