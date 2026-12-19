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
 * browser). "Has neighbours" and the other chips stand. With the doors opened by the one helper:
 * both chips, and both filters narrow as today.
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
  fireEvent.click([...document.querySelectorAll('button')].find((b) => b.textContent.startsWith('Filters')));
  return [...document.querySelectorAll('button')].map((b) => b.textContent);
}

beforeEach(() => { H.open = null; });
afterEach(cleanup);

describe('the doors closed: "At war" and "Has deity" are neither drawn nor applied', () => {
  test('the chips: "At war" and "Has deity" absent; "Has neighbors" and "In crisis" stand', () => {
    const chips = toolbar();
    // SPELLING 1 (the owner, 2026-12-19, "Do British spelling everywhere"; the chair's ruling of 17:09 UTC): the word moved to its British form.
    expect(chips).toContain('Has neighbours');
    expect(chips).toContain('In crisis');
    expectAbsentWithAnchor(chips, 'At war', 'Has neighbours', 'the Library chips, doors closed');
    expectAbsentWithAnchor(chips, 'Has deity', 'Has neighbours', 'the Library chips, doors closed');
  });

  test('a state naming a withheld filter narrows nothing, and is not counted', () => {
    expect(ids(applyLibraryFilters(SAVES, { filters: { hasDeity: true } }))).toEqual(['a', 'b']);
    expect(ids(applyLibraryFilters(SAVES, { filters: { atWar: true } }, WAR_CONTEXT))).toEqual(['a', 'b']);
    const chips = toolbar({ hasDeity: true, atWar: true });
    expect(chips.find((c) => c.startsWith('Filters'))).toMatch(/^Filters [▾▴]$/);
  });

  test('only custom content opened: "At war" still withheld; "Has deity" drawn and applied', () => {
    H.open = ['custom-content'];
    const chips = toolbar();
    expectAbsentWithAnchor(chips, 'At war', 'Has deity', 'the Library chips, custom content opened');
    expect(chips).toContain('Has deity');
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
    expect(chips.find((c) => c.startsWith('Filters'))).toMatch(/^Filters \(2\) [▾▴]$/);
    expect(ids(applyLibraryFilters(SAVES, { filters: { hasDeity: true } }))).toEqual(['a']);
    expect(ids(applyLibraryFilters(SAVES, { filters: { atWar: true } }, WAR_CONTEXT))).toEqual([]);
  });
});
