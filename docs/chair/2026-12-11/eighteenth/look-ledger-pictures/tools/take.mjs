/**
 * take.mjs (LOOK LEDGER PICTURES 1): the panes and the figures. For each pane: the same town, width, audience and fold
 * states on both sides. Whole tabs: the tab's own panel (#sf-panel-<tab>) taken whole with the site's fixed frame hidden
 * (header, rail, footer), at device scale 1. Cuts: one section found by its head's words on both sides, at scale 2.
 * Writes panes into <out>/_panes, spec.json for compose.py, and figures.json / keys.json into <out>.
 *   node take.mjs <out>
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, serveAll, openTab, WIDTHS, S } from './ledgerApp.mjs';
const OUT = process.argv[2]; const P = join(OUT, '_panes'); mkdirSync(P, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.HP_CHROMIUM || '/opt/pw-browsers/chromium' });
const servers = await serveAll();
const SIDES = ['live', 'twin'];
const T = { A: join(S, 'town.json'), B: join(S, 'town2.json'), C: join(S, 'town3.json') };
const fs = await import('node:fs'); const townOf = (k) => JSON.parse(fs.readFileSync(T[k], 'utf8'));
const spec = []; const figures = {}; const keys = {};

const HELPERS = `(() => {
  window.__panel = () => document.querySelector('[role=tabpanel][id^="sf-panel-"]');
  window.__col = () => { const p = window.__panel(); return p.querySelector('.lk-ledger-page') || p.firstElementChild; };
  window.__norm = (t) => t.replace(/\\s+/g, ' ').trim();
  window.__section = (re) => { const col = window.__col(); const rx = new RegExp(re, 'i');
    let head = null; for (const el of col.querySelectorAll('button, summary, h2, h3, h4, span, p, div')) { if (rx.test(window.__norm(el.textContent)) && el.getBoundingClientRect().height > 0) { head = el; break; } }
    if (!head) return null; let el = head; while (el.parentElement && el.parentElement !== col) el = el.parentElement; return el; };
  window.__rect = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; };
  window.__lines = (el) => { const rows = new Map(); const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const base = el.getBoundingClientRect().left;
    while (w.nextNode()) { const n = w.currentNode; if (!n.textContent.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(n);
      for (const r of rg.getClientRects()) { if (r.width < 1) continue; const k = Math.round(r.top); const cur = rows.get(k); if (!cur || r.left < cur.left) rows.set(k, { top: k, left: r.left, text: n.textContent.trim().slice(0, 24) }); } }
    return [...rows.values()].sort((a, b) => a.top - b.top).map((r) => ({ top: r.top, startsPx: +(r.left - base).toFixed(1), text: r.text })); };
  window.__hideFixed = () => { for (const e of document.querySelectorAll('body *')) { const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') e.style.visibility = 'hidden'; } };
})()`;
async function open(tab, audience, wname, dsf, town = 'A') {
  const o = {};
  for (const side of SIDES) { o[side] = await openTab(browser, servers, side, audience, WIDTHS[wname], { dsf, tab, st: townOf(town) }); await o[side].page.evaluate(HELPERS); }
  return o;
}
const closeAll = async (o) => { for (const s of SIDES) await o[s].context.close(); };
async function shotSection(page, re, file, pad = 12, extraBelow = 0) {
  const r = await page.evaluate((re) => { window.__hideFixed(); const s = window.__section(re); return s ? window.__rect(s) : null; }, re);
  if (!r) return null;
  const vp = page.viewportSize();
  await page.screenshot({ path: file, fullPage: true, clip: { x: Math.max(0, r.x - pad), y: Math.max(0, r.y - pad), width: Math.min(vp.width - Math.max(0, r.x - pad), r.w + 2 * pad), height: r.h + 2 * pad + extraBelow } });
  return file;
}
const BEFORE_HELP = true;
const name = (tab, aud, w) => `${tab}, the ${aud === 'owner' ? "owner's page" : "players' page (the party link)"}, ${WIDTHS[w].width} x ${WIDTHS[w].height}`;

// ── 1. THE WHOLE TABS, head to foot, town A ──
let n = 0;
for (const tab of ['Economics', 'Resources']) for (const aud of ['owner', 'players']) for (const w of ['desk', 'phone']) {
  const o = await open(tab, aud, w, 1); const row = { title: 'The whole tab, from its head to its foot, as it stands at first paint (every fold as each side opens it)', part: 7000 };
  for (const side of SIDES) {
    const { page } = o[side];
    const sideways = await page.evaluate(() => { scrollTo(200, 0); const x = scrollX; scrollTo(0, 0); return x; });
    figures[`whole-${tab}-${aud}-${w}-${side}`] = { ...(await page.evaluate(() => ({ tab: Math.round(window.__panel().getBoundingClientRect().height), page: document.documentElement.scrollHeight }))), sidewaysScrollPx: sideways };
    await page.evaluate(() => window.__hideFixed());
    const f = join(P, `whole-${tab}-${aud}-${w}-${side}.png`);
    await page.locator('[role=tabpanel][id^="sf-panel-"]').screenshot({ path: f }); row[side] = f;
  }
  n += 1; spec.push({ out: join(OUT, `${String(n).padStart(2, '0')}-${tab.toLowerCase()}-${aud}-${WIDTHS[w].width}.png`), title: `${name(tab, aud, w)}: town A (Khanpur). The site's fixed frame (header, rail, footer) is hidden in this picture only.`, rows: [row], split: true });
  await closeAll(o);
}

// ── 2. THE CUTS (scale 2) ──
const cut = async (id, title, rowsSpec) => { n += 1; spec.push({ out: join(OUT, `${String(n).padStart(2, '0')}-cut-${id}.png`), title, rows: rowsSpec, scale: 2 }); };
async function sectionPair(o, re, tag, extraBelow = 0) { const r = {}; for (const side of SIDES) r[side] = await shotSection(o[side].page, re, join(P, `${tag}-${side}.png`), 12, extraBelow); return r; }
async function linesPair(o, re) { const r = {}; for (const side of SIDES) r[side] = await o[side].page.evaluate((re) => { const s = window.__section(re); return s ? window.__lines(s) : null; }, re); return r; }

// 2a. Economics, owner, town A: the account, the trade roll and key, the food figures, both widths
for (const [re, id, t] of [['^Income Sources', 'account', 'An account with its rows and its total: Income sources'], ['^Trade Profile', 'trade', 'A roll of names that wraps on a phone, and the key of marks: Trade profile (where each wrapped row starts is in figures.json)'], ['^Food Security', 'food', 'A column of figures: Food security']]) {
  const rows = [];
  for (const w of ['desk', 'phone']) {
    const o = await open('Economics', 'owner', w, 2);
    const pr = await sectionPair(o, re, `${id}-${w}`); rows.push({ title: `${WIDTHS[w].width} x ${WIDTHS[w].height}, the owner's page`, ...pr });
    figures[`lines-${id}-${w}`] = await linesPair(o, re);
    if (id === 'food' || id === 'account') figures[`figs-${id}-${w}`] = await Promise.all(SIDES.map((s) => o[s].page.evaluate((re) => { const sec = window.__section(re); const out = [];
      for (const el of sec.querySelectorAll('*')) { const t = el.textContent.trim(); if (el.children.length === 0 && /^\d[\d,]*%?$/.test(t)) { const r = el.getBoundingClientRect(); out.push({ t, right: +r.right.toFixed(1), clipped: el.scrollWidth > el.clientWidth + 1 }); } }
      return out; }, re)));
    await closeAll(o);
  }
  await cut(`economics-${id}`, `Economics, town A (Khanpur), owner's page. ${t}`, rows);
}
// 2b. the largest figure a row holds, at 390: town C's food
{ const o = await open('Economics', 'owner', 'phone', 2, 'C'); const pr = await sectionPair(o, '^Food Security', 'food-C');
  figures['figs-food-C-phone'] = await Promise.all(SIDES.map((s) => o[s].page.evaluate(() => { const sec = window.__section('^Food Security'); const out = []; for (const el of sec.querySelectorAll('*')) { const t = el.textContent.trim(); if (el.children.length === 0 && /^\d[\d,]*$/.test(t)) { const r = el.getBoundingClientRect(); out.push({ t, left: +r.left.toFixed(1), right: +r.right.toFixed(1), clipped: el.scrollWidth > el.clientWidth + 1, overflowsWindow: r.right > innerWidth }); } } return out; })));
  await closeAll(o); await cut('largest-figure-390', "The largest figure a row holds, at 390 x 844: Food security in town C (Qal'atchowk, a metropolis of 152,219), owner's page", [{ title: '390 x 844', ...pr }]); }
// 2c. a flow card in trouble (clerk's word, the card's colour read from the page), and the "?" closed and open
{ const rows = []; const help = [];
  for (const w of ['desk', 'phone']) {
    const o = await open('Economics', 'owner', w, 2); const pr = {}; const hp = {};
    for (const side of SIDES) {
      const { page } = o[side];
      const r = await page.evaluate((side) => { const sec = window.__section('^Economic Flows');
        let card = null; for (const el of sec.querySelectorAll(side === 'twin' ? '.lk-entry' : '*')) { if (/Impaired/.test(el.textContent) && el.getBoundingClientRect().height > 40 && el.getBoundingClientRect().height < 400) card = el; }
        if (side === 'live') { let el = card; while (el && el.parentElement && el.parentElement.getBoundingClientRect().height < 400) el = el.parentElement; card = el; }
        const cs = getComputedStyle(card); const word = [...card.querySelectorAll('*')].find((e) => e.children.length === 0 && /^Impaired$/i.test(e.textContent.trim()));
        return { rect: window.__rect(card), colours: { borderLeft: `${cs.borderLeftWidth} ${cs.borderLeftColor}`, background: cs.backgroundColor, word: word ? getComputedStyle(word).color : null, wordBg: word ? getComputedStyle(word).backgroundColor : null } }; }, side);
      figures[`flowcard-${w}-${side}`] = r.colours;
      const hidden = await page.evaluate(() => { const h = []; for (const e of document.querySelectorAll('body *')) { const p = getComputedStyle(e).position; if ((p === 'fixed' || p === 'sticky') && e.style.visibility !== 'hidden') { e.style.visibility = 'hidden'; h.push(e); } } window.__hid = h; return h.length; });
      const f = join(P, `flowcard-${w}-${side}.png`); await page.screenshot({ path: f, fullPage: true, clip: { x: Math.max(0, r.rect.x - 10), y: r.rect.y - 10, width: Math.min(page.viewportSize().width, r.rect.w + 20), height: r.rect.h + 20 } }); pr[side] = f;
      await page.evaluate(() => { for (const e of window.__hid || []) e.style.visibility = ''; });
      // the "?" of Economic flows: at rest, then pressed
      const q = side === 'twin' ? page.locator('.lk-pill__press').first() : page.locator('[role=tabpanel] button', { hasText: /^\?$/ }).first();
      await q.scrollIntoViewIfNeeded(); await page.evaluate(() => scrollBy(0, -120));
      const qb = await q.boundingBox(); const top = await page.evaluate(() => scrollY);
      const clip = { x: 0, y: Math.max(0, qb.y - 40), width: page.viewportSize().width, height: 340 };
      const f0 = join(P, `help-${w}-${side}-rest.png`); await page.screenshot({ path: f0, clip });
      await q.click(); await page.waitForTimeout(300);
      const tip = await page.evaluate(() => { const cands = [...document.querySelectorAll('[role=tooltip], .lk-pill__tip, [class*="tooltip"], [class*="Tooltip"]')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; });
        const t = cands[cands.length - 1]; if (!t) return null; const r = t.getBoundingClientRect();
        const pts = [[r.left + 4, r.top + 4], [r.right - 4, r.top + 4], [r.left + 4, r.bottom - 4], [r.right - 4, r.bottom - 4], [(r.left + r.right) / 2, (r.top + r.bottom) / 2]];
        const covered = pts.filter(([x, y]) => { if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return true; const e = document.elementFromPoint(x, y); return !(e && (t === e || t.contains(e))); }).length;
        return { left: +r.left.toFixed(1), right: +r.right.toFixed(1), top: +r.top.toFixed(1), bottom: +r.bottom.toFixed(1), insideWindow: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, pointsCoveredOrOutside: covered, words: t.textContent.trim().slice(0, 80) }; });
      figures[`help-${w}-${side}`] = { pressed: tip };
      const f1 = join(P, `help-${w}-${side}-open.png`); await page.screenshot({ path: f1, clip }); hp[side] = [f0, f1];
    }
    rows.push({ title: `${WIDTHS[w].width} x ${WIDTHS[w].height}: a flow card that is impaired, with its clerk's word`, ...pr });
    help.push({ title: `${WIDTHS[w].width} x ${WIDTHS[w].height}: the "?" beside "Economic flows", at rest`, live: hp.live[0], twin: hp.twin[0] }, { title: `${WIDTHS[w].width} x ${WIDTHS[w].height}: the same "?" after one press (a click), and what it opens`, live: hp.live[1], twin: hp.twin[1] });
    await closeAll(o);
  }
  await cut('economics-flow-card', 'Economics, town A, owner\'s page: a flow card in trouble (the card\'s colours, as read from the page, are in figures.json)', rows);
  await cut('economics-help', 'Economics, town A, owner\'s page: the "?" and what it opens (where it lies on the screen is in figures.json)', help);
}
// 2d. Resources, owner, town A: the cards and the rolls; the fold shut and open
{ const rows = []; const fold = [];
  for (const w of ['desk', 'phone']) {
    const o = await open('Resources', 'owner', w, 2);
    rows.push({ title: `${WIDTHS[w].width} x ${WIDTHS[w].height}: Resource exploitation (the cards and their words)`, ...(await sectionPair(o, '^Resource Exploitation', `rx-${w}`)) });
    rows.push({ title: `${WIDTHS[w].width} x ${WIDTHS[w].height}: Nearby resources (the rolls; where each row starts is in figures.json)`, ...(await sectionPair(o, '^Nearby Resources', `rn-${w}`)) });
    figures[`lines-nearby-${w}`] = await linesPair(o, '^Nearby Resources');
    fold.push({ title: `${WIDTHS[w].width} x ${WIDTHS[w].height}: "Export potential" shut, as both sides draw it at first paint`, ...(await sectionPair(o, '^Export Potential', `fold-${w}-shut`)) });
    for (const side of SIDES) await o[side].page.evaluate(() => { const s = window.__section('^Export Potential'); (s.querySelector('summary, button[aria-expanded]')).click(); });
    await o.live.page.waitForTimeout(300);
    fold.push({ title: `${WIDTHS[w].width} x ${WIDTHS[w].height}: the same fold after one press on its head`, ...(await sectionPair(o, '^Export Potential', `fold-${w}-open`)) });
    await closeAll(o);
  }
  await cut('resources-cards-and-rolls', 'Resources, town A (Khanpur), owner\'s page: the cards and the rolls', rows);
  await cut('resources-fold', 'Resources, town A, owner\'s page: a fold shut and open', fold);
}
// 2e. town B: trade stopped (Economics' trade profile) and the failed card (Resources), both widths
{ const rows = [];
  for (const w of ['desk', 'phone']) {
    const o = await open('Economics', 'owner', w, 2, 'B'); rows.push({ title: `${WIDTHS[w].width} x ${WIDTHS[w].height}, Economics: the Trade profile of a town whose trade has stopped`, ...(await sectionPair(o, '^Trade Profile', `tradeB-${w}`)) }); await closeAll(o);
    const r = await open('Resources', 'owner', w, 2, 'B'); rows.push({ title: `${WIDTHS[w].width} x ${WIDTHS[w].height}, Resources: the cards, one of them failed this year`, ...(await sectionPair(r, '^Resource Exploitation', `rxB-${w}`)) });
    for (const side of SIDES) figures[`failed-${w}-${side}`] = await r[side].page.evaluate(() => { const sec = window.__section('^Resource Exploitation'); const word = [...sec.querySelectorAll('*')].find((e) => e.children.length === 0 && /failed this year/i.test(e.textContent)); if (!word) return null;
      let card = word; while (card.parentElement && card.parentElement !== sec && card.parentElement.getBoundingClientRect().height < 200) card = card.parentElement; const cs = getComputedStyle(card); const ws = getComputedStyle(word);
      return { word: word.textContent.trim(), wordColour: ws.color, wordBg: ws.backgroundColor, cardBorderLeft: `${cs.borderLeftWidth} ${cs.borderLeftStyle} ${cs.borderLeftColor}`, cardBorder: `${cs.borderTopWidth} ${cs.borderTopColor}`, cardBg: cs.backgroundColor }; });
    await closeAll(r);
  }
  await cut('town-b-trade-stopped-and-failed', 'Town B (Collemonte, a city of 12,364 under a siege and a famine), owner\'s page: trade stopped, and a failed card', rows);
}

// ── 3. THE KEYBOARD'S CONTROLS (E-38 point 4), 1440, town A, within the tab's panel ──
for (const tab of ['Economics', 'Resources']) for (const aud of ['owner', 'players']) {
  const o = await open(tab, aud, 'desk', 1); const lists = {};
  for (const side of SIDES) lists[side] = await o[side].page.evaluate(() => { const p = window.__panel();
    return [...p.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex]')].filter((e) => !e.disabled && e.tabIndex >= 0 && e.getClientRects().length > 0)
      .map((e) => `${e.getAttribute('role') || ({ A: 'link', BUTTON: 'button', SUMMARY: 'summary', INPUT: 'textbox', SELECT: 'combobox' }[e.tagName] || e.tagName.toLowerCase())}: ${(e.getAttribute('aria-label') || e.textContent).replace(/\s+/g, ' ').trim().slice(0, 60)}${e.hasAttribute('aria-pressed') ? ` [pressed=${e.getAttribute('aria-pressed')}]` : ''}${e.hasAttribute('aria-expanded') ? ` [expanded=${e.getAttribute('aria-expanded')}]` : ''}`); });
  // presses: Enter on the first fold head, and Enter on the "?" (where one is), each read back
  const press = {};
  for (const side of SIDES) { const { page } = o[side];
    press[side] = await page.evaluate(() => { const p = window.__panel(); const h = p.querySelector('summary, button[aria-expanded]'); return h ? { head: h.textContent.trim().slice(0, 30), before: h.tagName === 'SUMMARY' ? h.parentElement.open : h.getAttribute('aria-expanded') } : null; });
    if (press[side]) { await page.locator('[role=tabpanel] summary, [role=tabpanel] button[aria-expanded]').first().focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
      press[side].afterEnter = await page.evaluate(() => { const h = window.__panel().querySelector('summary, button[aria-expanded]'); return h.tagName === 'SUMMARY' ? h.parentElement.open : h.getAttribute('aria-expanded'); }); }
    const q = side === 'twin' ? page.locator('.lk-pill__press') : page.locator('[role=tabpanel] button', { hasText: /^\?$/ });
    if (await q.count()) { await q.first().focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(200); press[side].helpAfterEnter = await page.evaluate(() => [...document.querySelectorAll('[role=tooltip], .lk-pill__tip')].some((t) => t.getBoundingClientRect().width > 0 && getComputedStyle(t).visibility !== 'hidden'));
      await page.keyboard.press('Escape'); await page.waitForTimeout(150); press[side].helpAfterEscape = await page.evaluate(() => [...document.querySelectorAll('[role=tooltip], .lk-pill__tip')].some((t) => t.getBoundingClientRect().width > 0 && getComputedStyle(t).visibility !== 'hidden')); }
  }
  keys[`${tab}-${aud}`] = { live: lists.live, twin: lists.twin, press };
  await closeAll(o);
}
writeFileSync(join(OUT, 'spec.json'), JSON.stringify(spec, null, 1));
writeFileSync(join(OUT, 'figures.json'), JSON.stringify(figures, null, 1));
writeFileSync(join(OUT, 'keys.json'), JSON.stringify(keys, null, 1));
console.log('panes done', spec.length);
await servers.close(); await browser.close();
