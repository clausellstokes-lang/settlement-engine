/**
 * e2e/war-tab-column.spec.js: WAR'S TEXT COLUMN CLEARS THE RIBBON (LOOK WORLD B 2, the twentieth chair, 2026-12-15; the
 * frame's rule of T-40 point 4 (c)). A tab's text column begins at least 36 px inside the sheet's side edge, so that the
 * hidden bookmarks' ribbon, which stands 24 px inside that edge, clears every word by 12 px. On the maker's own saved page,
 * at 1,280 and at 1,440, the leftmost ink of the War tab (every printed word) stands at least 36 px inside the left edge
 * of the tab's panel, where the sheet's paper begins. A village made through the wizard and saved to the Library as a
 * signed-in free account (the local-data seam of flow-c-save-journey.spec.js); no campaign holds it, so the tab prints
 * its launch teaser, the face every new maker meets.
 */
import { test, expect } from '@playwright/test';
import { WAR_TAB_SHOWN } from '../src/config/dossierWorldTabs.js';
import { standsOnCreate } from './support/savedOnCreate.js';

// RE-AIMED TO THE TAB'S SWITCH (CURES BROWSER 3), as the session view's spec was re-aimed to its switch (Y-3): the War tab is held off
// a settlement's page while `WAR_TAB_SHOWN` is false (CURES LOOK 2, unit (29), the owner's word of about 03:03 UTC on 2026-12-16:
// "hide the war and faith tabs as they are not ready yet"; src/components/OutputContainer.jsx). While it is off, the case proves the
// saved page stands and draws no War tab and no War panel; turned on, the case runs exactly as it stood.

const MOCK_FREE_AUTH = {
  user: { id: 'mock-free-e2e', email: 'wanderer@example.test', user_metadata: {} },
  session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true,
};
const SAVES_KEY = 'dnd_settlement_saves';
const WIDTHS = [1280, 1440];
const LEAST = 36;

/** The leftmost ink of the tab's page against the panel's left edge, in whole pixels, with the count of inked boxes. */
function inkInside() {
  const panel = document.querySelector('[role="tabpanel"]');
  const edge = panel.getBoundingClientRect().left;
  let ink = Infinity;
  let boxes = 0;
  const walk = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (!n.textContent.trim()) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    for (const q of range.getClientRects()) if (q.width > 0) { ink = Math.min(ink, q.left); boxes += 1; }
  }
  return { inside: Math.floor(ink - edge), boxes };
}

test.describe('THE WAR TAB BEGINS ITS TEXT 36 PX INSIDE THE SHEET', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the widths are set by the case itself');
    test.setTimeout(120_000);
    await page.addInitScript((auth) => {
      try { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch { /* private mode */ }
    }, MOCK_FREE_AUTH);
  });

  test('a village: the War tab at 1,280 and at 1,440', async ({ page }) => {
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
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/settlements/${encodeURIComponent(id)}`);
      await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
      if (!WAR_TAB_SHOWN) {
        // the World group open (its tabs are drawn only while it is chosen), its own tabs drawn: then no War among them
        await page.click('#sf-group-world');
        await expect(page.locator('[id^="sf-tab-"][aria-selected="true"]').first(), `${width}: positive control: the World group shows a tab`).toBeVisible();
        await expect(page.locator('#sf-tab-war'), `${width}: the War tab's switch is off: no tab is drawn`).toHaveCount(0);
        await expect(page.locator('#sf-panel-war'), `${width}: and no War panel`).toHaveCount(0);
        found.push(`${width} war: held off`);
        continue;
      }
      await page.click('#sf-group-world');
      await page.click('#sf-tab-war');
      await expect(page.locator('#sf-panel-war article.lk-war-page[data-testid="war-tab"]')).toBeVisible();
      const { inside, boxes } = await page.evaluate(inkInside);
      expect(boxes, `${width}: the tab prints words`).toBeGreaterThan(0);
      found.push(`${width} war: ${inside}`);
    }
    expect(found.filter((line) => !line.endsWith('held off') && Number(line.split(': ')[1]) < LEAST)).toEqual([]);
    expect(found).toHaveLength(2);
  });
});
