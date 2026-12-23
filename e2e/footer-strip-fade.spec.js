/**
 * e2e/footer-strip-fade.spec.js: THE FOOTER'S STRIP FADES AT ITS HEAD (the owner's words of 2026-12-15, "no straight lines
 * or borders showing at all"; the twentieth chair's T-46 point 3 (f), its extension to the footer's strip, whose head was
 * the one long straight line left across the picture; T-49 point 13 (c); DOSSIER GROUND 5).
 *
 * On a page that stands on the picture (a reading page, `/terms`, and a saved settlement's page), at 1,440, 1,920 and 390,
 * scrolled to the page's foot. Read by PAINTED PIXELS: the strip alone on white (the footer and what it holds, everything
 * else hidden), so that a pixel's darkness is the strip's own dark and nothing else.
 * (a) THE HEAD IS NO RULED LINE: its dissolve upward is about 28 px deep (its median from a fiftieth to full dark between
 *     18 and 36 px) and its half-strength line wanders at least 10 px across the window, turning at least twice; the 1 px
 *     line of the old head is gone with it.
 * (b) EVERY LINK STANDS ON THE FULL DARK: round every link of the strip, 3 px out, where the strip itself is hit.
 * Each read carries its presence control.
 */
import { test, expect } from '@playwright/test';
import sharp from 'sharp';
import { makeSettlement, prepare, settle } from './support/pageProof.js';

const PAGES = [
  { id: 'terms', path: '/terms', server: 'e2e' },
  { id: 'saved', path: '/settlements/proof-save-1', who: 'free', seed: ['save'], server: 'e2e' },
];
const WIDTHS = [1440, 1920, 390];
const GONE = 0.02;
const FULL = 0.96;

for (const pg of PAGES) {
  for (const width of WIDTHS) {
    test(`${pg.id} at ${width}: the footer's strip dissolves upward with a wandering head, its links on the full dark`, async ({ browser }) => {
      test.setTimeout(120_000);
      const phone = width < 600;
      const ctx = await browser.newContext({ viewport: { width, height: phone ? 844 : 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce', isMobile: phone, hasTouch: phone });
      const page = await ctx.newPage();
      const st = await makeSettlement(process.cwd());
      await prepare(page, pg, st, `${pg.id}@${width}`);
      await page.goto(pg.path, { waitUntil: 'load', timeout: 45_000 });
      await settle(page);
      expect(await page.locator('.page-wash').count(), 'presence control: the page stands on the picture').toBeGreaterThan(0);
      // presence control: the page's own outline is loaded (a settlement's page loads its sheet with the dossier)
      await page.waitForFunction(() => getComputedStyle(document.querySelector('.page-wash')).getPropertyValue('--wash-dl') !== '', null, { timeout: 30_000 });
      // a settlement's sheet comes about a second after its page is still, and moves the strip: the strip is read under the whole page
      if (pg.id === 'saved') { await expect(page.locator('main .lk-head__formula'), 'presence control: the sheet is laid').toBeVisible({ timeout: 30_000 }); await settle(page); }
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await settle(page);
      const g = await page.evaluate(() => {
        const f = document.querySelector('.page-wash footer');
        if (!f) return null;
        const r = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom }; };
        return { foot: r(f), links: [...f.querySelectorAll('a, button')].map(r).filter((k) => k.r > k.l && k.b > k.t) };
      });
      expect(g, 'presence control: the strip is on the page').not.toBeNull();
      const style = await page.addStyleTag({ content: 'body { background: #fff !important; } body * { visibility: hidden !important; } footer, footer * { visibility: visible !important; }' });
      const png = await page.screenshot({ animations: 'disabled', caret: 'hide' });
      const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
      const W = info.width, H = info.height;
      const dark = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : Math.max(0, Math.min(1, (255 - data[(y * W + x) * info.channels + 2]) / (255 - 16))));
      const fT = Math.round(g.foot.t);
      expect(fT, 'presence control: the strip\'s head is in the window').toBeLessThan(H - 20);
      const faults = [];

      // (a) the head: its depth and its half-strength line across the window
      const halves = [], depths = [];
      for (let x = 20; x < W - 20; x += 1) {
        let y = fT + 14; while (y > fT - 60 && dark(x, y) >= FULL) y -= 1;
        const yFull = y; while (y > fT - 60 && dark(x, y) >= 0.5) y -= 1;
        const yHalf = y; while (y > fT - 60 && dark(x, y) > GONE) y -= 1;
        halves.push(yHalf); depths.push(yFull - y);
      }
      expect(halves.length, 'presence control: the head read across the window').toBeGreaterThan(300);
      const depth = [...depths].sort((a, b) => a - b)[depths.length >> 1];
      if (depth < 18 || depth > 36) faults.push(`(a) the head's dissolve ${depth} px deep (about 28 wanted)`);
      const range = Math.max(...halves) - Math.min(...halves);
      let turns = 0, dir = 0, ext = halves[0];
      for (const a of halves) {
        if (dir >= 0 && a < ext - 2) { if (dir > 0) turns += 1; dir = -1; ext = a; }
        else if (dir <= 0 && a > ext + 2) { if (dir < 0) turns += 1; dir = 1; ext = a; }
        else if ((dir > 0 && a > ext) || (dir < 0 && a < ext)) ext = a;
      }
      if (range < 10 || turns < 2) faults.push(`(a) the head's half-strength line wanders ${range} px with ${turns} turns (a ruled line)`);

      // (b) round every link, 3 px out, where the strip itself is hit: full dark
      const probes = [];
      for (const k of g.links) {
        for (const [x, y] of [[k.l - 3, (k.t + k.b) / 2], [k.r + 3, (k.t + k.b) / 2], [(k.l + k.r) / 2, k.t - 3], [(k.l + k.r) / 2, k.b + 3]]) probes.push([Math.round(x), Math.round(y)]);
      }
      // RE-AIMED (CURES BROWSER 2): the strip is hit where the point stands inside the footer and on no control of it: the links
      // stand in the ribbon's row and its list (LegalRibbonRow), which draw no ground of their own, and since the words moved to
      // the owner's floors (cures look 1, unit (12), `34141509f0`) most points 3 px out land in them, not on the footer's own box
      const onStrip = await page.evaluate((ps) => ps.map(([x, y]) => { const el = document.elementFromPoint(x, y); return !!el?.closest('footer') && !el.closest('a, button'); }), probes);
      const read = probes.filter((_, i) => onStrip[i]);
      expect(read.length, 'presence control: points of the strip round its links').toBeGreaterThan(3);
      const weak = read.filter(([x, y]) => dark(x, y) < FULL);
      if (weak.length) faults.push(`(b) ${weak.length} of ${read.length} points round the links not on full dark: ${JSON.stringify(weak.slice(0, 4))}`);
      await style.evaluate((n) => n.remove());

      expect(faults, `${pg.id}@${width}`).toEqual([]);
      await ctx.close();
    });
  }
}
