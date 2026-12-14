#!/usr/bin/env node
/**
 * fieldTable.mjs: THE SIGN-IN FAMILY'S FIELDS AND CONTROLS, BY EXECUTION (SITE-PAGE SIGNIN, part 0).
 *
 * For each page of the family and the sign-in modal, on a production build served from a folder:
 *   - every field and control in the page's form region (main#main-content, or the dialog), in DOM order:
 *     tag, type, name, id, autocomplete, its accessible name (aria-label, else the text of aria-labelledby,
 *     else its text), href, disabled;
 *   - the order of the tab key through the region (Tab from the region's start until focus leaves it, or, where the
 *     region keeps Tab inside it (the pop-up since SIGNIN 12's P2), until the first return to its first stop: ONE LAP,
 *     the row then marked `tabWrapped: true`; the chair's ruling (i) to SIGNIN 13, built by SIGNIN 14);
 *   - what a text field shows on keyboard focus (outline, border, box-shadow, as computed);
 *   - what the form SENDS and WHERE: the sign-in page's three ways in are each pressed with a fixed email and
 *     password, every request that leaves the machine is caught (method, host, path, query keys, body keys:
 *     never a value), answered with a refusal, and the error note's words read back (its road);
 *   - where the page leads after a success: the password path answered with a session, the address read.
 *
 * RUN (serves the folder itself; nothing is written but the JSON):
 *   node fieldTable.mjs --dist <built dist folder> --out <file.json> [--width 1440] [--port 4191]
 *   (a configured build: proofPages.mjs build writes one at <work>/configured)
 * Compare two runs: node fieldTable.mjs --compare a.json b.json [--common]   (exit 0 equal, 1 not; prints the first diff;
 *   the focus mark is not compared: it is the one ruled change; --common compares a table without `presses` on what both hold;
 *   the wrap mark is not compared either: the comparison of record is the first lap, and the regions that wrapped are printed)
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };

if (args[0] === '--compare') {
  const a = JSON.parse(readFileSync(args[1], 'utf8')); const b = JSON.parse(readFileSync(args[2], 'utf8'));
  delete a.meta; delete b.meta;
  // THE FOCUS MARK IS THE ONE RULED CHANGE (the chair, 2026-12-08: the grammar's field ring, the house ring with a
  // 2 px offset): it is recorded but not compared. With --common, a run without `presses` (the
  // predecessor's stored table) is compared on what both hold.
  // THE TAB WALK'S WRAP (the chair's ruling (i) to SIGNIN 13): the row of a region that keeps Tab inside it holds its first
  // lap and says that it wrapped; the lap is compared, the mark is printed and not compared.
  for (const [w, o] of [['a', a], ['b', b]]) {
    const wrapped = Object.entries(o.pages || {}).filter(([, r]) => r && r.tabWrapped).map(([id]) => id);
    if (wrapped.length) console.log(`${w}: the tab walk wrapped (one lap recorded) in: ${wrapped.join(', ')}`);
  }
  const strip = (o) => JSON.parse(JSON.stringify(o, (k, v) => (k === 'focus' || k === 'tabWrapped' ? undefined : v)));
  if (args.includes('--common')) { if (!a.presses) delete b.presses; if (!b.presses) delete a.presses; }
  Object.assign(a, strip(a)); Object.assign(b, strip(b));
  // The local server's port is the run's, not the page's: an address that carries it is compared without it.
  const text = (o) => JSON.stringify(o, null, 1).replace(/localhost(%3A|:)\d+/g, 'localhost$1PORT');
  const sa = text(a).split('\n'); const sb = text(b).split('\n');
  for (let i = 0; i < Math.max(sa.length, sb.length); i++) {
    if (sa[i] !== sb[i]) { console.log(`DIFFER at line ${i + 1}:\n- ${sa[i]}\n+ ${sb[i]}`); process.exit(1); }
  }
  console.log(`EQUAL (${sa.length} lines)`); process.exit(0);
}

const DIST = resolve(opt('dist'));
const OUT = resolve(opt('out'));
const WIDTH = Number(opt('width', '1440'));
const PORT = Number(opt('port', '4191'));
const HEIGHT = WIDTH >= 1000 ? 900 : 844;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2',
  '.ico': 'image/x-icon', '.txt': 'text/plain', '.xml': 'application/xml', '.webmanifest': 'application/manifest+json' };

function serve() {
  return new Promise((ok) => {
    const s = createServer((req, res) => {
      const p = decodeURIComponent(req.url.split('?')[0]);
      let f = join(DIST, p);
      if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
      if (!existsSync(f)) f = join(DIST, 'index.html');
      res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' });
      createReadStream(f).pipe(res);
    });
    s.listen(PORT, () => ok(s));
  });
}

const PAGES = [
  { id: 'signin', path: '/signin' },
  { id: 'register', path: '/register' },
  { id: 'reset-password', path: '/reset-password' },
  { id: 'set-new-password', path: '/set-new-password' },
  { id: 'verify-email', path: '/verify-email' },
  { id: 'confirm-email', path: '/confirm-email' },
  { id: 'modal', path: '/create', modal: true },
];

/** Run in the page: the region's controls, in DOM order. */
function readControls(regionSel) {
  const root = document.querySelector(regionSel);
  if (!root) return null;
  const name = (el) => {
    if (el.getAttribute('aria-label')) return el.getAttribute('aria-label');
    const lb = el.getAttribute('aria-labelledby');
    if (lb) return lb.split(/\s+/).map((id) => document.getElementById(id)?.textContent.trim()).join(' ');
    if (el.labels && el.labels.length) return [...el.labels].map((l) => l.textContent.trim()).join(' ');
    return (el.textContent || '').replace(/\s+/g, ' ').trim();
  };
  return [...root.querySelectorAll('input, select, textarea, button, a[href]')]
    .filter((el) => el.offsetParent !== null || el.getClientRects().length)
    .map((el) => ({
      tag: el.tagName.toLowerCase(),
      type: el.getAttribute('type'),
      name: el.getAttribute('name'),
      autocomplete: el.getAttribute('autocomplete'),
      required: el.hasAttribute('required') || null,
      accName: name(el),
      text: el.tagName === 'INPUT' || el.tagName === 'SELECT' ? null : (el.textContent || '').replace(/\s+/g, ' ').trim(),
      href: el.getAttribute('href'),
      disabled: el.disabled || null,
    }));
}

function describeActive(regionSel) {
  const el = document.activeElement; const root = document.querySelector(regionSel);
  if (!el || !root || !root.contains(el)) return null;
  const n = el.getAttribute('aria-label') || (el.getAttribute('aria-labelledby') && document.getElementById(el.getAttribute('aria-labelledby'))?.textContent.trim()) || (el.textContent || '').replace(/\s+/g, ' ').trim();
  const cs = getComputedStyle(el);
  const focus = el.tagName === 'INPUT' || el.tagName === 'SELECT' ? {
    outline: `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}`, outlineOffset: cs.outlineOffset,
    border: `${cs.borderTopWidth} ${cs.borderTopStyle} ${cs.borderTopColor}`, boxShadow: cs.boxShadow, background: cs.backgroundColor,
  } : undefined;
  return { tag: el.tagName.toLowerCase(), type: el.getAttribute('type'), name: n, focus };
}

async function tabOrder(page, regionSel) {
  // Start from the region's first focusable: focus the region's start, then Tab until focus leaves, or until it returns
  // to the first stop (one lap: the region keeps Tab inside it; the row says it wrapped).
  await page.evaluate((sel) => {
    const r = document.querySelector(sel);
    const first = r && r.querySelector('input, select, textarea, button, a[href]');
    if (first) { first.focus(); }
    window.__fieldTableFirstStop = document.activeElement;
  }, regionSel);
  const order = [];
  let wrapped = false;
  const firstDesc = await page.evaluate(describeActive, regionSel);
  if (firstDesc) order.push(firstDesc);
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab');
    if (firstDesc && await page.evaluate(() => document.activeElement === window.__fieldTableFirstStop)) { wrapped = true; break; }
    const d = await page.evaluate(describeActive, regionSel);
    if (!d) break;
    order.push(d);
  }
  if (wrapped) order.wrapped = true;
  // A field's focus mark is read on a KEYBOARD focus (Tab), so :focus-visible applies: re-read the text
  // fields' marks by tabbing to each.
  return order;
}

async function settle(page) {
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
}

const caught = [];
async function wire(context, answer) {
  await context.route((u) => !/^https?:\/\/(localhost|127\.0\.0\.1)/.test(u.toString()), async (route) => {
    const req = route.request(); const u = new URL(req.url());
    let bodyKeys = null;
    try { const j = JSON.parse(req.postData() || 'null'); bodyKeys = j && typeof j === 'object' ? Object.keys(j).sort() : null; } catch { bodyKeys = req.postData() ? ['(not json)'] : null; }
    caught.push({ method: req.method(), host: u.host, path: u.pathname, query: [...u.searchParams.keys()].sort(), bodyKeys });
    const a = answer(u, req);
    if (a) return route.fulfill(a);
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
  });
}

const REFUSE = (u, req) => {
  if (req.method() === 'POST' && /\/auth\/v1\/(token|otp|magiclink|recover)/.test(u.pathname)) {
    return { status: 400, contentType: 'application/json', body: JSON.stringify({ code: 'invalid_credentials', error_code: 'invalid_credentials', msg: 'Invalid login credentials', error: 'invalid_grant', error_description: 'Invalid login credentials' }) };
  }
  if (/\/auth\/v1\/authorize/.test(u.pathname)) return { status: 400, contentType: 'text/plain', body: 'refused by fieldTable' };
  return null;
};

const NOW = Math.floor(Date.UTC(2026, 11, 1, 12) / 1000);
const SESSION = { access_token: 'h.' + Buffer.from(JSON.stringify({ sub: '00000000-0000-0000-0000-000000000001', exp: NOW + 3600, role: 'authenticated', email: 'reader@example.com' })).toString('base64url') + '.s',
  token_type: 'bearer', expires_in: 3600, expires_at: NOW + 3600, refresh_token: 'r',
  user: { id: '00000000-0000-0000-0000-000000000001', aud: 'authenticated', role: 'authenticated', email: 'reader@example.com', app_metadata: {}, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' } };
const ACCEPT = (u, req) => {
  if (req.method() === 'POST' && /\/auth\/v1\/token/.test(u.pathname)) return { status: 200, contentType: 'application/json', body: JSON.stringify(SESSION) };
  if (/\/auth\/v1\/user/.test(u.pathname)) return { status: 200, contentType: 'application/json', body: JSON.stringify(SESSION.user) };
  if (/\/rest\/v1\//.test(u.pathname)) return { status: 200, contentType: 'application/json', body: '[]' };
  return null;
};

async function errorNote(page, regionSel) {
  await page.waitForTimeout(800);
  await page.waitForLoadState('load').catch(() => {});
  return page.evaluate((sel) => !document.querySelector(sel) ? null : [...document.querySelector(sel).querySelectorAll('[role=alert],[role=status]')].map((n) => ({ role: n.getAttribute('role'), live: n.getAttribute('aria-live'), text: n.textContent.replace(/\s+/g, ' ').trim() })), regionSel);
}

const server = await serve();
const base = `http://localhost:${PORT}`;
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const result = { meta: { dist: DIST, width: WIDTH }, pages: {} };

for (const pg of PAGES) {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT }, reducedMotion: 'reduce' });
  await wire(context, REFUSE);
  const page = await context.newPage();
  await page.goto(base + pg.path); await settle(page);
  let region = 'main#main-content';
  if (pg.modal) {
    await page.getByRole('button', { name: /^Sign[\s-]?In$/i }).first().click({ timeout: 8000 });
    region = '[role=dialog]'; await settle(page);
  }
  const rec = { path: pg.path, controls: await page.evaluate(readControls, region) };
  rec.tabOrder = await tabOrder(page, region);
  if (rec.tabOrder.wrapped) rec.tabWrapped = true;
  result.pages[pg.id] = rec;
  await context.close();
}

// The sign-in page's three ways in, refused: what each sends, where, and the note it leaves.
const ways = {};
for (const [way, act] of [
  ['password', async (p) => { await p.getByRole('button', { name: /^Sign in$/i }).last().click(); }],
  ['password-enter-key', async (p) => { await p.locator('input[type=password]').first().press('Enter'); }],
  ['email-link', async (p) => { await p.getByRole('button', { name: /sign-in link/i }).click(); }],
  ['email-link-no-email', async (p) => { await p.locator('input[type=email]').fill(''); await p.getByRole('button', { name: /sign-in link/i }).click(); }],
  ['discord', async (p) => { const b = p.getByRole('button', { name: /Discord/i }); if (await b.count()) await b.click(); }],
  ['google', async (p) => { const b = p.getByRole('button', { name: /Google/i }); if (await b.count()) await b.click(); }],
  ['forgot-password', async (p) => { await p.getByRole('button', { name: /Forgot password/i }).click(); }],
  // 'create-account' (the /signin page's foot link "Create an account") left with the page on 2026-12-11 (SIGNIN 14, P6;
  // the chair's ruling (ii)): the pop-up's "Create Account" tab carries the move (e2e/signin-one-container.spec.js, P5).
]) {
  caught.length = 0;
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT }, reducedMotion: 'reduce' });
  await wire(context, REFUSE);
  const page = await context.newPage();
  await page.goto(base + '/signin'); await settle(page);
  caught.length = 0;
  await page.locator('input[type=email]').fill('reader@example.com');
  await page.locator('input[type=password]').first().fill('not-a-real-password');
  await act(page);
  const notes = await errorNote(page, 'main#main-content');
  ways[way] = { sent: caught.filter((c) => !/\.(png|jpg|webp|woff2|css|js)$/.test(c.path)).map((c) => ({ ...c })), notes, landed: new URL(page.url()).pathname + new URL(page.url()).search };
  await context.close();
}
result.signinWays = ways;

// Where the page leads after it succeeds: the password path answered with a session, plain and with ?next=.
const leads = {};
for (const q of ['', '?next=%2Faccount']) {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT }, reducedMotion: 'reduce' });
  await wire(context, ACCEPT);
  const page = await context.newPage();
  await page.goto(base + '/signin' + q); await settle(page);
  await page.locator('input[type=email]').fill('reader@example.com');
  await page.locator('input[type=password]').first().fill('not-a-real-password');
  await page.getByRole('button', { name: /^Sign in$/i }).last().click();
  await page.waitForURL((x) => !x.pathname.startsWith('/signin'), { timeout: 8000 }).catch(() => {});
  leads[`/signin${q}`] = new URL(page.url()).pathname;
  await context.close();
}
result.signinLeads = leads;

// EVERY PRESS, ON EVERY PAGE AND IN THE MODAL (SITE-PAGE SIGNIN 2, letter (a)): each button and link of the region,
// in page order, pressed once in a fresh visit with every email field holding a fixed address and every password
// field a fixed word; what leaves the machine (method, host, path, query keys, body keys: never a value), the notes
// the region then holds, where the page stands, and the kinds of the region's fields after the press.
const presses = {};
for (const pg of PAGES) {
  const list = [];
  for (let i = 0; i < 40; i++) {
    caught.length = 0;
    const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT }, reducedMotion: 'reduce' });
    await wire(context, REFUSE);
    const page = await context.newPage();
    await page.goto(base + pg.path); await settle(page);
    let region = 'main#main-content';
    if (pg.modal) { await page.getByRole('button', { name: /^Sign[\s-]?In$/i }).first().click({ timeout: 8000 }); region = '[role=dialog]'; await settle(page); }
    for (const f of await page.locator(`${region} input[type=email]`).all()) await f.fill('reader@example.com');
    for (const f of await page.locator(`${region} input[type=password]`).all()) await f.fill('not-a-real-password');
    const all = page.locator(`${region} button, ${region} a[href]`);
    const visible = [];
    for (const l of await all.all()) if (await l.isVisible()) visible.push(l);
    if (i >= visible.length) { await context.close(); break; }
    const target = visible[i];
    const label = await target.evaluate((el) => el.getAttribute('aria-label') || (el.textContent || '').replace(/\s+/g, ' ').trim());
    caught.length = 0;
    await target.click({ timeout: 8000 }).catch((e) => { list.push({ label, fault: String(e.message).split('\n')[0] }); });
    const notes = await errorNote(page, region);
    const after = await page.evaluate((sel) => { const r = document.querySelector(sel); return r ? [...r.querySelectorAll('input')].map((x) => x.type) : null; }, region);
    const u = new URL(page.url());
    list.push({ label, sent: caught.filter((c) => !/\.(png|jpg|webp|woff2|css|js)$/.test(c.path)).map((c) => ({ ...c })), notes, landed: u.host === new URL(base).host ? u.pathname + u.search : u.host + u.pathname, fieldsAfter: after });
    await context.close();
  }
  presses[pg.id] = list;
}
result.presses = presses;

await browser.close(); server.close();
writeFileSync(OUT, JSON.stringify(result, null, 1) + '\n');
console.log(`wrote ${OUT}: ${Object.keys(result.pages).length} views`);
