/** @vitest-environment jsdom */
/**
 * lookSiteLibrarySearchMark.test.jsx (LOOK SITE 3, find F1 of the seating): THE LIBRARY'S SEARCH DRAWS NO CLEAR MARK
 * OF THE BROWSER'S OWN.
 *
 * The search field is a native search input, and the browser draws its own clear mark inside it once something is
 * typed, beside the word "Clear" the Library already prints. The mark is not drawn: the field carries the Library's
 * own class, and the Library's own sheet (`src/styles/libraryToolbar.css`, imported by the toolbar alone) sets that
 * class's `::-webkit-search-cancel-button` to no appearance and no display. The word "Clear" alone clears, as before.
 * jsdom draws no pseudo-element, so the rule is read from the sheet and its hold on the field is measured in a
 * browser (LOOK SITE 3's STATE).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import LibraryToolbar from '../../src/components/library/LibraryToolbar.jsx';

afterEach(cleanup);

const ROOT = join(__dirname, '..', '..');
const SHEET = 'src/styles/libraryToolbar.css';
const read = (rel) => { try { return readFileSync(join(ROOT, rel), 'utf8'); } catch { return ''; } };

describe('the Library\'s search field draws no clear mark of the browser\'s own', () => {
  test('the toolbar imports the Library\'s own sheet', () => {
    const source = read('src/components/library/LibraryToolbar.jsx');
    expect(source).toMatch(/^import '\.\.\/\.\.\/styles\/libraryToolbar\.css';$/m);
    // RE-AIMED (the second pass, sheet 8, row 799): two faces draw a field (the desk's and the phone's); each carries the class.
    // RE-AIMED (the Library in the Gallery's form, 2026-12-24): both faces draw the one field, written once.
    expect(source.match(/type="search"/g)).toHaveLength(1);
    expect(source.match(/className="sf-library-search"/g)).toHaveLength(1);
    expect(source.match(/\{searchField\}/g), 'on both faces').toHaveLength(2);
  });

  test('the sheet sets the field\'s cancel mark to no appearance and no display', () => {
    const css = read(SHEET).replace(/\/\*[\s\S]*?\*\//g, '');
    const rule = /\.sf-library-search::-webkit-search-cancel-button\s*\{([^}]*)\}/.exec(css);
    expect(rule, 'the rule for the field\'s cancel mark').not.toBeNull();
    expect(rule[1]).toMatch(/-webkit-appearance:\s*none/);
    expect(rule[1]).toMatch(/(^|[^-])appearance:\s*none/);
    expect(rule[1]).toMatch(/display:\s*none/);
  });

  const faces = [['search alone', { minimal: true, totalCount: 3, visibleCount: 3 }], ['the desk\'s row', {}]];
  for (const [name, overrides] of faces) {
    test(`${name}: the field carries the class; the word "Clear" alone clears`, () => {
      const setQuery = vi.fn();
      const { container } = render(<LibraryToolbar query="green" setQuery={setQuery} sort="recent" setSort={vi.fn()} filters={{}} setFilters={vi.fn()}
        totalCount={6} visibleCount={6} selectMode={false} onToggleSelectMode={vi.fn()} {...overrides} />);
      if (overrides.minimal) { expect(container.innerHTML).toBe(''); return; }
      const field = screen.getByRole('searchbox', { name: 'Search' });
      expect(field.getAttribute('type')).toBe('search');
      expect(field.classList.contains('sf-library-search')).toBe(true);
      const clear = screen.getByRole('button', { name: 'Clear search' });
      expect(clear.textContent.trim()).toBe('Clear');
      fireEvent.click(clear);
      expect(setQuery).toHaveBeenCalledWith('');
    });
  }
});
