#!/usr/bin/env node
/**
 * SITE-PAGE SIGNIN 9: the pictures of unit 2 (New password), "Today" beside "Built", at 1440 x 900 and 390 x 844.
 *
 *   node signin9Pictures.mjs --tree <checkout> --label today|built --out <dir> [--chromium /opt/pw-browsers/chromium]
 *
 * Starts the checkout's CONFIGURED dev server (the e2e suite's dummy service address, port 5176), answers every request
 * to the sign-in service inside the browser from fixed data (no account, nothing leaves the machine), and takes:
 *   newpassword-<w>-<label>.png  1 s after "Set new password" is pressed (today: "Working..."; built: the success line)
 *   signin-<w>-<label>.png       the sign-in 3 s after the press (today: the page never gets there, so the sign-in
 *                                as a signed-out visitor sees it; built: the sign-in the page took the person to, with its line)
 */
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const tree = resolve(opt('tree')); const label = opt('label'); const out = resolve(opt('out'));
mkdirSync(out, { recursive: true });

const PORT = 5176; const BASE = `http://localhost:${PORT}`;
const EMAIL = 'nobody@example.invalid'; const MADE_UP = 'not-a-password';
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const TOKEN = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: '00000000-0000-4000-8000-000000000000', email: EMAIL, exp: 4102444800, role: 'authenticated' })}.c2ln`;
const USER = { id: '00000000-0000-4000-8000-000000000000', aud: 'authenticated', role: 'authenticated', email: EMAIL,
  email_confirmed_at: '2026-12-01T12:00:00Z', app_metadata: { provider: 'email' }, user_metadata: {}, created_at: '2026-12-01T12:00:00Z' };
const RECOVERY = `/set-new-password#access_token=${TOKEN}&refresh_token=made-up&expires_in=3600&expires_at=4102444800&token_type=bearer&type=recovery`;
const json = (body, status = 200) => ({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) });

const server = spawn('npx', ['vite', '--mode', 'e2e', '--port', String(PORT), '--strictPort'], {
  cwd: tree, stdio: 'ignore', detached: true,
  env: { ...process.env, VITE_SUPABASE_URL: 'https://mock.supabase.co', VITE_SUPABASE_ANON_KEY: 'mock-anon-key-for-e2e', VITE_E2E_LOCAL_DATA: 'false' },
});
const stop = () => { try { process.kill(-server.pid); } catch { /* gone */ } };
try {
  for (let i = 0; i < 120; i++) { try { if ((await fetch(BASE)).ok) break; } catch { /* not yet */ } await new Promise((r) => setTimeout(r, 500)); }
  const browser = await chromium.launch(opt('chromium') ? { executablePath: opt('chromium') } : {});
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
    await ctx.route('https://mock.supabase.co/**', (r) => {
      const req = r.request(); const u = new URL(req.url());
      if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
      if (u.pathname === '/auth/v1/user') return r.fulfill(json(USER));
      if (u.pathname === '/auth/v1/logout') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*' } });
      return r.fulfill(json(u.pathname.startsWith('/rest/v1/') ? [] : {}));
    });
    const p = await ctx.newPage();
    await p.goto(`${BASE}${RECOVERY}`);
    const main = p.locator('main#main-content');
    await main.getByRole('button', { name: 'Set new password', exact: true }).waitFor({ timeout: 30000 });
    const pw = main.locator('input[type=password]');
    await pw.nth(0).fill(MADE_UP); await pw.nth(1).fill(MADE_UP);
    await main.getByRole('button', { name: 'Set new password', exact: true }).click();
    await p.waitForTimeout(1000);
    await p.screenshot({ path: `${out}/newpassword-${w}-${label}.png` });
    await p.waitForTimeout(2000);
    if (new URL(p.url()).pathname !== '/signin') {
      // Today the reset link's session is still alive here, and the sign-in sends a signed-in person on to /create: the
      // sign-in is taken as a signed-out visitor sees it (this browser's storage emptied first).
      await p.evaluate(() => localStorage.clear()); await p.goto(`${BASE}/signin`); await p.waitForTimeout(1500);
    }
    await p.screenshot({ path: `${out}/signin-${w}-${label}.png` });
    console.log(`${label} ${w}: newpassword and signin taken (${new URL(p.url()).pathname})`);
    await ctx.close();
  }
  await browser.close();
} finally { stop(); }
