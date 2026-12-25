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
 *
 * RE-AIMED (CURES AFTER 16, unit (5c); the chair's words of 12:15 and 12:32 UTC on 2026-12-19, and of 13:02 UTC: the letters
 * win). At 0 and 1 px a side a pressed option's last letters stood on the pale fade of its blot. Each side's padding is now the
 * smallest that puts every letter of a pressed option, and of an option under the pointer, on ink darker than mid grey, measured
 * on the built site at 1440 (pressed, pressed and turned grey by the pointer on another of its set, and under the pointer) and
 * at 390 (pressed) (docs/chair/2026-12-17/twenty-second/cures-after/tools/n5bLegible.measure.mjs, its ground capture made
 * right): the Powers row 4 px a side (at 390: 4 and 1 leaves "Military" 3, 3 and 4 leaves "Magic" 8; at 1440, grey, 4 and 3
 * leaves "Magic" 2); the Institutions
 * page's sizes 2 px on the left and 4 px on the right (at 390: 2 and 3 leaves "Metropolis" 1, 1 and 5 leaves "Thorpe" 1). At
 * 1440 alone the floor is 1 and 2 on both rows. Neither row then holds one line at 1440, so both wrap EVENLY, four options
 * above three, no option alone on a line: a row of seven options is held to 340 px (four fit, five do not), as at 390, where
 * the row is 350 px. Before, these cases read 1 px
 * a side (Institutions) and 0 px a side (Powers), and nothing of the wrap; every other assertion is as it was.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { render, cleanup } from '@testing-library/react';
import { InstitutionsTab, PowerTab_ } from '../../src/components/compendium/CatalogTabs.jsx';

afterEach(cleanup);

const sides = (c) => [...c.querySelector('.cx-filters').querySelectorAll('button')].map((b) => [b.textContent, b.style.paddingLeft, b.style.paddingRight]);

describe('the Compendium\'s rows of options keep every letter on the ink and wrap evenly at 1440', () => {
  it('the Institutions page\'s seven sizes: 2 px on the left, 4 px on the right', () => {
    const { container } = render(<InstitutionsTab search="" />);
    const rows = sides(container);
    expect(rows).toHaveLength(7);
    for (const [word, l, r] of rows) expect([word, l, r]).toEqual([word, '2px', '4px']);
  });
  it('the Powers page has no row of options (sheet 11, row 1388): its links bring each part', () => {
    const { container } = render(<PowerTab_ search="" />);
    expect(container.querySelectorAll('.sg-jump a').length).toBeGreaterThan(8); // anchored: the page and its links stand
    expect(container.querySelector('.cx-filters')).toBeNull();
  });
  // RE-AIMED (2026-12-25): on the wide paper the seven stand on one line from 768 px up (572 px of the 624 there); under it they wrap as before.
  it('a row of seven options is held to 340 px under 768 px alone, so there it wraps four above three, no option alone on a line', () => {
    const css = readFileSync('src/styles/compendiumPage.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const rule = css.match(/@media \(max-width: 767px\) \{ \.sg \.cx-filters:has\(> :nth-child\(7\):last-child\) \{([^}]*)\} \}/);
    expect(rule, 'the seven options\' rule').toBeTruthy();
    expect(rule[1].match(/(?:^|;)\s*max-width:\s*([^;]+);/)?.[1].trim()).toBe('340px');
    expect(css.match(/:nth-child\(7\):last-child/g), 'and nowhere else').toHaveLength(1);
  });
});
