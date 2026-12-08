#!/usr/bin/env node
/**
 * markContrast.mjs — THE MARK'S CONTRAST, MEASURED IN CHROMIUM (DOORS 16; the seventeenth
 * chair's start file, part 2). Rewritten from DOORS 12's method, whose scratch script was lost
 * at the pause.
 *
 * WHAT IT MEASURES. For every mark (`[data-under-development-mark]`,
 * src/components/UnderDevelopmentMark.jsx) on the pages that the doors' sites table names
 * (tests/helpers/doorSites/selling.js, rows cured 'marked'), at 1440 x 900 and 390 x 844:
 * the contrast (WCAG 2 relative luminance) between the mark's computed colour and EVERY pixel
 * behind it. The pixels behind are read from a screenshot of the mark's box taken with the
 * mark's text made transparent, so the ground is what the page actually paints there
 * (gradients, cards, images). Per mark it prints the median and the 5th percentile (p5, the
 * worst twentieth) of those ratios. The rule the chair holds it to: p5 at 4.5 to 1 or better.
 *
 * WHERE. The built tree on `vite preview` for the visitor's pages (/, /pricing, /create). The
 * dossier ladder (DossierLadderModal.jsx) cannot be opened by a visitor while purchases are
 * locked, so with --dev it is mounted on the vite DEV server by ladderHarness.jsx beside this
 * file and measured there (DOORS 12 measured it the same way). Device scale factor 1.
 *
 * RUN (from the repository root; one heavy run at a time):
 *   npm run build
 *   npx vite preview --port 4173 --strictPort &        # the built tree
 *   npx vite --port 5173 --strictPort &                # only for the ladder (--dev)
 *   node docs/chair/2026-12-05/sixteenth/doors/tools/markContrast.mjs \
 *     --preview http://localhost:4173 --dev http://localhost:5173 \
 *     --compare docs/chair/2026-12-05/sixteenth/doors/STATE-3.md --json /tmp/marks.json \
 *     --chromium /opt/pw-browsers/chromium     # where the pinned Playwright finds no browser
 *
 * --compare reads DOORS 12's per-site table in that STATE file (the rows `| 1440 | … |` and
 * `| 390 | … |` under "Part 1, the mark's colour") and names every figure that differs from
 * this run's by more than 0.1. Exit code: 0 when every mark reaches 4.5 at p5 and every page
 * the table names was measured; 1 when a mark is under 4.5 at p5; 2 on a coverage fault (a
 * 'marked' row whose file this tool does not map to a page, or a page with no mark at 1440).
 */
import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../../../../../..');
const HARNESS = '/' + join('docs/chair/2026-12-05/sixteenth/doors/tools', 'ladderHarness.jsx');
const WORDS = 'Under development';
const THRESHOLD = 4.5;

/** Which page shows each file the sites table names as 'marked'. */
const SITE_PAGES = Object.freeze({
  'src/components/pricing/PricingTierCards.jsx': '/pricing',
  'src/components/pricing/PricingBands.jsx': '/pricing',
  'src/components/PricingPage.jsx': '/pricing',
  'src/components/AnonTierTeaser.jsx': '/create',
  'src/components/home/LandingBelowFold.jsx': '/',
  'src/components/dossier/DossierLadderModal.jsx': 'ladder',
});
/**
 * The visitor's state a page needs before its marks are painted. The teaser
 * (AnonTierTeaser.jsx, inside HomeHero.jsx) shows only to a visitor who has spent the day's
 * generations (src/lib/anonGenCounter.js: key `sf.anon.gens`, one full and two re-rolls), a
 * state any visitor reaches by generating; it is seeded in localStorage before the page loads.
 */
const PAGE_STATE = Object.freeze({
  '/create': () => {
    const d = new Date();
    const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    window.localStorage.setItem('sf.anon.gens', JSON.stringify({ date, full: 1, reroll: 2 }));
  },
});
const VIEWPORTS = Object.freeze([
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]);

function args(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i += 1) {
    const k = argv[i];
    if (k.startsWith('--')) out[k.slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
  }
  return out;
}

/** WCAG 2 relative luminance of an sRGB triple (0..255). */
function luminance([r, g, b]) {
  const lin = (c) => { const s = c / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const quantile = (sorted, q) => sorted[Math.floor(q * (sorted.length - 1))];
const hex = ([r, g, b]) => '#' + [r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('').toUpperCase();

/** Scroll the whole page in steps so lazy sections mount, then back to the top. */
async function wakeLazy(page) {
  for (let i = 0; i < 40; i += 1) {
    const done = await page.evaluate(() => {
      const before = window.scrollY;
      window.scrollBy(0, Math.round(window.innerHeight * 0.8));
      return window.scrollY === before;
    });
    await page.waitForTimeout(250);
    if (done) break;
  }
  await page.waitForTimeout(600);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
}

/** Measure every mark under `scope` (a CSS selector) on the page as it stands. */
async function measureMarks(page, scope, pageName, width) {
  const count = await page.evaluate((s) => document.querySelectorAll(`${s} [data-under-development-mark]`).length, scope);
  const rows = [];
  for (let i = 0; i < count; i += 1) {
    const info = await page.evaluate(({ s, i: idx, words }) => {
      const el = document.querySelectorAll(`${s} [data-under-development-mark]`)[idx];
      el.scrollIntoView({ block: 'center', inline: 'nearest' });
      const parentText = (el.parentElement?.textContent || '').replace(words, '').replace(/\s+/g, ' ').trim();
      const rgb = getComputedStyle(el).color.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number);
      return { parentText, rgb, block: getComputedStyle(el).display === 'block' };
    }, { s: scope, i, words: WORDS });
    await page.waitForTimeout(150);
    const box = await page.evaluate(({ s, i: idx }) => {
      const el = document.querySelectorAll(`${s} [data-under-development-mark]`)[idx];
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2; const cy = r.top + r.height / 2;
      const hit = document.elementFromPoint(cx, cy);
      return { x: r.left, y: r.top, w: r.width, h: r.height, covered: !(hit && (hit === el || el.contains(hit))), vw: innerWidth, vh: innerHeight };
    }, { s: scope, i });
    // A mark with no words beside it is named by its form, as DOORS 12's table names the landing's
    // two: a block mark is the line under a heading; an inline one alone is a waypoint's.
    const label = info.parentText ? info.parentText.slice(0, 44) : (info.block ? '(under the heading)' : '(waypoint)');
    if (box.w < 1 || box.h < 1) { rows.push({ width, page: pageName, label, colour: hex(info.rgb), hidden: true }); continue; }
    const x = Math.max(0, Math.floor(box.x)); const y = Math.max(0, Math.floor(box.y));
    const clip = { x, y, width: Math.min(box.vw, Math.ceil(box.x + box.w)) - x, height: Math.min(box.vh, Math.ceil(box.y + box.h)) - y };
    // The ground: the mark's own text made transparent, its box photographed.
    await page.evaluate(({ s, i: idx }) => {
      const el = document.querySelectorAll(`${s} [data-under-development-mark]`)[idx];
      el.dataset.mcSaved = el.getAttribute('style') || '';
      el.style.setProperty('color', 'transparent', 'important');
      el.style.setProperty('text-shadow', 'none', 'important');
      el.style.setProperty('text-decoration-color', 'transparent', 'important');
    }, { s: scope, i });
    const png = await page.screenshot({ clip, animations: 'disabled' });
    await page.evaluate(({ s, i: idx }) => {
      const el = document.querySelectorAll(`${s} [data-under-development-mark]`)[idx];
      el.setAttribute('style', el.dataset.mcSaved); delete el.dataset.mcSaved;
    }, { s: scope, i });
    const pixels = await page.evaluate(async (b64) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0);
      return Array.from(ctx.getImageData(0, 0, img.width, img.height).data);
    }, png.toString('base64'));
    const markL = luminance(info.rgb);
    const ratios = [];
    for (let p = 0; p < pixels.length; p += 4) ratios.push(ratio(markL, luminance([pixels[p], pixels[p + 1], pixels[p + 2]])));
    ratios.sort((a, b) => a - b);
    rows.push({
      width, page: pageName, label, colour: hex(info.rgb), covered: box.covered, pixels: ratios.length,
      median: quantile(ratios, 0.5), p5: quantile(ratios, 0.05),
    });
  }
  return rows;
}

/** DOORS 12's per-site table from a STATE file: rows `| width | page | label | colour | median | p5 |`. */
function readPrior(path) {
  const text = readFileSync(path, 'utf8');
  const start = text.indexOf("#### Part 1, the mark's colour");
  const end = text.indexOf('#### Strings', start);
  const body = start >= 0 ? text.slice(start, end > start ? end : undefined) : '';
  return body.split('\n').map((l) => l.match(/^\| (1440|390) \| ([^|]+) \| ([^|]+) \| (#[0-9A-Fa-f]{6}) \| ([\d.]+) \| ([\d.]+) \|$/))
    .filter(Boolean)
    .map((m) => ({ width: Number(m[1]), page: m[2].trim(), label: m[3].trim(), colour: m[4].toUpperCase(), median: Number(m[5]), p5: Number(m[6]) }));
}

/** Pair this run's rows with the prior rows: by width, page and label, then by order among the rest. */
function compare(now, prior) {
  const out = [];
  const used = new Set();
  const key = (r) => `${r.width}|${r.page}`;
  const priorByKey = new Map();
  prior.forEach((r, idx) => { const k = key(r); if (!priorByKey.has(k)) priorByKey.set(k, []); priorByKey.get(k).push(idx); });
  const leftovers = [];
  for (const r of now) {
    if (r.hidden) continue;
    const cands = priorByKey.get(key(r)) || [];
    const hit = cands.find((idx) => !used.has(idx) && prior[idx].label === r.label);
    if (hit !== undefined) { used.add(hit); out.push({ now: r, prior: prior[hit] }); } else leftovers.push(r);
  }
  for (const r of leftovers) {
    const cands = priorByKey.get(key(r)) || [];
    const hit = cands.find((idx) => !used.has(idx));
    if (hit !== undefined) { used.add(hit); out.push({ now: r, prior: prior[hit], byOrder: true }); } else out.push({ now: r, prior: null });
  }
  const unmatched = prior.filter((_, idx) => !used.has(idx));
  return { pairs: out, unmatched };
}

const f2 = (n) => n.toFixed(2);

async function main() {
  const a = args(process.argv.slice(2));
  if (!a.preview) { console.error('usage: markContrast.mjs --preview <url> [--dev <url>] [--compare <STATE.md>] [--json <out>] [--chromium <path>]'); process.exit(2); }

  // Coverage: every 'marked' row of every sites table maps to a page here.
  const { DOOR_SITES } = await import(pathToFileURL(join(ROOT, 'tests/helpers/doorSites/selling.js')).href);
  const unmapped = DOOR_SITES.filter((r) => r.cure === 'marked' && !SITE_PAGES[r.file]).map((r) => r.file);
  if (unmapped.length) { console.error(`COVERAGE: no page mapped for ${unmapped.join(', ')}`); process.exit(2); }
  const pages = [...new Set(DOOR_SITES.filter((r) => r.cure === 'marked').map((r) => SITE_PAGES[r.file]))];
  if (pages.includes('ladder') && !a.dev) { console.error('COVERAGE: the ladder needs --dev <vite dev server url>'); process.exit(2); }

  // A project that pins its own Playwright may not find its own browser build: --chromium <path>
  // (in the program's cloud containers: /opt/pw-browsers/chromium) launches that binary instead.
  const browser = await chromium.launch(a.chromium ? { executablePath: a.chromium } : {});
  const rows = [];
  try {
    for (const vp of VIEWPORTS) {
      for (const p of pages) {
        const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, reducedMotion: 'reduce' });
        if (PAGE_STATE[p]) await ctx.addInitScript(PAGE_STATE[p]);
        const page = await ctx.newPage();
        if (p === 'ladder') {
          await page.goto(`${a.dev}/`, { waitUntil: 'networkidle' });
          await page.evaluate(async (h) => (await import(h)).mountLadder(), HARNESS);
          await page.waitForSelector('#mark-contrast-ladder [data-under-development-mark]', { timeout: 15000 });
          await page.evaluate(() => document.fonts.ready);
          await page.waitForTimeout(500);
          rows.push(...await measureMarks(page, '#mark-contrast-ladder', 'ladder', vp.width));
        } else {
          await page.goto(`${a.preview}${p}`, { waitUntil: 'networkidle' });
          await page.evaluate(() => document.fonts.ready);
          await wakeLazy(page);
          rows.push(...await measureMarks(page, 'body', p, vp.width));
        }
        await ctx.close();
      }
    }
  } finally {
    await browser.close();
  }

  console.log('| width | page | mark beside | colour | median | p5 |');
  console.log('|---|---|---|---|---|---|');
  for (const r of rows) {
    if (r.hidden) console.log(`| ${r.width} | ${r.page} | ${r.label} | ${r.colour} | not painted | — |`);
    else console.log(`| ${r.width} | ${r.page} | ${r.label} | ${r.colour} | ${f2(r.median)} | ${f2(r.p5)} |${r.covered ? ' (covered at its centre)' : ''}`);
  }

  let code = 0;
  const under = rows.filter((r) => !r.hidden && r.p5 < THRESHOLD);
  if (under.length) { code = 1; console.log(`\nUNDER ${THRESHOLD} at p5: ${under.length}`); for (const r of under) console.log(`  ${r.width} ${r.page} ${r.label}: ${f2(r.p5)}`); }
  for (const p of pages) {
    if (!rows.some((r) => r.width === 1440 && r.page === p && !r.hidden)) { code = 2; console.log(`\nCOVERAGE: no painted mark on ${p} at 1440`); }
  }
  for (const vp of VIEWPORTS) for (const p of pages) {
    const n = rows.filter((r) => r.width === vp.width && r.page === p && !r.hidden).length;
    console.log(`marks measured: ${vp.width} ${p}: ${n}`);
  }

  if (a.compare) {
    const prior = readPrior(join(process.cwd(), a.compare));
    const { pairs, unmatched } = compare(rows, prior);
    console.log(`\nAGAINST ${a.compare} (${prior.length} prior rows): a move over 0.1 is named`);
    for (const { now, prior: pr, byOrder } of pairs) {
      if (!pr) { console.log(`  NEW (no prior row): ${now.width} ${now.page} ${now.label} ${f2(now.median)}/${f2(now.p5)}`); continue; }
      const dm = now.median - pr.median; const dp = now.p5 - pr.p5;
      const moved = Math.abs(dm) > 0.1 || Math.abs(dp) > 0.1 || now.colour !== pr.colour;
      if (moved) console.log(`  MOVED: ${now.width} ${now.page} "${now.label}"${byOrder ? ` (paired by order with "${pr.label}")` : ''}: median ${f2(pr.median)} -> ${f2(now.median)} (${dm >= 0 ? '+' : ''}${f2(dm)}), p5 ${f2(pr.p5)} -> ${f2(now.p5)} (${dp >= 0 ? '+' : ''}${f2(dp)})${now.colour !== pr.colour ? `, colour ${pr.colour} -> ${now.colour}` : ''}`);
    }
    for (const pr of unmatched) console.log(`  GONE (prior row with no mark now): ${pr.width} ${pr.page} ${pr.label} ${f2(pr.median)}/${f2(pr.p5)}`);
    const within = pairs.filter(({ now, prior: pr }) => pr && Math.abs(now.median - pr.median) <= 0.1 && Math.abs(now.p5 - pr.p5) <= 0.1 && now.colour === pr.colour).length;
    console.log(`  within 0.1 of the prior figure: ${within} of ${pairs.filter((x) => x.prior).length} paired`);
  }
  if (a.json) writeFileSync(a.json, JSON.stringify(rows, null, 2));
  process.exit(code);
}

main().catch((e) => { console.error(e); process.exit(3); });
