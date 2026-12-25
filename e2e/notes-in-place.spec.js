/**
 * NO "?" AND NO NOTE (re-aimed on 2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"; before it,
 * POP-UPS 1's unit (3): a note unfolded in place). At 1440 by 900 and at 820 by 1180: in the Library, a kept town's health word
 * is plain text with no "?" and no glossary note; on Create's Builder mode form no "?" stands beside a label. No layer anywhere.
 */
import { test, expect } from '@playwright/test';
import { standsOnCreate } from './support/savedOnCreate.js';

const MAKER = {
  user: { id: 'mock-notes', email: 'cartographer@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'premium', role: 'user', displayName: 'Cartographer', isFounder: false, needsVerification: false, emailNotifications: true,
};
const DESK = { width: 1440, height: 900 };
const TABLET = { width: 820, height: 1180 };

async function forgeAndKeep(page, viewport) {
  await page.setViewportSize(viewport);
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, MAKER);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 60_000 });
  const more = page.locator('.lk-dr-row__more[data-part="actions"]');
  if (await more.isVisible()) await more.locator('summary').click();
  await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
  await expect(standsOnCreate(page), 'saved: its own page stands on Create').toBeVisible({ timeout: 15_000 });
}
// RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"): OLD the health word was a button
// that unfolded its glossary note in place; NEW the word is plain text, no "?" after it, and no note anywhere.
for (const viewport of [DESK, TABLET]) {
  test(`at ${viewport.width} by ${viewport.height}: the Library's health word is plain text: no "?", no glossary note`, async ({ page }) => {
    test.setTimeout(240_000);
    await forgeAndKeep(page, viewport);
    await page.goto('/settlements');
    await expect(page.getByRole('heading').first(), 'positive control: the Library stands').toBeVisible({ timeout: 30_000 });
    await expect(page.getByRole('button', { name: /what is/i })).toHaveCount(0);
    await expect(page.locator('.lk-note')).toHaveCount(0);
    await expect(page.getByText('What am I reading?')).toHaveCount(0);
    expect(await page.locator('[role="dialog"], [role="alertdialog"], [aria-modal]').count(), 'no dialog, nothing modal').toBe(0);
    for (const pip of await page.locator('[data-testid="health-pip"]').all()) {
      expect(await pip.evaluate((n) => n.querySelector('button, a, [title], [role="tooltip"]') === null && !n.textContent.includes('?')), 'a health word is words alone').toBe(true);
    }
  });
}

// N4, RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"): OLD a config field's "?" on
// Create's Builder mode form unfolded its Compendium note under its label; NEW no "?" stands beside any label and no note is drawn.
for (const viewport of [DESK, TABLET]) {
  test(`at ${viewport.width} by ${viewport.height}: no "?" stands beside a config field's label, and no note`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, MAKER);
    await page.goto('/create');
    await page.getByRole('button', { name: 'Builder mode' }).click();
    // RE-AIMED (c1b15737a0): old, the label over a field (`.sg-field-label`); new, the label over a group of choices, the group's own name
    const label = page.getByRole('group', { name: 'Size', exact: true }).locator('.cr-group').first();
    await expect(label, 'positive control: the Size field\'s label stands').toBeVisible({ timeout: 30_000 });
    await expect(page.getByRole('button', { name: /^Help: / })).toHaveCount(0);
    await expect(page.locator('[role="tooltip"]')).toHaveCount(0);
    expect(await label.evaluate((n) => [n.querySelectorAll('button, [title]').length, n.textContent.includes('?')]), 'the label is its words alone').toEqual([0, false]);
  });
}
