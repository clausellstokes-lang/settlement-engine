/**
 * "SHARE" ON A JUST-SAVED DRAFT (DRAFT ACTIONS 8, S4): among a made draft's actions, after the save's line, ONLY once the draft is a
 * signed-in maker's active save, the line "Share"; pressed, the saved page opens with its share panel open. Before the save no such
 * line stands. RE-AIMED (2026-12-21, POP-UPS 5; the owner's order "Remove the ? And their associated text"): OLD the line's
 * explanation behind its "?" ("List it in the Gallery, or make a link for your players."); NEW the line draws no "?" and the
 * explanation is said nowhere in the box.
 * RE-AIMED (EDIT PAGE 2, the RESUME PLAN's point 3 (2); old beside new in the lane's STATE): the share panel is now the Community
 * tab's "Sharing" (EDIT PAGE 1, U2; the owner's design): "the share panel open" reads the Sharing form drawn, with the Community
 * tab and its "Sharing" chosen; the draft's "Share" is the one way in (the rail's next-action "Share" stays gone, the owner's word
 * of 2026-12-16). Every assertion kept.
 * THE PARAM DOES NO MORE THAN ONE PRESS OF THE PAGE'S OWN "Share" (the chair's ruling of 22:17 UTC): it is gone from the address once
 * read; the page's own "Share" then shuts and opens it as before; and on an address whose page offers no "Share" control (no save of
 * this reader) the param opens nothing.
 * RE-AIMED (Back goes back one screen, the owner's order of 2026-12-23): a page loaded again stands on the screen one was on, as after
 * a press of the page's own "Share". OLD "a reload opens no panel", read while one stood on the panel's own screen; NEW one goes to the
 * Summary, loads the page again and finds the Summary, with no panel: the ask is spent.
 * The real app through the repository's own browser seam (a free maker by `settlement_mock_auth`), at 1,440 by 900.
 */
import { test, expect } from '@playwright/test';
import { holdTheList } from './support/savedOnCreate.js';

const FREE = {
  user: { id: 'mock-share-line', email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Maker', isFounder: false, needsVerification: false, emailNotifications: true,
};
const linesOf = (page) => page.locator('aside.lk-dr .lk-dr__verbs--draft .lk-act__words').allTextContents();

test('a just-saved draft draws "Share" after the save\'s line; pressed, the saved page opens with its share panel open', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile-safari', 'the window is set by the case itself');
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, FREE);
  await holdTheList(page); // SAVED ON CREATE: the draft's own saved state stands where the Library's list could not be read again
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('aside.lk-dr .lk-dr__verbs--draft')).toHaveCount(1, { timeout: 40_000 });
  expect(await linesOf(page), 'before the save: no "Share"').not.toContain('Share');
  await page.locator('aside.lk-dr .lk-dr__verbs--draft .lk-act__press', { hasText: /^Save to Library$/ }).click();
  await expect(page.locator('aside.lk-dr [data-draft-action="save"] .lk-act__press')).toHaveText('Saved to Library', { timeout: 10_000 });
  await expect.poll(() => linesOf(page), { timeout: 10_000 }).toContain('Share');
  const lines = await linesOf(page);
  expect(lines.indexOf('Share'), 'after the save\'s line').toBe(lines.indexOf('Saved to Library') + 1);
  const line = page.locator('aside.lk-dr .lk-dr__verbs--draft .lk-act', { hasText: /^Share/ });
  await expect(line.locator('.lk-act__press'), 'positive control: the line is drawn').toHaveText('Share');
  await expect(line.locator('.lk-act__help, .lk-pill, .lk-pill__tip, [role="tooltip"]'), 'no "?" and no note on the line').toHaveCount(0);
  await expect(page.locator('aside.lk-dr').getByText('List it in the Gallery, or make a link for your players.'), 'the explanation is said nowhere in the box').toHaveCount(0);
  const id = await page.evaluate(() => String(JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0]?.id ?? ''));
  expect(id, 'positive control: the draft was saved').toBeTruthy();
  await line.locator('.lk-act__press').click();
  await expect(page).toHaveURL(new RegExp(`/settlements/${encodeURIComponent(id)}`), { timeout: 15_000 });
  const panel = page.locator('[data-sharing-form]');
  await expect(panel, 'the share panel open').toBeVisible({ timeout: 15_000 });
  await expect(panel, 'one panel').toHaveCount(1);
  await expect(page.getByRole('tab', { name: 'Community', exact: true }), 'the Community tab chosen').toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tab', { name: 'Sharing', exact: true }), 'its "Sharing" chosen').toHaveAttribute('aria-selected', 'true');
  // ONE PRESS: the ask is gone from the address; once one has left the panel's screen, a page loaded again does not bring it back
  expect(new URL(page.url()).search, 'the param taken out of the address').toBe('');
  const summary = page.getByRole('tab', { name: 'Summary', exact: true });
  await summary.click();
  await expect(panel, 'on the Summary: no panel').toHaveCount(0);
  await page.reload();
  await expect(page.locator('aside.lk-dr .lk-act').first()).toBeVisible({ timeout: 30_000 });
  await expect(summary, 'the screen one was on').toHaveAttribute('aria-selected', 'true');
  await page.waitForTimeout(800);
  await expect(panel, 'after a reload: no panel').toHaveCount(0);
});

test('on an address whose page offers no "Share" (no save of this reader), the param opens nothing', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile-safari', 'the window is set by the case itself');
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, FREE);
  await page.goto('/settlements/no-such-save?share=open');
  await page.waitForTimeout(2500);
  await expect(page.locator('aside.lk-dr .lk-act__press', { hasText: /^Share$/ }), 'positive control: no "Share" offered').toHaveCount(0);
  await expect(page.locator('[data-sharing-form]')).toHaveCount(0);
});

test('the saved page opened by its own address shows no share panel until asked', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile-safari', 'the window is set by the case itself');
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, FREE);
  await holdTheList(page); // SAVED ON CREATE: the draft's own saved state stands where the Library's list could not be read again
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('aside.lk-dr .lk-dr__verbs--draft')).toHaveCount(1, { timeout: 40_000 });
  await page.locator('aside.lk-dr .lk-dr__verbs--draft .lk-act__press', { hasText: /^Save to Library$/ }).click();
  await expect(page.locator('aside.lk-dr [data-draft-action="save"] .lk-act__press')).toHaveText('Saved to Library', { timeout: 10_000 });
  const id = await page.evaluate(() => String(JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0]?.id ?? ''));
  await page.goto(`/settlements/${encodeURIComponent(id)}`);
  await expect(page.locator('aside.lk-dr .lk-act').first()).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(800);
  await expect(page.locator('[data-sharing-form]')).toHaveCount(0);
  await expect(page.getByRole('tab', { name: 'Community', exact: true }), 'positive control: the tab stands, not chosen').toHaveAttribute('aria-selected', 'false');
});
