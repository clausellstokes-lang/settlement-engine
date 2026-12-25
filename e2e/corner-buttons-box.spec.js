/**
 * THE PAGE'S CORNER BUTTONS WHERE THE BOOKMARKS' BOX STANDS (NEXT STEPS 2, unit R7; the twenty-first chair's ruling of 2026-12-15).
 * The shell's two floating buttons ("Scroll to top", "Scroll to bottom"; src/App.jsx) are NOT DRAWN while the dossier's bookmarks
 * stand as the box (the rail) on a settlement's page: at 1,440 on a made draft and on a saved settlement's page, at the page's
 * head (where the shell asks for "Scroll to bottom") and at its end (where it asks for "Scroll to top"), neither is drawn (hidden,
 * not merely covered). EVERYWHERE ELSE THEY STAND AS TODAY: at 390 on the same pages the box is not the rail and "Scroll to top"
 * stands at the end (a phone draws no "Scroll to bottom"); at 1,440 on a page with no box both stand where the shell asks for
 * them. The page with no box is the landing (/home): the Compendium at 1,440 is too short for the shell to ask for either.
 *
 * The real app through the repository's own browser seam: the e2e dev server's local data, a signed-in free account by the mock
 * key for the saved page (as e2e/dossier-bookmarks.spec.js reaches it).
 */
import { test, expect } from '@playwright/test';
import { standsOnCreate } from './support/savedOnCreate.js';

const FREE = {
  user: { id: 'mock-corner-buttons', email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Maker', isFounder: false, needsVerification: false, emailNotifications: true,
};
const SAVES_KEY = 'dnd_settlement_saves';
const DESK = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };

const up = (page) => page.getByRole('button', { name: 'Scroll to top' });
const down = (page) => page.getByRole('button', { name: 'Scroll to bottom' });

async function madeDraft(page, viewport) {
  await page.setViewportSize(viewport);
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, FREE);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
  await expect(page.locator('.lk-dr__verbs--draft')).toHaveCount(1, { timeout: 40_000 });
}
async function savedPage(page, viewport) {
  await madeDraft(page, DESK);
  const save = page.locator('.lk-dr__verbs--draft').getByRole('button', { name: /^Save to Library$/ });
  await expect(save).toBeVisible({ timeout: 40_000 });
  await save.click();
  await expect(standsOnCreate(page), 'saved: its own page stands on Create').toBeVisible({ timeout: 10_000 });
  const id = await page.evaluate((key) => String(JSON.parse(localStorage.getItem(key) || '[]')[0]?.id ?? ''), SAVES_KEY);
  expect(id).toBeTruthy();
  await page.setViewportSize(viewport);
  await page.goto(`/settlements/${encodeURIComponent(id)}`);
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
}
/** Scroll to `at` (the head, the middle or the end), and answer what the shell's own conditions ask for there (src/App.jsx). */
async function scrollAndAsk(page, at) {
  await page.evaluate((w) => {
    const h = document.documentElement.scrollHeight;
    window.scrollTo(0, w === 'head' ? 0 : w === 'end' ? h : Math.round(h / 2 - window.innerHeight / 2));
    window.dispatchEvent(new Event('scroll')); // a scroll to where the page already stands fires none
  }, at);
  await page.waitForTimeout(500);
  return page.evaluate(() => {
    const y = window.scrollY; const h = document.documentElement.scrollHeight;
    return { top: y > 400, bottom: window.innerHeight + y < h - 400 };
  });
}
const boxStands = (page) => page.evaluate(() => {
  const r = document.querySelector('aside.lk-dr');
  return !!document.querySelector('.lk-dr-frame--box') && !!r && getComputedStyle(r).display !== 'none';
});

test.describe('THE CORNER BUTTONS GIVE WAY TO THE BOOKMARKS\' BOX', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the windows are set by the case itself');
    test.setTimeout(180_000);
  });

  for (const [what, reach] of [['a made draft', madeDraft], ['a saved settlement\'s page', savedPage]]) {
    test(`at 1,440, ${what}: the box stands, and neither button is drawn`, async ({ page }) => {
      await reach(page, DESK);
      expect(await boxStands(page), 'the box stands as the rail').toBe(true);
      // ANCHORED: at the head the shell asks for "Scroll to bottom", at the end for "Scroll to top", so their absence is the
      // rule's and not the scroll's
      expect((await scrollAndAsk(page, 'head')).bottom).toBe(true);
      await expect(down(page)).toBeHidden();
      await expect(up(page)).toBeHidden();
      expect((await scrollAndAsk(page, 'end')).top).toBe(true);
      await expect(up(page)).toBeHidden();
      await expect(down(page)).toBeHidden();
    });

    test(`at 390, ${what}: the box is not the rail, and "Scroll to top" stands as today`, async ({ page }) => {
      await reach(page, PHONE);
      expect(await boxStands(page), 'at a phone the docked row, not the box').toBe(false);
      expect((await scrollAndAsk(page, 'end')).top).toBe(true);
      await expect(up(page)).toBeVisible();
      await expect(down(page)).toHaveCount(0); // a phone draws no "Scroll to bottom" (the owner, 2026-11-01)
    });
  }

  test('at 1,440 on a page with no box (the landing): both stand as today', async ({ page }) => {
    await page.setViewportSize(DESK);
    await page.goto('/home');
    await expect(page.locator('main')).toBeVisible({ timeout: 30_000 });
    await page.waitForTimeout(1500);
    expect(await boxStands(page)).toBe(false);
    expect(await scrollAndAsk(page, 'middle')).toEqual({ top: true, bottom: true });
    await expect(up(page)).toBeVisible();
    await expect(down(page)).toBeVisible();
  });
});
