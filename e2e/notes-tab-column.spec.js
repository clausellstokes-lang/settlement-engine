/**
 * e2e/notes-tab-column.spec.js: THE NOTES' TEXT COLUMN CLEARS THE RIBBON (LOOK NOTES C 1, the twentieth chair, 2026-12-15;
 * the frame's rule of T-40 point 4 (c)). A tab's text column begins at least 36 px inside the sheet's side edge, so that
 * the hidden bookmarks' ribbon, which stands 24 px inside that edge, clears every word by 12 px. On the maker's own saved
 * page, at 1,280 and at 1,440, on each of the Notes group's two notes tabs, the leftmost ink of the tab (every printed
 * word, and the writing field's own text edge) stands at least 36 px inside the left edge of the tab's panel, where the
 * sheet's paper begins. A village made through the wizard and saved to the Library as a signed-in free account (the
 * local-data seam of flow-c-save-journey.spec.js).
 */
import { test, expect } from '@playwright/test';

const MOCK_FREE_AUTH = {
  user: { id: 'mock-free-e2e', email: 'wanderer@example.test', user_metadata: {} },
  session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true,
};
const SAVES_KEY = 'dnd_settlement_saves';
const WIDTHS = [1280, 1440];
const LEAST = 36;

/** The leftmost ink of the tab's page against the panel's left edge, in whole pixels. */
function inkInside() {
  const panel = document.querySelector('[role="tabpanel"]');
  const edge = panel.getBoundingClientRect().left;
  let ink = Infinity;
  const walk = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (!n.textContent.trim()) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    for (const q of range.getClientRects()) if (q.width > 0) ink = Math.min(ink, q.left);
  }
  for (const field of panel.querySelectorAll('textarea')) {
    ink = Math.min(ink, field.getBoundingClientRect().left + parseFloat(getComputedStyle(field).paddingLeft || '0'));
  }
  return Math.floor(ink - edge);
}

test.describe('THE NOTES TAB BEGINS ITS TEXT 36 PX INSIDE THE SHEET', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the widths are set by the case itself');
    test.setTimeout(120_000);
    await page.addInitScript((auth) => {
      try { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch { /* private mode */ }
    }, MOCK_FREE_AUTH);
  });

  test('a village: the DM notes and the campaign context at 1,280 and at 1,440', async ({ page }) => {
    await page.goto('/create');
    const hero = page.locator('section[aria-label="Make a settlement"]').first();
    await expect(hero).toBeVisible({ timeout: 10_000 });
    await hero.locator('button[data-settlement-size="village"]').click();
    await hero.getByRole('button', { name: /Generate a|Forge a|Begin a settlement/i }).first().click();
    const save = page.getByRole('button', { name: /^Save to Library$/ });
    await expect(save).toBeVisible({ timeout: 30_000 });
    await save.click();
    await expect(page.getByRole('button', { name: /Saved to Library/ })).toBeVisible({ timeout: 10_000 });
    const id = await page.evaluate((key) => String(JSON.parse(localStorage.getItem(key) || '[]')[0]?.id ?? ''), SAVES_KEY);
    expect(id).toBeTruthy();
    const found = [];
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/settlements/${encodeURIComponent(id)}`);
      await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
      await page.click('#sf-group-notes');
      for (const tab of ['dm_notes', 'ai_notes']) {
        await page.click(`#sf-tab-${tab}`);
        await expect(page.locator(`#sf-panel-${tab} textarea`)).toBeVisible();
        found.push(`${width} ${tab}: ${await page.evaluate(inkInside)}`);
      }
    }
    expect(found.filter((line) => Number(line.split(': ')[1]) < LEAST)).toEqual([]);
    expect(found).toHaveLength(4);
  });
});
