#!/usr/bin/env node
/**
 * THE RENDERED CHECK (PLAIN MEASURE 1, unit 4). Reads the running pages in a browser and matches every visible line
 * to a row of the census, so that a sentence built at run time is not missed.
 *
 * Run from the repository root, with the suite's own local-data server up (the repository's e2e mode):
 *   npm run dev -- --mode e2e --port 5199 --strictPort      (in the background)
 *   node docs/chair/2026-12-13/nineteenth/plain-surface/census.mjs
 *   node docs/chair/2026-12-13/nineteenth/plain-surface/render-check.mjs http://localhost:5199
 *
 * Signed in by the suite's own means: the `settlement_mock_auth` key the e2e flows seed (flow-c). The browser is the
 * container's own; nothing here is committed config. Writes render-check.md and render-unmatched.tsv beside itself.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(path.resolve('package.json'));
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('@playwright/test')); }

const BASE = process.argv[2] || 'http://localhost:5199';
const OUT = path.dirname(new URL(import.meta.url).pathname);
const rows = JSON.parse(fs.readFileSync(path.join(OUT, 'census.json'), 'utf8'));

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

const results = [];
const unmatched = [];
const notReached = [];

async function readPage(page, label) {
  await page.waitForTimeout(1200);
  const text = await page.evaluate(() => document.body ? document.body.innerText : '');
  const titles = await page.evaluate(() => [...document.querySelectorAll('[title],[placeholder]')].flatMap(e => [e.getAttribute('title'), e.getAttribute('placeholder')]).filter(Boolean));
  const lines = [...new Set([...text.split('\n'), ...titles].map(l => l.trim()).filter(Boolean))];
  let hit = 0, miss = 0, triv = 0;
  for (const l of lines) {
    if (trivial(l)) { triv++; continue; }
    if (match(l)) hit++; else { miss++; unmatched.push([label, l]); }
  }
  results.push({ label, lines: lines.length, hit, miss, triv });
}

async function generateHere(page) {
  // the suite's own way: a size, then the primary call (flow-a / flow-c)
  const size = page.getByRole('button', { name: /^Village/i }).first();
  if (await size.count()) await size.click().catch(() => {});
  const cta = page.getByRole('button', { name: /^(Forge|Generate)/i }).first();
  if (!(await cta.count())) return false;
  await cta.click().catch(() => {});
  try { await page.waitForSelector('[role="tab"], [role="tablist"]', { timeout: 45000 }); return true; } catch { return false; }
}

async function readTabs(page, prefix) {
  const tabs = page.getByRole('tab');
  const n = Math.min(await tabs.count(), 40);
  for (let i = 0; i < n; i++) {
    const tab = tabs.nth(i);
    const name = ((await tab.innerText().catch(() => '')) || `tab${i}`).replace(/\s+/g, ' ').trim().slice(0, 30);
    try { await tab.click({ timeout: 3000 }); await readPage(page, `${prefix} tab:${name}`); } catch { notReached.push(`${prefix} tab:${name} (not clickable)`); }
  }
}

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || '/opt/pw-browsers/chromium', args: ['--headless', '--no-sandbox'] });
for (const signedIn of [false, true]) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  if (signedIn) await ctx.addInitScript(a => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch {} }, MOCK_FREE_AUTH);
  const page = await ctx.newPage();
  const who = signedIn ? 'IN' : 'OUT';
  for (const p of PAGES) {
    try { await page.goto(BASE + p, { waitUntil: 'domcontentloaded', timeout: 30000 }); await readPage(page, `${who} ${p}`); }
    catch (e) { notReached.push(`${who} ${p}: ${String(e.message).slice(0, 60)}`); }
  }
  // the auth dialog, signed out
  if (!signedIn) {
    try {
      await page.goto(BASE + '/create', { waitUntil: 'domcontentloaded' });
      const b = page.getByRole('button', { name: /^Sign[\s-]?In$/i }).first();
      await b.click({ timeout: 5000 }); await readPage(page, 'OUT dialog:sign-in');
      const reg = page.getByRole('button', { name: /create (an )?account|sign up|register/i }).first();
      if (await reg.count()) { await reg.click({ timeout: 3000 }).catch(() => {}); await readPage(page, 'OUT dialog:register'); }
    } catch { notReached.push('OUT dialog:sign-in'); }
  }
  // a settlement made, its dossier and its tabs (filled state)
  try {
    await page.goto(BASE + '/create', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    if (await generateHere(page)) { await readPage(page, `${who} /create made`); await readTabs(page, `${who} dossier`); }
    else notReached.push(`${who} /create made (the generate control was not found or no dossier came)`);
  } catch (e) { notReached.push(`${who} /create made: ${String(e.message).slice(0, 60)}`); }
  await ctx.close();
}
await browser.close();

const esc = s => String(s).replace(/\t/g, ' ').replace(/\u2014/g, '{long-dash}').replace(/\u2013/g, '{en-dash}');
fs.writeFileSync(path.join(OUT, 'render-unmatched.tsv'), 'state\tline\n' + unmatched.map(([a, b]) => `${esc(a)}\t${esc(b)}`).join('\n') + '\n');
let md = `# Rendered check (by render-check.mjs)\n\nBase: ${BASE}. Census rows: ${rows.length}.\n\n| state | lines | matched | unmatched | numbers only |\n|---|---|---|---|---|\n`;
for (const r of results) md += `| ${esc(r.label)} | ${r.lines} | ${r.hit} | ${r.miss} | ${r.triv} |\n`;
md += `\n## Not reached\n\n${notReached.map(n => '- ' + esc(n)).join('\n') || '- none'}\n`;
fs.writeFileSync(path.join(OUT, 'render-check.md'), md);
console.log(`states ${results.length}; unmatched ${unmatched.length}; not reached ${notReached.length}`);
