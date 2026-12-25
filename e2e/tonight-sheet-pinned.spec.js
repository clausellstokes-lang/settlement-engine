/**
 * e2e/tonight-sheet-pinned.spec.js: A LAYER THE DOSSIER OPENS OVER THE PAGE TAKES THE SCREEN AND STAYS
 * ON IT, IN BOTH WINDOWS, WHEREVER THE DOSSIER IS MOUNTED (the nineteenth chair's N-134 point 2 (b), the
 * first screens' reader's row 2).
 *
 * The sheet "Open Tonight" opens is a fixed layer (TableView.jsx: fixed, inset 0). A fixed layer is laid
 * against the window only while no ancestor of it is a frame (a transform, a will-change of transform, a
 * filter). The page that makes a settlement lays its dossier in THE ARRIVAL's wrapper (GenerateWizard.jsx,
 * organic.css `.oc-arrival`); that wrapper and the blocks it unfolds once kept a transform after the
 * arrival had played, so the sheet rode with the page: its foot off a desk's window, its body under a
 * phone's pinned bar, and a scroll carried it away.
 *
 * Each case forges a fresh town, lets the arrival play out, opens the sheet, and reads its panel's box:
 * inside the window when it opens, and still inside it after the page is scrolled. Desk 1440x900 and
 * phone 390x844, on the page that makes a settlement (a visitor with no account) and on a saved dossier's
 * page (the suite's own local session double, as flow-c seeds it; nothing hosted is called).
 *
 * jsdom cannot see this: it lays out no box. Chromium only: the cases set their own windows.
 */

import { test, expect } from '@playwright/test';
import { SESSION_VIEW_SHOWN } from '../src/config/sessionView.js';
import { standsOnCreate } from './support/savedOnCreate.js';

// RE-AIMED TO THE SWITCH (CURES AFTER 1, job (A); the owner's word of 2026-12-16 hides the session view behind
// src/config/sessionView.js): while the switch is off the Overview draws no "Open Tonight", and each case below proves that
// absence on the same page; turning the switch true runs the sheet's pinning proof exactly as it stood.

test.skip(({ browserName }) => browserName !== 'chromium', 'Chromium suite: it sets its own windows (the phone case is Chromium in a phone window)');

const DESK = { viewport: { width: 1440, height: 900 } };
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };

// A signed-in free tier through the local session double (flow-c's own seed): the save action is real.
const MOCK_FREE_AUTH = {
  user: { id: 'mock-free-e2e', email: 'wanderer@example.test', user_metadata: {} },
  session: { access_token: 'mock-token' },
  tier: 'free',
  role: 'user',
  displayName: 'Wanderer',
  isFounder: false,
  needsVerification: false,
  emailNotifications: true,
};
const SAVES_KEY = 'dnd_settlement_saves';

function hero(page) {
  return page.locator('section[aria-label="Forge a settlement"]').first();
}

async function forge(page) {
  await page.goto('/create');
  const h = hero(page);
  await expect(h).toBeVisible({ timeout: 15_000 });
  await h.getByRole('button', { name: /Generate a|Forge a|Begin a settlement/i }).first().click();
  await page.keyboard.press('Escape').catch(() => {});
}

/** THE ARRIVAL's own animations (lay-down and unfold) have played; a spinner elsewhere runs on. */
async function arrivalPlayed(page) {
  await page.waitForFunction(() => document.getAnimations()
    .filter((a) => /^oc-(laydown|unfold)$/.test(a.animationName || ''))
    .every((a) => a.playState === 'finished'), null, { timeout: 15_000 });
}

/** The sheet's panel box against the window, with the page's scroll. */
function readPanel(dialog) {
  return dialog.evaluate((el) => {
    const b = el.getBoundingClientRect();
    return { top: b.top, bottom: b.bottom, left: b.left, right: b.right, scrollY: window.scrollY, w: window.innerWidth, h: window.innerHeight };
  });
}

function expectInside(box, when) {
  const EPS = 1;
  expect(box.top, `${when}: the panel's top inside the window`).toBeGreaterThanOrEqual(-EPS);
  expect(box.bottom, `${when}: the panel's foot inside the window`).toBeLessThanOrEqual(box.h + EPS);
  expect(box.left, `${when}: the panel's left edge inside the window`).toBeGreaterThanOrEqual(-EPS);
  expect(box.right, `${when}: the panel's right edge inside the window`).toBeLessThanOrEqual(box.w + EPS);
}

async function openSheetAndProve(page) {
  if (!SESSION_VIEW_SHOWN) {
    // the page stands (its tabs drawn), and the hidden way in is not on it
    await expect(page.locator('[role="tabpanel"]').first()).toBeVisible({ timeout: 60_000 });
    await arrivalPlayed(page);
    await expect(page.getByRole('button', { name: 'Open Tonight' }), 'the session view is hidden: no press opens it').toHaveCount(0);
    await expect(page.getByRole('dialog', { name: /^Tonight: / })).toHaveCount(0);
    return;
  }
  const open = page.getByRole('button', { name: 'Open Tonight' }).first();
  await expect(open).toBeVisible({ timeout: 60_000 });
  await arrivalPlayed(page);
  await open.scrollIntoViewIfNeeded();
  await open.click();
  const dialog = page.getByRole('dialog', { name: /^Tonight: / });
  await expect(dialog).toBeVisible();
  await arrivalPlayed(page);
  const atOpen = await readPanel(dialog);
  expectInside(atOpen, 'at open');
  await page.evaluate(() => window.scrollBy(0, 600));
  await page.waitForTimeout(200);
  const afterScroll = await readPanel(dialog);
  // The page did scroll, so the second reading is not a reading of the same frame.
  expect(afterScroll.scrollY, 'the page scrolled under the open sheet').not.toBe(atOpen.scrollY);
  expectInside(afterScroll, 'after a scroll');
}

for (const [name, win] of [['desk 1440x900', DESK], ['phone 390x844', PHONE]]) {
  test.describe(`the sheet is pinned to the screen, ${name}`, () => {
    test.use(win);

    test('on the page that makes a settlement (no account)', async ({ page }) => {
      test.setTimeout(90_000);
      await page.addInitScript(() => {
        try { localStorage.clear(); sessionStorage.clear(); } catch { /* sandboxed storage */ }
      });
      await forge(page);
      await openSheetAndProve(page);
    });

    test('on a saved dossier\'s page (the local session double)', async ({ page }) => {
      test.setTimeout(120_000);
      await page.addInitScript((auth) => {
        try { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch { /* private mode */ }
      }, MOCK_FREE_AUTH);
      await forge(page);
      // THE SAVE STANDS AMONG THE BOOKMARKS' ACTIONS (DRAFT ACTIONS 1, T-35 point 2 (c)): in the box, or under the docked row's
      // "Actions" where the box does not stand.
      await expect(page.locator('.lk-dr__verbs--draft')).toHaveCount(1, { timeout: 60_000 });
      if (await page.locator('.lk-dr-row__more[data-part="actions"]').isVisible()) await page.locator('.lk-dr-row__more[data-part="actions"] > summary').click();
      const save = page.locator('.lk-dr__verbs--draft').getByRole('button', { name: /^Save to Library$/ });
      await expect(save).toBeVisible({ timeout: 60_000 });
      await save.click();
      await expect(standsOnCreate(page), 'saved: its own page stands on Create').toBeVisible({ timeout: 15_000 });
      const id = await page.evaluate((key) => {
        const arr = JSON.parse(localStorage.getItem(key) || '[]');
        return arr[0] ? String(arr[0].id) : null;
      }, SAVES_KEY);
      expect(id, 'the save landed').not.toBeNull();
      await page.goto(`/settlements/${encodeURIComponent(id)}`);
      await openSheetAndProve(page);
    });
  });
}
