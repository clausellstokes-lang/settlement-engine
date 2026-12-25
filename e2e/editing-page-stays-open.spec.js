/**
 * A PAGE THAT EDITS STAYS OPEN WHEN THE WINDOW GETS NARROW (src/hooks/useStaysOpen.js, the check of the owner's wishes of 2026-12-25): a tablet
 * or a phone turned upright under 600 px took a page that adds and takes out down, and it came back empty. On the maker's own saved town, the page
 * "Change institutions" with one name pressed, and the page of one person with words typed: at 402 by 874 both stand as they were, "Actions"
 * holds "Save" and "Cancel", nothing scrolls sideways; and wide again they still stand. None is OPENED at that width (town-adding-actions.spec.js).
 */
import { test, expect } from '@playwright/test';
import { standsOnCreate } from './support/savedOnCreate.js';

const MAKER = {
  user: { id: 'mock-stays-open', email: 'cartographer@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'premium', role: 'user', displayName: 'Cartographer', isFounder: false, needsVerification: false, emailNotifications: true,
};
const WIDE = { width: 1000, height: 800 };
const UPRIGHT = { width: 402, height: 874 };
const actionsOf = (page) => page.locator('.lk-dr-row__more[data-part="actions"]');

/** The maker's own saved town, open on one of its pages at 1000 px. */
async function savedTownOn(page, group, tab) {
  await page.setViewportSize(WIDE);
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, MAKER);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 60_000 });
  await actionsOf(page).locator('summary').click();
  await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
  await expect(standsOnCreate(page)).toBeVisible({ timeout: 15_000 });
  const id = await page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}).id);
  await page.goto(`/settlements/${encodeURIComponent(String(id))}`);
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
  const leaf = page.locator(`#sf-tab-${tab}`);
  if (!(await leaf.isVisible())) await page.getByRole('tab', { name: new RegExp(`^${group}`) }).first().click();
  await leaf.click();
  await expect(page.locator(`#sf-panel-${tab}`)).toBeVisible();
}

/** Narrow: what `stands` checks still stands, with "Save" and "Cancel" at hand; then wide again. */
async function throughUprightAndBack(page, stands) {
  await page.setViewportSize(UPRIGHT);
  await stands();
  await actionsOf(page).locator('summary').click();
  for (const name of ['Save', 'Cancel']) await expect(page.locator('.lk-dr-row__menu[aria-label="Actions"]').getByRole('button', { name, exact: true }), name).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), 'nothing scrolls sideways').toBeLessThanOrEqual(0);
  await page.setViewportSize(WIDE);
  await stands();
}

test('"Change institutions" with a name pressed stands upright and wide again', async ({ page }) => {
  test.setTimeout(150_000);
  await savedTownOn(page, 'Systems', 'institutions');
  await actionsOf(page).locator('summary').click();
  await page.locator('.lk-act__press').filter({ hasText: 'Change institutions', visible: true }).first().click();
  await expect(page.getByRole('heading', { level: 2, name: 'Change institutions' })).toBeVisible();
  const absent = page.locator('main button[aria-pressed="false"][aria-describedby], main button[aria-pressed="false"]').filter({ visible: true, hasNotText: /^(All sizes|Thorpe|Hamlet|Village|Town|City|Metropolis)$/ }).first();
  const name = (await absent.textContent()).trim();
  await absent.click();
  const pressed = page.getByRole('button', { name, exact: true, pressed: true }).filter({ visible: true }).first();
  await expect(pressed, `control: ${name} is pressed`).toBeVisible();
  await throughUprightAndBack(page, async () => {
    await expect(page.getByRole('heading', { level: 2, name: 'Change institutions' })).toBeVisible();
    await expect(pressed, `${name} is still pressed`).toBeVisible();
  });
});

test('a person\'s page with words typed stands upright and wide again', async ({ page }) => {
  test.setTimeout(150_000);
  await savedTownOn(page, 'World', 'npcs');
  await page.locator('button.ek-mark[aria-label^="Edit"]').first().click();
  const words = page.locator('main [contenteditable="true"], main textarea, main input[type="text"]').filter({ visible: true }).first();
  await words.click();
  await page.keyboard.press('End');
  await page.keyboard.type(' the Younger');
  const holds = () => words.evaluate((e) => e.value ?? e.textContent);
  expect(await holds(), 'control: the words are in').toContain('the Younger');
  await throughUprightAndBack(page, async () => { await expect(words).toBeVisible(); expect(await holds()).toContain('the Younger'); });
});
