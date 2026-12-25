/**
 * THE SAVED PAGE'S BAR, THE NAME FIRST (the owner's words of 2026-12-15, the twenty-first chair's X-2 point 3 (a), S1; DRAFT ACTIONS 6).
 * On a saved settlement's page the dark bar draws no row of five steps (nor its hairline) and no way back to the Library; the site's own
 * "Library" control, in the header, is the way back, present at 1,440 and 390 (proved FIRST, and pressed). The town's name is the first
 * thing on the dark, its left edge on the search line's left edge (at 1,440 and 1,920, where the search line stands); the seal follows
 * the name on its line, at its right, about 0.75rem off; the line of facts under the name with the phase's chip in it. A signed-in free
 * maker's saved town. Positive controls: the bar holds the town's name; the bar's end holds "Last updated".
 */
import { test, expect } from '@playwright/test';
import { standsOnCreate } from './support/savedOnCreate.js';

const FREE = {
  user: { id: 'mock-name-first', email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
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
  const town = await page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}));
  expect(town.id, 'positive control: the town was saved').toBeTruthy();
  await page.goto(`/settlements/${encodeURIComponent(String(town.id))}`);
  await expect(page.locator('.lk-db')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 15_000 });
  return town.name;
}

for (const viewport of [{ width: 1440, height: 900 }, { width: 1920, height: 1080 }, { width: 390, height: 844 }]) {
  test(`at ${viewport.width} the saved bar draws no steps and no way back; the name is first on the dark, the seal at its right`, async ({ page }) => {
    test.setTimeout(90_000);
    const name = await savedPage(page, viewport);
    const bar = page.locator('.lk-db');
    await expect(bar, 'positive control: the bar holds the town\'s name').toContainText(name);

    // THE SITE'S OWN "Library" CONTROL IS THE WAY BACK: present in the header, outside the bar
    const site = page.locator('header, nav').getByRole('button', { name: 'Library', exact: true }).filter({ visible: true }).first();
    await expect(site).toBeVisible();

    // NO STEPS, NO HAIRLINE, NO WAY BACK IN THE BAR
    await expect(bar.locator('ol')).toHaveCount(0);
    await expect(bar.getByLabel('Settlement lifecycle')).toHaveCount(0);
    await expect(bar.getByRole('button', { name: /Library/ })).toHaveCount(0);

    // THE NAME FIRST ON THE DARK; THE SEAL AT ITS RIGHT, ABOUT 0.75REM OFF, ON ITS LINE
    const m = await page.evaluate(() => {
      const db = document.querySelector('.lk-db');
      const box = (e) => e.getBoundingClientRect();
      // every run of text and the seal, each by its drawn box; the first is the leftmost, the topmost among equals
      const runs = [];
      const walk = document.createTreeWalker(db, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (!n.nodeValue.trim()) continue;
        const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect();
        if (b.width > 0) runs.push({ el: n.parentElement, b });
      }
      runs.push({ el: db.querySelector('.lk-db__seal'), b: box(db.querySelector('.lk-db__seal')) });
      const first = runs.sort((x, y) => (Math.round(x.b.left) - Math.round(y.b.left)) || (x.b.top - y.b.top))[0].el;
      const nm = box(db.querySelector('.lk-db__name'));
      const seal = box(db.querySelector('.lk-db__seal'));
      const search = document.querySelector('input[aria-label="Search this dossier"]');
      return { firstIsName: !!first.closest('.lk-db__name'), nameLeft: nm.left, nameRight: nm.right, nameMid: (nm.top + nm.bottom) / 2,
        sealLeft: seal.left, sealMid: (seal.top + seal.bottom) / 2, sealH: seal.height, searchLeft: search && search.offsetParent ? box(search).left : null,
        rem: parseFloat(getComputedStyle(document.documentElement).fontSize) };
    });
    expect(m.firstIsName, 'the name is the leftmost thing drawn on the dark').toBe(true);
    expect(m.sealLeft - m.nameRight, 'the seal about 0.75rem after the name').toBeGreaterThan(0.75 * m.rem - 3);
    expect(m.sealLeft - m.nameRight).toBeLessThan(0.75 * m.rem + 3);
    expect(Math.abs(m.sealMid - m.nameMid), 'the seal on the name\'s line').toBeLessThan(m.sealH / 2);
    if (viewport.width >= 1440) {
      expect(m.searchLeft, 'the search line stands').not.toBeNull();
      expect(Math.abs(m.nameLeft - m.searchLeft), 'the name\'s left edge on the search line\'s').toBeLessThanOrEqual(1);
    }

    // RE-AIMED (the owner's order of 2026-12-23, "remove the word saved in the black bar"): a town not yet canon prints no phase in the
    // bar; the two days at its end are the positive control
    await expect(bar.locator('.lk-db__updated'), 'positive control: the bar\'s end').toBeVisible();
    await expect(bar.locator('.lk-db__created')).toBeVisible();
    await expect(bar.getByText(/^(Saved|Draft)$/), 'no "Saved" in the bar').toHaveCount(0);

    // THE SITE'S "Library" PRESSED REACHES THE LIST
    await site.click();
    await expect(page).toHaveURL(/\/settlements$/);
    await expect(page.getByText(name, { exact: false }).first()).toBeVisible();
  });
}
