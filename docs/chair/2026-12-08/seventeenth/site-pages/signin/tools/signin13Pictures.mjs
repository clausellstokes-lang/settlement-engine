#!/usr/bin/env node
/**
 * signin13Pictures.mjs (SITE-PAGE SIGNIN 13, P4): TODAY BESIDE BUILT, ONE PICTURE A PAIR.
 *
 * Two local production builds (the configured ones, `proofPages.mjs build`): TODAY (the tree the lane was cut from) and
 * BUILT (the lane's tip). Every request that leaves the page is answered here from fixed data (the lane's stub, as
 * `boxes.mjs`): no real account, nothing leaves the machine; the only address typed is nobody@example.invalid.
 *
 * PAIRS:
 *   popup-<state>@WxH  the pop-up opened as a person opens it (/about, then the header's "Sign In"), then the state
 *                      reached as a person reaches it; the window as it stands (viewport), on both trees.
 *   address-<path>@WxH TODAY: the page at that address, WHOLE (at a desk the full page; at a phone the window at the
 *                      top and the window scrolled to the end, because the fixed bottom bar covers a full-page capture). BUILT: the same address, the window as it
 *                      stands (the landing with the pop-up open over it).
 * Each pane is taken at device scale 2; the pair is the two panes side by side at full size, today on the left, under
 * a one-line label each. No side of a pair exceeds 8,000 pixels (checked; a taller pair would be cut, never scaled).
 *
 * RUN:
 *   node signin13Pictures.mjs --today <configured dist> --built <configured dist> --out <dir>
 *        --today-label "<words>" --built-label "<words>" [--only id,id]
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const EMAIL = 'nobody@example.invalid';
const MADE_UP = 'not-a-password';
const USER = { id: '00000000-0000-4000-8000-000000000000', aud: 'authenticated', role: 'authenticated', email: EMAIL,
  identities: [{ id: 'x', provider: 'email' }], app_metadata: { provider: 'email' }, user_metadata: {}, created_at: '2026-12-01T12:00:00Z' };
const MAX_SIDE = 8000;

function serve(dir) {
  return new Promise((ok) => {
    const s = createServer((req, res) => {
      const pth = decodeURIComponent(req.url.split('?')[0]);
      let f = join(dir, pth);
      if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
      if (!existsSync(f)) f = join(dir, 'index.html');
      res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' });
      createReadStream(f).pipe(res);
    });
    s.listen(0, '127.0.0.1', () => ok(s));
  });
}
const json = (body, status = 200) => ({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) });
async function wire(ctx) {
  await ctx.route((u) => !/^https?:\/\/(localhost|127\.0\.0\.1)/.test(u.toString()), async (r) => {
    const req = r.request(); const u = new URL(req.url());
    if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    if (u.pathname === '/auth/v1/token') return r.fulfill(json({ code: 'invalid_credentials', error_code: 'invalid_credentials', msg: 'Invalid login credentials' }, 400));
    if (u.pathname === '/auth/v1/signup') return r.fulfill(json(USER));
    if (u.pathname === '/auth/v1/otp') return r.fulfill(json({}));
    if (u.pathname === '/auth/v1/user') return r.fulfill(json({ message: 'no session' }, 401));
    if (u.pathname === '/functions/v1/auth-recovery') {
      const body = JSON.parse(req.postData() || '{}');
      if (body.action === 'lookup') return r.fulfill(json({ exists: true, slot: 1, questionId: 'first_street' }));
      if (body.action === 'verify') return r.fulfill(json({ ok: true }));
      return r.fulfill(json({ error: 'unavailable' }, 503));
    }
    return r.fulfill(json(req.method() === 'GET' ? [] : {}));
  });
}
const settle = async (p, ms = 1200) => { await p.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(ms); };

function scopeOf(p) {
  const loc = () => p.locator('[role="dialog"]').first();
  return {
    fill: (q, v) => loc().locator(q).first().fill(v, { timeout: 8000 }),
    press: async (name) => { await loc().getByRole('button', { name, exact: true }).first().click({ timeout: 8000 }); await p.waitForTimeout(400); },
    wait: (q) => loc().locator(q).first().waitFor({ timeout: 8000 }),
    waitText: (t) => loc().getByText(t, { exact: false }).first().waitFor({ timeout: 8000 }),
  };
}

// The pop-up's states, reached as a person reaches them (as boxes.mjs).
const POPUP = {
  signin: async () => {},
  'signin-refused': async (s) => { await s.fill('input[type=email]', EMAIL); await s.fill('input[type=password]', MADE_UP); await s.press('Sign in'); await s.wait('[role=alert]'); },
  'link-sent': async (s) => { await s.fill('input[type=email]', EMAIL); await s.press('Email me a sign-in link'); await s.waitText('Use a different email'); },
  'create-account': async (s) => { await s.press('Create Account'); await s.waitText('Confirm password'); },
  'forgot-1-email': async (s) => { await s.press('Forgot password?'); await s.waitText('Continue'); },
  'forgot-2-question': async (s) => { await s.press('Forgot password?'); await s.fill('input[type=email]', EMAIL); await s.press('Continue'); await s.waitText('Verify answer'); },
  'forgot-3-sent': async (s) => { await s.press('Forgot password?'); await s.fill('input[type=email]', EMAIL); await s.press('Continue');
    await s.waitText('Verify answer'); await s.fill('input', 'made-up answer'); await s.press('Verify answer'); await s.waitText('Back to sign in'); },
};
const PAIRS = [];
for (const [w, h] of [[1440, 900], [390, 844]]) for (const st of Object.keys(POPUP)) PAIRS.push({ id: `popup-${st}@${w}x${h}`, kind: 'popup', st, w, h });
PAIRS.push({ id: 'popup-signin@1440x600', kind: 'popup', st: 'signin', w: 1440, h: 600 });
for (const [w, h] of [[1440, 900], [390, 844]]) for (const a of ['signin', 'register', 'reset-password']) PAIRS.push({ id: `address-${a}@${w}x${h}`, kind: 'address', a, w, h });

async function pane(browser, base, pr, side) {
  const ctx = await browser.newContext({ viewport: { width: pr.w, height: pr.h }, deviceScaleFactor: 2, reducedMotion: 'reduce' }); await wire(ctx);
  const p = await ctx.newPage();
  let full = false;
  if (pr.kind === 'popup') {
    await p.goto(`${base}/about`, { waitUntil: 'domcontentloaded' }); await settle(p);
    await p.locator('[aria-label="Sign In"]').first().click({ timeout: 8000 });
    await p.locator('[role="dialog"]').first().waitFor({ timeout: 8000 }); await p.waitForTimeout(600);
    await POPUP[pr.st](scopeOf(p)); await p.waitForTimeout(500);
  } else {
    await p.goto(`${base}/${pr.a}`, { waitUntil: 'domcontentloaded' }); await settle(p);
    if (side === 'built') { await p.locator('[role="dialog"]').first().waitFor({ timeout: 8000 }); await p.waitForTimeout(600); } else full = true;
  }
  const shot = () => p.screenshot({ type: 'png', animations: 'disabled', caret: 'hide' });
  const bufs = [];
  // A page WHOLE: at a desk, the full page (no fixed bar covers it). At a phone the bottom bar is fixed and would cover
  // the page's foot in a full-page capture, so the page is shown as a person scrolls it: the window at the top, then the
  // window scrolled to the end (the two may overlap).
  if (full && pr.w >= 600) bufs.push(await p.screenshot({ type: 'png', fullPage: true, animations: 'disabled', caret: 'hide' }));
  else if (full) {
    bufs.push(await shot());
    await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(500);
    if (await p.evaluate(() => window.scrollY > 0)) bufs.push(await shot());
  } else bufs.push(await shot());
  const note = { url: new URL(p.url()).pathname, dialog: await p.locator('[role="dialog"]').count(), panes: bufs.length };
  await ctx.close();
  return { bufs, note };
}

async function pair(browser, pr, today, built, labels, out) {
  const a = await pane(browser, today, pr, 'today'); const b = await pane(browser, built, pr, 'built');
  const ctx = await browser.newContext({ viewport: { width: 400, height: 300 }, deviceScaleFactor: 1 }); const p = await ctx.newPage();
  const imgs = (x) => x.bufs.map((b, i) => `${i ? '<div style="background:#fff;padding:6px 16px;margin:16px 0">scrolled to the end</div>' : ''}<img src="data:image/png;base64,${b.toString('base64')}" style="display:block">`).join('');
  await p.setContent(`<!doctype html><html><body style="margin:0;background:#888;font:600 36px/1.2 sans-serif;color:#111">
    <div style="display:flex;gap:40px;padding:20px;align-items:flex-start;width:max-content">
    <div><div style="background:#fff;padding:12px 16px;margin-bottom:16px">${labels[0]}</div>${imgs(a)}</div>
    <div><div style="background:#fff;padding:12px 16px;margin-bottom:16px">${labels[1]}</div>${imgs(b)}</div>
    </div></body></html>`);
  await p.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
  const size = await p.evaluate(() => { const d = document.body.firstElementChild.getBoundingClientRect(); return [Math.ceil(d.width), Math.ceil(d.height)]; });
  if (size[0] > MAX_SIDE) throw new Error(`${pr.id}: width ${size[0]} over ${MAX_SIDE}`);
  const name = pr.id.replace('@', '-').replace('x', '-');
  const parts = Math.ceil(size[1] / MAX_SIDE);
  for (let i = 0; i < parts; i += 1) {
    const y = i * MAX_SIDE; const hh = Math.min(MAX_SIDE, size[1] - y);
    await p.setViewportSize({ width: size[0], height: Math.min(size[1], MAX_SIDE) });
    await p.screenshot({ path: join(out, `${name}${parts > 1 ? `-part${i + 1}` : ''}.jpg`), type: 'jpeg', quality: 72, fullPage: true, clip: { x: 0, y, width: size[0], height: hh } });
  }
  await ctx.close();
  return { id: pr.id, size, parts, today: a.note, built: b.note };
}

async function main() {
  const out = opt('out'); mkdirSync(out, { recursive: true });
  const only = (opt('only', '') || '').split(',').filter(Boolean);
  const sT = await serve(opt('today')); const sB = await serve(opt('built'));
  const today = `http://127.0.0.1:${sT.address().port}`; const built = `http://127.0.0.1:${sB.address().port}`;
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const labels = [opt('today-label', 'TODAY'), opt('built-label', 'BUILT')];
  let failed = 0;
  for (const pr of PAIRS.filter(x => !only.length || only.includes(x.id))) {
    try { console.log(JSON.stringify(await pair(browser, pr, today, built, labels, out))); }
    catch (e) { failed += 1; console.log(`FAILED ${pr.id}: ${String(e.message).split('\n')[0]}`); }
  }
  await browser.close(); sT.close(); sB.close();
  process.exit(failed ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
