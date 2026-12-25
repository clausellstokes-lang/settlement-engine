/**
 * BACK KEEPS THE READER'S PLACE ON EVERY LONG PAGE (the owner's orders on Back, 2026-12-23 and 2026-12-25; src/lib/pagePlace.js). The page is still
 * short when the browser puts the scroll back, so Back to the Guide, a page of the Compendium, the Terms or the home page ended near its head.
 * A page opened by a press begins at its head all the same. A settlement's page and the lists have their own cases: town-opens-at-top.spec.js,
 * back-one-subpage.spec.js.
 */
import { test, expect } from '@playwright/test';
import { seedOf, settle, stillInit } from './support/pageProof.js';

test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile, 'Measured in Chromium; the windows are set by the case itself');
test.setTimeout(90_000);

const y = (page) => page.evaluate(() => Math.round(window.scrollY));
const stands = async (page, place) => {
  await expect.poll(() => y(page), { timeout: 15_000 }).toBe(place);
  await page.waitForTimeout(900);
  expect(await y(page), 'and stays there while the late parts come in').toBe(place);
};
/** Opens a page and scrolls it to half its length. */
async function half(page, path) {
  await page.goto(path);
  await expect(page.locator('main h1, main h2').first()).toBeVisible({ timeout: 40_000 });
  await settle(page);
  const middle = () => page.evaluate(() => Math.round((document.documentElement.scrollHeight - window.innerHeight) / 2));
  await expect.poll(middle, { timeout: 20_000, message: 'control: the page is long, its late parts in' }).toBeGreaterThan(600);
  const place = await middle();
  await expect.poll(() => page.evaluate((at) => { window.scrollTo({ top: at, behavior: 'instant' }); return Math.abs(window.scrollY - at) < 2; }, place)).toBe(true);
  await page.waitForTimeout(400);
  return place;
}

for (const [path, width] of [['/about/guide', 1440], ['/compendium/powers', 1440], ['/home', 1440], ['/terms', 402]]) {
  test(`${path} at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: width < 600 ? 874 : 900 });
    await page.addInitScript(stillInit, { seed: seedOf('back-keeps-the-place') });
    const place = await half(page, path);
    // pressed in its place, as a hand does: the runner's own press scrolls the page first
    await page.getByRole('contentinfo').getByRole('link', { name: 'Pricing', exact: true }).first().evaluate((a) => a.click());
    await expect(page).toHaveURL(/\/pricing$/);
    await expect(page.locator('main h1').filter({ hasText: 'Pricing' }).first()).toBeVisible({ timeout: 30_000 });
    await stands(page, 0);
    await page.goBack();
    await stands(page, place);
    await page.reload();
    await stands(page, place);
  });
}
