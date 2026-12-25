/**
 * THE PROJECTION ON THE PAGE OF WHO A HOUSE BACKS (TOWN SECOND 6, unit 5, part (c); the owner's words of 13:13 UTC on 2026-12-20: "There
 * should also be a projection that says if anything is changed at all amongst the power situation because of this."). On the maker's
 * own saved town, at 1440 by 900 and at 820 by 1180: the Backs line's quill opens the house's page; nothing under "What changes" before
 * a move; a move draws the lines; the saved town is unchanged until Save.
 */
import { test, expect } from '@playwright/test';
import { standsOnCreate } from './support/savedOnCreate.js';

const MAKER = {
  user: { id: 'mock-town-backs', email: 'cartographer@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'premium', role: 'user', displayName: 'Cartographer', isFounder: false, needsVerification: false, emailNotifications: true,
};

for (const viewport of [{ width: 1440, height: 900 }, { width: 820, height: 1180 }]) {
  test(`at ${viewport.width} by ${viewport.height}: a slider's move draws "What changes"; nothing before it; nothing is saved by it`, async ({ page }) => {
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
    const saved = () => page.evaluate(() => localStorage.getItem('dnd_settlement_saves'));
    const id = await page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}).id);
    expect(id, 'positive control: the town was saved').toBeTruthy();
    await page.goto(`/settlements/${encodeURIComponent(String(id))}`);
    await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
    const tab = page.locator('#sf-tab-institutions');
    if (!(await tab.isVisible())) await page.getByRole('tab', { name: /^Systems/ }).first().click();
    await tab.click();
    const quill = page.getByRole('button', { name: /^Edit who is backed by / }).first();
    await expect(quill, 'positive control: a Backs line with its quill').toBeVisible({ timeout: 15_000 });
    await quill.click();
    const backs = page.locator('[data-town-page="backs"]');
    await expect(backs).toBeVisible({ timeout: 15_000 });
    await expect(backs.locator('[data-town-projection]')).toHaveCount(0);
    const before = await saved();
    // the first power the page lists at nought is raised to the whole; where none stands at nought, the first is set to nought
    const sliders = backs.locator('input[type="range"]');
    const values = await sliders.evaluateAll((all) => all.map((s) => Number(s.value)));
    const at = values.indexOf(0) >= 0 ? values.indexOf(0) : 0;
    await sliders.nth(at).fill(values[at] === 0 ? '100' : '0');
    const shown = backs.locator('[data-town-projection]');
    await expect(shown).toBeVisible();
    await expect(backs.locator('.tp-pick .tp-changes__head')).toHaveText('What changes'); // it stands from the start (WHAT CHANGES, 2026-12-25)
    const lines = await shown.locator('.tp-changes__run').allTextContents();
    expect(lines.length).toBeGreaterThan(0);
    expect(lines.some((l) => /leads/i.test(l))).toBe(false);
    expect(await saved(), 'nothing is saved by a move').toBe(before);
  });
}
