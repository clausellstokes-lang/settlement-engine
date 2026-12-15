#!/usr/bin/env node
/**
 * accountPictures.mjs (SITE-PAGE SIGNIN 16, unit 3): the two buttons on Create whose words promise an account, pressed,
 * on a configured build of a tree. A sibling of roadPictures.mjs (SIGNIN 15), which is fixed to its own two roads.
 *   cap-1440: /create at 1440 x 900, the day's free generations spent (the browser's own counter, seeded before the page
 *             loads), "Create free account →" pressed;
 *   save-390: /create at 390 x 844, a town forged in the browser, then "Save this town. Free account →" pressed.
 * Each picture is the window (at two device pixels to a CSS pixel) as the reader sees it right after the press has
 * settled (not the full page). Every request that leaves the page is answered here from fixed data (no session; an empty
 * answer): no real account, nothing leaves the machine. Motion reduced; the caret hidden.
 *
 * RUN:  node accountPictures.mjs --dist <configured dist> --out <dir> --tag <today|built> [--port 4196] [--chromium <path>]
 * JOIN: node accountPictures.mjs --join --out <dir> [--chromium <path>]
 *       sets each road's `today` beside its `built` (a white gap between) as `<road>-today-beside-built.png`.
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const OUT = resolve(opt('out')); const TAG = opt('tag'); const PORT = Number(opt('port', '4196'));
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch(opt('chromium') ? { executablePath: opt('chromium') } : {});

const ROADS = [
  { id: 'cap-1440', W: 1440, H: 900, cap: true,
    press: async (p) => p.getByLabel('Anonymous settlement generator').getByRole('button', { name: 'Create free account →', exact: true }) },
  { id: 'save-390', W: 390, H: 844, cap: false,
    press: async (p) => {
      const hero = p.getByLabel('Anonymous settlement generator');
      await hero.locator('[data-settlement-size="town"]').click();
      await hero.getByRole('button', { name: /^Forge|^Begin|town/i }).last().click();
      const save = p.getByRole('button', { name: /^Save this .+\. Free account →$/ });
      await save.waitFor({ timeout: 60000 });
      return save;
    } },
];

if (args.includes('--join')) {
  const GAP = 24;
  for (const r of ROADS) {
    const a = join(OUT, `${r.id}-today.png`); const b = join(OUT, `${r.id}-built.png`);
    const w = r.W * 2; const h = r.H * 2;
    const page = await browser.newPage({ viewport: { width: w * 2 + GAP, height: h }, deviceScaleFactor: 1 });
    const src = (f) => `data:image/png;base64,${readFileSync(f).toString('base64')}`;
    await page.setContent(`<body style="margin:0;background:#fff;display:flex;gap:${GAP}px"><img src="${src(a)}" width="${w}" height="${h}"><img src="${src(b)}" width="${w}" height="${h}"></body>`);
    await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
    const file = join(OUT, `${r.id}-today-beside-built.png`);
    await page.screenshot({ path: file });
    console.log(`${r.id}: ${w * 2 + GAP} x ${h} -> ${file}`);
    await page.close();
  }
  await browser.close();
  process.exit(0);
}

const DIST = resolve(opt('dist'));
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

for (const r of ROADS) {
  const context = await browser.newContext({ viewport: { width: r.W, height: r.H }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  await context.route((u) => !/^https?:\/\/(localhost|127\.0\.0\.1)/.test(u.toString()), (route) => {
    const req = route.request(); const u = new URL(req.url());
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    if (u.pathname === '/auth/v1/user') return route.fulfill({ status: 401, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"message":"no session"}' });
    return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: req.method() === 'GET' ? '[]' : '{}' });
  });
  if (r.cap) {
    await context.addInitScript(() => {
      const n = new Date();
      const date = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
      try { localStorage.setItem('sf.anon.gens', JSON.stringify({ date, full: 99, reroll: 99 })); } catch { /* none */ }
    });
  }
  const page = await context.newPage();
  await page.goto(`http://localhost:${PORT}/create`, { waitUntil: 'networkidle' });
  const b = await r.press(page);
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
