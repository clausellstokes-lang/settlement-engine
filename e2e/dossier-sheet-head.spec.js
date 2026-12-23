/**
 * e2e/dossier-sheet-head.spec.js: ONE SHEET, ONE OUTLINE (the owner's words of 2026-12-15: "The black back and the paper
 * should be considered one and the same ... rather consider it all the same paper (fade included) where the black bar is
 * simply turned black continuous and seamless"; the twentieth chair's ruling to DOSSIER GROUND 6, points 2, 3 and 5).
 * It replaces e2e/dossier-bar-fade.spec.js, which asserted the bar's own mask (DOSSIER GROUND 5's unit 2).
 *
 * Both dark bars of a settlement's page (a made draft's, a saved page's) and a shared page's, at 1,440, 1,920 and 390, at
 * rest. Read by PAINTED PIXELS: THE SHEET ALONE (the card with its paper, and the bar with its dark, every word and control
 * and everything else hidden), shot on white and on black, so that each pixel gives the sheet's own alpha and colour.
 *
 * (b) ONE CURVE ALONG EACH SIDE: from the bar's top to 200 px below its foot, the sheet's half-strength line beside the
 *     card moves at the bar's foot by no more than it moves anywhere else along that run (its own noise), plus a pixel.
 *     And THE DARK IS NOWHERE WIDER THAN THE PAPER BENEATH IT (unit C, fault 1, the twentieth chair's T-52 point 2 (ab)), at
 *     the desk's widths: on every row of the bar's middle where the window holds the sheet's half-strength line, nothing at that line or past
 *     it is dark (its colour more than a fifth of the way from the paper to the dark), and 30 px inside it the sheet is
 *     the full dark above the foot's blend (the bar is the sheet's own dark top, no box of its own inside the paper). THE PHONE READS RIGHT AS IT
 *     STANDS (the same ruling): its read is unchanged, 2 px inside that line the sheet's colour is the dark.
 * (c) NO STRAIGHT EDGE ON ANY SIDE OF THE DARK: over the bar's top the dark dissolves upward (from nine tenths to one tenth
 *     over 8 px at the least, its median) along a line that wanders 6 px at the least (4 on a phone's narrower sheet,
 *     whose width holds about one period of the outline's noise); at each end in the window it
 *     dissolves outward over 8 px at the least on every row.
 * (d) AT THE FOOT THE COLOUR RUNS ONE WAY WITH NO STEP: down each of five columns clear of the words, from 3 px under the
 *     lowest word or control to the search line, the colour only lightens (a level of give), from the dark to the paper,
 *     and no one pixel carries half the change or more.
 * (e) EVERY WORD AND CONTROL STANDS ON THE FULL DARK: round every child of the bar, 3 px out, where the bar's box is.
 * Each read carries its presence control.
 */
import { test, expect } from '@playwright/test';
import sharp from 'sharp';
import { makeSettlement, prepare, settle, atRest, ACTIONS } from './support/pageProof.js';
import { CONFIGURED_URL } from '../playwright.config.js';
import { SETTINGS } from '../scripts/generate-wash-outlines.mjs';

// THE DARK'S WANDERING FOOT (unit C2), the generator's own named values: its band from `above` px over the bar's foot to
// `below` px under it, at the desk; the phone keeps its 4 px and its straight blend
const { above: ABOVE, below: BELOW } = SETTINGS.dossier.darkFoot;

const FACES = [
  { id: 'made', path: '/create', action: 'forgeTown', server: 'e2e' },
  { id: 'saved', path: '/settlements/proof-save-1', who: 'free', seed: ['save'], server: 'e2e' },
  { id: 'shared', path: '/gallery/dunham', server: 'configured' },
];
const WIDTHS = [1440, 1920, 390];
const SHEET = (ground) => `body { background: ${ground} !important; } body * { visibility: hidden !important; }
  .dossier-ground, [data-dark-bar] { visibility: visible !important; }`;
// THE PAPER ALONE AT THE SAME SPOT (PAPER 7, (3b); the twenty-third chair's ruling of 16:44 UTC on 2026-12-19, Z-31 point 4): the
// page's paper carries the parchment's grain (PAPER 6, (3)), so its tone is no longer one tone; the dark's share is read against
// the paper at the same pixel, shot with the bar hidden (the sheet alone, less its dark)
const PAPER_ONLY = (ground) => `body { background: ${ground} !important; } body * { visibility: hidden !important; }
  .dossier-ground { visibility: visible !important; }`;

async function shot(page) {
  const png = await page.screenshot({ animations: 'disabled', caret: 'hide' });
  const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
  return { info, g: (x, y) => data[(y * info.width + x) * info.channels + 1] };
}

for (const face of FACES) {
  for (const width of WIDTHS) {
    test(`${face.id} at ${width}: one sheet, one outline, the bar its dark head (one curve, no straight edge, one-way foot, full dark round the words)`, async ({ browser }) => {
      test.setTimeout(150_000);
      const phone = width < 600;
      const ctx = await browser.newContext({ viewport: { width, height: phone ? 844 : 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce', isMobile: phone, hasTouch: phone });
      const page = await ctx.newPage();
      const st = await makeSettlement(process.cwd());
      await prepare(page, face, st, `${face.id}@${width}`);
      await page.goto((face.server === 'configured' ? CONFIGURED_URL : '') + face.path, { waitUntil: 'load', timeout: 45_000 });
      await settle(page);
      if (face.action) { await ACTIONS[face.action](page); await settle(page); }
      await page.locator('[role="tabpanel"][id^="sf-panel-"]').first().waitFor({ timeout: 30_000 });
      await settle(page);
      // the bar's head and 200 px under its foot in the window
      await page.evaluate(() => { const r = document.querySelector('[data-dark-bar]').getBoundingClientRect(); window.scrollTo({ top: Math.max(0, window.scrollY + r.top - 80), behavior: 'instant' }); });
      await settle(page);
      await atRest(page);
      const g = await page.evaluate(() => {
        const bar = document.querySelector('[data-dark-bar]');
        const card = document.querySelector('.dossier-ground');
        // RE-AIMED (3027abe8ee): the field's placeholder carries an example after its words; the field is found by its spoken name
        const search = document.querySelector('input[aria-label="Search this dossier"]');
        if (!bar || !card || !search) return null;
        const r = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom }; };
        const kids = [...bar.querySelectorAll('*')].filter((e) => e.children.length === 0 || /^(BUTTON|A|INPUT)$/.test(e.tagName))
          .map(r).filter((k) => k.r - k.l > 2 && k.b - k.t > 2 && k.r - k.l < (bar.getBoundingClientRect().width / 2));
        // the search line's words: the input's content box (inside its border and padding)
        const cs = getComputedStyle(search), sb = r(search);
        const px = (v) => parseFloat(v) || 0;
        const words = { l: sb.l + px(cs.borderLeftWidth) + px(cs.paddingLeft), t: sb.t + px(cs.borderTopWidth) + px(cs.paddingTop),
          r: sb.r - px(cs.borderRightWidth) - px(cs.paddingRight), b: sb.b - px(cs.borderBottomWidth) - px(cs.paddingBottom) };
        // where the paper's repeated sides begin under its top corners (DOSSIER GROUND 9, unit C3): the card's top and its ring's top width
        const join = card.getBoundingClientRect().top + (parseFloat(getComputedStyle(card).borderImageWidth) || 0);
        return { bar: r(bar), card: r(card), search: sb, words, kids, join };
      });
      expect(g, 'presence control: the bar, the card and the search line are on the page').not.toBeNull();
      const tag = `${face.id}@${width}`;
      // the search line's words as inked: the page shot with its placeholder and without it
      const inked = await shot(page);
      let blank = await page.addStyleTag({ content: 'input[aria-label="Search this dossier"]::placeholder { color: transparent !important; }' });
      const bare = await shot(page);
      await blank.evaluate((n) => n.remove());
      blank = null;
      let style = await page.addStyleTag({ content: SHEET('#fff') });
      const white = await shot(page);
      await style.evaluate((n) => n.remove());
      style = await page.addStyleTag({ content: SHEET('#000') });
      const black = await shot(page);
      await style.evaluate((n) => n.remove());
      style = await page.addStyleTag({ content: PAPER_ONLY('#fff') });
      const paperWhite = await shot(page);
      await style.evaluate((n) => n.remove());
      style = await page.addStyleTag({ content: PAPER_ONLY('#000') });
      const paperBlack = await shot(page);
      await style.evaluate((n) => n.remove());
      const W = white.info.width, H = white.info.height;
      const alpha = (x, y) => 1 - (white.g(x, y) - black.g(x, y)) / 255;
      const tone = (x, y) => { const a = alpha(x, y); return a > 0.05 ? black.g(x, y) / a : null; };
      // the paper's own tone at the same pixel, the bar hidden (null where the paper is not there)
      const paperAt = (x, y) => { const a = 1 - (paperWhite.g(x, y) - paperBlack.g(x, y)) / 255; return a > 0.05 ? paperBlack.g(x, y) / a : null; };
      const L = Math.round(g.card.l), R = Math.round(g.card.r), bT = Math.round(g.bar.t), bB = Math.round(g.bar.b);
      const kidsLow = Math.max(...g.kids.map((k) => k.b));

      // (b) one curve along each side
      const yEnd = Math.min(H - 1, bB + 200);
      expect(yEnd - bT, 'presence control: the run from the bar\'s top to under its foot is in the window').toBeGreaterThan(bB - bT + 60);
      // where the paper's sides join: the phone, the dark's layer's foot (4 px); the desk (RE-AIMED BY DOSSIER GROUND 9, unit C3,
      // signed N-96; it read the dark's wandering foot's band, `bB + BELOW`): ONE LAYER PAINTS THE PAPER, its sides from the card's
      // own top, so its one join is where its top corners (drawn once) meet its repeated sides
      const foot = phone ? bB + 4 : Math.round(g.join);
      for (const [side, x0, dir] of [['left', L - 1, -1], ['right', R, 1]]) {
        const half = [];
        for (let y = Math.max(bT, 0); y <= yEnd; y += 1) {
          let x = x0; while (x >= 0 && x < W && alpha(x, y) >= 0.5) x += dir;
          half.push({ y, d: Math.abs(x - x0) });
        }
        let noise = 0, atFoot = 0;
        for (let i = 1; i < half.length; i += 1) {
          const s = Math.abs(half[i].d - half[i - 1].d);
          if (Math.abs(half[i].y - foot) <= 3) atFoot = Math.max(atFoot, s); else noise = Math.max(noise, s);
        }
        expect(atFoot, `${tag} (b) ${side}: the half-strength line's move at the bar's foot (its own noise elsewhere ${noise})`).toBeLessThanOrEqual(noise + 1);
        // (b) THE DARK IS NOWHERE WIDER THAN THE PAPER BENEATH IT (unit C, fault 1), at the desk's widths: on every row of
        // the bar's middle where the window holds the sheet's half-strength line, no pixel at that line or past it is dark
        // (more than a fifth of the way from the paper to the dark), and 30 px inside it the sheet is the full dark (above
        // the foot's own blend)
        const wide = [], lid = [], pale = [];
        for (const { y, d } of half) {
          if (phone) {
            // THE PHONE READS RIGHT AS IT STANDS (T-52 point 2 (ab)): its read unchanged, the sheet's edge dark on the bar's rows
            const x = x0 + dir * (d - 2);
            if (y < bT + 6 || y > bB - 6 || x + dir * 2 < 0 || x + dir * 2 >= W || d < 3) continue;
            const c = tone(x, y);
            if (c === null || c > 90) pale.push(`${y}:${c === null ? '-' : Math.round(c)}`);
            continue;
          }
          const xh = x0 + dir * d;
          if (y < bT + 6 || y > bB - 6 || d < 3 || xh - dir < 0 || xh - dir >= W) continue;
          for (let x = xh - dir; x >= 0 && x < W; x += dir) {
            if (alpha(x, y) < 0.05) break;
            const c = tone(x, y);
            if (c !== null && c < 200) { wide.push(`${y}:${Math.abs(x - x0)}:${Math.round(c)}`); break; }
          }
          // the full dark at the card's own edge (2 px inside it), above the foot's band: the two ends wander outward from there
          const xi = x0 - dir * 2;
          if (y > bB - ABOVE - 2) continue;
          const c = xi >= 0 && xi < W ? tone(xi, y) : null;
          if (c === null || c > 60) lid.push(`${y}:${c === null ? '-' : Math.round(c)}`);
        }
        expect(wide.slice(0, 6), `${tag} (b) ${side}: rows of the bar with dark at or past the paper's half-strength line (y:px out:tone), of ${wide.length}`).toEqual([]);
        expect(pale.slice(0, 6), `${tag} (b) ${side}: rows of the bar where the sheet's edge is not dark, of ${pale.length}`).toEqual([]);
        expect(lid.slice(0, 6), `${tag} (b) ${side}: rows of the bar not the full dark at the card's edge, of ${lid.length}`).toEqual([]);
      }

      // (c) no straight edge on any side of the dark: the head
      const depths = [], line = [];
      for (let x = Math.max(L + 8, 0); x < Math.min(R - 8, W); x += 4) {
        let y9 = null, y1 = null, yh = null;
        for (let y = bT + 2; y >= Math.max(0, bT - 60); y -= 1) {
          const a = alpha(x, y);
          if (y9 === null && a < 0.9) y9 = y;
          if (yh === null && a < 0.5) yh = y;
          if (a < 0.1) { y1 = y; break; }
        }
        if (y9 !== null && y1 !== null) { depths.push(y9 - y1); line.push(yh); }
      }
      expect(depths.length, 'presence control: the head read across the bar').toBeGreaterThan(20);
      const med = [...depths].sort((a, b) => a - b)[depths.length >> 1];
      expect(med, `${tag} (c) the head's dissolve, nine tenths to one tenth (median)`).toBeGreaterThanOrEqual(8);
      expect(Math.max(...line) - Math.min(...line), `${tag} (c) the head's half-strength line wanders`).toBeGreaterThanOrEqual(phone ? 4 : 6);
      // (c) the ends, where the window holds them: every row of the bar's middle dissolves outward over 8 px at the least
      for (const [side, x0, dir] of [['left', L - 1, -1], ['right', R, 1]]) {
        let hard = 0, rows = 0;
        for (let y = bT + 6; y <= bB - 6; y += 1) {
          let x = x0, x9 = null, x1 = null;
          while (x >= 0 && x < W) { const a = alpha(x, y); if (x9 === null && a < 0.9) x9 = x; if (a < 0.1) { x1 = x; break; } x += dir; }
          if (x9 === null || x1 === null) continue;
          rows += 1; if (Math.abs(x1 - x9) < 8) hard += 1;
        }
        if (rows) expect(hard, `${tag} (c) ${side} end: rows whose dissolve is under 8 px, of ${rows}`).toBe(0);
      }

      // (d) AT THE FOOT. The phone (it reads right as it stands): the colour runs one way, no step, as before. The desk (unit
      // C2): the dark's foot WANDERS, and none of its dark lies on a word or a control.
      // RE-AIMED (PAPER 7, (3b)): it read the share against ONE sampled tone of the paper (`tone` at the bar's middle column, 60 px
      // under the band), which the grain no longer is; it reads it against the paper at the same pixel (`paperAt`, the bar hidden)
      const darkTone = tone(Math.round((L + R) / 2), Math.round((bT + bB) / 2));
      const rawShare = (x, y) => { const c = tone(x, y), p = paperAt(x, y); return c === null || p === null ? 0 : (p - c) / (p - darkTone); };
      const share = (x, y) => Math.min(1, Math.max(0, rawShare(x, y)));
      if (!phone) {
        // (d1) across the bar, the line where the dark's share crosses one half wanders 6 px at the least; every column is the
        // full dark at the band's top and none of it at the band's foot (the band's own px: the same on every bar)
        const half = [], bad = [];
        for (let x = Math.max(L + 12, 0); x < Math.min(R - 12, W); x += 4) {
          let y = bB - ABOVE; while (y < bB + BELOW && share(x, y) >= 0.5) y += 1;
          half.push(y);
          if (share(x, bB - ABOVE - 1) < 0.98 || share(x, Math.min(H - 1, bB + BELOW + 1)) > 0.02) bad.push(x);
        }
        expect(half.length, 'presence control: the foot read across the bar').toBeGreaterThan(20);
        expect(Math.max(...half) - Math.min(...half), `${tag} (d1) the foot's half line wanders`).toBeGreaterThanOrEqual(6);
        expect(bad.slice(0, 6), `${tag} (d1) columns not full dark over the band or not clear under it, of ${bad.length}`).toEqual([]);
        // (d2) THE RULE THAT REPLACES "never under a word or a control": no pixel whose share of dark is over 2 in 100 and
        // under the full dark lies on the bar's words and controls, and none over 2 in 100 on the search line's words
        const on = [];
        let ink = 0;
        for (const [k, full] of [...g.kids.map((k) => [k, true]), [g.words, false]]) {
          for (let y = Math.max(0, Math.round(k.t)); y <= Math.min(H - 1, Math.round(k.b)); y += 1) {
            for (let x = Math.max(0, Math.round(k.l)); x <= Math.min(W - 1, Math.round(k.r)); x += 1) {
              if (!full && Math.abs(inked.g(x, y) - bare.g(x, y)) < 24) continue; // the words' own ink alone
              if (!full) ink += 1;
              const v = share(x, y);
              if (v > 0.02 && !(full && v >= 0.98)) on.push(`${x},${y}:${v.toFixed(2)}`);
            }
          }
        }
        expect(ink, 'presence control: the search line\'s words found by their ink').toBeGreaterThan(50);
        expect(on.slice(0, 6), `${tag} (d2) pixels of the dark's foot on a word or a control, of ${on.length}`).toEqual([]);
      }
      const top = Math.ceil(kidsLow) + 3, bottom = Math.floor(g.search.t) - 1;
      if (phone) {
      expect(bottom - top, 'presence control: room between the words and the search line').toBeGreaterThan(4);
      // RE-AIMED (690fbcc5b1): old, columns clear of every word of the bar; a shared page's line of facts now fills the phone's bar from side
      // to side in short pieces, and the run starts under the lowest word, so a column is clear where no word reaches the run
      const cols = [];
      for (let x = L + 12; x < R - 12 && cols.length < 60; x += 7) if (!g.kids.some((k) => k.b + 3 > top && x >= k.l - 4 && x <= k.r + 4)) cols.push(x);
      const pick = [0, 0.25, 0.5, 0.75, 1].map((f) => cols[Math.round(f * (cols.length - 1))]);
      expect(cols.length, 'presence control: columns clear of the words').toBeGreaterThan(4);
      for (const x of pick) {
        // RE-AIMED (PAPER 7, (3b)): the run read the tone itself, which the grain moves by its own few levels under the blend; it
        // reads the dark's share at each pixel against the paper at the same pixel (unclamped, the bar hidden), in the levels from the
        // dark to the paper at the run's foot, so the run still goes from the dark's tone to the paper's and the thresholds are
        // the same levels
        const footPaper = paperAt(x, bottom);
        const run = []; for (let y = top; y <= bottom; y += 1) run.push(footPaper - rawShare(x, y) * (footPaper - darkTone));
        const total = run[run.length - 1] - run[0];
        expect(total, `${tag} (d) x ${x}: from the dark to the paper`).toBeGreaterThan(150);
        let back = 0, big = 0;
        for (let i = 1; i < run.length; i += 1) { back = Math.max(back, run[i - 1] - run[i]); big = Math.max(big, run[i] - run[i - 1]); }
        expect({ back: back <= 3, step: big < total / 2 }, `${tag} (d) x ${x}: one way (back ${back.toFixed(1)}), no step (largest ${big.toFixed(1)} of ${total.toFixed(1)})`).toEqual({ back: true, step: true });
      }
      }

      // (e) full dark round every word and control
      const light = [];
      for (const k of g.kids) {
        for (let y = Math.round(k.t) - 3; y <= Math.round(k.b) + 3; y += 1) {
          for (let x = Math.round(k.l) - 3; x <= Math.round(k.r) + 3; x += 1) {
            const edge = y < k.t || y > k.b || x < k.l || x > k.r;
            if (!edge || x < g.bar.l || x >= g.bar.r || y < g.bar.t || y >= g.bar.b || x < 0 || y < 0 || x >= W || y >= H) continue;
            if (alpha(x, y) < 0.96 || black.g(x, y) > 45) light.push(`${x},${y}`);
          }
        }
      }
      expect(light.slice(0, 6), `${tag} (e) light pixels round the words, of ${light.length}`).toEqual([]);
      await ctx.close();
    });
  }
}
