/**
 * e2e/compendium-hash-fold.spec.js: AN ARRIVAL AT A ROW'S ADDRESS SHOWS THE ROW'S TEXT (SITE-PAGE COMPENDIUM 10,
 * unit 2; the chair's ruling on the reader's R1-4).
 *
 * Before the Compendium's rebuild every institution was a card with its text always on the page, so an address that
 * changed only its hash on the same page (`/compendium/institutions#inst-mill`) landed on a card whose text could be
 * read without a further press (measured on the base `cdd43784ba` in Chromium: the Mill's card read 398 characters,
 * its description among them). The rebuilt page folds each row; a fresh load of the row's address opens its fold,
 * and so must a change of the hash on the same page. jsdom does not navigate by hash, so this reads a real browser.
 */
import { test, expect } from '@playwright/test';

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test.describe(`at ${viewport.width}`, () => {
    test.use({ viewport });

    test('a fresh load of a row\'s address opens its fold', async ({ page }) => {
      await page.goto('/compendium/institutions#inst-mill');
      const fold = page.locator('#inst-mill > details.cx-fold');
      await expect(fold).toHaveAttribute('open', '');
      await expect(fold.locator('.cx-body p')).toBeVisible();
    });

    test('a change of the hash on the same page lands on the row with its text shown, as before the rebuild', async ({ page }) => {
      await page.goto('/compendium/institutions');
      await expect(page.locator('#inst-mill > details.cx-fold')).toHaveCount(1);
      for (const id of ['inst-fuller', 'inst-mill']) {
        const fold = page.locator(`#${id} > details.cx-fold`);
        await expect(fold, `${id} starts shut`).not.toHaveAttribute('open', '');
        await page.evaluate((i) => { window.location.hash = `#${i}`; }, id);
        await expect(fold, `${id} opened by the hash`).toHaveAttribute('open', '');
        await expect(fold.locator('.cx-body p'), `${id}'s text is shown`).toBeVisible();
      }
    });
  });
}
