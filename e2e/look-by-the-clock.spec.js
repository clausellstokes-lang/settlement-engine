/**
 * LIGHT, DARK, AUTOMATIC (the owner, 2026-12-25: "Can dark mode be automatic starting at 8 pm on the hosts region, light mode starting at 7 am ?"): on
 * Automatic the site is dark from eight in the evening to seven in the morning, by the hour of the place the reader is in. Where the hour strikes while
 * somebody reads, the page stands and the next one is dark. public/look.js; the hours one by one stand in tests/design/nightLook.test.js.
 *
 * A browser that a program drives reads by day (public/look.js), so these cases first take that mark off, as in a person's browser.
 */
import { test, expect } from '@playwright/test';

const FREE = { user: { id: 'mock-free', email: 'free@example.test', user_metadata: {} }, session: { access_token: 'mock-token' }, tier: 'free', role: 'user', displayName: 'Reader', isFounder: false, needsVerification: false };
const isDark = (page) => page.evaluate(() => document.documentElement.hasAttribute('data-night'));
/** @param {import('@playwright/test').Page} page @param {string} instant */
async function aPersonAt(page, instant) {
  await page.addInitScript((auth) => {
    Object.defineProperty(Navigator.prototype, 'webdriver', { configurable: true, get: () => false });
    try { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch { /* private mode */ }
  }, FREE);
  await page.clock.setFixedTime(new Date(instant));
}

test.describe('the same instant, read in three places', () => {
  for (const [place, zone, dark] of [['Tokyo, half past eight in the evening', 'Asia/Tokyo', true], ['London, half past eleven in the morning', 'Europe/London', false], ['New York, half past six in the morning', 'America/New_York', true]]) {
    test.describe(place, () => {
      test.use({ timezoneId: zone, colorScheme: 'light' });
      test(dark ? 'is dark' : 'is light', async ({ page }) => {
        await aPersonAt(page, '2026-12-25T11:30:00Z');
        await page.goto('/about/guide'); await expect(page.locator('h1').first()).toBeVisible();
        expect(await isDark(page)).toBe(dark);
      });
    });
  }
});

test.describe('eight o’clock strikes', () => {
  test.use({ timezoneId: 'America/Chicago' });
  test('the page one reads stands as it is, the next one is dark, and "Light" under Account stands at any hour', async ({ page }) => {
    await aPersonAt(page, '2026-12-26T01:58:00Z'); // 7:58 pm in Chicago
    await page.goto('/about/guide'); await expect(page.locator('h1').first()).toBeVisible(); expect(await isDark(page)).toBe(false);
    await page.clock.setFixedTime(new Date('2026-12-26T02:01:00Z'));
    await page.evaluate(() => scrollBy(0, 400)); await page.waitForTimeout(300); expect(await isDark(page), 'while one reads').toBe(false);
    await page.getByRole('contentinfo').getByRole('link', { name: 'Privacy' }).or(page.locator('a[href="/privacy"]')).filter({ visible: true }).first().click();
    await expect(page).toHaveURL(/privacy/); await expect.poll(() => isDark(page), { message: 'the next page' }).toBe(true);

    await page.goto('/account?section=preferences');
    const looks = page.getByRole('group', { name: 'Light or dark' }); await expect(looks.getByRole('button')).toHaveText(['Light', 'Dark', 'Automatic']);
    await expect(looks.getByRole('button', { name: 'Automatic' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText('Automatic turns dark at 8 pm and light at 7 am.')).toBeVisible();
    await looks.getByRole('button', { name: 'Light' }).click(); expect(await isDark(page)).toBe(false);
    await page.reload(); await expect(looks).toBeVisible(); expect(await isDark(page), 'kept').toBe(false);
    await looks.getByRole('button', { name: 'Automatic' }).click(); expect(await isDark(page)).toBe(true);
  });
});
