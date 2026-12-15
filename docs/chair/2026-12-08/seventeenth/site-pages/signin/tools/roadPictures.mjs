#!/usr/bin/env node
/**
 * roadPictures.mjs (SITE-PAGE SIGNIN 15, P7's pictures): two roads pressed, on a configured build of a tree.
 *   guide-1440: /about/guide at 1440 x 900, the ladder's "Create a free account" pressed;
 *   library-390: /settlements at 390 x 844, the save-quota strip's "Sign in" pressed.
 * Each picture is the window (at two device pixels to a CSS pixel) as the reader sees it right after the press has settled (not the full page). Every request
 * that leaves the page is answered here from fixed data (no session; an empty answer): no real account, nothing leaves
 * the machine. Motion reduced; the caret hidden.
 *
 * RUN: node roadPictures.mjs --dist <configured dist> --out <dir> --tag <today|built> [--port 4195] [--chromium <path>]
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const DIST = resolve(opt('dist')); const OUT = resolve(opt('out')); const TAG = opt('tag'); const PORT = Number(opt('port', '4195'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
mkdirSync(OUT, { recursive: true });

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

const ROADS = [
  { id: 'guide-1440', W: 1440, H: 900, path: '/about/guide', press: (p) => p.locator('main').getByRole('button', { name: 'Create a free account', exact: true }) },
  { id: 'library-390', W: 390, H: 844, path: '/settlements', press: (p) => p.getByTestId('save-quota-meter').getByRole('button', { name: 'Sign in', exact: true }) },
];
const browser = await chromium.launch(opt('chromium') ? { executablePath: opt('chromium') } : {});
for (const r of ROADS) {
  const context = await browser.newContext({ viewport: { width: r.W, height: r.H }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  await context.route((u) => !/^https?:\/\/(localhost|127\.0\.0\.1)/.test(u.toString()), (route) => {
    const req = route.request(); const u = new URL(req.url());
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    if (u.pathname === '/auth/v1/user') return route.fulfill({ status: 401, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"message":"no session"}' });
    return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: req.method() === 'GET' ? '[]' : '{}' });
  });
  const page = await context.newPage();
  await page.goto(`http://localhost:${PORT}${r.path}`, { waitUntil: 'networkidle' });
  const b = r.press(page);
  await b.scrollIntoViewIfNeeded();
  await b.click();
  await page.getByRole('dialog').waitFor();
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);
  const file = join(OUT, `${r.id}-${TAG}.png`);
  await page.screenshot({ path: file, animations: 'disabled', caret: 'hide' });
  console.log(`${r.id} ${TAG}: at ${new URL(page.url()).pathname}, heading "${await page.locator('#auth-modal-title').textContent()}" -> ${file}`);
  await context.close();
}
await browser.close(); server.close();
