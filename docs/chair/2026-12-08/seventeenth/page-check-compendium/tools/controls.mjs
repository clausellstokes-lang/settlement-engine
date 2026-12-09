#!/usr/bin/env node
/**
 * controls.mjs: PAGE CHECK COMPENDIUM's census of what acts (reading 1), base beside tip, in Chromium.
 * Two production builds in mode e2e (`proofPages.mjs build`, the `e2e/` folder of each work dir) are served
 * as the host serves them; each page is set up still by `e2e/support/pageProof.js :: prepare` (fixed
 * clock, seeded stream, outside requests refused) and read at 1440 x 900 and 390 x 844.
 *
 *   node controls.mjs --base <work>/e2e --tip <work>/e2e --out <dir> [--parts census,tabs,addresses,forms,search,folds]
 *
 * PARTS (each writes <out>/<part>.json, { base: {1440, 390}, tip: {1440, 390} }):
 *   census     every link, button, field, summary and ARIA control in main: tag, role, text, aria-label,
 *              href, type, name, autocomplete, tabindex, state; and main's ARIA snapshot (role "name" [state]).
 *   tabs       the first 70 Tab stops from the top of the page: what has focus, in main or not, the ring seen
 *              (outline style, width, colour, box-shadow, :focus-visible).
 *   addresses  40 entries (4 a section, the census pin's order spread) opened from their own address:
 *              the target's top against the viewport and the header, shown, its fold open.
 *   forms      every address form: the hub, a section, an entry, ?tab=<key>, a word that finds nothing,
 *              Back and each link of the path line (where it goes).
 *   search     the front page's search and the Institutions / Tiers sections' field, five queries each:
 *              rows shown and every count printed.
 *   folds      Institutions: a row's fold by mouse and by keyboard, two at once, an address opening one.
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { prepare, settle } from '../../../../../../e2e/support/pageProof.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../../../../../..');
const a = {};
for (let i = 2; i < process.argv.length; i += 2) a[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const PARTS = (a.parts || 'census,tabs,addresses,forms,search,folds').split(',');
const OUT = resolve(a.out); mkdirSync(OUT, { recursive: true });
const WIDTHS = { 1440: { width: 1440, height: 900 }, 390: { width: 390, height: 844 } };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon', '.txt': 'text/plain', '.xml': 'application/xml', '.webmanifest': 'application/manifest+json' };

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
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((c) => server.close(() => c())) })));
}

const PAGES = ['/compendium', '/compendium/tiers', '/compendium/institutions', '/compendium/tier-village',
  '/compendium/arch-arcane-academy', '/compendium/economy', '/compendium/operations', '/compendium/a-z'];

// ── in-page readers ──
function readControls() {
  const main = document.querySelector('main') || document.body;
  const sel = 'a[href], button, input, select, textarea, summary, [role="button"], [role="link"], [role="combobox"], [role="option"], [role="tab"], [role="switch"], [tabindex]';
  return [...main.querySelectorAll(sel)].map((el) => {
    const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    let shown = !!(r.width || r.height) && cs.visibility !== 'hidden';
    for (let e = el; e; e = e.parentElement) if (getComputedStyle(e).display === 'none') { shown = false; break; }
    return { tag: el.tagName.toLowerCase(), role: el.getAttribute('role'), text: (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 90),
      aria: el.getAttribute('aria-label'), href: el.getAttribute('href'), type: el.getAttribute('type'), name: el.getAttribute('name'),
      autocomplete: el.getAttribute('autocomplete'), tabindex: el.getAttribute('tabindex'), expanded: el.getAttribute('aria-expanded'),
      current: el.getAttribute('aria-current'), open: el.tagName === 'SUMMARY' ? !!el.parentElement.open : null,
      disabled: !!el.disabled || el.getAttribute('aria-disabled') === 'true', shown };
  });
}
function readFocus() {
  const el = document.activeElement;
  if (!el || el === document.body) return null;
  const cs = getComputedStyle(el); const main = document.querySelector('main');
  return { tag: el.tagName.toLowerCase(), text: (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60),
    href: el.getAttribute('href'), inMain: !!(main && main.contains(el)), focusVisible: el.matches(':focus-visible'),
    outline: `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}`, offset: cs.outlineOffset, shadow: cs.boxShadow };
}
function readLanding(id) {
  const el = document.getElementById(id);
  const header = document.querySelector('header');
  const hb = header ? Math.round(header.getBoundingClientRect().bottom) : 0;
  if (!el) return { found: false, url: location.pathname + location.search + location.hash, scrollY: Math.round(scrollY), headerBottom: hb };
  const r = el.getBoundingClientRect();
  let shown = !!(r.width || r.height);
  for (let e = el; e; e = e.parentElement) if (getComputedStyle(e).display === 'none') { shown = false; break; }
  const fold = el.matches('details') ? el : el.querySelector(':scope > details');
  return { found: true, url: location.pathname + location.search + location.hash, top: Math.round(r.top), headerBottom: hb, vh: innerHeight,
    shown, foldOpen: fold ? fold.open : null, scrollY: Math.round(scrollY), h1: document.querySelector('main h1')?.textContent || null };
}
function readCounts() {
  const main = document.querySelector('main');
  const vis = (el) => { for (let e = el; e; e = e.parentElement) if (getComputedStyle(e).display === 'none') return false; return true; };
  const counts = [...main.querySelectorAll('*')].filter((el) => el.children.length === 0 && /^\s*\d[\d,]*\s*(results?|institutions?|entries|matches?)?\s*$/i.test(el.textContent || '') && vis(el))
    .map((el) => `${(el.closest('[class]')?.className || el.tagName).toString().slice(0, 40)}=${el.textContent.trim()}`);
  const resultLines = [...main.querySelectorAll('p, span, div')].filter((el) => el.children.length === 0 && /\b\d[\d,]*\s+(results?|institutions?|matches?)\b/i.test(el.textContent || '') && vis(el)).map((el) => el.textContent.trim());
  const entries = [...main.querySelectorAll('[data-filter-entry]')];
  const root = main.querySelector('[data-compendium-filter-root]');
  return { counts, resultLines, entries: entries.length, entriesShown: entries.filter(vis).length,
    rootChildrenShown: root ? [...root.children].filter(vis).length : null,
    options: document.querySelectorAll('[role="listbox"] [role="option"]').length,
    optionText: [...document.querySelectorAll('[role="listbox"] [role="option"]')].slice(0, 3).map((o) => o.getAttribute('aria-label') || o.textContent.trim()),
    status: [...document.querySelectorAll('[role="status"], [aria-live]')].map((s) => s.textContent.trim()).filter(Boolean).slice(0, 4) };
}

// ── the sample of 40 entries ──
function sample() {
  const pin = JSON.parse(readFileSync(join(ROOT, 'tests/ui/compendiumEntryCensus.base.json'), 'utf8'));
  const by = new Map();
  for (const e of pin.entries) { if (!by.has(e.section)) by.set(e.section, []); by.get(e.section).push(e); }
  const out = [];
  for (const [section, list] of by) {
    const n = list.length;
    for (const i of [...new Set([0, Math.floor(n / 3), Math.floor((2 * n) / 3), n - 1])].slice(0, 4)) out.push(list[i]);
  }
  return out;
}

async function open(page, base, path, wait = 1300) {
  await page.goto(base + path, { waitUntil: 'load' });
  await settle(page);
  await page.waitForTimeout(wait);
}

async function run(side, dist, browser, index) {
  const srv = await serve(resolve(dist));
  const res = {};
  for (const [w, vp] of Object.entries(WIDTHS)) {
    const ctx = await browser.newContext({ viewport: vp, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await prepare(page, { who: 'anon' }, null, `pc-${side}-${w}`);
    const R = res[w] = {};
    if (PARTS.includes('census')) {
      R.census = {};
      for (const p of PAGES) {
        await open(page, srv.url, p);
        R.census[p] = { url: page.url().replace(srv.url, ''), controls: await page.evaluate(readControls), aria: await page.locator('main').ariaSnapshot().catch((e) => `ERR ${e.message}`),
          grids: await page.evaluate(() => [...document.querySelectorAll('[data-compendium-grid]')].map((ul) => getComputedStyle(ul).gridTemplateColumns.split(' ').length)) };
      }
    }
    if (PARTS.includes('tabs')) {
      R.tabs = {};
      for (const p of PAGES.slice(0, 5)) {
        await open(page, srv.url, p);
        await page.evaluate(() => { window.scrollTo(0, 0); document.activeElement?.blur?.(); });
        // no click: a fresh load starts the Tab walk at the document start (a click could follow a link)
        const stops = [];
        for (let i = 0; i < 70; i += 1) { await page.keyboard.press('Tab'); stops.push(await page.evaluate(readFocus)); }
        R.tabs[p] = { stops, urlAfter: page.url().replace(srv.url, "") };
      }
    }
    if (PARTS.includes('addresses')) {
      R.addresses = [];
      for (const e of sample()) {
        const ie = index.find((x) => x.id === e.id);
        const anchor = e.section === 'institutions' ? e.id : (ie ? ie.anchor : e.id);
        const path = e.section === 'institutions' ? `/compendium/institutions#${e.id}` : `/compendium/${e.id}`;
        await open(page, srv.url, path, 1600);
        R.addresses.push({ id: e.id, section: e.section, path, anchor, ...(await page.evaluate(readLanding, anchor)) });
      }
    }
    if (PARTS.includes('forms')) {
      R.forms = {};
      for (const p of ['/compendium', '/compendium/economy', '/compendium/tier-village', '/compendium/arch-arcane-academy',
        '/compendium?tab=institutions', '/compendium?tab=power', '/compendium?tab=az', '/compendium/no-such-entry', '/compendium/custom',
        '/compendium/institutions#inst-mill']) {
        await open(page, srv.url, p);
        R.forms[p] = { url: page.url().replace(srv.url, ''), h1: await page.locator('main h1').first().textContent().catch(() => null), title: await page.title() };
      }
      const clicks = {};
      const go = async (from, how) => {
        await open(page, srv.url, from);
        try { await how(); await page.waitForTimeout(900); return page.url().replace(srv.url, ''); } catch (err) { return `NONE (${String(err.message).split('\n')[0].slice(0, 80)})`; }
      };
      clicks['economy: Back'] = await go('/compendium/economy', () => page.getByRole('button', { name: 'Back' }).first().click({ timeout: 3000 }));
      clicks['tier-village: Back'] = await go('/compendium/tier-village', () => page.getByRole('button', { name: 'Back' }).first().click({ timeout: 3000 }));
      clicks['economy: path Compendium'] = await go('/compendium/economy', () => page.locator('main ol a', { hasText: 'Compendium' }).first().click({ timeout: 3000 }));
      clicks['tier-village: path Compendium'] = await go('/compendium/tier-village', () => page.locator('main ol a', { hasText: 'Compendium' }).first().click({ timeout: 3000 }));
      clicks['tier-village: path section'] = await go('/compendium/tier-village', () => page.locator('main ol a').nth(1).click({ timeout: 3000 }));
      clicks['arch-arcane-academy: path section'] = await go('/compendium/arch-arcane-academy', () => page.locator('main ol a').nth(1).click({ timeout: 3000 }));
      clicks['hub: tile Institutions'] = await go('/compendium', () => page.locator('main a[href="/compendium/institutions"]').first().click({ timeout: 3000 }));
      clicks['a-z: first entry link'] = await go('/compendium/a-z', () => page.locator('[data-compendium-filter-root] a, [data-compendium-filter-root] button').first().click({ timeout: 3000 }));
      clicks['institutions: class Magic'] = await go('/compendium/institutions', async () => { await page.locator('main nav a', { hasText: /^Magic$/ }).first().click({ timeout: 3000 }); });
      clicks['institutions: class Magic, landing'] = JSON.stringify(await page.evaluate(readLanding, 'class-magic'));
      R.forms.clicks = clicks;
    }
    if (PARTS.includes('search')) {
      R.search = {};
      const QUERIES = ['trade', 'Lighthouse', 'zzqx', 'Écon', 'Rel'];
      for (const [p, label] of [['/compendium', 'Search the whole Compendium'], ['/compendium/institutions', 'Search this section'], ['/compendium/tiers', 'Search this section']]) {
        await open(page, srv.url, p);
        const field = page.getByRole(p === '/compendium' ? 'combobox' : 'textbox', { name: label }).first();
        const rows = { rest: await page.evaluate(readCounts) };
        for (const q of QUERIES) { await field.fill(q); await page.waitForTimeout(450); rows[q] = await page.evaluate(readCounts); }
        await field.fill('trade'); await page.waitForTimeout(450);
        const clear = page.getByRole('button', { name: 'Clear search' }).first();
        rows['cleared by its button'] = (await clear.count()) ? (await clear.click(), await page.waitForTimeout(450), await page.evaluate(readCounts)) : 'NO CLEAR BUTTON';
        R.search[p] = rows;
      }
    }
    if (PARTS.includes('folds')) {
      const F = R.folds = {};
      const row = (id) => page.locator(`[id="${id}"]`);
      await open(page, srv.url, '/compendium/institutions');
      const sum = (id) => row(id).locator('summary').first();
      F.hasSummary = await sum('inst-mill').count();
      F.millTextShown = await page.evaluate(() => { const el = document.getElementById('inst-mill'); const p = el?.querySelector('.cx-body p, p'); if (!p) return null; const r = p.getBoundingClientRect(); return r.height > 0; });
      if (F.hasSummary) {
        F.before = await page.evaluate(() => document.querySelector('#inst-mill details').open);
        F.ariaClosed = await row('inst-mill').ariaSnapshot();
        await sum('inst-mill').click(); await page.waitForTimeout(200);
        F.afterClick = await page.evaluate(() => document.querySelector('#inst-mill details').open);
        F.ariaOpen = await row('inst-mill').ariaSnapshot();
        // the guarantee of COMPENDIUM-INSTITUTIONS-2 a2 as the browser computes it: description, fold fact, row fact
        F.sizes = await page.evaluate(() => {
          const m = document.getElementById('inst-mill'); const px = (el) => (el ? getComputedStyle(el).fontSize : null);
          return { desc: px(m.querySelector('.cx-body p')), foldFactDd: px(m.querySelector('.cx-facts dd')), foldFactDt: px(m.querySelector('.cx-facts dt')), rowFact: px(m.querySelector('.cx-fact')) };
        });
        await sum('inst-bakery').click().catch(() => {}); await page.waitForTimeout(200);
        F.twoOpen = await page.evaluate(() => [...document.querySelectorAll('details.cx-fold')].filter((d) => d.open).length);
        await sum('inst-mill').focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
        F.afterEnter = await page.evaluate(() => document.querySelector('#inst-mill details').open);
        await page.keyboard.press('Space'); await page.waitForTimeout(200);
        F.afterSpace = await page.evaluate(() => document.querySelector('#inst-mill details').open);
        F.focusRing = await page.evaluate(readFocus);
      }
      await open(page, srv.url, '/compendium/institutions#inst-windmill', 1600);
      F.addressOpens = await page.evaluate(readLanding, 'inst-windmill');
      await open(page, srv.url, '/compendium');
      const g = page.getByRole('combobox', { name: 'Search the whole Compendium' }).first();
      await g.fill('Mill'); await page.waitForTimeout(450);
      F.searchOptions = await page.evaluate(() => [...document.querySelectorAll('[role="option"]')].map((o) => o.getAttribute('aria-label')).slice(0, 8));
      const opt = page.locator('[role="option"]', { hasText: /Mill/ }).first();
      if (await opt.count()) { await opt.locator('button').first().click().catch(() => opt.click()); await page.waitForTimeout(1600); F.searchLanding = await page.evaluate(readLanding, 'inst-mill'); }
    }
    if (PARTS.includes('search2')) {
      // Institutions under a search: each DISPLAYED count against the rows DISPLAYED under its heading; the rows
      // displayed, and how many of them print the typed word where the eye can read it (innerText). Tiers: the
      // entries displayed.
      const S2 = R.search2 = {};
      const vis = (el) => { for (let e = el; e; e = e.parentElement) if (getComputedStyle(e).display === 'none') return false; return true; };
      await open(page, srv.url, '/compendium/institutions');
      const field = page.getByRole('textbox', { name: 'Search this section' }).first();
      for (const q of ['trade', 'Rel', 'Magic', 'Guild', 'Economy', 'farm']) {
        await field.fill(q); await page.waitForTimeout(450);
        S2[`institutions ${q}`] = await page.evaluate(([qq, visSrc]) => {
          const shown = eval(visSrc);  
          const rows = [...document.querySelectorAll('main [data-filter-entry]')].filter(shown);
          const printsWord = rows.filter((r) => (r.innerText || '').toLowerCase().includes(qq.toLowerCase())).length;
          const counts = [...document.querySelectorAll('main .cx-ix')].map((ix) => {
            const c = ix.querySelector('.cx-count'); const id = ix.querySelector('a').getAttribute('href').slice(1);
            const h = document.getElementById(id); const under = h ? [...h.parentElement.querySelectorAll('[data-filter-entry]')].filter(shown).length : null;
            return { id, count: c ? Number(c.textContent) : null, displayed: c ? shown(c) : false, rowsDisplayedUnder: under };
          });
          const line = document.querySelector('main .cx-lead p');
          return { rowsDisplayed: rows.length, rowsPrintingTheWord: printsWord, countLine: line ? { text: line.textContent, displayed: shown(line) } : null,
            displayedCountsWrong: counts.filter((x) => x.displayed && x.count !== x.rowsDisplayedUnder), displayedCounts: counts.filter((x) => x.displayed).length,
            sumOfCounts: counts.reduce((n, x) => n + (x.count || 0), 0) };
        }, [q, vis.toString()]);
      }
      await open(page, srv.url, '/compendium/tiers');
      const tf = page.getByRole('textbox', { name: 'Search this section' }).first();
      for (const q of ['trade', 'Rel', 'river']) {
        await tf.fill(q); await page.waitForTimeout(450);
        S2[`tiers ${q}`] = await page.evaluate(() => (document.querySelector('[data-compendium-filter-root]')?.innerText || '').split('\n').filter(Boolean).slice(0, 40));
      }
    }
    if (PARTS.includes('folds2')) {
      // An address opening a row's fold: on a fresh load, and when only the hash changes on the same page; two
      // folds open at once; the spoken name and role of the controls (Chromium's own computed name, by CDP).
      const F = R.folds2 = {};
      for (const id of ['inst-fuller', 'inst-workhouse']) {
        const p2 = await ctx.newPage(); await prepare(p2, { who: 'anon' }, null, `pc-${side}-${w}-${id}`);
        await open(p2, srv.url, `/compendium/institutions#${id}`, 1600);
        F[`fresh ${id}`] = await p2.evaluate(readLanding, id); await p2.close();
      }
      await open(page, srv.url, '/compendium/institutions#inst-subsistence-farming', 1600);
      await page.evaluate(() => { location.hash = 'inst-fuller'; }); await page.waitForTimeout(1600);
      F['hash change to inst-fuller'] = await page.evaluate(readLanding, 'inst-fuller');
      await page.goBack(); await page.waitForTimeout(1600);
      F['history back to inst-subsistence-farming'] = await page.evaluate(readLanding, 'inst-subsistence-farming');
      await open(page, srv.url, '/compendium/institutions');
      for (const id of ['inst-mill', 'inst-fuller']) await page.locator(`[id="${id}"] summary`).first().click({ timeout: 3000 }).catch(() => {});
      await page.waitForTimeout(200);
      F.openAfterTwoClicks = await page.evaluate(() => [...document.querySelectorAll('details')].filter((d) => d.open).map((d) => d.closest('[id]')?.id));
      F.millCardText = await page.evaluate(() => (document.getElementById('inst-mill')?.innerText || '').split('\n').slice(0, 3).join(' | '));
      const cdp = await ctx.newCDPSession(page);
      const axOf = async (selector) => {
        const { root } = await cdp.send('DOM.getDocument', { depth: 0 });
        const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector });
        if (!nodeId) return null;
        const { nodes } = await cdp.send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false });
        const n = nodes[0] || {};
        return { role: n.role?.value, name: n.name?.value, expanded: (n.properties || []).find((q) => q.name === 'expanded')?.value?.value ?? null };
      };
      F.ax = {};
      for (const [k, s] of [['mill summary', '#inst-mill summary'], ['class link Magic', 'nav a[href="#class-magic"]'], ['field', 'main input'], ['back', 'main button']]) F.ax[k] = await axOf(s);
      await open(page, srv.url, '/compendium');
      F.ax['tile Tiers'] = await axOf('main a[href="/compendium/tiers"]');
      F.ax['tile custom'] = await axOf('main a[href="/compendium/custom"]');
      F.ax['search'] = await axOf('main input');
      await open(page, srv.url, '/compendium/tier-village');
      F.ax['path Compendium'] = await axOf('main ol a[href="/compendium"]');
      F.ax['path current'] = await axOf('main ol li:last-child');
      F.ax['path list'] = await axOf('main ol');
      await open(page, srv.url, '/compendium/rel-rival', 1600);
      F.neighbours = await page.evaluate(() => { const el = document.getElementById('neighbours'); return el ? { tag: el.tagName, text: el.textContent.slice(0, 60), top: Math.round(el.getBoundingClientRect().top), docH: document.documentElement.scrollHeight, vh: innerHeight, scrollY: Math.round(scrollY) } : null; });
    }
    await ctx.close();
  }
  await srv.close();
  return res;
}

const req = createRequire(join(ROOT, 'package.json'));
const { chromium } = req('playwright');
const { COMPENDIUM_INDEX } = await import(join(ROOT, 'src/domain/compendium/searchIndex.js'));
const browser = await chromium.launch({ executablePath: a.chromium || '/opt/pw-browsers/chromium' });
const all = { base: await run('base', a.base, browser, COMPENDIUM_INDEX), tip: await run('tip', a.tip, browser, COMPENDIUM_INDEX) };
await browser.close();
for (const part of PARTS) {
  const keyOf = part;
  const o = {};
  for (const side of ['base', 'tip']) { o[side] = {}; for (const w of Object.keys(WIDTHS)) o[side][w] = all[side][w][keyOf]; }
  writeFileSync(join(OUT, `${part}.json`), JSON.stringify(o, null, 1));
}
console.log('written', PARTS.join(','), 'to', OUT);
