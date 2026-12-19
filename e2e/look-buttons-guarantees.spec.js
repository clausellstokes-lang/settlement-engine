/**
 * e2e/look-buttons-guarantees.spec.js: THE INK BLOTS' GUARANTEES IN A BROWSER (LOOK BUTTONS 1, U6; the twenty-first
 * chair's B7).
 *
 * On the landing, Create's first screen and the pricing page, at 1,440 and 390, once the late sheet has arrived:
 * G1 THE WORDS LIE IN FULL INK, by pixels: with the words hidden, every pixel of the words' box is the ink's own (for
 *    the launch skin, its letters hidden, every pixel of their box is its dark ground).
 * G2 THE FOCUS RING IS CRISP AND UNMASKED: a keyboard walk reaches a blot, and the house ring (3 px, solid) is drawn on
 *    the button's own box.
 * G3 NO BLOT IS CUT: no ancestor that clips (overflow other than visible) cuts a blot's drawn rectangle (its box and
 *    its reach).
 * G4 IN FORCED COLOURS the button is a plain box with a line, its patch not drawn.
 * Each read carries its presence control.
 */
import { test, expect } from '@playwright/test';
import { launchControlsShownInBuild } from './support/launchControls.js';

const PAGES = ['/', '/create', '/pricing'];
const WIDTHS = [1440, 390];
const SEL = '.sf-blot, .sg .sg-btn--main, .sg .sg-btn--plain';

async function open(browser, path, width, opts = {}) {
  const phone = width < 600;
  const ctx = await browser.newContext({ viewport: { width, height: phone ? 844 : 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce', ...opts });
  const page = await ctx.newPage();
  await page.goto(path, { waitUntil: 'load', timeout: 45_000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForSelector(SEL, { timeout: 30_000 });
  return { ctx, page };
}
const ready = (page) => page.waitForFunction((sel) => getComputedStyle(document.querySelector(sel)).borderTopColor === 'rgba(0, 0, 0, 0)', SEL, { timeout: 30_000 });

for (const path of PAGES) {
  for (const width of WIDTHS) {
    test(`${path} at ${width}: G3 no ancestor cuts a blot`, async ({ browser }) => {
      const { ctx, page } = await open(browser, path, width);
      await ready(page);
      const cut = await page.evaluate((sel) => {
        const out = [];
        const els = [...document.querySelectorAll(sel)].filter((el) => el.getBoundingClientRect().width > 0);
        for (const el of els) {
          const r = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          const rx = parseFloat(cs.getPropertyValue('--blot-rx')) || 0, ry = parseFloat(cs.getPropertyValue('--blot-ry')) || 0;
          // the patch is placed from the padding box at -1px - reach: the border box widened by the reach exactly
          const d = { l: r.left - rx, r: r.right + rx, t: r.top - ry, b: r.bottom + ry };
          for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
            const ac = getComputedStyle(a);
            const clipX = ac.overflowX !== 'visible', clipY = ac.overflowY !== 'visible';
            if (!clipX && !clipY) continue;
            const ar = a.getBoundingClientRect();
            if ((clipX && (d.l < ar.left - 0.5 || d.r > ar.right + 0.5)) || (clipY && (d.t < ar.top - 0.5 || d.b > ar.bottom + 0.5))) {
              out.push(`${el.textContent.trim().slice(0, 30)} cut by ${a.tagName.toLowerCase()}.${[...a.classList].join('.')}`);
              break;
            }
          }
        }
        return { n: els.length, out };
      }, SEL);
      expect(cut.n, 'presence control: blots on the page').toBeGreaterThan(0);
      expect(cut.out).toEqual([]);
      await ctx.close();
    });

    test(`${path} at ${width}: G1 the words lie in full ink, by pixels`, async ({ browser }) => {
      const { ctx, page } = await open(browser, path, width);
      await ready(page);
      const boxes = await page.evaluate((sel) => [...document.querySelectorAll(sel)].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight;
      }).slice(0, 6).map((el, i) => {
        el.setAttribute('data-g1', String(i));
        const range = document.createRange();
        range.selectNodeContents(el);
        const t = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
        if (t.length) { range.setStart(t[0], 0); range.setEnd(t[t.length - 1], t[t.length - 1].textContent.length); }
        const r = range.getBoundingClientRect();
        return { i, launch: el.getAttribute('data-skin') === 'launch', x: r.left, y: r.top, w: r.width, h: r.height };
      }), SEL);
      expect(boxes.length, 'presence control: blots in view').toBeGreaterThan(0);
      // hide the words (and the launch skin's letters, which are the button's own clipped background)
      await page.addStyleTag({ content: '[data-g1] { color: transparent !important; } [data-g1] > * { visibility: hidden !important; } [data-g1][data-skin="launch"] { background-image: none !important; }' });
      await page.waitForTimeout(200);
      for (const b of boxes) {
        if (b.w < 2 || b.h < 2) continue;
        const shot = await page.screenshot({ clip: { x: Math.floor(b.x), y: Math.floor(b.y), width: Math.ceil(b.w), height: Math.ceil(b.h) } });
        const ink = await page.evaluate(({ i, launch }) => {
          const el = document.querySelector(`[data-g1="${i}"]`);
          return launch ? null : getComputedStyle(el, '::before').backgroundColor;
        }, b);
        const stats = await page.evaluate(async ({ png, ink }) => {
          const img = new Image(); img.src = `data:image/png;base64,${png}`; await img.decode();
          const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
          const g = c.getContext('2d'); g.drawImage(img, 0, 0);
          const d = g.getImageData(0, 0, c.width, c.height).data;
          const want = ink ? ink.match(/[\d.]+/g).slice(0, 3).map(Number) : null;
          let worst = 0, light = 0;
          for (let k = 0; k < d.length; k += 4) {
            if (want) worst = Math.max(worst, Math.abs(d[k] - want[0]), Math.abs(d[k + 1] - want[1]), Math.abs(d[k + 2] - want[2]));
            else light = Math.max(light, 0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2]);
          }
          return { worst, light };
        }, { png: shot.toString('base64'), ink });
        if (b.launch) expect(stats.light, `launch ${b.i}: its letters' box is all dark ground`).toBeLessThan(80);
        else expect(stats.worst, `blot ${b.i}: its words' box is all its ink (${ink})`).toBeLessThanOrEqual(3);
      }
      await ctx.close();
    });
  }
}

test('G2 a keyboard walk reaches a blot and its ring is the house ring on its own box', async ({ browser }) => {
  const { ctx, page } = await open(browser, '/pricing', 1440);
  await ready(page);
  let found = null;
  for (let k = 0; k < 80 && !found; k++) {
    await page.keyboard.press('Tab');
    found = await page.evaluate((sel) => {
      const el = document.activeElement;
      if (!el || !el.matches(sel)) return null;
      const cs = getComputedStyle(el);
      return { style: cs.outlineStyle, width: cs.outlineWidth, visible: el.matches(':focus-visible') };
    }, SEL);
  }
  expect(found, 'presence control: the walk reached a blot').not.toBeNull();
  expect(found).toEqual({ style: 'solid', width: '3px', visible: true });
  await ctx.close();
});

test('G4 in forced colours a blot-bound button is a plain box with a line, its patch not drawn', async ({ browser }) => {
  const { ctx, page } = await open(browser, '/pricing', 1440, { forcedColors: 'active' });
  await page.waitForTimeout(1500);
  const r = await page.evaluate((sel) => [...document.querySelectorAll(sel)].map((el) => ({
    line: getComputedStyle(el).borderTopStyle, before: getComputedStyle(el, '::before').content,
  })), SEL);
  expect(r.length, 'presence control').toBeGreaterThan(0);
  for (const x of r) { expect(x.line).toBe('solid'); expect(x.before).toBe('none'); }
  await ctx.close();
});

/* THE LAUNCH SKIN: TWO BRANCHES, ONE RUNS (the chair's word of 02:06 UTC on 2026-12-19, (2)). Which one is read in Node
   from the build's own settings by the site's own switch (e2e/support/launchControls.js, launchControlsShown), never
   from the page. Where the build shows the launch controls, the paint guarantee runs as it stood before the re-point,
   letter for letter; where it hides them, their absence. So the paint guarantee returns by itself the day the controls
   are shown. */
const LAUNCH_SHOWN = launchControlsShownInBuild();

/* THE LAUNCH SKIN AS A BLOT (the owner's word of 2026-12-15, "also means the purple ones"; the chair's stop of 21:47
   UTC): with the late sheet applied, a pixel inside a letter of a launch-skin button is the letters' gold, not the
   ground's purple; the ground at the button's middle above its letters is the same purple as today's (the sheet
   refused); and the box is the same to the px. Pricing at 1,440, every launch-skin button in view. */
if (LAUNCH_SHOWN) test('the launch skin: its letters are painted above its ground, its ground the same purple, its box unmoved', async ({ browser }) => {
  const read = async (refuse) => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    if (refuse) await page.route(/blot[^/]*\.css/, (r) => r.abort());
    await page.goto('/pricing', { waitUntil: 'load', timeout: 45_000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForSelector('[data-skin="launch"]', { timeout: 30_000 });
    if (!refuse) await page.waitForFunction(() => getComputedStyle(document.querySelector('[data-skin="launch"]')).borderTopColor === 'rgba(0, 0, 0, 0)', null, { timeout: 30_000 });
    const el = page.locator('[data-skin="launch"]').first();
    await el.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    const geo = await el.evaluate((b) => {
      const t = [...b.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
      const range = document.createRange();
      range.setStart(t[0], 0); range.setEnd(t[t.length - 1], t[t.length - 1].textContent.length);
      const r = range.getBoundingClientRect(), bb = b.getBoundingClientRect();
      return { text: { x: r.left, y: r.top, w: r.width, h: r.height }, box: { x: bb.left, y: bb.top, w: bb.width, h: bb.height } };
    });
    const shot = await page.screenshot({ clip: { x: Math.floor(geo.box.x), y: Math.floor(geo.box.y), width: Math.ceil(geo.box.w), height: Math.ceil(geo.box.h) } });
    const px = await page.evaluate(async ({ png, geo }) => {
      const img = new Image(); img.src = `data:image/png;base64,${png}`; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const ox = Math.floor(geo.box.x), oy = Math.floor(geo.box.y);
      const at = (x, y) => [...g.getImageData(Math.round(x - ox), Math.round(y - oy), 1, 1).data].slice(0, 3);
      // gold in the letters' box: red and green high, blue lower (the letters' gradient runs gold-400 to gold-100)
      const d = g.getImageData(Math.round(geo.text.x - ox), Math.round(geo.text.y - oy), Math.max(1, Math.round(geo.text.w)), Math.max(1, Math.round(geo.text.h))).data;
      let gold = 0;
      for (let k = 0; k < d.length; k += 4) if (d[k] > 170 && d[k + 1] > 140 && d[k + 2] < d[k] - 30) gold++;
      // the ground at the middle, three px above the letters' box
      return { gold, middle: at(geo.box.x + geo.box.w / 2, geo.text.y - 3) };
    }, { png: shot.toString('base64'), geo });
    await ctx.close();
    return { ...geo, ...px };
  };
  const today = await read(true);
  const blot = await read(false);
  expect(today.gold, 'presence control: today\'s letters are gold').toBeGreaterThan(10);
  expect(blot.gold, 'the letters are painted above the blot\'s ground').toBeGreaterThan(today.gold * 0.8);
  for (let k = 0; k < 3; k++) expect(Math.abs(blot.middle[k] - today.middle[k]), `the ground's channel ${k} at the middle`).toBeLessThanOrEqual(3);
  for (const k of ['x', 'y', 'w', 'h']) expect(Math.abs(blot.box[k] - today.box[k]), `the box: ${k}`).toBeLessThanOrEqual(0.5);
});

/* THE LAUNCH SKIN AS A BLOT (the owner's word of 2026-12-15, "also means the purple ones"; the chair's stop of 21:47
   UTC), RE-POINTED BY THE OWNER'S ORDER OF 2026-12-18 ("For now we can hide the purple buttons because that's for launch";
   the chair's ruling of 00:08 UTC on 2026-12-19, (ii)): the site ships with the launch controls hidden, so the case reads the
   same place at the same width, Pricing at 1,440, the late sheet applied and refused, and holds that no launch-skin button is
   drawn there, anchored on the packs table and its rows, which are (a pill in a text cell is no button and stays). The skin's own drawing is held by the
   unit cases with the switch on (tests/components/buttonLaunchSkin.test.jsx). */
if (!LAUNCH_SHOWN) test('the launch skin, hidden until launch: Pricing at 1440 draws no launch-skin button, the late sheet applied or refused', async ({ browser }) => {
  const read = async (refuse) => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    if (refuse) await page.route(/blot[^/]*\.css/, (r) => r.abort());
    await page.goto('/pricing', { waitUntil: 'load', timeout: 45_000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForSelector('table.pr-packs tbody tr', { timeout: 30_000 });
    const out = await page.evaluate(() => ({
      rows: document.querySelectorAll('table.pr-packs tbody tr').length,
      skinned: document.querySelectorAll('[data-skin="launch"]').length,
    }));
    await ctx.close();
    return out;
  };
  for (const refuse of [true, false]) {
    const r = await read(refuse);
    expect(r.rows, `presence control (sheet ${refuse ? 'refused' : 'applied'}): the packs table is drawn`).toBeGreaterThan(0);
    expect(r.skinned, `no launch-skin button (sheet ${refuse ? 'refused' : 'applied'})`).toBe(0);
  }
});
