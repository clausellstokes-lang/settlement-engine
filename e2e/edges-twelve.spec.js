/**
 * e2e/edges-twelve.spec.js: EVERY EDGE AT EVERY TURN (EDGES 1; the owner's order of 2026-12-25). What the specs of the papers hold of the first edge
 * (paper-edge-straightness, dossier-sheet-head, dossier-bar-box-joint, footer-strip-fade), read here at the eleven others on what the browser
 * paints, by the same measures (support/edgeRead.js):
 * - A PAGE'S PAPER, at 1,440 and at a phone: no side of it, its head and (where the window holds it) its foot reads as a straight line of 200 px.
 * - THE RIBBON: none either, its head wanders 10 px and more, and its middle is the full dark.
 * - A SETTLEMENT'S SHEET, at 1,440, 1,920 and a phone: the dark band's head and foot read nowhere straight, the head dissolves over 8 px and
 *   wanders, the foot wanders; the dark is nowhere wider than the paper under it; every word of the bar stands on the full dark and none of the
 *   foot's dark on the search line's words; no straight row beside the sheet at the bar's top or foot. The foot stands bare nowhere wider than
 *   16 px and at no one place at every number; the band's two sides each wander 6 px and more over the bar's height, no run of them longer than
 *   half of it. And a saved settlement's own deal: the papers of two more addresses a number, the ones whose own number it is.
 * - THE BOOKMARK: its outer side, its top and its foot read nowhere straight and wander.
 * - THE HOME PAGE: no side of its four sheets reads straight at the turns looked at.
 * One load a turn; each kind a test of its own, so that they run side by side.
 */
import { test, expect } from '@playwright/test';
import { ACTIONS, atRest, makeSettlement, prepare, settle } from './support/pageProof.js';
import { contour, edge, longestRun, shot, standAt, STRAIGHT } from './support/edgeRead.js';
import { SETTINGS } from '../scripts/generate-wash-outlines.mjs';
import { BAND } from '../scripts/generate-edge-turns.mjs';
import { fnv, paperOffsets } from '../src/design/paperNumber.js';

const TURNS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const { above: ABOVE, below: BELOW } = SETTINGS.dossier.darkFoot;
const SHEET = 'main#main-content .sg:not(.sg .sg)';
/** The paper's layer: the sheet's own at a desk, main's on a phone (src/styles/siteWash.css). In the page: `layerOf(SHEET)`. */
const LAYER = `window.layerOf = (sel) => { const sg = document.querySelector(sel); return getComputedStyle(sg, '::before').content !== 'none' ? sg : document.querySelector('main#main-content'); };`;
const INK = `html, body, .page-wash, main#main-content { background: #fff !important; } body * { visibility: hidden !important; }
  .page-wash ${SHEET}::before, .page-wash main#main-content::before { visibility: visible !important; background: #000 !important; }`;

async function at(browser, turn, row, { width, height }) {
  const phone = width < 600;
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: 'reduce', isMobile: phone, hasTouch: phone });
  const page = await ctx.newPage(), st = await makeSettlement(process.cwd());
  await prepare(page, { server: 'e2e', ...row }, st, `edges@${row.path}@${turn}`);
  await standAt(page, turn);
  await page.addInitScript(LAYER);
  await page.goto(row.path, { waitUntil: 'load', timeout: 45_000 });
  await settle(page);
  return { ctx, page };
}
const straight = (faults, tag, e, least = 0) => {
  if (e.run >= STRAIGHT) faults.push(`${tag}: ${e.run} px straight`);
  if (e.wander < least) faults.push(`${tag}: wanders ${e.wander} px alone`);
};

for (const [path, width] of /** @type {const} */ ([['/terms', 1440], ['/compendium/economy', 1440], ['/forge', 1440], ['/terms', 402]])) {
  test(`${path} at ${width}: the page's paper${path === '/terms' ? ' and the ribbon' : ''}, at eleven turns`, async ({ browser }) => {
    test.setTimeout(240_000);
    const faults = [], offsets = new Set(), { ctx, page } = await at(browser, 1, { path }, { width, height: width < 600 ? 874 : 1600 });
    for (const turn of TURNS) {
      await standAt(page, turn); // the last one laid is the one that holds
      // (by way of an empty page: a load again of the same address goes back to the place the last one was left at)
      if (turn > 1) { await page.goto('about:blank'); await page.goto(path, { waitUntil: 'load' }); await settle(page); }
      const g = await page.evaluate((sel) => {
        const wrap = /** @type {HTMLElement} */ (document.querySelector('.page-wash')), sg = /** @type {any} */ (window).layerOf(sel);
        const b = sg.getBoundingClientRect(), cs = getComputedStyle(sg, '::before'), px = (/** @type {string} */ v) => parseFloat(v) || 0;
        const strips = cs.maskSize.split(',').map((s) => s.trim().split(/\s+/).map(px)), l = b.left + px(cs.left), t = b.top + px(cs.top);
        return { of: ['ol', 'or', 'ot', 'ob'].map((k) => wrap.style.getPropertyValue(`--paper-${k}`)).join(' '), l, t, r: l + px(cs.width), b: t + px(cs.height),
          dl: strips[1][0], dr: strips[2][0], dt: strips[3][1], db: strips[4][1] };
      }, SHEET);
      offsets.add(g.of);
      const drop = async (/** @type {string} */ css) => { const h = await page.addStyleTag({ content: css }); await page.waitForTimeout(150); const s = await shot(page); await h.evaluate((/** @type {any} */ n) => n.remove()); return s; };
      const s = await drop(INK), dark = (/** @type {number} */ x, /** @type {number} */ y) => (x < 0 || y < 0 || x >= s.width || y >= s.height ? 0 : 1 - s.g(x, y) / 255);
      const x0 = Math.max(0, Math.ceil(g.l + g.dl)), x1 = Math.min(s.width, Math.floor(g.r - g.dr)), y0 = Math.ceil(g.t + g.dt), y1 = Math.min(s.height, Math.floor(g.b - g.db));
      const top = Math.floor(g.t), left = Math.floor(g.l), right = Math.ceil(g.r);
      const head = edge(x1 - x0, Math.ceil(g.dt), (i, d) => dark(x0 + i, top + d));
      expect(head.read, `presence control: ${path} turn ${turn}: the head is read along most of its length`).toBeGreaterThan((x1 - x0) * 0.8);
      straight(faults, `turn ${turn} head`, head);
      expect(head.wander, `presence control: turn ${turn}: the head's middle contour is read`).toBeGreaterThan(4);
      if (width >= 600) {
        straight(faults, `turn ${turn} left`, edge(y1 - y0, Math.ceil(g.dl), (i, d) => dark(left + d, y0 + i)));
        straight(faults, `turn ${turn} right`, edge(y1 - y0, Math.ceil(g.dr), (i, d) => dark(right - d, y0 + i)));
      }
      // the paper's foot, from the page's end
      await page.evaluate(() => window.scrollTo(0, 1e6)); await page.waitForTimeout(200);
      const foot = await page.evaluate((sel) => { const e = /** @type {any} */ (window).layerOf(sel), cs = getComputedStyle(e, '::before'); return e.getBoundingClientRect().top + (parseFloat(cs.top) || 0) + (parseFloat(cs.height) || 0); }, SHEET);
      const f = await drop(INK), up = (/** @type {number} */ x, /** @type {number} */ y) => (y < 0 || y >= f.height ? 0 : 1 - f.g(x, y) / 255);
      if (width >= 600 && foot < f.height) straight(faults, `turn ${turn} foot`, edge(x1 - x0, Math.ceil(g.db), (i, d) => up(x0 + i, Math.ceil(foot) - 1 - d)));
      if (path === '/terms') {
        const box = await page.evaluate(() => { const r = /** @type {Element} */ (document.querySelector('.page-wash > footer')).getBoundingClientRect(); return { t: r.top, h: r.height }; });
        const r = await drop('body { background: #fff !important; } body * { visibility: hidden !important; } footer { visibility: visible !important; }');
        // the ribbon's dark turns a little from end to end: each column against its own
        const full = (/** @type {number} */ x) => 255 - r.g(x, Math.min(r.height - 1, Math.round(box.t + 12)));
        expect(Math.min(full(5), full(r.width - 5)), 'presence control: the ribbon is dark').toBeGreaterThan(200);
        const e = edge(r.width, 40, (i, d) => (255 - r.g(i, Math.max(0, Math.round(box.t) - 36 + d))) / full(i));
        expect(e.read, 'presence control: the ribbon\'s head is read across the window').toBeGreaterThan(r.width * 0.95);
        straight(faults, `turn ${turn} ribbon`, e, 10);
      }
    }
    expect(offsets.size, 'eleven turns, eleven papers').toBe(TURNS.length);
    expect(faults).toEqual([]);
    await ctx.close();
  });
}

/** Two saved settlements whose own number is `turn` (src/lib/edgeTurn.js, edgeTurn), by their addresses. @param {number} turn */
const ownNumber = (turn) => Array.from({ length: 400 }, (_, i) => `/settlements/own-${i}`).filter((a) => fnv(`${a}:dossier`) % 12 === turn).slice(0, 2);
const ALONE = (/** @type {string} */ ground, /** @type {string} */ what) => `body { background: ${ground} !important; } body * { visibility: hidden !important; } ${what} { visibility: visible !important; }`;
for (const [face, width] of /** @type {const} */ ([['saved', 1440], ['saved', 1920], ['made', 402], ['saved', 402]])) {
  test(`a settlement's sheet (${face}) at ${width}: its dark band${width < 600 ? '' : ' and its bookmark'}, at eleven turns`, async ({ browser }) => {
    test.setTimeout(420_000);
    const phone = width < 600, faults = [], seeds = new Set(), notches = /** @type {number[]} */ ([]);
    const row = face === 'made' ? { path: '/create' } : { path: '/settlements/proof-save-1', who: 'free', seed: ['save'] };
    let { ctx, page } = await at(browser, 1, row, { width, height: phone ? 874 : 900 });
    for (const turn of TURNS) {
      await standAt(page, turn);
      // a visitor who is not signed in forges once a day: each made draft is another visitor's
      if (turn > 1 && face === 'made') { await ctx.close(); ({ ctx, page } = await at(browser, turn, row, { width, height: 874 })); }
      else if (turn > 1) { await page.goto(row.path, { waitUntil: 'load' }); await settle(page); }
      if (face === 'made') await ACTIONS.forgeTown(page);
      await page.locator('[role="tabpanel"][id^="sf-panel-"]').first().waitFor({ timeout: 40_000 });
      await settle(page); await atRest(page);
      await page.evaluate(() => { const r = /** @type {Element} */ (document.querySelector('[data-dark-bar]')).getBoundingClientRect(); window.scrollTo({ top: Math.max(0, window.scrollY + r.top - 80), behavior: 'instant' }); });
      await page.waitForTimeout(250);
      const g = await page.evaluate(() => {
        const bar = /** @type {Element} */ (document.querySelector('[data-dark-bar]')), card = /** @type {Element} */ (document.querySelector('.dossier-ground'));
        const field = /** @type {Element} */ (document.querySelector('input[aria-label="Search this dossier"]')), box = document.querySelector('.lk-dr');
        const r = (/** @type {Element} */ e) => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom }; };
        const kids = [...bar.querySelectorAll('*')].filter((e) => e.children.length === 0 || /^(BUTTON|A|INPUT)$/.test(e.tagName)).map(r)
          .filter((k) => k.r - k.l > 2 && k.b - k.t > 2 && k.r - k.l < bar.getBoundingClientRect().width / 2);
        const cs = getComputedStyle(field), f = r(field), px = (/** @type {string} */ v) => parseFloat(v) || 0;
        return { bar: r(bar), card: r(card), field: f, kids, box: box ? r(box) : null, seeds: [...getComputedStyle(bar).getPropertyValue('--dark-turned').matchAll(/seed%3D%22(\d+)/g)].map((m) => m[1]).join(' '),
          words: { l: f.l + px(cs.paddingLeft), t: f.t + px(cs.paddingTop), r: f.r - px(cs.paddingRight), b: f.b - px(cs.paddingBottom) } };
      });
      seeds.add(g.seeds);
      const say = (/** @type {string} */ s) => faults.push(`turn ${turn} ${s}`);
      const seen = async (/** @type {string} */ css) => { const h = await page.addStyleTag({ content: css }); await page.waitForTimeout(60); const s = await shot(page); await h.evaluate((/** @type {any} */ n) => n.remove()); return s; };
      const inked = await shot(page), bare = await seen('input[aria-label="Search this dossier"]::placeholder { color: transparent !important; }');
      const both = '.dossier-ground, [data-dark-bar]';
      const two = async (/** @type {string} */ what) => [await seen(ALONE('#fff', what)), await seen(ALONE('#000', what))];
      let [w, k] = await two(both); const [pw, pk] = await two('.dossier-ground');
      const W = w.width, H = w.height, alpha = (/** @type {number} */ x, /** @type {number} */ y) => 1 - (w.g(x, y) - k.g(x, y)) / 255;
      const tone = (/** @type {number} */ x, /** @type {number} */ y) => { const a = alpha(x, y); return a > 0.05 ? k.g(x, y) / a : null; };
      const paper = (/** @type {number} */ x, /** @type {number} */ y) => { const a = 1 - (pw.g(x, y) - pk.g(x, y)) / 255; return a > 0.05 ? pk.g(x, y) / a : null; };
      const L = Math.max(0, Math.round(g.card.l)), R = Math.min(W, Math.round(g.card.r)), T = Math.round(g.bar.t), B = Math.round(g.bar.b);
      const full = /** @type {number} */ (tone(Math.round((L + R) / 2), Math.round((T + B) / 2)));
      const share = (/** @type {number} */ x, /** @type {number} */ y) => { const c = tone(x, y), p = paper(x, y); return c === null || p === null ? 0 : Math.min(1, Math.max(0, (p - c) / (p - full))); };
      expect(full, 'presence control: the bar is dark').toBeLessThan(60);
      // the head over the bar's top, the foot under it
      const n = R - L - 16, head = edge(n, 62, (i, d) => alpha(L + 8 + i, Math.max(0, T - 60 + d)));
      expect(head.read, 'presence control: the head is read').toBeGreaterThan(n * 0.95);
      straight(faults, `turn ${turn} the band's head`, head, phone ? 4 : 6);
      const step = Math.max(...head.mid.map((/** @type {number} */ v, /** @type {number} */ i) => (i ? Math.abs(v - head.mid[i - 1]) : 0)));
      if (step > BAND.step) say(`the band's head steps ${step} px from one column to the next: its tiles do not meet`);
      const depth = Array.from({ length: n }, (_, i) => { let a = 0, b = 0; for (let y = T + 2; y > Math.max(0, T - 60); y--) { const v = alpha(L + 8 + i, y); if (v >= 0.9) a = y; if (v < 0.1) { b = y; break; } } return a - b; }).sort((p, q) => p - q)[n >> 1];
      if (depth < 8) say(`the band's head dissolves over ${depth} px`);
      straight(faults, `turn ${turn} the band's foot`, edge(n, ABOVE + BELOW + 2, (i, d) => share(L + 8 + i, B + BELOW + 1 - d)), 6);
      // the dark nowhere wider than its paper, the full dark at the card's edge
      const within = (/** @type {string} */ whose) => { for (const [side, x0, dir] of /** @type {const} */ ([['left', Math.round(g.card.l) - 1, -1], ['right', Math.round(g.card.r), 1]])) {
        let wide = 0, pale = 0, hard = 0;
        for (let y = Math.max(0, T + 6); y <= B - 6; y++) {
          let x = x0; while (x >= 0 && x < W && alpha(x, y) >= 0.5) x += dir;
          const d = Math.abs(x - x0);
          if (d < 3 || x < 1 || x >= W - 1) continue;
          if (phone) { const c = tone(x0 + dir * (d - 2), y); if (c === null || c > 90) pale++; continue; }
          for (let q = x - dir; q >= 0 && q < W && alpha(q, y) >= 0.05; q += dir) { const c = tone(q, y); if (c !== null && c < 200) { wide++; break; } }
          if (y <= B - ABOVE - 2) { const c = tone(x0 - dir * 2, y); if (c === null || c > 60) pale++; }
          let from = null, to = null; for (let q = x0; q >= 0 && q < W; q += dir) { const a = alpha(q, y); if (from === null && a < 0.9) from = q; if (a < 0.1) { to = q; break; } }
          if (from !== null && to !== null && Math.abs(to - from) < 8) hard++;
        }
        if (wide || pale || hard) say(`${whose}${side}: ${wide} rows darker than the paper is wide, ${pale} not full dark at the card's edge, ${hard} cut short`);
      } };
      within('');
      // the band alone: how wide its foot stands bare, and where; its two sides over the bar's height, whole: a phone's glass cuts them, so there
      // the page is moved aside to look at each
      const band = async (/** @type {number} */ by) => {
        const b = await seen(`${ALONE('#fff', '[data-dark-bar]')} [data-dark-bar] * { visibility: hidden !important; }${by ? ` html { overflow: hidden !important; } body, .page-wash, main#main-content { overflow: visible !important; } body { transform: translateX(${by}px) !important; }` : ''}`);
        const ink = 255 - b.g(W >> 1, T + 30);
        return (/** @type {number} */ x, /** @type {number} */ y) => (x + by < 0 || x + by >= W ? 0 : (255 - b.g(x + by, y)) / ink);
      };
      const tall = B - T, aside = phone ? 60 : 0, whole = await band(0), left = phone ? await band(aside) : whole, right = phone ? await band(-aside) : whole;
      const barest = (/** @type {(x: number, y: number) => number} */ of, /** @type {(x: number, open: boolean) => void} */ each = () => {}) => {
        let wide = 0, widest = 0;
        for (let x = 0; x < W; x++) {
          let y = B - 12; while (y < B - 4 && of(x, y) >= 0.5) y++;
          const open = of(x, B - 16) >= 0.5 && y < B - 4;
          each(x, open); wide = open ? wide + 1 : 0; widest = Math.max(widest, wide);
        }
        return widest;
      };
      // (outside the card's edges no foot hangs at any number: the band's corners)
      const widest = barest(whole, (x, open) => { if (x >= L && x < R) notches[x] = (notches[x] || 0) + +open; });
      if (turn === 1) {
        // the first band on the same bar, which keeps its notch
        const laid = await page.evaluate(() => { const b = /** @type {HTMLElement} */ (document.querySelector('[data-dark-bar]')), was = b.style.cssText; b.style.setProperty('--dark-turned', 'var(--wash-dark)'); b.style.removeProperty('--dark-slice'); b.style.removeProperty('--dark-band'); return was; });
        expect(barest(await band(0)), 'presence control: the first band\'s notch is found').toBeGreaterThan(BAND.bare);
        await page.evaluate((/** @type {string} */ was) => { /** @type {HTMLElement} */ (document.querySelector('[data-dark-bar]')).style.cssText = was; }, laid);
      }
      if (widest > BAND.bare) say(`the band's foot stands bare over ${widest} px`);
      for (const [name, from] of /** @type {const} */ ([['left', (/** @type {number} */ i, /** @type {number} */ d) => left(Math.round(g.card.l) - 50 + d, T + 4 + i)], ['right', (/** @type {number} */ i, /** @type {number} */ d) => right(Math.round(g.card.r) + 49 - d, T + 4 + i)]])) {
        const c = contour(tall - 13, 110, 0.5, from), e = c.filter((v) => v !== null);
        expect(e.length, `presence control: turn ${turn}: the band's ${name} side is read at every row`).toBe(tall - 13);
        expect(Math.min(...e), `presence control: turn ${turn}: the band's ${name} side is seen whole`).toBeGreaterThan(0);
        const wander = Math.max(...e) - Math.min(...e), run = longestRun(c);
        if (wander < BAND.side || run > tall / 2) say(`the band's ${name} side wanders ${wander} px, ${run} of ${tall} px straight`);
      }
      // the words on the full dark, the foot's dark on none
      if (!phone) {
        let on = 0;
        for (const [q, whole] of /** @type {[any, boolean][]} */ ([...g.kids.map((/** @type {any} */ e) => [e, true]), [g.words, false]])) {
          for (let y = Math.max(0, Math.round(q.t)); y <= Math.min(H - 1, Math.round(q.b)); y++) for (let x = Math.max(0, Math.round(q.l)); x <= Math.min(W - 1, Math.round(q.r)); x++) {
            if (!whole && Math.abs(inked.g(x, y) - bare.g(x, y)) < 24) continue;
            const v = share(x, y); if (v > 0.02 && !(whole && v >= 0.98)) on++;
          }
        }
        if (on) say(`${on} pixels of the foot's dark on a word`);
        // no straight row beside the sheet at the bar's top and foot, nor across it under the foot
        const move = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => { const a = inked.rgb(x, y), b = inked.rgb(x, z); return Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2])); };
        const rows = [...Array.from({ length: 53 }, (_, i) => B - 13 + i), ...Array.from({ length: 8 }, (_, i) => T - 2 + i)];
        for (const [name, a, b, ys] of /** @type {[string, number, number, number[]][]} */ ([['left of the sheet', L - 40, L - 2, rows], ['right of the sheet', R + 2, R + 40, rows], ['under the bar', Math.ceil(g.field.l) + 20, Math.floor(g.field.r) - 20, rows.filter((y) => y > B + 1 && y < g.field.t - 2)]])) {
          for (const y of ys) { let c = 0; for (let x = a; x < b; x++) { const u = move(x, y, y - 1); if (u >= 2 && move(x, y, y + 1) < u) c++; } if (c >= 0.8 * (b - a)) say(`a straight row ${name}, ${y - B} px from the bar's foot`); }
        }
        // the bookmark's own paper: its far side, its head and its foot
        expect(g.box, 'presence control: the bookmark stands').not.toBeNull();
        const m = await seen(`body { background: #fff !important; } body * { visibility: hidden !important; } .lk-dr { visibility: visible !important; background: #000 !important; } .lk-dr::before { visibility: visible !important; background-color: #000 !important; } .lk-dr::after { content: none !important; }`);
        const ink = (/** @type {number} */ x, /** @type {number} */ y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : 1 - m.g(x, y) / 255), q = /** @type {any} */ (g.box);
        const tall = Math.min(H, Math.floor(q.b)) - Math.ceil(q.t), far = Math.round(q.l) - 34;
        const side = edge(tall - 24, 40, (i, d) => ink(far + d, Math.ceil(q.t) + 12 + i));
        expect(side.read, 'presence control: the bookmark\'s side is read').toBeGreaterThan(tall / 2);
        straight(faults, `turn ${turn} the bookmark's side`, side, 4);
        straight(faults, `turn ${turn} the bookmark's head`, edge(Math.round(q.r - q.l) - 24, 60, (i, d) => ink(Math.round(q.l) + 12 + i, Math.round(q.t) - 52 + d)), 4);
        // the same band on the papers other saved settlements of this number have
        for (const address of ownNumber(turn)) {
          await page.evaluate((/** @type {any} */ o) => { for (const [k, v] of Object.entries(o)) /** @type {HTMLElement} */ (document.querySelector('.page-wash')).style.setProperty(`--paper-o${k}`, `${v}px`); }, paperOffsets(address, turn, true));
          [w, k] = await two(both);
          within(`${address} `);
        }
      }
    }
    // (by the first band's slices one stood in the middle at every number)
    expect(Math.max(...Object.values(notches)), 'turns whose foot stands bare at one place').toBeLessThanOrEqual(6);
    expect(seeds.size, 'eleven turns, eleven bands').toBe(TURNS.length);
    expect(faults).toEqual([]);
    await ctx.close();
  });
}

// the generator measures all four sheets at every turn; the page itself is read at three
for (const turn of [2, 6, 11]) {
  test(`the home page at 1440, turn ${turn}: no side of its four sheets reads as a straight line`, async ({ browser }) => {
    test.setTimeout(120_000);
    const { ctx, page } = await at(browser, turn, { path: '/home' }, { width: 1440, height: 1500 });
    await page.waitForFunction(() => document.querySelectorAll('.sf-home-sheet').length === 4, null, { timeout: 30_000 });
    const faults = [];
    for (let i = 0; i < 4; i++) {
      const b = await page.evaluate((n) => {
        document.querySelectorAll('[data-ink-one]').forEach((e) => e.removeAttribute('data-ink-one'));
        const e = document.querySelectorAll('.sf-home-sheet')[n]; e.setAttribute('data-ink-one', '');
        let r = e.getBoundingClientRect(); window.scrollBy({ top: r.top + r.height / 2 - window.innerHeight / 2, behavior: 'instant' });
        r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height };
      }, i);
      const h = await page.addStyleTag({ content: 'html, body { background: #fff !important; } body * { visibility: hidden !important; } [data-ink-one]::before { visibility: visible !important; filter: brightness(0) !important; }' });
      await page.waitForTimeout(300);
      const s = await shot(page), dark = (/** @type {number} */ x, /** @type {number} */ y) => (x < 0 || y < 0 || x >= s.width || y >= s.height ? 0 : 1 - s.g(Math.round(x), Math.round(y)) / 255);
      await h.evaluate((/** @type {any} */ n) => n.remove());
      const x0 = b.x + b.w * 0.12, y0 = b.y + b.h * 0.12, n = Math.floor(b.w * 0.76), m = Math.floor(b.h * 0.76);
      const sides = { head: edge(n, 220, (a, d) => dark(x0 + a, b.y - 100 + d)), foot: edge(n, 260, (a, d) => dark(x0 + a, b.y + b.h + 130 - d)), left: edge(m, 260, (a, d) => dark(b.x - 110 + d, y0 + a)), right: edge(m, 260, (a, d) => dark(b.x + b.w + 110 - d, y0 + a)) };
      for (const [name, e] of Object.entries(sides)) { expect(e.read, `presence control: sheet ${i + 1} ${name}`).toBeGreaterThan(200); straight(faults, `sheet ${i + 1} ${name}`, e, 10); }
    }
    expect(faults).toEqual([]);
    await ctx.close();
  });
}
