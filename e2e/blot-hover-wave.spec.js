/**
 * e2e/blot-hover-wave.spec.js: THE BLOT'S HOVER WAVE (LINK REACH 1; the owner's words of 2026-12-16, "the blotches to have a
 * light wavy animation touch"; the chair's ruling of 03:43 UTC).
 *
 * Read in a real browser at 1,440 on Create's main button (a gold blot) and a sepia one beside it, through the ink's own
 * layer (the button's ::before, styles/blot.css) and the wave's rules (styles/a11y.css, LINK REACH 1):
 * AT REST nothing moves: the wave's animation is paused and the mask stands at 0 0, the same over half a second.
 * UNDER THE POINTER the animation runs and the mask's edge moves, 2 px at the most, while the button's box does not move.
 * WHEN THE POINTER LEAVES the ink settles back to 0 0 (no snap: the reach falls over 0.6 s; it stands at rest after 1 s).
 * ON THE KEYBOARD'S FOCUS the wave runs as under the pointer.
 * THE INK THAT COMES UNDER THE POINTER, AND A CHOSEN TAB'S, MOVE TOO (the owner, 2026-12-24): a size not chosen on Create, a tab and a
 * sub tab of the dossier, chosen and not (styles/blot.css, "THE WAVE IS THEIRS TOO").
 * UNDER REDUCED MOTION there is no wave at all: no animation bound, the mask at rest, under the pointer too.
 */
import { test, expect } from '@playwright/test';

const FREE = { user: { id: 'proof-free', email: 'gm@example.test', user_metadata: {} }, session: { access_token: 'mock-token' }, tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false };

/** The ink layer's state: its animation, its play state, its mask's position and size, the box. */
async function inkOf(locator) {
  return locator.evaluate((el) => {
    const b = getComputedStyle(el, '::before');
    const r = el.getBoundingClientRect();
    return {
      name: b.animationName, state: b.animationPlayState, pos: b.maskPosition || b.webkitMaskPosition,
      size: b.maskSize || b.webkitMaskSize, box: [r.x, r.y, r.width, r.height].map((v) => Math.round(v * 100) / 100).join(','),
    };
  });
}

/** The largest offset, in px, a mask position or a size's departure from 100% reads. */
function reach(ink) {
  const px = [...`${ink.pos} ${ink.size}`.matchAll(/(-?\d+(?:\.\d+)?)px/g)].map((m) => Math.abs(Number(m[1])));
  return px.length ? Math.max(...px) : 0;
}

test.describe('the blot\'s hover wave', () => {
  test.beforeEach(({ page: _page }, testInfo) => { test.skip(testInfo.project.name === 'mobile-safari', 'a pointer that hovers, at 1,440'); });

  test('at rest nothing moves; under the pointer the ink\'s edge moves 2 px at most, the box still; on leaving it settles', async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/create');
    const gold = page.getByRole('button', { name: 'Forge a settlement', exact: true });
    await expect(gold).toBeVisible({ timeout: 20_000 });
    await expect(gold).toHaveClass(/sf-blot/);
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.sf-blot'), '::before').content !== 'none', null, { timeout: 15_000 });
    await page.mouse.move(1, 1);
    const rest = await inkOf(gold);
    expect(rest.name, 'the wave is bound, paused').toBe('sf-blot-wave');
    expect(rest.state).toBe('paused');
    await page.waitForTimeout(500);
    const rest2 = await inkOf(gold);
    expect(rest2.pos, 'nothing moves at rest').toBe(rest.pos);
    expect(reach(rest), `at rest the mask stands whole (${rest.pos} / ${rest.size})`).toBe(0);

    await gold.hover();
    const seen = [];
    for (let i = 0; i < 8; i += 1) { await page.waitForTimeout(250); seen.push(await inkOf(gold)); }
    expect(seen.every((s) => s.state === 'running'), 'under the pointer the wave runs').toBe(true);
    expect(new Set(seen.map((s) => `${s.pos}|${s.size}`)).size, 'the ink\'s edge moves').toBeGreaterThan(2);
    expect(Math.max(...seen.map(reach)), 'by 2 px at the most').toBeLessThanOrEqual(2);
    expect(new Set(seen.map((s) => s.box)).size, 'the box never moves').toBe(1);
    expect(seen[0].box).toBe(rest.box);

    await page.mouse.move(1, 1);
    await page.waitForTimeout(1000);
    const after = await inkOf(gold);
    expect(after.state).toBe('paused');
    expect(reach(after), `settled back (${after.pos} / ${after.size})`).toBe(0);
  });

  test('the keyboard\'s focus runs the wave as the pointer does', async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/create');
    const gold = page.getByRole('button', { name: 'Forge a settlement', exact: true });
    await expect(gold).toBeVisible({ timeout: 20_000 });
    await page.keyboard.press('Tab'); // the page's own keyboard road, so :focus-visible holds
    await gold.focus();
    expect(await gold.evaluate((el) => el.matches(':focus-visible'))).toBe(true);
    await page.waitForTimeout(700);
    const ink = await inkOf(gold);
    expect(ink.state).toBe('running');
  });

  test('the ink that comes under the pointer moves, and a chosen tab\'s does', async ({ page }) => {
    test.setTimeout(150_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, FREE);
    await page.goto('/create');
    /** Under the pointer the ink's edge moves by 2 px at the most and the box stands; before, and a second after, nothing moves. */
    const moves = async (locator, said) => {
      await locator.scrollIntoViewIfNeeded();
      await page.mouse.move(1, 1);
      await page.waitForTimeout(700);
      const rest = await inkOf(locator);
      expect(rest.state, `${said}: at rest nothing runs`).toBe('paused');
      await locator.hover();
      const seen = [];
      for (let i = 0; i < 6; i += 1) { await page.waitForTimeout(250); seen.push(await inkOf(locator)); }
      expect(seen.every((s) => s.state === 'running' && s.name === 'sf-blot-wave'), `${said}: under the pointer it runs`).toBe(true);
      expect(new Set(seen.map((s) => `${s.pos}|${s.size}`)).size, `${said}: the ink's edge moves`).toBeGreaterThan(2);
      expect(Math.max(...seen.map(reach)), `${said}: by 2 px at the most`).toBeLessThanOrEqual(2);
      expect(seen.map((s) => s.box), `${said}: the box stands`).toEqual(seen.map(() => rest.box));
      await page.mouse.move(1, 1);
      await page.waitForTimeout(1000);
      expect(reach(await inkOf(locator)), `${said}: settled back`).toBe(0);
    };
    const size = page.locator('.sf-gauge-station[aria-pressed="false"]').first();
    await expect(size).toBeVisible({ timeout: 20_000 });
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.sf-blot'), '::before').content !== 'none', null, { timeout: 15_000 });
    await moves(size, 'a size not chosen');

    await page.getByRole('button', { name: /^Forge a town/ }).click();
    await expect(page.locator('.lk-tabs__sub.is-on')).toBeVisible({ timeout: 60_000 });
    await page.waitForTimeout(1500); // the settlement's own late parts
    await moves(page.locator('.lk-tabs__sub.is-on'), 'the chosen tab');
    await moves(page.locator('.lk-tabs__sub:not(.is-on)').first(), 'a tab not chosen');
    await moves(page.locator('.lk-tabs__group:not(.is-on)').first(), 'a group of tabs not chosen');
  });

  test('under reduced motion there is no wave, under the pointer too', async ({ page }) => {
    test.setTimeout(60_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/create');
    const gold = page.getByRole('button', { name: 'Forge a settlement', exact: true });
    await expect(gold).toBeVisible({ timeout: 20_000 });
    await gold.hover();
    await page.waitForTimeout(800);
    const a = await inkOf(gold);
    await page.waitForTimeout(600);
    const b = await inkOf(gold);
    expect(a.name, 'no animation is bound').toBe('none');
    expect(b.pos).toBe(a.pos);
    expect(reach(b)).toBe(0);
  });
});
