/**
 * "CHANGE SETTLEMENT" AND "CHANGE RESOURCES" (the owner's orders 98 and 99 of 2026-12-24). A maker opens the first from the Overview's Actions,
 * changes the number of people, saves, and reads the new size at the top of the Overview, still there after a reload; then opens the second from
 * Resources, sets a resource, and finds it so on the page. Both are worked by the server, as the site is released (playwright.config.js).
 */
import { test, expect } from '@playwright/test';

const MAKER = {
  user: { id: 'mock-change-settlement', email: 'cartographer@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Cartographer', isFounder: false, needsVerification: false, emailNotifications: true,
};
const bookmark = (page, name) => page.locator('aside.lk-dr').getByRole('button', { name, exact: true });

async function openTab(page, group, tabId) {
  const tab = page.locator(`#sf-tab-${tabId}`);
  if (!(await tab.isVisible())) await page.getByRole('tab', { name: new RegExp(`^${group}`) }).first().click();
  await tab.click();
  await expect(page.locator(`#sf-panel-${tabId}`)).toBeVisible({ timeout: 15_000 });
}

test('the number of people is changed and saved, and the Overview reads the new size', async ({ page }) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, MAKER);
  /** @type {string[]} */
  const asked = [];
  page.on('response', (res) => {
    if (!res.url().includes('/engine-generate')) return;
    const body = res.request().postDataJSON();
    if (body?.op === 'townChange') asked.push(`${body.change.kind} ${res.status()}`);
  });
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 60_000 });
  await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
  await expect(page.getByRole('button', { name: /Saved to Library/ })).toBeVisible({ timeout: 30_000 });
  const id = await page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}).id);
  await page.goto(`/settlements/${encodeURIComponent(String(id))}`);
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });

  await openTab(page, 'Summary', 'overview');
  await expect(page.locator('#sf-panel-overview')).toContainText('Town');
  await bookmark(page, 'Change settlement').click();
  const place = page.locator('[data-town-page="place"]');
  await expect(place.getByRole('heading', { name: 'Change settlement' })).toBeVisible({ timeout: 15_000 });
  await place.getByRole('spinbutton', { name: 'Population' }).fill('9000');
  await expect(place.locator('[data-town-size]')).toHaveText('City');
  await expect(place.locator('[data-town-now="Size"]')).toContainText('Town, now City', { timeout: 60_000 });
  await expect(bookmark(page, 'Save')).toBeEnabled({ timeout: 60_000 });
  await bookmark(page, 'Save').click();
  await expect(place).toHaveCount(0, { timeout: 30_000 });
  await expect(page.locator('#sf-panel-overview')).toContainText(/City\s*population 9,000/);

  await openTab(page, 'Systems', 'resources');
  await bookmark(page, 'Change resources').click();
  const land = page.locator('[data-town-page="resources"]');
  await expect(land).toBeVisible({ timeout: 15_000 });
  const first = land.locator('[data-town-states]').first();
  const name = await first.getAttribute('aria-label');
  await first.getByRole('button', { name: `Abundant: ${name}` }).click();
  await expect(bookmark(page, 'Save')).toBeEnabled({ timeout: 60_000 });
  await bookmark(page, 'Save').click();
  await expect(land).toHaveCount(0, { timeout: 30_000 });
  expect(asked, 'each was worked by the server').toEqual(['change-place 200', 'change-resource 200']);

  await page.reload();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
  await openTab(page, 'Summary', 'overview');
  await expect(page.locator('#sf-panel-overview')).toContainText(/City\s*population 9,000/);
  await openTab(page, 'Systems', 'resources');
  await bookmark(page, 'Change resources').click();
  await expect(land.getByRole('button', { name: `Abundant: ${name}` })).toHaveAttribute('aria-pressed', 'true', { timeout: 15_000 });
});
