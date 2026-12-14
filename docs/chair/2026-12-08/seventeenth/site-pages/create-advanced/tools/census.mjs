#!/usr/bin/env node
// census.mjs: table (ii), the census of Advanced's controls as the built product renders them. SITE-PAGE CREATE M2.
//
//   node census.mjs --base http://localhost:4181 --who anon|free|premium|staff --width 1440|390 [--out dir] [--label x]
//
// Reaches Advanced as a visitor does: signed in, the "Advanced" mode card on the Create landing; signed out, "Forge a
// town" and then "Advanced" in the "Or start a new settlement" picker under the dossier (no confirm for a visitor).
// Accounts are the study's mock accounts (localStorage settlement_mock_auth, the local build without a server).
// Walks the form (from the mode switch to the line under the forge button) in DOM order and records every heading,
// every fold's toggle and every control: its label, its kind, its choices in order, its value, disabled or not.
// Takes the walk twice: every fold closed (as it opens) and every fold open (each aria-expanded=false toggle in the
// form pressed until none is left). Counts the service rows. The page's height over the viewport's, both ways.
import { writeFileSync, mkdirSync } from 'node:fs';
import { chromium, openPage, args } from '../../../site-ground/tools/lib/open.mjs';

const a = args(process.argv.slice(2), { base: 'http://localhost:4181', who: 'free', width: 1440, out: '.' });
const ACC = (tier, role = 'user') => ({ user: { id: `mock-house-${tier}-${role}`, email: 'gm@example.test', user_metadata: {} }, session: { access_token: 'mock-token' }, tier, role, displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true });
const WHO = { free: ACC('free'), premium: ACC('premium'), staff: ACC('free', 'admin') };
if (!WHO[a.who]) { console.error('who: free | premium | staff'); process.exit(2); }
const browser = await chromium.launch();
const phone = +a.width < 600;
// The context as lib/open.mjs makes it, with the account written before the first script runs.
const c2 = await browser.newContext({ viewport: { width: +a.width, height: phone ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB', isMobile: phone, hasTouch: phone });
if (WHO[a.who]) await c2.addInitScript((au) => { if (sessionStorage.getItem('__i')) return; sessionStorage.setItem('__i', '1'); localStorage.clear(); localStorage.setItem('settlement_mock_auth', JSON.stringify(au)); }, WHO[a.who]);
const p = await c2.newPage();
const outside = [];
await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => { outside.push(r.request().url()); return r.abort(); });
await p.goto(a.base + '/create', { waitUntil: 'domcontentloaded', timeout: 45000 });
try { await p.waitForSelector('[data-sf-route-loading]', { state: 'detached', timeout: 15000 }); } catch { /* none */ }
await p.waitForTimeout(2000);
await p.getByRole('button', { name: /^Advanced/ }).first().click({ timeout: 15000 });
await p.waitForSelector('[data-testid=layered-configuration-panel]', { timeout: 15000 });
// Signed out: the Create landing offers a visitor no mode card and the account menu has no sign-out, so this tool
// does not reach a visitor's form; STATE gives that state from the source (LayeredConfigurationPanel.jsx:132-147).
await p.waitForTimeout(1500);

const walk = () => p.evaluate(() => {
  const panel = document.querySelector('[data-testid=layered-configuration-panel]');
  // The form's column: the config stage's flex column (the panel's nearest ancestor holding the forge button).
  let col = panel; while (col && !Array.from(col.querySelectorAll('button')).some((b) => /Forge a draft|Forging/.test(b.innerText))) col = col.parentElement;
  const vis = (e) => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden'; };
  const lab = (e) => {
    const al = e.getAttribute('aria-label'); if (al) return al.trim();
    const lb = e.getAttribute('aria-labelledby'); if (lb) return lb.split(/\s+/).map((id) => document.getElementById(id)?.innerText || '').join(' ').trim();
    if (e.labels && e.labels[0]) return e.labels[0].innerText.replace(/\s+/g, ' ').trim();
    if (e.tagName === 'BUTTON') return e.innerText.replace(/\s+/g, ' ').trim();
    return e.getAttribute('placeholder') || e.getAttribute('name') || '';
  };
  const out = [];
  const nodes = col.querySelectorAll('h1,h2,h3,h4,h5,h6,[data-testid$="-band"] > span:first-child,input,select,textarea,button,[role=radio],[role=switch],[role=checkbox],[role=slider],[role=tab]');
  for (const e of nodes) {
    if (!vis(e)) continue;
    const t = e.tagName.toLowerCase();
    if (/^h\d$/.test(t) || t === 'span') { out.push({ k: 'head', tag: t, text: e.innerText.replace(/\s+/g, ' ').trim() }); continue; }
    const r = { k: 'ctl', label: lab(e), kind: t === 'input' ? `input:${e.type}` : (e.getAttribute('role') ? `${t}[role=${e.getAttribute('role')}]` : t), disabled: !!e.disabled || e.closest('fieldset[disabled]') != null };
    if (e.hasAttribute('aria-expanded')) { r.kind = 'fold'; r.open = e.getAttribute('aria-expanded') === 'true'; }
    if (e.hasAttribute('aria-pressed')) r.pressed = e.getAttribute('aria-pressed') === 'true';
    if (e.getAttribute('aria-checked') != null) r.checked = e.getAttribute('aria-checked') === 'true';
    if (t === 'select') { r.choices = Array.from(e.options).map((o) => (o.disabled ? '[x] ' : '') + o.text.trim()); r.value = e.options[e.selectedIndex]?.text.trim(); }
    else if (t === 'input') { r.value = e.type === 'checkbox' || e.type === 'radio' ? e.checked : e.value; if (e.type === 'range') { r.min = e.min; r.max = e.max; r.vt = e.getAttribute('aria-valuetext'); } }
    if (!r.label || /^Help:/.test(r.label)) r.near = (e.closest('label,div')?.parentElement?.innerText || '').split('\n')[0].trim().slice(0, 60);
    out.push(r);
  }
  const svc = document.querySelector('[data-section-id=services]');
  return { text: col.innerText.split('\n').map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean), items: out, screens: +(document.documentElement.scrollHeight / innerHeight).toFixed(2), serviceRows: svc ? svc.querySelectorAll('[data-testid^=service-row], tr, [data-service-key], [data-service]').length : null, colWidth: Math.round(col.getBoundingClientRect().width), colLeft: Math.round(col.getBoundingClientRect().left) };
});

const closed = await walk();
// Open every fold in the form, outermost first, until none is left closed (a bounded loop).
for (let i = 0; i < 400; i++) {
  const n = await p.evaluate(() => {
    const panel = document.querySelector('[data-testid=layered-configuration-panel]');
    let col = panel; while (col && !Array.from(col.querySelectorAll('button')).some((b) => /Forge a draft|Forging/.test(b.innerText))) col = col.parentElement;
    const b = Array.from(col.querySelectorAll('[aria-expanded=false]')).find((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && !e.disabled && !e.closest('fieldset[disabled]'); });
    if (!b) return 0; b.click(); return 1;
  });
  if (!n) break;
  await p.waitForTimeout(120);
}
await p.waitForTimeout(800);
const open = await walk();
const label = a.label || `${a.who}-${a.width}`;
mkdirSync(a.out, { recursive: true });
writeFileSync(`${a.out}/census-${label}.json`, JSON.stringify({ who: a.who, width: +a.width, outside: outside.length, closed, open }, null, 1));
console.log(JSON.stringify({ label, closedItems: closed.items.length, openItems: open.items.length, screensClosed: closed.screens, screensOpen: open.screens, col: [closed.colLeft, closed.colWidth], outside: outside.length }));
await browser.close();
