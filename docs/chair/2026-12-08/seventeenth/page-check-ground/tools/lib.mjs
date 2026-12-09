// lib.mjs: PAGE CHECK GROUND's shared helpers (2026-12-09). A static server for a built dist/ (a prerendered
// page's own index.html first, then the app shell), the installed Chromium, a page opened as the lane's tools open
// one (1440 x 900, or 390 x 844 as a phone with touch), settled, and the in-page probes the readings share.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { pw = require('/opt/node-tools/node_modules/playwright'); }
export const chromium = { launch: (o = {}) => pw.chromium.launch({ executablePath: '/opt/pw-browsers/chromium', ...o }) };

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp4': 'video/mp4', '.webm': 'video/webm', '.ico': 'image/x-icon', '.txt': 'text/plain', '.xml': 'text/xml' };

export function serve(dist, port) {
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const cands = [join(dist, path), join(dist, path, 'index.html'), join(dist, 'index.html')];
    const f = cands.find((c) => existsSync(c) && statSync(c).isFile());
    res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(readFileSync(f));
  });
  return new Promise((ok) => server.listen(port, () => ok(server)));
}

export function args(argv, defaults = {}) {
  const o = { ...defaults };
  for (let i = 0; i < argv.length; i++) {
    const m = /^--([\w-]+)(?:=(.*))?$/.exec(argv[i]);
    if (!m) continue;
    if (m[2] !== undefined) o[m[1]] = m[2];
    else if (argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) o[m[1]] = argv[++i];
    else o[m[1]] = true;
  }
  return o;
}

/** The e2e build's own mock-auth seam (e2e/support/pageProof.js AUTH): a signed-in person without any account. */
export async function authRecords(tree) {
  const m = await import(join(tree, 'e2e/support/pageProof.js'));
  return m.AUTH;
}

export async function openPage(browser, { base, route, width, who = null, auth = null, reducedMotion = true }) {
  const phone = +width < 600;
  const ctx = await browser.newContext({ viewport: { width: +width, height: phone ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB',
    isMobile: phone, hasTouch: phone, reducedMotion: reducedMotion ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage();
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
  await p.addInitScript((rec) => {
    try { localStorage.clear(); sessionStorage.clear(); } catch { /* none */ }
    if (rec) { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(rec)); } catch { /* none */ } }
  }, who && auth ? auth[who] : null);
  await p.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await settle(p);
  return { ctx, p };
}

export async function settle(p) {
  try { await p.waitForSelector('[data-sf-route-loading]', { state: 'detached', timeout: 15000 }); } catch { /* none */ }
  await p.evaluate(async () => {
    for (const f of ['16px Lora', 'bold 16px Lora', 'italic 16px Lora', '16px Nunito', 'bold 16px Nunito']) { try { await document.fonts.load(f); } catch { /* absent */ } }
    await document.fonts.ready;
    await new Promise((ok) => { let last = -1; let st = 0; let n = 0; const t = () => { const h = document.documentElement.scrollHeight; st = h === last ? st + 1 : 0; last = h; n++; if (st >= 8 || n > 600) ok(); else requestAnimationFrame(t); }; requestAnimationFrame(t); });
  });
  await p.waitForTimeout(400);
}

export async function scrollTo(p, where) {
  await p.evaluate((w) => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const y = w === 'top' ? 0 : w === 'end' ? max : w === 'third' ? Math.round(document.documentElement.scrollHeight / 3) : +w;
    window.scrollTo(0, y);
  }, where);
  await p.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(ok, 250)))));
  // the end may move once the footer settles: scroll again
  if (where === 'end') await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await p.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(ok, 250)))));
}

/** In-page source: a stable key (its path of tag:nth-child from body) and a short label for an element. */
export const KEY_SRC = `(el) => { const parts = []; for (let e = el; e && e !== document.body; e = e.parentElement) { const i = [...e.parentElement.children].indexOf(e); parts.push(e.tagName.toLowerCase() + ':' + i); } return parts.reverse().join('/'); }`;
export const LABEL_SRC = `(el) => { const t = (el.getAttribute('aria-label') || el.getAttribute('title') || el.innerText || el.getAttribute('role') || '').trim().replace(/\\s+/g, ' ').slice(0, 40); return el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\\s+/).slice(0, 2).join('.') : '') + (t ? ' "' + t + '"' : ''); }`;
