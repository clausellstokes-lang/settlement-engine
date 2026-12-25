/**
 * e2e/about-schematics-phone.spec.js: ABOUT'S SCHEMATICS AT A PHONE'S OWN PROPORTIONS (CURES LOOK 4, unit (j); the twenty-first
 * chair's order of 13:31 UTC on 2026-12-16). jsdom has no layout, so the size a word renders at (its font size times the drawing's
 * scale, the viewBox's width against the box it is drawn in) is measured here, in a real layout engine:
 *   1. at 390 every word of the schematic (one since the long pages, 2026-12-21) renders at 14 CSS px or more, and the drawing shown is the stacked phone one;
 *   2. the CONTROL: at 390 the desk drawing, shown in its place, renders its words under 14 (so the measure can red);
 *   3. at 1440 the desk drawing is the one shown, as before;
 *   4. THE SIZE IT READS WELL AT (the owner, 2026-12-25: every page on the wider paper): at every width its words are 14 px or more and no
 *      larger than the text of the page, and the drawing stands in the middle of its paper.
 */
import { test, expect } from '@playwright/test';

const DRAWINGS = 'svg[aria-label^="The loop"]';

/** Each shown drawing's words with their rendered size in CSS px. */
async function rendered(page) {
  return page.$$eval(DRAWINGS, (svgs) => svgs
    .filter((svg) => getComputedStyle(svg).display !== 'none')
    .map((svg) => {
      const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
      return {
        cls: svg.getAttribute('class'),
        words: [...svg.querySelectorAll('text')].map((t) => ({ t: t.textContent.trim(), px: Number(t.getAttribute('font-size')) * scale })),
      };
    }));
}

test.describe("About's schematics at a phone's own proportions", () => {
  test('390: the stacked drawing is shown and every word renders at 14 px or more', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/about');
    await page.locator(DRAWINGS).first().waitFor({ state: 'attached' });
    const shown = await rendered(page);
    expect(shown.map((d) => d.cls)).toEqual(['sf-schem__phone']);
    const small = shown.flatMap((d) => d.words).filter((w) => w.px < 14).map((w) => `${w.px.toFixed(1)} "${w.t}"`);
    expect(small).toEqual([]);
    expect(shown.flatMap((d) => d.words).length).toBeGreaterThanOrEqual(11);
  });

  test('the control: at 390 the desk drawing, shown in its place, renders its words under 14', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/about');
    await page.locator(DRAWINGS).first().waitFor({ state: 'attached' });
    await page.addStyleTag({ content: '.sg .sf-schem .sf-schem__desk { display: block; } .sg .sf-schem .sf-schem__phone { display: none; }' });
    const shown = await rendered(page);
    expect(shown.map((d) => d.cls)).toEqual(['sf-schem__desk']);
    expect(shown.flatMap((d) => d.words).filter((w) => w.px < 14).length).toBeGreaterThan(0);
  });

  test('1440: the desk drawing is shown, as before', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/about');
    await page.locator(DRAWINGS).first().waitFor({ state: 'attached' });
    expect((await rendered(page)).map((d) => d.cls)).toEqual(['sf-schem__desk']);
  });

  test('from 390 to 3440 its words stand between 14 px and a little over the text, in the middle of the paper', async ({ page }) => {
    await page.goto('/about');
    await page.locator(DRAWINGS).first().waitFor({ state: 'attached' });
    const faults = [];
    for (const width of [390, 600, 720, 768, 1024, 1440, 1920, 2560, 3440]) {
      await page.setViewportSize({ width, height: 900 });
      const [drawing, ...more] = await rendered(page);
      expect(more, `${width}: one drawing`).toEqual([]);
      const { text, off } = await page.evaluate((sel) => {
        const svg = [...document.querySelectorAll(sel)].find((s) => getComputedStyle(s).display !== 'none').getBoundingClientRect();
        const paper = document.querySelector('.sg-sheet').getBoundingClientRect();
        return { text: parseFloat(getComputedStyle(document.querySelector('#who-we-are p')).fontSize), off: Math.abs((svg.left + svg.right) - (paper.left + paper.right)) / 2 };
      }, DRAWINGS);
      for (const { t, px } of drawing.words) if (px < 13.99 || px > text * 1.06) faults.push(`${width}: "${t}" at ${px.toFixed(1)} beside a text of ${text}`);
      if (off > 1) faults.push(`${width}: ${off} px off the middle`);
    }
    expect(faults).toEqual([]);
  });
});
