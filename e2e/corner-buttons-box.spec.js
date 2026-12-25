/**
 * THE CORNER'S ONE BUTTON, "Back to top" (components/nav/BackToTop.jsx, styles/cornerButtons.css; the owner, 2026-12-25).
 * One button stands at the bottom right of every page that has been scrolled, in the dossier too, and none points down. Where there
 * is a mouse it is unseen until the mouse comes near, then it fades in, and away again when the mouse leaves; reached by the
 * keyboard it shows; on a touch screen it stands as it is; on a phone it stands over the bottom bar, no seat of it. A press goes to the top.
 * RE-AIMED (2026-12-25): until that day two buttons stood here ("Scroll to top", "Scroll to bottom"), always seen, and neither was
 * drawn beside the dossier's bookmarks (NEXT STEPS 2, unit R7). The rule of nearness at its edges: tests/components/backToTop.test.jsx.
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

const up = (page) => page.getByRole('button', { name: 'Back to top' });
const seat = (page) => page.locator('.sf-back-to-top');
const opacity = (page) => seat(page).evaluate((el) => Number(getComputedStyle(el).opacity));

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
async function openPage(page, path) {
  await page.goto(path);
  await page.waitForFunction(() => {
    const main = document.querySelector('main#main-content');
    return !document.querySelector('[data-sf-route-loading]') && !!main && main.innerText.trim().length > 40 && document.documentElement.scrollHeight > window.innerHeight + 450;
  }, null, { timeout: 30_000 });
}
/** Scroll to `y` at once, and wait until the shell has answered it. */
async function scrollTo(page, y) {
  await expect.poll(() => page.evaluate((to) => {
    window.scrollTo({ top: to === 'end' ? document.documentElement.scrollHeight : to, behavior: 'instant' });
    window.dispatchEvent(new Event('scroll')); // a scroll to where the page already stands fires none
    return window.scrollY;
  }, y)).toBeGreaterThan(y === 0 ? -1 : 400);
}
const boxStands = (page) => page.evaluate(() => {
  const r = document.querySelector('aside.lk-dr');
  return !!document.querySelector('.lk-dr-frame--box') && !!r && getComputedStyle(r).display !== 'none';
});
/** No control of the page's corner points down, by name or by sign. */
const pointsDown = (page) => page.evaluate(() => [...document.querySelectorAll('button')]
  .filter((b) => /scroll to bottom|page down|back to bottom/i.test(b.getAttribute('aria-label') || '') || b.textContent.trim() === '↓')
  .map((b) => b.outerHTML.slice(0, 120)));

/** At a desk with a mouse: absent at the head, unseen once scrolled, seen as the mouse comes near, unseen as it goes. */
async function holdsAtTheDesk(page, y = 'end') {
  const vp = page.viewportSize();
  await page.mouse.move(vp.width / 2, 200);
  await scrollTo(page, 0);
  await expect(up(page), 'nothing to go back up to at the head').toHaveCount(0);
  await scrollTo(page, y);
  await expect(up(page)).toHaveCount(1);
  expect(await pointsDown(page)).toEqual([]);
  await expect.poll(() => opacity(page), 'unseen while the mouse is far').toBe(0);
  const box = await up(page).boundingBox();
  const footTop = await page.evaluate(() => document.querySelector('footer').getBoundingClientRect().top);
  expect(vp.width - (box.x + box.width), 'at the right').toBeLessThanOrEqual(40);
  expect(box.y, 'in the lower half').toBeGreaterThan(vp.height / 2);
  expect(box.y + box.height, 'above the ribbon\'s pinned row').toBeLessThanOrEqual(y === 'end' ? vp.height : footTop + 1);
  await page.mouse.move(box.x - 155, box.y + 20);
  await expect.poll(() => opacity(page), 'the mouse 155 px away').toBe(1);
  // a mouse sees the button itself there, not something that lies over it
  expect(await up(page).evaluate((b) => { const r = b.getBoundingClientRect(); return b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); }), 'nothing lies over it').toBe(true);
  await page.mouse.move(box.x - 165, box.y + 20);
  await expect.poll(() => opacity(page), 'the mouse 165 px away').toBe(0);
}
async function pressGoesUp(page) {
  await up(page).click();
  await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 10_000 }).toBe(0);
  await expect(seat(page), 'and the button is gone again').toHaveCount(0);
}

test.describe('THE CORNER HAS ONE BUTTON, "Back to top"', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the windows are set by the case itself');
    test.setTimeout(180_000);
  });

  for (const [what, reach] of [['a made draft', madeDraft], ['a saved settlement\'s page', savedPage]]) {
    test(`at 1,440, ${what}: it stands beside the bookmarks' box, seen when the mouse is near, and leads to the top`, async ({ page }) => {
      await reach(page, DESK);
      expect(await boxStands(page), 'the box stands as the rail').toBe(true);
      await holdsAtTheDesk(page, 900);
      await holdsAtTheDesk(page);
      await pressGoesUp(page);
    });

    // RE-AIMED (the owner's words of 2026-12-25: "the phone view gets the back to the top floating arrow in the bottom right"): it was the bar's last seat
    test(`at 390, ${what}: the one button floats at the bottom right over the bottom bar, which keeps its five seats, and leads to the top`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: PHONE, hasTouch: true, isMobile: true });
      const page = await context.newPage();
      await reach(page, PHONE);
      expect(await boxStands(page), 'at a phone the docked row, not the box').toBe(false);
      await scrollTo(page, 0);
      await expect(up(page), 'nothing to go back up to at the head').toHaveCount(0);
      await scrollTo(page, 'end');
      await expect(up(page)).toHaveCount(1);
      await expect(seat(page).locator('button'), 'the floating button is the one').toHaveCount(1);
      expect(await opacity(page), 'a finger has no nearness: it stands as it is').toBe(1);
      await expect(page.locator('nav[aria-label="Primary"] button')).toHaveText(['Forge', 'Library', 'Compendium', 'Gallery', 'About']);
      const at = await up(page).evaluate((b) => {
        const r = b.getBoundingClientRect();
        return { right: document.documentElement.clientWidth - r.right, over: document.querySelector('nav[aria-label="Primary"]').getBoundingClientRect().top - r.bottom,
          topmost: b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)) };
      });
      expect(at.right, 'at the right').toBeGreaterThanOrEqual(0);
      expect(at.right, 'at the right').toBeLessThanOrEqual(40);
      expect(at.over, 'over the bar').toBeGreaterThanOrEqual(0);
      expect(at.over, 'and close to it').toBeLessThanOrEqual(40);
      expect(at.topmost, 'nothing lies over it').toBe(true);
      expect(await pointsDown(page)).toEqual([]);
      await up(page).tap();
      await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 10_000 }).toBe(0);
      await context.close();
    });
  }

  for (const path of ['/home', '/compendium', '/pricing', '/about', '/about/guide', '/terms', '/forge']) {
    test(`at a desk, ${path}: the same one button`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 600 }); // a short window, so that every page is long enough to be scrolled
      await openPage(page, path);
      await holdsAtTheDesk(page);
      await pressGoesUp(page);
    });
  }

  test('it fades, is still where less motion is asked for, and shows when the keyboard reaches it', async ({ page }) => {
    await page.setViewportSize(DESK);
    await openPage(page, '/terms');
    await page.mouse.move(700, 200);
    await scrollTo(page, 1200);
    const fade = () => seat(page).evaluate((el) => { const s = getComputedStyle(el); return [s.transitionProperty, parseFloat(s.transitionDuration)]; });
    expect(await fade()).toEqual(['opacity', 0.2]);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect((await fade())[1]).toBeLessThanOrEqual(0.001);
    await expect.poll(() => opacity(page)).toBe(0);
    // reached by Tab, from the control before it in the page's order
    await page.evaluate(() => {
      const all = [...document.querySelectorAll('a[href], button')].filter((b) => b.getClientRects().length && !b.disabled && b.tabIndex >= 0);
      all[all.indexOf(document.querySelector('[aria-label="Back to top"]')) - 1].focus({ preventScroll: true });
    });
    await page.keyboard.press('Tab');
    await expect(up(page)).toBeFocused();
    await expect.poll(() => opacity(page), 'the keyboard on it, the mouse far').toBe(1);
    await page.keyboard.press('Enter');
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 10_000 }).toBe(0);
  });

  test('the mouse leaving the window past its edge hides it, and it begins hidden each time it is drawn', async ({ page }) => {
    await page.setViewportSize(DESK);
    await openPage(page, '/terms');
    await page.mouse.move(700, 200);
    await scrollTo(page, 1200);
    const box = await up(page).boundingBox();
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    for (const [edge, out] of [['right', [DESK.width + 40, y]], ['lower', [x, DESK.height + 40]]]) {
      await page.mouse.move(x, y);
      await expect.poll(() => opacity(page), 'the mouse on it').toBe(1);
      await page.mouse.move(out[0], out[1]);
      await expect.poll(() => opacity(page), `past the ${edge} edge`).toBe(0);
    }
    // pressed, the mouse taken away, and the reader turns down again: hidden, with no move of the mouse since
    await page.mouse.move(x, y);
    await up(page).click();
    await expect(seat(page)).toHaveCount(0, { timeout: 10_000 });
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await page.mouse.move(700, 200);
    await page.mouse.wheel(0, 900);
    await expect(seat(page)).toHaveCount(1);
    expect(await seat(page).getAttribute('data-near')).toBeNull();
    await expect.poll(() => opacity(page)).toBe(0);
  });

  for (const [what, viewport] of [['the corner\'s button at a desk', DESK], ['the corner\'s button on a phone', PHONE]]) {
    test(`${what}: a press moves the page smoothly, and at once where less motion is asked for`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await openPage(page, '/terms');
      for (const [reducedMotion, atOnce] of [['no-preference', false], ['reduce', true]]) {
        await page.emulateMedia({ reducedMotion });
        await scrollTo(page, 3000);
        await expect(up(page)).toHaveCount(1);
        // where the page stands two frames after the press: at its head already, or still on the way
        const y = await up(page).evaluate((b) => new Promise((done) => {
          b.click();
          requestAnimationFrame(() => requestAnimationFrame(() => done(window.scrollY)));
        }));
        if (atOnce) expect(y, reducedMotion).toBe(0); else expect(y, reducedMotion).toBeGreaterThan(0);
        await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 10_000 }).toBe(0);
      }
    });
  }

  test('on a touch screen (a tablet) it stands as it is, and a tap leads to the top', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    await openPage(page, '/terms');
    expect(await page.evaluate(() => matchMedia('(hover: hover) and (pointer: fine)').matches), 'control: no mouse here').toBe(false);
    await scrollTo(page, 1200);
    await expect(up(page)).toHaveCount(1);
    expect(await opacity(page)).toBe(1);
    expect(await pointsDown(page)).toEqual([]);
    await up(page).tap();
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 10_000 }).toBe(0);
    await context.close();
  });
});
