/**
 * THE TOWN'S POWERS RENAMED BY ITS MAKER (TOWN SECOND 7, unit 6; the owner's words of 2026-12-20, about 18:41 and 18:44 UTC: one page
 * that lists every power as written, each with a field). On the maker's own saved town, at 1440 by 900 and at 820 by 1180: the page is
 * closed by its one constant (townPages/powersPageOpen.js), so the Power tab lists no way into it; with that constant true, by a double
 * of its module alone, the line "Change powers" in the bookmark's "Actions" opens the page; every power stands in its own field as written; nothing is saved by typing;
 * Save renames, and the Power tab and the saved town carry the new name.
 */
import { test, expect } from '@playwright/test';
import { standsOnCreate } from './support/savedOnCreate.js';

const MAKER = {
  user: { id: 'mock-town-powers', email: 'cartographer@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'premium', role: 'user', displayName: 'Cartographer', isFounder: false, needsVerification: false, emailNotifications: true,
};

for (const viewport of [{ width: 1440, height: 900 }, { width: 820, height: 1180 }]) {
  test(`at ${viewport.width} by ${viewport.height}: the Power tab lists no "Change powers" while the page is closed; opened, the line opens the page and Save renames a power`, async ({ page }) => {
    test.setTimeout(300_000);
    await page.setViewportSize(viewport);
    await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, MAKER);
    await page.goto('/create');
    await page.getByRole('button', { name: /^Forge a town/ }).click();
    await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 60_000 });
    const more = page.locator('.lk-dr-row__more[data-part="actions"]');
    if (await more.isVisible()) await more.locator('summary').click();
    await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
    await expect(standsOnCreate(page), 'saved: its own page stands on Create').toBeVisible({ timeout: 15_000 });
    const savedTown = () => page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}).settlement || null);
    const id = await page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}).id);
    expect(id, 'positive control: the town was saved').toBeTruthy();
    await page.goto(`/settlements/${encodeURIComponent(String(id))}`);
    await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
    // RE-AIMED (e47c50436a, 5e5fb32f6f): old, one quill "Rename the powers" on the Power tab; new, the line "Change powers" in the
    // bookmark's "Actions", not listed while the page is closed.
    const press = page.locator('[data-town-add="powers"]').filter({ visible: true });
    const fold = page.locator('details.lk-dr-row__more[data-part="actions"]').filter({ visible: true });
    const unfold = async () => { if (await fold.count() && !(await fold.first().evaluate((d) => d.open))) await fold.first().locator('summary').click(); };
    const toPower = async () => {
      await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
      const tab = page.locator('#sf-tab-power');
      if (!(await tab.isVisible())) await page.getByRole('tab', { name: /^Systems/ }).first().click();
      await tab.click();
      await unfold();
      await expect(page.getByRole('button', { name: 'Hide marks', exact: true }).filter({ visible: true }), 'the Power tab\'s own line').toHaveCount(1);
    };
    await toPower();
    await expect(press, 'closed: the way into the page is not listed').toHaveCount(0);
    await expect(page.getByRole('button', { name: /^(Rename the powers|Change powers)$/ }), 'closed: under no name').toHaveCount(0);
    await page.route('**/townPages/powersPageOpen.js*', async (route) => {
      const res = await route.fetch();
      const body = (await res.text()).replace('POWERS_PAGE_OPEN = false', 'POWERS_PAGE_OPEN = true');
      expect(body, 'positive control: the double says true').toContain('POWERS_PAGE_OPEN = true');
      await route.fulfill({ response: res, body });
    });
    await page.reload();
    await toPower();
    await expect(press, 'open: one line on the Power tab').toHaveCount(1);
    await expect(press.first()).toContainText('Change powers');
    await press.first().click();
    const powers = page.locator('[data-town-page="powers"]');
    await expect(powers).toBeVisible({ timeout: 15_000 });
    const town = await savedTown();
    const names = (town?.powerStructure?.factions || []).map((f) => f.faction || f.name).filter(Boolean);
    const fields = powers.locator('[data-town-power] textarea');
    await expect(fields).toHaveCount(new Set(names).size);
    const first = await fields.first().getAttribute('aria-label');
    await expect(fields.first()).toHaveValue(String(first));
    const before = JSON.stringify(await savedTown());
    await fields.first().fill('Qx Bloc');
    expect(JSON.stringify(await savedTown()), 'nothing is saved by typing').toBe(before);
    // at a tablet's width the bookmark keeps its actions under its fold: opened where it stands closed
    await unfold();
    await page.getByRole('button', { name: 'Save', exact: true }).filter({ visible: true }).first().click();
    await expect(powers).toHaveCount(0, { timeout: 15_000 });
    const after = await savedTown();
    const now = (after?.powerStructure?.factions || []).map((f) => f.faction || f.name);
    expect(now).toContain('Qx Bloc');
    expect(now).not.toContain(first);
    await expect(page.locator('[role="tabpanel"]').getByText('Qx Bloc').first()).toBeVisible();
  });
}
