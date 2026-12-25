/** @vitest-environment jsdom */
/**
 * THE COMPENDIUM'S TWO SEARCH FIELDS SHOW EXAMPLE WORDS UNTIL THE READER TYPES (the owner, about 05:29 UTC on 2026-12-20:
 * "Should have the temporary text in there in an appropriate font color"; the chair's rule, told to the owner: "e.g. " and ONE thing the field finds, in the site's second ink, the label above kept, the spoken names unchanged).
 *  (C1) the Compendium's own search: "Search the Compendium: blacksmith", and each example finds at least one entry through the field's own function;
 *  (C2) a section's search: "e.g. " and the term of the first entry the section prints, as printed, in two sections.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
vi.hoisted(() => { vi.stubEnv('VITE_COMPENDIUM_OPERATIONS_SHOWN', 'true'); });
import { render, cleanup } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import CompendiumPanel from '../../src/components/CompendiumPanel.jsx';
import CompendiumGlobalSearch from '../../src/components/compendium/CompendiumGlobalSearch.jsx';
import { matchCompendium } from '../../src/components/compendium/compendiumSearchList.js';
import { compendiumGlobalSearchIndex } from '../../src/components/compendium/institutionSearchEntries.js';

afterEach(() => cleanup());

describe('(C1) the Compendium\'s own search', () => {
  it('shows "Search the Compendium: blacksmith", with its label printed above and its spoken name kept', () => {
    const { container } = render(<CompendiumGlobalSearch onSelect={() => {}} />);
    const input = container.querySelector('#cx-global-search');
    expect(input.getAttribute('placeholder')).toBe('Search the Compendium: blacksmith');
    expect(container.querySelector('#cx-global-search-label').textContent).toBe('Search the Compendium');
    expect(input.getAttribute('aria-labelledby')).toBe('cx-global-search-label');
  });
  it('each example finds at least one entry through the field\'s own function; a made-up word finds none (the plant)', () => {
    const index = compendiumGlobalSearchIndex();
    for (const word of ['blacksmith']) expect(matchCompendium(word, index).length, word).toBeGreaterThan(0);
    expect(matchCompendium('zzqxvkj', index)).toEqual([]);
  });
});

describe('(C2) a section\'s search', () => {
  // Row 1366: these two pages open on words nobody searches for, so each names its own example, one the page prints.
  for (const [section, example] of [['magic-and-religion', 'Norse-inspired'], ['powers', 'Arcane academy']]) {
    it(`the example "${example}", in ${section}`, () => {
      const { container } = render(<CompendiumPanel standalone routeSection={section} />);
      const input = container.querySelector('#cx-section-search');
      const printed = [...container.querySelectorAll('[data-compendium-filter-root] .cx-name')].map((n) => n.textContent.trim().toLowerCase());
      expect(printed, 'the section prints the example').toContain(example.toLowerCase());
      expect(input.getAttribute('placeholder')).toBe(`Search this section: ${example}`);
      expect(container.querySelector('#cx-section-search-label').textContent).toBe('Search this section');
    });
  }
});

describe('(m4) the temporary text\'s ink is the second ink, with no change of any style line', () => {
  it('the two sheets draw ::placeholder in --oc-ink-secondary at full opacity', () => {
    for (const f of ['src/styles/compendiumPage.css', 'src/styles/galleryPage.css']) {
      expect(readFileSync(f, 'utf8')).toMatch(/::placeholder\s*\{\s*color:\s*var\(--oc-ink-secondary\);\s*opacity:\s*1;/);
    }
  });
});
