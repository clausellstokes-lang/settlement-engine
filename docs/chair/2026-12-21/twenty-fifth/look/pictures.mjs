#!/usr/bin/env node
/**
 * pictures.mjs: LOOK 1's pictures of a look row, OLD on a build of the base and NEW on a build of the base with that row
 * alone added, at a phone's width (390 by 844, device scale 2). A MEASURE: it changes no file of the product.
 *
 *   node pictures.mjs --tree <checkout for pageProof> --dist <a build in mode e2e> --row L1 --out <file.png>
 *   node pictures.mjs --tree <checkout> --url <a dev server of that checkout, vite --mode e2e> --row L1 --out <file.png>
 *   (the dev server where the build does not boot: the base's chunk cycle, LOOK 1's STATE)
 *
 * The states are the census's own (pages.mjs, census.mjs ACTIONS; e2e/support/pageProof.js for the sign-in and the saved
 * settlement proof-save-1). Each row names its page, the element it shows and how it is reached; the element is scrolled
 * to the middle of the window and the window is taken.
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { PAGES } from '../census-3/pages.mjs';
import { ACTIONS } from '../census-3/census.mjs';

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, arr) => { if (a.startsWith('--')) acc.push([a.slice(2), arr[i + 1]]); return acc; }, []));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.wasm': 'application/wasm', '.webmanifest': 'application/manifest+json' };

function serve(dist) {
  const server = createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = null;
    for (const t of [p, `${p}.html`, join(p, 'index.html')]) { const abs = join(dist, t); if (abs.startsWith(dist) && existsSync(abs) && statSync(abs).isFile()) { file = abs; break; } }
    if (!file) { if (extname(p)) { res.writeHead(404); res.end(); return; } file = join(dist, 'index.html'); }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    createReadStream(file).pipe(res);
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((c) => server.close(() => c())) })));
}

const page = (id) => PAGES.find((p) => p.id === id);
/** Each row: the census state it stands on, and a picker run in the page that marks the element to show. */
const ROWS = {
  // a door drawn with no ink of its caller's (EntityLink's own default: the gold before, the quiet ink after)
  L1: { state: 'draft', pick: () => [...document.querySelectorAll('button[data-entity-type]')].find((b) => /^rgb\((160, 118, 42|107, 83, 64)\)$/.test(b.style.color) && b.offsetParent) },
  // the ledger's chosen filter in Economic flows
  L2: { state: 'saved', pick: () => document.querySelector('.lk-ledger-filter[aria-pressed="true"]') },
  // the cover picture's drop zone in the Sharing form (not drawn at a phone, where the form is read and not changed: at a desk)
  L3: { state: 'sharing', width: 1440, pick: () => [...document.querySelectorAll('[data-sharing-form] [role="button"]')].find((d) => /Choose an image/.test(d.textContent)) },
  // a picture plate's ring not bare (About, the tick's drawing)
  L4: { state: 'about', pick: () => document.querySelector('.sg-plate-ring:not(.sg-plate-ring--bare)') },
  // the phase's chip "Saved" on the dark bar
  L5: { state: 'saved', pick: () => [...document.querySelectorAll('.lk-db span')].find((s) => s.textContent === 'Saved') },
};

async function main() {
  const tree = resolve(args.tree); const row = ROWS[args.row];
  if (!row) throw new Error(`no row ${args.row}`);
  const p = page(row.state);
  const proof = await import(pathToFileURL(join(tree, 'e2e/support/pageProof.js')).href);
  const { chromium } = await import('playwright');
  const st = await proof.makeSettlement(tree);
  const srv = args.url ? { url: args.url.replace(/\/$/, ''), close: async () => {} } : await serve(resolve(args.dist));
  const browser = await chromium.launch(existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
  const w = row.width || 390;
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, deviceScaleFactor: 2, locale: 'en-US', timezoneId: 'UTC', reducedMotion: 'reduce', isMobile: w < 600, hasTouch: w < 600 });
  const pg = await ctx.newPage();
  pg.on('pageerror', (e) => console.log('pageerror', String(e).slice(0, 300)));
  pg.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text().slice(0, 300)); });
  try {
    await proof.prepare(pg, p, st, p.id);
    await pg.goto(srv.url + p.path, { waitUntil: 'load', timeout: 45000 });
    await proof.settle(pg);
    if (p.action) await ACTIONS[p.action](pg);
    if (p.surface === 'dossier') await pg.locator('[role="tabpanel"]').first().waitFor({ timeout: 30000 }).catch(async (e) => { await pg.screenshot({ path: resolve(args.out + '.fail.png') }); throw e; });
    await pg.waitForTimeout(800);
    const found = async () => pg.evaluate(`(() => { const el = (${row.pick.toString()})(); if (!el) return false; for (let d = el.closest('details'); d; d = d.parentElement?.closest('details')) d.open = true; el.setAttribute('data-look-pick', ''); return true; })()`);
    let ok = await found();
    if (!ok && p.surface === 'dossier') {
      // walk the dossier's groups and tabs until the element stands
      const GROUPS = '#main-content [role="tablist"][aria-label="Dossier sections"]';
      const SUBS = '#main-content [role="tablist"]:is([aria-label="Dossier tabs"], [aria-label="Dossier pages"])';
      const count = (sel) => pg.locator(`${sel} >> visible=true`).first().locator('[role="tab"]').count().catch(() => 0);
      const press = async (sel, k) => { const t = pg.locator(`${sel} >> visible=true`).first().locator('[role="tab"]').nth(k); await t.scrollIntoViewIfNeeded({ timeout: 2000 }).catch(() => {}); await t.click({ timeout: 5000 }); await pg.waitForTimeout(500); };
      const ng = Math.max(1, await count(GROUPS));
      for (let i = 0; i < ng && !ok; i += 1) {
        if (await count(GROUPS)) await press(GROUPS, i).catch(() => {});
        const ns = Math.max(1, await count(SUBS));
        for (let j = 0; j < ns && !ok; j += 1) { if (await count(SUBS)) await press(SUBS, j).catch(() => {}); ok = await found(); }
      }
    }
    if (!ok) { console.log(JSON.stringify(await pg.evaluate(() => [...document.querySelectorAll('[role="tablist"]')].map((l) => [l.getAttribute('aria-label'), !!l.offsetParent, [...l.querySelectorAll('[role="tab"]')].map((t) => t.textContent.trim()).join('|')])))); await pg.screenshot({ path: resolve(args.out + '.fail.png') }); throw new Error(`row ${args.row}: the element was not found on ${p.id}`); }
    await pg.locator('[data-look-pick]').first().evaluate((el) => el.scrollIntoView({ block: 'center', inline: 'nearest' }));
    await pg.waitForTimeout(600);
    await pg.screenshot({ path: resolve(args.out) });
    console.log(`taken ${args.row} on ${p.id} -> ${args.out}`);
  } finally { await ctx.close(); await browser.close(); await srv.close(); }
}
main().catch((e) => { console.error(e); process.exit(2); });
