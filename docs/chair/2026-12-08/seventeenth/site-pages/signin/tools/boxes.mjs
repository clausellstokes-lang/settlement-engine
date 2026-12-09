#!/usr/bin/env node
/**
 * boxes.mjs (SITE-PAGE SIGNIN 10): THE BOX OF EVERY CONTROL of the sign-in family, in every state the pop-up reaches and on
 * the pages at rest, so a build that should move ONE control's box shows that and nothing else moved.
 *
 * A local production build (the configured one, `proofPages.mjs build`) with every request that leaves the page answered
 * here from fixed data (the lane's stub, as SIGNIN ONE CONTAINER 1's `popup.mjs`): no real account, nothing leaves the
 * machine; the only address typed is nobody@example.invalid. The pop-up is opened as a person opens it: /about, then the
 * header's "Sign In". Widths 1440 x 900 and 390 x 844.
 *
 * Each row: the state, the width, each control in DOM order: its name, tag, and box (left, top, width, height) relative
 * to the region (the dialog, or the page's `main`) to a tenth of a pixel; and the region's own height.
 *
 * RUN:
 *   node boxes.mjs measure --dist <configured dist> --out <file.json>
 *   node boxes.mjs compare <a.json> <b.json>          prints each control whose box differs, old beside new; exit 0 equal
 *   node boxes.mjs pictures --dist <configured dist> --out <dir> --tag <today|built> [--shots a,b]
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [mode, ...args] = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const EMAIL = 'nobody@example.invalid';
const MADE_UP = 'not-a-password';
const USER = { id: '00000000-0000-4000-8000-000000000000', aud: 'authenticated', role: 'authenticated', email: EMAIL,
  identities: [{ id: 'x', provider: 'email' }], app_metadata: { provider: 'email' }, user_metadata: {}, created_at: '2026-12-01T12:00:00Z' };
const SIZES = [[1440, 900], [390, 844]];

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
    s.listen(0, () => ok(s));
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

// A state: where it opens (the pop-up from /about, or a page), and what a person does to reach it.
const STATES = [
  { id: 'popup-signin', act: async () => {} },
  { id: 'popup-signin-error', act: async (s) => { await s.fill('input[type=email]', EMAIL); await s.fill('input[type=password]', MADE_UP); await s.press('Sign in'); await s.wait('[role=alert]'); } },
  { id: 'popup-magic-sent', act: async (s) => { await s.fill('input[type=email]', EMAIL); await s.press('Email me a sign-in link'); await s.waitText('Use a different email'); } },
  { id: 'popup-signup', act: async (s) => { await s.press('Create Account'); await s.waitText('Confirm password'); } },
  { id: 'popup-reset-email', act: async (s) => { await s.press('Forgot password?'); await s.waitText('Continue'); } },
  { id: 'popup-reset-question', act: async (s) => { await s.press('Forgot password?'); await s.fill('input[type=email]', EMAIL); await s.press('Continue'); await s.waitText('Verify answer'); } },
  { id: 'popup-reset-sent', act: async (s) => { await s.press('Forgot password?'); await s.fill('input[type=email]', EMAIL); await s.press('Continue');
    await s.waitText('Verify answer'); await s.fill('input', 'made-up answer'); await s.press('Verify answer'); await s.waitText('Back to sign in'); } },
  { id: 'page-signin', page: '/signin', act: async () => {} },
  { id: 'page-signin-magic-sent', page: '/signin', act: async (s) => { await s.fill('input[type=email]', EMAIL); await s.press('Email me a sign-in link'); await s.waitText('Use a different email'); } },
  { id: 'page-register', page: '/register', act: async () => {} },
  { id: 'page-reset-password', page: '/reset-password', act: async () => {} },
];

function scopeOf(p, sel) {
  const loc = () => p.locator(sel).first();
  return {
    sel,
    fill: (q, v) => loc().locator(q).first().fill(v, { timeout: 8000 }),
    press: async (name) => { await loc().getByRole('button', { name, exact: true }).first().click({ timeout: 8000 }); await p.waitForTimeout(400); },
    wait: (q) => loc().locator(q).first().waitFor({ timeout: 8000 }),
    waitText: (t) => loc().getByText(t, { exact: false }).first().waitFor({ timeout: 8000 }),
  };
}

async function reach(p, base, st) {
  if (st.page) { await p.goto(`${base}${st.page}`, { waitUntil: 'domcontentloaded' }); await settle(p); }
  else {
    await p.goto(`${base}/about`, { waitUntil: 'domcontentloaded' }); await settle(p);
    await p.locator('[aria-label="Sign In"]').first().click({ timeout: 8000 });
    await p.locator('[role="dialog"]').first().waitFor({ timeout: 8000 }); await p.waitForTimeout(600);
  }
  const s = scopeOf(p, st.page ? 'main' : '[role="dialog"]');
  await st.act(s); await p.waitForTimeout(500);
  return s;
}

function readBoxes(sel) {
  const reg = document.querySelector(sel); const R = reg.getBoundingClientRect();
  const t = (v) => Math.round(v * 10) / 10;
  const nameOf = (el) => (el.getAttribute('aria-label') || (el.labels && el.labels[0] && el.labels[0].textContent) || el.textContent || el.placeholder || el.type || el.tagName).replace(/\s+/g, ' ').trim().slice(0, 40);
  const ctl = [...reg.querySelectorAll('button, input, a[href], select, textarea, [tabindex]:not([tabindex="-1"])')].filter(e => e.getBoundingClientRect().height > 0);
  const scroller = [reg, ...reg.querySelectorAll('*')].filter(e => /(auto|scroll)/.test(getComputedStyle(e).overflowY));
  return {
    region: { height: t(R.height), width: t(R.width), scrollHeights: scroller.map(e => e.scrollHeight) },
    controls: ctl.map((e) => { const b = e.getBoundingClientRect(); const sc = scroller.reduce((a, s) => a + s.scrollTop, 0);
      return { name: nameOf(e), tag: e.tagName.toLowerCase(), box: [t(b.left - R.left), t(b.top - R.top + sc), t(b.width), t(b.height)] }; }),
  };
}

async function measure(base, browser) {
  const rows = []; let failed = 0;
  for (const [w, h] of SIZES) {
    for (const st of STATES) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } }); await wire(ctx);
      const p = await ctx.newPage();
      try { const s = await reach(p, base, st); rows.push({ state: st.id, width: w, ...(await p.evaluate(readBoxes, s.sel)) }); }
      catch (e) { failed += 1; rows.push({ state: st.id, width: w, error: String(e.message).split('\n')[0] }); }
      await ctx.close();
    }
  }
  return { rows, failed };
}

function compare(a, b) {
  const A = JSON.parse(readFileSync(a, 'utf8')).rows; const B = JSON.parse(readFileSync(b, 'utf8')).rows;
  const out = []; let moved = 0; let same = 0;
  for (const ra of A) {
    const rb = B.find(r => r.state === ra.state && r.width === ra.width);
    const key = `${ra.state} @${ra.width}`;
    if (!rb || ra.error || rb.error) { out.push(`${key}: UNREACHED ${ra.error || ''} | ${rb ? rb.error || '' : 'missing'}`); moved += 1; continue; }
    if (JSON.stringify(ra.region) !== JSON.stringify(rb.region)) { out.push(`${key}: REGION ${JSON.stringify(ra.region)} -> ${JSON.stringify(rb.region)}`); moved += 1; }
    const n = Math.max(ra.controls.length, rb.controls.length);
    for (let i = 0; i < n; i += 1) {
      const ca = ra.controls[i]; const cb = rb.controls[i];
      if (JSON.stringify(ca) === JSON.stringify(cb)) { same += 1; continue; }
      moved += 1;
      out.push(`${key}: #${i} ${ca ? `${ca.name} [${ca.box.join(', ')}]` : '(none)'} -> ${cb ? `${cb.name} [${cb.box.join(', ')}]` : '(none)'}`);
    }
  }
  out.push(`${moved ? 'MOVED' : 'EQUAL'}: ${same} controls the same, ${moved} lines moved, ${A.length} rows`);
  return { text: out.join('\n'), code: moved ? 1 : 0 };
}

async function pictures(base, browser, dir, tag, shots) {
  mkdirSync(dir, { recursive: true });
  for (const id of shots) {
    const [state, wh] = id.split('@'); const [w, h] = wh.split('x').map(Number);
    const st = STATES.find(s => s.id === state);
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 }); await wire(ctx);
    const p = await ctx.newPage(); await reach(p, base, st);
    await p.screenshot({ path: join(dir, `${state}-${w}-${tag}.jpg`), type: 'jpeg', quality: 70 });
    await ctx.close();
  }
}

async function main() {
  if (mode === 'compare') { const r = compare(args[0], args[1]); console.log(r.text); process.exit(r.code); }
  const dist = opt('dist'); const out = opt('out');
  if (!dist || !out) throw new Error('needs --dist and --out');
  const server = await serve(dist); const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  let code = 0;
  if (mode === 'measure') { const r = await measure(base, browser); writeFileSync(out, JSON.stringify(r, null, 1) + '\n'); code = r.failed ? 1 : 0; }
  else if (mode === 'pictures') await pictures(base, browser, out, opt('tag', 'shot'), opt('shots', '').split(',').filter(Boolean));
  else throw new Error('mode: measure | compare | pictures');
  await browser.close(); server.close(); process.exit(code);
}
main().catch((e) => { console.error(e); process.exit(1); });
