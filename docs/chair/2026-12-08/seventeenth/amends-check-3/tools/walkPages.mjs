/**
 * AMENDS CHECK 3 (B3): walk the built site as a signed-out visitor and as a free account (the
 * e2e build's mock-auth seam, localStorage `settlement_mock_auth`; no real account, no network
 * out of the machine) and dump, per state: the visible text, every text node (hidden ones too),
 * every spoken name or tip (aria-label, aria-description, aria-roledescription, aria-valuetext,
 * title, alt, placeholder) and the head's description lines. The doors as the registry has them;
 * nothing opened. A reader's tool, never part of the product.
 *
 * usage: node walkPages.mjs <tree> <dist> <outDir>
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [tree, dist, out] = process.argv.slice(2).map((p) => resolve(p));
mkdirSync(out, { recursive: true });
const require = createRequire(join(tree, 'package.json'));
const { chromium } = require('playwright');
const pp = await import(pathToFileURL(join(tree, 'e2e/support/pageProof.js')).href);
const st = await pp.makeSettlement(tree);

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.txt': 'text/plain', '.xml': 'application/xml', '.wasm': 'application/wasm', '.webmanifest': 'application/manifest+json' };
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
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}`;

const SECTIONS = ['tiers', 'economy', 'powers', 'institutions', 'magic-and-religion', 'stress', 'calamity', 'neighbours', 'operations', 'living-world', 'a-z'];
const COMMON = ['/home', '/create', '/settlements', '/realm', '/map', '/compendium', ...SECTIONS.map((s) => `/compendium/${s}`),
  '/compendium/arch-merchant-republic', '/compendium/custom', '/about/what-this-is', '/about/guide', '/how-to', '/workshop', '/pricing',
  '/gallery', '/gallery/at-war', '/gallery/most-alive', '/gallery/terrain/riverside', '/gallery/tier/town', '/founders',
  '/first-hundred', '/roadmap', '/terms', '/privacy', '/refunds', '/covenant', '/bounty', '/screen', '/compare',
  '/compare/chatgpt', '/compare/worldographer', '/compare/kanka', '/signin', '/register', '/reset-password',
  '/set-new-password', '/verify-email', '/confirm-email', '/checkout/success', '/no-such-page'];
const STATES = [];
for (const path of COMMON) for (const who of ['anon', 'free']) STATES.push({ id: `${who}${path.replace(/[/?=]/g, '_')}`, path, who });
for (const s of ['security', 'subscription', 'messages', 'support', 'data', 'preferences', 'ai']) STATES.push({ id: `free_account_${s}`, path: `/account?section=${s}`, who: 'free' });
STATES.push({ id: 'free_account', path: '/account', who: 'free' });
STATES.push({ id: 'free_save_settlements', path: '/settlements', who: 'free', seed: ['save'] });
STATES.push({ id: 'free_save_town', path: '/settlements/proof-save-1', who: 'free', seed: ['save'], tabs: true });
STATES.push({ id: 'free_save_create', path: '/create', who: 'free', seed: ['save'] });
STATES.push({ id: 'free_save_screen', path: '/settlements/proof-save-1', who: 'free', seed: ['save'], then: '/screen' });
STATES.push({ id: 'anon_capped_create', path: '/create', who: 'anon', seed: ['anonCap'] });
for (const a of ['forgeTown', 'forgeAndSave', 'palette', 'feedback', 'accountMenu', 'signInModal', 'modeBasic', 'modeAdvanced']) {
  if (pp.ACTIONS[a]) STATES.push({ id: `act_${a}`, path: '/create', who: ['forgeAndSave', 'accountMenu', 'modeBasic', 'modeAdvanced'].includes(a) ? 'free' : 'anon', action: a });
}

function collect() {
  const skip = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE']);
  const all = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) {
    if (n.parentElement && skip.has(n.parentElement.tagName)) continue;
    const t = n.nodeValue.replace(/\s+/g, ' ').trim();
    if (t) all.push(t);
  }
  const attrs = [];
  const names = ['aria-label', 'aria-description', 'aria-roledescription', 'aria-valuetext', 'title', 'alt', 'placeholder'];
  for (const el of Array.from(document.querySelectorAll('*'))) {
    for (const a of names) { const v = el.getAttribute(a); if (v && v.trim()) attrs.push(`@${a}: ${v.replace(/\s+/g, ' ').trim()}`); }
  }
  const metas = Array.from(document.querySelectorAll('meta')).filter((m) => /description|title/i.test(m.getAttribute('name') || m.getAttribute('property') || ''))
    .map((m) => `@meta ${m.getAttribute('name') || m.getAttribute('property')}: ${m.getAttribute('content')}`);
  return { title: document.title, url: location.pathname + location.search, vis: document.body.innerText, all, attrs, metas };
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--headless', '--no-sandbox'] });
const manifest = [];
for (const s of STATES) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
  const row = { id: s.id, path: s.path, who: s.who };
  try {
    await pp.prepare(page, { who: s.who, seed: s.seed || [] }, st, s.id);
    await page.goto(base + s.path, { waitUntil: 'load', timeout: 45000 });
    await pp.settle(page);
    if (s.action) { await pp.ACTIONS[s.action](page); await pp.settle(page); }
    if (s.then) {
      await page.evaluate((to) => { history.pushState({}, '', to); dispatchEvent(new PopStateEvent('popstate')); }, s.then);
      await pp.settle(page);
    }
    await page.waitForTimeout(400);
    const dumps = [{ state: 'first', ...(await page.evaluate(collect)) }];
    if (s.tabs) {
      const count = await page.locator('[role="tab"]').count();
      for (let i = 0; i < count; i += 1) {
        const tab = page.locator('[role="tab"]').nth(i);
        const label = ((await tab.innerText().catch(() => '')) || `tab${i}`).replace(/\s+/g, ' ').trim();
        try { await tab.click({ timeout: 4000 }); await pp.settle(page); await page.waitForTimeout(250); } catch { continue; }
        dumps.push({ state: `tab ${i} ${label}`, ...(await page.evaluate(collect)) });
      }
    }
    let txt = '';
    for (const d of dumps) {
      txt += `##### ${s.id} [${d.state}] ${s.path} -> ${d.url} | title: ${d.title}\n== VISIBLE ==\n${d.vis}\n== ALL TEXT NODES ==\n${d.all.join('\n')}\n== SPOKEN NAMES AND TIPS ==\n${d.attrs.join('\n')}\n== HEAD ==\n${d.metas.join('\n')}\n`;
    }
    writeFileSync(join(out, `${s.id}.txt`), txt);
    Object.assign(row, { ok: true, url: dumps[0].url, states: dumps.length, errors });
  } catch (e) {
    Object.assign(row, { ok: false, error: String(e).slice(0, 300), errors });
  }
  manifest.push(row);
  process.stdout.write(`${row.ok ? 'ok ' : 'BAD'} ${s.id} ${row.url || ''} ${row.states || ''}\n`);
  await ctx.close();
}
await browser.close();
server.close();
writeFileSync(join(out, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
process.stdout.write(`${manifest.filter((r) => r.ok).length} of ${manifest.length} states taken\n`);
