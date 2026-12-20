/**
 * THE QUESTION OF THE BOOKMARK'S ACTIONS MENU IS NOT CUT BY THE MENU (PAPER 9, unit (11); the twenty-fourth chair's ruling of 10:57 UTC on
 * 2026-12-20). Below 1280 px the bookmark is a row whose Actions menu (`.lk-dr-row__menu`, `.lk-dr__verbs`) is drawn through a mask; the
 * shared dialog's question, drawn inside it, was cut: the page was not dimmed, the plate was cut and its two answers were not drawn.
 * Outside the map the Shell is drawn through a portal to <body> (as AvailableAtLaunchDialog is). At 820 by 1180, a saved town in Edit mode,
 * "Mark Canon" from the bookmark's Actions: the ground's parent is the body, no parent of it carries a mask, a filter or a transform, the
 * plate's whole box lies inside the window, both answers are drawn on top, and "Cancel" closes it.
 * The real app through the repository's own browser seam (a paid maker by `settlement_mock_auth`).
 */
import { test, expect } from '@playwright/test';

const PAID = {
  user: { id: 'mock-paid-e2e', email: 'cartographer@example.test', user_metadata: {} },
  session: { access_token: 'mock-token' },
  tier: 'premium', role: 'user', displayName: 'Cartographer', isFounder: false, needsVerification: false, emailNotifications: true,
};

test('at 820 by 1180 the Mark Canon question of the Actions menu stands on the body, whole, its answers drawn, Cancel closes it', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile-safari', 'the window is set by the case itself');
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 820, height: 1180 });
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, PAID);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]').first()).toBeVisible({ timeout: 40_000 });
  const more0 = page.locator('.lk-dr-row__more');
  if (await more0.isVisible()) await more0.locator('summary').click();
  await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
  await expect(page.getByRole('button', { name: /Saved to Library/ })).toBeVisible({ timeout: 10_000 });
  const id = await page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}).id);
  expect(id, 'positive control: the town was saved').toBeTruthy();
  await page.goto(`/settlements/${encodeURIComponent(String(id))}`);
  await expect(page.locator('.lk-db')).toBeVisible({ timeout: 20_000 });
  await page.evaluate(() => window.__store.getState().setEditMode(true));
  await page.evaluate(() => { const c = document.querySelector('.lk-dossier-card'); if (c) window.scrollTo(0, c.getBoundingClientRect().top + window.scrollY - 8); });
  const more = page.locator('.lk-dr-row__more');
  await expect(more, 'positive control: at 820 the bookmark is a row with its Actions menu').toBeVisible();
  if (!(await more.evaluate((d) => d.open))) await more.locator('summary').click();
  await page.getByRole('button', { name: /^Mark Canon$/ }).first().click();
  await expect(page.getByRole('dialog')).toBeVisible({ timeout: 8_000 });
  await page.waitForTimeout(400);
  const m = await page.evaluate(() => {
    const d = document.querySelector('[role="dialog"]'); const ground = d.closest('.oc-m-warmdim'); const r = d.getBoundingClientRect();
    const trap = []; for (let e = ground.parentElement; e && e !== document.documentElement; e = e.parentElement) {
      const c = getComputedStyle(e);
      if ((c.maskImage && c.maskImage !== 'none') || (c.filter && c.filter !== 'none') || (c.transform && c.transform !== 'none')) trap.push(`${e.tagName}.${String(e.className).slice(0, 30)}`);
    }
    const answers = [...d.querySelectorAll('button')].filter((x) => /^(Cancel|Mark Canon)$/.test(x.textContent.trim())).map((x) => { const q = x.getBoundingClientRect(); const e = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return !!e && (e === x || x.contains(e)); });
    return { parentIsBody: ground.parentElement === document.body, trap, inside: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, answers };
  });
  expect(m.parentIsBody, 'the ground is a child of the body').toBe(true);
  expect(m.trap, 'no parent of the ground carries a mask, a filter or a transform').toEqual([]);
  expect(m.inside, 'the plate\'s whole box lies inside the window').toBe(true);
  expect(m.answers, 'both answers are drawn, on top').toEqual([true, true]);
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
