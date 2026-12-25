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
import { standsOnCreate } from './support/savedOnCreate.js';

const MOCK_FREE_AUTH = {
  user: { id: 'mock-free-e2e', email: 'wanderer@example.test', user_metadata: {} },
  session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true,
};
const SAVES_KEY = 'dnd_settlement_saves';
const WIDTHS = [1280, 1440];
const LEAST = 36;

// RE-AIMED BY THE CHAIR'S RULING OF 22:06 UTC ON 2026-12-18 (CURES BROWSER 3): THE CASE ASSERTS ITS OWN REASON, IN TWO ARMS. Where the
// bookmarks stand inside the sheet (the box reaching over the sheet's left edge), the text begins at least 36 px in, so they clear every
// word. Where the box stands open in the margin, outside the sheet, the text begins at the kit page's own inset (`.lk-page`'s side
// padding, LOOK CHROME 1), and that inset equals the Overview's at the same width.

/** Where the bookmarks' box stands against the sheet: 'inside' where it reaches over the panel's left edge, 'margin' where it stands
 *  open wholly left of it, null where no box is drawn. */
function placement() {
  const panel = document.querySelector('[role="tabpanel"]');
  const aside = document.querySelector('aside.lk-dr');
  if (!aside || getComputedStyle(aside).display === 'none' || aside.getBoundingClientRect().width === 0) return null;
  return aside.getBoundingClientRect().right > panel.getBoundingClientRect().left + 0.5 ? 'inside' : 'margin';
}

/** The kit page's own side inset on the open tab: its `.lk-page`'s left padding, measured from the panel's edge. */
function pageInset() {
  const panel = document.querySelector('[role="tabpanel"]');
  const pg = panel.querySelector('.lk-page');
  return pg.getBoundingClientRect().left - panel.getBoundingClientRect().left + parseFloat(getComputedStyle(pg).paddingLeft);
}

/** The leftmost ink of the tab's page against the panel's left edge (`raw`), and in whole pixels (`inside`). */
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
  return { inside: Math.floor(ink - edge), raw: ink - edge };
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
    const hero = page.locator('section[aria-label="Forge a settlement"]').first();
    await expect(hero).toBeVisible({ timeout: 10_000 });
    await hero.locator('button[data-settlement-size="village"]').click();
    await hero.getByRole('button', { name: /Generate a|Forge a|Begin a settlement/i }).first().click();
    const save = page.getByRole('button', { name: /^Save to Library$/ });
    await expect(save).toBeVisible({ timeout: 30_000 });
    await save.click();
    await expect(standsOnCreate(page), 'saved: its own page stands on Create').toBeVisible({ timeout: 10_000 });
    const id = await page.evaluate((key) => String(JSON.parse(localStorage.getItem(key) || '[]')[0]?.id ?? ''), SAVES_KEY);
    expect(id).toBeTruthy();
    const found = [];
    const faults = [];
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/settlements/${encodeURIComponent(id)}`);
      await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
      await page.waitForTimeout(400);
      const overviewInset = await page.evaluate(pageInset);
      await page.click('#sf-group-notes');
      for (const tab of ['dm_notes', 'ai_notes']) {
        await page.click(`#sf-tab-${tab}`);
        await expect(page.locator(`#sf-panel-${tab} textarea`)).toBeVisible();
        const where = await page.evaluate(placement);
        const ink = await page.evaluate(inkInside);
        const inset = await page.evaluate(pageInset);
        expect(where, `${width} ${tab}: presence control: the bookmarks' box is drawn`).not.toBeNull();
        if (where === 'inside') {
          if (ink.inside < LEAST) faults.push(`${width} ${tab}: the box stands inside the sheet and the text begins ${ink.inside} px in (${LEAST} owed)`);
        } else {
          if (Math.abs(ink.raw - inset) > 1) faults.push(`${width} ${tab}: the box stands in the margin and the text begins ${ink.raw.toFixed(1)} px in, not at the page's inset ${inset.toFixed(1)}`);
          if (Math.abs(inset - overviewInset) > 0.5) faults.push(`${width} ${tab}: the page's inset ${inset.toFixed(1)} is not the Overview's ${overviewInset.toFixed(1)}`);
        }
        found.push(`${width} ${tab}: ${where}`);
      }
    }
    expect(faults).toEqual([]);
    expect(found).toHaveLength(4);
  });
});
