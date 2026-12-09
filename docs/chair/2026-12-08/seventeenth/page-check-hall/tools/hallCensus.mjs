#!/usr/bin/env node
// hallCensus.mjs (PAGE CHECK HALL, the seventeenth chair): READING 1's census of the Hall's two pages, /founders and
// /first-hundred, on one tree's proof builds (rebuild-guard/tools/proofPages.mjs build), in every state the lane's
// STATE lists, at 1440 and 390. Each control by the browser's own accessibility tree (CDP, as controls.mjs beside this
// file): role, accessible name, state, where it sits, tag, href, target, a field's type, name and autocomplete. Also the
// printed text of main and of the body (reading 3), the roll's spoken names in page order, and for the drawer the
// element painted at its corners (the fixed layer the Hall mounts, over the header and the footer).
//
//   node hallCensus.mjs --tree <worktree> --work <proof build dir> --out <dir> [--chromium /opt/pw-browsers/chromium] [--only <state id,...>]
//
// States. /founders: anon-none (the e2e build: no server, so no answer), anon-empty and anon-held (the configured
// build, its one call list_founder_chairs_public answered [] or the lane's three-chair fixture: I Ada, IV Brannoc a
// Developer, IX unnamed), anon-held-drawer (the second row's control pressed), member-none (the e2e build, signed in by
// the proof tool's double `who: 'free'`, never a real account), member-letter (its "Request a chair" pressed).
// /first-hundred: anon, member. Nothing leaves the machine: every other host is refused.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const a = Object.fromEntries(process.argv.slice(2).reduce((m, v, i, arr) => (v.startsWith('--') ? [...m, [v.slice(2), arr[i + 1]]] : m), []));
const { prepare, MOCK_HOST } = await import(pathToFileURL(resolve(a.tree, 'e2e/support/pageProof.js')).href);
mkdirSync(a.out, { recursive: true });

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon', '.txt': 'text/plain', '.xml': 'application/xml', '.webmanifest': 'application/manifest+json' };
function serve(dir) {
  return new Promise((ok) => {
    const s = createServer((req, res) => {
      const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      let f = join(dir, path);
      if (!(existsSync(f) && statSync(f).isFile())) f = existsSync(join(dir, path, 'index.html')) ? join(dir, path, 'index.html') : join(dir, 'index.html');
      res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' });
      res.end(readFileSync(f));
    });
    s.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}`, close: () => s.close() }));
  });
}
const HELD = [
  { chair_number: 1, display_name: 'Ada', seated_at: '2026-03-01T00:00:00Z', bio: 'Mapped the first river delta.' },
  { chair_number: 4, display_name: 'Brannoc', role: 'developer', seated_at: '2026-04-01T00:00:00Z', bio: 'Keeps small towns and long winters.' },
  { chair_number: 9, seated_at: '2026-05-01T00:00:00Z' },
];
const STATES = [
  { id: 'founders.anon-none', route: '/founders', server: 'e2e', who: 'anon' },
  { id: 'founders.anon-empty', route: '/founders', server: 'configured', who: 'anon', answer: [] },
  { id: 'founders.anon-held', route: '/founders', server: 'configured', who: 'anon', answer: HELD },
  { id: 'founders.anon-held-drawer', route: '/founders', server: 'configured', who: 'anon', answer: HELD, click: 'main button[aria-label^="Seat IV"]' },
  { id: 'founders.member-none', route: '/founders', server: 'e2e', who: 'free' },
  { id: 'founders.member-letter', route: '/founders', server: 'e2e', who: 'free', clickRole: ['button', 'Request a chair'] },
  { id: 'first-hundred.anon', route: '/first-hundred', server: 'e2e', who: 'anon' },
  { id: 'first-hundred.member', route: '/first-hundred', server: 'e2e', who: 'free' },
];
const CONTROL = new Set(['link', 'button', 'checkbox', 'radio', 'textbox', 'searchbox', 'combobox', 'listbox', 'option', 'menuitem',
  'menuitemcheckbox', 'menuitemradio', 'tab', 'switch', 'slider', 'spinbutton', 'DisclosureTriangle', 'treeitem', 'menubutton']);

async function census(ctx, p) {
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('DOM.getDocument', { depth: -1 });
  const { nodes } = await cdp.send('Accessibility.getFullAXTree');
  const rows = [];
  for (const n of nodes) {
    if (n.ignored) continue;
    const role = n.role?.value; if (!CONTROL.has(role)) continue;
    const props = Object.fromEntries((n.properties || []).map((q) => [q.name, q.value?.value]));
    const state = ['expanded', 'pressed', 'checked', 'selected', 'disabled', 'invalid', 'required', 'modal'].filter((k) => k in props).map((k) => `${k}=${props[k]}`).join(' ');
    let info = {};
    if (n.backendDOMNodeId) {
      try {
        const { object } = await cdp.send('DOM.resolveNode', { backendNodeId: n.backendDOMNodeId });
        const r = await cdp.send('Runtime.callFunctionOn', { objectId: object.objectId, returnByValue: true, functionDeclaration: `function(){
          const e = this.nodeType === 1 ? this : this.parentElement;
          const at = (k) => e.getAttribute(k);
          const where = e.closest('[role="dialog"]') ? 'dialog' : e.closest('header') ? 'header' : e.closest('footer') ? 'footer' : e.closest('main') ? 'main' : 'other';
          return { tag: e.localName, where, href: at('href'), target: at('target'), type: at('type'), fieldName: at('name'), autocomplete: at('autocomplete') };
        }` });
        info = r.result.value || {};
      } catch { info = { tag: '?' }; }
    }
    rows.push({ role, name: (n.name?.value || '').replace(/\s+/g, ' ').trim(), state, ...info });
  }
  return rows;
}

const browser = await chromium.launch(a.chromium ? { executablePath: a.chromium } : {});
const servers = { e2e: await serve(join(a.work, 'e2e')), configured: await serve(join(a.work, 'configured')) };
for (const st of STATES.filter((x) => !a.only || a.only.split(',').includes(x.id))) {
  for (const w of [1440, 390]) {
    const phone = w < 600;
    const ctx = await browser.newContext({ viewport: { width: w, height: phone ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce', isMobile: phone, hasTouch: phone });
    const p = await ctx.newPage();
    const errors = []; p.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
    await prepare(p, { who: st.who, server: st.server === 'configured' ? 'none' : 'e2e' }, null, `hall-${st.id}`);
    // Registered after prepare, so it is asked first: the one call answered, everything else at the mock host refused.
    await p.route((u) => u.hostname === MOCK_HOST, (r) => (/\/rest\/v1\/rpc\/list_founder_chairs_public/.test(r.request().url()) && st.answer
      ? r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(st.answer) }) : r.abort()));
    await p.goto(servers[st.server].url + st.route, { waitUntil: 'load', timeout: 45000 });
    try { await p.waitForSelector('[data-sf-route-loading]', { state: 'detached', timeout: 15000 }); } catch { /* none shown */ }
    if (st.answer) await p.waitForFunction(() => [...document.querySelectorAll('[aria-live="polite"]')].some((e) => /chairs (held|stand ready)$/.test(e.textContent.trim())), null, { timeout: 15000 });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(1200);
    if (st.click) { await p.locator(st.click).first().click(); await p.waitForTimeout(600); }
    if (st.clickRole) { await p.getByRole(st.clickRole[0], { name: st.clickRole[1], exact: true }).first().click(); await p.waitForTimeout(600); }
    const rows = await census(ctx, p);
    const text = await p.evaluate(() => ({ main: document.querySelector('main')?.innerText ?? null, body: document.body.innerText }));
    const roll = await p.evaluate(() => [...document.querySelectorAll('main button[aria-label$="Open this founder\'s plate."]')].map((b) => b.getAttribute('aria-label')));
    let paint = null;
    if (st.click) {
      paint = await p.evaluate(() => {
        const d = document.querySelector('[role="dialog"]'); if (!d) return { dialog: false };
        const r = d.getBoundingClientRect();
        const at = (x, y) => { const e = document.elementFromPoint(x, y); return e ? (d.contains(e) ? 'dialog' : e.closest('header') ? 'header' : e.closest('footer') ? 'footer' : e.closest('main') ? 'main' : e.localName) : null; };
        const xs = [Math.min(r.right - 8, innerWidth - 8), Math.max(r.left + 8, 8)];
        return { dialog: true, box: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], topRight: at(xs[0], 8), topLeft: at(xs[1], 8), bottomRight: at(xs[0], innerHeight - 8), bottomLeft: at(xs[1], innerHeight - 8), focus: document.activeElement?.closest('[role="dialog"]') ? 'in dialog' : document.activeElement?.localName };
      });
    }
    const scroll = await p.evaluate(() => ({ y: Math.round(scrollY), height: document.documentElement.scrollHeight, view: innerHeight }));
    const out = { id: st.id, width: w, url: p.url(), title: await p.title(), errors, rows, roll, paint, scroll, text };
    writeFileSync(join(a.out, `${st.id}@${w}.json`), JSON.stringify(out, null, 1));
    console.log(`${st.id}@${w}: ${rows.length} controls (${rows.filter((r) => r.where === 'main').length} main, ${rows.filter((r) => r.where === 'dialog').length} dialog); roll ${roll.length}; errors ${errors.length}; scroll ${JSON.stringify(scroll)}${paint ? '; paint ' + JSON.stringify(paint) : ''}`);
    await ctx.close();
  }
}
await browser.close(); servers.e2e.close(); servers.configured.close();
