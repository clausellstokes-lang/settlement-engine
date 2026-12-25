/**
 * e2e/paper-edge-straightness.spec.js: NO STRAIGHT EDGE ON A PAGE'S PAPER, AND THE SAME PAGE THE SAME EDGE (PAPER 2, unit (b)
 * of the paper lane's RESUME PLAN; the owner's orders of 2026-12-19, "For the entire website no straight edges in the paper"
 * and "no paper's fade or tear should look the same as another's"; the twenty-third chair's Z-14 point 3 (a) and (d)).
 *
 * THE MEASURE OF STRAIGHTNESS (the paper lane's STATE, P0), read on what the browser paints: the page's sheet of paper is
 * inked, its own layer alone, black on white (everything else hidden), at 1,440 px in a window tall enough to hold most of
 * the sheet. Along each side's middle (the head band's and the foot's rows left out) and across the head's middle (the
 * sides' bands left out), the contour of the paper's strength at 15, 50 and 85 per cent is read row by row (column by column
 * for the head). THE FIGURE is the longest run, in px, in which one contour stays inside a band 4 px wide. A run of 200 px
 * or more reads as a straight line: every figure stays under it.
 * THE LONG FADE (PAPER 2, P5; the owner's "seamlessly, not rushed"): on every page each side fades from 2 to 98 per cent
 * of the paper's strength over at least FADE_FLOOR px, at five heights.
 * THE RELOAD CASE: the same page loaded again paints the same edge, pixel for pixel; two pages paint different edges.
 * Each read carries its presence control. The desk only: at a phone a page's paper runs edge to edge past the window.
 */
import { test, expect } from '@playwright/test';
import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { makeSettlement, prepare, settle } from './support/pageProof.js';

const PAGES = ['/terms', '/privacy', '/compendium/economy', '/compendium/powers'];
const LEVELS = [0.15, 0.5, 0.85];
const FADE_LEVELS = [0.02, 0.98];
const BAND = 4;
const STRAIGHT = 200;
const W = 1440;
const H = 2000;
// The long fade takes the room beside the one wide paper (siteWash.css, THE LONG FADE): at 1,440 px that is 200 px a side, and
// the sides fade over some 95 to 165 of them; at 1,920 px, where the room is 345 px, over more (FADE_FLOOR_WIDE).
const FADE_FLOOR = 90;
const FADE_FLOOR_WIDE = 130;

const INK = `
  html, body, .page-wash, main#main-content { background: #fff !important; }
  body * { visibility: hidden !important; }
  .page-wash main#main-content .sg:not(.sg .sg) { visibility: visible !important; }
  .page-wash main#main-content .sg:not(.sg .sg) * { visibility: hidden !important; }
  .page-wash main#main-content .sg:not(.sg .sg)::before { background: #000 !important; }
  .page-wash main#main-content .sg:not(.sg .sg)::after { content: none !important; }
`;

/** Loads the page, inks its sheet and returns the pixels with the sheet's paper box and bands. */
async function inked(browser, path, width = W) {
  const ctx = await browser.newContext({ viewport: { width, height: H }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const st = await makeSettlement(process.cwd());
  await prepare(page, { path, server: 'e2e' }, st, `paper-edge@${path}`);
  await page.goto(path, { waitUntil: 'load', timeout: 45_000 });
  await settle(page);
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.page-wash')).getPropertyValue('--paper-strip-l') !== '', null, { timeout: 30_000 });
  const g = await page.evaluate(() => {
    const wrap = document.querySelector('.page-wash');
    const sg = document.querySelector('.page-wash main#main-content .sg:not(.sg .sg)');
    if (!wrap || !sg) return null;
    const b = sg.getBoundingClientRect(), cs = getComputedStyle(sg, '::before');
    const px = (v) => parseFloat(v) || 0;
    // the bands as the browser resolved them: the four strips' own sizes in the mask, left, right, head, foot
    const strips = cs.maskSize.split(',').map((s) => s.trim().split(/\s+/).map(px));
    const left = b.left + px(cs.left), top = b.top + px(cs.top);
    return {
      paper: wrap.hasAttribute('data-paper'),
      offsets: ['--paper-ol', '--paper-or', '--paper-ot', '--paper-ob'].map((k) => wrap.style.getPropertyValue(k).trim()),
      box: { l: left, t: top, r: left + px(cs.width), b: top + px(cs.height) },
      dl: strips[1]?.[0], dr: strips[2]?.[0], dt: strips[3]?.[1], db: strips[4]?.[1],
    };
  });
  await page.addStyleTag({ content: INK });
  await page.waitForTimeout(300);
  const png = await page.screenshot({ animations: 'disabled', caret: 'hide' });
  await ctx.close();
  const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
  return { g, data, info, hash: createHash('sha256').update(data).digest('hex') };
}

/** The longest run, in px, in which a contour stays inside a band BAND px wide. */
function longestRun(contour) {
  let best = 0;
  for (let i = 0; i < contour.length; i++) {
    if (contour[i] == null) continue;
    let lo = contour[i], hi = contour[i], j = i;
    while (j + 1 < contour.length && contour[j + 1] != null) {
      const v = contour[j + 1];
      if (Math.max(hi, v) - Math.min(lo, v) > BAND) break;
      lo = Math.min(lo, v); hi = Math.max(hi, v); j++;
    }
    best = Math.max(best, j - i + 1);
  }
  return best;
}

function figures({ g, data, info }) {
  const { width: IW, height: IH, channels } = info;
  const strength = (x, y) => (x < 0 || y < 0 || x >= IW || y >= IH ? 0 : 1 - data[(y * IW + x) * channels] / 255);
  const out = {};
  const y0 = Math.ceil(g.box.t + g.dt), y1 = Math.floor(Math.min(g.box.b - g.db, IH - 1));
  const x0 = Math.ceil(g.box.l + g.dl), x1 = Math.floor(g.box.r - g.dr);
  for (const L of [...LEVELS, ...FADE_LEVELS]) {
    const left = [], right = [], head = [];
    for (let y = y0; y <= y1; y++) {
      let xl = null, xr = null;
      for (let x = Math.floor(g.box.l); x <= x0; x++) if (strength(x, y) >= L) { xl = x; break; }
      for (let x = Math.ceil(g.box.r); x >= x1; x--) if (strength(x, y) >= L) { xr = x; break; }
      left.push(xl); right.push(xr);
    }
    for (let x = x0; x <= x1; x++) {
      let yt = null;
      for (let y = Math.max(0, Math.floor(g.box.t)); y <= y0; y++) if (strength(x, y) >= L) { yt = y; break; }
      head.push(yt);
    }
    out[`left@${L}`] = { run: longestRun(left), read: left.filter((v) => v != null).length, contour: left };
    out[`right@${L}`] = { run: longestRun(right), read: right.filter((v) => v != null).length, contour: right };
    out[`head@${L}`] = { run: longestRun(head), read: head.filter((v) => v != null).length };
  }
  return out;
}

/** The long fade: at five heights, the px from 2 to 98 per cent of the paper's strength on each side. */
const fades = (f) => [0, 1, 2, 3, 4].flatMap((i) => {
  const at = Math.floor(f['left@0.02'].contour.length * (i + 0.5) / 5);
  return [Math.abs(f['left@0.98'].contour[at] - f['left@0.02'].contour[at]), Math.abs(f['right@0.02'].contour[at] - f['right@0.98'].contour[at])];
});

test('/terms at 1920: with more room beside the paper each side fades over more of it', async ({ browser }) => {
  test.setTimeout(150_000);
  const a = await inked(browser, '/terms', 1920);
  expect(a.g?.paper, 'presence control: the page carries its own number').toBe(true);
  const widths = fades(figures(a));
  expect(widths.every(Number.isFinite), 'presence control: the fade is read at five heights').toBe(true);
  for (const w of widths) expect(w, `/terms at 1920: each side fades over at least ${FADE_FLOOR_WIDE} px (${widths.join(', ')})`).toBeGreaterThanOrEqual(FADE_FLOOR_WIDE);
});

for (const path of PAGES) {
  test(`${path} at ${W}: no side of the page's paper reads as a straight line, and a reload paints the same edge`, async ({ browser }) => {
    test.setTimeout(150_000);
    const a = await inked(browser, path);
    expect(a.g, 'presence control: the page has its sheet').not.toBeNull();
    expect(a.g.paper, 'presence control: the page carries its own number').toBe(true);
    expect([a.g.dl, a.g.dr, a.g.dt, a.g.db].every((v) => v > 0), `presence control: the four bands are read (${[a.g.dl, a.g.dr, a.g.dt, a.g.db].join(', ')})`).toBe(true);
    const f = figures(a);
    for (const [k, v] of Object.entries(f).filter(([key]) => LEVELS.some((L) => key.endsWith(`@${L}`)))) {
      expect(v.read, `presence control: ${path} ${k} is read along most of its length`).toBeGreaterThan(300);
      expect(v.run, `${path} ${k}: longest run inside ${BAND} px`).toBeLessThan(STRAIGHT);
    }
    const widths = fades(f);
    expect(widths.every(Number.isFinite), `presence control: ${path} fade read at five heights`).toBe(true);
    for (const w of widths) expect(w, `${path}: each side fades over at least ${FADE_FLOOR} px (${widths.join(', ')})`).toBeGreaterThanOrEqual(FADE_FLOOR);
    const b = await inked(browser, path);
    expect(b.g.offsets, `${path}: the reload takes the same number`).toEqual(a.g.offsets);
    expect(b.hash, `${path}: the reload paints the same edge, pixel for pixel`).toBe(a.hash);
  });
}

// THE FORGE'S PAGE (PAPER 3; the twenty-third chair's word of 09:30 UTC: its head read 221 px at 15 per cent on the combined
// copy at 8b5130350a1a): no side of it, its head first, reads as a straight line.
test(`/forge at ${W}: no side of the page's paper reads as a straight line, its head first`, async ({ browser }) => {
  test.setTimeout(150_000);
  const a = await inked(browser, '/forge');
  expect(a.g, 'presence control: the page has its sheet').not.toBeNull();
  expect(a.g.paper, 'presence control: the page carries its own number').toBe(true);
  const f = figures(a);
  for (const [k, v] of Object.entries(f).filter(([key]) => LEVELS.some((L) => key.endsWith(`@${L}`)))) {
    expect(v.read, `presence control: /forge ${k} is read along most of its length`).toBeGreaterThan(300);
    expect(v.run, `/forge ${k}: longest run inside ${BAND} px`).toBeLessThan(STRAIGHT);
  }
});

// THE SIGN-IN DIALOG'S DARK HEAD BAND (PAPER 4, (4c); the twenty-third chair's word of 10:24 UTC: its top read 418 px
// straight at 1440 on the combined copy at f3ae7b029160): the band and its own layer inked alone, black on white; across the
// band's top (its corners' 12 per cent left out) no contour at 15, 50 or 85 per cent reads as a straight line.
// MOVED BY FIXES 5, unit (SG) (the owner's word of about 18:16 UTC on 2026-12-19, "Also revert the sign in back to its boxes and
// regular buttons. That is the only place it's allowed to be geometric"): the sign-in pop-up is the one place the site stays
// geometric, so its band's top is straight again: read the same way, each contour's longest run reaches the straight line.
for (const width of [1440, 390]) {
  test(`/signin at ${width}: the sign-in dialog's dark head band has a straight top again (the one geometric place)`, async ({ browser }) => {
    test.setTimeout(150_000);
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    const st = await makeSettlement(process.cwd());
    await prepare(page, { path: '/signin', server: 'e2e' }, st, `paper-edge@/signin@${width}`);
    await page.goto('/signin', { waitUntil: 'load', timeout: 45_000 });
    await settle(page);
    const band = page.locator('[aria-labelledby="auth-modal-title"] > div').first();
    await expect(band, 'presence control: the dialog shows its band').toBeVisible({ timeout: 30_000 });
    const b = await band.boundingBox();
    await page.addStyleTag({ content: `
      html, body, body * { background: transparent !important; box-shadow: none !important; border-color: transparent !important; color: transparent !important; outline: none !important; }
      html, body, .oc-m-warmdim { background: #fff !important; backdrop-filter: none !important; }
      [aria-labelledby="auth-modal-title"]::before { content: none !important; }
      [aria-labelledby="auth-modal-title"] > div:first-child, [aria-labelledby="auth-modal-title"] > div:first-child::before { background: #000 !important; }
      [aria-labelledby="auth-modal-title"] > div:first-child * , [aria-labelledby="auth-modal-title"] > div:not(:first-child) { visibility: hidden !important; }
    ` });
    await page.waitForTimeout(300);
    const png = await page.screenshot({ animations: 'disabled', caret: 'hide' });
    await ctx.close();
    const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
    const strength = (x, y) => 1 - data[(y * info.width + x) * info.channels] / 255;
    const x0 = Math.ceil(b.x + b.width * 0.12), x1 = Math.floor(b.x + b.width * 0.88);
    const yMid = Math.floor(b.y + b.height / 2);
    for (const L of LEVELS) {
      const top = [];
      for (let x = x0; x <= x1; x++) {
        let yt = null;
        for (let y = Math.max(0, Math.floor(b.y) - 60); y <= yMid; y++) if (strength(x, y) >= L) { yt = y; break; }
        top.push(yt);
      }
      expect(top.filter((v) => v != null).length, `presence control: the band's top at ${L} is read across its middle`).toBeGreaterThan(200);
      expect(longestRun(top), `/signin@${width} the band's top@${L}: longest run inside ${BAND} px, straight again`).toBeGreaterThanOrEqual(STRAIGHT);
    }
  });
}

test('two Compendium pages (one kind, one outline before each page took its number) paint different edges', async ({ browser }) => {
  test.setTimeout(150_000);
  const [a, b] = [await inked(browser, PAGES[2]), await inked(browser, PAGES[3])];
  expect(a.g.offsets, 'presence control: each page has its offsets').toHaveLength(4);
  expect(a.g.offsets).not.toEqual(b.g.offsets);
  const contour = ({ g, data, info }) => {
    const out = [];
    for (let y = Math.ceil(g.box.t + g.dt); out.length < 400; y++) {
      let xl = null;
      for (let x = Math.floor(g.box.l); x <= g.box.l + g.dl; x++) if (1 - data[(y * info.width + x) * info.channels] / 255 >= 0.5) { xl = x - Math.floor(g.box.l); break; }
      out.push(xl);
    }
    return out;
  };
  const ca = contour(a), cb = contour(b);
  expect(ca.filter((v) => v != null).length, 'presence control: the left side is read').toBeGreaterThan(300);
  const differ = ca.filter((v, i) => v != null && cb[i] != null && Math.abs(v - cb[i]) > 2).length;
  expect(differ, 'the two left sides part by more than 2 px along a quarter of their first 400 rows').toBeGreaterThan(100);
});

// THE THREE PAPERS THAT READ STRAIGHT (PAPER 8, (5); the twenty-third chair's Z-34 point 8, ordered again by the
// twenty-fourth chair on 2026-12-19): by the last contact sheet's inker (PAPER 7, (4)) the landing's first and fourth sheets
// read 224 and 257 px at their foot and the Guide's page sheet 234 px at its head, on merge 19 and on the lane's tip. Each is
// read here as that inker reads it: the one paper's layer alone, black on white, at 1,440; per side the contour at 15, 50 and
// 85 per cent strength from outside, the corners' 12 per cent of the paper's own box left out; every side in the window read.
const THREE = [
  { name: 'the landing\'s first sheet', path: '/home', sel: '.sf-home-sheet', nth: 0, h: 1200, sides: ['head', 'foot', 'left', 'right'] },
  { name: 'the landing\'s fourth sheet, as tall as its words', path: '/home', sel: '.sf-home-sheet', nth: 3, h: 1200, sides: ['head', 'foot', 'left', 'right'] },
  // THE SAME SHEET AT OTHER HEIGHTS (LAST CHECKS 1): its words make its height, and by the height alone its foot read 160 to 276 px;
  // its foot is measured from the paper's own foot since, so it reads alike at each
  ...[480, 570, 620].map((tall) => ({ name: `the landing\'s fourth sheet, ${tall} px tall`, path: '/home', sel: '.sf-home-sheet', nth: 3, h: 1200, sides: ['foot'], tall })),
  // the Guide's sheet runs past a 2,000 px window, its foot below it and its sides' fade past its edges: its head is read
  { name: 'the Guide\'s page sheet', path: '/about/guide', sel: 'main#main-content .sg:not(.sg .sg)', nth: 0, h: 2000, sides: ['head'] },
];
for (const P of THREE) {
  test(`${P.name} at ${W}: no side read reads as a straight line`, async ({ browser }) => {
    test.setTimeout(150_000);
    const ctx = await browser.newContext({ viewport: { width: W, height: P.h }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    const st = await makeSettlement(process.cwd());
    await prepare(page, { path: P.path, server: 'e2e' }, st, `paper-edge@${P.path}#${P.nth}`);
    await page.goto(P.path, { waitUntil: 'load', timeout: 45_000 });
    await settle(page);
    await page.waitForFunction(([sel, n]) => document.querySelectorAll(sel).length > n, [P.sel, P.nth], { timeout: 30_000 }).catch(() => {});
    if (P.tall) await page.addStyleTag({ content: `#commons .sf-home-sheet { height: ${P.tall}px !important; overflow: visible; }` });
    const found = await page.evaluate(([sel, n]) => {
      const e = document.querySelectorAll(sel)[n];
      if (!e) return false;
      e.setAttribute('data-ink-one', '');
      // a sheet that fits the window is brought to its middle; a taller one is read from the page's top
      const r = e.getBoundingClientRect();
      if (r.height < window.innerHeight) window.scrollBy(0, r.top + r.height / 2 - window.innerHeight / 2);
      return true;
    }, [P.sel, P.nth]);
    expect(found, `presence control: ${P.name} is on the page`).toBe(true);
    await page.waitForTimeout(300);
    const box = await page.evaluate(() => { const r = document.querySelector('[data-ink-one]').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
    await page.addStyleTag({ content: `
      html, body { background: #fff !important; background-image: none !important; }
      body * { visibility: hidden !important; }
      [data-ink-one]::before { visibility: visible !important; filter: brightness(0) !important; }
    ` });
    await page.waitForTimeout(300);
    const png = await page.screenshot({ animations: 'disabled', caret: 'hide' });
    await ctx.close();
    const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
    const IW = info.width, IH = info.height;
    const strength = (x, y) => 1 - data[(y * IW + x) * info.channels] / 255;
    const cx = [Math.max(0, Math.round(box.x + box.w * 0.12)), Math.min(IW - 1, Math.round(box.x + box.w * 0.88))];
    const cy = [Math.max(0, Math.round(box.y + box.h * 0.12)), Math.min(IH - 1, Math.round(box.y + box.h * 0.88))];
    const midX = Math.round(box.x + box.w / 2), midY = Math.min(IH - 1, Math.round(box.y + box.h / 2));
    for (const L of LEVELS) {
      const c = { head: [], foot: [], left: [], right: [] };
      for (let x = cx[0]; x <= cx[1]; x++) {
        let t = null; for (let y = 0; y <= midY; y++) if (strength(x, y) >= L) { t = y; break; }
        let b = null; for (let y = IH - 1; y >= midY; y--) if (strength(x, y) >= L) { b = y; break; }
        c.head.push(t === 0 ? null : t); c.foot.push(b === IH - 1 ? null : b);
      }
      for (let y = cy[0]; y <= cy[1]; y++) {
        let l = null; for (let x = 0; x <= midX; x++) if (strength(x, y) >= L) { l = x; break; }
        let r = null; for (let x = IW - 1; x >= midX; x--) if (strength(x, y) >= L) { r = x; break; }
        c.left.push(l === 0 ? null : l); c.right.push(r === IW - 1 ? null : r);
      }
      for (const side of P.sides) {
        expect(c[side].filter((v) => v != null).length, `presence control: ${P.name} ${side}@${L} is read along most of its middle`).toBeGreaterThan(c[side].length * 0.9);
        expect(longestRun(c[side]), `${P.name} ${side}@${L}: longest run inside ${BAND} px`).toBeLessThan(STRAIGHT);
      }
    }
  });
}
