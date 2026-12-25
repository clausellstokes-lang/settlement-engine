/**
 * e2e/blot-grey.spec.js: THE GREY BLOT (BLOT 1; the owner's words of 2026-12-18: "Black means chosen but let's add grey. The
 * point of grey is that black will now also highlight buttons that the mouse pointer is over to also signify that it can be
 * clicked. In such cases, grey is what happens to anything that already is chosen"; the twenty-third chair's six points).
 *
 * The pointer is moved by the test, at 1,440, on a made draft's row of sub tabs (a set of choices, `data-blot-set`, its chosen
 * tab the black blot) and on the size gauge of Create's first screen (the same, drawn by the shared Button's family):
 *   (1) at rest the chosen one is black and no other choice carries a patch;
 *   (2) the pointer on another choice: that one wears the black blot, its words in the paper's colour, its box unmoved, and
 *       the chosen one turns grey;
 *   (3) the pointer on the chosen one: it stays black, nothing grey; the pointer off the set: black again, no patch elsewhere;
 *   (4) a coloured blot under the pointer keeps its colour (G6: it deepens a step, never black or grey);
 *   (5) where nothing can hover (a touch device) nothing changes under a moved pointer;
 *   (6) the painted top bar takes none of it;
 *   (7) the ink's fade is the site's ink time, beside the wave's own settling, and neither where less motion is asked.
 */
import { test, expect } from '@playwright/test';

const BLACK = 'rgb(27, 20, 8)';
const GREY = 'rgb(112, 106, 92)';
const PAPER = 'rgb(251, 245, 230)';
const FREE = {
  user: { id: 'mock-blot-grey', email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Maker', isFounder: false, needsVerification: false, emailNotifications: true,
};

/** The patch under an element: its ::before's ground, or null where it draws none. */
const patch = (loc) => loc.evaluate((el) => {
  const b = getComputedStyle(el, '::before');
  return b.content === 'none' || b.content === 'normal' ? null : b.backgroundColor;
});
const clear = (c) => c === null || c === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(c);
const settle = (page) => page.waitForTimeout(400); // past the 180 ms fade

/** Create's first screen signed in (a visitor sees one size alone: no set). */
async function signedIn(page) {
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, FREE);
  await page.goto('/create');
}

async function madeDraft(page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await signedIn(page);
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('.lk-dr__verbs--draft')).toHaveCount(1, { timeout: 40_000 });
  const row = page.locator('.lk-tabs__subs[data-blot-set]').first();
  await expect(row).toBeVisible({ timeout: 20_000 });
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.lk-tabs__sub.is-on'), '::before').content !== 'none', null, { timeout: 20_000 });
  await page.evaluate(() => document.fonts.ready);
  await page.mouse.move(1, 1);
  await page.waitForTimeout(1000); // the page's own late sheets and the row's scroll marks settle
  return row;
}

test.describe('the grey blot', () => {
  test.beforeEach(({ page: _page }, testInfo) => { test.skip(testInfo.project.name === 'mobile-safari', 'a pointer that hovers, at 1,440'); });

  test('a row of sub tabs: black under the pointer, the chosen one grey, black again when the pointer leaves', async ({ page }) => {
    test.setTimeout(120_000);
    const row = await madeDraft(page);
    const chosen = row.locator('.lk-tabs__sub.is-on');
    const other = row.locator('.lk-tabs__sub:not(.is-on):not(.is-launch)').first();
    // (1) at rest
    expect(await patch(chosen)).toBe(BLACK);
    expect(clear(await patch(other)), 'no patch on a choice at rest').toBe(true);
    // the press's place within its row, to the px (the page may scroll a hair to bring it under the pointer)
    const place = () => other.evaluate((el) => { const a = el.getBoundingClientRect(); const b = el.parentElement.getBoundingClientRect();
      return [a.left - b.left, a.top - b.top, a.width, a.height].map((v) => Math.round(v * 100) / 100); });
    const rest = await place();
    // (2) the pointer on another choice
    await other.hover();
    await settle(page);
    expect(await patch(other)).toBe(BLACK);
    expect(await other.evaluate((el) => getComputedStyle(el).color)).toBe(PAPER);
    expect(await patch(chosen)).toBe(GREY);
    expect(await place(), 'the press does not move under the pointer').toEqual(rest);
    // (3) the pointer on the chosen one, then off the set
    await chosen.hover();
    await settle(page);
    expect(await patch(chosen)).toBe(BLACK);
    expect(clear(await patch(other))).toBe(true);
    await page.mouse.move(1, 1);
    await settle(page);
    expect(await patch(chosen)).toBe(BLACK);
    expect(clear(await patch(other))).toBe(true);
    expect(await place()).toEqual(rest);
  });

  test('the size gauge: an unchosen station black, the chosen one grey; a coloured blot keeps its colour', async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await signedIn(page);
    const set = page.locator('[data-blot-set]:has(.sf-gauge-station)').first();
    await expect(set).toBeVisible({ timeout: 30_000 });
    const chosen = set.locator('.sf-gauge-station[aria-pressed="true"]');
    const other = set.locator('.sf-gauge-station[aria-pressed="false"]').first();
    await page.waitForFunction(() => {
      const c = document.querySelector('.sf-gauge-station[aria-pressed="true"]');
      return c && getComputedStyle(c, '::before').content !== 'none';
    }, null, { timeout: 20_000 });
    await page.mouse.move(1, 1);
    await settle(page);
    expect(await patch(chosen)).toBe(BLACK);
    await other.hover();
    await settle(page);
    expect(await patch(other)).toBe(BLACK);
    expect(await patch(chosen)).toBe(GREY);
    // (4) the gold Forge press: its own ink, deepened a step, never the black or the grey
    const forge = page.locator('button.sf-blot', { hasText: /^Forge a town/ }).first();
    await expect(forge).toBeVisible();
    const goldRest = await patch(forge);
    await forge.hover();
    await settle(page);
    const goldOver = await patch(forge);
    expect(goldOver).not.toBe(BLACK);
    expect(goldOver).not.toBe(GREY);
    // a mixed colour reads as rgb() or as color(srgb r g b), channels 0 to 1
    const m = /rgba?\(([^)]+)\)/.exec(goldOver);
    const [r, g, b] = m ? m[1].split(',').map(Number) : /color\(srgb ([^)]+)\)/.exec(goldOver)[1].trim().split(/\s+/).map((v) => Number(v) * 255);
    expect(r > g && g > b, `the gold keeps its hue: ${goldOver}`).toBe(true);
    expect(goldOver).not.toBe(goldRest); // G6: a step deeper
    expect(await patch(chosen), 'a coloured press under the pointer is no choice of the set').toBe(BLACK);
  });

  test('the painted top bar takes no patch under the pointer', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/create');
    const bar = page.locator('[data-sf-arrow-header] a[href], [data-sf-arrow-header] button').first();
    await expect(bar).toBeVisible({ timeout: 20_000 });
    await bar.hover();
    await settle(page);
    expect(clear(await patch(bar))).toBe(true);
  });

  test('the fade is the ink time, and none where less motion is asked', async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await signedIn(page);
    const other = page.locator('.sf-gauge-station[aria-pressed="false"]').first();
    await expect(other).toBeVisible({ timeout: 30_000 });
    await page.waitForFunction(() => [...document.styleSheets].some((s) => { try { return [...s.cssRules].some((r) => /blotgrey/.test(r.cssText)); } catch { return false; } }), null, { timeout: 20_000 });
    /** How long each thing that fades in the patch takes, by its name. */
    const fades = () => other.evaluate((el) => { const s = getComputedStyle(el, '::before'); const t = s.transitionDuration.split(', ');
      return Object.fromEntries(s.transitionProperty.split(', ').map((name, i) => [name, parseFloat(t[i % t.length])])); });
    // RE-AIMED (THE WAVE IS THEIRS TOO, 2026-12-24): old, the ink's fade was the patch's only one; new, the wave's settling (0.6 s) stands beside it
    expect(await fades()).toEqual({ '--sf-wave-reach': 0.6, 'background-color': 0.18 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const [name, seconds] of Object.entries(await fades())) expect(seconds, name).toBeLessThanOrEqual(0.001);
  });
});

test.describe('the grey blot where nothing can hover', () => {
  test('a touch device: a moved pointer draws no patch and greys nothing', async ({ browser }) => {
    test.setTimeout(90_000);
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await signedIn(page);
    const other = page.locator('.sf-gauge-station[aria-pressed="false"]').first();
    const chosen = page.locator('.sf-gauge-station[aria-pressed="true"]');
    await expect(other).toBeVisible({ timeout: 30_000 });
    expect(await page.evaluate(() => matchMedia('(hover: hover)').matches)).toBe(false);
    await page.waitForFunction(() => {
      const c = document.querySelector('.sf-gauge-station[aria-pressed="true"]');
      return c && getComputedStyle(c, '::before').content !== 'none';
    }, null, { timeout: 20_000 });
    const box = await other.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await settle(page);
    expect(clear(await patch(other))).toBe(true);
    expect(await patch(chosen)).toBe(BLACK);
    await ctx.close();
  });
});
