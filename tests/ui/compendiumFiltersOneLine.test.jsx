/**
 * @vitest-environment jsdom
 *
 * tests/ui/compendiumFiltersOneLine.test.jsx: THE ROWS OF OPTIONS ON ONE LINE (CURES AFTER 15, unit (5b); the chair's word of
 * 10:47 UTC on 2026-12-19, and its ruling of 11:49 UTC). After the rows' gap became 27 px (CURES AFTER 14, unit (5)), at 1440
 * the Institutions page's size row wrapped with "Metropolis" alone on a second line, and the Powers page's row with "Balanced"
 * alone; and at 27 px neighbours' blots still met with an option other than the first chosen (the pair tool,
 * docs/chair/2026-12-17/twenty-second/cures-after/tools/n5Pairs.measure.mjs). RULED: 30 px between options side by side, the
 * Institutions page's sizes 1 px a side, the Powers page's categories 0 px a side (the shared Button's 8 px cut): every row on
 * one line at 1440 (543.2 px and 547.9 px of 554), and no pair shares a pixel with any option chosen and the pointer on its
 * neighbour (STATE, CURES AFTER 15). The shared Button sets its padding inline, which a sheet cannot override under the
 * grammar's law (no `!important`), so the row's caller passes the side padding.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { InstitutionsTab, PowerTab_ } from '../../src/components/compendium/CatalogTabs.jsx';

afterEach(cleanup);

const sides = (c) => [...c.querySelector('.cx-filters').querySelectorAll('button')].map((b) => [b.textContent, b.style.paddingLeft, b.style.paddingRight]);

describe('the Compendium\'s rows of options stand on one line at 1440', () => {
  it('the Institutions page\'s seven sizes: 1 px a side', () => {
    const { container } = render(<InstitutionsTab search="" />);
    const rows = sides(container);
    expect(rows).toHaveLength(7);
    for (const [word, l, r] of rows) expect([word, l, r]).toEqual([word, '1px', '1px']);
  });
  it('the Powers page\'s categories: 0 px a side', () => {
    const { container } = render(<PowerTab_ search="" />);
    const rows = sides(container);
    expect(rows).toHaveLength(7);
    for (const [word, l, r] of rows) expect([word, l, r]).toEqual([word, '0px', '0px']);
  });
});
