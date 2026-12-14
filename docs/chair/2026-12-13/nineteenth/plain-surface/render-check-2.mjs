#!/usr/bin/env node
/**
 * THE RENDERED CHECK, WIDENED (PLAIN MEASURE 3, unit 4): what `render-check.mjs` did not reach, read in a browser and
 * matched line by line to the census by the same rule (its matcher, copied unchanged).
 *
 * Run from the tree read, with the suite's own local-data server up (the repository's e2e mode):
 *   npm run dev -- --mode e2e --port 5199 --strictPort      (in the background, from the tree read)
 *   EX_CENSUS=<census.json of that tree> node docs/chair/2026-12-13/nineteenth/plain-surface/render-check-2.mjs \
 *     http://localhost:5199 <out dir>
 *
 * THE STATES: (1) A PHONE'S WIDTH (390 by 844, touch, the suite's phone size), signed out and signed in, on every page
 * `render-check.mjs` reads, then a settlement forged and every group and tab of its dossier pressed; (2) THE SAVE
 * FLOW, as flow-c drives it (signed in by the suite's own mock key, a village forged, "Save to Library"), then the
 * library with that entry, the saved settlement's page (`/settlements/:id`) with every group and tab pressed, at a
 * desk's width; (3) THE ACCOUNT'S INNER PAGES, every tab of `/account` pressed, signed in; (4) THE TOASTS AND LIVE
 * NOTICES: every text added under a status, alert or live region, or a toast's container, through the whole run, by
 * an observer set before each page loads. Writes `render-check-2.md` and `render-unmatched-2.tsv` beside itself.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(path.resolve('package.json'));
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('@playwright/test')); }

const BASE = process.argv[2] || 'http://localhost:5199';
const HERE = path.dirname(new URL(import.meta.url).pathname);
const rows = JSON.parse(fs.readFileSync(process.env.EX_CENSUS || path.join(HERE, 'census.json'), 'utf8'));

const norm = s => s.replace(/\{long-dash\}/g, '\u2014').replace(/\{en-dash\}/g, '\u2013').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().toLowerCase();
const exact = new Map();
const templates = [];
for (const r of rows) {
  const t = norm(r.text);
  if (!t) continue;
  if (t.includes('{·}') || /\{\w+\}/.test(t)) {
    const parts = t.split(/\{·\}|\{\w+\}/).map(p => p.replace(/[.*+?^$()|[\]\\]/g, '\\$&'));
    if (parts.join('').replace(/\W/g, '').length >= 4) templates.push([new RegExp('^' + parts.join('.{0,80}?') + '$'), r]);
  } else if (!exact.has(t)) exact.set(t, r);
}
const pieces = [...exact.keys()].filter(k => k.length >= 12);
function match(line) {
  const t = norm(line);
  if (exact.has(t)) return exact.get(t);
  for (const [re, r] of templates) if (re.test(t)) return r;
  // a line built of several runs: every piece of 12 letters or more that it holds is a row
  const held = pieces.filter(p => t.includes(p));
  if (held.length && held.join(' ').length >= t.length * 0.6) return exact.get(held[0]);
  // a row cut short on the page (a clamp) or a row whose end is built
  const pre = pieces.find(p => p.startsWith(t) && t.length >= 20) || pieces.find(p => t.startsWith(p) && p.length >= t.length * 0.6);
  return pre ? exact.get(pre) : null;
}
const trivial = l => !/[A-Za-z]{2,}/.test(l) || /^[\d\s.,:%+\-\u2013\u2014/()#×·$€£]+$/.test(l);


const MOCK_FREE_AUTH = { user: { id: 'mock-free-e2e', email: 'wanderer@example.test', user_metadata: {} }, session: { access_token: 'mock-token' }, tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true };
const PAGES = ['/', '/home', '/create', '/pricing', '/about', '/about/guide', '/about/what-this-is', '/how-to', '/roadmap', '/compendium', '/gallery', '/settlements', '/account', '/signin', '/register', '/reset-password', '/set-new-password', '/verify-email', '/confirm-email', '/terms', '/privacy', '/refunds', '/founders', '/first-hundred', '/covenant', '/bounty', '/compare', '/compare/chatgpt', '/compare/kanka', '/compare/worldographer', '/screen', '/workshop', '/realm', '/map', '/admin', '/no-such-page-xyz'];

const results = []; const unmatched = []; const notReached = []; const toasts = new Map();
const OBSERVE = () => {
  window.__notices = [];
  const sel = '[role="status"],[role="alert"],[aria-live],[class*="toast" i],[data-sonner-toast],[data-toast]';
  const take = (n) => { const el = n.nodeType === 1 ? n : n.parentElement; if (!el) return; const host = el.closest(sel); if (!host) return; const t = (host.innerText || host.textContent || '').trim(); if (t) window.__notices.push(t); };
  new MutationObserver((ms) => { for (const m of ms) { for (const n of m.addedNodes) take(n); if (m.type === 'characterData') take(m.target); } })
    .observe(document, { childList: true, subtree: true, characterData: true });
};
async function readPage(page, label) {
  await page.waitForTimeout(1200);
  const text = await page.evaluate(() => document.body ? document.body.innerText : '');
  const titles = await page.evaluate(() => [...document.querySelectorAll('[title],[placeholder],[aria-label]')].flatMap(e => [e.getAttribute('title'), e.getAttribute('placeholder')]).filter(Boolean));
  const lines = [...new Set([...text.split('\n'), ...titles].map(l => l.trim()).filter(Boolean))];
  let hit = 0, miss = 0, triv = 0;
  for (const l of lines) { if (trivial(l)) { triv++; continue; } if (match(l)) hit++; else { miss++; unmatched.push([label, l]); } }
  results.push({ label, lines: lines.length, hit, miss, triv });
  const notes = await page.evaluate(() => { const n = window.__notices || []; window.__notices = []; return n; }).catch(() => []);
  for (const raw of notes) for (const l of raw.split('\n').map(x => x.trim()).filter(Boolean)) { const k = l; if (!toasts.has(k)) toasts.set(k, { label, hit: !!match(l) || trivial(l) }); }
}
async function forge(page) {
  const hero = page.locator('section[aria-label*="generator"]').first();
  const scope = (await hero.count()) ? hero : page;
  const size = scope.locator('button[data-settlement-size="village"]').first();
  if (await size.count()) await size.click().catch(() => {});
  const cta = scope.getByRole('button', { name: /Generate a|Forge a|Begin a settlement/i }).first();
  if (!(await cta.count())) return false;
  await cta.click().catch(() => {});
  try { await page.waitForSelector('[role="tab"]', { timeout: 45000 }); return true; } catch { return false; }
}
/** Every group of the dossier's group strip, then every tab of its strip (a phone's tab strip included). */
async function readDossier(page, prefix) {
  const lists = page.locator('[role="tablist"]');
  const nLists = await lists.count();
  const groups = nLists > 1 ? await lists.nth(0).locator('[role="tab"]').allInnerTexts() : [''];
  for (const g of groups) {
    if (g) { try { await lists.nth(0).getByRole('tab', { name: g.trim(), exact: true }).first().click({ timeout: 3000 }); } catch { notReached.push(`${prefix} group:${g.trim()} (not clickable)`); continue; } }
    const strip = page.locator('[role="tablist"]').last();
    const subs = await strip.locator('[role="tab"]').allInnerTexts();
    for (const sname of subs) {
      const name = sname.replace(/\s+/g, ' ').trim();
      try { await strip.getByRole('tab', { name, exact: true }).first().click({ timeout: 3000 }); await readPage(page, `${prefix} ${g.trim() ? g.trim() + '/' : ''}${name}`); }
      catch { notReached.push(`${prefix} tab:${g.trim()}/${name} (not clickable)`); }
    }
  }
}
async function readTabsOf(page, prefix) {
  const tabs = page.getByRole('tab'); const n = Math.min(await tabs.count(), 40);
  for (let i = 0; i < n; i++) { const t = tabs.nth(i); const name = ((await t.innerText().catch(() => '')) || `tab${i}`).replace(/\s+/g, ' ').trim().slice(0, 30); try { await t.click({ timeout: 3000 }); await readPage(page, `${prefix} tab:${name}`); } catch { notReached.push(`${prefix} tab:${name} (not clickable)`); } }
}

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || '/opt/pw-browsers/chromium', args: ['--headless', '--no-sandbox'] });
// (1) a phone's width
for (const signedIn of [false, true]) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.addInitScript(OBSERVE);
  if (signedIn) await ctx.addInitScript(a => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch {} }, MOCK_FREE_AUTH);
  const page = await ctx.newPage(); const who = `PHONE ${signedIn ? 'IN' : 'OUT'}`;
  for (const p of PAGES) { try { await page.goto(BASE + p, { waitUntil: 'domcontentloaded', timeout: 30000 }); await readPage(page, `${who} ${p}`); } catch (e) { notReached.push(`${who} ${p}: ${String(e.message).slice(0, 60)}`); } }
  try { await page.goto(BASE + '/create', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(1500); if (await forge(page)) { await readPage(page, `${who} /create made`); await readDossier(page, `${who} dossier`); } else notReached.push(`${who} /create made (no dossier came)`); } catch (e) { notReached.push(`${who} /create made: ${String(e.message).slice(0, 60)}`); }
  await ctx.close();
}
// (2) the save flow, the library with an entry, the saved settlement's page; (3) the account's inner pages
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(OBSERVE);
  await ctx.addInitScript(a => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch {} }, MOCK_FREE_AUTH);
  const page = await ctx.newPage();
  try {
    await page.goto(BASE + '/create', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(1500);
    if (!(await forge(page))) throw new Error('no dossier came');
    const save = page.getByRole('button', { name: /^Save to Library$/ }).first();
    await save.click({ timeout: 15000 });
    await page.getByRole('button', { name: /Saved to Library/ }).first().waitFor({ timeout: 10000 });
    await readPage(page, 'DESK IN /create saved');
    const saved = await page.evaluate(() => { const a = JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]'); return a[0] ? String(a[0].id) : null; });
    await page.goto(BASE + '/settlements', { waitUntil: 'domcontentloaded' }); await readPage(page, 'DESK IN /settlements with an entry');
    if (saved) { await page.goto(BASE + `/settlements/${encodeURIComponent(saved)}`, { waitUntil: 'domcontentloaded' }); await page.waitForSelector('[role="tab"]', { timeout: 20000 }); await readPage(page, 'DESK IN /settlements/:id'); await readDossier(page, 'DESK IN saved'); }
    else notReached.push('DESK IN /settlements/:id (no saved id)');
  } catch (e) { notReached.push(`DESK IN save flow: ${String(e.message).slice(0, 80)}`); }
  try { await page.goto(BASE + '/account', { waitUntil: 'domcontentloaded' }); await readPage(page, 'DESK IN /account'); await readTabsOf(page, 'DESK IN /account'); } catch (e) { notReached.push(`DESK IN /account tabs: ${String(e.message).slice(0, 60)}`); }
  await ctx.close();
}
await browser.close();

const esc = s => String(s).replace(/\t/g, ' ').replace(/\u2014/g, '{long-dash}').replace(/\u2013/g, '{en-dash}');
fs.writeFileSync(path.join(HERE, 'render-unmatched-2.tsv'), 'state\tline\n' + unmatched.map(([a, b]) => `${esc(a)}\t${esc(b)}`).join('\n') + '\n');
let md = `# Rendered check, widened (by render-check-2.mjs)\n\nBase: ${BASE}. Census rows: ${rows.length}.\n\n| state | lines | matched | unmatched | numbers only |\n|---|---|---|---|---|\n`;
for (const r of results) md += `| ${esc(r.label)} | ${r.lines} | ${r.hit} | ${r.miss} | ${r.triv} |\n`;
md += `\n## Toasts and live notices seen (${toasts.size} distinct)\n\n${[...toasts].map(([t, x]) => `- ${x.hit ? '' : 'UNMATCHED: '}"${esc(t)}" (${esc(x.label)})`).join('\n') || '- none'}\n`;
md += `\n## Not reached\n\n${notReached.map(n => '- ' + esc(n)).join('\n') || '- none'}\n`;
fs.writeFileSync(path.join(HERE, 'render-check-2.md'), md);
console.log(`states ${results.length}; unmatched ${unmatched.length}; toasts ${toasts.size}; not reached ${notReached.length}`);
