#!/usr/bin/env node
/**
 * census.mjs: SITE-PAGE CREATE M1, table (ii). THE CENSUS OF CREATE'S CONTROLS as the product
 * renders them, on a production build made by the proof tool (rebuild-guard/tools/proofPages.mjs
 * build), with the e2e build's own mock-auth seam and the proof tool's still page (pageProof.js).
 *
 * For each state: every control inside main#main-content in document order: its kind, its label
 * (the field's visible label where it has one, else its accessible name), its choices in order
 * (text, disabled, selected), its starting value, pressed and disabled.
 *
 * RUN (from the repository root; the build from `proofPages.mjs build --work <dir>`):
 *   node docs/chair/2026-12-08/seventeenth/site-pages/create/tools/census.mjs \
 *     --work <dir> --out <file.json> [--chromium /opt/pw-browsers/chromium]
 * States: first screen (visitor, free, paid) and Basic (free, paid), each at 1440 and 390.
 * Doors: every door CLOSED (a production build carries no way to open one; e2e/support/openDoors.js).
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, all) => (v.startsWith('--') ? [...a, [v.slice(2), all[i + 1]]] : a), []));
const work = resolve(args.work);
const info = JSON.parse(readFileSync(join(work, 'build.json'), 'utf8'));
const require = createRequire(join(info.tree, 'package.json'));
const { chromium } = require('playwright');
const proof = await import(pathToFileURL(join(info.tree, 'e2e/support/pageProof.js')).href);
const dist = join(work, 'e2e');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.avif': 'image/avif' };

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

/** In the page: every control in main, in document order. */
function readControls() {
  const main = document.querySelector('main#main-content') || document.body;
  const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const fieldLabel = (el) => {
    if (el.id) { const l = main.querySelector(`label[for="${CSS.escape(el.id)}"]`); if (l) return l.innerText.trim(); }
    const wrap = el.closest('label'); if (wrap) return wrap.innerText.trim();
    // the form's own idiom: <div><Lbl>…</Lbl><select/></div>: the wrapper's first element's text
    const div = el.parentElement;
    if (div && div.firstElementChild && div.firstElementChild !== el) {
      const t = div.firstElementChild.innerText.replace(/\?\s*$/, '').trim();
      if (t) return t;
    }
    return null;
  };
  const out = [];
  for (const el of main.querySelectorAll('button, select, input, textarea, a[href], [role="button"], [role="radio"], [role="tab"], [role="slider"], [role="switch"], [role="checkbox"]')) {
    if (!vis(el)) continue;
    if (el.closest('[aria-hidden="true"]')) continue;
    const tag = el.tagName.toLowerCase();
    const kind = tag === 'input' ? `input:${el.type}` : (el.getAttribute('role') && tag !== 'select' ? `${tag}[role=${el.getAttribute('role')}]` : tag);
    const row = {
      kind,
      label: tag === 'select' || tag === 'input' || tag === 'textarea' ? fieldLabel(el) : null,
      name: el.getAttribute('aria-label') || (el.innerText || '').trim().replace(/\s+/g, ' ') || el.getAttribute('title') || null,
    };
    if (tag === 'select') {
      row.choices = [...el.options].map((o) => o.text + (o.disabled ? ' [disabled]' : ''));
      row.value = el.options[el.selectedIndex]?.text ?? null;
    } else if (tag === 'input') {
      row.value = el.type === 'checkbox' || el.type === 'radio' ? el.checked : el.value;
      if (el.placeholder) row.placeholder = el.placeholder;
      if (el.maxLength > 0) row.maxLength = el.maxLength;
    }
    if (el.hasAttribute('aria-pressed')) row.pressed = el.getAttribute('aria-pressed');
    if (el.hasAttribute('aria-checked')) row.checked = el.getAttribute('aria-checked');
    if (el.disabled || el.getAttribute('aria-disabled') === 'true') row.disabled = true;
    if (el.closest('fieldset[disabled]')) row.disabledByFieldset = true;
    out.push(row);
  }
  return out;
}

/** In the page: table (iii), the column: main's padding, the wrapper's box, and every boxed card in it. */
function readColumn() {
  const main = document.querySelector('main#main-content');
  const cs = getComputedStyle(main);
  const wrap = main.parentElement;
  const box = (el) => { const r = el.getBoundingClientRect(); return { x: Math.round(r.left), w: Math.round(r.width), y: Math.round(r.top + scrollY), h: Math.round(r.height) }; };
  const cards = [];
  for (const el of main.querySelectorAll('*')) {
    const s = getComputedStyle(el);
    const bordered = ['Top', 'Right', 'Bottom', 'Left'].filter((k) => parseFloat(s[`border${k}Width`]) > 0 && s[`border${k}Style`] !== 'none').length;
    const filled = s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.backgroundImage !== 'none';
    const r = el.getBoundingClientRect();
    if (r.width < 200 || r.height < 24) continue;
    if (!(bordered >= 3 && filled) && !(s.boxShadow !== 'none')) continue;
    if (['BUTTON', 'SELECT', 'INPUT', 'TEXTAREA'].includes(el.tagName)) continue;
    cards.push({ tag: el.tagName.toLowerCase(), testid: el.getAttribute('data-testid'), text: (el.innerText || '').trim().split('\n')[0].slice(0, 48), ...box(el), bg: s.backgroundImage !== 'none' ? s.backgroundImage.slice(0, 60) : s.backgroundColor, border: `${s.borderTopWidth} ${s.borderTopColor}`, shadow: s.boxShadow === 'none' ? null : s.boxShadow.slice(0, 40), pad: s.padding });
  }
  return {
    viewport: innerWidth,
    wrapperClass: wrap.className, wash: wrap.getAttribute('data-wash'), sheet: wrap.getAttribute('data-sheet'),
    main: { padding: cs.padding, ...box(main) },
    column: (() => { const c = main.querySelector('[data-testid="layered-configuration-panel"]')?.closest('div[style*="max-width"]'); return c ? { maxWidth: getComputedStyle(c).maxWidth, padding: getComputedStyle(c).padding, gap: getComputedStyle(c).gap, ...box(c) } : null; })(),
    pageHeight: document.documentElement.scrollHeight,
    cards,
  };
}

/** In the page: table (a), the page's measures inside main (headings, screens, type, lines, signs). */
function readMeasure() {
  const main = document.querySelector('main#main-content');
  const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && s.opacity !== '0'; };
  const headings = [...main.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(vis).map((h) => `${h.tagName.toLowerCase()} ${h.innerText.trim().replace(/\s+/g, ' ')}`);
  // type: characters by computed size, family and colour, over every visible text node
  const bySize = {}; const byColour = {}; const byFamily = {};
  const tw = document.createTreeWalker(main, NodeFilter.SHOW_TEXT); let n;
  while ((n = tw.nextNode())) {
    const t = n.nodeValue.replace(/\s+/g, ''); if (!t) continue;
    const el = n.parentElement; if (!el || !vis(el) || el.closest('select, option')) continue;
    const s = getComputedStyle(el);
    bySize[s.fontSize] = (bySize[s.fontSize] || 0) + t.length;
    byColour[s.color] = (byColour[s.color] || 0) + t.length;
    const fam = s.fontFamily.split(',')[0].replace(/["']/g, '');
    byFamily[fam] = (byFamily[fam] || 0) + t.length;
  }
  // lines: each block of running text (a p, or an element whose own text runs 3 lines or more)
  const lens = [];
  for (const el of main.querySelectorAll('p, li, div, span')) {
    if (!vis(el) || el.closest('button, select, label')) continue;
    const own = [...el.childNodes].filter((c) => c.nodeType === 3).map((c) => c.nodeValue).join('').replace(/\s+/g, ' ').trim();
    if (own.length < 60) continue;
    const s = getComputedStyle(el); const lh = parseFloat(s.lineHeight) || parseFloat(s.fontSize) * 1.2;
    const lines = Math.round(el.getBoundingClientRect().height / lh);
    if (lines >= 3) lens.push(Math.round(own.length / lines));
  }
  lens.sort((a, b) => a - b);
  // signs: left stripes, gradients, rounded corners, shadows, tinted (filled) boxes
  const signs = { leftStripes: 0, gradients: 0, rounded: 0, shadows: 0, filledBoxes: 0 };
  for (const el of main.querySelectorAll('*')) {
    if (!vis(el)) continue;
    const s = getComputedStyle(el); const r = el.getBoundingClientRect();
    const w = (k) => parseFloat(s[`border${k}Width`]) || 0;
    if (w('Left') >= 2 && w('Top') === 0 && w('Right') === 0) signs.leftStripes += 1;
    if (/gradient/.test(s.backgroundImage)) signs.gradients += 1;
    if (parseFloat(s.borderTopLeftRadius) > 0 && !['INPUT', 'SELECT'].includes(el.tagName)) signs.rounded += 1;
    if (s.boxShadow !== 'none') signs.shadows += 1;
    if (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && r.height >= 24 && r.width >= 120 && !['BUTTON', 'INPUT', 'SELECT', 'OPTION'].includes(el.tagName) && !el.closest('button')) signs.filledBoxes += 1;
  }
  const top = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]);
  return {
    headings,
    screens: +(document.documentElement.scrollHeight / innerHeight).toFixed(2),
    sizes: top(bySize), colours: top(byColour).length, families: top(byFamily),
    lineChars: { blocks: lens.length, median: lens.length ? lens[Math.floor(lens.length / 2)] : null, max: lens.length ? lens[lens.length - 1] : null },
    signs,
  };
}

const STATES = [
  { id: 'first-visitor', who: 'anon' },
  { id: 'first-free', who: 'free' },
  { id: 'first-paid', who: 'paid' },
  { id: 'basic-free', who: 'free', action: 'modeBasic' },
  { id: 'basic-paid', who: 'paid', action: 'modeBasic' },
  { id: 'basic-free-unfolded', who: 'free', action: 'modeBasic', open: true },
];
const browser = await chromium.launch(args.chromium ? { executablePath: args.chromium } : {});
const result = {};
for (const s of STATES) {
  for (const w of [1440, 390]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: w === 390 ? 844 : 900 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await proof.prepare(page, { who: s.who, server: 'e2e' }, null, `census-${s.id}`);
    await page.goto(`${base}/create`, { waitUntil: 'load' });
    await proof.settle(page);
    if (s.action) { await proof.ACTIONS[s.action](page); await proof.settle(page); }
    if (s.open) {
      // every select's choice that unfolds a further field: Size "Custom…", Age "Custom years",
      // Generated themes "Custom boundaries"
      for (const [opt, label] of [['custom', 'Custom…'], ['custom', 'Custom years'], ['custom', 'Custom boundaries']]) {
        const sel = page.locator('main select').filter({ has: page.locator('option', { hasText: label }) }).first();
        await sel.selectOption(opt);
      }
      await page.locator('main input[type="text"]').first().fill('Ashford');
      await proof.settle(page);
    }
    result[`${s.id}@${w}`] = await page.evaluate(readControls);
    result[`${s.id}@${w}:column`] = await page.evaluate(readColumn);
    result[`${s.id}@${w}:measure`] = await page.evaluate(readMeasure);
    await ctx.close();
  }
}
await browser.close();
server.close();
writeFileSync(resolve(args.out), `${JSON.stringify(result, null, 1)}\n`);
for (const [k, v] of Object.entries(result)) if (Array.isArray(v)) process.stdout.write(`${k}\t${v.length} controls\n`);
