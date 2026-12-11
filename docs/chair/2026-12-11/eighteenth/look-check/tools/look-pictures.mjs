// look-pictures.mjs: LOOK PICTURES 1's camera. Shoots one pane of an old-beside-new picture: the LIVE tab of this tree
// for a fixture town, or a SAMPLE PAGE from docs/samples/organic-craft/, at one width. Writes, into <outDir>:
//   <name>.full.<n>.png   the whole page at deviceScaleFactor 1, in strips of at most 6,000 px (compose.py stitches them)
//   <name>.top.png        the first two screens at deviceScaleFactor 2
//   <name>.json           the page's height in CSS px, the typeface proof and the places asked for by --find
//
//   node look-pictures.mjs live   <city|thorp> <owner|players> <tab> <width> <outDir> <name> [--find 'key=regex' ...]
//   node look-pictures.mjs sample <sampleId>                     <width> <outDir> <name> [--find 'key=regex' ...]
//   node look-pictures.mjs dock   <sampleId> <width> <outDir> <name> [n]  (one screen, scrolled until run n's category
//                                                                        head (0 the first; default 1) meets the docked "Jump to" row)
//
//   node look-pictures.mjs forms  <sampleId> <noteTitlePart> <width> <outDir> <name>
//        the forms a sample page draws side by side under one of its notes (aside.lk-note, then .lk-forms): each form
//        (.lk-forms__one, its label and its page) shot alone at deviceScaleFactor 2 as <name>.<k>.png
//   node look-pictures.mjs crop   <sampleId> <cssSelector> <width> <outDir> <name>
//        the first element the selector finds, shot alone at deviceScaleFactor 2 as <name>.png
//
// tab: overview institutions economics npcs history dm_notes ai_notes chronicle (the live tab's id, sf-tab-<id>).
// Needs the dev server from the repository root: npm run dev -- --mode e2e --port 5173 --strictPort
// The live town is born exactly as tests/design/organicSampleTowns.test.jsx births it (generateSettlementPipeline over
// birthConfig({...DEFAULT_CONFIG, settType}) with the seed look-city or look-thorp), as the lane's
// docs/chair/2026-12-04/fifteenth/dossier-look/tools/look-live-town.cjs does; the sample pages are rendered from those
// same two seeds. The sample is served from the dev server's own origin, so its /fonts/*.woff2 resolve to public/fonts.
// No account is signed in: the app's e2e mode reads a mock session from localStorage.
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';

const REPO = process.env.REPO || process.cwd();
const ORIGIN = process.env.ORIGIN || 'http://localhost:5173';
const TOWNS = { city: { settType: 'city', seed: 'look-city' }, thorp: { settType: 'thorp', seed: 'look-thorp' } };
const GROUP_OF = { overview: 'summary', institutions: 'systems', economics: 'systems', history: 'world', npcs: 'world',
  dm_notes: 'notes', ai_notes: 'notes', chronicle: 'notes' };
const STRIP = 6000;

const argv = process.argv.slice(2);
const finds = []; const pos = [];
for (let i = 0; i < argv.length; i++) { if (argv[i] === '--find') finds.push(argv[++i]); else pos.push(argv[i]); }
const mode = pos[0];

function launch() {
  const exe = process.env.CHROMIUM || (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);
  return chromium.launch().catch(() => chromium.launch({ executablePath: exe }));
}

async function newPage(browser, width, dsf) {
  const phone = width <= 500;
  const ctx = await browser.newContext({ viewport: { width, height: phone ? 844 : 900 }, deviceScaleFactor: dsf,
    isMobile: phone, hasTouch: phone });
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem('settlement_mock_auth', JSON.stringify({
        user: { id: 'look', email: 'gm@example.test', user_metadata: {} }, session: { access_token: 't' },
        tier: 'premium', role: 'user', displayName: 'GM', isFounder: false, needsVerification: false }));
    } catch { /* a storage refusal leaves the page signed out */ }
  });
  await ctx.route(`${ORIGIN}/__look/**`, (route) => {
    const name = route.request().url().split('/__look/')[1].split('?')[0];
    route.fulfill({ status: 200, contentType: 'text/html', body: readFileSync(resolve(REPO, 'docs/samples/organic-craft', name)) });
  });
  return ctx.newPage();
}

async function openLive(page, townKey, audience, tab) {
  await page.goto(`${ORIGIN}/create`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.__store, null, { timeout: 90000 });
  const name = await page.evaluate(async ({ settType, seed, audience }) => {
    const { DEFAULT_CONFIG } = await import('/src/store/configSlice.js');
    const { birthConfig, loadGenerationLawPayloads } = await import('/src/domain/density/densityCreateBoundary.js');
    const { generateSettlementPipeline } = await import('/src/generators/generateSettlementPipeline.js');
    await loadGenerationLawPayloads();
    const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType }), null, { seed, customContent: {} });
    if (audience === 'owner') { window.__store.getState().setSettlement(s); return s.name; }
    // The players' page stamped at rest, mounted through the real PublicDossierView in place of the app's main.
    const urls = performance.getEntriesByType('resource').map((e) => e.name);
    const React = (await import(urls.find((u) => /\/deps\/react\.js\?v=/.test(u)))).default;
    const dm = await import(urls.find((u) => /\/deps\/react-dom_client\.js\?v=/.test(u)));
    const createRoot = dm.createRoot || dm.default.createRoot;
    const { toPublicSafe } = await import('/src/domain/display/publicSafe.js');
    const { withPublicProse } = await import('/src/domain/display/publicProse.js');
    const { composePublicProse } = await import('/src/components/new/publicProseCompose.js');
    const { projectShareVeil, writeShareVeil } = await import('/src/domain/display/galleryVeil.js');
    const settlement = projectShareVeil(toPublicSafe(withPublicProse(s, composePublicProse(s))), writeShareVeil({}, []));
    const PDV = (await import('/src/components/PublicDossierView.jsx')).default;
    const main = document.querySelector('main') || document.body;
    const host = document.createElement('div'); host.id = 'look-root'; main.replaceChildren(host);
    createRoot(host).render(React.createElement(PDV, { dossier: { id: 'look', slug: 'look', name: s.name, tier: s.tier,
      settlement, chronicle: [], shareDm: false, galleryMode: 'live' } }));
    return s.name;
  }, { ...TOWNS[townKey], audience });
  await page.keyboard.press('Escape').catch(() => {});
  await page.waitForSelector('[role="tablist"][aria-label="Dossier sections"]', { timeout: 90000 });
  await page.waitForTimeout(800);
  await page.evaluate((g) => document.querySelector(`#sf-group-${g}`)?.click(), GROUP_OF[tab]);
  await page.waitForSelector(`#sf-tab-${tab}`, { timeout: 15000 });
  await page.evaluate((id) => document.querySelector(`#sf-tab-${id}`)?.click(), tab);
  await page.waitForTimeout(2500);
  const selected = await page.evaluate((id) => document.querySelector(`#sf-tab-${id}`)?.getAttribute('aria-selected'), tab);
  if (selected !== 'true') throw new Error(`tab ${tab} is not selected`);
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    // A whole-page shot paints fixed bars (the phone's bottom nav, floating doors) mid-page: they are hidden.
    for (const el of document.querySelectorAll('body *')) {
      if (getComputedStyle(el).position === 'fixed') el.style.setProperty('visibility', 'hidden', 'important');
    }
  });
  await page.addStyleTag({ content: 'footer{position:static!important}' });
  return name;
}

async function openSample(page, id) {
  await page.goto(`${ORIGIN}/__look/${id}.html`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
}

// THE TYPEFACE PROOF. A family counts as drawn in its own face when (1) a FontFace of that family and weight is
// 'loaded' in document.fonts, and (2) a probe string set in "<family>", monospace measures a different width from the
// same string in monospace alone (a family the browser cannot draw falls through to monospace and measures the same).
// Every visible text node's first family is counted, so the proof covers the families the page actually asks for.
async function typefaces(page) {
  return page.evaluate(async () => {
    await document.fonts.ready;
    const asked = new Map();
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (!n.nodeValue.trim()) continue;
      const el = n.parentElement; const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      const fam = cs.fontFamily.split(',')[0].trim().replace(/['"]/g, '');
      const key = `${fam}|${cs.fontWeight}|${cs.fontStyle}`;
      const prev = asked.get(key) || { chars: 0, example: n.nodeValue.trim().slice(0, 40) };
      prev.chars += n.nodeValue.trim().length; asked.set(key, prev);
    }
    const faces = [...document.fonts].filter((f) => f.status === 'loaded');
    const loaded = faces.map((f) => `${f.family.replace(/['"]/g, '')}|${f.weight}|${f.style}`);
    // Where the loaded face of a family comes from (the site aliases 'Crimson Text' to the Lora files).
    const sources = {};
    for (const sheet of document.styleSheets) {
      let rules; try { rules = sheet.cssRules; } catch { continue; }
      for (const r of rules) if (r.type === CSSRule.FONT_FACE_RULE) {
        const fam = r.style.getPropertyValue('font-family').replace(/['"]/g, '').trim();
        const src = (r.style.getPropertyValue('src').match(/\/fonts\/[^'")]+/) || [])[0];
        if (src) (sources[fam] ||= new Set()).add(src);
      }
    }
    const probe = (css) => {
      const s = document.createElement('span'); s.textContent = 'Sanctamagnum, the abbey and its market 0123456789';
      s.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font-size:20px;${css}`;
      document.body.appendChild(s); const wd = s.getBoundingClientRect().width; s.remove(); return wd;
    };
    const rows = [];
    for (const [key, { chars, example }] of [...asked.entries()].sort((a, b) => b[1].chars - a[1].chars)) {
      const [fam, weight, style] = key.split('|');
      const own = probe(`font-family:"${fam}",monospace;font-weight:${weight};font-style:${style}`);
      const mono = probe(`font-family:monospace;font-weight:${weight};font-style:${style}`);
      // A weight the site does not ship (Nunito 500 and 600) is drawn by the browser from the nearest loaded face.
      const same = loaded.map((l) => l.split('|')).filter(([f, , st]) => f === fam && st === style);
      const nearest = same.map(([, wt]) => Number(wt)).sort((a, b) => Math.abs(a - weight) - Math.abs(b - weight))[0];
      rows.push({ family: fam, weight, style, chars, example, loadedFaceUsed: nearest ? `${fam} ${nearest} ${style}` : null,
        fileOfFamily: sources[fam] ? [...sources[fam]].sort().join(' ') : null, ownWidth: Math.round(own * 10) / 10, monospaceWidth: Math.round(mono * 10) / 10, drawnInOwnFace: Math.abs(own - mono) > 0.5 });
    }
    return { loadedFaces: [...new Set(loaded)].sort(), asked: rows };
  });
}

async function locate(page, specs) {
  return page.evaluate((specs) => {
    const out = {};
    for (const spec of specs) {
      const eq = spec.indexOf('='); const key = spec.slice(0, eq); const body = spec.slice(eq + 1);
      const hits = [];
      if (body.startsWith('css:')) {
        for (const el of document.querySelectorAll(body.slice(4))) {
          const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
          hits.push({ y: Math.round(r.top + scrollY), x: Math.round(r.left), h: Math.round(r.height), text: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 70),
            fontSize: getComputedStyle(el).fontSize });
        }
      } else {
        const re = new RegExp(body);
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n = w.nextNode(); n; n = w.nextNode()) {
          const t = n.nodeValue.trim(); if (!t || !re.test(t)) continue;
          const el = n.parentElement; const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
          const cs = getComputedStyle(el);
          if (cs.visibility === 'hidden') continue;
          hits.push({ y: Math.round(r.top + scrollY), x: Math.round(r.left), h: Math.round(r.height), text: t.slice(0, 70), fontSize: cs.fontSize, case: cs.textTransform });
        }
      }
      out[key] = { count: hits.length, first: hits.slice(0, 6) };
    }
    return out;
  }, specs);
}

async function shootWhole(page, outDir, name) {
  const height = await page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight));
  const width = page.viewportSize().width;
  let n = 0;
  for (let y = 0; y < height; y += STRIP) {
    await page.screenshot({ path: join(outDir, `${name}.full.${n}.png`), fullPage: true,
      clip: { x: 0, y, width, height: Math.min(STRIP, height - y) } });
    n++;
  }
  return { height, strips: n };
}

async function pane(kind) {
  const isLive = kind === 'live';
  const [townKey, audience, tab, widthArg, outDir, name] = isLive ? pos.slice(1) : [null, null, null, ...pos.slice(2)];
  const sampleId = isLive ? null : pos[1];
  const width = Number(widthArg);
  mkdirSync(outDir, { recursive: true });
  const browser = await launch();
  const record = { kind, width, town: townKey, audience, tab, sampleId };
  for (const dsf of [1, 2]) {
    const page = await newPage(browser, width, dsf);
    if (isLive) record.townName = await openLive(page, townKey, audience, tab); else await openSample(page, sampleId);
    if (dsf === 1) {
      Object.assign(record, await shootWhole(page, outDir, name));
      record.typefaces = await typefaces(page);
      record.found = await locate(page, finds);
      // The left stripes (a left border of 2 px or more on a box over 30 px tall): the accent decision's thing.
      record.stripes = await page.evaluate(() => {
        const ys = [];
        for (const el of document.querySelectorAll('body *')) {
          const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
          if (r.height > 30 && parseFloat(cs.borderLeftWidth) >= 2 && cs.borderLeftStyle !== 'none' && cs.visibility !== 'hidden') ys.push(Math.round(r.top + scrollY));
        }
        return { count: ys.length, firstY: ys.slice(0, 5) };
      });
      if (!isLive) record.townName = await page.evaluate(() => document.querySelector('.lk-head__name, .lk-bar__name')?.textContent.trim() || null);
    } else {
      const vh = page.viewportSize().height;
      await page.screenshot({ path: join(outDir, `${name}.top.png`), fullPage: true,
        clip: { x: 0, y: 0, width, height: Math.min(2 * vh, record.height) } });
      record.topHeight = Math.min(2 * vh, record.height);
    }
    await page.context().close();
  }
  await browser.close();
  writeFileSync(join(outDir, `${name}.json`), JSON.stringify(record, null, 1));
  console.log(JSON.stringify({ name, height: record.height, strips: record.strips, town: record.townName,
    fallback: record.typefaces.asked.filter((r) => !r.drawnInOwnFace).map((r) => `${r.family} ${r.weight} ${r.style} (${r.chars} chars)`) }));
}

// One phone screen of a sample, scrolled so that the first category head of a run stands just under the docked
// "Jump to" row: the place the chair's look-check reader named (READ.md, Q3, "WHERE A RULING IS WRONG").
async function dock() {
  const [, sampleId, widthArg, outDir, name, nArg] = pos; const n = Number(nArg ?? 1);
  const width = Number(widthArg); mkdirSync(outDir, { recursive: true });
  const browser = await launch(); const page = await newPage(browser, width, 2);
  await openSample(page, sampleId);
  const at = await page.evaluate((n) => {
    const key = document.querySelectorAll('.lk-entry__key')[n]; const jump = document.querySelector('.lk-f3-jump');
    if (!key || !jump) return null;
    const keyTop = key.getBoundingClientRect().top + scrollY;
    // Scroll so the head sits a little below the docked row's height.
    window.scrollTo(0, Math.max(0, keyTop - 140));
    return { keyText: key.textContent.trim(), keyTop: Math.round(keyTop) };
  }, n);
  await page.waitForTimeout(600);
  const seen = await page.evaluate((n) => {
    const jump = document.querySelector('.lk-f3-jump'); const key = document.querySelectorAll('.lk-entry__key')[n];
    const flowTop = jump.parentElement.getBoundingClientRect().top + scrollY;
    const select = jump.querySelector('select');
    const jr = jump.getBoundingClientRect(); const kr = key.getBoundingClientRect();
    return { scrollY: Math.round(scrollY), jumpRow: { top: Math.round(jr.top), bottom: Math.round(jr.bottom), position: getComputedStyle(jump).position, text: jump.textContent.trim().replace(/\s+/g, ' ').slice(0, 80) },
      selectShows: select ? select.options[select.selectedIndex]?.textContent.trim() : null,
      rowParentTopInPage: Math.round(flowTop),
      categoryHead: { top: Math.round(kr.top), text: key.textContent.trim(), fontSize: getComputedStyle(key).fontSize, transform: getComputedStyle(key).textTransform } };
  }, n);
  await page.screenshot({ path: join(outDir, `${name}.png`) });
  writeFileSync(join(outDir, `${name}.json`), JSON.stringify({ sampleId, width, at, seen }, null, 1));
  console.log(JSON.stringify({ name, at, seen }));
  await browser.close();
}

// The forms under one note of a sample page, or one element of it, each shot alone.
async function pieces(kind) {
  const [, sampleId, what, widthArg, outDir, name] = pos;
  const width = Number(widthArg); mkdirSync(outDir, { recursive: true });
  const browser = await launch(); const page = await newPage(browser, width, 2);
  await openSample(page, sampleId);
  // A piece shot alone scrolls into view; a docked row or a sticky head would then lie over its top: they are set in the flow.
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('body *')) {
      const p = getComputedStyle(el).position;
      if (p === 'sticky' || p === 'fixed') el.style.setProperty('position', 'static', 'important');
    }
  });
  const record = { kind, sampleId, what, width, typefaces: await typefaces(page), pieces: [] };
  if (kind === 'forms') {
    const n = await page.evaluate((part) => {
      const note = [...document.querySelectorAll('aside.lk-note')].find((a) => a.textContent.includes(part));
      if (!note) return 0;
      let next = note.nextElementSibling;
      const forms = next && (next.matches('.lk-forms') ? next : next.querySelector('.lk-forms'));
      if (!forms) return 0;
      document.querySelectorAll('[data-look-forms-shot]').forEach((e) => e.removeAttribute('data-look-forms-shot'));
      [...forms.querySelectorAll(':scope > .lk-forms__one')].forEach((e, k) => e.setAttribute('data-look-forms-shot', String(k)));
      return forms.querySelectorAll(':scope > .lk-forms__one').length;
    }, what).catch(() => 0);
    if (!n) throw new Error(`no forms under a note naming "${what}"`);
    record.noteTitle = await page.evaluate((part) => [...document.querySelectorAll('aside.lk-note')].find((a) => a.textContent.includes(part)).textContent.trim(), what);
    for (let k = 0; k < n; k++) {
      const el = await page.$(`[data-look-forms-shot="${k}"]`);
      await el.screenshot({ path: join(outDir, `${name}.${k}.png`) });
      record.pieces.push(await el.evaluate((e) => ({ label: e.querySelector('.lk-note__form')?.textContent.trim() || null,
        width: Math.round(e.getBoundingClientRect().width), height: Math.round(e.getBoundingClientRect().height),
        y: Math.round(e.getBoundingClientRect().top + scrollY) })));
    }
  } else {
    const el = await page.$(what);
    if (!el) throw new Error(`no element for ${what}`);
    await el.screenshot({ path: join(outDir, `${name}.png`) });
    record.pieces.push(await el.evaluate((e) => ({ width: Math.round(e.getBoundingClientRect().width),
      height: Math.round(e.getBoundingClientRect().height), y: Math.round(e.getBoundingClientRect().top + scrollY) })));
  }
  writeFileSync(join(outDir, `${name}.json`), JSON.stringify(record, null, 1));
  console.log(JSON.stringify({ name, noteTitle: record.noteTitle, pieces: record.pieces,
    fallback: record.typefaces.asked.filter((r) => !r.drawnInOwnFace).length }));
  await browser.close();
}

if (mode === 'live' || mode === 'sample') await pane(mode);
else if (mode === 'forms' || mode === 'crop') await pieces(mode);
else if (mode === 'dock') await dock();
else { console.error('usage: see the header'); process.exit(2); }
