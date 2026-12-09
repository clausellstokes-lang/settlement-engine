// act.mjs: WHAT A CLICK CALLS, BY EXECUTION, ON A BUILD (PAGE CHECK CREATE FIRST, reading 1). Each scenario in a fresh
// context put in its state by the proof harness (e2e/support/pageProof.js prepare: the fixed clock, the seeded stream,
// the mock-auth double, the storage seeds); then the clicks; then what is WRITTEN (the persisted store 'settlementforge':
// config, lastSeed, the settlement's name, tier and seed; the pending-save draft key), WHERE the reader lands (the
// address and whether a dossier shows), and every sentence a refusal prints (role=alert text).
//   node act.mjs --repo <tree> --work <build work dir> --out <file.json> [--only s1,s2]
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, v, i, arr) => (v.startsWith('--') ? [...acc, [v.slice(2), arr[i + 1]]] : acc), []));
const REPO = resolve(a.repo); const WORK = resolve(a.work);
const PP = await import(pathToFileURL(join(REPO, 'e2e/support/pageProof.js')).href);
const { serve } = await import(pathToFileURL(join(resolve(process.argv[1], '..'), 'census.mjs')).href);
const info = JSON.parse(readFileSync(join(WORK, 'build.json'), 'utf8'));
const { chromium } = createRequire(join(REPO, 'package.json'))('playwright');
const SAMPLES = ['Mossgate', 'Black Crag', 'Cnocby'];
const SIZES = ['Thorpe', 'Hamlet', 'Village', 'Town', 'City', 'Metropolis'];

async function snapshot(page) {
  return page.evaluate(() => {
    let env = null; try { env = JSON.parse(localStorage.getItem('settlementforge') || 'null'); } catch { /* none */ }
    const s = env?.state || {};
    const c = s.config || {};
    const set = s.settlement || null;
    const alerts = [...document.querySelectorAll('[role="alert"]')].map((e) => e.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean);
    const dossier = !!document.querySelector('input[placeholder="Search this dossier"]');
    let draft = null; try { draft = JSON.parse(localStorage.getItem('sf_pending_save_draft') || 'null'); } catch { /* none */ }
    const pick = (o, ks) => Object.fromEntries(ks.filter((k) => o && o[k] !== undefined).map((k) => [k, o[k]]));
    return {
      path: location.pathname + location.search, dossier, alerts,
      town: dossier ? ([...document.querySelectorAll('main h1, main h2')].map((e) => e.textContent.replace(/\s+/g, ' ').trim()).find(Boolean) || null) : null,
      config: pick(c, ['settType', 'tier', 'size', 'population', '_forkedFromSample', 'seed', 'terrain', 'culture', 'magicLevel', 'tradeRoute', 'priorities', 'sliders', 'randomSliderMode']),
      configKeys: Object.keys(c).sort().join(','),
      lastSeed: s.lastSeed ?? null,
      settlement: set ? { name: set.name, tier: set.tier, seed: set._seed ?? set.seed ?? null, population: set.population ?? null } : null,
      anonGens: localStorage.getItem('sf.anon.gens'),
      draft: draft ? { name: draft.name, tier: draft.tier } : null,
    };
  });
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitOutcome(page, ms = 60000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const s = await snapshot(page);
    if (s.dossier || s.alerts.length) { await sleep(400); return snapshot(page); }
    await sleep(250);
  }
  return snapshot(page);
}

/** scenario: { id, who, seed, path, extraStorage, route: (page) => {}, steps: async (page) => result } */
const SCEN = [];
for (const where of [['create', '/create'], ['landing', '/home']]) {
  for (const who of ['anon', 'free']) {
    for (const name of SAMPLES) {
      SCEN.push({ id: `fork-${where[0]}-${who}-${name.replace(' ', '')}`, who, path: where[1], steps: async (page) => {
        const btn = page.getByRole('button', { name: `Visit ${name}` }).first();
        await btn.scrollIntoViewIfNeeded(); await btn.click({ timeout: 10000 });
        return waitOutcome(page);
      } });
    }
  }
}
for (const name of SAMPLES) SCEN.push({ id: `fork-create-anoncap-${name.replace(' ', '')}`, who: 'anon', seed: ['anonCap'], path: '/create', steps: async (page) => {
  const btn = page.getByRole('button', { name: `Visit ${name}` }).first(); await btn.scrollIntoViewIfNeeded(); await btn.click({ timeout: 10000 }); return waitOutcome(page);
} });
// a member at the save limit (three saves, the free tier's limit), and a reader with a save interrupted, each forking
for (const name of ['Mossgate', 'Black Crag']) SCEN.push({ id: `fork-create-free-savelimit-${name.replace(' ', '')}`, who: 'free', saves: 3, path: '/create', steps: async (page) => {
  const btn = page.getByRole('button', { name: `Visit ${name}` }).first(); await btn.scrollIntoViewIfNeeded(); await btn.click({ timeout: 10000 }); return waitOutcome(page);
} });
for (const who of ['anon', 'free']) SCEN.push({ id: `fork-create-${who}-draft-Mossgate`, who, draft: true, path: '/create', steps: async (page) => {
  const btn = page.getByRole('button', { name: 'Visit Mossgate' }).first(); await btn.scrollIntoViewIfNeeded(); await btn.click({ timeout: 10000 }); return waitOutcome(page);
} });
// the service not reached: every script asked for after the click is refused (a chunk the act loads)
SCEN.push({ id: 'fork-create-anon-Mossgate-unreached', who: 'anon', path: '/create', steps: async (page) => {
  const asked = [];
  await page.route(/\/assets\/.*\.(js|mjs|wasm)$/, (r) => { asked.push(new URL(r.request().url()).pathname.replace(/-[A-Za-z0-9_]{6,}\./, '-<h>.')); return r.abort(); });
  const btn = page.getByRole('button', { name: 'Visit Mossgate' }).first(); await btn.scrollIntoViewIfNeeded(); await btn.click({ timeout: 10000 });
  const out = await waitOutcome(page, 20000); out.refusedScripts = asked; return out;
} });
// the forge: each station, then the one gold action
for (const who of ['anon', 'free']) for (const size of (who === 'anon' ? ['Town'] : SIZES)) {
  SCEN.push({ id: `forge-${who}-${size}`, who, path: '/create', steps: async (page) => {
    const g = page.getByRole('group', { name: 'Settlement size' });
    await g.getByRole('button', { name: new RegExp(`^${size}`) }).click({ timeout: 10000 });
    const cta = page.getByRole('button', { name: /^Forge a / }).first();
    const label = (await cta.textContent()).replace(/\s+/g, ' ').trim();
    await cta.click({ timeout: 10000 });
    const out = await waitOutcome(page); out.cta = label; return out;
  } });
}
// the gauge by keyboard: Tab to the first station, then each key, the station pressed and the action's words after each
for (const w of [1440, 390]) SCEN.push({ id: `gauge-keys-free-${w}`, who: 'free', path: '/create', width: w, steps: async (page) => {
  const g = page.getByRole('group', { name: 'Settlement size' });
  const first = g.getByRole('button').first(); await first.focus();
  const log = [];
  const read = async (key) => log.push({ key, focused: await page.evaluate(() => (document.activeElement?.getAttribute('aria-label') || document.activeElement?.textContent || '').replace(/\s+/g, ' ').trim()),
    pressed: await g.evaluate((el) => [...el.querySelectorAll('button')].filter((b) => b.getAttribute('aria-pressed') === 'true' || b.getAttribute('aria-checked') === 'true').map((b) => b.textContent.replace(/\s+/g, ' ').trim())),
    cta: ((await page.getByRole('button', { name: /^Forge a / }).first().textContent()) || '').replace(/\s+/g, ' ').trim() });
  await read('focus');
  for (const k of ['Enter', 'Tab', 'Space', 'Tab', 'Enter', 'ArrowRight', 'Enter', 'ArrowLeft', 'Shift+Tab', 'Enter', 'End', 'Home']) { await page.keyboard.press(k === 'Space' ? ' ' : k); await sleep(150); await read(k); }
  return { log };
} });
// the two modes
for (const m of ['Basic', 'Advanced']) SCEN.push({ id: `mode-${m}`, who: 'free', path: '/create', steps: async (page) => {
  await page.getByRole('button', { name: new RegExp(`^${m}`) }).first().click({ timeout: 10000 }); await sleep(1200);
  const h = await page.evaluate(() => [...document.querySelectorAll('h1,h2')].slice(0, 3).map((e) => e.textContent.replace(/\s+/g, ' ').trim()));
  return { ...(await snapshot(page)), headings: h };
} });
// the note of an interrupted save: shown or not in each state; what Restore and Discard do
for (const st of [['anon', []], ['anon', ['anonCap']], ['free', []], ['free', ['save']]]) for (const act of ['none', 'Restore', 'Discard']) {
  SCEN.push({ id: `note-${st[0]}${st[1].length ? '-' + st[1][0] : ''}-${act}`, who: st[0], seed: st[1], path: '/create', draft: true, steps: async (page) => {
    const note = await page.evaluate(() => { const n = [...document.querySelectorAll('[role="note"], div')].find((d) => /^A save was interrupted/.test(d.textContent.trim())); return n ? n.textContent.replace(/\s+/g, ' ').trim() : null; });
    if (act !== 'none') { await page.getByRole('button', { name: act, exact: true }).click({ timeout: 10000 }); await sleep(1500); }
    const after = await snapshot(page);
    const noteAfter = await page.evaluate(() => [...document.querySelectorAll('div')].some((d) => /^A save was interrupted/.test(d.textContent.trim())));
    return { note, ...after, noteAfter };
  } });
}
SCEN.push({ id: 'note-free-nodraft', who: 'free', path: '/create', steps: async (page) => ({ note: await page.evaluate(() => [...document.querySelectorAll('div')].some((d) => /^A save was interrupted/.test(d.textContent.trim()))) }) });

async function main() {
  const only = a.only ? new Set(a.only.split(',')) : null;
  const st = await PP.makeSettlement(info.tree);
  const server = await serve(join(WORK, 'e2e'));
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const out = { head: info.head, results: {} };
  for (const s of SCEN) {
    if (only && !only.has(s.id)) continue;
    const w = s.width || 1440;
    const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce', isMobile: w < 600, hasTouch: w < 600 });
    const page = await ctx.newPage();
    await PP.prepare(page, { who: s.who, seed: s.seed, server: 'e2e' }, st, s.id);
    if (s.draft) await page.addInitScript((d) => { if (!sessionStorage.getItem('pc.draftLaid')) { localStorage.setItem('sf_pending_save_draft', JSON.stringify(d)); sessionStorage.setItem('pc.draftLaid', '1'); } },
      { settlement: st, name: st.name, tier: st.tier, savedAt: Date.parse(PP.FIXED_TIME) - 60000 });
    if (s.saves) await page.addInitScript(({ st, n, t }) => { localStorage.setItem('dnd_settlement_saves', JSON.stringify(Array.from({ length: n }, (_, i) => ({ id: `proof-save-${i + 1}`, name: `${st.name} ${i + 1}`, tier: st.tier, timestamp: t, settlement: { ...st, id: `proof-save-${i + 1}` }, campaignState: { phase: 'draft', eventLog: [], locks: {} } })))); }, { st, n: s.saves, t: PP.FIXED_TIME });
    try {
      await page.goto(server.url + s.path, { waitUntil: 'load', timeout: 45000 }); await PP.settle(page);
      out.results[s.id] = await s.steps(page);
    } catch (e) { out.results[s.id] = { error: String(e).slice(0, 300) }; }
    console.error(`${s.id}: ${JSON.stringify(out.results[s.id]).slice(0, 160)}`);
    await ctx.close();
  }
  await browser.close(); await server.close();
  writeFileSync(a.out, JSON.stringify(out, null, 1));
}
await main();
