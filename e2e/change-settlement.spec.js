/**
 * "CHANGE SETTLEMENT" AND "CHANGE RESOURCES" (the owner's orders 98, 99 and 126 of 2026-12-24). A maker opens the first from the Overview's Actions,
 * presses another size and types its number of people, saves, and reads the new size at the top of the Overview, still there after a reload; then opens the second from
 * Resources, sets a resource, and finds it so on the page. Both are worked by the server, as the site is released (playwright.config.js).
 */
import { test, expect } from '@playwright/test';
import { standsOnCreate } from './support/savedOnCreate.js';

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

/** A forged town saved to the library, its page open. @param {import('@playwright/test').Page} page */
async function savedTown(page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, MAKER);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 60_000 });
  await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
  await expect(standsOnCreate(page), 'saved: its own page stands on Create').toBeVisible({ timeout: 30_000 });
  const id = await page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}).id);
  await page.goto(`/settlements/${encodeURIComponent(String(id))}`);
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
}

test('another size is pressed, its people typed and saved, and the Overview reads the new size', async ({ page }) => {
  test.setTimeout(180_000);
  /** @type {string[]} */
  const asked = [];
  page.on('response', (res) => {
    if (!res.url().includes('/engine-generate')) return;
    const body = res.request().postDataJSON();
    if (body?.op === 'townChange') asked.push(`${body.change.kind} ${res.status()}`);
  });
  await savedTown(page);

  await openTab(page, 'Summary', 'overview');
  await expect(page.locator('#sf-panel-overview')).toContainText('Town');
  await bookmark(page, 'Change settlement').click();
  const place = page.locator('[data-town-page="place"]');
  await expect(place.getByRole('heading', { name: 'Change settlement' })).toBeVisible({ timeout: 15_000 });
  await place.getByRole('button', { name: 'City', exact: true }).click();
  await expect(place.locator('[data-town-bounds]')).toHaveText('A city has 2,000 to 15,000 people.');
  await expect(bookmark(page, 'Save')).toBeEnabled({ timeout: 60_000 });
  await place.getByRole('spinbutton', { name: 'Population' }).fill('9000');
  await expect(place.locator('[data-town-now="Size"]')).toContainText('Town, now City', { timeout: 60_000 });
  await expect(place.locator('[data-town-now="Population"]')).toContainText('now 9,000', { timeout: 60_000 });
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
  // the size pressed, then the number typed for it, then the resource
  expect(asked, 'each was worked by the server').toEqual(['change-place 200', 'change-place 200', 'change-resource 200']);

  await page.reload();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
  await openTab(page, 'Summary', 'overview');
  await expect(page.locator('#sf-panel-overview')).toContainText(/City\s*population 9,000/);
  await openTab(page, 'Systems', 'resources');
  await bookmark(page, 'Change resources').click();
  await expect(land.getByRole('button', { name: `Abundant: ${name}` })).toHaveAttribute('aria-pressed', 'true', { timeout: 15_000 });
});

const INK = { black: 'rgb(27, 20, 8)', grey: 'rgb(112, 106, 92)', plain: 'rgba(0, 0, 0, 0)' };

test('what a settlement had keeps a grey blot with the mouse away, what it will have is black, the rest is plain; the column begins at "What changes"', async ({ page }) => {
  test.setTimeout(180_000);
  await savedTown(page);
  /** The ink behind a name. */
  const ink = (kind, key) => page.locator(`[data-town-page="${kind}"] [data-town-choice="${key}"]`).evaluate((el) => getComputedStyle(el, '::before').backgroundColor);
  const first = (kind, more) => page.locator(`[data-town-page="${kind}"] .tp-class [data-town-choice]${more}`).first().getAttribute('data-town-choice');
  const [OWN, NOT] = ['[aria-pressed="true"]:not([data-town-state])', '[aria-pressed="false"]:not([data-town-red]):not([data-town-state])'];
  /**
   * RE-AIMED 2026-12-26: a land may give no more names than the settlement has (a port's six, five of them taken; about one town in nine), and once
   * the last was pressed in the case waited for a plain name that was not there. Old: the first name neither had nor in red. New: every name not
   * pressed and not had, those in red among them, for they too stand with no blot. Read together: how many there are, and the inks behind them.
   */
  const rest = (kind) => page.locator(`[data-town-page="${kind}"] .tp-class [data-town-choice][aria-pressed="false"]:not([data-blot-had])`)
    .evaluateAll((all) => ({ any: all.length > 0, inks: [...new Set(all.map((el) => getComputedStyle(el, '::before').backgroundColor))] }));
  /** The first name to press in: one the land gives, or one in red where the settlement has them all. */
  const toPut = async (kind) => first(kind, (await page.locator(`[data-town-page="${kind}"] .tp-class [data-town-choice]${NOT}`).count()) ? NOT : '[aria-pressed="false"]:not([data-town-state])');
  /** Presses one of the page's own out and another in, and takes the mouse away. */
  async function pressAndLeave(kind, out, put) {
    const at = (key) => page.locator(`[data-town-page="${kind}"] [data-town-choice="${key}"]`);
    if (out) await at(out).click();
    await at(put).click();
    await at(put).hover();
    await expect(page.locator(`[data-town-page="${kind}"] .tp-told h3`)).toBeVisible();
    await expect(bookmark(page, 'Save')).toBeEnabled({ timeout: 60_000 });
    await page.mouse.move(2, 890);
    await expect(page.locator(`[data-town-page="${kind}"] .tp-told h3`)).toHaveCount(0);
  }
  async function leave(kind) {
    await bookmark(page, 'Cancel').click();
    await page.getByRole('button', { name: 'Discard changes' }).click();
    await expect(page.locator(`[data-town-page="${kind}"]`)).toHaveCount(0, { timeout: 15_000 });
  }
  for (const [group, tab, press, kind] of [['Systems', 'institutions', 'Change institutions', 'institution'], ['Systems', 'resources', 'Change resources', 'resources'], ['Summary', 'overview', 'Change settlement', 'place']]) {
    await openTab(page, group, tab);
    await bookmark(page, press).click();
    await expect(page.locator(`[data-town-page="${kind}"] [data-town-choice]`).first()).toBeVisible({ timeout: 15_000 });
    const keys = kind === 'place' ? { own: 'size:town', put: 'size:city' } : { own: await first(kind, OWN), put: await toPut(kind) };
    await pressAndLeave(kind, kind === 'place' ? null : keys.own, keys.put);
    await expect.poll(() => ink(kind, keys.own), { message: `${press}: what it had` }).toBe(INK.grey);
    await expect.poll(() => ink(kind, keys.put), { message: `${press}: what it will have` }).toBe(INK.black);
    await expect.poll(() => rest(kind), { message: `${press}: the rest` }).toEqual({ any: true, inks: [INK.plain] });
    expect((await page.locator(`[data-town-page="${kind}"] .tp-pick`).innerText()).trim().split('\n')[0].toLowerCase()).toBe('what changes');
    await leave(kind);
  }
});
