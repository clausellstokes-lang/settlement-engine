/**
 * e2e/look-buttons-swap.spec.js: THE BLOT ARRIVES AND NOTHING MOVES (LOOK BUTTONS 1, U6; the twenty-first chair's G5
 * and its ruling on the cost, option (d), point (ii)).
 *
 * The shapes and the rules that draw a blot load late (src/styles/blot.css, asked for by the shared Button's module).
 * Before they arrive a blot-bound button's words stand alone, with no line and no fill (BLOT EACH 1, (B1)); once they
 * arrive it is a patch of that ink behind its words. This case loads each page twice in a fresh browser, once with the late sheet refused (the plain form that
 * stands where the sheet never arrives) and once with it (the blot), and reads every blot-bound button's box: the same
 * count, each box the same to the px. In both its line is transparent and keeps its width. Each read carries its presence control.
 */
import { test, expect } from '@playwright/test';

const PAGES = ['/', '/create', '/pricing'];
const WIDTHS = [1440, 390];
const SEL = '.sf-blot, .sg .sg-btn--main, .sg .sg-btn--plain';
/** The home page's parts below the fold come in a file of their own: both loads wait for the last. RE-AIMED 2026-12-26: a phone has one such part
 * since that day, the paper with the three samples (home/HomePhoneSamples.jsx), so there both loads wait for the third "Visit". */
const lastPart = (path, phone) => (path !== '/' ? null : phone ? ':nth-match(#samples .sg-fw-foot a, 3)' : '#sf-closer-title');

async function boxes(browser, path, width, refuse) {
  const phone = width < 600;
  const ctx = await browser.newContext({ viewport: { width, height: phone ? 844 : 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  if (refuse) await page.route(/blot[^/]*\.css/, (r) => r.abort());
  await page.goto(path, { waitUntil: 'load', timeout: 45_000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForSelector(SEL, { timeout: 30_000 });
  const last = lastPart(path, phone);
  if (last) await page.waitForSelector(last, { state: 'attached', timeout: 30_000 });
  if (!refuse) {
    await page.waitForFunction((sel) => getComputedStyle(document.querySelector(sel)).borderTopColor === 'rgba(0, 0, 0, 0)', SEL, { timeout: 30_000 });
  }
  await page.waitForTimeout(300);
  const read = await page.evaluate((sel) => [...document.querySelectorAll(sel)].map((el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return { text: el.textContent.trim().slice(0, 40), x: r.x, y: r.y + window.scrollY, w: r.width, h: r.height, line: cs.borderTopColor, lineWidth: cs.borderTopWidth };
  }), SEL);
  await ctx.close();
  return read;
}

for (const path of PAGES) {
  for (const width of WIDTHS) {
    test(`${path} at ${width}: the late sheet changes no button's box, only its line and fill`, async ({ browser }) => {
      test.setTimeout(120_000);
      const plain = await boxes(browser, path, width, true);
      const blot = await boxes(browser, path, width, false);
      expect(plain.length, 'presence control: the page draws blot-bound buttons').toBeGreaterThan(0);
      expect(blot.map((b) => b.text)).toEqual(plain.map((b) => b.text));
      for (let i = 0; i < plain.length; i++) {
        for (const k of ['x', 'y', 'w', 'h']) expect(Math.abs(blot[i][k] - plain[i][k]), `${plain[i].text}: ${k}`).toBeLessThanOrEqual(0.5);
        // BLOT EACH 1 (B1; the owner's words of 2026-12-19, "not to show those borders"): before the sheet no line either
        expect(plain[i].line, `${plain[i].text}: before the sheet, no line`).toBe('rgba(0, 0, 0, 0)');
        expect(blot[i].line, `${blot[i].text}: the blot has no line`).toBe('rgba(0, 0, 0, 0)');
        expect(blot[i].lineWidth).toBe(plain[i].lineWidth);
      }
    });
  }
}
