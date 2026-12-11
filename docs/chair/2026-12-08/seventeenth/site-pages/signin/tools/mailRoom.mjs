#!/usr/bin/env node
/**
 * mailRoom.mjs (SITE-PAGE SIGNIN 15, P8; the chair's entry E-12 point 5: P8 IS A MEASURE ONLY). THE THREE MAIL PAGES'
 * ROOM ABOVE THE FIRST LINE AND UNDER THE LAST: on a configured build, at 1440 x 900 and 390 x 844, /set-new-password
 * (its no-session phase: no reset link was followed), /verify-email and /confirm-email, read at rest with no scroll:
 *   - the sheet's own box (`.sg-signin-sheet`, its border box);
 *   - the first line's top: the least top of every text line (each text node's client rects) and every control
 *     (button, link, input) inside the sheet;
 *   - the last line's or control's foot: the greatest bottom of the same;
 *   - the room above (first top less the sheet's top) and below (the sheet's bottom less the last foot), in CSS px.
 * Every request that leaves the page is answered here from fixed data (an empty answer; no session): no real account,
 * nothing leaves the machine. Writes nothing but its JSON.
 *
 * RUN: node mailRoom.mjs --dist <configured dist> --out <file.json> [--port 4193] [--chromium /opt/pw-browsers/chromium]
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const DIST = resolve(opt('dist')); const OUT = resolve(opt('out')); const PORT = Number(opt('port', '4193'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };

const server = await new Promise((ok) => {
  const s = createServer((req, res) => {
    let f = join(DIST, decodeURIComponent(req.url.split('?')[0]));
    if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
    if (!existsSync(f)) f = join(DIST, 'index.html');
    res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' });
    createReadStream(f).pipe(res);
  });
  s.listen(PORT, () => ok(s));
});

const browser = await chromium.launch(opt('chromium') ? { executablePath: opt('chromium') } : {});
const rows = [];
for (const [W, H] of [[1440, 900], [390, 844]]) {
  for (const path of ['/set-new-password', '/verify-email', '/confirm-email']) {
    const context = await browser.newContext({ viewport: { width: W, height: H }, reducedMotion: 'reduce' });
    await context.route((u) => !/^https?:\/\/(localhost|127\.0\.0\.1)/.test(u.toString()), (r) => (r.request().method() === 'OPTIONS'
      ? r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } })
      : r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: r.request().method() === 'GET' ? '[]' : '{}' })));
    const page = await context.newPage();
    await page.goto(`http://localhost:${PORT}${path}`, { waitUntil: 'networkidle' });
    await page.locator('.sg-signin-sheet').waitFor();
    if (path === '/set-new-password') await page.getByRole('button', { name: 'Send a reset link', exact: true }).waitFor({ timeout: 8000 });
    await page.evaluate(() => document.fonts.ready);
    const m = await page.evaluate(() => {
      const sheet = document.querySelector('.sg-signin-sheet');
      const b = sheet.getBoundingClientRect();
      let top = Infinity; let foot = -Infinity;
      const take = (r) => { if (r.width > 0 && r.height > 0) { top = Math.min(top, r.top); foot = Math.max(foot, r.bottom); } };
      const range = document.createRange();
      const walker = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (!n.textContent.trim()) continue;
        range.selectNodeContents(n);
        for (const r of range.getClientRects()) take(r);
      }
      for (const el of sheet.querySelectorAll('button, a, input')) take(el.getBoundingClientRect());
      const r1 = (x) => Math.round(x * 10) / 10;
      return { sheetTop: r1(b.top), sheetBottom: r1(b.bottom), firstTop: r1(top), lastFoot: r1(foot),
        above: r1(top - b.top), below: r1(b.bottom - foot), scrolls: document.documentElement.scrollHeight > innerHeight };
    });
    rows.push({ path, width: W, height: H, ...m });
    console.log(`${path} ${W}x${H}: sheet ${m.sheetTop}..${m.sheetBottom}; first line ${m.firstTop}, last foot ${m.lastFoot}; above ${m.above}, below ${m.below}${m.scrolls ? ' (the page scrolls)' : ''}`);
    await context.close();
  }
}
await browser.close(); server.close();
writeFileSync(OUT, `${JSON.stringify({ meta: { dist: DIST }, rows }, null, 1)}\n`);
