/**
 * e2e/search-tabs-fade.spec.js: THE TABS FADE WHILE RESULTS SHOW (the owner's word of about 01:53 UTC on 2026-12-20; the
 * twenty-fourth chair's ruling, its point 6 as corrected at 02:00 UTC: a rule of the sheet alone, keyed to the results'
 * region). On the maker's saved page at 1,440 and at 390: while results show, the index of tabs is unseen and takes no
 * room, so the results stand under the search field with no row between; Tab never lands in it; clearing the search
 * brings both rows back with the tab that was open. Under reduced motion it goes at once. Each read carries its presence
 * control. The unit half: tests/ui/searchTabsFade.test.jsx.
 */
import { test, expect } from '@playwright/test';
import { makeSettlement, prepare, settle } from './support/pageProof.js';

const FACE = { id: 'saved', path: '/settlements/proof-save-1', who: 'free', seed: ['save'] };

for (const width of [1440, 390]) {
  for (const motion of ['no-preference', 'reduce']) {
    test(`at ${width} (${motion} motion): the rows away while results show, no room, no focus; back on clear`, async ({ browser }) => {
      test.setTimeout(120_000);
      const phone = width < 600;
      const ctx = await browser.newContext({ viewport: { width, height: phone ? 844 : 900 }, deviceScaleFactor: 1, reducedMotion: motion, isMobile: phone, hasTouch: phone });
      const page = await ctx.newPage();
      const st = await makeSettlement(process.cwd());
      await prepare(page, FACE, st, `search-tabs-fade@${width}`);
      await page.goto(FACE.path, { waitUntil: 'load', timeout: 45_000 });
      await settle(page);
      const field = page.getByRole('searchbox', { name: 'Search this dossier' });
      await field.waitFor({ timeout: 30_000 });
      const strip = page.locator('.lk-page.lk-chrome-index');
      const rows = strip.locator('[role="tablist"]');
      await expect(rows).toHaveCount(2); // presence control: both rows drawn
      await expect(rows.first()).toBeVisible();
      const roomBefore = (await strip.boundingBox()).height;
      expect(roomBefore).toBeGreaterThan(20);
      const tabBefore = await strip.locator('[role="tab"][aria-selected="true"][id^="sf-tab-"]').getAttribute('id');

      const word = String(st.npcs[0].name).split(' ')[0];
      await field.fill(word);
      const results = page.getByRole('region', { name: `Search results for ${word}` });
      await results.waitFor({ timeout: 30_000 });
      if (motion === 'reduce') {
        // at once: no wait before the read
        expect(await strip.evaluate((el) => getComputedStyle(el).visibility)).toBe('hidden');
      }
      await expect.poll(() => strip.evaluate((el) => el.getBoundingClientRect().height), { timeout: 5_000 }).toBe(0);
      expect(await strip.evaluate((el) => getComputedStyle(el).visibility)).toBe('hidden');
      await expect(rows.first()).toBeHidden();
      // the results under the field, no row between: nothing seen lies between the field's foot and the results' top
      const fieldBox = await field.boundingBox();
      const resultsBox = await results.boundingBox();
      expect(resultsBox.y).toBeGreaterThanOrEqual(fieldBox.y + fieldBox.height - 1);
      const between = await page.evaluate(([top, bottom]) => [...document.querySelectorAll('[role="tab"], [role="tablist"]')]
        .filter((el) => getComputedStyle(el).visibility !== 'hidden')
        .map((el) => el.getBoundingClientRect())
        .filter((r) => r.height > 0 && r.bottom > top && r.top < bottom).length, [fieldBox.y + fieldBox.height, resultsBox.y]);
      expect(between).toBe(0);
      expect(resultsBox.y - (fieldBox.y + fieldBox.height)).toBeLessThan(roomBefore); // the room closed
      // no focus by Tab: from the field, several presses never land inside the index
      await field.focus();
      for (let i = 0; i < 6; i += 1) {
        await page.keyboard.press('Tab');
        const inside = await page.evaluate(() => !!document.activeElement?.closest('.lk-chrome-index'));
        expect(inside, `press ${i + 1}`).toBe(false);
      }
      // back on clear, with the same tab
      await page.getByRole('button', { name: 'Clear search' }).click();
      await expect(results).toHaveCount(0);
      await expect(rows.first()).toBeVisible();
      expect((await strip.boundingBox()).height).toBeCloseTo(roomBefore, 0);
      expect(await strip.locator('[role="tab"][aria-selected="true"][id^="sf-tab-"]').getAttribute('id')).toBe(tabBefore);
      await ctx.close();
    });
  }
}
