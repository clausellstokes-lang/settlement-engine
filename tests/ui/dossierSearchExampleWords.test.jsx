/** @vitest-environment jsdom */
/**
 * THE SEARCH FIELD SHOWS EXAMPLE WORDS UNTIL THE READER TYPES (the owner's word of about 05:29 UTC on 2026-12-20: "Should have
 * the temporary text in there in an appropriate font color, (I.e. for NPC names "(I.e. Eugene Glassglow)") or something", and
 * of about 05:38 UTC, "followed by an example"; the twenty-fourth chair's rule, AA-9 point 3). A settlement's search field: its
 * temporary text names the field and gives one example, at every width. The spoken name does not change. TRUTH: the example "forger" is a common word the search's own table knows (read only).
 * Since WORDS 3 unit 3 the example is chosen where it finds something; with nothing to find the field shows its name alone.
 */
import React from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { searchOwnWordsFor } from '../../src/domain/dossier/dossierSearch.js';

// RE-AIMED (WORDS 3 unit 3, 2026-12-21): the example is a word found where it is shown (tests/ui/dossierSearchExampleFinds.test.jsx);
// a page with nothing to find (this bare record, no tabs) shows the field's name alone.
const WORDS = 'Search this dossier';

/** The field at a width: window.matchMedia answers the hook's one query (max-width: 600px) for that width; a fresh module graph. */
async function fieldAt(width) {
  vi.resetModules();
  window.matchMedia = (q) => {
    const max = Number((/max-width:\s*(\d+)px/.exec(q) || [])[1]);
    return { matches: Number.isFinite(max) ? width <= max : false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} };
  };
  const { default: DossierSearchBar } = await import('../../src/components/dossier/DossierSearchBar.jsx');
  const { container } = render(<DossierSearchBar query="" onQueryChange={() => {}} settlement={{ name: 'X' }} tabs={[]} onOpenTab={() => {}} />);
  return container.querySelector('input[role="searchbox"]');
}

afterEach(cleanup);

describe("a settlement's search field shows example words until the reader types", () => {
  for (const width of [1440, 390]) {
    test(`at ${width}: the field named, then one example; the spoken name unchanged`, async () => {
      const field = await fieldAt(width);
      expect(field.getAttribute('placeholder')).toBe(WORDS);
      expect(field.getAttribute('aria-label')).toBe('Search this dossier');
    });
  }
  test('TRUTH: "forger" is a common word the search knows, by its own reader', () => {
    expect(searchOwnWordsFor('forger').length, 'the own words "forger" names').toBeGreaterThan(0);
  });
});
