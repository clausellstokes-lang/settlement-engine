#!/usr/bin/env node
// footShot.mjs: READING 3's SCROLLED PLACE (PAGE CHECK GROUND, 2026-12-09). The proof tool takes a page whole with
// its footer laid in the flow; this takes the one place it does not: the page scrolled to its END with the footer
// where the product puts it (the band pinned at a desk, the in-flow footer on a phone), a viewport each, base build
// beside tip build, made still exactly as the proof tool makes a page still (e2e/support/pageProof.js `prepare`,
// `settle`, `loadEverything`, `bringToRest`, from the tip tree). Pixels compared in the browser: equal bytes, or the
// count of differing pixels and their bounding box.
//   node footShot.mjs --base-work <proof work dir> --tip-work <proof work dir> --ids terms,pricing,... --out <dir>
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, serve, args } from './lib.mjs';
const a = args(process.argv.slice(2), { widths: '1440,390' });
const tipTree = JSON.parse(readFileSync(join(a['tip-work'], 'build.json'), 'utf8')).tree;
const PP = await import(join(tipTree, 'e2e/support/pageProof.js'));
const { PAGES } = await import(join(tipTree, 'docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/pages.mjs'));
const st = await PP.makeSettlement(tipTree);
const srv = { base: { e2e: 4321, configured: 4322 }, tip: { e2e: 4323, configured: 4324 } };
const servers = [];
for (const t of ['base', 'tip']) for (const k of ['e2e', 'configured']) servers.push(await serve(join(a[`${t}-work`], k), srv[t][k]));
mkdirSync(a.out, { recursive: true });
const b = await chromium.launch();
const cmp = await (await b.newContext()).newPage();
let differ = 0; let n = 0;
for (const id of a.ids.split(',')) {
  const p = PAGES.find((x) => x.id === id);
  for (const w of a.widths.split(',').map(Number)) {
    const shots = {};
    for (const t of ['base', 'tip']) {
      const ctx = await b.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce', isMobile: w < 600, hasTouch: w < 600 });
      const page = await ctx.newPage();
      await PP.prepare(page, p, st, `${id}@${w}`);
      await page.goto(`http://localhost:${srv[t][p.server]}${p.path}`, { waitUntil: 'load', timeout: 45000 });
      await PP.settle(page);
      await PP.loadEverything(page); await PP.settle(page);
      await PP.bringToRest(page); await PP.settle(page);
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await PP.settle(page);
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await PP.settle(page);
      const y = await page.evaluate(() => Math.round(scrollY));
      shots[t] = { buf: await page.screenshot({ animations: 'disabled', caret: 'hide' }), y };
      writeFileSync(join(a.out, `${id}@${w}.${t}.png`), shots[t].buf);
      await ctx.close();
    }
    n++;
    let res = 'equal bytes';
    if (!shots.base.buf.equals(shots.tip.buf)) {
      res = await cmp.evaluate(async ([x, y]) => {
        const img = async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height); };
        const A = await img(x); const B = await img(y);
        if (A.width !== B.width || A.height !== B.height) return `sizes differ ${A.width}x${A.height} / ${B.width}x${B.height}`;
        let d = 0; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
        for (let i = 0; i < A.data.length; i += 4) if (A.data[i] !== B.data[i] || A.data[i + 1] !== B.data[i + 1] || A.data[i + 2] !== B.data[i + 2] || A.data[i + 3] !== B.data[i + 3]) { d++; const px = (i / 4) % A.width, py = Math.floor(i / 4 / A.width); x0 = Math.min(x0, px); y0 = Math.min(y0, py); x1 = Math.max(x1, px); y1 = Math.max(y1, py); }
        return d === 0 ? 'equal pixels' : `${d} pixels differ in [${x0},${y0}]-[${x1},${y1}]`;
      }, [shots.base.buf.toString('base64'), shots.tip.buf.toString('base64')]);
    }
    if (!/^equal/.test(res)) differ++;
    console.log(`${id}@${w} (${p.path}, ${p.who}) at the foot y ${shots.base.y}/${shots.tip.y}: ${res}`);
  }
}
console.log(`FOOT: ${n} page-widths compared at the end; ${differ} differ`);
await b.close();
for (const s of servers) s.close();
process.exit(differ ? 1 : 0);
