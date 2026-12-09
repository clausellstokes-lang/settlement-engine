#!/usr/bin/env node
/**
 * modalFrame.mjs: THE SIGN-IN POP-UP'S FRAME, EQUAL OR NOT (SITE-PAGE SIGNIN 7, unit 1).
 *
 * The chair's ruling: the dialog's band (its dark strip with the title and the close control), its outline and its
 * width are the dialog's frame and do not move; the panel inside may. The proof tool compares the whole frame, panel
 * included, so it cannot say this alone. This tool opens the dialog on two builds (the header's "Sign In" over
 * /create, as the proof tool and the field table do), at 1440 x 900 and 390 x 844, and compares ONLY the frame:
 *   - the dialog's box: its left edge and its width (its top follows its height, which the panel sets: reported);
 *   - THE BAND: the crop of the band's own box (the title's strip, full width of the dialog), pixel for pixel;
 *   - THE OUTLINE: the dialog's 1 px edge, as four strips of the dialog's own picture (the top row, the left and right
 *     columns over the shorter of the two heights, the bottom row), pixel for pixel.
 * Each crop is taken relative to its own box, so a frame drawn the same at another height compares equal; each build
 * is taken at a viewport height that sets its centred dialog on a whole pixel: A at 900 or 901 (844 or 845), B at the
 * height that puts its dialog's top on A's (said in the run, with each dialog's exact top and height).
 * The sign-in service is answered by a refusal; nothing leaves the machine; motion is reduced.
 *
 * RUN: node modalFrame.mjs --a <configured dist> --b <configured dist> [--plant] [--out <dir>]
 *   exit 0 when the frame is equal at both widths, 1 when not (each difference named). --plant restyles the band's
 *   title in B (a letter spacing), so the band must differ: the negative control. --out keeps the crops as PNGs.
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync, mkdirSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const sharp = require('sharp');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const has = (k) => args.includes(`--${k}`);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const SIZES = [[1440, 900], [390, 844]];
const REFUSE = { status: 400, contentType: 'application/json', body: JSON.stringify({ code: 'invalid_credentials', msg: 'Invalid login credentials' }) };
const PLANT = '#auth-modal-title { letter-spacing: 1px !important; }';
// On a phone the dialog's left edge sits on a half pixel (90% of 390 is 351: left 19.5, today as rebuilt), so its 1 px
// outline blends with the dimmed page behind it, which differs with the viewport's height. The backdrop is made one flat
// colour in BOTH builds alike (only what lies outside the dialog), so the edge blends with the same thing in each.
const FLAT = '.oc-m-warmdim { background: rgb(0, 0, 0) !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }';

function serve(dir) {
  return new Promise((ok) => {
    const s = createServer((req, res) => {
      const p = decodeURIComponent(req.url.split('?')[0]);
      let f = join(dir, p);
      if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
      if (!existsSync(f)) f = join(dir, 'index.html');
      res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' });
      createReadStream(f).pipe(res);
    });
    s.listen(0, () => ok(s));
  });
}

async function frameOf(browser, dist, [w, h], plant, atTop) {
  const s = await serve(resolve(dist));
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  await ctx.route((u) => !/^https?:\/\/(localhost|127\.0\.0\.1)/.test(u.toString()),
    (r) => (r.request().method() === 'POST' ? r.fulfill(REFUSE) : r.fulfill({ status: 200, contentType: 'application/json', body: '{}' })));
  const p = await ctx.newPage();
  await p.goto(`http://localhost:${s.address().port}/create`);
  await p.waitForLoadState('networkidle').catch(() => {});
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(600);
  await p.getByRole('button', { name: /^Sign[\s-]?In$/i }).first().click({ timeout: 8000 });
  await p.waitForSelector('[role=dialog]');
  await p.waitForTimeout(800);
  // The dialog is centred in the viewport: where the viewport's height less the dialog's is odd, the dialog sits on a
  // half pixel and every edge and gradient row is antialiased differently. The panel sets that height, so each build is
  // taken at the viewport height (h or h + 1) that lands its dialog on a whole pixel; the height used is reported.
  const dh = await p.evaluate(() => document.querySelector('[role=dialog]').getBoundingClientRect().height);
  // B is then taken with its dialog's top at A's very pixel (viewport 2 x A's top + B's height), so the frame's every
  // pixel sits at the same place on the screen (a gradient's dither follows the screen's pixel grid).
  const vh = atTop != null ? 2 * atTop + Math.round(dh) : ((h - Math.round(dh)) % 2 ? h + 1 : h);
  if (vh !== h) { await p.setViewportSize({ width: w, height: vh }); await p.waitForTimeout(400); }
  await p.addStyleTag({ content: FLAT });
  if (plant) { await p.addStyleTag({ content: PLANT }); }
  await p.waitForTimeout(200);
  await p.mouse.move(0, 0);
  const box = await p.evaluate(() => {
    const d = document.querySelector('[role=dialog]').getBoundingClientRect();
    const b = document.querySelector('#auth-modal-title').parentElement.getBoundingClientRect();
    const r = (x) => ({ x: Math.round(x.left), y: Math.round(x.top), w: Math.round(x.width), h: Math.round(x.height) });
    return { dialog: r(d), band: r(b), exact: [d.top, d.height] };
  });
  box.viewport = `${w} x ${vh}`;
  const shot = await p.locator('[role=dialog]').screenshot({ animations: 'disabled', caret: 'hide' });
  await ctx.close(); s.close();
  const { data, info } = await sharp(shot).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { box, png: shot, img: { data, w: info.width, h: info.height } };
}

/** The pixels of a rectangle of an RGBA image, as one buffer. */
function crop({ data, w }, x0, y0, cw, ch) {
  const out = Buffer.alloc(cw * ch * 4);
  for (let y = 0; y < ch; y++) data.copy(out, y * cw * 4, ((y0 + y) * w + x0) * 4, ((y0 + y) * w + x0 + cw) * 4);
  return out;
}
const differing = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2] || a[i + 3] !== b[i + 3]) n++; return n; };

const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const out = opt('out'); if (out) mkdirSync(resolve(out), { recursive: true });
const fails = [];
for (const size of SIZES) {
  const A = await frameOf(browser, opt('a'), size, false);
  const B = await frameOf(browser, opt('b'), size, has('plant'), A.box.dialog.y);
  const tag = `${size[0]}`;
  console.log(`${tag}: viewport A ${A.box.viewport}, B ${B.box.viewport}; dialog top and height A ${A.box.exact}, B ${B.box.exact}`);
  console.log(`  dialog A ${JSON.stringify(A.box.dialog)} B ${JSON.stringify(B.box.dialog)}; band A ${JSON.stringify(A.box.band)} B ${JSON.stringify(B.box.band)}`);
  if (A.box.dialog.x !== B.box.dialog.x || A.box.dialog.w !== B.box.dialog.w) fails.push(`${tag}: the dialog's left or width moved`);
  if (A.box.band.w !== B.box.band.w || A.box.band.h !== B.box.band.h || A.box.band.x - A.box.dialog.x !== B.box.band.x - B.box.dialog.x
    || A.box.band.y - A.box.dialog.y !== B.box.band.y - B.box.dialog.y) fails.push(`${tag}: the band's box moved within the dialog`);
  const W = Math.min(A.img.w, B.img.w); const H = Math.min(A.img.h, B.img.h);
  const by = A.box.band.y - A.box.dialog.y; const bh = Math.min(A.box.band.h, B.box.band.h);
  const parts = {
    band: [0, by, W, bh],
    'outline top': [0, 0, W, 1],
    'outline left': [0, 0, 1, H],
    'outline right': [W - 1, 0, 1, H],
  };
  for (const [name, [x, y, cw, ch]] of Object.entries(parts)) {
    const n = differing(crop(A.img, x, y, cw, ch), crop(B.img, x, y, cw, ch));
    console.log(`  ${name} (x ${x}, y ${y}, ${cw} x ${ch} of the dialog's picture): ${n} pixels differ`);
    if (n) fails.push(`${tag}: ${name}: ${n} pixels differ`);
  }
  const nb = differing(crop(A.img, 0, A.img.h - 1, W, 1), crop(B.img, 0, B.img.h - 1, W, 1));
  console.log(`  outline bottom (the last row of each, ${W} x 1): ${nb} pixels differ`);
  if (nb) fails.push(`${tag}: outline bottom: ${nb} pixels differ`);
  if (out) { writeFileSync(join(resolve(out), `dialog-a-${tag}.png`), A.png); writeFileSync(join(resolve(out), `dialog-b-${tag}.png`), B.png); }
}
await browser.close();
if (fails.length) { console.log(`DIFFERS (${fails.length})`); fails.forEach((f) => console.log(`  ${f}`)); process.exit(1); }
console.log('EQUAL: the dialog\'s frame (its left and width, the band, the outline) at 1440 and 390');
