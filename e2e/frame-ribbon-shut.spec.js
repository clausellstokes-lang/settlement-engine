/**
 * e2e/frame-ribbon-shut.spec.js: THE FOLDED BOX COVERS NO LETTER (LOOK FRAME 8, the nineteenth chair, 2026-12-14; the chair's
 * ruling of 05:18 UTC; RE-AIMED BY BOX FOLDS 1 under the chair's N-96 signature for that unit: the shut ribbon and its key are gone,
 * and the file keeps its name). On the maker's own saved page, with both parts of the box folded by the device's key
 * (`sf:dossier:folds`, the word `both`), the folded box stands and covers no letter of the live Overview at any width the page is
 * served at: three desk widths and a phone's (where the rail is the docked row and no box stands). A village and a city, each made through the wizard
 * and saved to the Library as a signed-in free account (the local-data seam of flow-c-save-journey.spec.js).
 */
import { test, expect } from '@playwright/test';
import { standsOnCreate } from './support/savedOnCreate.js';

const MOCK_FREE_AUTH = {
  user: { id: 'mock-free-e2e', email: 'wanderer@example.test', user_metadata: {} },
  session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true,
};
const SAVES_KEY = 'dnd_settlement_saves';
// RE-AIMED BY FIRST SCREEN 5: the box form stands from a window of 80rem (the owner's box, T-34 point 2 (e)); the narrowest desk read is 1,280
const WIDTHS = [1280, 1440, 1920, 390];

/** Every letter of the tab's page under the folded box: each text box inside the column that meets the box. The letters read are
 * the rebuilt page's (`.lk-page`), as the box case reads them (e2e/dossier-bookmarks-box.spec.js). */
function lettersUnderBox() {
  const box = document.querySelector('aside.lk-dr');
  if (!box || getComputedStyle(box).display === 'none') return { standing: false, folded: false, hits: [] };
  const parts = [...box.querySelectorAll('details[data-part]')];
  const folded = parts.length > 0 && parts.every((d) => !d.open);
  const R = box.getBoundingClientRect();
  const hits = [];
  const walk = document.createTreeWalker(document.querySelector('.lk-sl-column .lk-page') || document.createElement('div'), NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (!n.textContent.trim()) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    for (const q of range.getClientRects()) {
      const x = Math.min(R.right, q.right) - Math.max(R.left, q.left);
      const y = Math.min(R.bottom, q.bottom) - Math.max(R.top, q.top);
      if (x > 0 && y > 0) hits.push(`${n.textContent.trim().slice(0, 24)} (${Math.round(x)} by ${Math.round(y)} px)`);
    }
  }
  return { standing: true, folded, hits };
}

test.describe('THE FOLDED BOX COVERS NO LETTER of the live Overview', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the widths are set by the case itself');
    test.setTimeout(120_000);
    await page.addInitScript((auth) => {
      try { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch { /* private mode */ }
    }, MOCK_FREE_AUTH);
  });

  for (const size of ['Village', 'City']) {
    test(`a ${size.toLowerCase()}: at every width, folded, no letter under the box`, async ({ page }) => {
      await page.goto('/create');
      const hero = page.locator('section[aria-label="Forge a settlement"]').first(); // RE-AIMED BY FIRST SCREEN 5: the hero's own name today
      await expect(hero).toBeVisible({ timeout: 10_000 });
      await hero.locator(`button[data-settlement-size="${size.toLowerCase()}"]`).click();
      await hero.getByRole('button', { name: /Generate a|Forge a|Begin a settlement/i }).first().click();
      // THE SAVE STANDS AMONG THE BOOKMARKS' ACTIONS (DRAFT ACTIONS 1, T-35 point 2 (c)): re-aimed by its place alone.
      await expect(page.locator('.lk-dr__verbs--draft')).toHaveCount(1, { timeout: 30_000 });
      if (await page.locator('.lk-dr-row__more[data-part="actions"]').isVisible()) await page.locator('.lk-dr-row__more[data-part="actions"] > summary').click();
      const save = page.locator('.lk-dr__verbs--draft').getByRole('button', { name: /^Save to Library$/ });
      await expect(save).toBeVisible({ timeout: 30_000 });
      await save.click();
      await expect(standsOnCreate(page), 'saved: its own page stands on Create').toBeVisible({ timeout: 10_000 });
      const id = await page.evaluate((key) => String(JSON.parse(localStorage.getItem(key) || '[]')[0]?.id ?? ''), SAVES_KEY);
      expect(id).toBeTruthy();
      await page.evaluate(() => localStorage.setItem('sf:dossier:folds', 'both'));
      const faults = [];
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`/settlements/${encodeURIComponent(id)}`);
        await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
        await expect(page.locator('.lk-dr-frame')).toHaveCount(1);
        await page.waitForTimeout(500);
        const { standing, folded, hits } = await page.evaluate(lettersUnderBox);
        if (width >= 1280 && !(standing && folded)) faults.push(`${width}: no folded box stands on the desk with both parts remembered folded`);
        if (width < 1280 && standing) faults.push(`${width}: a box stands on the phone`);
        if (hits.length) faults.push(`${width}: ${hits.join('; ')}`);
      }
      expect(faults).toEqual([]);
    });
  }
});
