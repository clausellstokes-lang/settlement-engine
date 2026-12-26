/**
 * e2e/top-picture.spec.js: THE PICTURE BEHIND SHOWS AT THE TOP OF A PAGE, NOT AT ITS END (the owner's order of 2026-12-23;
 * src/lib/topPicture.js). A pull at the top takes the sheet out of the window, ever faster, until the picture stands whole (the
 * owner's order of 2026-12-25), and all is back at rest within a second;
 * half way down and at the end nothing moves; at the end the paper ends under its last line and a strip of the painting shows before the
 * footer (the owner's order of 2026-12-25, every paper ends with its text). A run that arrives at the top rests there first. With reduced motion nothing moves.
 */
import { test, expect } from '@playwright/test';
import sharp from 'sharp';
import { makeSettlement, prepare, stubGalleryBackend } from './support/pageProof.js';
import { CONFIGURED_URL } from '../playwright.config.js';
import { paperEnd } from './support/paperEnd.js';
import { PAUSE_MS } from '../src/lib/topPicture.js';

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
  await page.locator('.page-wash main :is(.sg, .gv-body, .dossier-ground)').first().waitFor();
  // the listeners ride a lazy chunk, after the first paint: the page is not read before they stand
  await page.waitForFunction(() => window.__hears);
  await page.waitForTimeout(600);
  return { ctx, page };
}
const wheelUp = async (page, turns = 14) => { for (let i = 0; i < turns; i += 1) { await page.mouse.wheel(0, -100); await page.waitForTimeout(20); } };
/** One whole pull by the wheel. The page takes 160 ms without a turn for a hand that has stopped (lib/topPicture.js, QUIET_MS); where a busy machine left
 * such a gap between two turns, that was no whole pull, and it is made once more from rest. An even pull is made once, whatever came of it. */
async function wholePull(page) {
  for (const again of [true, false]) {
    await page.evaluate(() => {
      window.__gap = 0; let last = 0;
      window.__heard = () => { const now = performance.now(); if (last) window.__gap = Math.max(window.__gap, now - last); last = now; };
      window.addEventListener('wheel', window.__heard, { passive: true });
    });
    await wheelUp(page);
    const gap = await page.evaluate(() => { window.removeEventListener('wheel', window.__heard); return window.__gap; });
    if (!again || (gap > 0 && gap < 150)) return;
    await page.waitForFunction(() => !document.querySelector('[data-top-pull]'));
    await page.waitForTimeout(800); // a page stands at its top for 700 ms before a pull begins
  }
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
  await wholePull(page);
  await expect.poll(async () => (await far(page)).clear).toBeGreaterThan(0.99);
  // the furthest it goes, asked until it is there: a picture at 0.99 is still a few pixels short of its end
  await expect.poll(async () => (await far(page)).slide, 'the sheet\'s head at the window\'s foot').toBeGreaterThan(DESK.viewport.height - 5);
  await expect.poll(() => read(page), { timeout: 5000, intervals: [100] }).toEqual(before);
  const end = await far(page);
  expect([end.foot, end.head, end.tall], 'the footer, the header and the page\'s length stand still').toEqual([0, 0, 0]);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overscrollBehaviorY)).toBe('none');
  await ctx.close();
});

test('the desk: from the last turn of the wheel to rest is under a second, by the page\'s own clock', async ({ browser }) => {
  const { ctx, page } = await open(browser, DESK, '/terms');
  const took = await page.evaluate(() => new Promise((done) => {
    const m = document.querySelector('main#main-content');
    for (let i = 0; i < 6; i += 1) m.dispatchEvent(new WheelEvent('wheel', { deltaY: -100, bubbles: true, cancelable: true }));
    const t0 = performance.now(); let moved = 0;
    const step = () => { moved = Math.max(moved, parseFloat((m.style.translate || '0 0').split(' ')[1]) || 0); if (moved > 0 && !m.style.translate) done({ ms: performance.now() - t0, moved }); else requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }));
  expect(took.moved).toBeGreaterThan(80);
  expect(took.ms).toBeLessThan(1000);
  await ctx.close();
});

test('the desk: a run of the wheel that arrives at the top rests there; only turning on after the pause shows the picture', async ({ browser }) => {
  test.setTimeout(90_000);
  const st = await makeSettlement(process.cwd());
  const saved = (p) => prepare(p, { who: 'free', seed: ['save'], server: 'e2e' }, st, 'top-picture-run');
  for (const [path, before] of [['/settlements/proof-save-1', saved], ['/terms'], ['/pricing']]) {
    const { ctx, page } = await open(browser, DESK, path, before);
    await page.waitForFunction(() => document.documentElement.scrollHeight > innerHeight + 700 && !document.querySelector('main [aria-busy="true"]')); // the settlement's page is laid
    await page.mouse.move(720, 500);
    /** From 300 px down, one run of `turns` notches: when the page came to its top, and when its sheet first moved, by its own clock. */
    const runUp = async (turns) => {
      await page.evaluate(() => {
        window.scrollTo(0, 300);
        const r = window.__run = { from: scrollY, top: null, moved: null };
        const m = document.querySelector('main#main-content');
        const step = () => { if (window.__run !== r) return; const t = performance.now(); if (r.top == null && scrollY <= 0) r.top = t; if (r.moved == null && m.style.translate && !/^0(px)? 0px$/.test(m.style.translate)) r.moved = t; requestAnimationFrame(step); };
        requestAnimationFrame(step);
      });
      await page.waitForTimeout(200);
      for (let i = 0; i < turns; i += 1) { await page.mouse.wheel(0, -60); await page.waitForTimeout(40); }
      await page.waitForTimeout(900);
      return page.evaluate(() => window.__run);
    };
    const short = await runUp(12);
    expect(short.from, `${path}, positive control: it began below its top`).toBe(300);
    expect(short.top, `${path}, positive control: it came to its top`).not.toBe(null);
    expect(short.moved, `${path}: who stops there moves nothing`).toBe(null);
    const long = await runUp(45);
    expect(long.moved, `${path}: who goes on is shown the picture`).not.toBe(null);
    expect(long.moved - long.top, path).toBeGreaterThan(PAUSE_MS - 40); // the frame that first saw the top came a little after the arrival
    await ctx.close();
  }
});

test('the desk: half way down and at the end nothing moves, and the paper ends before the footer', async ({ browser }) => {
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
  await page.waitForTimeout(PAUSE_MS + 100); // a page that has just come to its top rests there first
  await wheelUp(page, 3);
  await expect.poll(async () => (await far(page)).slide).toBeGreaterThan(20);
  await page.waitForTimeout(700);
  await page.evaluate(() => window.scrollTo(0, 1e6));
  await page.waitForTimeout(300);
  // RE-AIMED 2026-12-25 (was: one paper down to the footer's head): under the last line the full paper, then the painting, veiled, before the footer
  const foot = await page.evaluate(paperEnd);
  const seen = await page.evaluate(() => window.scrollY);
  expect(foot.end - foot.last, 'the paper ends just below the last line').toBeLessThan(150);
  expect(foot.foot - foot.end, 'and a strip of the painting follows it').toBeGreaterThan(30);
  const { data, info } = await sharp(await page.screenshot()).raw().toBuffer({ resolveWithObject: true });
  const tones = (y) => Array.from({ length: 400 }, (_, k) => { const i = (y * info.width + 520 + k) * info.channels; return (data[i] + data[i + 1] + data[i + 2]) / 3; });
  const spread = (y) => { const t = tones(y); return Math.max(...t) - Math.min(...t); };
  const [paper, painting] = [foot.last + 5 - seen, foot.end + 4 - seen];
  // RE-AIMED 2026-12-26 (every paper is a sheet of vellum, by the owner's order of that day; styles/night.css, `--skin`): old, one flat cream of 242 with
  // nothing darker than 222, twenty under it. New: the colour of the side this page lies on (228 or 234), its grain no darker than twenty under it, and the
  // row as a whole that colour.
  const skin = await page.evaluate(() => getComputedStyle(document.querySelector('[data-skin]')).getPropertyValue('--skin').trim());
  expect(['#F4E9CF', '#F7EED9'], 'the page lies on one of the two sides').toContain(skin.toUpperCase());
  const own = [1, 3, 5].reduce((sum, i) => sum + parseInt(skin.slice(i, i + 2), 16), 0) / 3;
  const row = tones(paper);
  expect(Math.min(...row), 'under the last line, the paper').toBeGreaterThan(own - 20);
  expect(Math.abs(row.reduce((sum, t) => sum + t, 0) / row.length - own), 'and the row is the paper\'s own colour').toBeLessThan(4);
  expect(spread(painting), 'under the paper, the painting').toBeGreaterThan(spread(paper) + 5);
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
  await wholePull(page);
  const held = await at();
  await expect.poll(async () => (await far(page)).clear).toBeGreaterThan(0.99);
  expect(held.ground, 'the picture stands').toEqual(before.ground);
  await expect.poll(async () => (await far(page)).slide).toBeGreaterThan(DESK.viewport.height - 5);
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
