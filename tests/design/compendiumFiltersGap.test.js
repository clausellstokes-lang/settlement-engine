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
  it('a row of options (.cx-filters) leaves at least 27 px between its options, on both axes', () => {
    const rule = css.match(/\.sg \.cx-filters \{([^}]*)\}/);
    expect(rule, 'the row\'s rule').toBeTruthy();
    const gap = rule[1].match(/(?:^|;)\s*gap:\s*([^;]+);/);
    expect(gap, 'one gap for both axes').toBeTruthy();
    const parts = gap[1].trim().split(/\s+/).map((v) => Number(v.replace(/px$/, '')));
    expect(parts.every((n) => Number.isFinite(n) && n >= 27), `gap ${gap[1]}`).toBe(true);
  });
});
