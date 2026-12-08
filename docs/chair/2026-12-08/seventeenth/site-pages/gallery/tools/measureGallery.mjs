#!/usr/bin/env node
/**
 * measureGallery.mjs: THE GALLERY'S LIST MEASURED AS IT IS (SITE-PAGE GALLERY, part 0), before a layout change.
 *
 *   node docs/chair/2026-12-08/seventeenth/site-pages/gallery/tools/measureGallery.mjs \
 *     --listed http://localhost:4183 --empty http://localhost:4181 \
 *     --out docs/chair/2026-12-08/seventeenth/site-pages/gallery/part0 --shots /home/user/gallery-shots
 *
 * States: L (LISTED: the configured build, its backend answered by lib/backend.mjs: the proof tool's six
 * listings), E (EMPTY: the plain local build, which lists nothing), F (FILTERED-NOTHING: L, then "zzzz" typed
 * in the search box and the list waited for). Widths 1440 x 900 and 390 x 844 (isMobile, hasTouch), dsf 1.
 * Each page is set up as the proof tool sets one up (e2e/support/pageProof.js: fixed clock, seeded random,
 * requests off the machine refused, settled, scrolled through, brought to rest).
 *
 * Writes <out>/measure.json (every figure), <out>/text-<state>-<width>.txt (main's printed text), and a
 * full-page JPEG (quality 70) per state and width into --shots. Exit 0 when all six were measured.
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { ROOT, answerGallery, makeSettlement } from './lib/backend.mjs';
import { bringToRest, countWords, loadEverything, prepare, readPrintedText, settle } from '../../../../../../../e2e/support/pageProof.js';

const a = { listed: 'http://localhost:4183', empty: 'http://localhost:4181', out: null, shots: '/home/user/gallery-shots' };
for (let i = 2; i < process.argv.length; i += 1) { const m = /^--(\w+)$/.exec(process.argv[i]); if (m) a[m[1]] = process.argv[++i]; }
if (!a.out) throw new Error('--out is required');
const out = resolve(a.out); mkdirSync(out, { recursive: true }); mkdirSync(a.shots, { recursive: true });
const { chromium } = createRequire(join(ROOT, 'package.json'))('playwright');

const STATES = [
  { id: 'L', name: 'LISTED', base: a.listed, server: 'configured' },
  { id: 'E', name: 'EMPTY', base: a.empty, server: 'e2e' },
  { id: 'F', name: 'FILTERED-NOTHING', base: a.listed, server: 'configured', search: 'zzzz' },
];
const WIDTHS = [1440, 390];

/** Runs in the page: every figure but the words, the text and the tab walk. */
function measureInPage() {
  const main = document.getElementById('main-content');
  const vis = (el) => { const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); return cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0 && r.width > 0 && r.height > 0; };
  const sel = (el) => {
    const parts = [];
    for (let e = el; e && e !== main && parts.length < 4; e = e.parentElement) {
      let s = e.tagName.toLowerCase();
      if (e.id) s += `#${e.id}`;
      const cls = (typeof e.className === 'string' ? e.className : '').trim().split(/\s+/).filter(Boolean).slice(0, 2);
      if (cls.length) s += `.${cls.join('.')}`;
      else if (!e.id && e.parentElement) { const sib = Array.from(e.parentElement.children).filter((x) => x.tagName === e.tagName); if (sib.length > 1) s += `:nth-of-type(${sib.indexOf(e) + 1})`; }
      parts.unshift(s);
    }
    return parts.join(' > ');
  };
  const ownText = (el) => Array.from(el.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').replace(/\s+/g, ' ').trim();
  const all = Array.from(main.querySelectorAll('*')).filter(vis);

  // 2. headings
  const headings = Array.from(main.querySelectorAll('h1,h2,h3,h4,h5,h6')).filter(vis).map((h) => ({ level: +h.tagName[1], text: h.innerText.replace(/\s+/g, ' ').trim() }));
  const headingsOutsideMain = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,h6')).filter((h) => !main.contains(h) && vis(h)).map((h) => ({ level: +h.tagName[1], text: h.innerText.replace(/\s+/g, ' ').trim() }));

  // 3. screens
  const screens = { scrollHeight: document.documentElement.scrollHeight, innerHeight, screens: Math.round((document.documentElement.scrollHeight / innerHeight) * 10) / 10 };

  // 4. text sizes: every element with its own visible text inside a named region, grouped by size
  const sizes = (root, label) => {
    if (!root) return [];
    const rows = new Map();
    for (const el of [root, ...root.querySelectorAll('*')]) {
      if (!vis(el)) continue;
      const box = el.matches('input[type="checkbox"], input[type="radio"]'); // a native box prints no text
      const t = box ? '' : ownText(el) || (['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName) ? (el.placeholder || el.value || el.tagName.toLowerCase()) : '');
      if (!t) continue;
      const cs = getComputedStyle(el);
      const k = `${cs.fontSize}|${cs.fontWeight}|${cs.fontFamily.split(',')[0]}`;
      if (!rows.has(k)) rows.set(k, { region: label, px: parseFloat(cs.fontSize), weight: cs.fontWeight, family: cs.fontFamily.split(',')[0].replace(/"/g, ''), n: 0, samples: [] });
      const r = rows.get(k); r.n += 1; if (r.samples.length < 4 && !r.samples.includes(t.slice(0, 32))) r.samples.push(t.slice(0, 32));
    }
    return [...rows.values()];
  };
  const card = main.querySelector('article.sf-gallery-card');
  // the empty state: GalleryList's panel, the div in its list column that holds the <p> and the one action
  const emptyPanel = Array.from(main.querySelectorAll('.gallery-main-layout > main > div')).find((d) => vis(d) && d.querySelector(':scope > p, :scope > button'));
  const sidebar = main.querySelector('aside.gallery-sidebar-panel');
  const filtersTrigger = sidebar ? null : Array.from(main.querySelectorAll('button')).find((b) => vis(b) && /^\s*Filters/.test(b.innerText));
  const search = main.querySelector('#gallery-search');
  const sortSel = main.querySelector('select[aria-label^="Sort"]');
  const count = main.querySelector('.gallery-topbar [role="status"]');
  const fs = (el) => (el && vis(el) ? parseFloat(getComputedStyle(el).fontSize) : null);
  const textSizes = {
    card: sizes(card, 'card'),
    empty: sizes(emptyPanel, 'empty'),
    filters: sidebar ? sizes(sidebar, 'filters') : (filtersTrigger ? sizes(filtersTrigger, 'filters (the sheet trigger)') : []),
    controls: { search: fs(search), sort: fs(sortSel), count: fs(count), countText: count ? count.innerText.trim() : null },
  };

  // 5. line length of paragraphs of 3 lines or more
  const paras = [];
  for (const el of all) {
    if (!ownText(el)) continue;
    const cs = getComputedStyle(el);
    if (cs.display.startsWith('inline') && el.parentElement && ownText(el.parentElement)) continue; // counted with its block
    if (Array.from(el.children).some((c) => !getComputedStyle(c).display.startsWith('inline'))) continue;
    const range = document.createRange(); range.selectNodeContents(el);
    const tops = new Set(Array.from(range.getClientRects()).filter((r) => r.width > 0 && r.height > 0).map((r) => Math.round(r.bottom)));
    const lines = tops.size;
    if (lines >= 3) { const chars = el.innerText.replace(/\s+/g, ' ').trim().length; paras.push({ sel: sel(el), lines, chars, perLine: Math.round(chars / lines) }); }
  }
  const per = paras.map((p) => p.perLine).sort((x, y) => x - y);
  const lineLength = { paragraphs: paras, median: per.length ? (per.length % 2 ? per[(per.length - 1) / 2] : (per[per.length / 2 - 1] + per[per.length / 2]) / 2) : null, largest: per.length ? per[per.length - 1] : null };

  // 6. signs inside main
  let paperEl = main; let paper = 'rgba(0, 0, 0, 0)';
  for (let e = main; e; e = e.parentElement) { const bg = getComputedStyle(e).backgroundColor; if (!/rgba\(\d+, \d+, \d+, 0\)|transparent/.test(bg)) { paper = bg; paperEl = e; break; } }
  const transparent = (c) => /rgba\(\d+, \d+, \d+, 0\)/.test(c) || c === 'transparent';
  const kinds = { stripe: 0, gradient: 0, radius: 0, shadow: 0, tint: 0 };
  const offenders = [];
  for (const el of all) {
    const cs = getComputedStyle(el); const k = [];
    const bl = parseFloat(cs.borderLeftWidth); const bt = parseFloat(cs.borderTopWidth); const br = parseFloat(cs.borderRightWidth); const bb = parseFloat(cs.borderBottomWidth);
    const lStyle = cs.borderLeftStyle !== 'none' && cs.borderLeftStyle !== 'hidden';
    if (lStyle && bl >= 2 && ((bt === 0 && br === 0 && bb === 0) || bt !== bl || br !== bl || bb !== bl || cs.borderTopColor !== cs.borderLeftColor)) k.push('stripe');
    if (/gradient/.test(cs.backgroundImage)) k.push('gradient');
    if (['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomLeftRadius', 'borderBottomRightRadius'].some((p) => parseFloat(cs[p]) > 0)) k.push('radius');
    if (cs.boxShadow !== 'none') k.push('shadow');
    if (!transparent(cs.backgroundColor) && cs.backgroundColor !== paper) k.push('tint');
    if (!k.length) continue;
    for (const x of k) kinds[x] += 1;
    const r = el.getBoundingClientRect();
    offenders.push({ sel: sel(el), kinds: k, area: Math.round(r.width * r.height), box: `${Math.round(r.width)}x${Math.round(r.height)}`, bg: k.includes('tint') ? cs.backgroundColor : undefined });
  }
  offenders.sort((x, y) => y.area - x.area);
  const signs = { paper, paperOn: sel(paperEl) || paperEl.tagName.toLowerCase(), elementsWithASign: offenders.length, kinds, biggest: offenders.slice(0, 5) };

  // 7. filter values shown at once, focusable controls
  const inFold = (el) => { const r = el.getBoundingClientRect(); return r.top + scrollY < innerHeight && r.bottom + scrollY > 0; };
  // a filter value: a pressable chip outside the view switch and outside a card (a card's vote button is aria-pressed too)
  const chips = all.filter((el) => el.matches('button[aria-pressed]') && !el.closest('[role="group"][aria-label="Gallery view"]') && !el.closest('article.sf-gallery-card'));
  const boxes = all.filter((el) => el.matches('input[type="checkbox"], input[type="radio"], [role="switch"], [role="checkbox"], [role="radio"]'));
  const viewTabs = all.filter((el) => el.closest('[role="group"][aria-label="Gallery view"]') && el.matches('button'));
  const focusable = all.filter((el) => el.matches('a[href], button, input, select, textarea, [tabindex]') && !el.disabled && el.getAttribute('tabindex') !== '-1');
  const filterValues = { chips: chips.length, checkboxes: boxes.length, total: chips.length + boxes.length, inFirstScreen: [...chips, ...boxes].filter(inFold).length, chipLabels: chips.map((c) => c.innerText.trim()), checkboxLabels: boxes.map((c) => c.getAttribute('aria-label') || ''), viewTabs: viewTabs.map((b) => b.innerText.trim()), sortOptions: sortSel ? sortSel.options.length : 0, filtersTrigger: filtersTrigger ? filtersTrigger.innerText.replace(/\s+/g, ' ').trim() : null, focusableInMain: focusable.length };

  // 8. ids and hrefs
  const ids = Array.from(main.querySelectorAll('[id]')).map((e) => e.id);
  const hrefs = Array.from(main.querySelectorAll('[href]')).map((e) => e.getAttribute('href'));
  return { headings, headingsOutsideMain, screens, textSizes, lineLength, signs, filterValues, ids, hrefs, cards: main.querySelectorAll('article.sf-gallery-card').length };
}

/** Tab from the top of main: stops until the first card (and until focus leaves main). */
async function tabWalk(page) {
  await page.evaluate(() => { const m = document.getElementById('main-content'); if (!m.hasAttribute('tabindex')) m.setAttribute('tabindex', '-1'); m.focus(); scrollTo(0, 0); });
  let toCard = null; let n = 0; const stops = [];
  for (; n < 300; n += 1) {
    await page.keyboard.press('Tab');
    const s = await page.evaluate(() => { const e = document.activeElement; const m = document.getElementById('main-content'); return { inMain: !!(e && m.contains(e) && e !== m), inCard: !!(e && e.closest('article.sf-gallery-card')), what: e ? `${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : ''} ${(e.getAttribute('aria-label') || e.innerText || e.placeholder || '').replace(/\s+/g, ' ').trim().slice(0, 40)}` : '' }; });
    if (!s.inMain) break;
    stops.push(s.what);
    if (s.inCard && toCard === null) toCard = n + 1;
  }
  return { toFirstCard: toCard, inMain: stops.length, stops: stops.slice(0, 40) };
}

const st = await makeSettlement(ROOT);
// The repository's pinned Playwright finds no browser of its own here: the installed Chromium by path, as the
// site-ground tools do (--chromium <path> overrides).
const exe = a.chromium || (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);
const browser = await chromium.launch(exe ? { executablePath: exe } : {});
const results = { tool: 'measureGallery.mjs', taken: new Date().toISOString(), rows: [] };
let failed = 0;
for (const s of STATES) {
  for (const w of WIDTHS) {
    const key = `${s.id}-${w}`;
    const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce', isMobile: w < 600, hasTouch: w < 600 });
    const page = await ctx.newPage();
    const errors = []; page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
    const refused = await prepare(page, { who: 'anon', server: 'e2e' }, st, `gallery-${key}`);
    if (s.server === 'configured') await answerGallery(page, st);
    try {
      await page.goto(`${s.base}/gallery`, { waitUntil: 'load', timeout: 45000 });
      await settle(page);
      await page.waitForFunction(() => { const c = document.querySelector('.gallery-topbar [role="status"]'); return c && /\d+ public/.test(c.textContent); }, null, { timeout: 20000 });
      if (s.search) {
        await page.locator('#gallery-search').fill(s.search);
        await page.waitForFunction(() => /^0 public/.test(document.querySelector('.gallery-topbar [role="status"]').textContent) && !document.querySelector('article.sf-gallery-card'), null, { timeout: 20000 });
      }
      await settle(page); await loadEverything(page); await settle(page); await bringToRest(page); await settle(page);
      await page.screenshot({ path: join(a.shots, `gallery-${key}.jpg`), type: 'jpeg', quality: 70, fullPage: true, animations: 'disabled', caret: 'hide' });
      const t = await page.evaluate(readPrintedText);
      writeFileSync(join(out, `text-${s.id}-${w}.txt`), t.page + '\n');
      const m = await page.evaluate(measureInPage);
      const tabs = await tabWalk(page);
      results.rows.push({ state: s.id, name: s.name, width: w, base: s.base, words: countWords(t.page), shellWords: countWords(t.shell), ...m, tabs, errors, refused: [...refused] });
      process.stderr.write(`${key}: ${countWords(t.page)} words, ${m.cards} cards, ${m.screens.screens} screens, signs ${m.signs.elementsWithASign}, filter values ${m.filterValues.total}, tabs to card ${tabs.toFirstCard}\n`);
    } catch (e) {
      failed += 1; results.rows.push({ state: s.id, width: w, error: String(e).slice(0, 400), errors });
      process.stderr.write(`${key} FAILED ${String(e).slice(0, 300)}\n`);
      await page.screenshot({ path: join(a.shots, `gallery-${key}.fail.jpg`), type: 'jpeg', quality: 70 }).catch(() => {});
    }
    await ctx.close();
  }
}
await browser.close();
writeFileSync(join(out, 'measure.json'), JSON.stringify(results, null, 2) + '\n');
process.exitCode = failed ? 1 : 0;
