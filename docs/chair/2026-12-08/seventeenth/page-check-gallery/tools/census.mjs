#!/usr/bin/env node
// census.mjs: PAGE CHECK GALLERY, reading 1. The controls of /gallery in a browser, on a configured build of a
// tree (the proof tool's `build` output), signed out, at 1440 x 900 and 390 x 844, in the lane's states: with
// towns, empty, a filter applied, the Maps and the Campaigns views. For each state: the ARIA snapshot of <main>
// (role, accessible name, state, as the browser computes them) and a DOM sweep of every control (tag, type, name,
// autocomplete, href, visibility). Then what each click does: every filter value (folds opened where the value
// is in a fold), every sort, the search, Clear, the vote, the open buttons, Share, the head's action, the tabs:
// the server's question (every rpc and its body), the address, the cards listed, the control's state after.
//
//   node docs/chair/2026-12-08/seventeenth/page-check-gallery/tools/census.mjs --dist <work>/configured \
//     --tree <checkout of that tree> --out <file.json>
//
// Nothing leaves the machine: the backend is the lane's fixed one (six listings; e2e/support/pageProof.js).
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../../../../../..');
const { answerGallery, makeSettlement } = await import(join(ROOT, 'docs/chair/2026-12-08/seventeenth/site-pages/gallery/tools/lib/backend.mjs'));
const { prepare } = await import(join(ROOT, 'e2e/support/pageProof.js'));

const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const DIST = resolve(arg('--dist'));
const TREE = resolve(arg('--tree'));
const OUT = resolve(arg('--out'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json', '.ico': 'image/x-icon' };

function serve(dist) {
  const server = createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = null;
    for (const t of [p, `${p}.html`, join(p, 'index.html')]) {
      const abs = join(dist, t);
      if (abs.startsWith(dist) && existsSync(abs) && statSync(abs).isFile()) { file = abs; break; }
    }
    if (!file) { if (extname(p)) { res.writeHead(404); res.end(); return; } file = join(dist, 'index.html'); }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    createReadStream(file).pipe(res);
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${server.address().port}`, server })));
}

const WIDTHS = { 1440: { width: 1440, height: 900 }, 390: { width: 390, height: 844 } };
const st = await makeSettlement(TREE);
const { url: BASE, server } = await serve(DIST);
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });

/** A fresh page at a width, the fixed backend answering; `empty` answers the list with no rows. */
async function open(width, { empty = false } = {}) {
  const ctx = await browser.newContext({ viewport: WIDTHS[width], permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await ctx.newPage();
  await prepare(page, { server: 'configured' }, st, 'census');
  await answerGallery(page, st);
  if (empty) await page.route('https://mock.supabase.co/**/rpc/list_gallery_dossiers*', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  const rpcs = [];
  page.on('request', (r) => {
    const m = /rpc\/([a-z_]+)/.exec(r.url());
    if (m) { let b = null; try { b = r.postDataJSON(); } catch { b = r.postData(); } rpcs.push([m[1], b]); }
  });
  await page.goto(`${BASE}/gallery`);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(400);
  return { ctx, page, rpcs };
}

const SWEEP = () => {
  const root = document.querySelector('main') || document.body;
  const sel = 'a[href],button,input,select,textarea,summary,[role=button],[role=link],[role=checkbox],[role=tab],[role=radio],[tabindex]';
  return [...root.querySelectorAll(sel)].map((el) => ({
    tag: el.tagName.toLowerCase(), role: el.getAttribute('role'), type: el.getAttribute('type'),
    name: el.getAttribute('name'), autocomplete: el.getAttribute('autocomplete'), id: el.id || null,
    href: el.getAttribute('href'), ariaLabel: el.getAttribute('aria-label'), title: el.getAttribute('title'),
    pressed: el.getAttribute('aria-pressed'), expanded: el.getAttribute('aria-expanded'),
    checked: (el.type === 'checkbox' || el.type === 'radio') ? el.checked : null,
    disabled: 'disabled' in el ? el.disabled : null, tabindex: el.getAttribute('tabindex'),
    options: el.tagName === 'SELECT' ? [...el.options].map((o) => `${o.value}=${o.textContent}`) : null,
    value: el.tagName === 'SELECT' || el.tagName === 'INPUT' ? el.value : null,
    text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60),
    visible: el.checkVisibility ? el.checkVisibility() : null,
  }));
};

const cardNames = (page) => page.evaluate(() => [...document.querySelectorAll('main h3')].map((h) => h.textContent.trim()));
const notices = (page) => page.evaluate(() => [...document.querySelectorAll('main [role=alert], main [role=status], main [aria-live]')].map((n) => n.textContent.trim()).filter(Boolean));

/** Open every fold of the filters (the tip's details; the base's phone sheet), so every value is reachable. */
async function openFilters(page) {
  for (let pass = 0; pass < 3; pass++) {
    const closed = page.locator('main details:not([open]) > summary');
    const n = await closed.count();
    if (!n) break;
    for (let i = n - 1; i >= 0; i--) { const s = closed.nth(i); if (await s.isVisible()) await s.click(); }
  }
  const sheet = page.getByRole('button', { name: /^Filters/ });
  if (!(await page.locator('main details').count()) && await sheet.count() && !(await page.locator('[role=dialog]').count())) { await sheet.first().click(); await page.waitForTimeout(300); }
}

/** Every filter value by its printed name, whichever control draws it, visible only. */
async function filterValues(page) {
  return page.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll('input[type=checkbox], button[aria-pressed]')) {
      if (el.closest('[aria-label="Gallery view"]') || /^(Upvote|Remove upvote|Sign in to vote)/.test(el.getAttribute('aria-label') || '')) continue;
      if (el.checkVisibility && !el.checkVisibility()) continue;
      const name = el.tagName === 'INPUT' ? (el.getAttribute('aria-label') || el.closest('label')?.textContent.trim()) : el.textContent.trim();
      out.push({ name, kind: el.tagName === 'INPUT' ? 'checkbox' : 'chip' });
    }
    return out;
  });
}

async function clickValue(page, name, kind) {
  const loc = kind === 'checkbox' ? page.getByRole('checkbox', { name, exact: true }) : page.locator('button[aria-pressed]').filter({ hasText: new RegExp(`^\\s*${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`) });
  await loc.first().click();
  await page.waitForLoadState('networkidle'); await page.waitForTimeout(250);
  return kind === 'checkbox' ? await loc.first().isChecked() : await loc.first().getAttribute('aria-pressed');
}

const lastList = (rpcs) => { const l = rpcs.filter((r) => r[0] === 'list_gallery_dossiers'); return l.length ? l[l.length - 1][1] : null; };
const result = { dist: DIST, states: {}, clicks: {} };
/** Run one click block; a fault is recorded as the block's result, the run goes on. */
async function attempt(C, key, fn) { try { await fn(); } catch (e) { C[key] = { error: String(e.message || e).split('\n')[0].slice(0, 160) }; } }

const ONLY_OPEN = process.env.CENSUS_ONLY_OPEN === '1'; // re-run the open clicks alone
for (const width of [1440, 390]) {
  if (ONLY_OPEN) { const C = {}; for (const how of ['picture', 'name']) await attempt(C, `open:${how}`, async () => {
    const { ctx, page } = await open(width);
    if (how === 'picture') await page.getByRole('button', { name: 'Open Dunham', exact: true }).first().click();
    else await page.getByRole('button', { name: 'Dunham', exact: true }).first().click();
    await page.waitForTimeout(600); C[`open:${how}`] = { url: page.url().replace(BASE, '') }; await ctx.close(); });
    result.clicks[width] = C; continue; }
  // THE STATES
  const S = {};
  for (const state of ['towns', 'empty', 'filter', 'maps', 'campaigns']) {
    const { ctx, page, rpcs } = await open(width, { empty: state === 'empty' });
    if (state === 'filter') { await openFilters(page); await clickValue(page, 'Town', (await filterValues(page)).find((v) => v.name === 'Town').kind); await page.keyboard.press('Escape'); await page.waitForTimeout(200); }
    if (state === 'maps') { await page.getByRole('button', { name: 'Maps', exact: true }).click(); await page.waitForTimeout(400); }
    if (state === 'campaigns') { await page.getByRole('button', { name: 'Campaigns', exact: true }).click(); await page.waitForTimeout(400); }
    S[state] = { aria: await page.locator('#main-content').ariaSnapshot(), sweep: await page.evaluate(SWEEP), rpcs, url: page.url().replace(BASE, '') };
    await ctx.close();
  }
  // every value reachable once the folds are open (towns state)
  { const { ctx, page } = await open(width); await openFilters(page);
    S.foldsOpen = { aria: await page.locator('#main-content').ariaSnapshot(), values: await filterValues(page) }; await ctx.close(); }
  result.states[width] = S;

  // THE CLICKS
  const C = {};
  const values = S.foldsOpen.values;
  for (const v of values) await attempt(C, `filter:${v.name}`, async () => {
    const { ctx, page, rpcs } = await open(width); await openFilters(page);
    const before = rpcs.length;
    const after = await clickValue(page, v.name, v.kind);
    C[`filter:${v.name}`] = { list: lastList(rpcs.slice(before)), state: after, cards: await cardNames(page), url: page.url().replace(BASE, ''), notices: await notices(page) };
    await ctx.close();
  });
  await attempt(C, 'sorts', async () => { const { ctx, page, rpcs } = await open(width);
    const sel = page.locator('main select').first();
    for (const o of await sel.evaluate((s) => [...s.options].map((x) => x.value))) {
      const b = rpcs.length; await sel.selectOption(o); await page.waitForLoadState('networkidle'); await page.waitForTimeout(250);
      C[`sort:${o}`] = { list: lastList(rpcs.slice(b)), url: page.url().replace(BASE, ''), cards: await cardNames(page) };
    }
    await ctx.close(); });
  await attempt(C, 'search', async () => { const { ctx, page, rpcs } = await open(width); const b = rpcs.length;
    await page.locator('#gallery-search').fill('moss'); await page.waitForTimeout(900); await page.waitForLoadState('networkidle');
    C.search = { list: lastList(rpcs.slice(b)), cards: await cardNames(page), url: page.url().replace(BASE, '') }; await ctx.close(); });
  await attempt(C, 'clear', async () => { const { ctx, page, rpcs } = await open(width); await openFilters(page);
    const v = values.find((x) => x.name === 'Town'); await clickValue(page, 'Town', v.kind);
    await page.keyboard.press('Escape'); await page.waitForTimeout(200);
    const clear = page.getByRole('button', { name: /^Clear/ });
    const names = await clear.evaluateAll((els) => els.map((e) => `${e.getAttribute('aria-label') || ''}|${e.textContent.trim()}`));
    const b = rpcs.length;
    if (await clear.count()) { await clear.first().click({ force: true }); await page.waitForLoadState('networkidle'); await page.waitForTimeout(250); }
    C.clear = { controls: names, list: lastList(rpcs.slice(b)), cards: await cardNames(page) }; await ctx.close(); });
  await attempt(C, 'voteSignedOut', async () => { const { ctx, page, rpcs } = await open(width); const b = rpcs.length;
    const vote = page.getByRole('button', { name: /^(Upvote|Remove upvote|Sign in to vote)/ }).first();
    const name = await vote.getAttribute('aria-label'); await vote.click(); await page.waitForTimeout(600);
    C.voteSignedOut = { name, rpcs: rpcs.slice(b), url: page.url().replace(BASE, ''), notices: await notices(page),
      dialog: await page.locator('[role=dialog]').count() }; await ctx.close(); });
  for (const how of ['picture', 'name']) await attempt(C, `open:${how}`, async () => {
    const { ctx, page } = await open(width);
    // exact names (the base's filter heads are h3 too, so a card is not found by its heading)
    if (how === 'picture') await page.getByRole('button', { name: 'Open Dunham', exact: true }).first().click();
    else await page.getByRole('button', { name: 'Dunham', exact: true }).first().click();
    await page.waitForTimeout(600);
    C[`open:${how}`] = { url: page.url().replace(BASE, '') }; await ctx.close();
  });
  await attempt(C, 'share', async () => { const { ctx, page } = await open(width);
    const share = page.getByRole('button', { name: /^Share/ }).first(); await share.click(); await page.waitForTimeout(300);
    C.share = { text: (await share.textContent()).trim(), clip: await page.evaluate(() => navigator.clipboard.readText().catch((e) => `ERR ${e.name}`)) }; await ctx.close(); });
  await attempt(C, 'headAction', async () => { const { ctx, page } = await open(width);
    const head = page.locator('main').getByRole('button').filter({ hasText: /create|make|generate|your own/i }).first();
    const t = (await head.textContent()).trim(); await head.click(); await page.waitForTimeout(600);
    C.headAction = { text: t, url: page.url().replace(BASE, '') }; await ctx.close(); });
  result.clicks[width] = C;
}
writeFileSync(OUT, JSON.stringify(result, null, 1));
await browser.close(); server.close();
process.stderr.write(`census written: ${OUT}\n`);
