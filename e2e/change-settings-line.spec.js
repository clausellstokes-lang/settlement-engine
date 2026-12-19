/**
 * "CHANGE SETTINGS" (DRAFT ACTIONS 8, S4 (i); the chair's word of 20:46 UTC on 2026-12-15, ruling (A)): A MADE DRAFT'S WAY BACK TO
 * THE FORM IT WAS MADE FROM IS A LINE OF ITS ACTIONS, drawn only where a form stands to go back to (a mode is set: the draft was made
 * from a form), after "Forge again" and before "Start over", its explanation behind the "?": "Back to the form, your settings kept.
 * The current draft is discarded." Pressed, Create's own confirm asks ("Leave this draft?", "Discard and go back"); confirmed, the
 * form stands with the settings kept and the draft gone. ON A DRAFT THE LANDING'S INSTANT FORGE MADE no such line is drawn: no form
 * stands behind it, and "Start over" is the one way back there, unchanged.
 * The real app through the repository's own browser seam (a free maker by `settlement_mock_auth`), at 1,440 by 900.
 */
import { test, expect } from '@playwright/test';

const MOCK_FREE_AUTH = {
  user: { id: 'mock-free-e2e', email: 'wanderer@example.test', user_metadata: {} },
  session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true,
};
const HINT = 'Back to the form, your settings kept. The current draft is discarded.';
const linesOf = (page) => page.locator('aside.lk-dr .lk-dr__verbs--draft .lk-act__words').allTextContents();

test.describe('"CHANGE SETTINGS" ON A MADE DRAFT (S4 (i), ruling (A))', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the window is set by the case itself');
    test.setTimeout(180_000);
    await page.addInitScript((auth) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch { /* private mode */ } }, MOCK_FREE_AUTH);
    await page.setViewportSize({ width: 1440, height: 900 });
  });

  test('a draft made from the form: the line stands between "Forge again" and "Start over"; confirmed, the form returns with its settings and the draft is gone', async ({ page }) => {
    await page.goto('/create');
    // RE-AIMED (CURES BROWSER 3): Create's first screen draws no "Basic" now; its one way to the form is "Designer mode", which opens
    // the form in Basic, the old "Basic" button's act (SITE-PAGE CREATE FIRST 6, unit 1; WizardEmptyState.jsx), as
    // e2e/create-search-held.spec.js was re-aimed
    await page.getByRole('button', { name: 'Designer mode', exact: true }).click();
    // THE SETTINGS: an archetype, a size, a name
    await page.getByRole('button', { name: 'Mining colony', exact: true }).click();
    const size = page.getByRole('combobox', { name: 'Size' });
    const sizeValue = await size.evaluate((s) => [...s.options].find((o) => /^Town/.test(o.textContent)).value);
    await size.selectOption(sizeValue);
    await page.getByRole('textbox', { name: /^Name$/ }).fill('Hollowmere');
    await page.getByRole('button', { name: /Forge a settlement/ }).click();
    await expect(page.locator('aside.lk-dr .lk-dr__verbs--draft')).toHaveCount(1, { timeout: 40_000 });
    const lines = await linesOf(page);
    const at = lines.indexOf('Change settings');
    expect(at, `the line is drawn (${lines.join(' | ')})`).toBeGreaterThan(-1);
    expect(lines[at - 1], 'after "Forge again"').toBe('Forge again');
    expect(lines[at + 1], 'before "Start over"').toBe('Start over');
    const line = page.locator('aside.lk-dr .lk-dr__verbs--draft .lk-act', { hasText: 'Change settings' });
    await expect(line.locator('.lk-pill__tip')).toHaveText(HINT);
    await expect(line.locator('.lk-pill__tip')).toBeHidden();
    // PRESSED: Create's own confirm asks first (an unsaved draft of a signed-in maker); nothing leaves until it is confirmed
    await line.locator('.lk-act__press').click();
    const dialog = page.getByRole('dialog', { name: 'Leave this draft?' });
    await expect(dialog).toBeVisible();
    await expect(page.locator('aside.lk-dr .lk-dr__verbs--draft')).toHaveCount(1);
    await dialog.getByRole('button', { name: 'Discard and go back' }).click();
    // THE FORM STANDS, ITS SETTINGS KEPT; THE DRAFT GONE
    await expect(page.getByRole('button', { name: /Forge a settlement/ })).toBeVisible({ timeout: 10_000 });
    await expect(page.locator('.lk-dr__verbs--draft')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Mining colony', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(size).toHaveValue(sizeValue);
    await expect(page.getByRole('textbox', { name: /^Name$/ })).toHaveValue('Hollowmere');
  });

  test('a draft made by the landing\'s instant forge: no "Change settings" line; "Start over" the one way back, unchanged', async ({ page }) => {
    await page.goto('/create');
    await page.getByRole('button', { name: /^Forge a town/ }).click();
    await expect(page.locator('aside.lk-dr .lk-dr__verbs--draft')).toHaveCount(1, { timeout: 40_000 });
    const lines = await linesOf(page);
    expect(lines, 'positive control: the draft\'s lines are drawn').toContain('Forge again');
    expect(lines).not.toContain('Change settings');
    expect(lines[lines.length - 1]).toBe('Start over');
    await expect(page.locator('aside.lk-dr .lk-dr__verbs--draft .lk-act', { hasText: 'Start over' }).locator('.lk-pill__tip'))
      .toHaveText('Back to the start of Forge. The current draft is discarded.'); // RE-AIMED: "Create" is "Forge" (STRICT L 1, unit (F))
  });
});
