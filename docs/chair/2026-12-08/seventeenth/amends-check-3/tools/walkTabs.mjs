/**
 * AMENDS CHECK 3 (B3): walk a saved town's dossier tabs (group tabs, then each inner tab) as a free account, the town a draft and then canon (the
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


const STATES = [
  { id: 'tabs_draft', phase: 'draft' },
  { id: 'tabs_canon', phase: 'canon' },
];
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--headless', '--no-sandbox'] });
for (const s of STATES) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const rec = pp.saveRecord(st); rec.campaignState = { ...rec.campaignState, phase: s.phase };
  await page.context().clock.setFixedTime(new Date(pp.FIXED_TIME));
  await page.addInitScript(pp.stillInit, { seed: pp.seedOf(s.id), storage: { settlement_mock_auth: JSON.stringify(pp.AUTH.free), dnd_settlement_saves: JSON.stringify([rec]) } });
  await page.route((u) => !['127.0.0.1', 'localhost'].includes(u.hostname), (r) => r.abort());
  await page.goto(base + '/settlements/proof-save-1', { waitUntil: 'load', timeout: 45000 });
  await pp.settle(page); await page.waitForTimeout(400);
  const dumps = [{ state: 'first', ...(await page.evaluate(collect)) }];
  const clicked = new Set();
  for (let round = 0; round < 6; round += 1) {
    let any = false;
    const n = await page.locator('[role="tab"]').count();
    for (let i = 0; i < n; i += 1) {
      const tab = page.locator('[role="tab"]').nth(i);
      const label = ((await tab.innerText().catch(() => '')) || `tab${i}`).replace(/\s+/g, ' ').trim();
      if (clicked.has(label)) continue;
      clicked.add(label); any = true;
      try { await tab.click({ timeout: 4000 }); await pp.settle(page); await page.waitForTimeout(250); } catch { continue; }
      dumps.push({ state: `tab ${label}`, ...(await page.evaluate(collect)) });
      break;
    }
    if (!any) break;
    round = any ? -1 : round;
    if (clicked.size > 80) break;
  }
  let txt = '';
  for (const d of dumps) txt += `##### ${s.id} [${d.state}] -> ${d.url}\n== VISIBLE ==\n${d.vis}\n== ALL TEXT NODES ==\n${d.all.join('\n')}\n== SPOKEN NAMES AND TIPS ==\n${d.attrs.join('\n')}\n== HEAD ==\n${d.metas.join('\n')}\n`;
  writeFileSync(join(out, `${s.id}.txt`), txt);
  process.stdout.write(`${s.id}: ${dumps.length} states; tabs ${[...clicked].join(' | ')}\n`);
  await ctx.close();
}
await browser.close(); server.close();
