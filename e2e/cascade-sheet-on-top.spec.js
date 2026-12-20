/**
 * THE CASCADE SHEET IS DRAWN ON TOP OF THE SITE'S CHROME (PAPER 10, unit (11); the trap probe of the twenty-fourth chair's order of
 * 10:57 UTC on 2026-12-20, point 5). Drawn inside the page's route (an isolated stacking context) the sheet lay under the site's header and
 * footer: its Close, Apply and Cancel were not the topmost element at their own centres. Drawn at the body, with its own mark, the ground is a
 * child of the body, no parent of it carries a mask, a filter or a transform, the page is dimmed, every control is on top, and Cancel closes.
 * The real app through the repository's own browser seam (a paid maker by `settlement_mock_auth`), a saved town in Edit mode with one queued edit.
 */
import { test, expect } from '@playwright/test';

const PAID = {
  user: { id: 'mock-paid-e2e', email: 'cartographer@example.test', user_metadata: {} },
  session: { access_token: 'mock-token' },
  tier: 'premium', role: 'user', displayName: 'Cartographer', isFounder: false, needsVerification: false, emailNotifications: true,
};

for (const [w, h] of [[1440, 900], [820, 1180]]) {
  test(`at ${w} by ${h} the cascade sheet stands on the body with every control on top, and Cancel closes it`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the window is set by the case itself');
    test.setTimeout(120_000);
    await page.setViewportSize({ width: w, height: h });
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
    await page.evaluate(() => window.__store.getState().queueEdit('rename-settlement', { newName: 'Probe Town' }));
    await page.getByRole('button', { name: /Preview cascade/i }).first().click();
    await expect(page.getByRole('dialog', { name: 'Cascade preview' })).toBeVisible({ timeout: 8_000 });
    await page.waitForTimeout(400);
    const m = await page.evaluate(() => {
      const d = document.querySelector('[role="dialog"][aria-label="Cascade preview"]');
      const ground = d.parentElement;
      const trap = [];
      for (let e = ground.parentElement; e && e !== document.documentElement; e = e.parentElement) {
        const c = getComputedStyle(e);
        if ((c.maskImage && c.maskImage !== 'none') || (c.filter && c.filter !== 'none') || (c.transform && c.transform !== 'none')) trap.push(e.tagName);
      }
      const top = (x) => { const q = x.getBoundingClientRect(); const e = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return !!e && (e === x || x.contains(e)); };
      const controls = [...d.querySelectorAll('button')].filter((x) => /^(Close|Apply|Cancel)/.test((x.getAttribute('aria-label') || x.textContent).trim()));
      return { parentIsBody: ground.parentElement === document.body, trap, count: controls.length, onTop: controls.map(top), marked: d.classList.contains('paper-pop') };
    });
    expect(m.parentIsBody, 'the sheet\'s ground is a child of the body').toBe(true);
    expect(m.trap, 'no parent of the ground carries a mask, a filter or a transform').toEqual([]);
    expect(m.count, 'positive control: Close, Apply and Cancel are there').toBe(3);
    expect(m.onTop, 'every control is the topmost element at its own centre').toEqual([true, true, true]);
    expect(m.marked, 'the sheet wears the pop-up mark').toBe(true);
    await page.getByRole('dialog', { name: 'Cascade preview' }).getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByRole('dialog', { name: 'Cascade preview' })).toHaveCount(0);
  });
}
