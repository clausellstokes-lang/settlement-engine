/**
 * sweep.mjs: what a page draws under the letter floor (14 px at 1440, 12 px at 390), in the print's red, with the short sign "&", and with more
 * or fewer titles than one. Every public address, every page of a saved, a made and a shared settlement, and some states a press opens.
 *
 *   node docs/chair/2026-12-25/last-looks/sweep.mjs desk|phone addresses|saved|made|shared|presses [folder for pictures]
 * The three servers of playwright.config.js (:5180, :5173, :5174) stand. CHROMIUM names a browser that is not Playwright's own.
 */
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { ROUTES } from '../../../../src/lib/routes.js';
import { makeSettlement, prepare, settle, ACTIONS } from '../../../../e2e/support/pageProof.js';

const [,, size = 'desk', part = 'addresses', folder = ''] = process.argv;
const HOW = size === 'desk' ? { viewport: { width: 1440, height: 900 } } : { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
const FLOOR = size === 'desk' ? 14 : 12;
if (folder) mkdirSync(folder, { recursive: true });

function measure(floor) {
  const out = { small: [], red: [], sign: [], titles: [] };
  const seen = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && !e.closest('.sr-only, .visually-hidden, [hidden]') && s.clip === 'auto'; };
  const who = (e) => { const c = (n) => `${n.tagName.toLowerCase()}${n.id ? `#${n.id}` : ''}${typeof n.className === 'string' && n.className ? `.${n.className.trim().split(/\s+/).join('.')}` : ''}`; return [e.parentElement?.parentElement, e.parentElement, e].filter(Boolean).map(c).join(' > ').slice(-170); };
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const e = n.parentElement; const t = n.nodeValue.replace(/\s+/g, ' ').trim();
    if (!t || !e || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'OPTION'].includes(e.tagName) || !seen(e)) continue;
    const s = getComputedStyle(e); const px = parseFloat(s.fontSize);
    if (px < floor - 0.05) out.small.push([Math.round(px * 10) / 10, t.slice(0, 50), who(e)]);
    if (s.color === 'rgb(139, 26, 26)') out.red.push(['words', t.slice(0, 50), who(e)]);
    if (/&/.test(t)) out.sign.push([t.slice(0, 90)]);
  }
  for (const e of document.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden]):not([type=file]), textarea, select')) if (seen(e) && parseFloat(getComputedStyle(e).fontSize) < floor - 0.05) out.small.push([parseFloat(getComputedStyle(e).fontSize), `field ${e.getAttribute('aria-label') || e.id}`, who(e)]);
  for (const e of document.querySelectorAll('body *')) { const s = getComputedStyle(e); if (['Top', 'Left', 'Right', 'Bottom'].some((d) => s[`border${d}Color`] === 'rgb(139, 26, 26)' && parseFloat(s[`border${d}Width`]) > 0 && s[`border${d}Style`] !== 'none') || s.backgroundColor === 'rgb(139, 26, 26)' || /139, 26, 26/.test(s.backgroundImage)) if (seen(e)) out.red.push(['line or ground', (e.textContent || '').slice(0, 40), who(e)]); }
  const attrs = [...document.querySelectorAll('[aria-label], [title], [placeholder]')].flatMap((e) => ['aria-label', 'title', 'placeholder'].map((a) => e.getAttribute(a))).filter((v) => v && /&/.test(v));
  for (const v of new Set(attrs)) out.sign.push([`spoken: ${v.slice(0, 90)}`]);
  out.titles = [...document.querySelectorAll('h1')].filter(seen).map((h) => h.textContent.trim().slice(0, 50));
  return out;
}

/** TOWN=city:under_siege,famine draws another settlement in place of the proof's village. */
async function townOf(said) {
  if (!said) return makeSettlement(process.cwd());
  const [tier, crises = ''] = said.split(':');
  const m = await import('../../../../scripts/generate-landing-fixture.mjs');
  return JSON.parse(JSON.stringify(m.birthOnTheButtonsRoad({ ...m.forgeConfigFor(tier), ...(crises ? { selectedStresses: crises.split(','), selectedStressesRandom: false } : {}) }, `last-looks-${said}`)));
}
const town = await townOf(process.env.TOWN);
const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const rows = new Map(); const titles = [];
async function open(p, path, name) {
  const ctx = await browser.newContext({ ...HOW, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await prepare(page, p, town, name);
  const go = async (to) => { await page.goto(to.startsWith('http') ? to : `http://localhost:5173${to}`, { waitUntil: 'load', timeout: 45_000 }); await still(page); };
  await go(path);
  return { ctx, page, go };
}
async function still(page) {
  await page.waitForFunction(() => { const w = document.querySelector('main#main-content, main')?.innerText.trim() || ''; return (w.length > 3 || document.querySelector('main [role="img"]')) && !document.querySelector('[data-sf-route-loading], main [aria-busy="true"]') && !/^(Loading|Opening the settlement)/.test(w); }, null, { timeout: 45_000 }).catch(() => console.log('  (not still)'));
  await settle(page);
}
let shot = 0;
async function read(page, where) {
  const m = await page.evaluate(measure, FLOOR);
  for (const kind of ['small', 'red', 'sign']) for (const r of m[kind]) { const k = `${kind} | ${r.join(' | ')}`; rows.set(k, [...(rows.get(k) || []), where]); }
  if (m.titles.length !== 1) titles.push(`${where}: ${m.titles.length} titles ${JSON.stringify(m.titles)}`);
  if (process.env.HEADS) console.log(where, JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('main :is(h1,h2,h3,h4,h5,[role=heading])')].filter((h) => h.getBoundingClientRect().height > 1).slice(0, 4).map((h) => `${h.tagName} ${h.textContent.trim().slice(0, 40)} ${h.getBoundingClientRect().height | 0}px`))));
  if (folder) await page.screenshot({ path: `${folder}/${size}-${part}-${String(shot += 1).padStart(2, '0')}-${where.replace(/[^a-z0-9]+/gi, '_').slice(0, 50)}.png`, fullPage: true }).catch(() => {});
}
async function pagesOf(page, tag) {
  const groups = page.locator('[aria-label="Dossier sections"] [role="tab"]');
  await groups.first().waitFor({ timeout: 45_000 });
  for (let g = 0; g < await groups.count(); g += 1) {
    await groups.nth(g).click();
    const subs = page.locator('[aria-label="Dossier pages"] [role="tab"]');
    await subs.first().waitFor({ timeout: 5000 }).catch(() => {});
    for (let i = 0; i < await subs.count(); i += 1) {
      const id = String(await subs.nth(i).getAttribute('id')).replace(/^sf-tab-/, '');
      await subs.nth(i).click();
      await page.waitForFunction((t) => (document.querySelector(`#sf-panel-${t}`)?.textContent || '').length > 0, id, { timeout: 20_000 }).catch(() => {});
      await still(page); await read(page, `${tag}/${id}`);
    }
  }
}

if (part.startsWith('addresses')) {
  const all = [...ROUTES.map((r) => r.path), '/compendium/powers', '/compendium/living-world', '/compendium/a-z', '/compendium/tier-thorp', '/compendium/economy', '/compendium/institutions', '/gallery/tier/town', '/gallery/by/someone', '/no-such-page', '/create?mode=basic', '/create?mode=advanced'];
  const half = part.endsWith('2') ? 1 : 0;
  const mine = part === 'addresses' ? all : all.filter((_, i) => i % 2 === half);
  const { ctx, page, go } = await open({ who: 'free', server: 'e2e' }, '/terms', 'sweep');
  const seen = new Set();
  for (const path of mine) { await go(path); const at = page.url(); if (seen.has(at)) continue; seen.add(at); await read(page, path); }
  await ctx.close();
}
if (part === 'saved') { const { ctx, page } = await open({ who: 'free', seed: ['save'], server: 'e2e' }, '/settlements/proof-save-1', 'saved'); await pagesOf(page, 'saved'); await ctx.close(); }
if (part === 'made') { const { ctx, page } = await open({ server: 'e2e' }, '/forge', 'made'); await ACTIONS.forgeTown(page); await still(page); await pagesOf(page, 'made'); await ctx.close(); }
if (part === 'shared') { const { ctx, page } = await open({ server: 'configured' }, 'http://localhost:5174/gallery/dunham', 'shared'); await pagesOf(page, 'shared'); await ctx.close(); for (const at of ['/gallery', '/gallery/tier/village', '/gallery/by/MarrowQuill', '/gallery/nobody-here']) { const o = await open({ server: 'configured' }, `http://localhost:5174${at}`, 'gal'); await read(o.page, at); await o.ctx.close(); } }
await browser.close();
console.log(`# ${size} ${part}`);
const by = [...rows].sort(([a], [b]) => a.localeCompare(b));
for (const [k, at] of by) console.log(`${k}   <- ${[...new Set(at)].slice(0, 3).join(', ')}${new Set(at).size > 3 ? ` and ${new Set(at).size - 3} more` : ''}`);
console.log('## titles'); for (const t of titles) console.log(t);
