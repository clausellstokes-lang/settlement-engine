/**
 * THE TOWN'S POWERS RENAMED BY ITS MAKER (TOWN SECOND 7, unit 6; the owner's words of 2026-12-20, about 18:41 and 18:44 UTC: one quill on
 * the Power tab opening one page that lists every power as written, each with a field). On the maker's own saved town, at 1440 by 900 and
 * at 820 by 1180: the Power tab's one quill opens the page; every power stands in its own field as written; nothing is saved by typing;
 * Save renames, and the Power tab and the saved town carry the new name.
 */
import { test, expect } from '@playwright/test';

const MAKER = {
  user: { id: 'mock-town-powers', email: 'cartographer@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'premium', role: 'user', displayName: 'Cartographer', isFounder: false, needsVerification: false, emailNotifications: true,
};

for (const viewport of [{ width: 1440, height: 900 }, { width: 820, height: 1180 }]) {
  test(`at ${viewport.width} by ${viewport.height}: the Power tab's quill opens the powers page, and Save renames a power`, async ({ page }) => {
    test.setTimeout(300_000);
    await page.setViewportSize(viewport);
    await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, MAKER);
    await page.goto('/create');
    await page.getByRole('button', { name: /^Forge a town/ }).click();
    await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 60_000 });
    const more = page.locator('.lk-dr-row__more');
    if (await more.isVisible()) await more.locator('summary').click();
    await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
    await expect(page.getByRole('button', { name: /Saved to Library/ })).toBeVisible({ timeout: 15_000 });
    const savedTown = () => page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}).settlement || null);
    const id = await page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}).id);
    expect(id, 'positive control: the town was saved').toBeTruthy();
    await page.goto(`/settlements/${encodeURIComponent(String(id))}`);
    await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
    const tab = page.locator('#sf-tab-power');
    if (!(await tab.isVisible())) await page.getByRole('tab', { name: /^Systems/ }).first().click();
    await tab.click();
    const quills = page.getByRole('button', { name: 'Rename the powers' });
    await expect(quills, 'one quill on the Power tab').toHaveCount(1, { timeout: 15_000 });
    await quills.click();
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
    const fold = page.locator('details.lk-dr-row__more').filter({ visible: true });
    if (await fold.count() && !(await fold.first().evaluate((d) => d.open))) await fold.first().locator('summary').click();
    await page.getByRole('button', { name: 'Save', exact: true }).filter({ visible: true }).first().click();
    await expect(powers).toHaveCount(0, { timeout: 15_000 });
    const after = await savedTown();
    const now = (after?.powerStructure?.factions || []).map((f) => f.faction || f.name);
    expect(now).toContain('Qx Bloc');
    expect(now).not.toContain(first);
    await expect(page.locator('[role="tabpanel"]').getByText('Qx Bloc').first()).toBeVisible();
  });
}
