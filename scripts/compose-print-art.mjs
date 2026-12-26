/**
 * scripts/compose-print-art.mjs: THE PICTURES OF THE PRINTED DOSSIER, composed from paintings the site already has.
 *
 *   cover-<size>.jpg    six covers, one a settlement size: its painting (public/backgrounds/evolution-*) over the worn upper edge of a leaf
 *   title-<tab>.jpg     four title sheets: the drawn map (public/backgrounds/settlements.jpg) above and below, bare vellum between for the words
 *
 * The sheet they stand on is a leaf of scripts/gen-print-leaves.py; the worn edge is one of the site's own outlines (generate-wash-outlines.mjs).
 * Every painting used is a credited one: scripts/ai-media-provenance.json says whose, and THE CREDIT GOES WITH IT: each composed picture has its
 * own row there, naming the painting it is made from, and is stamped from that row by the committed injector. The paintings whose origin nobody
 * recorded (the register's "n/a" rows) are not to be used here.
 *
 * Usage:  node scripts/compose-print-art.mjs [--out <folder>] [--only <part of a name>]     (Chromium of Playwright draws, sharp encodes;
 * CHROMIUM=<path> names another browser)
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { params, svg } from './generate-wash-outlines.mjs';
import { buildXmpPacket, injectJpegXmp } from './inject-ai-provenance.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
/** An A4 sheet at 100 dots an inch, drawn at 1.6 of that: 1323 x 1870 dots. */
const SHEET = { w: 827, h: 1169, scale: 1.6 };

/** The six covers, each from the painting of its size. The six show one place as it grows, so one window serves them all. */
export const COVERS = Object.freeze({
  thorp: { from: 'evolution-1-thorp.jpg' },
  hamlet: { from: 'evolution-2-hamlet.jpg' },
  village: { from: 'evolution-3-village.jpg' },
  town: { from: 'evolution-4-town.jpg' },
  city: { from: 'evolution-5-city.jpg' },
  metropolis: { from: 'evolution-6-metropolis.jpg' },
});
/** The four title sheets: where the bare middle begins, and which pieces of the map lie above and below it. */
export const TITLES = Object.freeze({
  summary: { top: 330, above: '60% 22%', below: '8% 62%', leaf: 'hair-1' },
  systems: { top: 285, above: '22% 60%', below: '70% 88%', leaf: 'hair-1' },
  world: { top: 285, above: '86% 30%', below: '30% 92%', leaf: 'hair-2' },
  notes: { top: 360, above: '4% 84%', below: '90% 60%', leaf: 'hair-2' },
});

const picture = (rel) => `url(data:image/jpeg;base64,${readFileSync(join(ROOT, rel)).toString('base64')})`;
const outline = (name, shape) => {
  const u = `url('data:image/svg+xml,${encodeURIComponent(svg(params(name, { slope: 0.7, amp: 0.9, f: 0.0075, oct: 2, ...shape }))).replace(/'/g, '%27')}')`;
  return `-webkit-mask:${u} 0 0/100% 100% no-repeat;mask:${u} 0 0/100% 100% no-repeat;`;
};
/** Bare vellum with worn edges, lying from `y` down over what is painted above it, its texture in line with the sheet's own. */
const vellum = (y, height, mask) => `<div class="p" style="background-position:140px -${y}px;left:-140px;top:${y}px;width:1107px;height:${height}px;${mask}"></div>`;

const WINDOW = '74% 0/1190px auto no-repeat';
function cover({ from }) {
  return { leaf: 'hair-2', html: `<div class="b"></div><div style="position:absolute;left:0;top:0;width:${SHEET.w}px;height:660px;background:${picture(`public/backgrounds/${from}`)} ${WINDOW}"></div>${
    vellum(548, 900, outline('pdf-cover-1', { head: [64, 76], side: [60, 70], foot: [60, 70], f: 0.0062 }))}` };
}
function title(tab, { top, above, below, leaf }) {
  const map = (edge, at) => `<div style="position:absolute;left:0;right:0;${edge}:0;height:${top + 130}px;opacity:.60;background:${picture('public/backgrounds/settlements.jpg')} ${at}/1500px auto no-repeat"></div>`;
  return { leaf, html: `<div class="b"></div>${map('top', above)}${map('bottom', below)}${
    vellum(top - 40, SHEET.h - 2 * (top - 40), outline(`pdf-title-${tab}`, { head: [58, 70], side: [60, 70], foot: [58, 70], f: 0.0068 }))}` };
}
const css = (leaf) => `:root{--leaf:${picture(`public/print/leaf-${leaf}.jpg`)}}body{margin:0;overflow:hidden;position:relative;height:100vh}`
  + `.p,.b{position:absolute;background-image:var(--leaf);background-size:${SHEET.w}px ${SHEET.h}px;background-repeat:no-repeat;background-color:#F5EBD3}.b{inset:0}`;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const asked = (flag) => { const i = process.argv.indexOf(flag); return i > 0 ? process.argv[i + 1] : null; };
  const out = asked('--out') ? resolve(asked('--out')) : join(ROOT, 'public/print'); const only = asked('--only') || '';
  const { default: sharp } = await import('sharp');
  const { chromium } = createRequire(import.meta.url)('playwright');
  const register = JSON.parse(readFileSync(join(ROOT, 'scripts/ai-media-provenance.json'), 'utf8'));
  const jobs = [
    ...Object.entries(COVERS).map(([size, c]) => [`cover-${size}.jpg`, cover(c)]),
    ...Object.entries(TITLES).map(([tab, t]) => [`title-${tab}.jpg`, title(tab, t)]),
  ].filter(([name]) => name.includes(only));
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  try {
    const context = await browser.newContext({ viewport: { width: SHEET.w, height: SHEET.h }, deviceScaleFactor: SHEET.scale });
    for (const [name, { leaf, html }] of jobs) {
      const page = await context.newPage();
      await page.setContent(`<!doctype html><style>${css(leaf)}</style>${html}`);
      await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(500);
      const drawn = await page.screenshot({ type: 'png' }); await page.close();
      // plain, not progressive: every reader of a PDF draws it
      const jpeg = await sharp(drawn).keepMetadata().jpeg({ quality: 80, progressive: false, trellisQuantisation: true, overshootDeringing: true, quantisationTable: 3 }).toBuffer();
      const row = register.assets[`public/print/${name}`];
      if (!row) process.stdout.write(`${name}: no row in the register yet, so no credit was written\n`);
      const done = row ? injectJpegXmp(jpeg, buildXmpPacket(`public/print/${name}`, row)) : jpeg;
      writeFileSync(join(out, name), done);
      process.stdout.write(`${name} ${done.length} B\n`);
    }
  } finally { await browser.close(); }
}
