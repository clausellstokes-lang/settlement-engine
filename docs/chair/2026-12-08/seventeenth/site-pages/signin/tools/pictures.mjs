#!/usr/bin/env node
/**
 * pictures.mjs: THE SIGN-IN FAMILY, TODAY BESIDE REBUILT (SITE-PAGE SIGNIN 2, letter (d)).
 *
 * Serves two production builds (the base's and the tip's), takes ONE viewport of each in a named state, and sets
 * them side by side in one JPEG (quality 70): today on the left, rebuilt on the right, a one-line caption above.
 * The sign-in service is answered by a refusal (nothing leaves the machine); motion is reduced.
 *
 * RUN: node pictures.mjs --base <base dist> --tip <tip dist> --out <dir> [--shots signin-rest-1440,...] [--scale 0.5]
 *   A shot is <page>-<state>-<width>; pages: signin; states: rest, error, refusal, focus.
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync, writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const BASE = resolve(opt('base')); const TIP = resolve(opt('tip')); const OUT = resolve(opt('out'));
const SCALE = Number(opt('scale', '0.5'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };

function serve(dir, port) {
  return new Promise((ok) => {
    const s = createServer((req, res) => {
      const p = decodeURIComponent(req.url.split('?')[0]);
      let f = join(dir, p);
      if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
      if (!existsSync(f)) f = join(dir, 'index.html');
      res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' });
      createReadStream(f).pipe(res);
    });
    s.listen(port, () => ok(s));
  });
}

const REFUSE = { status: 400, contentType: 'application/json', body: JSON.stringify({ code: 'invalid_credentials', error_code: 'invalid_credentials', msg: 'Invalid login credentials' }) };

const PAGES = {
  signin: { path: '/signin', name: 'Sign in' },
  register: { path: '/register', name: 'Register' },
  'reset-password': { path: '/reset-password', name: 'Reset password' },
  'set-new-password': { path: '/set-new-password', name: 'New password' },
  'verify-email': { path: '/verify-email', name: 'Verify' },
  'confirm-email': { path: '/confirm-email', name: 'Confirmed' },
  // the sign-in pop-up (SITE-PAGE SIGNIN 7): opened over /create by the header's "Sign In"; its states act inside it
  modal: { path: '/create', name: 'The sign-in pop-up (over Create)', modal: true },
};
const STATES = {
  rest: { caption: 'at rest', go: async () => {} },
  refusal: { caption: 'sent from a guarded page (/account): the refusal line', query: '?next=%2Faccount', go: async () => {} },
  error: { caption: 'a wrong password: the error note', go: async (p) => {
    await p.locator('input[type=email]').fill('reader@example.com');
    await p.locator('input[type=password]').first().fill('not-a-real-password');
    await p.getByRole('button', { name: /^Sign in$/i }).last().click();
    await p.getByRole('alert').first().waitFor({ timeout: 8000 });
  } },
  focus: { caption: 'the email field reached by the Tab key: the focus ring', go: async (p) => {
    for (let i = 0; i < 12; i++) {
      await p.keyboard.press('Tab');
      if (await p.evaluate(() => document.activeElement?.getAttribute('type') === 'email')) break;
    }
  } },
};

async function shot(browser, port, page, state, width) {
  const ctx = await browser.newContext({ viewport: { width, height: width >= 1000 ? 900 : 844 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  await ctx.route((u) => !/^https?:\/\/(localhost|127\.0\.0\.1)/.test(u.toString()), (r) => (r.request().method() === 'POST' ? r.fulfill(REFUSE) : r.fulfill({ status: 200, contentType: 'application/json', body: '{}' })));
  const p = await ctx.newPage();
  await p.goto(`http://localhost:${port}${PAGES[page].path}${STATES[state].query || ''}`);
  await p.waitForLoadState('networkidle').catch(() => {});
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  if (PAGES[page].modal) {
    await p.getByRole('button', { name: /^Sign[\s-]?In$/i }).first().click({ timeout: 8000 });
    await p.waitForSelector('[role=dialog]'); await p.waitForTimeout(600);
  }
  await STATES[state].go(PAGES[page].modal ? p.locator('[role=dialog]') : p, p);
  await p.waitForTimeout(400);
  const buf = await p.screenshot({ animations: 'disabled', caret: 'hide' });
  await ctx.close();
  return buf;
}

const sb = await serve(BASE, 4201); const st = await serve(TIP, 4202);
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
mkdirSync(OUT, { recursive: true });
const wanted = (opt('shots', 'signin-rest-1440,signin-rest-390,signin-error-1440,signin-error-390,signin-refusal-1440,signin-refusal-390,signin-focus-1440,signin-focus-390')).split(',');
for (const id of wanted) {
  const m = id.match(/^(.+)-(rest|error|refusal|focus)-(\d+)$/);
  const [, page, state, w] = m; const width = Number(w);
  const a = await shot(browser, 4201, page, state, width); const b = await shot(browser, 4202, page, state, width);
  const ctx = await browser.newContext({ viewport: { width: 400, height: 300 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const imgW = Math.round(width * (width >= 1000 ? SCALE : 1));
  const html = `<body style="margin:0;background:#fff;font:15px sans-serif"><div style="padding:8px 12px">${PAGES[page].name}, ${width} px wide, ${STATES[state].caption}. Left: today. Right: rebuilt.</div>
    <div style="display:flex;gap:12px;padding:0 12px 12px"><img style="width:${imgW}px;border:1px solid #999" src="data:image/png;base64,${a.toString('base64')}"><img style="width:${imgW}px;border:1px solid #999" src="data:image/png;base64,${b.toString('base64')}"></div></body>`;
  await p.setContent(html); await p.waitForTimeout(200);
  const file = join(OUT, `${id}.jpg`);
  await p.screenshot({ path: file, type: 'jpeg', quality: 70, fullPage: true });
  await ctx.close();
  console.log(`${file} ${Math.round(readFileSync(file).length / 1024)} KB`);
}
await browser.close(); sb.close(); st.close();
