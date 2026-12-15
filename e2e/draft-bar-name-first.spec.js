/**
 * A MADE DRAFT'S BAR, THE NAME FIRST (DRAFT ACTIONS 8, S4; by the rule S1 set for the saved page's bar, e2e/saved-bar-name-first.spec.js):
 * on a made draft the dark bar draws no "Back" (the way back to the form is the bookmarks' "Change settings", where a form stands to go
 * back to; e2e/change-settings-line.spec.js), and the town's name is the first thing on the dark, its left edge on the search line's
 * left edge within 1 px, at 1,440 and 1,920, where the made draft draws its search line. A signed-in free maker's instant draft.
 */
import { test, expect } from '@playwright/test';

const FREE = {
  user: { id: 'mock-draft-name-first', email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Maker', isFounder: false, needsVerification: false, emailNotifications: true,
};

for (const width of [1440, 1920]) {
  test(`at ${width} a made draft's bar draws no "Back"; the name is first on the dark, its left edge on the search line's`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the window is set by the case itself');
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, FREE);
    await page.goto('/create');
    await page.getByRole('button', { name: /^Forge a town/ }).click();
    await expect(page.locator('.lk-dr__verbs--draft')).toHaveCount(1, { timeout: 40_000 });
    const bar = page.locator('[data-dark-bar]');
    const town = await page.evaluate(() => document.querySelector('[data-dark-bar]').textContent);
    expect(town, 'positive control: the bar holds the town\'s name').toBeTruthy();
    await expect(bar.getByRole('button', { name: 'Back', exact: true }), 'no "Back" on the dark').toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Back', exact: true }), 'no "Back" anywhere on the made draft').toHaveCount(0);
    await expect(page.locator('input[aria-label="Search this dossier"]'), 'the search line stands').toBeVisible({ timeout: 15_000 });
    await page.waitForTimeout(400);
    const m = await page.evaluate(() => {
      const db = document.querySelector('[data-dark-bar]');
      const runs = [];
      const walk = document.createTreeWalker(db, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (!n.nodeValue.trim()) continue;
        const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect();
        if (b.width > 0) runs.push({ text: n.nodeValue.trim(), b });
      }
      runs.sort((x, y) => (Math.round(x.b.left) - Math.round(y.b.left)) || (x.b.top - y.b.top));
      const search = document.querySelector('input[aria-label="Search this dossier"]');
      return { first: runs[0].text, firstLeft: runs[0].b.left, top: runs[0].b.top, searchLeft: search && search.offsetParent ? search.getBoundingClientRect().left : null,
        lowest: Math.min(...runs.map((r) => r.b.top)) };
    });
    expect(m.top, 'the leftmost run is the top line (the name, the facts under it)').toBe(m.lowest);
    expect(town.startsWith(m.first), `the name is first on the dark ("${m.first}")`).toBe(true);
    expect(m.searchLeft, 'the search line stands').not.toBeNull();
    expect(Math.abs(m.firstLeft - m.searchLeft), `the name's left ${m.firstLeft} on the search line's ${m.searchLeft}`).toBeLessThanOrEqual(1);
  });
}
