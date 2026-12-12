/**
 * housesApp.mjs: the shared means of LOOK HOUSES PICTURES 1 (the eighteenth chair, 2026-12-11). Serves the four builds
 * (live and twin, each as the e2e build and as the configured build), opens one town's dossier on the owner's page or
 * on a players' page, and opens its Institutions tab. Every page is held still by the browser cases' own helper
 * (e2e/support/pageProof.js :: prepare: a fixed clock, a seeded stream, outside requests refused, the configured
 * build's backend answered from fixed data). The owner's page is the e2e build's local save opened under its mock
 * sign-in seam (no account); the players' page is the configured build's party link (/gallery/party-dunham), whose
 * backend read is answered with the same town.
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync, readFileSync } from 'node:fs';
import { join, extname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

export const S = process.env.HP_SCRATCH || "/tmp/claude-0/s/735561261074/scratchpad";
export const REPO = process.env.HP_REPO || '/home/user/settlement-engine';
const require = createRequire(join(REPO, 'package.json'));
export const { chromium } = require('playwright');
export const proof = await import(pathToFileURL(join(REPO, 'e2e/support/pageProof.js')).href);

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.ico': 'image/x-icon', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json' };

/** Serve a dist folder as the host does (the rebuild guard's proofPages.mjs :: serve, the same rules). */
export function serve(dist) {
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

/** The four servers: side (live | twin) x build (e2e | configured). */
export async function serveAll() {
  const out = {};
  for (const side of (process.env.SIDES || 'live,twin').split(',')) {
    out[side] = { e2e: await serve(join(S, `w${side}`, 'e2e')), configured: await serve(join(S, `w${side}`, 'configured')) };
  }
  out.close = async () => { for (const side of Object.keys(out).filter((k) => k !== 'close')) { await out[side].e2e.close(); await out[side].configured.close(); } };
  return out;
}

export const town = () => JSON.parse(readFileSync(process.env.HP_TOWN || join(S, 'town.json'), 'utf8'));
export const WIDTHS = { desk: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } };

/**
 * Open the town's Institutions tab. @param {'owner'|'players'} audience
 * @returns {Promise<{ page, context, refused }>}
 */
/** The tab's own body on either side: the twin's page, or the live tab's panel (the element that holds its heads). */
export const BODY = { twin: '.lk-ledger-page' };

/**
 * Open the town's Economics or Resources tab. @param {'owner'|'players'} audience @param {'Economics'|'Resources'} tab
 * @returns {Promise<{ page, context, refused, how }>}
 */
export async function openTab(browser, servers, side, audience, vp, { dsf = 1, st = town(), tab = 'Economics' } = {}) {
  const context = await browser.newContext({ viewport: vp, deviceScaleFactor: dsf, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const row = audience === 'owner' ? { who: 'free', seed: ['save'], server: 'e2e' } : { who: 'anon', server: 'configured' };
  const refused = await proof.prepare(page, row, st, `ledger-${audience}`);
  const base = servers[side][row.server].url;
  await page.goto(base + (audience === 'owner' ? '/settlements/proof-save-1' : '/gallery/party-dunham'), { waitUntil: 'domcontentloaded' });
  await proof.settle(page);
  await page.getByPlaceholder('Search this dossier').first().waitFor({ timeout: 60000 });
  const how = await openNamedTab(page, tab);
  const marker = side === 'twin' ? '.lk-ledger-page' : (tab === 'Economics' ? 'text=/Income Sources|Trade Profile|Food Security/i' : 'text=/Terrain/');
  await page.locator(marker).first().waitFor({ timeout: 30000 });
  await proof.settle(page, { loading: true });
  await proof.bringToRest(page);
  return { page, context, refused, how };
}

/** The tab strip's control of that name, whatever form the strip takes at this width. */
export async function openNamedTab(page, name) {
  const re = new RegExp(`^\\s*${name}\\s*$`);
  const tryClick = async (loc) => { if (await loc.count()) { const el = loc.first(); if (await el.isVisible()) { await el.click({ timeout: 8000 }); return true; } } return false; };
  if (await tryClick(page.getByRole('tab', { name: re }))) return 'tab';
  if (await tryClick(page.getByRole('button', { name: re }))) return 'button';
  for (const group of ['Economy', 'Systems', 'Society', 'World']) {
    const g = new RegExp(`^\\s*${group}\\s*$`);
    if (await tryClick(page.getByRole('button', { name: g })) || await tryClick(page.getByRole('tab', { name: g }))) {
      if (await tryClick(page.getByRole('tab', { name: re }))) return `group ${group}, tab`;
      if (await tryClick(page.getByRole('button', { name: re }))) return `group ${group}, button`;
      if (await tryClick(page.getByRole('menuitem', { name: re }))) return `group ${group}, menu`;
    }
  }
  const sel = page.locator('select').filter({ has: page.locator('option', { hasText: re }) });
  if (await sel.count()) { await sel.first().selectOption({ label: name }); return 'select'; }
  throw new Error(`no ${name} control found`);
}
