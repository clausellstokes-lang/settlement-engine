#!/usr/bin/env node
/**
 * firstScreen.mjs: WHICH CONTROLS OF A PAGE STAND WHOLE ON THE FIRST SCREEN (SITE-PAGE SIGNIN 3, unit (1)).
 *
 * THE RULE IT HOLDS (the chair, 2026-12-08): every control that stands whole on today's first screen stands whole on
 * the rebuilt's, at 1440 x 900 and at 390 x 844, with the refusal line showing and without.
 *
 * A control is a visible button, link, input or labelled checkbox of the page's own (the site's header, its footer
 * and the two floating scroll buttons are set aside: they are not the page's and they do not move). It stands whole
 * when its box, at rest with no scroll, lies inside the VISIBLE screen: the viewport less the fixed bars across it (the
 * header above; the pinned footer at a desk, the bottom navigation on a phone, below), left >= 0, right <= the width. A control is named by its role and its accessible words, so base and tip compare by
 * name. The sign-in service is answered by a refusal; nothing leaves the machine.
 *
 * RUN:
 *   node firstScreen.mjs measure --dist <configured dist> --out <file.json> [--pages signin,...]
 *   node firstScreen.mjs check   --ref <base.json> --dist <tip configured dist> [--pages ...] [--plant]
 *     check: every control whole in the reference is whole on the tip, at each page, width and state; prints HOLDS
 *     or the controls that fell below the screen, and exits 0 or 1. --plant pushes the page's closing line down by
 *     one screen in the tip (a style injected after load), so the check must FAIL: the arm's negative control.
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync, writeFileSync, readFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [mode, ...args] = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const has = (k) => args.includes(`--${k}`);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const PAGES = { signin: '/signin', register: '/register', 'reset-password': '/reset-password', 'set-new-password': '/set-new-password',
  'verify-email': '/verify-email', 'confirm-email': '/confirm-email', modal: '/create' };
const SIZES = [[1440, 900], [390, 844]];
const STATES = { rest: '', refusal: '?next=%2Faccount' };
// THE POP-UP (SITE-PAGE SIGNIN 7): the sign-in dialog the shell opens over /create, opened by the header's "Sign In".
// Its controls are the dialog's (band and panel); its visible screen is the viewport cut to the dialog's scrolling body
// on a phone (the body owns the scroll there) and to the dialog's own box at a desk. Its states: at rest, and with the
// sign-in refused (an email and a password typed, "Sign in" pressed, the refusal answered), the error line showing.
const MODAL_STATES = { rest: '', error: '' };
const REFUSE = { status: 400, contentType: 'application/json', body: JSON.stringify({ code: 'invalid_credentials', error_code: 'invalid_credentials', msg: 'Invalid login credentials' }) };

function serve(dir) {
  return new Promise((ok) => {
    const s = createServer((req, res) => {
      const p = decodeURIComponent(req.url.split('?')[0]);
      let f = join(dir, p);
      if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
      if (!existsSync(f)) f = join(dir, 'index.html');
      res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' });
      createReadStream(f).pipe(res);
    });
    s.listen(0, () => ok(s));
  });
}

// A page with no closing line (Verify, Confirmed: SITE-PAGE SIGNIN 6) has its form as the sheet's last child: the plant
// pushes that form down instead (a page with a closing line is untouched by the second rule).
const PLANT = '.sg .sg-signin-foot { margin-top: 100vh !important; } [data-auth-shell] p:last-child { margin-top: 100vh !important; }'
  + ' .sg .sg-signin-sheet > .sg-signin-form:last-child { margin-top: 100vh !important; }'
  + ' .sg.sg-signin-modal .sg-signin-ways { margin-top: 100vh !important; }';

async function measurePage(browser, port, path, query, [w, h], plant, modalState) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  await ctx.route((u) => !/^https?:\/\/(localhost|127\.0\.0\.1)/.test(u.toString()),
    (r) => (r.request().method() === 'POST' ? r.fulfill(REFUSE) : r.fulfill({ status: 200, contentType: 'application/json', body: '{}' })));
  const p = await ctx.newPage();
  await p.goto(`http://localhost:${port}${path}${query}`);
  await p.waitForLoadState('networkidle').catch(() => {});
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(600);
  if (modalState) {
    await p.getByRole('button', { name: /^Sign[\s-]?In$/i }).first().click({ timeout: 8000 });
    await p.waitForSelector('[role=dialog]'); await p.waitForTimeout(600);
    if (modalState === 'error') {
      const d = p.locator('[role=dialog]');
      await d.locator('input[type=email]').fill('nobody@example.invalid');
      await d.locator('input[type=password]').fill('not-a-password');
      await d.getByRole('button', { name: /^Sign in$/ }).click();
      await p.waitForTimeout(1200);
    }
  }
  if (plant) { await p.addStyleTag({ content: PLANT }); await p.waitForTimeout(200); }
  const rows = await p.evaluate((inModal) => {
    const out = [];
    const sel = 'a[href], button, input:not([type=hidden]), select, textarea, [role=button], [role=link], [role=tab]';
    const aside = (el) => el.closest('header, footer, nav, [data-scroll-fab], [data-floating]');
    const words = (el) => (el.getAttribute('aria-label') || el.innerText || el.value || el.placeholder || el.getAttribute('title') || '').replace(/\s+/g, ' ').trim();
    // The visible screen: the viewport less the fixed bars across it (the header above; the pinned footer at a desk and
    // the bottom navigation on a phone below). A control behind a bar is not seen.
    let top = 0; let bottom = innerHeight;
    for (const el of document.querySelectorAll('body *')) {
      const cs = getComputedStyle(el);
      if (cs.position !== 'fixed' && cs.position !== 'sticky') continue;
      const r = el.getBoundingClientRect();
      if (r.width < innerWidth / 2 || r.height === 0 || r.height > innerHeight / 3 || cs.visibility === 'hidden') continue;
      if (r.top <= 1 && r.bottom > top) top = r.bottom;
      else if (r.bottom >= innerHeight - 1 && r.top < bottom) bottom = r.top;
    }
    let left = 0; let right = innerWidth;
    const dialog = inModal ? document.querySelector('[role=dialog]') : null;
    if (dialog) {
      // The dialog covers the bars; its box (or, on a phone, its scrolling body) is what is seen, cut to the viewport.
      const scroller = [...dialog.querySelectorAll('div')].find((el) => getComputedStyle(el).overflowY === 'auto') || dialog;
      const r = scroller.getBoundingClientRect(); const d = dialog.getBoundingClientRect();
      top = Math.max(0, d.top); bottom = Math.min(innerHeight, d.bottom); left = Math.max(0, d.left); right = Math.min(innerWidth, d.right);
      if (scroller !== dialog) { top = Math.max(0, Math.min(top, r.top)); bottom = Math.min(bottom, r.bottom); }
    }
    top = Math.round(top); bottom = Math.round(bottom);
    const named = new Map();
    for (const el of (dialog || document).querySelectorAll(sel)) {
      if (!dialog && aside(el)) continue;
      const cs = getComputedStyle(el);
      if (cs.position === 'fixed') continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0 || cs.visibility === 'hidden') continue;
      let name = `${el.tagName.toLowerCase()}${el.type && el.tagName === 'INPUT' ? `[${el.type}]` : ''} "${words(el)}"`;
      const n = (named.get(name) || 0) + 1; named.set(name, n); if (n > 1) name += ` #${n}`;
      const whole = r.top >= top && r.left >= left && r.bottom <= bottom && r.right <= right;
      out.push({ name, top: Math.round(r.top), bottom: Math.round(r.bottom), height: Math.round(r.height), whole });
    }
    return { screen: innerHeight, visible: [top, bottom], doc: dialog ? Math.round(dialog.getBoundingClientRect().height) : document.documentElement.scrollHeight, controls: out };
  }, !!modalState);
  await ctx.close();
  return rows;
}

async function run(dist, pages, plant) {
  const s = await serve(resolve(dist));
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const res = {};
  for (const page of pages) for (const size of SIZES) for (const [state, q] of Object.entries(page === 'modal' ? MODAL_STATES : STATES)) {
    res[`${page} ${size[0]} ${state}`] = await measurePage(browser, s.address().port, PAGES[page], q, size, plant, page === 'modal' ? state : null);
  }
  await browser.close(); s.close();
  return res;
}

const pages = opt('pages', 'signin').split(',');
if (mode === 'measure') {
  const res = await run(opt('dist'), pages, false);
  writeFileSync(resolve(opt('out')), `${JSON.stringify(res, null, 1)}\n`);
  for (const [k, v] of Object.entries(res)) {
    console.log(`${k}: screen ${v.screen}, visible ${v.visible[0]} to ${v.visible[1]}, page ${v.doc}`);
    for (const c of v.controls) console.log(`  ${c.whole ? 'WHOLE ' : 'BELOW '} ${String(c.top).padStart(5)} to ${String(c.bottom).padStart(5)}  ${c.name}`);
  }
} else if (mode === 'check') {
  const ref = JSON.parse(readFileSync(resolve(opt('ref')), 'utf8'));
  const res = await run(opt('dist'), pages, has('plant'));
  const fails = []; let held = 0;
  for (const [k, v] of Object.entries(res)) {
    const r = ref[k]; if (!r) { fails.push(`${k}: no reference`); continue; }
    for (const c of r.controls.filter((x) => x.whole)) {
      const t = v.controls.find((x) => x.name === c.name);
      if (!t) fails.push(`${k}: ${c.name}: not found on the tip`);
      else if (!t.whole) fails.push(`${k}: ${c.name}: ${t.top} to ${t.bottom} against the visible screen ${v.visible[0]} to ${v.visible[1]}`);
      else held++;
    }
  }
  if (fails.length) { console.log(`FAILS (${fails.length}; ${held} held)`); fails.forEach((f) => console.log(`  ${f}`)); process.exit(1); }
  console.log(`HOLDS (${held} controls whole today, whole rebuilt, over ${Object.keys(res).length} page, width and state)`);
} else { console.error('mode: measure | check'); process.exit(2); }
