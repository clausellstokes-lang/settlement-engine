#!/usr/bin/env node
/**
 * green-walk.mjs: THE WALK FOR GREEN WORDS (INK 1). It opens every page of the built site that the look census knows
 * (../look/census/pages.mjs and its walks: signed out, signed in, a saved settlement's every tab in Read and in Edit, a
 * reader's copy) at 390 and at 1280, and lists each visible text, and each small icon, whose computed colour is green:
 * hue from HUE_MIN to 170, chroma (greatest less least channel, of 255) of CHROMA or more. A pale green ground or a
 * green frame around a text is listed beside them. A measure: it changes nothing.
 *
 *   node green-walk.mjs --work <dir with the builds e2e/ and configured/> --out <file.json> [--only id,id] [--jobs 5]
 *
 * The two builds: vite build --mode e2e --outDir <work>/e2e, and the same with CONFIGURED_ENV of census.mjs.
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { collectElements } from '../look/census/collect.js';
import { PAGES } from '../look/census/pages.mjs';
import { ACTIONS, WALKS } from '../look/census/census.mjs';

const args = Object.fromEntries(process.argv.slice(2).reduce((a, x, i, all) => (x.startsWith('--') ? [...a, [x.slice(2), all[i + 1]]] : a), []));
const WIDTHS = [390, 1280];
/** The look census calls the second row "Dossier tabs"; this copy calls it "Dossier pages": the walk is written again. */
async function townPages(page, p) {
  await page.locator('[role="tabpanel"]').first().waitFor({ timeout: 30000 });
  if (p.action === 'forgeTown') await page.waitForTimeout(400);
  const out = [];
  const row = (label) => page.locator(`#main-content [role="tablist"][aria-label="${label}"]`).first().locator('[role="tab"]');
  const groups = await row('Dossier sections').count();
  for (let g = 0; g < groups; g += 1) {
    await row('Dossier sections').nth(g).click({ timeout: 5000 }); await page.waitForTimeout(150);
    const subs = await row('Dossier pages').count();
    for (let i = 0; i < Math.max(1, subs); i += 1) {
      if (subs) await row('Dossier pages').nth(i).click({ timeout: 5000 });
      await page.waitForTimeout(350);
      await page.evaluate(() => { for (const d of document.querySelectorAll('#main-content details:not([open])')) d.open = true; });
      const shut = page.locator('#main-content [role="tabpanel"] button[aria-expanded="false"]:visible');
      for (let k = 0, n = Math.min(await shut.count(), 12); k < n; k += 1) await shut.first().click({ timeout: 1500 }).catch(() => {});
      const name = [await row('Dossier sections').nth(g).textContent(), subs ? await row('Dossier pages').nth(i).textContent() : ''].join('/');
      out.push({ state: `${p.id}~${name}`, data: await page.evaluate(collectGreens) });
    }
  }
  return out;
}
/** Four towns more than the census's village, so that more of the bands are printed. */
const TOWNS = [['city', 'ink-1'], ['town', 'ink-2'], ['metropolis', 'ink-3'], ['hamlet', 'ink-4']];
const TREE = process.cwd();
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.wasm': 'application/wasm' };

function serve(dist) {
  const server = createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = [p, `${p}.html`, join(p, 'index.html')].map((t) => join(dist, t)).find((f) => f.startsWith(dist) && existsSync(f) && statSync(f).isFile());
    if (!file) { if (extname(p)) { res.writeHead(404); res.end(); return; } file = join(dist, 'index.html'); }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
    createReadStream(file).pipe(res);
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() })));
}

/** runs in the page */
export function collectGreens() {
  const HUE_MIN = 66; const HUE_MAX = 170; const CHROMA = 16; const PALE = 6;
  const rgba = (c) => { const m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) { const s = /color\(srgb ([^)]+)\)/.exec(c || ''); if (!s) return null; const q = s[1].split(/[ /]+/).map(Number); return [q[0] * 255, q[1] * 255, q[2] * 255, q[3] ?? 1]; } const v = m[1].split(/[ ,/]+/).map(Number); return [v[0], v[1], v[2], v[3] ?? 1]; };
  const green = (c, floor = CHROMA) => {
    const v = rgba(c); if (!v || v[3] < 0.03) return false;
    const [r, g, b] = v; const mx = Math.max(r, g, b); const d = mx - Math.min(r, g, b);
    if (d < floor || mx !== g) return false;
    const h = 60 * ((b - r) / d) + 120;
    return h >= HUE_MIN && h <= HUE_MAX;
  };
  const shown = (el) => { const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 && el.checkVisibility({ opacityProperty: true, visibilityProperty: true }); };
  const where = (el) => { const out = []; for (let e = el, i = 0; e && i < 5 && e.id !== 'main-content'; e = e.parentElement, i += 1) { const t = e.getAttribute('data-testid') || (typeof e.className === 'string' && e.className.split(' ')[0]) || ''; out.push(e.tagName.toLowerCase() + (t ? `.${t}` : '')); } return out.join(' < '); };
  const rows = []; const seen = new Set();
  const add = (what, text, colour, el) => { const k = `${what}|${text}|${colour}`; if (seen.has(k)) return; seen.add(k); rows.push({ what, text: text.replace(/\s+/g, ' ').trim().slice(0, 60), colour, at: where(el) }); };
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('script,style,noscript')) continue;
    const svg = el.closest('svg');
    const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join(' ').trim();
    const cs = getComputedStyle(el);
    if (svg) {
      if (own && shown(el) && green(cs.fill)) add('word', own, cs.fill, el);
      if (el === svg) continue;
      const r = svg.getBoundingClientRect();
      if (r.width <= 40 && shown(svg)) for (const c of [cs.stroke, cs.fill]) if (green(c)) add('icon', `(icon ${svg.getAttribute('class') || ''})`, c, svg);
      continue;
    }
    for (const ps of ['::before', '::after']) { const q = getComputedStyle(el, ps); const t = q.content; if (t && !/^(none|normal|""|url)/.test(t) && /[^"\s]/.test(t) && green(q.color) && shown(el)) add('word', `${ps} ${t}`, q.color, el); }
    const field = /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) ? (el.value || el.placeholder || '') : '';
    if (!(own || field) || !shown(el)) continue;
    if (green(cs.color)) add('word', own || field, cs.color, el);
    for (let e = el, i = 0; e && i < 4; e = e.parentElement, i += 1) {
      const c = i ? getComputedStyle(e) : cs;
      if (green(c.backgroundColor, PALE)) { add(rgba(c.backgroundColor)[1] < 150 && rgba(c.backgroundColor)[3] > 0.5 ? 'blot' : 'ground', own || field, c.backgroundColor, el); break; }
      if (rgba(c.backgroundColor)?.[3] > 0.9) break;
    }
    for (let e = el, i = 0; e && i < 4; e = e.parentElement, i += 1) {
      const c = i ? getComputedStyle(e) : cs;
      const side = ['Top', 'Right', 'Bottom', 'Left'].find((s) => parseFloat(c[`border${s}Width`]) > 0 && c[`border${s}Style`] !== 'none' && green(c[`border${s}Color`], 10));
      if (side) { add('frame', own || field, c[`border${side}Color`], el); break; }
    }
  }
  return { rows };
}

async function main() {
  const work = resolve(args.work); const t0 = Date.now();
  const proof = await import(pathToFileURL(join(TREE, 'e2e/support/pageProof.js')).href);
  const { chromium } = await import('playwright');
  const st = await proof.makeSettlement(TREE);
  const servers = { e2e: await serve(join(work, 'e2e')), configured: await serve(join(work, 'configured')) };
  const only = args.only && new Set(args.only.split(','));
  const birth = await import(pathToFileURL(join(TREE, 'scripts/generate-landing-fixture.mjs')).href);
  const extra = TOWNS.map(([tier, seed]) => ({ id: `saved-${tier}`, name: `A saved ${tier}`, path: '/settlements/proof-save-1', who: 'paid', seed: ['save'], server: 'e2e', walk: 'dossierTabs', st: JSON.parse(JSON.stringify(birth.birthOnTheButtonsRoad(birth.forgeConfigFor(tier), seed))) }));
  const jobs = [...PAGES, ...extra].filter((p) => !only || only.has(p.id)).flatMap((p) => (p.widths || WIDTHS).map((w) => ({ p, w })));
  const heavy = (j) => (/^(edit|edit-town|sharing|saved|draft|reader-p)/.test(j.p.id) ? 0 : 1);
  jobs.sort((a, b) => heavy(a) - heavy(b));
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const found = []; const states = []; const failed = [];
  const one = async ({ p, w }) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, locale: 'en-US', timezoneId: 'UTC', reducedMotion: 'reduce', isMobile: w < 600, hasTouch: w < 600 });
    const page = await ctx.newPage();
    const real = page.evaluate.bind(page);
    page.evaluate = (fn, a) => real(fn === collectElements ? collectGreens : fn, a);
    try {
      await proof.prepare(page, p, p.st || st, p.id);
      await page.goto(servers[p.server].url + p.path, { waitUntil: 'load', timeout: 45000 });
      await proof.settle(page);
      for (const s of await (p.walk === 'dossierTabs' ? (p.action ? ACTIONS[p.action](page) : Promise.resolve()).then(() => townPages(page, p)) : WALKS[p.walk || 'single'](page, p, { proof, servers, st }))) {
        states.push(`${s.state}@${w}`);
        for (const r of s.data.rows) if (r.what) found.push({ state: s.state, w, ...r });
        for (const u of s.unreached || []) failed.push(`${w}: ${u.name}: ${u.reason}`);
      }
    } catch (e) { failed.push(`${p.id}@${w}: ${String(e.message).split('\n')[0]}`); }
    await ctx.close();
  };
  const queue = [...jobs];
  await Promise.all(Array.from({ length: Number(args.jobs || 6) }, async () => { while (queue.length) await one(queue.shift()); }));
  await browser.close(); servers.e2e.close(); servers.configured.close();
  const count = {}; for (const r of found) count[r.what] = (count[r.what] || 0) + 1;
  writeFileSync(args.out, JSON.stringify({ states: states.length, count, failed, found }, null, 1));
  console.log(`${Math.round((Date.now() - t0) / 1000)} s, ${states.length} states, ${failed.length} not reached`, count);
}
main().catch((e) => { console.error(e); process.exit(2); });
