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
import { makeSettlement, prepare, settle, atRest, ACTIONS } from './support/pageProof.js';
import { SETTINGS } from '../scripts/generate-wash-outlines.mjs';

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

/** The dossier's box: the card that holds the tab panel (its own class; its paper is the page's, ONE PAPER below). */
function boxOf() {
  const panel = document.querySelector('[role="tabpanel"][id^="sf-panel-"]');
  const card = panel?.closest('.dossier-ground');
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
      await atRest(page);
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

/* ONE PAPER, TO THE LAST PIXEL (the twentieth chair's T-34 point 5 (b) and (e); DOSSIER GROUND 2). On a settlement's
   page the paper past the box, the card's own ground and the tab panel's ground are ONE colour, the look's page paper,
   read from its token (--sem-page-bg). Read by PAINTED PIXELS on a made page, at the desk's width and a phone's: across
   the box's edge at three heights on each side (two pixels outside, the edge pixel, two inside) and across its foot at
   three places, at rest and at the page's foot; and down the ground under a short tab's last line (the Outlook). A pixel
   is read only where nothing but the ground stands on it (a hit test: inside, the card or an ancestor of the tab panel;
   outside, an ancestor of the card), and each read carries its presence control. Red on the base, where the card's old
   paper and the panel's third near-white showed. AND A FOURTH HEIGHT (unit 3, the side bands whole from the box's top):
   at rest, ten pixels under the dark bar's foot, on each side (at the desk, ten under the dark's wandering foot's band,
   which runs `below` px under the bar's foot: DOSSIER GROUND 7, unit C2). */
const ONE = 1;        // a channel within this of the token's own
/* RE-AIMED (PAPER 7, (3b); the twenty-third chair's ruling of 16:44 UTC on 2026-12-19, Z-31 point 4): the page's paper carries the
   parchment's grain (PAPER 6, (3)), so it is no longer one flat tone. A pixel is read against THE PAPER AT THE SAME SPOT: the same
   pixel shot with the page's paper layer alone (every other box hidden and the card's own ground taken off, on black), within ONE
   as before, so a ground of the card's own over the layer is read as before; and that paper itself is
   the look's page paper, within the grain's own measured spread of the token: below it by at most these levels a channel (red,
   green, blue), and above it by at most ONE. MEASURED by PAPER 7 on the grain's build (`51b89b481263`), the paper layer alone
   inside the card, made and saved pages at 1440 and 390, at rest and 1,200 px down: the token 251,245,230; the lowest pixel
   236,228,211 on every face; the highest the token itself. SET ANEW (the vellum, 2026-12-26): the paper is a sheet of vellum, its own
   colour (`--skin`, read on the card) with lighter and darker marks over it. MEASURED on both sides of the skin, every pixel of the tiles
   laid over one another: at most these levels under the skin's colour, and at most LIFT over it. */
const GRAIN = [21, 29, 43];
const LIFT = [8, 15, 30];
const PAPER_ONLY = `body { background: #000 !important; } body * { visibility: hidden !important; }
  .dossier-ground { visibility: visible !important; background: none !important; }`;
function groundAt() {
  const panel = document.querySelector('[role="tabpanel"][id^="sf-panel-"]');
  const card = panel?.closest('.dossier-ground');
  if (!card) return null;
  const hex = getComputedStyle(card).getPropertyValue('--sem-page-bg').trim().replace('#', '');
  const tone = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const r = card.getBoundingClientRect();
  const head = document.querySelector('.parchment-bg > header')?.getBoundingClientRect().bottom ?? 0;
  const foot = [...document.querySelectorAll('footer, nav')].map((n) => n.getBoundingClientRect())
    .filter((b) => b.top > innerHeight / 2 && b.top < innerHeight && b.width > innerWidth / 2).map((b) => b.top);
  // below the site's header and any bar pinned over the page, with room for a pinned bar's shadow, and below the head's
  // soft corners (unit 3's)
  const pinned = [...document.querySelectorAll('body *')].filter((e) => /fixed|sticky/.test(getComputedStyle(e).position))
    .map((e) => e.getBoundingClientRect()).filter((b) => b.top < innerHeight / 2 && b.bottom > 0 && b.width > innerWidth / 2).map((b) => b.bottom);
  const clearTop = Math.max(Math.ceil(head) + 2, Math.ceil(Math.max(0, ...pinned)) + 16, Math.ceil(r.top) + 72);
  const clearBottom = Math.floor(Math.min(innerHeight, ...foot)) - 2;
  // nothing but ground on the pixel: every element from the hit up to the card either holds the tab panel (the ground
  // read) or paints nothing of its own there (no background, no border, no shadow, no text of its own)
  const bare = (e) => {
    const cs = getComputedStyle(e);
    const clear = (c) => c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c);
    const noEdge = ['Top', 'Right', 'Bottom', 'Left'].every((k) => parseFloat(cs[`border${k}Width`]) === 0 || clear(cs[`border${k}Color`]));
    const noText = ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    return clear(cs.backgroundColor) && cs.backgroundImage === 'none' && cs.boxShadow === 'none' && noEdge && noText;
  };
  // an element that holds the panel is ground, but not on its own painted border
  const onEdge = (e, px, py) => {
    const cs = getComputedStyle(e), b = e.getBoundingClientRect();
    const w = (k) => (/rgba\(.*,\s*0\)$|transparent/.test(cs[`border${k}Color`]) ? 0 : parseFloat(cs[`border${k}Width`]) || 0);
    return px < b.left + w('Left') || px > b.right - w('Right') || py < b.top + w('Top') || py > b.bottom - w('Bottom');
  };
  // hit tests at the pixel's centre, as it is painted
  const inside = (x, y) => {
    const px = x + 0.5, py = y + 0.5, hit = document.elementFromPoint(px, py);
    if (!hit || !card.contains(hit)) return false;
    for (let e = hit; e && e !== card; e = e.parentElement) if (e.contains(panel) ? onEdge(e, px, py) : !bare(e)) return false;
    return true;
  };
  // (outside, a hit one pixel past the box can still name the card, so the hit is taken two and three out)
  const outside = (x, y) => { const e = document.elementFromPoint(x + 0.5, y + 0.5); return !!e && e.contains(card) && e !== card; };
  // the box's pixels: L its first column, R and B the first column and row past it (a fractional edge stays in the box)
  // RE-AIMED 2026-12-25 (the owner: "the bottom of the paper should only be as low as the text"): at the desk the paper's torn foot begins
  // inside the card's own foot room (`--foot-lap` of it, siteWash.css), so the paper is whole down to B, where its foot band begins, and no
  // further; it was the card's own foot, and still is at a phone's width, which has no lap.
  const lap = parseFloat(getComputedStyle(card).getPropertyValue('--foot-lap')) || 0;
  const L = Math.floor(r.left), R = Math.ceil(r.right), B = Math.floor(r.bottom - lap) + (lap ? 0 : 1);
  const pick = (list) => (list.length < 3 ? list : [list[0], list[Math.floor(list.length / 2)], list[list.length - 1]]);
  const ys = (lo, hi) => { const a = []; for (let y = lo; y <= hi; y += 4) a.push(y); return a; };
  const left = pick(ys(clearTop, Math.min(B - 4, clearBottom)).filter((y) => inside(L + 1, y) && inside(L + 2, y) && outside(L - 2, y) && outside(L - 3, y)));
  const right = pick(ys(clearTop, Math.min(B - 4, clearBottom)).filter((y) => inside(R - 2, y) && inside(R - 3, y) && outside(R + 1, y) && outside(R + 2, y)));
  const xs = []; for (let x = L + 8; x <= R - 8; x += 8) xs.push(x);
  const footSeen = B - 3 >= clearTop && B + 2 <= clearBottom;
  const footXs = footSeen ? pick(xs.filter((x) => inside(x, B - 3) && inside(x, B - 2) && (lap ? inside(x, B + 1) && inside(x, B + 2) : outside(x, B + 1) && outside(x, B + 2)))) : [];
  // under the tab's last line: the lowest painted leaf inside the panel, then the ground down to the box's foot
  let last = 0;
  panel.querySelectorAll('*').forEach((e) => { const b = e.getBoundingClientRect(); if (b.height && !e.children.length) last = Math.max(last, b.bottom); });
  const under = [];
  const columns = xs.filter((x) => x >= L + 40 && x <= R - 40); // every eighth column (it was three): a few rows are left under the line, and a line would run along them
  for (const x of columns) {
    for (let y = Math.ceil(last) + 2; y <= Math.min(B - 1, clearBottom); y += 1) if (inside(x, y)) under.push([x, y]);
  }
  // THE GROUND THE PAGE ITSELF HAS UNDER THAT LINE (the chair's word of 20:22 UTC on 2026-12-18), from the page's own boxes:
  // below the last line (and the read's own 2 px), below the foot of the tab's own painted page (a box of the panel that paints:
  // the Outlook's page since it was drawn), down to the paper's whole foot or the window's clear foot; the same columns
  let painted = 0;
  panel.querySelectorAll('*').forEach((e) => { const b = e.getBoundingClientRect(); if (b.height && b.bottom > last && !bare(e)) painted = Math.max(painted, b.bottom); });
  const underFrom = Math.max(Math.ceil(last) + 2, Math.ceil(painted));
  const underWant = columns.length * Math.max(0, Math.min(B - 1, clearBottom) - underFrom + 1);
  // THE FOURTH HEIGHT (unit 3; T-34 point 5 (b)): ten pixels under the dark bar's foot (found from the painted pixels,
  // readOnePaper), the band beside the box read where nothing else stands on it.
  window.__oneSide = (y4) => ({
    left: [outside(L - 2, y4) && outside(L - 3, y4), inside(L + 1, y4) && inside(L + 2, y4)],
    right: [outside(R + 1, y4) && outside(R + 2, y4), inside(R - 2, y4) && inside(R - 3, y4)],
  });
  return { tone, columns: columns.length, L, R, B, left, right, footXs, footSeen, under, underWant, last: Math.round(last), top: Math.round(r.top) };
}

async function readOnePaper(page) {
  await atRest(page);
  const g = await page.evaluate(groundAt);
  expect(g, 'presence control: the dossier is on the page').not.toBeNull();
  const png = await page.screenshot({ animations: 'disabled', caret: 'hide' });
  const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
  const at = (x, y) => { const i = (y * info.width + x) * info.channels; return [data[i], data[i + 1], data[i + 2]]; };
  // the page's paper layer alone, at the same scroll (RE-AIMED, PAPER 7, (3b): the read was `c` within ONE of the token)
  const alone = await page.addStyleTag({ content: PAPER_ONLY });
  const paperPng = await page.screenshot({ animations: 'disabled', caret: 'hide' });
  await alone.evaluate((n) => n.remove());
  const paperRaw = await sharp(paperPng).raw().toBuffer({ resolveWithObject: true });
  const paperAt = (x, y) => { const i = (y * paperRaw.info.width + x) * paperRaw.info.channels; return [paperRaw.data[i], paperRaw.data[i + 1], paperRaw.data[i + 2]]; };
  const off = (x, y) => {
    const c = at(x, y), p = paperAt(x, y);
    const same = c.every((v, k) => Math.abs(v - p[k]) <= ONE);
    const paper = p.every((v, k) => v >= g.tone[k] - GRAIN[k] - ONE && v <= g.tone[k] + LIFT[k] + ONE);
    return same && paper ? null : `(${x},${y}) ${c.join(',')} on paper ${p.join(',')}`;
  };
  // the dark bar's foot: down the two columns three pixels inside the box's sides, from 150 above the box's top, the end
  // of the first run of twenty rows or more dark in both (a made draft's bar stands above the box, a saved or shared
  // page's inside its top; the bar runs the box's width, a dark part of the picture does not)
  const dark = (c) => c[0] + c[1] + c[2] < 200;
  let barFoot = null;
  for (let y = Math.max(0, g.top - 150), run = 0; y < Math.min(info.height, g.top + 200); y++) {
    if (dark(at(g.L + 3, y)) && dark(at(g.R - 4, y))) run += 1; else if (run >= 20) { barFoot = y; break; } else run = 0;
  }
  // where the painted run is found, the foot read is the bar's own box's (DOSSIER GROUND 5: the bar's dark melts across
  // its foot, so the painted dark ends a little before the box does)
  if (barFoot != null) barFoot = Math.round(await page.evaluate(() => document.querySelector('[data-dark-bar]').getBoundingClientRect().bottom));
  // ten pixels under where the paper's sides begin: at the desk the dark's wandering foot runs `below` px under the bar's
  // foot first (DOSSIER GROUND 7, unit C2); on a phone, as before, ten under the bar's foot
  const y4 = barFoot == null ? null : barFoot + 10 + (info.width > 600 ? SETTINGS.dossier.darkFoot.below : 0);
  const fourth = y4 == null || y4 >= info.height ? null : { y: y4, ...(await page.evaluate((yy) => window.__oneSide(yy), y4)) };
  const misses = (cells) => { const m = cells.map(([x, y]) => off(x, y)).filter(Boolean); return m.length ? [`${m.length} of ${cells.length} off`, ...m.slice(0, 6)] : []; };
  return {
    g,
    sides: misses([
      ...g.left.flatMap((y) => [-2, -1, 0, 1, 2].map((d) => [g.L + d, y])),
      ...g.right.flatMap((y) => [-3, -2, -1, 0, 1].map((d) => [g.R + d, y])),
    ]),
    foot: misses(g.footXs.flatMap((x) => [-3, -2, -1, 0, 1].map((d) => [x, g.B + d]))),
    under: misses(g.under),
    // the fourth height: two pixels outside and the edge pixel on each side, and two inside where the ground shows there
    fourth: fourth && misses([
      ...(fourth.left[0] ? [-2, -1, 0, ...(fourth.left[1] ? [1, 2] : [])].map((d) => [g.L + d, fourth.y]) : []),
      ...(fourth.right[0] ? [...(fourth.right[1] ? [-3, -2] : []), -1, 0, 1].map((d) => [g.R + d, fourth.y]) : []),
    ]),
    fourthAt: fourth,
  };
}

async function madePage(browser, width) {
  const ctx = await browser.newContext({ viewport: { width, height: width < 600 ? 844 : 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce', isMobile: width < 600, hasTouch: width < 600 });
  const page = await ctx.newPage();
  const face = FACES[0];
  const st = await makeSettlement(process.cwd());
  await prepare(page, face, st, `one-paper@${width}`);
  await page.goto(face.path, { waitUntil: 'load', timeout: 45_000 });
  await settle(page);
  await ACTIONS[face.action](page);
  await settle(page);
  await page.locator('[role="tabpanel"][id^="sf-panel-"]').first().waitFor({ timeout: 30_000 });
  await settle(page);
  // RE-AIMED (CURES BROWSER 2): the bookmarks' box stands in the margin beside the dossier at the desk, over the paper's band on
  // the left (its own part, read by its own specs: dossier-bookmarks-box, box-action-lines); the paper under it is read with
  // the box out of sight, so the left band is read where it stood unread before (nothing of the paper changes)
  await page.addStyleTag({ content: 'aside.lk-dr { visibility: hidden !important; }' });
  // RE-AIMED (PAPER 7, (3b)): the strips pinned at the window's foot (the site's footer at the desk, the phone's bar) paint past their
  // own box's top (the footer's head dissolving upward through `--wash-strip`, the phone bar's shade), over the paper the read takes
  // up to their box's top; since the grain made the card's inner grounds give way (PAPER 6, (3)), the read reaches those pixels. They
  // are their own parts, read by their own specs (footer-strip-fade); the paper under their reach is read with them out of sight,
  // as the box above (nothing of the paper changes)
  await page.addStyleTag({ content: '.page-wash > footer, nav[data-sf-bottom-nav] { visibility: hidden !important; }' });
  return { ctx, page };
}

for (const width of [1440, 390]) {
  test(`made at ${width}: one paper across the box's edge (sides and foot) and under a short tab's last line`, async ({ browser }) => {
    test.setTimeout(120_000);
    const { ctx, page } = await madePage(browser, width);
    // Every stop reads the ground wherever it shows at the box's edge (a tab's own box that reaches the edge hides it,
    // and is not read). The Overview at rest, then at its foot:
    const rest = await readOnePaper(page);
    expect(rest.sides, `${width} the Overview at rest: pixels across the box's sides off the page's paper`).toEqual([]);
    expect(rest.fourthAt, 'presence control: the dark bar\'s foot is found').not.toBeNull();
    expect([rest.fourthAt.left[0], rest.fourthAt.right[0]], 'presence control: nothing but the band beside the box at the fourth height').toEqual([true, true]);
    expect(rest.fourth, `${width} at rest, ten pixels under the dark bar's foot: pixels across the box's sides off the page's paper`).toEqual([]);
    const toFoot = async () => {
      const y = await page.evaluate(() => { const r = document.querySelector('.dossier-ground').getBoundingClientRect(); return Math.round(r.bottom + scrollY - innerHeight * 0.6); });
      await page.evaluate((yy) => window.scrollTo(0, yy), Math.max(0, y));
      await settle(page);
    };
    await toFoot();
    const foot = await readOnePaper(page);
    expect([...foot.sides, ...foot.foot], `${width} the Overview at its foot: pixels across the box's sides and foot off the page's paper`).toEqual([]);
    // a short tab, the Outlook, its foot in the window: the ground stands bare under its last line, so here every read
    // carries its presence control (three heights a side, three places across the foot, the stretch under the line)
    await page.evaluate(() => window.scrollTo(0, 0));
    await settle(page);
    await page.getByRole('tab', { name: /^Systems$/ }).first().click();
    await settle(page);
    await page.getByRole('tab', { name: /^Outlook$/ }).first().click();
    await settle(page);
    await toFoot();
    const shortTab = await readOnePaper(page);
    expect(shortTab.g.left.length, 'presence control: three heights read on the left').toBe(3);
    expect(shortTab.g.right.length, 'presence control: three heights read on the right').toBe(3);
    expect(shortTab.g.footXs.length, 'presence control: three places read across the foot').toBe(3);
    // RE-AIMED (CURES BROWSER 2, the chair's word of 20:22 UTC on 2026-12-18; it was "more than 150"): (a) the read covers all the
    // ground the page has under that line, to a pixel a column; (b) it is long enough to show a line by the file's own measure
    expect(Math.abs(shortTab.g.under.length - shortTab.g.underWant), `presence control (a): the stretch read (${shortTab.g.under.length}) is all the ground under the short tab's last line (${shortTab.g.underWant})`).toBeLessThanOrEqual(shortTab.g.columns);
    expect(shortTab.g.under.length, 'presence control (b): the stretch under the short tab\'s last line is long enough to show a line').toBeGreaterThan(RUN * 2);
    expect(shortTab.under, `${width} the Outlook: pixels under its last line off the page's paper`).toEqual([]);
    expect([...shortTab.sides, ...shortTab.foot], `${width} the Outlook: pixels across the box's sides and foot off the page's paper`).toEqual([]);
    await ctx.close();
  });
}

/* THE PAPER IS DRAWN AT A FIXED SIZE WHATEVER THE PAGE'S HEIGHT (the twentieth chair's T-43 point 2 (c); DOSSIER GROUND
   3). The paper's image is one fixed box; the card's border image repeats its middle slices down the sides. Read on a
   saved born city (its Services, about seven screens tall, and its Outlook, one): (1) THE SAME IMAGE: the two cards take
   the same image, and the browser reads its own size as the fixed numbers it declares, whatever the card's height (an
   image sized to the card has none); (2) NO SEAM: across one place where the repeated slice meets itself, on each side,
   by PAINTED PIXELS over a flat ground put under the page for the read (the picture's own detail would hide the
   band's), the change from row to row across the seam is no greater than the band's own change from row to row about
   it. Red on the base, where the image took the card's size.
   RE-AIMED (190c60ce7d, PAPER 4 unit (5)): old, the card's border image, one box whose middle slices repeat; new, the paper is
   a layer of its own cut by strips, so each side's strip is read: one fixed length, repeated down the side with no seam. */
const SEAM_ROWS = 2;      // rows either side of the seam's place read as the seam
const SEAM_NEAR = [6, 40]; // the band's own rows about it, read as its own change
const SEAM_SLACK = 6;     // a channel's step allowed beyond the band's own
async function paperImage(page) {
  return page.evaluate(async () => {
    const card = document.querySelector('[role="tabpanel"][id^="sf-panel-"]')?.closest('.dossier-ground');
    if (!card) return null;
    // the paper's own layer (the card's ::after), cut by the four strips: its second mask is the left side's, its third the right's
    const cs = getComputedStyle(card, '::after');
    const urls = [...cs.maskImage.matchAll(/url\("([^"]*)"\)/g)].map((m) => m[1]);
    const at = (list, i) => list.split(',')[i].trim().split(/\s+/).map((x) => parseFloat(x));
    const r = card.getBoundingClientRect();
    const place = (card.closest('.lk-sheet-place') || card.parentElement).getBoundingClientRect();
    const side = async (i) => {
      const url = urls[i - 1];
      const head = /^<svg [^>]*>/.exec(decodeURIComponent((url || '').replace(/^data:image\/svg\+xml,/, '')))?.[0] ?? '';
      const num = (k) => { const m = new RegExp(` ${k}="(\\d+)"`).exec(head); return m ? +m[1] : null; };
      const natural = url ? await new Promise((res) => { const im = new Image(); im.onload = () => res([im.naturalWidth, im.naturalHeight]); im.onerror = () => res(null); im.src = url; }) : null;
      return { src: url, declared: [num('width'), num('height')], natural, band: at(cs.maskSize, i)[0], tile: at(cs.maskSize, i)[1], from: at(cs.maskPosition, i)[1], repeat: cs.maskRepeat.split(',')[i].trim() };
    };
    return { left: await side(1), right: await side(2), layerTop: place.top + scrollY + parseFloat(cs.top), layerH: parseFloat(cs.height), cardH: r.height, L: Math.floor(r.left), R: Math.ceil(r.right) };
  });
}
test('saved city at 1440: one fixed paper image for a short card and a long one, repeated down the sides with no seam', async ({ browser }) => {
  test.setTimeout(180_000);
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const fx = await import('../scripts/generate-landing-fixture.mjs');
  const st = JSON.parse(JSON.stringify(fx.birthOnTheButtonsRoad(fx.forgeConfigFor('city'), 'proof-guard-1')));
  await prepare(page, FACES[1], st, 'fixed-paper@1440');
  await page.goto(FACES[1].path, { waitUntil: 'load', timeout: 45_000 });
  await settle(page);
  const panel = page.locator('[role="tabpanel"][id^="sf-panel-"]').first();
  await panel.waitFor({ timeout: 30_000 });
  await page.getByRole('tab', { name: /^Systems$/ }).first().click();
  await settle(page);
  await page.getByRole('tab', { name: /^Services$/ }).first().click();
  await panel.waitFor({ timeout: 30_000 });
  await settle(page);
  const long = await paperImage(page);
  expect(long, 'presence control: the dossier is on the page').not.toBeNull();
  expect(long.cardH, 'presence control: the long card is more than five screens tall').toBeGreaterThan(5 * 900);
  // (1) a fixed size, the browser's own reading equal to the numbers the strip declares, laid down the side at its own length and repeated
  for (const side of [long.left, long.right]) {
    expect(side.declared.every((v) => Number.isInteger(v) && v > 0), `the strip declares a fixed size: ${side.declared}`).toBe(true);
    expect(side.natural, 'the browser reads the strip at its declared size').toEqual(side.declared);
    expect([side.tile, side.repeat], 'laid at its own length, repeated down the side').toEqual([side.declared[1], 'repeat-y']);
  }
  // RE-AIMED (CURES BROWSER 2): the bookmarks' box, which stands over the left band beside the dossier, out of sight for the read
  // (as in madePage above)
  const flat = await page.addStyleTag({ content: '.page-wash.parchment-bg, .page-wash.parchment-bg main#main-content { background: rgb(20, 20, 20) !important; } aside.lk-dr { visibility: hidden !important; }' });
  // (2) the seam: where the side's strip meets its own repeat, each side at its own place (the page's number shifts each apart)
  for (const side of ['left', 'right']) {
    const s = long[side];
    const seams = [];
    for (let y = long.layerTop + s.from; y < long.layerTop + long.layerH - 600; y += s.tile) if (y > long.layerTop + 600) seams.push(y);
    expect(seams.length, `presence control (${side}): the long card meets the strip's repeat`).toBeGreaterThan(0);
    const seamAbs = seams[0];
    await page.evaluate((y) => window.scrollTo(0, y), Math.round(seamAbs - 450));
    await settle(page);
    const sy = await page.evaluate((a) => a - scrollY, seamAbs);
    const png = await page.screenshot({ animations: 'disabled', caret: 'hide' });
    const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
    const at = (x, y) => { const i = (y * info.width + x) * info.channels; return [data[i], data[i + 1], data[i + 2]]; };
    const step = (xs, y) => Math.max(...xs.map((x) => { const a = at(x, y), b = at(x, y + 1); return Math.max(...a.map((v, c) => Math.abs(v - b[c]))); }));
    const ys = Math.round(sy);
    const reach = Math.round(s.band);
    const xs = Array.from({ length: reach }, (_, i) => (side === 'left' ? long.L - reach : long.R) + i);
    const outer = side === 'left' ? long.L - reach - 20 : long.R + reach + 20;
    expect(at(outer, ys), `presence control (${side}): the flat ground beyond the band`).toEqual([20, 20, 20]);
    const mid = at(side === 'left' ? long.L - 4 : long.R + 4, ys);
    expect(mid, `presence control (${side}): the band is painted at the seam`).not.toEqual([20, 20, 20]);
    let seam = 0, near = 0;
    for (let dy = -SEAM_NEAR[1]; dy <= SEAM_NEAR[1]; dy++) {
      const d = step(xs, ys + dy);
      if (Math.abs(dy) <= SEAM_ROWS) seam = Math.max(seam, d);
      else if (Math.abs(dy) >= SEAM_NEAR[0]) near = Math.max(near, d);
    }
    expect(near, `presence control (${side}): the band changes from row to row of its own`).toBeGreaterThan(0);
    expect(seam, `${side}: the step across the seam at y ${ys} (the band's own about it: ${near})`).toBeLessThanOrEqual(near + SEAM_SLACK);
  }
  await flat.evaluate((n) => n.remove());
  // (1) again on a short card, the Outlook: the same image, at the same size
  await page.evaluate(() => window.scrollTo(0, 0));
  await settle(page);
  await page.getByRole('tab', { name: /^Outlook$/ }).first().click();
  await panel.waitFor({ timeout: 30_000 });
  await settle(page);
  const short = await paperImage(page);
  expect(short.cardH, 'presence control: the short card is under two screens tall').toBeLessThan(2 * 900);
  for (const side of ['left', 'right']) {
    expect([short[side].src === long[side].src, short[side].natural, short[side].tile, short[side].from], `${side}: the short card takes the same strip at the same size and place`)
      .toEqual([true, long[side].declared, long[side].tile, long[side].from]);
  }
  await ctx.close();
});
