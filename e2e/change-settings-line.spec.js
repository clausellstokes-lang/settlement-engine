/**
 * "CHANGE SETTINGS" (DRAFT ACTIONS 8, S4 (i); the chair's word of 20:46 UTC on 2026-12-15, ruling (A)): A MADE DRAFT'S WAY BACK TO
 * THE FORM IT WAS MADE FROM IS A LINE OF ITS ACTIONS, drawn only where a form stands to go back to (a mode is set: the draft was made
 * from a form), after "Forge again" and before "Start over", its explanation behind the "?": "Back to the form, your settings kept.
 * The current draft is discarded." Pressed, Create's own confirm asks ("Leave this draft?", "Discard and go back"); confirmed, the
 * form stands with the settings kept and the draft gone. ON A DRAFT THE LANDING'S INSTANT FORGE MADE no such line is drawn: no form
 * stands behind it, and "Start over" is the one way back there, unchanged.
 * The real app through the repository's own browser seam (a free maker by `settlement_mock_auth`), at 1,440 by 900.
 * RE-AIMED BY POP-UPS 2 (the owner's words of 19:43 UTC on 2026-12-20; the chair's M-ACT (1), "Change settings" its addition): the
 * line, "Forge again" and "Start over" leave a made town's Actions, from either road, and nothing stands in their place. The way back
 * with the settings kept is the site bar's Forge (M-ACT (3)): asked first, then the form, opened again, keeps its settings. Since 2026-12-25 the question is "Leave without saving?", its one
 * answer "Discard" (generate/LeaveQuestion.jsx).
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

  test('a draft made from the form: no "Change settings", no "Forge again", no "Start over"; the site bar\'s Forge, confirmed, keeps the settings', async ({ page }) => {
    await page.goto('/create');
    // RE-AIMED (CURES BROWSER 3): Create's first screen draws no "Basic" now; its one way to the form is "Builder mode", which opens
    // the form in Basic, the old "Basic" button's act (SITE-PAGE CREATE FIRST 6, unit 1; WizardEmptyState.jsx), as
    // e2e/create-search-held.spec.js was re-aimed
    await page.getByRole('button', { name: 'Builder mode', exact: true }).click();
    // THE SETTINGS: an archetype, a size, a name
    await page.getByRole('button', { name: 'Mining colony', exact: true }).click();
    // RE-AIMED (2026-12-22, FORM 1; the owner's "not dropdowns but selections"): the size is a pressed choice of its group
    const size = page.getByRole('group', { name: 'Size' }).getByRole('button', { name: /^Town/ });
    await size.click();
    await expect(size).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('textbox', { name: /^Name$/ }).fill('Hollowmere');
    await page.getByRole('button', { name: /Forge a settlement/ }).click();
    await expect(page.locator('aside.lk-dr .lk-dr__verbs--draft')).toHaveCount(1, { timeout: 40_000 });
    const lines = await linesOf(page);
    expect(lines, 'positive control: the draft\'s lines are drawn').toContain('Save to Library');
    for (const w of ['Change settings', 'Forge again', 'Start over']) expect(lines, `no "${w}" (${lines.join(' | ')})`).not.toContain(w);
    await expect(page.locator('aside.lk-dr .lk-dr__verbs--draft .lk-pill__tip', { hasText: HINT })).toHaveCount(0);
    // RE-AIMED (2026-12-21, POP-UPS 5; the owner's order "Remove the ? And their associated text"): OLD the line's explanation
    // absent from behind a "?"; NEW, besides, no line of the draft draws a "?" at all.
    await expect(page.locator('aside.lk-dr .lk-dr__verbs--draft').locator('.lk-act__help, .lk-pill, [role="tooltip"]'), 'no "?" on any line').toHaveCount(0);
    // THE WAY BACK (M-ACT (3)): the site bar's Forge asks first (an unsaved draft of a signed-in maker); confirmed, the draft is
    // gone, and the form, opened again, stands with its settings kept
    await page.locator('nav[aria-label="Primary"]').getByRole('button', { name: 'Forge', exact: true }).filter({ visible: true }).first().click();
    await expect(page.locator('[data-question]').getByText('Leave without saving?')).toBeVisible();
    await expect(page.locator('aside.lk-dr .lk-dr__verbs--draft')).toHaveCount(1);
    await page.getByRole('button', { name: 'Discard', exact: true }).click();
    await expect(page.locator('.lk-dr__verbs--draft')).toHaveCount(0, { timeout: 15_000 });
    await page.getByRole('button', { name: 'Builder mode', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Mining colony', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(size).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('textbox', { name: /^Name$/ })).toHaveValue('Hollowmere');
  });

  test('a draft made by the landing\'s instant forge: no "Change settings" line, and no "Start over"', async ({ page }) => {
    await page.goto('/create');
    await page.getByRole('button', { name: /^Forge a town/ }).click();
    await expect(page.locator('aside.lk-dr .lk-dr__verbs--draft')).toHaveCount(1, { timeout: 40_000 });
    const lines = await linesOf(page);
    expect(lines, 'positive control: the draft\'s lines are drawn').toContain('Save to Library');
    expect(lines).not.toContain('Change settings');
    expect(lines).not.toContain('Start over');
    await expect(page.locator('aside.lk-dr .lk-dr__verbs--draft .lk-pill__tip', { hasText: 'Back to the start of Forge. The current draft is discarded.' })).toHaveCount(0);
    await expect(page.locator('aside.lk-dr .lk-dr__verbs--draft').locator('.lk-act__help, .lk-pill, [role="tooltip"]'), 'no "?" on any line (RE-AIMED, POP-UPS 5)').toHaveCount(0);
  });
});
