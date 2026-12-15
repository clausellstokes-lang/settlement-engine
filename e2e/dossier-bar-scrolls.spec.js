/**
 * e2e/dossier-bar-scrolls.spec.js: THE DARK BAR NO LONGER STICKS OR FLOATS (the owner's words of 2026-12-15: "the black
 * bar should no longer be floating and sticking on the page. That was the disconnect."; the twentieth chair's ruling to
 * DOSSIER GROUND 6, point 1 and point 5 (a)).
 *
 * The bar is the head of the sheet and scrolls away with the page, on a made draft (generate/WizardOutputToolbar.jsx), a
 * saved page and a shared page (organic/DossierBar.jsx), at 1,440, 1,920 and 390. There is no pinned state: at scroll 84
 * and at scroll 300 the bar's top in the window is its top at rest less the scroll, to the pixel.
 * Each read carries its presence control (the bar is on the page; the window did scroll that far).
 */
import { test, expect } from '@playwright/test';
import { makeSettlement, prepare, settle, ACTIONS } from './support/pageProof.js';
import { CONFIGURED_URL } from '../playwright.config.js';

const FACES = [
  { id: 'made', path: '/create', action: 'forgeTown', server: 'e2e' },
  { id: 'saved', path: '/settlements/proof-save-1', who: 'free', seed: ['save'], server: 'e2e' },
  { id: 'shared', path: '/gallery/dunham', server: 'configured' },
];
const WIDTHS = [1440, 1920, 390];
const STOPS = [84, 300];

for (const face of FACES) {
  for (const width of WIDTHS) {
    test(`${face.id} at ${width}: the dark bar scrolls away with the page (no pinned state)`, async ({ browser }) => {
      test.setTimeout(120_000);
      const phone = width < 600;
      const ctx = await browser.newContext({ viewport: { width, height: phone ? 844 : 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce', isMobile: phone, hasTouch: phone });
      const page = await ctx.newPage();
      const st = await makeSettlement(process.cwd());
      await prepare(page, face, st, `${face.id}@${width}`);
      const base = face.server === 'configured' ? CONFIGURED_URL : '';
      await page.goto(base + face.path, { waitUntil: 'load', timeout: 45_000 });
      await settle(page);
      if (face.action) { await ACTIONS[face.action](page); await settle(page); }
      await page.locator('[role="tabpanel"][id^="sf-panel-"]').first().waitFor({ timeout: 30_000 });
      const read = async (y) => {
        await page.evaluate((yy) => window.scrollTo({ top: yy, left: 0, behavior: 'instant' }), y);
        await settle(page);
        return page.evaluate(() => {
          const bar = document.querySelector('[data-dark-bar]');
          if (!bar) return null;
          return { top: Math.round(bar.getBoundingClientRect().top * 10) / 10, y: window.scrollY, shown: getComputedStyle(bar).visibility };
        });
      };
      const rest = await read(0);
      expect(rest, 'presence control: the dark bar is on the page').not.toBeNull();
      expect(rest.y, 'presence control: the page is at rest').toBe(0);
      for (const y of STOPS) {
        const r = await read(y);
        expect(r.y, `presence control: the window scrolled to ${y}`).toBe(y);
        expect({ top: r.top, shown: r.shown }, `${face.id}@${width}: the bar's top at scroll ${y} is its rest top less the scroll`)
          .toEqual({ top: Math.round((rest.top - y) * 10) / 10, shown: 'visible' });
      }
      await ctx.close();
    });
  }
}
