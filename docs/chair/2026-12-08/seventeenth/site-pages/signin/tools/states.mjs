#!/usr/bin/env node
/**
 * states.mjs: THE SIGN-IN FAMILY'S STATES NOBODY HAD MEASURED, IN A BROWSER (SITE-PAGE SIGNIN 8, unit (2)).
 *
 * The states a person reaches only after the service has answered: Reset's question step (with and without its
 * wrong-answer notice) and its sent notice; New password's no-link state, its form and its success; Verify's and
 * Confirmed's "Confirming" and confirmed phases. Each is reached on a local production build (the configured one) with
 * every request that leaves the page answered here, in the browser, from fixed data: no real account, no real address,
 * nothing leaves the machine. The only address typed is nobody@example.invalid; the only password, a made-up string.
 *
 * FOR EACH STATE, at 1440 x 900 and 390 x 844, it reads, inside the page's own region (main#main-content):
 *   - reached: the state's own mark was found (else the row is a fault, never a pass);
 *   - words: the region's text, whitespace folded (textContent: case set by a class is no word);
 *   - fields: every field and control, its tag, type, name, autocomplete, required, accessible name, text, href,
 *     disabled (the field table's reading);
 *   - focus: the order of the tab key from the region's first control until focus leaves the region;
 *   - first: which controls stand whole on the first screen (the viewport less the fixed bars across it);
 *   - off: anything of the region outside its frame's left or right (the frame: the sheet, else the column), and the
 *     page wider than the viewport;
 *   - small: every text under 14 px (judged at the desk width; read at both).
 * The page's own hand-off timer (Verify's 1.6 s and New password's 1.2 s move into the app) is held in the confirmed
 * states so the state can be read; nothing else of the page is touched.
 *
 * RUN:
 *   node states.mjs measure --dist <configured dist> --out <file.json> [--only id,...] [--plant]
 *   node states.mjs compare <today.json> <rebuilt.json>     # the table; exit 0 when every check holds, 1 when not
 *   node states.mjs shots   --dist <configured dist> --out <dir> [--only id,...]
 *   node states.mjs pictures --base <today's dist> --tip <rebuilt dist> --out <dir> [--only id,...] [--sheet <file.jpg>]
 * --plant breaks the rebuilt on purpose, one fault per check (a word, a field's autocomplete, a control taken out of
 * the tab order, the form pushed a screen down, a field wider than the sheet, a line at 12 px): compare must FAIL
 * every check on every reached state. The arm's negative control.
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, statSync, writeFileSync, readFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [mode, ...args] = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const has = (k) => args.includes(`--${k}`);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const SIZES = [[1440, 900], [390, 844]];
const EMAIL = 'nobody@example.invalid';
const MADE_UP = 'not-a-password';

// A made-up token in the shape the client reads from a link (three base64url parts; it is never checked here).
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const TOKEN = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: '00000000-0000-4000-8000-000000000000', email: EMAIL, exp: 4102444800, role: 'authenticated' })}.c2ln`;
const USER = { id: '00000000-0000-4000-8000-000000000000', aud: 'authenticated', role: 'authenticated', email: EMAIL,
  email_confirmed_at: '2026-12-01T12:00:00Z', app_metadata: { provider: 'email' }, user_metadata: {}, created_at: '2026-12-01T12:00:00Z' };
const link = (type) => `#access_token=${TOKEN}&refresh_token=made-up&expires_in=3600&expires_at=4102444800&token_type=bearer&type=${type}`;

// The states. `answers`: how the service answers (`hold` leaves the user lookup unanswered). `act`: what a person
// does on the page to get there. `mark`: text that shows the state was reached.
const STATES = [
  // The states at rest (no answer needed), read for the same checks: a cure to the family's own controls reaches them too.
  { id: 'signin-rest', path: '/signin', answers: {}, act: async () => {}, mark: 'Forgot password?' },
  { id: 'register-rest', path: '/register', answers: {}, act: async () => {}, mark: 'Create account' },
  { id: 'reset-email', path: '/reset-password', answers: {}, act: async () => {}, mark: 'Continue' },
  { id: 'verify-expired', path: '/verify-email', answers: {}, act: async (p) => { await p.waitForTimeout(800); }, mark: 'auth.verify.goSignIn' },
  { id: 'confirm-failed', path: '/confirm-email', answers: {}, act: async (p) => { await p.waitForTimeout(800); }, mark: 'auth.confirm.goSignIn' },
  { id: 'reset-question', path: '/reset-password', answers: { lookup: { exists: true, slot: 1, questionId: 'first_street' } },
    act: async (p) => { await fill(p, 'input[type=email]', EMAIL); await press(p, 'Continue'); }, mark: 'Verify answer' },
  { id: 'reset-wrong', path: '/reset-password', answers: { lookup: { exists: true, slot: 1, questionId: 'first_street' }, verify: { ok: false } },
    act: async (p) => { await fill(p, 'input[type=email]', EMAIL); await press(p, 'Continue'); await waitText(p, 'Verify answer');
      await fill(p, 'main#main-content input', 'made-up answer'); await press(p, 'Verify answer'); }, mark: 'auth.recovery.wrongAnswer' },
  { id: 'reset-sent', path: '/reset-password', answers: { lookup: { exists: true, slot: 1, questionId: 'first_street' }, verify: { ok: true } },
    act: async (p) => { await fill(p, 'input[type=email]', EMAIL); await press(p, 'Continue'); await waitText(p, 'Verify answer');
      await fill(p, 'main#main-content input', 'made-up answer'); await press(p, 'Verify answer'); }, mark: 'auth.recovery.sent' },
  { id: 'setnew-nolink', path: '/set-new-password', answers: {}, act: async (p) => { await p.waitForTimeout(1600); }, mark: 'auth.setNew.requestLink' },
  { id: 'setnew-form', path: `/set-new-password${link('recovery')}`, answers: { user: true }, act: async () => {}, mark: 'Set new password' },
  { id: 'setnew-success', path: `/set-new-password${link('recovery')}`, answers: { user: true }, hold: [1200],
    act: async (p) => { await waitText(p, 'Set new password'); const i = p.locator('main#main-content input[type=password]');
      await i.nth(0).fill(MADE_UP); await i.nth(1).fill(MADE_UP); await press(p, 'Set new password'); }, mark: 'auth.setNew.success' },
  // What a person sees after pressing "Set new password": the button's working word (the success notice below is never
  // reached in a browser on either build: see STATE, SIGNIN 8's finding).
  { id: 'setnew-working', path: `/set-new-password${link('recovery')}`, answers: { user: true }, hold: [1200],
    act: async (p) => { await waitText(p, 'Set new password'); const i = p.locator('main#main-content input[type=password]');
      await i.nth(0).fill(MADE_UP); await i.nth(1).fill(MADE_UP); await press(p, 'Set new password'); await p.waitForTimeout(1500); }, mark: 'Working...' },
  { id: 'verify-confirming', path: `/verify-email${link('signup')}`, answers: { user: 'hold' }, act: async (p) => { await p.waitForTimeout(800); }, mark: 'auth.verify.confirming' },
  { id: 'verify-confirmed', path: `/verify-email${link('signup')}`, answers: { user: true }, hold: [1600], act: async () => {}, mark: 'auth.verify.continue' },
  { id: 'confirm-confirming', path: `/confirm-email${link('signup')}`, answers: { user: 'hold' }, act: async (p) => { await p.waitForTimeout(800); }, mark: 'auth.confirm.confirming' },
  { id: 'confirm-confirmed', path: `/confirm-email${link('signup')}`, answers: { user: true }, act: async () => {}, mark: 'auth.confirm.closeTab' },
];

// The marks that are copy keys are read from the copy registry of the tree being measured's twin (en.js beside this
// checkout): the words are the page's own, so the mark is found whatever the drawing.
const COPY = readFileSync(resolve(new URL('.', import.meta.url).pathname, '../../../../../../../src/copy/en.js'), 'utf8');
function copyText(key) {
  const [, sect, leaf] = key.split('.');
  const block = COPY.slice(COPY.indexOf(`${sect}: {`));
  const m = block.match(new RegExp(`\\b${leaf}:\\s*(['"\`])((?:\\\\.|(?!\\1).)*)\\1`));
  if (!m) throw new Error(`no copy for ${key}`);
  return m[2].replace(/\\'/g, "'").replace(/\\u2026/g, '…').split(/\$\{|\{\{/)[0].slice(0, 40);
}
const markText = (m) => (m.startsWith('auth.') ? copyText(m) : m);

async function fill(p, sel, v) { const l = p.locator(sel).first(); await l.waitFor({ timeout: 10000 }); await l.fill(v); }
async function press(p, name) { await p.locator('main#main-content').getByRole('button', { name, exact: true }).first().click({ timeout: 10000 }); }
async function waitText(p, text) { await p.locator('main#main-content').getByText(text, { exact: false }).first().waitFor({ timeout: 10000 }); }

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

async function wire(ctx, st) {
  await ctx.route((u) => !/^https?:\/\/(localhost|127\.0\.0\.1)/.test(u.toString()), async (r) => {
    const req = r.request(); const u = new URL(req.url());
    if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    if (u.pathname === '/auth/v1/user') {
      if (st.answers.user === 'hold') return undefined; // never answered: the link is still being checked
      if (st.answers.user) return r.fulfill(json(USER));
    }
    if (u.pathname === '/functions/v1/auth-recovery') {
      const body = JSON.parse(req.postData() || '{}');
      const a = st.answers[body.action];
      if (a) return r.fulfill(json(a));
      return r.fulfill(json({ error: 'unavailable' }, 503));
    }
    if (u.pathname.startsWith('/rest/v1/profiles')) return r.fulfill(json({}));
    return r.fulfill(req.method() === 'GET' ? json({}) : json({}));
  });
}

// The plant: one fault per check, injected after the state is reached (the arm's negative control).
async function plantFaults(p) {
  await p.addStyleTag({ content: 'main#main-content .sg-signin-form, main#main-content form, main#main-content [data-plant-form] { margin-top: 100vh !important; }'
    + ' main#main-content p { font-size: 12px !important; }'
    + ' main#main-content button:first-of-type { min-width: 3000px !important; }' });
  await p.evaluate(() => {
    const m = document.querySelector('main#main-content');
    const tw = document.createTreeWalker(m, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.textContent.trim() ? 1 : 2) });
    const n = tw.nextNode(); if (n) n.textContent += 'x';
    const c = m.querySelector('input, button'); if (c) { c.setAttribute('autocomplete', 'planted'); }
    const f = m.querySelector('button, a[href], input'); if (f) f.setAttribute('tabindex', '-1');
  });
  await p.waitForTimeout(200);
}

function read() {
  const main = document.querySelector('main#main-content');
  if (!main) return null;
  const name = (el) => {
    if (el.getAttribute('aria-label')) return el.getAttribute('aria-label');
    const lb = el.getAttribute('aria-labelledby');
    if (lb) return lb.split(/\s+/).map((id) => document.getElementById(id)?.textContent.trim()).join(' ');
    if (el.labels && el.labels.length) return [...el.labels].map((l) => l.textContent.trim()).join(' ');
    return (el.textContent || el.placeholder || '').replace(/\s+/g, ' ').trim();
  };
  const ctrls = [...main.querySelectorAll('input, select, textarea, button, a[href]')]
    .filter((el) => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');
  const fields = ctrls.map((el) => ({
    tag: el.tagName.toLowerCase(), type: el.getAttribute('type'), name: el.getAttribute('name'), autocomplete: el.getAttribute('autocomplete'),
    required: el.hasAttribute('required') || null, accName: name(el), placeholder: el.getAttribute('placeholder'),
    text: el.tagName === 'INPUT' || el.tagName === 'SELECT' ? null : (el.textContent || '').replace(/\s+/g, ' ').trim(),
    href: el.getAttribute('href'), disabled: el.disabled || null,
  }));
  // The visible screen: the viewport less the fixed bars across it.
  let top = 0; let bottom = innerHeight;
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el);
    if (cs.position !== 'fixed' && cs.position !== 'sticky') continue;
    const r = el.getBoundingClientRect();
    if (r.width < innerWidth / 2 || r.height === 0 || r.height > innerHeight / 3 || cs.visibility === 'hidden') continue;
    if (r.top <= 1 && r.bottom > top) top = r.bottom;
    else if (r.bottom >= innerHeight - 1 && r.top < bottom) bottom = r.top;
  }
  const first = ctrls.map((el, i) => {
    const r = el.getBoundingClientRect();
    return { name: `${el.tagName.toLowerCase()} "${name(el)}" #${i}`, top: Math.round(r.top), bottom: Math.round(r.bottom),
      whole: r.top >= top - 0.5 && r.bottom <= bottom + 0.5 && r.left >= -0.5 && r.right <= innerWidth + 0.5 };
  });
  // The frame: the sheet where the page has one, else the page's column (main's first child); what the frame holds must
  // lie inside it (the grammar's root and its painted band stand outside the sheet by design and are not read).
  const frameEl = main.querySelector('.sg-signin-sheet') || main.firstElementChild || main;
  const f = frameEl.getBoundingClientRect();
  const off = [];
  for (const el of frameEl.querySelectorAll('*')) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || getComputedStyle(el).visibility === 'hidden') continue;
    if (r.left < f.left - 0.5 || r.right > f.right + 0.5) off.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 40)} ${Math.round(r.left)}..${Math.round(r.right)} vs ${Math.round(f.left)}..${Math.round(f.right)}`);
  }
  if (document.documentElement.scrollWidth > innerWidth) off.push(`page ${document.documentElement.scrollWidth} wide in ${innerWidth}`);
  const small = []; let minSize = 99;
  const tw = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.textContent.trim() ? 1 : 2) });
  for (let n = tw.nextNode(); n; n = tw.nextNode()) {
    const el = n.parentElement; if (!el.getClientRects().length) continue;
    const s = parseFloat(getComputedStyle(el).fontSize); minSize = Math.min(minSize, s);
    if (s < 14) small.push(`${s}px "${n.textContent.trim().slice(0, 40)}"`);
  }
  return {
    words: (main.textContent || '').replace(/\s+/g, ' ').trim(), fields, first, off, small, minSize,
    visible: [Math.round(top), Math.round(bottom)], frame: [Math.round(f.left), Math.round(f.right), Math.round(f.top), Math.round(f.bottom)],
  };
}

async function focusOrder(p) {
  const desc = () => {
    const el = document.activeElement; const m = document.querySelector('main#main-content');
    if (!el || !m || !m.contains(el)) return null;
    return `${el.tagName.toLowerCase()}${el.getAttribute('type') ? `[${el.getAttribute('type')}]` : ''} "${(el.getAttribute('aria-label') || el.textContent || el.placeholder || '').replace(/\s+/g, ' ').trim()}"`;
  };
  await p.evaluate(() => { const m = document.querySelector('main#main-content'); const s = document.createElement('span'); s.tabIndex = -1; s.id = '__start'; m.prepend(s); s.focus(); });
  const order = [];
  for (let i = 0; i < 30; i++) { await p.keyboard.press('Tab'); const d = await p.evaluate(desc); if (!d) break; order.push(d); }
  await p.evaluate(() => document.getElementById('__start')?.remove());
  return order;
}

async function reach(browser, port, st, [w, h]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  await wire(ctx, st);
  if (st.hold) {
    // Hold the page's own hand-off timer (the move into the app) so the state can be read.
    await ctx.addInitScript((delays) => {
      const orig = window.setTimeout;
      window.setTimeout = function held(fn, d, ...rest) { return delays.includes(d) && window.__holdHandoff ? 0 : orig.call(window, fn, d, ...rest); };
    }, st.hold);
  }
  const p = await ctx.newPage();
  await p.goto(`http://localhost:${port}${st.path}`);
  await p.waitForSelector('main#main-content', { timeout: 15000 }).catch(() => {});
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  if (st.hold) await p.evaluate(() => { window.__holdHandoff = true; });
  await st.act(p);
  let reached = true;
  try { await waitText(p, markText(st.mark)); } catch { reached = false; }
  await p.waitForTimeout(300);
  await p.evaluate(() => document.fonts.ready);
  return { ctx, p, reached };
}

async function measureAll(dist, only, plant) {
  const s = await serve(resolve(dist));
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const res = {};
  for (const st of STATES.filter((x) => !only || only.includes(x.id))) {
    for (const size of SIZES) {
      const { ctx, p, reached } = await reach(browser, s.address().port, st, size);
      if (plant && reached) await plantFaults(p);
      const r = reached ? await p.evaluate(read) : null;
      if (r) { r.focus = await focusOrder(p); r.reached = true; }
      res[`${st.id} ${size[0]}`] = r || { reached: false };
      await ctx.close();
    }
  }
  await browser.close(); s.close();
  return res;
}

function compare(a, b) {
  const rows = []; let bad = 0;
  const eq = (x, y) => JSON.stringify(x) === JSON.stringify(y);
  for (const k of Object.keys(a)) {
    const A = a[k]; const B = b[k];
    if (!A?.reached && !B?.reached) { rows.push([k, 'UNREACHED ON BOTH BUILDS (no layout to compare; a finding, not a pass)']); continue; }
    if (!A?.reached || !B?.reached) { rows.push([k, `NOT REACHED (today ${!!A?.reached}, rebuilt ${!!B?.reached})`]); bad++; continue; }
    const wholeToday = A.first.filter((c) => c.whole).map((c) => c.name.replace(/ #\d+$/, ''));
    const fell = wholeToday.filter((n) => !B.first.some((c) => c.whole && c.name.replace(/ #\d+$/, '') === n));
    const desk = k.endsWith(' 1440');
    const checks = {
      words: eq(A.words, B.words) ? 'equal' : `DIFFER: today "${A.words.slice(0, 80)}" | rebuilt "${B.words.slice(0, 80)}"`,
      fields: eq(A.fields, B.fields) ? `equal (${B.fields.length})` : `DIFFER: ${JSON.stringify(A.fields.filter((f, i) => !eq(f, B.fields[i]))).slice(0, 200)} -> ${JSON.stringify(B.fields.filter((f, i) => !eq(f, A.fields[i]))).slice(0, 200)}`,
      focus: eq(A.focus, B.focus) ? `equal (${B.focus.length} stops)` : `DIFFER: ${A.focus.join(' > ')} || ${B.focus.join(' > ')}`,
      first: fell.length ? `FELL: ${fell.join('; ')}` : `held (${wholeToday.length} of ${wholeToday.length}; rebuilt ${B.first.filter((c) => c.whole).length} of ${B.first.length} whole)`,
      off: B.off.length ? `OFF: ${B.off.slice(0, 4).join('; ')} (today ${A.off.length})` : `none (today ${A.off.length})`,
      small: desk && B.small.length ? `UNDER 14: ${B.small.slice(0, 4).join('; ')} (today ${A.small.length})` : `min ${B.minSize}px (today ${A.minSize}px)${desk ? '' : ' [phone: read, not judged]'}`,
    };
    const fail = Object.values(checks).some((v) => /^(DIFFER|FELL|OFF|UNDER)/.test(v));
    if (fail) bad++;
    rows.push([k, fail ? 'NOT EQUAL' : 'equal', checks]);
  }
  return { rows, bad };
}

if (mode === 'measure') {
  const only = opt('only') ? opt('only').split(',') : null;
  const res = await measureAll(opt('dist'), only, has('plant'));
  writeFileSync(resolve(opt('out')), `${JSON.stringify(res, null, 1)}\n`);
  for (const [k, v] of Object.entries(res)) console.log(`${k}: ${v.reached ? `reached; ${v.fields.length} controls, ${v.focus.length} stops, min ${v.minSize}px, off ${v.off.length}` : 'NOT REACHED'}`);
  process.exit(Object.values(res).every((v) => v.reached) ? 0 : 1);
} else if (mode === 'compare') {
  const [fa, fb] = args.filter((x) => !x.startsWith('--'));
  const { rows, bad } = compare(JSON.parse(readFileSync(fa, 'utf8')), JSON.parse(readFileSync(fb, 'utf8')));
  for (const [k, v, c] of rows) {
    console.log(`${k}: ${v}`);
    if (c) for (const [n, t] of Object.entries(c)) console.log(`   ${n.padEnd(6)} ${t}`);
  }
  console.log(bad ? `NOT EQUAL: ${bad} of ${rows.length} state and width rows` : `EQUAL: ${rows.length} of ${rows.length} state and width rows`);
  process.exit(bad ? 1 : 0);
} else if (mode === 'shots') {
  const only = opt('only') ? opt('only').split(',') : null;
  const out = resolve(opt('out')); mkdirSync(out, { recursive: true });
  const s = await serve(resolve(opt('dist')));
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const st of STATES.filter((x) => !only || only.includes(x.id))) {
    for (const size of SIZES) {
      const { ctx, p, reached } = await reach(browser, s.address().port, st, size);
      await p.screenshot({ path: join(out, `${st.id}-${size[0]}.png`), fullPage: true, animations: 'disabled', caret: 'hide' });
      console.log(`${st.id} ${size[0]}: ${reached ? 'taken' : 'NOT REACHED (taken as it stood)'}`);
      await ctx.close();
    }
  }
  await browser.close(); s.close();
} else if (mode === 'pictures') {
  // Today beside rebuilt, one viewport each, a one-line caption above; one JPEG a state and width (quality 70). With
  // --sheet <file>, the states named by --only are set instead as small panes on one sheet (the states that came out
  // equal).
  const NAMES = { 'signin-rest': 'Sign in, at rest', 'register-rest': 'Register, at rest', 'reset-email': 'Reset, the email step',
    'reset-question': 'Reset, the question', 'reset-wrong': 'Reset, the question with the wrong-answer notice', 'reset-sent': 'Reset, the sent notice',
    'setnew-nolink': 'New password, opened with no reset link', 'setnew-form': 'New password, the form', 'setnew-working': 'New password, after the press ("Working...")',
    'verify-confirming': 'Verify, "Confirming"', 'verify-confirmed': 'Verify, confirmed ("Continue")', 'verify-expired': 'Verify, the expired notice',
    'confirm-confirming': 'Confirmed, "Confirming"', 'confirm-confirmed': 'Confirmed, confirmed ("Close this tab")', 'confirm-failed': 'Confirmed, the failed notice' };
  const only = opt('only') ? opt('only').split(',') : Object.keys(NAMES);
  const out = resolve(opt('out')); mkdirSync(out, { recursive: true });
  const sb = await serve(resolve(opt('base'))); const sr = await serve(resolve(opt('tip')));
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const take = async (srv, st, size) => {
    const { ctx, p, reached } = await reach(browser, srv.address().port, st, size);
    const buf = await p.screenshot({ animations: 'disabled', caret: 'hide' }); await ctx.close();
    if (!reached) throw new Error(`${st.id} ${size[0]}: not reached`);
    return buf.toString('base64');
  };
  const img = (b, w) => `<img style="width:${w}px;border:1px solid #999" src="data:image/png;base64,${b}">`;
  const render = async (html, file) => {
    const ctx = await browser.newContext({ viewport: { width: 400, height: 300 }, deviceScaleFactor: 1 }); const p = await ctx.newPage();
    await p.setContent(html); await p.waitForTimeout(200);
    await p.screenshot({ path: file, type: 'jpeg', quality: 70, fullPage: true }); await ctx.close();
    console.log(`${file} ${Math.round(readFileSync(file).length / 1024)} KB`);
  };
  const sheet = opt('sheet');
  let panes = '';
  for (const id of only) {
    const st = STATES.find((x) => x.id === id);
    for (const size of SIZES) {
      const a = await take(sb, st, size); const b = await take(sr, st, size);
      const w = sheet ? Math.round(size[0] * (size[0] >= 1000 ? 0.25 : 0.5)) : Math.round(size[0] * (size[0] >= 1000 ? 0.5 : 1));
      const cap = `${NAMES[id]}, ${size[0]} px wide. Left: today. Right: rebuilt.`;
      const body = `<div style="padding:8px 12px">${cap}</div><div style="display:flex;gap:12px;padding:0 12px 12px">${img(a, w)}${img(b, w)}</div>`;
      if (sheet) panes += `<div style="display:inline-block;vertical-align:top">${body}</div>`;
      else await render(`<body style="margin:0;background:#fff;font:15px sans-serif">${body}</body>`, join(out, `${id}-${size[0]}.jpg`));
    }
  }
  if (sheet) await render(`<body style="margin:0;background:#fff;font:13px sans-serif;width:1500px">${panes}</body>`, join(out, sheet));
  await browser.close(); sb.close(); sr.close();
} else { console.error('mode: measure | compare | shots | pictures'); process.exit(2); }
