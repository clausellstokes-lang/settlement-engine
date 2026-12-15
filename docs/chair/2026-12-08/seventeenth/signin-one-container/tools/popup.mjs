#!/usr/bin/env node
/**
 * popup.mjs: THE SIGN-IN POP-UP, EVERY STATE, AT A PHONE AND A DESK (SIGNIN ONE CONTAINER 1, units C and D).
 *
 * A local production build (the configured one) with every request that leaves the page answered here from fixed data
 * (the sign-in lane's stub): no real account, nothing leaves the machine; the only address typed is
 * nobody@example.invalid. The pop-up is opened as a person opens it: /about, then the header's "Sign In".
 *
 * STATES: signin, signin-error (a refused sign-in), magic-sent, signup, signup-verify, reset-email, reset-question,
 * reset-sent. SIZES: 390 x 844, 390 x 500 (A STAND-IN for a phone with its keyboard up: the visual viewport a keyboard
 * leaves; a real keyboard is not emulated), 1440 x 900, 1440 x 600 (a short desk window).
 *
 * FOR EACH: the dialog's top and height, the viewport's height; the scroller (the dialog's own element that a person can
 * scroll, if any); every control: on the FIRST SCREEN whole (inside the viewport and every clipping box above it), and
 * REACHABLE by the wheel (the wheel turned over the dialog until nothing moves, the control whole at some step); the TAB
 * WALK from the dialog's first focus: each step's control, whether inside the dialog, whether whole in view; the
 * dialog's words (its text, whitespace folded). The PAGES' words are read too (/signin, /register, /reset-password and
 * its steps, at 1440) for unit C.
 *
 * RUN:
 *   node popup.mjs measure --dist <configured dist> --out <file.json> [--plant]
 *   node popup.mjs pictures --dist <configured dist> --out <dir>
 * --plant: the dialog's body is made unscrollable and 600 px of empty space is put above its form in every state: the
 * reachability and first-screen readings must then fail at 390 x 500 (the negative control). Exit 0 when every state was
 * reached, 1 when one was not.
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [mode, ...args] = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const PLANT = args.includes('--plant');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const EMAIL = 'nobody@example.invalid';
const MADE_UP = 'not-a-password';
const USER = { id: '00000000-0000-4000-8000-000000000000', aud: 'authenticated', role: 'authenticated', email: EMAIL,
  identities: [{ id: 'x', provider: 'email' }], app_metadata: { provider: 'email' }, user_metadata: {}, created_at: '2026-12-01T12:00:00Z' };
const SIZES = [[390, 844], [390, 500], [1440, 900], [1440, 600]];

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
const D = '[role="dialog"]';
async function press(p, name) { await p.locator(D).getByRole('button', { name, exact: true }).first().click({ timeout: 8000 }); await p.waitForTimeout(500); }
async function fillIn(p, sel, v, nth = 0) { await p.locator(D).locator(sel).nth(nth).fill(v, { timeout: 8000 }); }
async function waitIn(p, text) { await p.locator(D).getByText(text, { exact: false }).first().waitFor({ timeout: 8000 }); }

const STATES = [
  { id: 'signin', act: async () => {}, mark: 'Forgot password?' },
  { id: 'signin-error', act: async (p) => { await fillIn(p, 'input[type=email]', EMAIL); await fillIn(p, 'input[type=password]', MADE_UP); await press(p, 'Sign in'); }, mark: 'Forgot password?', after: 'error' },
  { id: 'magic-sent', act: async (p) => { await fillIn(p, 'input[type=email]', EMAIL); await press(p, 'Email me a sign-in link'); }, mark: 'Use a different email' },
  { id: 'signup', act: async (p) => { await press(p, 'Create Account'); }, mark: 'Confirm password' },
  { id: 'signup-verify', act: async (p) => { await press(p, 'Create Account'); await fillIn(p, 'input[type=email]', EMAIL);
    await fillIn(p, 'input[type=password]', MADE_UP, 0); await fillIn(p, 'input[type=password]', MADE_UP, 1); await press(p, 'Create account'); }, mark: 'We sent a confirmation link' },
  { id: 'reset-email', act: async (p) => { await press(p, 'Forgot password?'); }, mark: 'Continue' },
  { id: 'reset-question', act: async (p) => { await press(p, 'Forgot password?'); await fillIn(p, 'input[type=email]', EMAIL); await press(p, 'Continue'); }, mark: 'Verify answer' },
  { id: 'reset-sent', act: async (p) => { await press(p, 'Forgot password?'); await fillIn(p, 'input[type=email]', EMAIL); await press(p, 'Continue');
    await waitIn(p, 'Verify answer'); await fillIn(p, 'input', 'made-up answer'); await press(p, 'Verify answer'); }, mark: 'That matched' },
];

// In the page: every control of the dialog, whole in view or not (the viewport and every clipping box above it).
function readDialog() {
  const dlg = document.querySelector('[role="dialog"]');
  const whole = (el) => {
    const r = el.getBoundingClientRect(); if (r.width === 0 || r.height === 0) return false;
    if (r.top < -0.5 || r.left < -0.5 || r.bottom > innerHeight + 0.5 || r.right > innerWidth + 0.5) return false;
    for (let a = el.parentElement; a; a = a.parentElement) {
      const cs = getComputedStyle(a);
      if (cs.overflowY !== 'visible' || cs.overflowX !== 'visible') {
        const c = a.getBoundingClientRect();
        if (r.top < c.top - 0.5 || r.bottom > c.bottom + 0.5) return false;
      }
    }
    return true;
  };
  const nameOf = (el) => (el.getAttribute('aria-label') || (el.labels && el.labels[0] && el.labels[0].textContent) || el.textContent || el.placeholder || el.type || el.tagName).replace(/\s+/g, ' ').trim().slice(0, 40);
  const ctl = [...dlg.querySelectorAll('button, input, a[href], select, textarea, [tabindex]:not([tabindex="-1"])')].filter(e => e.getBoundingClientRect().height > 0);
  const scroller = [...dlg.querySelectorAll('*'), dlg].find(e => { const cs = getComputedStyle(e); return /(auto|scroll)/.test(cs.overflowY) && e.scrollHeight > e.clientHeight + 1; });
  const r = dlg.getBoundingClientRect();
  return {
    dialog: { top: Math.round(r.top), height: Math.round(r.height), bottom: Math.round(r.bottom) }, viewport: innerHeight,
    scroller: scroller ? { scrollHeight: scroller.scrollHeight, clientHeight: scroller.clientHeight, scrollTop: Math.round(scroller.scrollTop) } : null,
    controls: ctl.map(e => ({ name: nameOf(e), whole: whole(e) })),
    heading: (document.getElementById('auth-modal-title') || {}).textContent || null,
    words: dlg.innerText.replace(/\s+/g, ' ').trim(),
    focus: document.activeElement && dlg.contains(document.activeElement) ? nameOf(document.activeElement) : null,
  };
}
function focusInfo() {
  const dlg = document.querySelector('[role="dialog"]'); const el = document.activeElement;
  if (!el || el === document.body) return { name: '(body)', inside: false, whole: false };
  const r = el.getBoundingClientRect();
  let whole = r.top >= -0.5 && r.bottom <= innerHeight + 0.5 && r.height > 0;
  for (let a = el.parentElement; a && whole; a = a.parentElement) {
    const cs = getComputedStyle(a);
    if (cs.overflowY !== 'visible') { const c = a.getBoundingClientRect(); if (r.top < c.top - 0.5 || r.bottom > c.bottom + 0.5) whole = false; }
  }
  const name = (el.getAttribute('aria-label') || (el.labels && el.labels[0] && el.labels[0].textContent) || el.textContent || el.placeholder || el.tagName).replace(/\s+/g, ' ').trim().slice(0, 40);
  return { name, inside: !!(dlg && dlg.contains(el)), whole };
}

async function open(p, base) {
  await p.goto(`${base}/about`, { waitUntil: 'domcontentloaded' }); await settle(p);
  await p.locator('[aria-label="Sign In"]').first().click({ timeout: 8000 });
  await p.locator(D).first().waitFor({ timeout: 8000 }); await p.waitForTimeout(600);
  if (PLANT) await p.evaluate(() => { const d = document.querySelector('[role="dialog"]'); d.querySelectorAll('*').forEach(e => { if (/(auto|scroll)/.test(getComputedStyle(e).overflowY)) e.style.overflowY = 'hidden'; });
    const f = d.querySelector('.sg-signin-modal') || d.lastElementChild; const s = document.createElement('div'); s.style.height = '600px'; f.prepend(s); });
}

async function measure(base, browser) {
  const out = []; let failed = 0;
  for (const [w, h] of SIZES) for (const st of STATES) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } }); await wire(ctx);
    const p = await ctx.newPage();
    const row = { size: `${w}x${h}`, state: st.id };
    try {
      await open(p, base); await st.act(p); await waitIn(p, st.mark); await p.waitForTimeout(400);
      const first = await p.evaluate(readDialog);
      // The wheel over the dialog, until nothing moves; the union of controls whole at any step.
      const box = await p.locator(D).first().boundingBox();
      await p.mouse.move(box.x + box.width / 2, Math.max(1, Math.min(h - 2, box.y + box.height / 2)));
      const seen = new Set(first.controls.filter(c => c.whole).map(c => c.name));
      let last = -1;
      for (let i = 0; i < 40; i++) {
        await p.mouse.wheel(0, 120); await p.waitForTimeout(120);
        const r = await p.evaluate(readDialog);
        r.controls.filter(c => c.whole).forEach(c => seen.add(c.name));
        const pos = r.scroller ? r.scroller.scrollTop : -2;
        if (pos === last) break; last = pos;
      }
      // The Tab walk from the dialog's first focus (the shell puts it on "Close"), from the top.
      await p.evaluate(() => { const d = document.querySelector('[role="dialog"]'); d.querySelectorAll('*').forEach(e => { e.scrollTop = 0; }); });
      await p.locator(D).getByRole('button', { name: 'Close' }).first().focus();
      const walk = [await p.evaluate(focusInfo)];
      for (let i = 0; i < 24; i++) {
        await p.keyboard.press('Tab'); await p.waitForTimeout(60);
        const f = await p.evaluate(focusInfo); walk.push(f);
        if (!f.inside) break;
      }
      Object.assign(row, { reached: true, ...first, reachable: first.controls.map(c => ({ name: c.name, reachable: seen.has(c.name) })), walk });
    } catch (e) { failed++; Object.assign(row, { reached: false, fault: String(e.message || e).slice(0, 300) }); }
    out.push(row); await ctx.close();
    const brief = row.reached
      ? `dialog ${row.dialog.top}+${row.dialog.height}/${row.viewport} scroller ${row.scroller ? `${row.scroller.clientHeight}/${row.scroller.scrollHeight}` : 'none'} first ${row.controls.filter(c => c.whole).length}/${row.controls.length} reach ${row.reachable.filter(c => c.reachable).length}/${row.controls.length} tab-out-of-view ${row.walk.filter(f => f.inside && !f.whole).map(f => f.name).join(',') || '-'} tab-leaves-at ${row.walk.findIndex(f => !f.inside)} head "${row.heading}"`
      : `FAULT ${row.fault}`;
    console.log(`${row.size} ${row.state}: ${brief}`);
  }
  // The pages' words, at 1440, for unit C.
  const pages = [];
  for (const [id, path, act] of [
    ['signin', '/signin', async () => {}], ['register', '/register', async () => {}], ['reset-email', '/reset-password', async () => {}],
    ['reset-question', '/reset-password', async (p) => { await p.locator('main input[type=email]').fill(EMAIL); await p.locator('main').getByRole('button', { name: 'Continue', exact: true }).click(); await p.locator('main').getByText('Verify answer').first().waitFor(); }],
    ['register-verify', '/register', async (p) => { const m = p.locator('main'); await m.locator('input[type=email]').fill(EMAIL); const pw = m.locator('input[type=password]'); await pw.nth(0).fill(MADE_UP); await pw.nth(1).fill(MADE_UP);
      await m.getByRole('button', { name: 'Create account', exact: true }).click(); await m.getByText('We sent a confirmation link').first().waitFor(); }],
  ]) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }); await wire(ctx);
    const p = await ctx.newPage();
    try { await p.goto(base + path, { waitUntil: 'domcontentloaded' }); await settle(p); await act(p); await p.waitForTimeout(300);
      pages.push({ id, words: await p.evaluate(() => document.querySelector('main#main-content').innerText.replace(/\s+/g, ' ').trim()) });
    } catch (e) { failed++; pages.push({ id, fault: String(e.message || e).slice(0, 200) }); }
    await ctx.close();
  }
  return { rows: out, pages, failed };
}

async function pictures(base, browser, dir) {
  mkdirSync(dir, { recursive: true });
  for (const [w, h] of [[390, 844], [390, 500], [1440, 900]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 }); await wire(ctx);
    const p = await ctx.newPage();
    await open(p, base); await press(p, 'Create Account'); await waitIn(p, 'Confirm password'); await p.waitForTimeout(500);
    // Top and bottom; where the dialog does not scroll the two are one picture, taken once (the name says "whole").
    const scrolls = await p.evaluate(() => [...document.querySelectorAll('[role="dialog"] *')].some(e => /(auto|scroll)/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 1));
    await p.screenshot({ path: join(dir, `popup-create-account-${w}x${h}-${scrolls ? 'top' : 'whole'}.jpg`), type: 'jpeg', quality: 72 });
    if (scrolls) {
      await p.evaluate(() => { const d = document.querySelector('[role="dialog"]'); d.querySelectorAll('*').forEach(e => { e.scrollTop = e.scrollHeight; }); });
      await p.waitForTimeout(300);
      await p.screenshot({ path: join(dir, `popup-create-account-${w}x${h}-bottom.jpg`), type: 'jpeg', quality: 72 });
    }
    if (h !== 500) {
      await p.goto(`${base}/register`, { waitUntil: 'domcontentloaded' }); await settle(p);
      await p.screenshot({ path: join(dir, `page-register-${w}-full.jpg`), type: 'jpeg', quality: 72, fullPage: true });
    }
    await ctx.close();
  }
  // The short desk window: the sign-in state, cut at its top and its bottom.
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 600 }, deviceScaleFactor: 2 }); await wire(ctx);
  const p = await ctx.newPage(); await open(p, base);
  await p.screenshot({ path: join(dir, 'popup-signin-1440x600-cut.jpg'), type: 'jpeg', quality: 72 });
  await ctx.close();
}

async function main() {
  const dist = opt('dist'); const out = opt('out');
  if (!dist || !out) throw new Error('needs --dist and --out');
  const server = await serve(dist); const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  let code = 0;
  if (mode === 'measure') { const r = await measure(base, browser); writeFileSync(out, JSON.stringify({ plant: PLANT, ...r }, null, 2) + '\n'); code = r.failed ? 1 : 0; }
  else if (mode === 'pictures') await pictures(base, browser, out);
  else throw new Error('mode: measure | pictures');
  await browser.close(); server.close(); process.exit(code);
}
main().catch((e) => { console.error(e); process.exit(1); });
