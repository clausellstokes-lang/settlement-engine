/**
 * e2e/top-picture.spec.js: THE PICTURE BEHIND SHOWS AT THE TOP OF A PAGE, NOT AT ITS END (the owner's order of 2026-12-23;
 * src/lib/topPicture.js). A pull at the top takes the sheet out of the window, ever faster, until the picture stands whole (the
 * owner's order of 2026-12-25), and all is back at rest within a second;
 * half way down and at the end nothing moves; at the end the paper runs into the footer. With reduced motion nothing moves.
 */
import { test, expect } from '@playwright/test';
import sharp from 'sharp';
import { makeSettlement, stubGalleryBackend } from './support/pageProof.js';
import { CONFIGURED_URL } from '../playwright.config.js';

const DESK = { viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' };
const PHONE = { viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference', isMobile: true, hasTouch: true };

/** What the page carries now: the sheet's slide, the clear layer's opacity, the scroll, and the layers' count. */
const read = (page) => page.evaluate(() => {
  const m = document.querySelector('main#main-content'); const c = document.querySelector('.wash-clear');
  return { slide: getComputedStyle(m).translate, clear: c ? +getComputedStyle(c).opacity : null, y: window.scrollY,
    top: Math.round(m.getBoundingClientRect().top + window.scrollY), pulled: document.querySelectorAll('[data-top-pull]').length };
});
/** The furthest the page goes from now on, by its own frames: its sheet, the clear layer, the footer, the header, its length. */
const watch = (page, sheet = 'main#main-content') => page.evaluate((s) => {
  window.__far = { slide: 0, clear: 0, foot: 0, head: 0 };
  const m = document.querySelector(s); const f = document.querySelector('.page-wash > footer'); const h = document.querySelector('.page-wash > header');
  const at = [f.getBoundingClientRect().top, h.getBoundingClientRect().top, document.documentElement.scrollHeight];
  window.__far.tall = 0;
  const step = () => {
    const w = window.__far;
    w.slide = Math.max(w.slide, parseFloat((m.style.translate || '0 0').split(' ')[1]) || 0);
    w.clear = Math.max(w.clear, +(document.querySelector('.wash-clear')?.style.opacity || 0));
    w.foot = Math.max(w.foot, Math.abs(f.getBoundingClientRect().top - at[0])); w.head = Math.max(w.head, Math.abs(h.getBoundingClientRect().top - at[1]));
    w.tall = Math.max(w.tall, Math.abs(document.documentElement.scrollHeight - at[2]));
    window.__watch = requestAnimationFrame(step);
  };
  cancelAnimationFrame(window.__watch); step();
}, sheet);
const far = (page) => page.evaluate(() => window.__far);
/** Hear whether any of the page's listeners cancelled a touch or a wheel. */
const listen = (page) => page.evaluate(() => {
  window.__cancelled = [];
  const prevent = Event.prototype.preventDefault;
  Event.prototype.preventDefault = function () { if (/^(touch|wheel)/.test(this.type)) window.__cancelled.push(this.type); return prevent.call(this); };
});

async function open(browser, how, path, before = async () => {}) {
  const ctx = await browser.newContext(how);
  const page = await ctx.newPage();
  await before(page);
  await page.addInitScript(() => {
    const add = window.addEventListener;
    window.addEventListener = function (name, ...rest) { if (name === 'touchcancel') window.__hears = true; return add.call(this, name, ...rest); };
  });
  await page.goto(path, { waitUntil: 'load' });
  await page.locator('.page-wash main :is(.sg, .gv-body)').first().waitFor();
  // the listeners ride a lazy chunk, after the first paint: the page is not read before they stand
  await page.waitForFunction(() => window.__hears);
  await page.waitForTimeout(600);
  return { ctx, page };
}
const wheelUp = async (page, turns = 14) => { for (let i = 0; i < turns; i += 1) { await page.mouse.wheel(0, -100); await page.waitForTimeout(20); } };
/** THE WHOLE PULL: turned on until the sheet has left the window (a machine at other work hears a turn late, and a turn later than the
 *  pause that ends a pull takes hold again from where the sheet is); the slide itself is waited for, not the picture's clearness alone,
 *  which is all there 9 px before the end. At most three pulls' worth of turns. */
async function wheelWhole(page) {
  const gone = DESK.viewport.height - 5;
  for (let i = 0; i < 40 && (await far(page)).slide <= gone; i += 1) { await page.mouse.wheel(0, -100); await page.waitForTimeout(20); }
  const w = await far(page);
  expect(w.slide, 'the sheet\'s head at the window\'s foot').toBeGreaterThan(gone);
  expect(w.clear, 'the picture whole').toBeGreaterThan(0.99);
}
async function pullDown(page, ctx, end = 'touchEnd', check = async () => {}) {
  const cdp = await ctx.newCDPSession(page);
  const send = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: y == null ? [] : [{ x: 195, y }] });
  await send('touchStart', 300);
  for (let y = 315; y <= 750; y += 15) { await send('touchMove', y); await page.waitForTimeout(16); }
  await check();
  await send(end);
}
const AT_REST = { slide: 'none', clear: null, pulled: 0 };

test('the desk: a pull at the top takes the sheet out of the window and shows the picture whole, then all is back exactly', async ({ browser }) => {
  const { ctx, page } = await open(browser, DESK, '/forge');
  await page.mouse.move(720, 500);
  const before = await read(page);
  expect(before).toMatchObject({ ...AT_REST, y: 0 });
  await watch(page);
  await wheelWhole(page);
  await expect.poll(() => read(page), { timeout: 5000, intervals: [100] }).toEqual(before);
  const end = await far(page);
  expect([end.foot, end.head, end.tall], 'the footer, the header and the page\'s length stand still').toEqual([0, 0, 0]);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overscrollBehaviorY)).toBe('none');
  await ctx.close();
});

test('the desk: from the last turn of the wheel to rest is under a second, by the page\'s own clock', async ({ browser }) => {
  const { ctx, page } = await open(browser, DESK, '/terms');
  // nine turns: the pull grows ever faster (the owner's order of 2026-12-25), and six of them move the sheet 63 px
  const took = await page.evaluate(() => new Promise((done) => {
    const m = document.querySelector('main#main-content');
    for (let i = 0; i < 9; i += 1) m.dispatchEvent(new WheelEvent('wheel', { deltaY: -100, bubbles: true, cancelable: true }));
    const t0 = performance.now(); let moved = 0;
    const step = () => { moved = Math.max(moved, parseFloat((m.style.translate || '0 0').split(' ')[1]) || 0); if (moved > 0 && !m.style.translate) done({ ms: performance.now() - t0, moved }); else requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }));
  expect(took.moved).toBeGreaterThan(80);
  expect(took.ms).toBeLessThan(1000);
  await ctx.close();
});

test('the desk: half way down and at the end nothing moves, and the paper runs into the footer', async ({ browser }) => {
  const { ctx, page } = await open(browser, DESK, '/terms');
  await page.mouse.move(720, 500);
  await page.evaluate(() => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) / 2));
  await watch(page);
  await wheelUp(page, 3);
  await page.evaluate(() => window.scrollTo(0, 1e6));
  await page.waitForTimeout(300);
  for (let i = 0; i < 6; i += 1) { await page.mouse.wheel(0, 100); await page.waitForTimeout(20); }
  await page.waitForTimeout(300);
  expect(await far(page)).toMatchObject({ slide: 0, clear: 0 });
  // positive control: the same turns of the wheel at the top move it
  await page.evaluate(() => window.scrollTo(0, 0));
  await wheelUp(page, 3);
  await expect.poll(async () => (await far(page)).slide).toBeGreaterThan(20);
  await page.waitForTimeout(700);
  await page.evaluate(() => window.scrollTo(0, 1e6));
  await page.waitForTimeout(300);
  // the end: down the middle of the sheet, from under the last line to the footer's dissolving head, one paper
  const foot = await page.evaluate(() => { const l = [...document.querySelectorAll('main .sg p')].pop().getBoundingClientRect().bottom; return { from: Math.ceil(l) + 8, to: Math.floor(document.querySelector('.page-wash > footer').getBoundingClientRect().top) - 40 }; });
  expect(foot.to - foot.from, 'positive control: a stretch to read').toBeGreaterThan(40);
  const { data, info } = await sharp(await page.screenshot()).raw().toBuffer({ resolveWithObject: true });
  const lum = (x, y) => { const i = (y * info.width + x) * info.channels; return (data[i] + data[i + 1] + data[i + 2]) / 3; };
  for (const x of [560, 720, 880]) for (let y = foot.from; y < foot.to; y += 4) expect(lum(x, y), `${x}, ${y}`).toBeGreaterThan(225);
  await ctx.close();
});

test('the desk: a page shorter than the window keeps its paper ending under its last line', async ({ browser }) => {
  const { ctx, page } = await open(browser, DESK, '/no-such-page');
  const gap = await page.evaluate(() => { const sg = document.querySelector('main .sg'); const p = getComputedStyle(sg, '::before'); return { bottom: parseFloat(p.bottom), room: document.querySelector('main').getBoundingClientRect().bottom - sg.getBoundingClientRect().bottom }; });
  expect(gap.room).toBeGreaterThan(40);
  expect(gap.bottom).toBe(44);
  await ctx.close();
});

test('the desk: a Gallery settlement\'s page slides over its own picture, also with the pointer beside its sheet', async ({ browser }) => {
  const st = await makeSettlement(process.cwd());
  const { ctx, page } = await open(browser, DESK, `${CONFIGURED_URL}/gallery/dunham`, (p) => stubGalleryBackend(p, st));
  const at = () => page.evaluate(() => {
    const g = document.querySelectorAll('.gv-ground'); const r = g[0].getBoundingClientRect(); const b = document.querySelector('.gv-body');
    return { grounds: g.length, fixed: getComputedStyle(g[0]).position, ground: [r.top, r.left, r.width, r.height], body: b.getBoundingClientRect().top, slide: getComputedStyle(b).translate, y: window.scrollY,
      over: document.elementFromPoint(24, 500)?.className, pulled: document.querySelectorAll('[data-top-pull], .wash-clear').length };
  });
  const before = await at();
  expect(before, 'presence control: the page\'s own picture, pinned, is what lies under the pointer').toMatchObject({ grounds: 1, fixed: 'fixed', slide: 'none', pulled: 0, over: 'gv-ground', y: 0 });
  await page.mouse.move(24, 500);
  await watch(page, '.gv-body');
  await wheelWhole(page);
  const held = await at();
  expect(held.ground, 'the picture stands').toEqual(before.ground);
  await expect.poll(at, { timeout: 5000, intervals: [100] }).toEqual(before);
  await ctx.close();
});

test('reduced motion: nothing moves, by the wheel or by a finger', async ({ browser }) => {
  for (const how of [DESK, PHONE]) {
    const { ctx, page } = await open(browser, { ...how, reducedMotion: 'reduce' }, '/forge');
    await watch(page);
    if (how.hasTouch) await pullDown(page, ctx); else { await page.mouse.move(720, 500); await wheelUp(page); }
    await page.waitForTimeout(300);
    expect(await far(page)).toMatchObject({ slide: 0, clear: 0 });
    await ctx.close();
  }
});

test('the phone: a finger\'s pull takes the sheet out of the window and shows the picture whole, never wider than the screen; a lift and a cancel bring it back; no touch is cancelled', async ({ browser }) => {
  const { ctx, page } = await open(browser, PHONE, '/forge');
  await listen(page);
  const before = await read(page);
  expect(before).toMatchObject({ ...AT_REST, y: 0 });
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overscrollBehaviorY), 'the browser\'s own pull to refresh stays').toBe('auto');
  for (const end of ['touchEnd', 'touchCancel']) {
    await watch(page);
    await pullDown(page, ctx, end, async () => {
      await expect.poll(async () => (await far(page)).clear, end).toBeGreaterThan(0.99);
      expect(await page.evaluate(() => [innerWidth, document.documentElement.scrollWidth]), end).toEqual([390, 390]);
      const r = await page.evaluate(() => { const b = document.querySelector('.wash-clear').getBoundingClientRect(); return [b.left, b.top, innerWidth - b.right]; });
      for (const side of r) expect(side, `${end}: the picture covers the window`).toBeLessThanOrEqual(0.5);
    });
    expect((await far(page)).slide, end).toBeGreaterThan(PHONE.viewport.height - 5);
    await expect.poll(() => read(page), { timeout: 5000, intervals: [100] }).toEqual(before);
  }
  await page.evaluate(() => window.scrollTo(0, 500));
  await watch(page);
  await pullDown(page, ctx);
  expect((await far(page)).slide, 'half way down the page only scrolls').toBe(0);
  expect(await page.evaluate(() => window.__cancelled)).toEqual([]);
  await ctx.close();
});
