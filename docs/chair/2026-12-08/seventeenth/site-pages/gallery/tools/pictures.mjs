#!/usr/bin/env node
/**
 * pictures.mjs: the Gallery list's pictures for the owner (SITE-PAGE GALLERY 2), base beside tip in ONE frame per
 * state and width (a viewport each, never a whole page; JPEG quality 70), plus the accepted fragment mounted on the
 * tip's build. Run from the repository's root with four previews up:
 *   base plain 4181, tip plain 4182, base configured 4183, tip configured 4184 (`vite preview --outDir <dist> --port N`)
 *   node docs/chair/2026-12-08/seventeenth/site-pages/gallery/tools/pictures.mjs --out <folder> --fragment <gallery-new.html>
 *
 * The listings: the proof tool's six (Dunham, Cnocby, Mossgate, Black Crag, Harrowmere, Ashford, on the village
 * `makeSettlement`), answered here with the vocabulary's terrains and one of each line a card prints only for some
 * listings (the curated mark and the living-world figure on Dunham, a description on Cnocby, reactions and a tag on
 * Mossgate), so that the owner sees them. A search naming none of the six is answered with no rows. Signed out.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { ROOT, NAMES, MOCK_HOST, makeSettlement } from './lib/backend.mjs';
import { prepare, settle } from '../../../../../../../e2e/support/pageProof.js';

const a = { out: null, fragment: null, base: 'http://localhost:4183', tip: 'http://localhost:4184', basePlain: 'http://localhost:4181', tipPlain: 'http://localhost:4182' };
for (let i = 2; i < process.argv.length; i += 1) { const m = /^--(\w+)$/.exec(process.argv[i]); if (m) a[m[1]] = process.argv[++i]; }
const out = resolve(a.out); mkdirSync(out, { recursive: true });
const { chromium } = createRequire(join(ROOT, 'package.json'))('playwright');
const st = await makeSettlement(ROOT);

const TIERS = ['town', 'village', 'town', 'city', 'hamlet', 'village'];
const TERRAINS = ['riverside', 'mountain', 'coastal', 'mountain', 'forest', 'plains'];
function tile(i) {
  const t = {
    id: `srv-${i}`, public_slug: NAMES[i].toLowerCase().replace(/ /g, '-'), name: NAMES[i], tier: TIERS[i], terrain: TERRAINS[i],
    published_at: `2026-11-0${i + 1}T10:00:00Z`, view_count: 12 * (i + 1), comment_count: i === 2 ? 2 : 0, is_curated: i === 0,
    gallery_description: i === 1 ? '<p>A mountain village on a through road, where the good timber has been cut faster than it can grow back.</p>' : '',
    gallery_image_url: '', gallery_tags: i === 2 ? ['harbour'] : [], population: (st.population || 900) * (i + 1),
    data: { ...st, name: NAMES[i] }, author_name: 'A game master', net_votes: i, total_count: 6,
  };
  if (i === 0) Object.assign(t, { aliveness: 72, government_type: 'Merchant council', magic_level: 'low', primary_resource: 'River fish' });
  if (i === 2) t.reactions = { worth_walking: 3, finely_wrought: 1 };
  return t;
}

async function answer(page) {
  await page.route(`https://${MOCK_HOST}/**/rpc/list_gallery_dossiers*`, async (r) => {
    let pd = {};
    try { pd = r.request().postDataJSON() || {}; } catch { pd = {}; }
    const q = String(pd.search_query || '').trim().toLowerCase();
    const tiers = pd.filters?.tier || [];
    let rows = NAMES.map((_, i) => tile(i));
    if (q) rows = rows.filter((t) => t.name.toLowerCase().includes(q));
    if (tiers.length) rows = rows.filter((t) => tiers.includes(t.tier));
    rows = rows.map((t) => ({ ...t, total_count: rows.length }));
    await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(rows) });
  });
}

// Each step drives one side; `tip` says which form the page has.
const STATES = {
  listed: async () => {},
  applied: async (page, tip, w) => {
    if (tip) {
      if (w < 600) { await page.click('details.gx-phonefilters > summary'); }
      const fold = w < 600 ? 'details.gx-phonefilters details' : 'aside.gx-side details';
      await page.locator(`${fold} > summary`, { hasText: 'Size' }).first().click();
      await page.getByRole('checkbox', { name: 'Town', exact: true }).first().check();
      if (w < 600) await page.click('details.gx-phonefilters > summary');
    } else if (w < 600) {
      await page.getByRole('button', { name: /Filters/ }).first().click();
      await page.getByRole('button', { name: 'Town', exact: true }).first().click();
      await page.keyboard.press('Escape');
    } else {
      await page.getByRole('button', { name: 'Town', exact: true }).first().click();
    }
  },
  fold: async (page, tip, w) => {
    if (w < 600) {
      if (tip) await page.click('details.gx-phonefilters > summary');
      else await page.getByRole('button', { name: /Filters/ }).first().click();
    } else if (tip) {
      await page.locator('aside.gx-side details > summary', { hasText: 'Terrain' }).first().click();
    }
  },
  nothing: async (page) => {
    await page.fill('#gallery-search', 'zzzz');
  },
};

async function shoot(browser, side, state, w) {
  const tip = side === 'tip';
  const plain = state === 'empty';
  const base = plain ? (tip ? a.tipPlain : a.basePlain) : (tip ? a.tip : a.base);
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce', isMobile: w < 600, hasTouch: w < 600 });
  const page = await ctx.newPage();
  await prepare(page, { who: 'anon', server: plain ? 'e2e' : 'configured' }, st, `gallery-pictures-${state}`);
  if (!plain) await answer(page);
  await page.goto(`${base}/gallery`, { waitUntil: 'load', timeout: 45000 });
  await settle(page);
  if (STATES[state]) await STATES[state](page, tip, w);
  await page.waitForTimeout(700);
  await settle(page);
  // The middle of the page for the listed state at a desk would show the cards; the top is the page's first screen.
  const shot = await page.screenshot({ type: 'png' });
  await ctx.close();
  return shot;
}

async function sideBySide(browser, left, right, w, file, labels) {
  const h = w < 600 ? 844 : 900;
  const ctx = await browser.newContext({ viewport: { width: w * 2 + 24, height: h + 28 }, deviceScaleFactor: w < 600 ? 1 : 0.6 });
  const page = await ctx.newPage();
  const img = (b) => `data:image/png;base64,${b.toString('base64')}`;
  await page.setContent(`<body style="margin:0;background:#333;font:600 14px system-ui;color:#fff"><div style="display:flex;gap:24px">
    <div><div style="height:28px;line-height:28px;padding-left:8px">${labels[0]}</div><img src="${img(left)}" width="${w}" height="${h}"></div>
    <div><div style="height:28px;line-height:28px;padding-left:8px">${labels[1]}</div><img src="${img(right)}" width="${w}" height="${h}"></div></div></body>`);
  await page.waitForTimeout(200);
  writeFileSync(join(out, file), await page.screenshot({ type: 'jpeg', quality: 70 }));
  await ctx.close();
}

async function fragmentShot(browser, w) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, deviceScaleFactor: 1, isMobile: w < 600, hasTouch: w < 600 });
  const page = await ctx.newPage();
  await prepare(page, { who: 'anon', server: 'configured' }, st, 'gallery-pictures-fragment');
  await answer(page);
  await page.goto(`${a.tip}/gallery`, { waitUntil: 'load', timeout: 45000 });
  await settle(page);
  const html = readFileSync(resolve(a.fragment), 'utf8');
  const css = readFileSync(resolve(a.fragment, '..', 'extra.css'), 'utf8');
  // The accepted drawing in place of the built list, on the same ground and sheet styles (the grammar is loaded).
  await page.evaluate(({ html: h, css: c }) => {
    const root = document.querySelector('#main-content .sg');
    root.innerHTML = h;
    const s = document.createElement('style'); s.textContent = c; document.head.appendChild(s);
  }, { html, css });
  await page.waitForTimeout(500);
  const shot = await page.screenshot({ type: 'png' });
  await ctx.close();
  return shot;
}

const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const list = [];
let n = 0;
for (const w of [1440, 390]) {
  for (const state of ['listed', 'applied', 'fold', 'empty', 'nothing']) {
    const b = await shoot(browser, 'base', state, w);
    const t = await shoot(browser, 'tip', state, w);
    n += 1;
    const file = `${String(n).padStart(2, '0')}-${state}-${w}.jpg`;
    await sideBySide(browser, b, t, w, file, ['TODAY (base)', 'BUILT (tip)']);
    list.push(file);
  }
  const t = await shoot(browser, 'tip', 'listed', w);
  const f = await fragmentShot(browser, w);
  n += 1;
  const file = `${String(n).padStart(2, '0')}-accepted-beside-built-${w}.jpg`;
  await sideBySide(browser, f, t, w, file, ['ACCEPTED (the fragment, mounted on this build)', 'BUILT (tip)']);
  list.push(file);
}
await browser.close();
console.log(list.join('\n'));
