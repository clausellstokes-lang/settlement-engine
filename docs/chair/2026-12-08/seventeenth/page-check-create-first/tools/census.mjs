// census.mjs: THE CONTROLS OF A PAGE, AS THE BROWSER'S ACCESSIBILITY TREE HAS THEM (PAGE CHECK CREATE FIRST, reading 1).
// For each page row (the proof tool's pages.mjs, by id) at 1440x900 and 390x844 on a build (proofPages.mjs build --work),
// put the page in its state with the proof harness (e2e/support/pageProof.js: prepare, settle, the row's action), then read
// Chromium's full accessibility tree (CDP) and keep every node whose role a reader can operate: its role, accessible name,
// states (disabled, pressed, checked, expanded, selected, haspopup, focusable) and, from the DOM node, its target (href,
// target, type, form, aria-controls) and for a field its type, name and autocomplete.
//   node census.mjs --repo <checkout with e2e/support> --work <build work dir> --out <file.json> --ids create,landing,...
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, v, i, arr) => (v.startsWith('--') ? [...acc, [v.slice(2), arr[i + 1]]] : acc), []));
const REPO = resolve(a.repo); const WORK = resolve(a.work);
const PP = await import(pathToFileURL(join(REPO, 'e2e/support/pageProof.js')).href);
const { PAGES } = await import(pathToFileURL(join(REPO, 'docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/pages.mjs')).href);
const info = JSON.parse(readFileSync(join(WORK, 'build.json'), 'utf8'));
const { chromium } = createRequire(join(REPO, 'package.json'))('playwright');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json', '.mp4': 'video/mp4', '.webm': 'video/webm', '.wasm': 'application/wasm' };
export function serve(dist) {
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
const OPERABLE = new Set(['button', 'link', 'textbox', 'searchbox', 'checkbox', 'radio', 'combobox', 'listbox', 'option', 'menuitem', 'menuitemcheckbox', 'menuitemradio', 'tab', 'switch', 'slider', 'spinbutton', 'treeitem', 'gridcell', 'columnheader', 'scrollbar']);
const KEEP_ATTRS = ['href', 'target', 'rel', 'type', 'form', 'name', 'autocomplete', 'aria-controls', 'aria-haspopup', 'aria-pressed', 'aria-checked', 'aria-expanded', 'aria-current', 'disabled', 'inputmode', 'data-settlement-size', 'tabindex', 'role'];
export async function censusOf(page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Accessibility.enable');
  const { nodes } = await cdp.send('Accessibility.getFullAXTree');
  // DOCUMENT ORDER (the order a reader tabs through): the DOM in pre-order, each backend node's index.
  const { root } = await cdp.send('DOM.getDocument', { depth: -1, pierce: true });
  const order = new Map(); let i = 0;
  (function walk(n) { order.set(n.backendNodeId, i++); for (const k of [...(n.shadowRoots || []), ...(n.children || []), ...(n.contentDocument ? [n.contentDocument] : [])]) walk(k); })(root);
  const rows = [];
  for (const n of nodes) {
    const role = n.role?.value; if (!OPERABLE.has(role) || n.ignored) continue;
    const props = Object.fromEntries((n.properties || []).map((p) => [p.name, p.value?.value]));
    const states = ['disabled', 'pressed', 'checked', 'expanded', 'selected', 'haspopup', 'focusable', 'invalid', 'required', 'readonly'].filter((k) => props[k] !== undefined && props[k] !== false && props[k] !== 'false').map((k) => (props[k] === true ? k : `${k}=${props[k]}`));
    let tag = '', attrs = {};
    if (n.backendDOMNodeId) {
      try {
        const { node } = await cdp.send('DOM.describeNode', { backendNodeId: n.backendDOMNodeId });
        tag = node.localName; const at = node.attributes || [];
        for (let i = 0; i < at.length; i += 2) if (KEEP_ATTRS.includes(at[i])) attrs[at[i]] = at[i + 1];
      } catch { /* detached */ }
    }
    rows.push({ role, name: (n.name?.value || '').replace(/\s+/g, ' ').trim(), states, tag, attrs, at: order.get(n.backendDOMNodeId) ?? 1e9 });
  }
  await cdp.detach();
  rows.sort((x, y) => x.at - y.at);
  for (const r of rows) delete r.at;
  return rows;
}
async function main() {
  const ids = String(a.ids).split(',');
  const widths = (a.widths || '1440,390').split(',').map(Number);
  const st = await PP.makeSettlement(info.tree);
  const servers = { e2e: await serve(join(WORK, 'e2e')), configured: await serve(join(WORK, 'configured')) };
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const out = { head: info.head, taken: new Date().toISOString(), pages: {} };
  for (const id of ids) {
    const p = PAGES.find((x) => x.id === id); if (!p) { console.error('no page', id); continue; }
    for (const w of widths) {
      const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce', isMobile: w < 600, hasTouch: w < 600 });
      const page = await ctx.newPage();
      await PP.prepare(page, p, st, `${id}@${w}`);
      try {
        await page.goto(servers[p.server].url + p.path, { waitUntil: 'load', timeout: 45000 });
        await PP.settle(page);
        if (p.action) { await PP.ACTIONS[p.action](page); await PP.settle(page); }
        await PP.loadEverything(page); await PP.settle(page);
        out.pages[`${id}@${w}`] = { url: page.url().replace(/^http:\/\/127\.0\.0\.1:\d+/, ''), controls: await censusOf(page) };
      } catch (e) { out.pages[`${id}@${w}`] = { error: String(e).slice(0, 300) }; }
      await ctx.close();
      console.error(`${id}@${w} ${out.pages[`${id}@${w}`].error ? 'ERROR' : out.pages[`${id}@${w}`].controls.length + ' controls'}`);
    }
  }
  await browser.close(); for (const s of Object.values(servers)) await s.close();
  writeFileSync(a.out, JSON.stringify(out, null, 1));
}
if (import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main();
