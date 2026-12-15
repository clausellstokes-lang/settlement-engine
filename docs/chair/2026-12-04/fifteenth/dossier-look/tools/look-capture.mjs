// look-capture.mjs: the LOOK SAMPLES capture harness (scratch tool, not on the lane).
//
// Puts a pipeline-born fixture town on the live dev page and shoots its tabs, and shoots the look samples
// (docs/samples/organic-craft/look-*.html) from the same origin so their /fonts resolve, at 1440 and at 390.
//
//   node look-capture.mjs live  <city|thorp> <width> <outDir> [tab ...]   (tabs: overview institutions economics history npcs dm_notes ai_notes chronicle)
//   node look-capture.mjs sample <sampleId> <width> <outDir>
//   node look-capture.mjs measure <sampleId> <width>                       (prints the sizes of writing and the counts)
//   node look-capture.mjs words <sampleId> <city|thorp> <tab> <state>       (the main page's words against the fixture's runs;
//        tab: overview|institutions|people|economics|history|notes.dm|notes.ai|notes.chronicle; state: ownerTree|owner|players)
//
// Needs the dev server: npm run dev -- --mode e2e --port 5173 --strictPort   (from the repository root)
// REPO defaults to the current directory. CHROMIUM=/opt/pw-browsers/chromium when the project's Playwright finds no browser of its own. Screens are deviceScaleFactor 1 unless DSF=2 is set.
import { chromium } from 'playwright';
import { readFileSync, mkdirSync } from 'node:fs';
import { resolve, join } from 'node:path';

const REPO = process.env.REPO || process.cwd();
const ORIGIN = process.env.ORIGIN || 'http://localhost:5173';
const DSF = Number(process.env.DSF || 1);
const TOWNS = { city: { settType: 'city', seed: 'look-city' }, thorp: { settType: 'thorp', seed: 'look-thorp' } };
const GROUP_OF = { overview: 'summary', institutions: 'systems', economics: 'systems', history: 'world', npcs: 'world',
  dm_notes: 'notes', ai_notes: 'notes', chronicle: 'notes' };
const [mode, a1, a2, a3, ...rest] = process.argv.slice(2);
const width = Number(a2) || 1440;
const height = width <= 500 ? 844 : 900;

async function page0(browser) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: DSF, isMobile: width <= 500, hasTouch: width <= 500 });
  await ctx.addInitScript(() => {
    localStorage.setItem('settlement_mock_auth', JSON.stringify({
      user: { id: 'look-user', email: 'look@example.invalid', user_metadata: {} },
      session: { access_token: 'look' }, tier: 'premium', role: 'user',
    }));
  });
  // The samples are served from the dev server's origin, so their /fonts/*.woff2 resolve.
  await ctx.route(`${ORIGIN}/__look/**`, (route) => {
    const name = route.request().url().split('/__look/')[1].split('?')[0];
    route.fulfill({ status: 200, contentType: 'text/html', body: readFileSync(resolve(REPO, 'docs/samples/organic-craft', name)) });
  });
  return ctx.newPage();
}

async function live(town, outDir, tabs) {
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const page = await page0(browser);
  await page.goto(`${ORIGIN}/create`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.__store, null, { timeout: 60000 });
  const t = TOWNS[town];
  const born = await page.evaluate(async ({ settType, seed }) => {
    const st = window.__store;
    // The fixture tool births with DEFAULT_CONFIG and fixed priorities; the store rolls them per birth unless told not to.
    st.setState({ randomSliderMode: false });
    st.getState().updateConfig({ settType, magicExists: true });
    const s = await st.getState().generateSettlement(seed);
    return s ? { name: s.name, population: s.population, tier: s.tier } : null;
  }, t);
  console.log('born', JSON.stringify(born));
  await page.keyboard.press('Escape');
  await page.waitForSelector('[role="tablist"][aria-label="Dossier sections"]', { timeout: 60000 });
  await page.addStyleTag({ content: 'footer{position:static!important}' });
  mkdirSync(outDir, { recursive: true });
  for (const tab of tabs) {
    await page.evaluate((g) => document.querySelector(`#sf-group-${g}`)?.click(), GROUP_OF[tab]);
    await page.waitForSelector(`#sf-tab-${tab}`, { timeout: 15000 }).catch(() => console.log('no sub-tab', tab));
    await page.evaluate((id) => document.querySelector(`#sf-tab-${id}`)?.click(), tab);
    await page.waitForTimeout(2500);
    await page.evaluate(() => {
      window.scrollTo(0, 0);
      // A full-page shot paints fixed bars (the phone's bottom nav, the pinned footer, floating doors) mid-page: hide them.
      for (const el of document.querySelectorAll('body *')) {
        const p = getComputedStyle(el).position;
        if (p === 'fixed') el.style.setProperty('visibility', 'hidden', 'important');
      }
    });
    await page.screenshot({ path: join(outDir, `live-${town}-${tab}-${width}.png`), fullPage: true });
    console.log('shot', tab);
  }
  await browser.close();
}

async function sample(id, outDir) {
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const page = await page0(browser);
  await page.goto(`${ORIGIN}/__look/${id}.html`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  mkdirSync(outDir, { recursive: true });
  await page.screenshot({ path: join(outDir, `${id}-${width}.png`), fullPage: true });
  console.log('shot', id, await page.evaluate(() => document.documentElement.scrollHeight));
  await browser.close();
}

// The counter: inside the dossier page (outside the sample notes), the distinct computed sizes of writing, the boxes, the
// left stripes, the pills and the bars, by the scorers' definitions (a box: framed on three or more sides or filled, over
// 30 px tall; a stripe: a left border of 2 px or more; a pill: a framed or filled label 8 to 30 px tall; a bar: a fill
// inside a track), and the longest prose line in characters.
async function measure(id) {
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const page = await page0(browser);
  await page.goto(`${ORIGIN}/__look/${id}.html`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const m = await page.evaluate(() => {
    const roots = [...document.querySelectorAll('[data-look-page]')];
    const sizes = new Map(); let boxes = 0, stripes = 0, pills = 0, bars = 0, maxLine = 0, under = [];
    const faces = new Map();
    for (const root of roots) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (!n.nodeValue.trim()) continue;
        const el = n.parentElement; if (el.closest('[data-look-note]')) continue;
        const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        if (el.closest('[aria-hidden="true"]')) continue;
        const fs = parseFloat(cs.fontSize); sizes.set(fs, (sizes.get(fs) || 0) + 1);
        const fam = cs.fontFamily.split(',')[0].replace(/['"]/g, ''); faces.set(fam, (faces.get(fam) || 0) + 1);
        if (fs < 12) under.push(`${fs}px "${n.nodeValue.trim().slice(0, 30)}"`);
      }
      for (const el of root.querySelectorAll('*')) {
        if (el.closest('[data-look-note]')) continue;
        const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        const bw = ['Top', 'Right', 'Bottom', 'Left'].filter((s) => parseFloat(cs[`border${s}Width`]) > 0 && cs[`border${s}Style`] !== 'none').length;
        const filled = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent' && el !== root && !el.matches('.oc-surface');
        if ((bw >= 3 || filled) && r.height > 30) boxes++;
        if ((bw >= 3 || filled) && r.height >= 8 && r.height <= 30 && el.textContent.trim().length && r.width < 220) pills++;
        if (parseFloat(cs.borderLeftWidth) >= 2 && cs.borderLeftStyle !== 'none') stripes++;
        if (el.dataset.lookBar != null) bars++;
      }
      for (const p of root.querySelectorAll('p, .look-prose')) {
        if (p.closest('[data-look-note]')) continue;
        const lh = parseFloat(getComputedStyle(p).lineHeight) || 20; const lines = Math.max(1, Math.round(p.getBoundingClientRect().height / lh));
        if (lines >= 3) maxLine = Math.max(maxLine, Math.round(p.textContent.length / lines));
      }
    }
    return { pages: roots.length, sizes: [...sizes.entries()].sort((a, b) => a[0] - b[0]), faces: [...faces.entries()], boxes, stripes, pills, bars, avgCharsPerLineOfLongestProse: maxLine, underFloor: under.slice(0, 8) };
  });
  console.log(JSON.stringify({ id, width, ...m }));
  await browser.close();
}

async function words(id, town, tab, state) {
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const page = await page0(browser);
  await page.goto(`${ORIGIN}/__look/${id}.html`, { waitUntil: 'load' });
  const text = await page.evaluate(() => {
    const out = [];
    for (const root of document.querySelectorAll('[data-look-page="main"]')) {
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) if (!n.parentElement.closest('[data-look-note]')) out.push(n.nodeValue);
      for (const el of root.querySelectorAll('[placeholder]')) out.push(el.getAttribute('placeholder'));
    }
    return out.join(' ');
  });
  await browser.close();
  const fx = JSON.parse(readFileSync(resolve(REPO, `src/components/organic/samples/towns/${town}.town.json`), 'utf8'));
  let node = fx.printed; for (const k of tab.split('.')) node = node[k];
  if (state !== '-') node = node[state];
  const flat = []; const visit = (l) => { for (const x of l) { if (Array.isArray(x)) flat.push(x[0]); else visit(x.c); } }; visit(node);
  const bag = (s) => { const m = new Map(); for (const w of s.split(/\s+/).filter(Boolean)) m.set(w, (m.get(w) || 0) + 1); return m; };
  // Words are compared after the punctuation a run's neighbours glue on; the fold and pill glyphs are listed apart.
  const norm = (s) => s.replace(/[“”"]/g, '"');
  const A = bag(norm(flat.join(' '))), B = bag(norm(text));
  const missing = [], extra = [];
  for (const [w, n] of A) { const d = n - (B.get(w) || 0); if (d > 0) missing.push(d > 1 ? `${w}×${d}` : w); }
  for (const [w, n] of B) { const d = n - (A.get(w) || 0); if (d > 0) extra.push(d > 1 ? `${w}×${d}` : w); }
  console.log(JSON.stringify({ id, fixtureWords: [...A.values()].reduce((a, b) => a + b, 0), pageWords: [...B.values()].reduce((a, b) => a + b, 0), missing, extra }));
}

if (mode === 'words') await words(a1, a2, a3, rest[0] || 'ownerTree');
else if (mode === 'live') await live(a1, a3, rest.length ? rest : ['overview']);
else if (mode === 'sample') await sample(a1, a3);
else if (mode === 'measure') await measure(a1);
else { console.error('usage: see the header'); process.exit(2); }
