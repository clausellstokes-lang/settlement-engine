/**
 * NOTHING INSIDE THE BOOKMARK DRAWS AN INK BLOT (FIXES 4, unit (BK3); the owner's word of about 18:02 UTC on 2026-12-19, "no bookmark
 * ink blots at all", and the twenty-third chair's order of that hour). Inside the bookmark (its desk box `aside.lk-dr` and its phone
 * row `.lk-dr-frame .lk-sl-jump`) no element draws an ink blot: not at rest, not as the current section, not under the pointer (each
 * section link, "Pages" and each action pointed at in turn), at 1440 and on a phone; on a made draft, a saved page and its Sharing
 * page; and the current section link is in the names' ink, bold, as merge 20 draws it (FIXES 6, (BK4), the twenty-fourth chair's ruling
 * of 00:48 UTC on 2026-12-20; it drew no visible mark under (BK3)), with no blot. A press
 * outside the bookmark keeps its blot under the pointer (a sub tab not chosen turns black, as before).
 * An ink blot here: a layer before or after an element, masked by an outline and painted in a colour (the papers of the box and of
 * the phone's row are the bookmark's own grounds, not presses, and are not read).
 * RE-AIMED (2026-12-24, by the owner's "The problem with action is that it creates a box"): what the phone's "Actions" unfolds stands
 * under the row in the page's flow, a part of the bookmark of its own, and brings no paper: it is read with its lines.
 * The real app through the repository's own browser seam (a free maker by `settlement_mock_auth`), as e2e/bookmarks-one-spot.spec.js
 * reaches a draft and a saved page; the Sharing page by its own address (`?share=open`).
 */
import { test, expect } from '@playwright/test';

const BLACK = 'rgb(27, 20, 8)';
const MOCK_FREE_AUTH = {
  user: { id: 'mock-free-e2e', email: 'wanderer@example.test', user_metadata: {} },
  session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true,
};
const ROOTS = 'aside.lk-dr, .lk-dr-frame .lk-sl-jump, .lk-dr-frame .lk-dr-row__menu';
const PRESSES = 'a[href], button, summary, [role="tab"], [role="button"]';

/** Every ink blot drawn inside the bookmark, by its element's words. */
const blots = (page) => page.evaluate(({ roots }) => {
  const found = [];
  for (const root of document.querySelectorAll(roots)) {
    for (const el of [...(root.matches('.lk-dr-row__menu') ? [root] : []), ...root.querySelectorAll('*')]) {
      for (const at of ['::before', '::after']) {
        const s = getComputedStyle(el, at);
        if (s.content === 'none' || s.content === 'normal') continue;
        const masked = (s.maskImage || s.webkitMaskImage || 'none') !== 'none';
        const painted = !(s.backgroundColor === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(s.backgroundColor)) || s.backgroundImage !== 'none';
        if (masked && painted) found.push(`${(el.textContent || '').trim().slice(0, 24)} ${at}`);
      }
    }
  }
  return found;
}, { roots: ROOTS });

/** At rest, then each visible press inside the bookmark under the pointer in turn: no blot anywhere inside it. */
async function noBlotInside(page, where) {
  await page.mouse.move(2, 2);
  await page.waitForTimeout(400);
  expect(await page.locator(`:is(${ROOTS}) a[aria-current]`).count(), `${where}: positive control: a current section link`).toBeGreaterThan(0);
  expect(await blots(page), `${where}: at rest`).toEqual([]);
  // RE-AIMED BY FIXES 6, (BK4) (the twenty-fourth chair's ruling of 00:48 UTC on 2026-12-20): the current section link is in the names'
  // ink, bold, as merge 20 draws it, and draws no blot (the blots are read above and under the pointer below); another link is not bold
  const look = await page.evaluate((roots) => {
    const list = document.querySelector(`:is(${roots}) .lk-sl-list`);
    const ink = getComputedStyle(list).getPropertyValue('--_ink').trim();
    const probe = document.createElement('span'); probe.style.color = ink; list.appendChild(probe);
    const names = getComputedStyle(probe).color; probe.remove();
    const of = (a) => { const s = getComputedStyle(a); return { weight: s.fontWeight, color: s.color }; };
    return { names, current: of(list.querySelector('a[aria-current]')), other: of(list.querySelector('li:not(.lk-sl-list__top) a:not([aria-current])')) };
  }, ROOTS);
  expect(look.current, `${where}: the current section link in the names' ink, bold`).toEqual({ weight: '700', color: look.names });
  expect(look.other.weight, `${where}: another section link is not bold (positive control)`).not.toBe('700');
  const presses = page.locator(`:is(${ROOTS}) :is(${PRESSES})`).filter({ visible: true });
  const n = await presses.count();
  expect(n, `${where}: positive control: presses in the bookmark`).toBeGreaterThan(2);
  for (let i = 0; i < n; i++) {
    const press = presses.nth(i);
    const words = ((await press.textContent()) || '').trim().slice(0, 24);
    await press.hover();
    await page.waitForTimeout(300); // past the ink's fade
    expect(await press.evaluate((el) => el.matches(':hover')), `${where}: "${words}" under the pointer`).toBe(true);
    expect(await blots(page), `${where}: the pointer on "${words}"`).toEqual([]);
  }
  await page.mouse.move(2, 2);
}

async function madeDraft(page) {
  await page.addInitScript((auth) => {
    try { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch { /* private mode */ }
  }, MOCK_FREE_AUTH);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('.lk-dr__verbs--draft').first()).toBeAttached({ timeout: 40_000 });
  // and the bookmark's own mark of where one stands, as the saved page below is awaited
  if ((page.viewportSize()?.width ?? 0) >= 1280) await expect(page.locator('aside.lk-dr a[aria-current]')).toHaveCount(1, { timeout: 30_000 });
  await page.waitForTimeout(800);
}

test.describe('nothing inside the bookmark draws an ink blot', () => {
  test.beforeEach(({ page: _page }, testInfo) => { test.skip(testInfo.project.name === 'mobile-safari', 'the window is set by the case itself'); });

  test('at 1440: a made draft, its saved page and the Sharing page', async ({ page }) => {
    test.setTimeout(150_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await madeDraft(page);
    await noBlotInside(page, 'the draft');
    await page.locator('aside.lk-dr .lk-dr__verbs--draft .lk-act__press', { hasText: /^Save to Library$/ }).click();
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]').length), { timeout: 10_000 }).toBe(1);
    const id = await page.evaluate(() => String(JSON.parse(localStorage.getItem('dnd_settlement_saves'))[0].id));
    await page.goto(`/settlements/${encodeURIComponent(id)}`);
    await expect(page.locator('aside.lk-dr a[aria-current]')).toHaveCount(1, { timeout: 30_000 });
    await page.waitForTimeout(800);
    await noBlotInside(page, 'the saved page');
    await page.goto(`/settlements/${encodeURIComponent(id)}?share=open`);
    await expect(page.locator('[data-sharing-form]')).toBeVisible({ timeout: 30_000 });
    await page.waitForTimeout(800);
    await noBlotInside(page, 'the Sharing page');
  });

  test('on a phone: a made draft, its actions open, then its "Jump to"', async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 390, height: 844 });
    await madeDraft(page);
    await page.locator('.lk-dr-row__more[data-part="actions"] > summary').click();
    await page.waitForTimeout(400);
    await expect(page.locator('.lk-dr-row__menu[aria-label="Actions"] .lk-act__press').first(), 'positive control: the menu\'s actions shown').toBeVisible();
    expect(await blots(page), 'the phone: at rest').toEqual([]);
    expect(await page.locator('.lk-dr-frame .lk-dr-row__menu[aria-label="Actions"]').evaluate((el) => { const s = getComputedStyle(el); return [s.position, s.backgroundColor, s.backgroundImage, s.boxShadow]; }),
      'its lines stand on the page\'s own paper').toEqual(['static', 'rgba(0, 0, 0, 0)', 'none', 'none']);
    const presses = page.locator('.lk-dr-frame :is(.lk-sl-jump, .lk-dr-row__menu)').locator(PRESSES).filter({ visible: true });
    const n = await presses.count();
    // RE-AIMED (32eb9749fc: a new settlement's Actions on a phone offer no Share, as the saved page): was "more than 2" with "Share" among
    // them; the row's presses are "Jump to", "Actions" and the one line it unfolds, each read below
    expect(await presses.evaluateAll((els) => els.map((el) => (el.textContent || '').trim())), 'positive control: the presses in the phone row').toEqual(['Jump to', 'Actions', 'Save to Library']);
    for (let i = 0; i < n; i++) {
      const press = presses.nth(i);
      const words = ((await press.textContent()) || '').trim().slice(0, 24);
      await press.hover();
      await page.waitForTimeout(300);
      expect(await blots(page), `the phone: the pointer on "${words}"`).toEqual([]);
    }
    // "Jump to" in its place (the owner's words of 2026-12-25): its section links, the current one among them, draw no blot either
    await page.locator('.lk-dr-row__more[data-part="sections"] > summary').click();
    const links = page.locator('.lk-dr-row__menu[aria-label="Jump to"] .lk-dr-row__list a');
    await expect(links.first(), 'positive control: the list shown').toHaveText('Pages');
    await expect(links.and(page.locator('[aria-current="location"]')), 'positive control: a current section link').toHaveCount(1);
    for (const link of await links.all()) {
      await link.hover();
      await page.waitForTimeout(300);
      expect(await blots(page), `the phone: the pointer on "${await link.textContent()}"`).toEqual([]);
    }
  });

  test('a press outside the bookmark keeps its blot under the pointer', async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await madeDraft(page);
    const tab = page.locator('.lk-tabs__sub:not(.is-on)').filter({ visible: true }).first();
    await tab.hover();
    await page.waitForTimeout(400);
    // read until the ink has come: its fade outlasts a fixed wait on a machine under load
    await expect.poll(() => tab.evaluate((el) => getComputedStyle(el, '::before').backgroundColor), 'a sub tab not chosen turns black').toBe(BLACK);
  });
});
