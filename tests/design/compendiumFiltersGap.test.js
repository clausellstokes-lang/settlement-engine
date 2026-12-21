/**
 * tests/design/compendiumFiltersGap.test.js: THE NEIGHBOURS' BLOTS (CURES AFTER 14, unit (5); the chair's ruling (B) of 10:34 UTC on
 * 2026-12-19; the owner's rule: no two ink blots that stand side by side overlap, and the area that turns black is the area that
 * reacts). In a Compendium row of options (`.cx-filters`) the chosen option's blot and the blot of the option under the pointer each
 * reach past their boxes; at the row's old gap of 5 px they met (562 pixels painted by both on the Institutions page at 1440). THE
 * MEASURE (docs/chair/2026-12-17/twenty-second/cures-after/tools/n5Blots.measure.mjs, and the gap search beside it in STATE) found
 * 27 px the smallest gap at which no pixel is painted by both, on every such row (Institutions, Powers, Operations, Living world) at
 * 1440; at 26 px one pair still shares 5. The gap is set on both axes, so wrapped rows stand apart too (a blot reaches 11 px above
 * and below). This case holds the row's gap at no less than the measured one; the built-site measure is the proof.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const css = readFileSync('src/styles/compendiumPage.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

describe('the Compendium\'s rows of options hold their blots apart', () => {
  // RE-AIMED (CURES AFTER 15, unit (5b), the chair's word of 10:47 UTC): this case read one gap of at least 27 px on both
  // axes. Each axis now stands at its own measured floor (the chair's ruling of 11:49 UTC): 30 px side by side, the smallest at
  // which no neighbours share a pixel with any option chosen and the pointer on the other (at 29 px Powers shares 5, Operations 7);
  // between wrapped lines 18 px, the smallest at which no pixel is painted by both above and below (at 17 px one pair shares 5).
  it('a row of options (.cx-filters) leaves 30 px between options side by side and 18 px between wrapped lines', () => {
    const rule = css.match(/\.sg \.cx-filters \{([^}]*)\}/);
    expect(rule, 'the row\'s rule').toBeTruthy();
    const gap = rule[1].match(/(?:^|;)\s*gap:\s*([^;]+);/);
    expect(gap, 'the row\'s gap').toBeTruthy();
    const parts = gap[1].trim().split(/\s+/);
    expect(parts, `gap ${gap[1]}: row, then column`).toEqual(['18px', '30px']);
  });
});
