#!/usr/bin/env node
/**
 * addresses.mjs: EACH SIGN-IN ADDRESS, TODAY, BY EXECUTION (SIGNIN ONE CONTAINER 1, unit B).
 *
 * On a local production build (the configured one, built by rebuild-guard/tools/proofPages.mjs) with every request
 * that leaves the page answered here, in the browser, from fixed data (the sign-in lane's stub, SIGNIN 8 states.mjs):
 * no real account, no real address, nothing leaves the machine. The only address typed is nobody@example.invalid.
 *
 * For /signin, /register and /reset-password, each bare and with three `?next=` (a guarded page, an open page, an
 * address off the site), as a VISITOR and as a MEMBER (a made-up session put in the browser's storage before load), it
 * reads after the page settles: the address the reader ends on, the tab's title, the headings, whether the sign-in
 * pop-up is open. For a visitor on /signin and /register it then presses the form's own button with the stub answering
 * a session, and reads where the reader ends (the success road). The same success road is read from the pop-up opened by
 * the header's "Sign In" on /about.
 *
 * RUN: node addresses.mjs --dist <configured dist> --out <file.json> [--plant]
 *   --plant: the member's session is withheld on the member rows (they must then read as a visitor's): the negative
 *   control that the member rows read a signed-in shell and not a stale visitor's.
 * Exit 0 when every row was read, 1 when one failed.
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const PLANT = args.includes('--plant');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const EMAIL = 'nobody@example.invalid';
const MADE_UP = 'not-a-password';
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const TOKEN = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: '00000000-0000-4000-8000-000000000000', email: EMAIL, exp: 4102444800, role: 'authenticated' })}.c2ln`;
const USER = { id: '00000000-0000-4000-8000-000000000000', aud: 'authenticated', role: 'authenticated', email: EMAIL,
  email_confirmed_at: '2026-12-01T12:00:00Z', app_metadata: { provider: 'email' }, user_metadata: {}, created_at: '2026-12-01T12:00:00Z' };
const SESSION = { access_token: TOKEN, token_type: 'bearer', expires_in: 3600, expires_at: 4102444800, refresh_token: 'made-up', user: USER };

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

async function wire(ctx, member) {
  await ctx.route((u) => !/^https?:\/\/(localhost|127\.0\.0\.1)/.test(u.toString()), async (r) => {
    const req = r.request(); const u = new URL(req.url());
    if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    if (u.pathname === '/auth/v1/token') return r.fulfill(json(SESSION));
    if (u.pathname === '/auth/v1/user') return member ? r.fulfill(json(USER)) : r.fulfill(json({ message: 'no session' }, 401));
    if (u.pathname.startsWith('/rest/v1/profiles')) return r.fulfill(json(u.searchParams.get('select') ? [] : {}));
    return r.fulfill(json(req.method() === 'GET' ? [] : {}));
  });
  if (member) {
    await ctx.addInitScript((s) => { try { localStorage.setItem('sb-mock-auth-token', s); } catch { /* none */ } }, JSON.stringify(SESSION));
  }
}

async function read(p) {
  return p.evaluate(() => ({
    at: location.pathname + location.search + location.hash,
    title: document.title,
    dialog: !!document.querySelector('[role="dialog"][aria-labelledby="auth-modal-title"]'),
    headings: [...document.querySelectorAll('main h1, main h2, [role="dialog"] h2')].map(h => h.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 4),
    headerSignIn: !!document.querySelector('[aria-label="Sign In"]'),
  }));
}
const settle = async (p) => { await p.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(1500); };

const ADDRS = ['/signin', '/register', '/reset-password'];
const NEXTS = ['', '?next=%2Faccount', '?next=%2Ffounders', '?next=https%3A%2F%2Fexample.invalid%2F'];

async function main() {
  const dist = opt('dist'); const out = opt('out');
  if (!dist || !out) throw new Error('needs --dist and --out');
  const server = await serve(dist); const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const rows = []; let failed = 0;
  for (const who of ['visitor', 'member']) {
    for (const a of ADDRS) for (const n of NEXTS) {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      await wire(ctx, who === 'member' && !PLANT);
      const p = await ctx.newPage();
      try {
        await p.goto(base + a + n, { waitUntil: 'domcontentloaded' }); await settle(p);
        const r = await read(p);
        const row = { who, open: a + n, ...r };
        if (who === 'visitor' && (a === '/signin' || a === '/register')) {
          // The success road: the form's own fields and button; the stub answers a session.
          const m = p.locator('main#main-content');
          await m.locator('input[type="email"]').first().fill(EMAIL);
          const pw = m.locator('input[type="password"]');
          for (let i = 0; i < await pw.count(); i++) await pw.nth(i).fill(MADE_UP);
          await m.getByRole('button', { name: a === '/signin' ? 'Sign in' : 'Create account', exact: true }).first().click({ timeout: 8000 });
          await settle(p);
          row.afterSuccess = await read(p);
        }
        rows.push(row);
      } catch (e) { failed++; rows.push({ who, open: a + n, fault: String(e.message || e).slice(0, 300) }); }
      await ctx.close();
    }
  }
  // The pop-up's success road, from /about, for comparison.
  for (const page of ['/about', '/signin?next=%2Ffounders']) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await wire(ctx, false);
    const p = await ctx.newPage();
    try {
      await p.goto(base + page, { waitUntil: 'domcontentloaded' }); await settle(p);
      await p.locator('[aria-label="Sign In"]').first().click({ timeout: 8000 }); await p.waitForTimeout(800);
      const before = await read(p);
      const d = p.locator('[role="dialog"]');
      await d.locator('input[type="email"]').first().fill(EMAIL);
      await d.locator('input[type="password"]').first().fill(MADE_UP);
      await d.getByRole('button', { name: 'Sign in', exact: true }).first().click({ timeout: 8000 });
      await settle(p);
      rows.push({ who: 'visitor', open: `${page} then the header's Sign In (the pop-up)`, ...before, afterSuccess: await read(p) });
    } catch (e) { failed++; rows.push({ who: 'visitor', open: `${page} pop-up`, fault: String(e.message || e).slice(0, 300) }); }
    await ctx.close();
  }
  await browser.close(); server.close();
  writeFileSync(out, JSON.stringify({ plant: PLANT, rows }, null, 2) + '\n');
  for (const r of rows) console.log([r.who, r.open, r.fault ? `FAULT ${r.fault}` : `${r.at} | ${r.title} | dialog ${r.dialog} | ${r.headings.join(' / ')}${r.afterSuccess ? ` || after success: ${r.afterSuccess.at} | dialog ${r.afterSuccess.dialog}` : ''}`].join(' | '));
  process.exit(failed ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
