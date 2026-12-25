/**
 * THE CHOSEN MAIN TAB HAS NO LINE UNDER IT (FIXES 6, (TB); the owner's word of 2026-12-19, "summary shouldn't have a line underneath
 * it"; the chair's reading: between the chosen tab's two side lines no line under it; the row's rule runs from the row's left end to
 * the tab's left line and from its right line to the row's end, as now).
 *
 * A signed-in free maker's saved town at 1,440, 1,024 and 390, drawn at 1.5 device pixels to the page's pixel (a desk at 150 %, where
 * the rule's edge and the tab's do not fall on whole pixels), with the first main tab chosen and with the second chosen. The pixels
 * read are the band of the row's foot (from 3 px above the row's box to 3 px below it): under the chosen tab, between its side lines,
 * no pixel is darker than the paper's own; under a tab that is not chosen, one row of the band is the rule (dark across the tab).
 */
import { test, expect } from '@playwright/test';
import { standsOnCreate } from './support/savedOnCreate.js';

const FREE = {
  user: { id: 'mock-tab-rule', email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Maker', isFounder: false, needsVerification: false, emailNotifications: true,
};
const SCALE = 1.5;
const DARK = 600; // the sum of a pixel's three channels: the paper reads 700 or more, the rule under 400 at its core

test.use({ deviceScaleFactor: SCALE });

async function savedPage(page) {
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
  await expect(page.locator('.lk-tabs__group.is-on')).toBeVisible({ timeout: 15_000 });
}

/** For a tab: per device row of the foot's band, how many of the pixels between its side lines (2 page px in) are dark. */
async function footUnder(page, tab) {
  // the row at rest: at a phone's width the pressed tab is brought into view by a glide, and a box read on the way is not the one shot
  let last = null;
  await expect.poll(async () => { const now = await tab.evaluate((el) => el.getBoundingClientRect().left); const still = now === last; last = now; return still; },
    { message: 'the row of tabs at rest', timeout: 10_000, intervals: [250] }).toBe(true);
  const r = await tab.evaluate((el) => { const a = el.getBoundingClientRect(); const row = el.parentElement.getBoundingClientRect(); return { l: a.left, r: a.right, bottom: row.bottom }; });
  // RE-AIMED (RUN 13, 2026-12-23): both ends are held 2 px inside the tab. OLD the width was cut from the tab's own, so where the tab begins on a part
  // of a pixel the sample ran up to a pixel nearer the right side line and read that line, in the rows above the foot, as a dark place under the tab.
  const x = Math.ceil(r.l + 2);
  const clip = { x, y: Math.floor(r.bottom) - 3, width: Math.floor(r.r - 2) - x, height: 6 };
  const shot = await page.screenshot({ clip });
  return page.evaluate(async ({ b64, dark }) => {
    const img = new Image(); img.src = `data:image/png;base64,${b64}`; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, img.width, img.height).data; const rows = [];
    for (let y = 0; y < img.height; y++) {
      let n = 0;
      for (let x = 0; x < img.width; x++) { const i = (y * img.width + x) * 4; if (d[i] + d[i + 1] + d[i + 2] < dark) n++; }
      rows.push({ dark: n, of: img.width });
    }
    return rows;
  }, { b64: shot.toString('base64'), dark: DARK });
}

for (const viewport of [{ width: 1440, height: 900 }, { width: 1024, height: 768 }, { width: 390, height: 844 }]) {
  test(`at ${viewport.width} (x${SCALE}): no line under the chosen main tab; the rule under the others`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize(viewport);
    await savedPage(page);
    const tabs = page.locator('.lk-tabs__groups > .lk-tabs__group');
    expect(await tabs.count(), 'positive control: the main tabs').toBeGreaterThan(2);
    for (const chosen of [0, 1]) {
      if (chosen) { await tabs.nth(1).click(); await expect(tabs.nth(1)).toHaveClass(/is-on/); }
      await expect(tabs.nth(chosen)).toHaveClass(/is-on/);
      await page.waitForTimeout(300);
      const under = await footUnder(page, tabs.nth(chosen));
      expect(under.map((x) => x.dark), `tab ${chosen + 1} chosen: no dark pixel under it`).toEqual(under.map(() => 0));
      const other = await footUnder(page, tabs.nth(chosen ? 0 : 1));
      expect(other.some((x) => x.dark >= x.of * 0.9), `tab ${chosen ? 1 : 2}, not chosen: the rule under it (positive control)`).toBe(true);
    }
  });
}
