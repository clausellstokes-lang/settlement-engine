/**
 * THE SAVED PAGE'S HEAD STRIP LEAVES (the twentieth chair's T-49 point 9 (g); DRAFT ACTIONS 4, unit 3): the strip above a saved
 * settlement's dossier ("Back to list", the name, the phase's chip, the narrative's state) repeated the dark bar and drew a ruled line
 * across the picture. In read mode it is not drawn. What it alone held stands in the bar, its words as they were printed: the
 * narrative's state ("Raw" on a town with no narrative, its hint "No narrative"; since FIXES 6 (BB), by the owner's word "Remove the
 * raw in the black.", not printed); the way back is the bar's own ("‹ Library"), which
 * reaches the same list (since X-2 point 3 (a) the site's own "Library", the bar drawing no way back and no steps); the name was already the bar's; the phase's chip, which printed "Draft" beside a bar
 * that says "Saved", leaves with the strip. A signed-in free maker's saved town, at 1,440 and 390. Positive controls: the bar is
 * found and holds the town's name; the way back is pressed and the list holds the town.
 */
import { test, expect } from '@playwright/test';
import { standsOnCreate } from './support/savedOnCreate.js';

const FREE = {
  user: { id: 'mock-head-strip', email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Maker', isFounder: false, needsVerification: false, emailNotifications: true,
};

async function savedPage(page, viewport) {
  await page.setViewportSize(viewport);
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, FREE);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
  const more = page.locator('.lk-dr-row__more[data-part="actions"]');
  if (await more.isVisible()) await more.locator('summary').click();
  await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
  await expect(standsOnCreate(page), 'saved: its own page stands on Create').toBeVisible({ timeout: 10_000 });
  const name = await page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}).name);
  expect(name, 'positive control: the town was saved').toBeTruthy();
  await page.goto('/settlements');
  await page.getByText(name, { exact: false }).first().click();
  await expect(page.locator('.lk-db')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 15_000 });
  return name;
}

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`at ${viewport.width} a saved page draws no head strip; what it alone held stands in the bar; the site's own "Library" reaches the list`, async ({ page }) => {
    test.setTimeout(90_000); // a settlement forged, saved and opened from the Library, each from cold: 24 s of the common 30 on a free machine
    const name = await savedPage(page, viewport);
    const bar = page.locator('.lk-db');
    await expect(bar, 'positive control: the bar holds the town\'s name').toContainText(name);
    // the strip is not drawn: no "Back to list", and no phase chip outside the bar's five steps
    await expect(page.getByRole('button', { name: /Back to list/i })).toHaveCount(0);
    const chips = await page.evaluate(() => [...document.querySelectorAll('main *')]
      .filter((e) => e.childElementCount === 0 && /^(Draft|Saved|Canon)$/.test((e.textContent || '').trim()) && !e.closest('.lk-db'))
      .map((e) => e.outerHTML.slice(0, 120)));
    expect(chips, 'no phase chip outside the bar').toEqual([]);
    // THE STATUS CHIP STANDS IN THE BAR (T-51 point 1 (i); DRAFT ACTIONS 5): the phase badge's chip alone, its words and its hint.
    // RE-AIMED (CURES BROWSER 3): a saved settlement not yet canon prints "Saved", never "Draft" (T-43 point 6 (b) and (c), LOOK
    // PANELS 2: the mark prints the lifecycle's own label, `lifecycle.labels.saved`); its hint and the stored phase are unchanged.
    // RE-AIMED (the owner's order of 2026-12-23, "remove the word saved in the black bar"): a settlement not yet canon prints no phase
    // there; the two days at the bar's end are the positive control.
    await expect(bar.locator('.lk-db__updated'), 'positive control: the bar\'s end').toBeVisible();
    await expect(bar.getByText(/^(Saved|Draft)$/), 'no "Saved" in the bar').toHaveCount(0);
    await expect(bar.getByRole('button', { name: /Mark Canon|Reset/ }), 'the chip alone, no verb').toHaveCount(0);
    // RE-AIMED (FIXES 6, (BB)): the owner's word of 2026-12-19, "Remove the raw in the black.": a town with no narrative prints no
    // "Raw" and no hint "No narrative" in the bar (the bar's end above is the positive control)
    await expect(bar.getByText('Raw', { exact: true })).toHaveCount(0);
    await expect(bar.locator('[title="No narrative"]')).toHaveCount(0);
    // the way back is the site's own "Library" (the bar draws none since the owner's words of 2026-12-15, X-2 point 3 (a)), and it
    // reaches the list
    await expect(bar.getByRole('button', { name: /Library/ })).toHaveCount(0);
    const back = page.locator('header, nav').getByRole('button', { name: 'Library', exact: true }).filter({ visible: true }).first();
    await expect(back).toBeVisible();
    await back.click();
    await expect(page).toHaveURL(/\/settlements$/);
    await expect(page.locator('.lk-db')).toHaveCount(0);
    await expect(page.getByText(name, { exact: false }).first()).toBeVisible();
  });
}
