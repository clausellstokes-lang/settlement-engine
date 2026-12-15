/**
 * e2e/dossier-bar-fade.spec.js: THE DARK BARS FADE TOO (the owner's words of 2026-12-15, "why is hte black bar exempt from
 * the fade? that should also fade as well" and "no straight lines or borders showing at all"; the twentieth chair's T-46
 * point 3 (f) and T-49 point 9 (a); DOSSIER GROUND 5, unit 2).
 *
 * Both dark bars of a settlement's page: a saved settlement's (`.lk-db`, organic/DossierBar.jsx) and a made draft's
 * (generate/WizardOutputToolbar.jsx), at 1,440, 1,920 and 390, at rest. Read by PAINTED PIXELS in two reads of the same
 * page: the paper alone on black (the card's own border image, everything else hidden), and the bar alone on white
 * (the bar and what it holds, everything else hidden), so that a pixel's darkness is the bar's own dark and nothing else.
 *
 * (a) THE DARK NEVER STANDS ON THE BARE PICTURE: on every row from above the bar's head to below its foot, no dark of the
 *     bar lies past the paper's half-strength line (its innermost place on each side, over the rows of the paper's sides
 *     in the window: the made bar travels over all of them).
 * (b) EACH END DISSOLVES INSIDE THE PAPER'S BAND: across the bar's middle rows its half-strength line lies past the box's
 *     edge and its fall from nine tenths to one tenth is no hard edge (8 px at the least), where the window holds it.
 * (c) THE HEAD IS NO RULED LINE: its dissolve upward is about 28 px deep (its median from a fiftieth to full dark between
 *     18 and 36 px) and its half-strength line wanders at least 10 px along the bar's length, turning at least twice.
 * (d) THE FOOT MELTS AND CASTS NO SHADOW: the box's last row is no longer full dark, and 8 px under the box nothing of
 *     the bar is left.
 * (e) EVERY WORD AND CONTROL STANDS ON THE FULL DARK: round every child of the bar, 3 px out, where the bar itself is
 *     hit, the dark is full.
 * Each read carries its presence control.
 */
import { test, expect } from '@playwright/test';
import sharp from 'sharp';
import { makeSettlement, prepare, settle, ACTIONS } from './support/pageProof.js';

const FACES = [
  { id: 'made', path: '/create', action: 'forgeTown', server: 'e2e' },
  { id: 'saved', path: '/settlements/proof-save-1', who: 'free', seed: ['save'], server: 'e2e' },
];
const WIDTHS = [1440, 1920, 390];
const GONE = 0.02;   // a dark this faint is none
const FULL = 0.96;   // a dark this strong is full

const ONLY = (sel, ground) => `body { background: ${ground} !important; } body * { visibility: hidden !important; }
  ${sel} { visibility: visible !important; }`;

async function shot(page) {
  const png = await page.screenshot({ animations: 'disabled', caret: 'hide' });
  const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
  return { info, at: (x, y) => { const i = (y * info.width + x) * info.channels; return [data[i], data[i + 1], data[i + 2]]; } };
}

for (const face of FACES) {
  for (const width of WIDTHS) {
    test(`${face.id} at ${width}: the dark bar's ends dissolve inside the paper's band, its head wanders, its foot melts`, async ({ browser }) => {
      test.setTimeout(150_000);
      const phone = width < 600;
      const ctx = await browser.newContext({ viewport: { width, height: phone ? 844 : 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce', isMobile: phone, hasTouch: phone });
      const page = await ctx.newPage();
      const st = await makeSettlement(process.cwd());
      await prepare(page, face, st, `${face.id}@${width}`);
      await page.goto(face.path, { waitUntil: 'load', timeout: 45_000 });
      await settle(page);
      if (face.action) { await ACTIONS[face.action](page); await settle(page); }
      await page.locator('[role="tabpanel"][id^="sf-panel-"]').first().waitFor({ timeout: 30_000 });
      await settle(page);
      const g = await page.evaluate(() => {
        const bar = document.querySelector('[data-dark-bar]');
        const card = document.querySelector('[role="tabpanel"][id^="sf-panel-"]')?.closest('.dossier-ground');
        if (!bar || !card) return null;
        const r = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom }; };
        const ground = getComputedStyle(bar).backgroundImage !== 'none' || getComputedStyle(bar).backgroundColor !== 'rgba(0, 0, 0, 0)';
        return { bar: r(bar), card: r(card), kids: [...bar.children].map(r).filter((k) => k.r > k.l && k.b > k.t), ground };
      });
      expect(g, 'presence control: the bar and the card are on the page').not.toBeNull();
      const L = Math.round(g.card.l), R = Math.round(g.card.r);
      const bL = Math.round(g.bar.l), bR = Math.round(g.bar.r), bT = Math.round(g.bar.t), bB = Math.round(g.bar.b);

      // READ 1: the paper alone, on black. Its half-strength line on each side, innermost over the side rows in view.
      let style = await page.addStyleTag({ content: ONLY('.dossier-ground', '#000') + ' .dossier-ground * { visibility: hidden !important; }' });
      let s = await shot(page);
      const W = s.info.width, H = s.info.height;
      const y0 = Math.max(Math.round(g.card.t) + 16, 0), y1 = Math.min(H - 1, Math.round(g.card.b) - 140);
      let inL = Infinity, inR = Infinity, rows = 0;
      for (let y = y0; y <= y1; y += 1) {
        let x = L - 1; while (x >= 0 && s.at(x, y)[0] >= 125) x -= 1;
        let xr = R; while (xr < W && s.at(xr, y)[0] >= 125) xr += 1;
        inL = Math.min(inL, L - 1 - x); inR = Math.min(inR, xr - R); rows += 1;
      }
      expect(rows, 'presence control: rows of the paper\'s sides in the window').toBeGreaterThan(100);
      const XL = L - 1 - inL, XR = R + inR; // past these, the paper is under half strength
      await style.evaluate((n) => n.remove());

      // READ 2: the bar alone, on white. A pixel's dark is its fall in blue toward the bar's own ground.
      style = await page.addStyleTag({ content: ONLY('[data-dark-bar], [data-dark-bar] *', '#fff') });
      s = await shot(page);
      const dark = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : Math.max(0, Math.min(1, (255 - s.at(x, y)[2]) / (255 - 16))));
      const faults = [];

      // (a) past the paper's half-strength line, nothing of the bar, from 40 px above its head to 10 px under its foot
      let worst = 0;
      for (let y = Math.max(0, bT - 40); y < Math.min(H, bB + 10); y += 1) {
        for (let x = 0; x <= XL; x += 1) worst = Math.max(worst, dark(x, y));
        for (let x = Math.max(0, XR); x < W; x += 1) worst = Math.max(worst, dark(x, y));
      }
      if (worst > GONE) faults.push(`(a) dark ${worst.toFixed(2)} past the paper's half-strength line (left ${XL}, right ${XR})`);

      // (b) each end: its half-strength line past the box's edge, its fall no hard edge, where the window holds it
      const mid = [0.35, 0.5, 0.65].map((f) => Math.round(bT + (bB - bT) * f));
      for (const y of mid) {
        for (const [side, edge, dir] of [['left', bL, -1], ['right', bR - 1, 1]]) {
          if (dark(edge + dir, y) < 0.5) faults.push(`(b) ${side} end at y ${y}: half strength inside the box (${dark(edge + dir, y).toFixed(2)} 1 px out)`);
          let x = edge - 12 * dir; while (x >= 0 && x < W && dark(x, y) >= 0.9) x += dir;
          const x90 = x; while (x >= 0 && x < W && dark(x, y) > 0.1) x += dir;
          if (x >= 0 && x < W && Math.abs(x - x90) < 8) faults.push(`(b) ${side} end at y ${y}: a hard edge (nine tenths to a tenth in ${Math.abs(x - x90)} px)`);
        }
      }

      // (c) the head: its depth and its half-strength line along the bar
      const halves = [], depths = [];
      for (let x = bL + 20; x < bR - 20; x += 1) {
        let y = bT + 12; while (y > bT - 60 && dark(x, y) >= FULL) y -= 1;
        const yFull = y; while (y > bT - 60 && dark(x, y) >= 0.5) y -= 1;
        const yHalf = y; while (y > bT - 60 && dark(x, y) > GONE) y -= 1;
        halves.push(yHalf); depths.push(yFull - y);
      }
      expect(halves.length, 'presence control: the head read along the bar').toBeGreaterThan(200);
      const depth = [...depths].sort((a, b) => a - b)[depths.length >> 1];
      if (depth < 18 || depth > 36) faults.push(`(c) the head's dissolve ${depth} px deep (about 28 wanted)`);
      const range = Math.max(...halves) - Math.min(...halves);
      let turns = 0, dir = 0, ext = halves[0];
      for (const a of halves) {
        if (dir >= 0 && a < ext - 2) { if (dir > 0) turns += 1; dir = -1; ext = a; }
        else if (dir <= 0 && a > ext + 2) { if (dir < 0) turns += 1; dir = 1; ext = a; }
        else if ((dir > 0 && a > ext) || (dir < 0 && a < ext)) ext = a;
      }
      if (range < 10 || turns < 2) faults.push(`(c) the head's half-strength line wanders ${range} px with ${turns} turns (a ruled line)`);

      // (d) the foot: melting at the box's last row, nothing 8 px under it (no cast shadow)
      const xs = Array.from({ length: 40 }, (_, k) => Math.round(bL + 30 + ((bR - bL - 60) * k) / 39));
      const foot = Math.max(...xs.map((x) => dark(x, bB + 8)));
      if (foot > GONE) faults.push(`(d) dark ${foot.toFixed(2)} 8 px under the foot`);
      const last = xs.filter((x) => dark(x, bB - 1) < FULL).length;
      if (last < 30) faults.push(`(d) the box's last row full dark at ${40 - last} of 40 places (no melt)`);

      // (e) round every child, 3 px out, where the bar itself is hit: full dark
      const probes = [];
      for (const k of g.kids) {
        for (const [x, y] of [[k.l - 3, (k.t + k.b) / 2], [k.r + 3, (k.t + k.b) / 2], [(k.l + k.r) / 2, k.t - 3], [(k.l + k.r) / 2, k.b + 3]]) probes.push([Math.round(x), Math.round(y)]);
      }
      const onBar = await page.evaluate((ps) => ps.map(([x, y]) => document.elementFromPoint(x, y)?.hasAttribute('data-dark-bar') === true), probes);
      const read = probes.filter((_, i) => onBar[i]);
      expect(read.length, 'presence control: points of the bar round its words and controls').toBeGreaterThan(3);
      const weak = read.filter(([x, y]) => dark(x, y) < FULL);
      if (weak.length) faults.push(`(e) ${weak.length} of ${read.length} points round the words and controls not on full dark: ${JSON.stringify(weak.slice(0, 4))}`);
      await style.evaluate((n) => n.remove());

      expect(faults, `${face.id}@${width}`).toEqual([]);
      await ctx.close();
    });
  }
}
