#!/usr/bin/env node
// controls.mjs (PAGE CHECK READING, the seventeenth chair): THE CONTROLS' CENSUS of one page, by the browser's own
// accessibility tree (CDP Accessibility.getFullAXTree), at one width. Every node whose role is a control: its role,
// accessible name, state (expanded, pressed, checked, selected, disabled), where it sits (header, main, footer, other),
// and from its element: tag, href, target, onclick-less type, a field's type, name and autocomplete. Also the page's
// printed text (innerText of main, then of the whole body) for the words' reading. One JSON file out.
//
//   node controls.mjs --base http://localhost:4281 --route /about/guide --width 1440 --out <file.json>
//        [--chromium /opt/pw-browsers/chromium] [--click "<css>"]   (--click: open a state first, each match clicked)
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
const a = Object.fromEntries(process.argv.slice(2).reduce((m, v, i, arr) => (v.startsWith('--') ? [...m, [v.slice(2), arr[i + 1]]] : m), []));
const W = +a.width; const H = W >= 1000 ? 900 : 844;
const b = await chromium.launch(a.chromium ? { executablePath: a.chromium } : {});
const ctx = await b.newContext({ viewport: { width: W, height: H }, reducedMotion: 'reduce' });
const p = await ctx.newPage();
await p.goto(a.base + a.route, { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(800);
if (a.click) { for (const el of await p.locator(a.click).all()) { await el.click(); await p.waitForTimeout(100); } }
const cdp = await ctx.newCDPSession(p);
await cdp.send('DOM.getDocument', { depth: -1 });
const { nodes } = await cdp.send('Accessibility.getFullAXTree');
const CONTROL = new Set(['link', 'button', 'checkbox', 'radio', 'textbox', 'searchbox', 'combobox', 'listbox', 'option', 'menuitem',
  'menuitemcheckbox', 'menuitemradio', 'tab', 'switch', 'slider', 'spinbutton', 'DisclosureTriangle', 'treeitem', 'menubutton']);
const rows = [];
for (const n of nodes) {
  if (n.ignored) continue;
  const role = n.role?.value; if (!CONTROL.has(role)) continue;
  const props = Object.fromEntries((n.properties || []).map((q) => [q.name, q.value?.value]));
  const state = ['expanded', 'pressed', 'checked', 'selected', 'disabled', 'invalid', 'required'].filter((k) => k in props).map((k) => `${k}=${props[k]}`).join(' ');
  let info = {};
  if (n.backendDOMNodeId) {
    try {
      const { object } = await cdp.send('DOM.resolveNode', { backendNodeId: n.backendDOMNodeId });
      const r = await cdp.send('Runtime.callFunctionOn', { objectId: object.objectId, returnByValue: true, functionDeclaration: `function(){
        const e = this.nodeType === 1 ? this : this.parentElement;
        const at = (k) => e.getAttribute(k);
        const where = e.closest('header') ? 'header' : e.closest('footer') ? 'footer' : e.closest('main') ? 'main' : 'other';
        return { tag: e.localName, where, href: at('href'), target: at('target'), type: at('type'), fieldName: at('name'), autocomplete: at('autocomplete'),
          controls: at('aria-controls'), id: e.id || null, visible: !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length) };
      }` });
      info = r.result.value || {};
    } catch { info = { tag: '?' }; }
  }
  rows.push({ role, name: (n.name?.value || '').replace(/\s+/g, ' ').trim(), state, ...info });
}
const text = await p.evaluate(() => ({ main: document.querySelector('main')?.innerText ?? null, body: document.body.innerText }));
writeFileSync(a.out, JSON.stringify({ route: a.route, width: W, url: p.url(), title: await p.title(), rows, text }, null, 1));
console.log(`${a.route} @${W}: ${rows.length} controls (${rows.filter((r) => r.where === 'main').length} in main) -> ${a.out}`);
await b.close();
