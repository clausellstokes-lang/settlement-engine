/**
 * e2e/dossier-ground.spec.js: NO LINE ROUND THE DOSSIER (the owner's word of 2026-12-14; the twentieth chair's T-30
 * point 3 (b) and (h); DOSSIER GROUND 1).
 *
 * A settlement's page stands on the site's wash: the dossier's paper dissolves into the picture at its sides and at
 * its foot, with no edge line and no card's edge. Read by PAINTED PIXELS, on the four faces that show a dossier (a
 * made settlement on Create, a saved settlement in the Library, a shared page, the players' link), at the desk's
 * width and a phone's, at rest, mid-page and at the page's foot: on no side does a run of the old edge line's colour
 * (#c8b89a, the card's one-pixel line) stand along the dossier's box. Red on the base, where the line stood on all
 * four sides.
 *
 * Each read carries its presence control: the box is found, and the stretch of each side read is long enough that a
 * line would have shown.
 */
import { test, expect } from '@playwright/test';
import sharp from 'sharp';
import { CONFIGURED_URL } from '../playwright.config.js';
import { makeSettlement, prepare, settle, ACTIONS } from './support/pageProof.js';

const LINE = [200, 184, 154];
const NEAR = 12;      // a channel within this of the line's own
const RUN = 24;       // a run this long, along a side, is a line
const FACES = [
  { id: 'made', path: '/create', action: 'forgeTown', server: 'e2e' },
  { id: 'saved', path: '/settlements/proof-save-1', who: 'free', seed: ['save'], server: 'e2e' },
  { id: 'shared', path: '/gallery/dunham', server: 'configured' },
  { id: 'party', path: '/gallery/party-dunham', server: 'configured' },
];
const WIDTHS = [1366, 390];

/** The dossier's box: the outermost ancestor of the tab panel painted the card's paper. */
function boxOf() {
  const panel = document.querySelector('[role="tabpanel"][id^="sf-panel-"]');
  let card = null;
  for (let e = panel?.parentElement; e && e !== document.body; e = e.parentElement) {
    if (getComputedStyle(e).backgroundColor === 'rgb(255, 251, 245)') card = e;
  }
  if (!card) return null;
  const r = card.getBoundingClientRect();
  const head = document.querySelector('.parchment-bg > header')?.getBoundingClientRect().bottom ?? 0;
  const foot = [...document.querySelectorAll('footer, nav')].map((n) => n.getBoundingClientRect())
    .filter((b) => b.top > innerHeight / 2 && b.top < innerHeight && b.width > innerWidth / 2).map((b) => b.top);
  return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, height: r.height, absTop: r.top + scrollY,
    clearTop: Math.ceil(head) + 2, clearBottom: Math.floor(Math.min(innerHeight, ...foot)) - 2, vh: innerHeight };
}

/** The longest run of the line's colour along each side of the box, read from the painted pixels: the box's edge pixel
 *  (where the line stood) and the pixel just outside it (an inner panel's own border lies further in and is not read). */
async function runsAt(page) {
  const b = await page.evaluate(boxOf);
  expect(b, 'presence control: the dossier is on the page').not.toBeNull();
  const png = await page.screenshot({ animations: 'disabled', caret: 'hide' });
  const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
  const at = (x, y) => { const i = (y * info.width + x) * info.channels; return [data[i], data[i + 1], data[i + 2]]; };
  const isLine = (c) => c.every((v, k) => Math.abs(v - LINE[k]) <= NEAR);
  const run = (cells) => { let best = 0, cur = 0; for (const c of cells) { cur = isLine(c) ? cur + 1 : 0; best = Math.max(best, cur); } return best; };
  const y0 = Math.max(0, Math.ceil(b.top), b.clearTop), y1 = Math.min(info.height - 1, Math.floor(b.bottom), b.clearBottom);
  const x0 = Math.max(0, Math.ceil(b.left)), x1 = Math.min(info.width - 1, Math.floor(b.right));
  const column = (x) => (x < 0 || x >= info.width ? [] : Array.from({ length: Math.max(0, y1 - y0) }, (_, k) => at(x, y0 + k)));
  const row = (y) => (y < 0 || y >= info.height ? [] : Array.from({ length: Math.max(0, x1 - x0) }, (_, k) => at(x0 + k, y)));
  const side = (cells) => Math.max(0, ...cells.map(run));
  const L = Math.round(b.left), R = Math.round(b.right), B = Math.round(b.bottom);
  const footSeen = B >= b.clearTop && B <= b.clearBottom;
  return {
    box: b, readY: y1 - y0, footSeen,
    left: side([L - 1, L].map(column)),
    right: side([R - 1, R].map(column)),
    foot: footSeen ? side([B - 1, B].map(row)) : 0,
  };
}

for (const face of FACES) {
  for (const width of WIDTHS) {
    test(`${face.id} at ${width}: no line of the old edge's colour round the dossier, at rest, mid-page and at the foot`, async ({ browser }) => {
      test.setTimeout(120_000);
      const ctx = await browser.newContext({ viewport: { width, height: width < 600 ? 844 : 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce', isMobile: width < 600, hasTouch: width < 600 });
      const page = await ctx.newPage();
      const st = await makeSettlement(process.cwd());
      await prepare(page, face, st, `${face.id}@${width}`);
      const base = face.server === 'configured' ? CONFIGURED_URL : '';
      await page.goto(base + face.path, { waitUntil: 'load', timeout: 45_000 });
      await settle(page);
      if (face.action) { await ACTIONS[face.action](page); await settle(page); }
      await page.locator('[role="tabpanel"][id^="sf-panel-"]').first().waitFor({ timeout: 30_000 });
      await settle(page);
      const first = await page.evaluate(boxOf);
      expect(first, 'presence control: the dossier is on the page').not.toBeNull();
      const stops = {
        rest: 0,
        mid: Math.max(0, Math.round(first.absTop + first.height / 2 - first.vh / 2)),
        foot: Math.max(0, Math.round(first.absTop + first.height - first.vh + 200)),
      };
      for (const [stop, y] of Object.entries(stops)) {
        await page.evaluate((yy) => window.scrollTo(0, yy), y);
        await settle(page);
        const r = await runsAt(page);
        // At rest a phone may show the page's head alone (the shared page's dossier starts below the window): that
        // stop then reads nothing, and mid-page and the foot carry the read.
        if (stop === 'rest' && r.box.top > r.box.clearBottom - RUN * 2) continue;
        expect(r.readY, `presence control (${stop}): a stretch of the sides long enough to show a line`).toBeGreaterThan(RUN * 2);
        if (stop === 'foot') expect(r.footSeen, 'presence control: the dossier\'s foot is in the window').toBe(true);
        expect([r.left, r.right, r.foot], `${face.id}@${width} ${stop}: the longest run of the line's colour on the left, the right and the foot`).toEqual([
          Math.min(r.left, RUN - 1), Math.min(r.right, RUN - 1), Math.min(r.foot, RUN - 1),
        ]);
      }
      await ctx.close();
    });
  }
}
