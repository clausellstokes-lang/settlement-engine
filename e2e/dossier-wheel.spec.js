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
 * THE WALK (T-34 point 3 (c)): (ii) made to walk EVERY tab the made page shows, found by the index's own tablists and
 *      never by a typed list: each tab's page wheeled in steps of 300 from its top to its end, the window never thrown
 *      back and never carried sideways, on the maker's page and on the maker's player view (the dossier as
 *      `PublicDossierView` mounts it with `shareDm` false, the one mount that sets `playerView`: the gallery's page of the
 *      town on the configured build, its backend answered by `support/pageProof.js :: stubGalleryBackend`). A tab that
 *      reddens it and is not the index's doing stands in KNOWN below with its one sentence of why, never skipped in silence.
 *      THE HEADS' COLUMN (T-36 point 7 (d)): for each tab, its section heads, those that carry an address, and whether the
 *      frame's list stands, reported as the run's annotations; a tab of four heads or more with no list is a find, named
 *      in the annotations and not failed (the tab is its own lane's).
 * A village made through the wizard and saved to the Library as a signed-in free account (the local-data seam of
 * flow-c-save-journey.spec.js and frame-ribbon-shut.spec.js).
 */
import { test, expect } from '@playwright/test';
import { makeSettlement, stubGalleryBackend } from './support/pageProof.js';
import { standsOnCreate } from './support/savedOnCreate.js';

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
  const hero = page.locator('section[aria-label="Forge a settlement"]').first(); // HomeHero.jsx, as flow-c-save-journey.spec.js reads it
  await expect(hero).toBeVisible({ timeout: 10_000 });
  await hero.locator('button[data-settlement-size="village"]').click();
  await hero.getByRole('button', { name: /Generate a|Forge a|Begin a settlement/i }).first().click();
  const save = page.getByRole('button', { name: /^Save to Library$/ });
  await expect(save).toBeVisible({ timeout: 30_000 });
  await save.click();
  await expect(standsOnCreate(page), 'saved: its own page stands on Create').toBeVisible({ timeout: 10_000 });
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
    const row = page.locator('[role="tablist"][aria-label="Dossier pages"]');
    const last = row.locator('[role="tab"]').last();
    const lastId = await last.getAttribute('id');
    const inRow = (tabId) => page.evaluate((tid) => {
      const r = document.querySelector('[role="tablist"][aria-label="Dossier pages"]').getBoundingClientRect();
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

/** Tabs that redden the walk and are not the index's doing: `face/tab` -> one sentence of why (none at this writing). */
const KNOWN = {};
const WALK_STEP = 300;

/** Walk every tab the index shows: each group's tablist, then each tab's page wheeled from its top to its end. */
async function walkEveryTab(page, face) {
  const groupIds = await page.locator('[role="tablist"][aria-label="Dossier sections"] [role="tab"]').evaluateAll((els) => els.map((e) => e.id));
  expect(groupIds.length, 'the index shows its groups').toBeGreaterThan(0);
  const rows = [];
  const walked = [];
  const column = [];
  const finds = [];
  for (const gid of groupIds) {
    await page.locator(`#${gid}`).click();
    const tabIds = await page.locator('[role="tablist"][aria-label="Dossier pages"] [role="tab"]').evaluateAll((els) => els.map((e) => e.id));
    for (const tid of tabIds) {
      await page.locator(`#${tid}`).click();
      await expect(page.locator(`#${tid}`)).toHaveAttribute('aria-selected', 'true');
      await page.evaluate(() => window.scrollTo(0, 0));
      await still(page);
      // THE HEADS' COLUMN (T-36 point 7 (d)): the tab's section heads, those that carry an address, and whether the
      // frame's list stands; a tab of four heads or more with no list is a find (the frame's rule R9).
      const heads = await page.evaluate(() => {
        const panel = document.querySelector('[role="tabpanel"]');
        const hs = panel ? Array.from(panel.querySelectorAll('.lk-sechead__text')) : [];
        const list = Array.from(document.querySelectorAll('.lk-sl-list, .lk-sl-jump')).some((e) => e.getClientRects().length > 0);
        return { heads: hs.length, addressed: hs.filter((h) => h.id).length, list };
      });
      column.push(`${tid}: ${heads.heads} heads, ${heads.addressed} with an address, ${heads.list ? 'a list' : 'no list'}`);
      if (heads.heads >= 4 && !heads.list) finds.push(`${face}/${tid}: ${heads.heads} heads and no list`);
      await page.mouse.move(720, 450);
      const faults = [];
      for (let k = 0; k < 200; k += 1) {
        const before = await page.evaluate(() => window.scrollY);
        const endBefore = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
        if (before >= endBefore - 1) break;
        await page.mouse.wheel(0, WALK_STEP);
        await still(page);
        const [y, x] = await page.evaluate(() => [window.scrollY, window.scrollX]);
        // The wheel goes no further than the end it meets: a page that grows after the step (a card drawn late) is no throw.
        const wanted = Math.min(before + WALK_STEP, endBefore);
        if (Math.round(y) < Math.round(wanted) - 1) faults.push(`thrown back to ${Math.round(y)} (the wheel put it at ${Math.round(wanted)})`);
        if (x !== 0) faults.push(`carried sideways to ${x}`);
        if (Math.round(y) <= Math.round(before)) break;
      }
      const [atY, atEnd] = await page.evaluate(() => [window.scrollY, document.documentElement.scrollHeight - window.innerHeight]);
      if (Math.round(atY) < Math.round(atEnd) - 1) faults.push(`stood at ${Math.round(atY)}, short of its end ${Math.round(atEnd)}`);
      walked.push(`${tid} to ${Math.round(atY)}`);
      const key = `${face}/${tid}`;
      if (faults.length && !KNOWN[key]) rows.push(`${key}: ${faults.slice(0, 3).join('; ')}`);
    }
  }
  test.info().annotations.push({ type: `walked (${face})`, description: walked.join(', ') });
  test.info().annotations.push({ type: `the heads' column (${face})`, description: column.join('; ') });
  // A find of the heads' column is named, not failed: the tab is its own lane's (T-36 point 7 (d)).
  test.info().annotations.push({ type: `finds of the heads' column (${face})`, description: finds.length ? finds.join('; ') : 'none' });
  expect(walked.length, 'more than one group of tabs walked').toBeGreaterThan(groupIds.length);
  return rows;
}

test.describe('THE WALK: every tab the made page shows, wheeled from its top to its end', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the widths are set by the case itself');
    test.setTimeout(900_000);
  });

  test('the maker\'s page at 1440 by 900', async ({ page }) => {
    await page.addInitScript((auth) => {
      try { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch { /* private mode */ }
    }, MOCK_FREE_AUTH);
    const id = await makeSavedVillage(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/settlements/${encodeURIComponent(id)}`);
    await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
    expect(await walkEveryTab(page, 'maker')).toEqual([]);
  });

  test.describe('the maker\'s player view', () => {
    test.use({ baseURL: 'http://localhost:5174' });
    test('the player view at 1440 by 900', async ({ page }) => {
      await stubGalleryBackend(page, await makeSettlement(process.cwd()));
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto('/gallery/dunham');
      await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
      expect(await walkEveryTab(page, 'player')).toEqual([]);
    });
  });
});
