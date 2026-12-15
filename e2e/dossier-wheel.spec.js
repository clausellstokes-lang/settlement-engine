/**
 * e2e/dossier-wheel.spec.js: A READER CAN WHEEL DOWN A SETTLEMENT'S PAGE (LOOK CHROME 2, the twentieth chair, T-34 point
 * 3, 2026-12-15). Found on the chair's joined preview: at a desk of 1440 by 900 a wheel of fourteen steps of 100 left the
 * window at 100 200 300 400 163 263 363 163 ...: the index of tabs (the kit's `IndexTabs`, mounted live by
 * `dossier/DossierTabStrip.jsx`) brought its selected tab into view by the platform's own call at every re-render of the
 * container, and that call moved the WINDOW. Ruled: the device never moves the window nor any scroller but its own row,
 * and only when the selection changes (and once at mount).
 *
 * (ii) At 1440 by 900, on the maker's own saved page, on the Overview, Services and Institutions: the wheel in fourteen
 *      steps of 100 from the top; at each step the window stands where the wheel put it (or at the page's end).
 * (iii) At a phone's width, a tab out of view in its row, chosen by the keyboard (End), stands in view in its row after,
 *      and the window does not move for it.
 * A village made through the wizard and saved to the Library as a signed-in free account (the local-data seam of
 * flow-c-save-journey.spec.js and frame-ribbon-shut.spec.js).
 */
import { test, expect } from '@playwright/test';

const MOCK_FREE_AUTH = {
  user: { id: 'mock-free-e2e', email: 'wanderer@example.test', user_metadata: {} },
  session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true,
};
const SAVES_KEY = 'dnd_settlement_saves';
const STEPS = 14;
const STEP = 100;

/** Make one village through the wizard, save it, and return its saved id. */
async function makeSavedVillage(page) {
  await page.goto('/create');
  const hero = page.locator('section[aria-label="Make a settlement"]').first(); // HomeHero.jsx, as flow-c-save-journey.spec.js reads it
  await expect(hero).toBeVisible({ timeout: 10_000 });
  await hero.locator('button[data-settlement-size="village"]').click();
  await hero.getByRole('button', { name: /Generate a|Forge a|Begin a settlement/i }).first().click();
  const save = page.getByRole('button', { name: /^Save to Library$/ });
  await expect(save).toBeVisible({ timeout: 30_000 });
  await save.click();
  await expect(page.getByRole('button', { name: /Saved to Library/ })).toBeVisible({ timeout: 10_000 });
  const id = await page.evaluate((key) => String(JSON.parse(localStorage.getItem(key) || '[]')[0]?.id ?? ''), SAVES_KEY);
  expect(id).toBeTruthy();
  return id;
}

/** Wait until the window's scroll has held still for eight frames (and at least 250 ms have passed). */
async function still(page) {
  await page.waitForTimeout(250);
  await page.evaluate(async () => {
    const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
    let last = -1; let held = 0;
    for (let i = 0; i < 240 && held < 8; i += 1) {
      await frame();
      const y = window.scrollY;
      held = y === last ? held + 1 : 0; last = y;
    }
  });
}

/** Open a tab by the index's own ids: its group first, then the tab. */
async function openTab(page, group, tab) {
  await page.locator(`#sf-group-${group}`).click();
  await page.locator(`#sf-tab-${tab}`).click();
  await expect(page.locator(`#sf-tab-${tab}`)).toHaveAttribute('aria-selected', 'true');
}

test.describe('A READER CAN WHEEL DOWN A SETTLEMENT\'S PAGE', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the widths are set by the case itself');
    test.setTimeout(150_000);
    await page.addInitScript((auth) => {
      try { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch { /* private mode */ }
    }, MOCK_FREE_AUTH);
  });

  test('(ii) at 1440 by 900, the wheel in fourteen steps of 100: the window stands where the wheel put it', async ({ page }) => {
    const id = await makeSavedVillage(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/settlements/${encodeURIComponent(id)}`);
    await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
    const faults = [];
    for (const [group, tab] of [['summary', 'overview'], ['systems', 'services'], ['systems', 'institutions']]) {
      await openTab(page, group, tab);
      await page.evaluate(() => window.scrollTo(0, 0));
      await still(page);
      await page.mouse.move(720, 450);
      const stood = [];
      const wanted = [];
      for (let k = 1; k <= STEPS; k += 1) {
        const before = await page.evaluate(() => window.scrollY);
        await page.mouse.wheel(0, STEP);
        await still(page);
        const end = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
        stood.push(await page.evaluate(() => Math.round(window.scrollY)));
        wanted.push(Math.round(Math.min(before + STEP, end)));
      }
      if (stood.join(' ') !== wanted.join(' ')) faults.push(`${tab}: stood ${stood.join(' ')}; the wheel put it at ${wanted.join(' ')}`);
    }
    expect(faults).toEqual([]);
  });

  test('(iii) at a phone\'s width, a tab out of view chosen by the keyboard stands in view in its row', async ({ page }) => {
    const id = await makeSavedVillage(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/settlements/${encodeURIComponent(id)}`);
    await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
    await openTab(page, 'systems', 'institutions');
    const row = page.locator('[role="tablist"][aria-label="Dossier tabs"]');
    const last = row.locator('[role="tab"]').last();
    const lastId = await last.getAttribute('id');
    const inRow = (tabId) => page.evaluate((tid) => {
      const r = document.querySelector('[role="tablist"][aria-label="Dossier tabs"]').getBoundingClientRect();
      const t = document.getElementById(tid).getBoundingClientRect();
      return t.left >= r.left - 1 && t.right <= r.right + 1;
    }, tabId);
    expect(await inRow(lastId), 'the last tab starts out of view in its row').toBe(false);
    await page.locator('#sf-tab-institutions').focus();
    await still(page);
    const before = await page.evaluate(() => window.scrollY);
    await page.keyboard.press('End');
    await expect(last).toHaveAttribute('aria-selected', 'true');
    await still(page);
    expect(await inRow(lastId), 'the tab chosen by the keyboard stands in view in its row').toBe(true);
    expect(await page.evaluate(() => window.scrollY), 'the window does not move for it').toBe(before);
  });
});
