import { test, expect } from '@playwright/test';
import { standsOnCreate } from './support/savedOnCreate.js';

/**
 * e2e/event-composer-on-paper.spec.js: THE EVENT COMPOSER LEFT THE SAVED TOWN. RE-AIMED (918bfb8d1b, EDITOR OUT 1: the old paid
 * editor and its event composer left the site): old, CARDS 3, the composer ("Make changes") stood on the edit panels' surface with
 * no box of its own; new, a paid maker's saved town at 1440 by 900 draws no composer and no edit panel, even with the store's old
 * bit forced on, beside the town's own page and the marks that change it now; and the page that changes a town (from
 * "Change institutions") stands on the paper as the composer did: no box and no ground of its own.
 */

test.skip(({ browserName }) => browserName !== 'chromium', 'Measured in Chromium');

const PAID = {
  user: { id: 'mock-composer', email: 'cartographer@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'premium', role: 'user', displayName: 'Cartographer', isFounder: false, needsVerification: false, emailNotifications: true,
};

test('1440: no event composer and no edit panel is drawn; the page that changes a town has no box and no ground of its own', async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, PAID);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
  const more = page.locator('.lk-dr-row__more[data-part="actions"]');
  if (await more.isVisible()) await more.locator('summary').click();
  await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
  await expect(standsOnCreate(page), 'saved: its own page stands on Create').toBeVisible({ timeout: 10_000 });
  const id = await page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}).id);
  await page.goto(`/settlements/${encodeURIComponent(String(id))}`);
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 15_000 });
  await page.evaluate(() => window.__store.getState().setEditMode(true));
  await expect.poll(() => page.evaluate(() => window.__store.getState().editMode), 'positive control: the bit is on').toBe(true);
  await page.getByRole('tab', { name: 'Systems', exact: true }).click();
  await page.getByRole('tab', { name: 'Institutions', exact: true }).click();
  await expect(page.locator('[role="tabpanel"] button.ek-mark').first(), 'positive control: the town\'s page with its marks').toBeVisible();
  await expect(page.locator('[data-anchor="event-composer"]'), 'no composer').toHaveCount(0);
  await expect(page.locator('.lk-edit-panel'), 'no edit panel').toHaveCount(0);
  await expect(page.getByText(/^Make changes$/i), 'nor its head').toHaveCount(0);
  await page.locator('aside.lk-dr [data-town-add="institution"]').click();
  const change = page.locator('[data-town-page="institution"]');
  await expect(change, 'positive control: the page that changes a town').toBeVisible({ timeout: 15_000 });
  const found = await change.evaluate((el) => {
    const cs = getComputedStyle(el);
    return {
      sides: ['Top', 'Right', 'Bottom', 'Left'].filter((s) => parseFloat(cs[`border${s}Width`]) > 0 && cs[`border${s}Style`] !== 'none'),
      ground: cs.backgroundColor,
    };
  });
  expect(found.sides, 'no box of its own').toEqual([]);
  expect(found.ground, 'no ground of its own').toBe('rgba(0, 0, 0, 0)');
});
