/**
 * take.mjs: THE PICTURES of LOOK HOUSES PICTURES 1. Each picture is two panes, the live Institutions tab on the left and
 * the rebuilt tab (InstitutionsRoll, routed in a scratch tree) on the right, of the same town, at the same width and
 * scroll position. The overview: the first two screens from the dossier's search line down, per page and width. The
 * cuts: one house or line found on the live page by its address and taken at the same address on the twin, at device
 * scale 2. Writes PNGs and figures.json (the gaps between names, the links' drawn style, the typefaces) into <out>.
 *   node take.mjs <out>
 */
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, serveAll, openTab, WIDTHS } from './housesApp.mjs';

const OUT = process.argv[2]; mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.HP_CHROMIUM || '/opt/pw-browsers/chromium' });
const servers = await serveAll();
const SIDES = ['live', 'twin'];
const LABEL = { live: 'LEFT: the live Institutions tab at 4e5a5edd0e', twin: 'RIGHT: the rebuilt tab mounted in the app in a scratch tree (live nowhere)' };
const figures = {};
const tmp = join(OUT, '_panes'); mkdirSync(tmp, { recursive: true });

// ── in the page ──
const LINKS = (side) => side === 'live' ? 'button[data-entity-type]' : '.lk-houses-name > button[data-entity-type]';
async function docRect(page, fn, arg) {
  return page.evaluate(([src, a]) => { const el = (0, eval)(src)(a); if (!el) return null; const r = el.getBoundingClientRect ? el.getBoundingClientRect() : el; return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; }, [fn.toString(), arg]);
}
const lineOf = (side, id, which) => side === 'live'
  ? `#${id} [data-testid="institution-${which}"]`
  : `#${id} [data-testid="institution-${which}"]`;

/** Take a document rectangle (padded, widened to the tab's column). In view when it fits; else from the whole page. */
async function shoot(page, r, file, { pad = 14, column = null } = {}) {
  const vp = page.viewportSize();
  const x0 = column ? column.x : Math.max(0, r.x - pad); const w = column ? column.w : Math.min(vp.width - x0, r.w + 2 * pad);
  const y0 = Math.max(0, r.y - pad); const h = r.h + 2 * pad;
  if (h <= vp.height - 260) {
    await page.evaluate(([y, hh, vh]) => scrollTo(0, Math.max(0, y - (vh - hh) / 2)), [y0, h, vp.height]);
    await page.waitForTimeout(150);
    const sy = await page.evaluate(() => scrollY);
    await page.screenshot({ path: file, clip: { x: x0, y: y0 - sy, width: w, height: h } });
  } else {
    await page.screenshot({ path: file, fullPage: true, clip: { x: x0, y: y0, width: w, height: h } });
  }
  return file;
}
async function columnOf(page, side) {
  return docRect(page, (s) => s === 'live' ? document.querySelector('[data-testid="institutions-header"]').parentElement : document.querySelector('.lk-houses-page'), side);
}

/** Lay pane pairs out as rows and take the sheet. rows: [{ title, panes: { live, twin } }]. */
async function compose(rows, title, out, dsf) {
  const b64 = (f) => 'data:image/png;base64,' + readFileSync(f).toString('base64');
  const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;width:max-content;min-width:100%;background:#fff;font:15px/1.35 system-ui,sans-serif;color:#111}
  .t{white-space:nowrap;padding:12px 16px;font-weight:700;font-size:17px;border-bottom:1px solid #999}.r{padding:10px 16px 14px;border-bottom:1px solid #ccc}
  .rt{font-weight:600;margin:0 0 6px}.p{display:flex;gap:24px;align-items:flex-start}.p>div{flex:none}.l{font-size:13px;color:#333;margin:0 0 4px}
  img{display:block;outline:1px solid #888}</style><div class="t">${title}</div>` + rows.map((r) => `<div class="r">${r.title ? `<p class="rt">${r.title}</p>` : ''}<div class="p">${SIDES.map((s) => `<div><p class="l">${LABEL[s]}</p>${r.panes[s] ? `<img src="${b64(r.panes[s])}" style="width:${r.w[s] / dsf}px">` : '<p>(not found on this side)</p>'}</div>`).join('')}</div></div>`).join('');
  const ctx = await browser.newContext({ viewport: { width: 400, height: 300 }, deviceScaleFactor: dsf });
  const p = await ctx.newPage(); await p.setContent(html); await p.waitForTimeout(200);
  await p.screenshot({ path: out, fullPage: true });
  const size = await p.evaluate(() => ({ w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight }));
  await ctx.close();
  return { out, px: { w: Math.round(size.w * dsf), h: Math.round(size.h * dsf) } };
}
const pngW = (f) => readFileSync(f).readUInt32BE(16);

async function openBoth(audience, vp, dsf) {
  const o = {};
  for (const side of SIDES) o[side] = await openTab(browser, servers, side, audience, vp, { dsf });
  return o;
}
const closeBoth = async (o) => { for (const s of SIDES) await o[s].context.close(); };
const made = [];

// ── 1. THE OVERVIEWS: per audience and width, two screens from the search line down ──
for (const audience of ['owner', 'players']) {
  for (const [wname, vp] of Object.entries(WIDTHS)) {
    const dsf = wname === 'phone' ? 2 : 1;
    const o = await openBoth(audience, vp, dsf);
    const panes = {}; const w = {}; const tops = {};
    for (const side of SIDES) {
      const { page } = o[side];
      const r = await docRect(page, () => document.querySelector('input[placeholder="Search this dossier"]'));
      const first = await docRect(page, () => document.querySelector('section[id^="dossier-institution"]'));
      tops[side] = { search: Math.round(r.y), firstHouse: Math.round(first.y), page: await page.evaluate(() => document.documentElement.scrollHeight) };
      const y0 = Math.round(r.y) - 10;
      panes[side] = [];
      for (const k of [0, 1]) {
        await page.evaluate((y) => scrollTo(0, y), y0 + k * vp.height); await page.waitForTimeout(250);
        tops[side][`scroll${k + 1}`] = await page.evaluate(() => scrollY);
        const f = join(tmp, `ov-${audience}-${wname}-${side}-${k + 1}.png`);
        await page.screenshot({ path: f }); panes[side].push(f);
      }
      w[side] = pngW(panes[side][0]);
    }
    figures[`overview-${audience}-${wname}`] = tops;
    const rows2 = [0, 1].map((k) => ({ title: `Screen ${k + 1} (the page scrolled to ${tops.live[`scroll${k + 1}`]} px on the left, ${tops.twin[`scroll${k + 1}`]} px on the right)`, panes: { live: panes.live[k], twin: panes.twin[k] }, w }));
    made.push(await compose(rows2, `Institutions, the ${audience === 'owner' ? "owner's page" : "players' page (the party link)"}, ${vp.width} x ${vp.height}: the first two screens, from the dossier's search line down`, join(OUT, `${String(made.length + 1).padStart(2, '0')}-overview-${audience}-${vp.width}.png`), dsf));
    await closeBoth(o);
  }
}

// ── 2. THE FIGURES and the houses each cut is of, on the owner's page ──
const pick = {};
for (const [wname, vp] of Object.entries(WIDTHS)) {
  const o = await openBoth('owner', vp, 2);
  for (const side of SIDES) {
    const { page } = o[side];
    figures[`gaps-${wname}-${side}`] = await page.evaluate((sel) => {
      const out = {};
      for (const which of ['backs', 'services']) {
        const gaps = []; let lines = 0;
        for (const line of document.querySelectorAll(`[data-testid="institution-${which}"]`)) {
          const links = Array.from(line.querySelectorAll(sel)).map((b) => b.getBoundingClientRect());
          if (links.length) lines += 1;
          for (let i = 1; i < links.length; i += 1) if (Math.abs(links[i].top - links[i - 1].top) < 2) gaps.push(+(links[i].left - links[i - 1].right).toFixed(1));
        }
        gaps.sort((a, b) => a - b);
        out[which] = { lines, pairsOnOneLine: gaps.length, touching: gaps.filter((g) => g < 0.5).length, min: gaps[0], median: gaps[Math.floor(gaps.length / 2)], max: gaps[gaps.length - 1] };
      }
      return out;
    }, LINKS(side));
    figures[`links-${wname}-${side}`] = await page.evaluate((sel) => {
      const read = (el) => { if (!el) return null; const c = getComputedStyle(el); return { text: el.textContent.trim().slice(0, 40), color: c.color, weight: c.fontWeight, decoration: c.textDecorationLine, decoColor: c.textDecorationColor, thickness: c.textDecorationThickness, offset: c.textUnderlineOffset, family: c.fontFamily.split(',')[0], size: c.fontSize }; };
      return { backs: read(document.querySelector(`[data-testid="institution-backs"] ${sel}`)), services: read(document.querySelector(`[data-testid="institution-services"] ${sel}`)), contact: read(document.querySelector('[data-testid="institution-face"] button[data-entity-type]')), voice: read(document.querySelector('[data-testid="card-voice"] button[data-entity-type]')), surrounding: read(document.querySelector('[data-testid="institution-backs"]')) };
    }, LINKS(side));
    figures[`counts-${wname}-${side}`] = await page.evaluate(() => {
      const head = document.querySelector('[data-testid="institutions-header"]') || document.querySelector('.lk-houses-head');
      return { voices: document.querySelectorAll('[data-testid="card-voice"]').length, voiceLinks: document.querySelectorAll('[data-testid="card-voice"] button[data-entity-type]').length,
        descLinks: document.querySelectorAll('[data-testid="institution-desc"] button[data-entity-type]').length, contacts: document.querySelectorAll('[data-testid="institution-face"]').length,
        helpFocusable: head ? head.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])').length : null, statusWords: document.querySelectorAll('[data-testid="institution-status"], .lk-word').length };
    });
    figures[`faces-${wname}-${side}`] = await page.evaluate(() => {
      const out = {};
      const els = { houseName: document.querySelector('section[id^="dossier-institution"] h3, section[id^="dossier-institution"] .lk-entry__name, section[id^="dossier-institution"] [style*="font"]'), desc: document.querySelector('[data-testid="institution-desc"]'), backs: document.querySelector('[data-testid="institution-backs"]') };
      for (const [k, el] of Object.entries(els)) {
        if (!el) { out[k] = null; continue; }
        const cs = getComputedStyle(el); const fam = cs.fontFamily.split(',')[0].trim().replace(/^["']|["']$/g, '');
        const c = document.createElement('canvas').getContext('2d'); const s = 'Hamburgefonstiv Backs Services 0123';
        c.font = `${cs.fontStyle} ${cs.fontWeight} 40px "${fam}", monospace`; const a = c.measureText(s).width;
        c.font = `${cs.fontStyle} ${cs.fontWeight} 40px monospace`; const b = c.measureText(s).width;
        out[k] = { family: cs.fontFamily, size: cs.fontSize, weight: cs.fontWeight, widthInFace: Math.round(a), widthInFallback: Math.round(b), faceInUse: Math.abs(a - b) > 1, loaded: Array.from(document.fonts).filter((f) => f.family.replace(/["']/g, '') === fam && f.status === 'loaded').length };
      }
      return out;
    });
  }
  if (wname === 'desk') {
    pick.desk = await o.live.page.evaluate(() => {
      const secs = Array.from(document.querySelectorAll('section[id^="dossier-institution"]'));
      const houses = secs.filter((s) => !s.closest('[data-testid="institutions-fabric"]'));
      const links = (s, w) => Array.from(s.querySelectorAll(`[data-testid="institution-${w}"] button[data-entity-type]`));
      const pair = houses.find((s) => links(s, 'backs').length >= 2 && Math.abs(links(s, 'backs')[0].getBoundingClientRect().top - links(s, 'backs')[1].getBoundingClientRect().top) < 2);
      const voice = houses.find((s) => s.querySelector('[data-testid="card-voice"] button[data-entity-type]') && links(s, 'backs').length >= 1)
        || houses.find((s) => s.querySelector('[data-testid="institution-desc"] button[data-entity-type]') && links(s, 'backs').length >= 1);
      const voiceKind = voice && voice.querySelector('[data-testid="card-voice"] button[data-entity-type]') ? 'voice' : (voice ? 'description' : null);
      const status = houses.find((s) => s.querySelector('[data-testid="institution-status"]'));
      const wrap = houses.slice().sort((a, b) => b.querySelectorAll('[data-testid="institution-service"]').length - a.querySelectorAll('[data-testid="institution-service"]').length)[0];
      const fabric = Array.from(document.querySelectorAll('[data-testid="institutions-fabric"] section[id^="dossier-institution"]')).map((s) => s.id);
      return { pair: pair?.id, voice: voice?.id, voiceKind, status: status?.id, statusWord: status?.querySelector('[data-testid="institution-status"]').textContent, wrap: wrap?.id, wrapCount: wrap?.querySelectorAll('[data-testid="institution-service"]').length, first: houses[0].id, second: houses[1].id, fabric };
    });
  }
  await closeBoth(o);
}

// ── 3. THE CUTS, on the owner's page ──
const P = pick.desk;
const el = {
  house: (id) => document.getElementById(id),
  line: ([id, w]) => { const l = document.querySelector(`#${id} [data-testid="institution-${w}"]`); const box = l && (l.closest('p.lk-entry__line') || l); if (!box) return null; const rg = document.createRange(); rg.selectNodeContents(box); return rg; },
  firstLink: ([id, w]) => document.querySelector(`#${id} [data-testid="institution-${w}"] button[data-entity-type]`),
  between: ([a, b]) => { const r1 = document.getElementById(a).getBoundingClientRect(); const r2 = document.getElementById(b).getBoundingClientRect(); return { left: r1.left, top: r1.bottom - 70, width: r1.width, height: (r2.top - r1.bottom) + 140 }; },
  head: (side) => side === 'live' ? document.querySelector('[data-testid="institutions-header"]') : document.querySelector('.lk-houses-head'),
  pill: (side) => side === 'live' ? document.querySelector('[data-testid="institutions-header"] button') : document.querySelector('.lk-houses-head .lk-pill'),
  fabric: ([side, ids]) => { const head = side === 'live' ? document.querySelector('[data-testid="institutions-fabric-heading"]') : document.getElementById('institutions-run-the-fabric-of-the-place')?.closest('h3'); const last = document.getElementById(ids[Math.min(2, ids.length - 1)]); if (!head || !last) return null; const a = head.getBoundingClientRect(); const b = last.getBoundingClientRect(); return { left: b.left, top: a.top, width: b.width, height: b.bottom - a.top }; },
};
async function cutRows(vpName, specs) {
  const vp = WIDTHS[vpName];
  const o = await openBoth('owner', vp, 2);
  const rows = [];
  for (const spec of specs) {
    const panes = {}; const w = {};
    for (const side of SIDES) {
      const { page } = o[side];
      const col = await columnOf(page, side);
      if (spec.before) await spec.before(page, side);
      const r = await docRect(page, spec.fn, spec.arg(side));
      if (!r) continue;
      if (spec.state) await spec.state(page, side);
      const f = join(tmp, `cut-${spec.key}-${vpName}-${side}.png`);
      await shoot(page, r, f, { column: spec.full === false ? null : col, pad: spec.pad ?? 14 });
      panes[side] = f; w[side] = pngW(f);
      await page.mouse.move(-10, -10); await page.evaluate(() => document.activeElement?.blur?.());
    }
    rows.push({ title: spec.title, panes, w });
  }
  await closeBoth(o);
  return rows;
}
const styleOf = (loc) => loc.evaluate((b) => { const c = getComputedStyle(b); return { color: c.color, weight: c.fontWeight, deco: c.textDecorationLine, decoColor: c.textDecorationColor, outline: `${c.outlineStyle} ${c.outlineWidth} ${c.outlineColor}`, bg: c.backgroundColor, cursor: c.cursor }; });
const hoverFirst = (id, w) => async (page, side) => { const l = page.locator(`#${id} [data-testid="institution-${w}"] button[data-entity-type]`).first(); figures[`state-rest-${side}`] = await styleOf(l); await l.hover(); await page.waitForTimeout(250); figures[`state-hover-${side}`] = await styleOf(l); };
const focusFirst = (id, w) => async (page, side) => { const l = page.locator(`#${id} [data-testid="institution-${w}"] button[data-entity-type]`).first(); await page.keyboard.press('Shift'); await l.focus(); await page.waitForTimeout(250); figures[`state-focus-${side}`] = await styleOf(l); };
const pageNo = () => String(made.length + 1).padStart(2, '0');

made.push(await compose(await cutRows('desk', [
  { key: 'link-rest', title: `A name that is a link, at rest: the Backs line of the house ${P.pair}`, full: false, pad: 12, fn: el.line, arg: () => [P.pair, 'backs'] },
  { key: 'link-hover', title: 'The same, its first name under the pointer', full: false, pad: 12, fn: el.line, arg: () => [P.pair, 'backs'], state: hoverFirst(P.pair, 'backs') },
  { key: 'link-focus', title: "The same, its first name holding the keyboard's focus", full: false, pad: 12, fn: el.line, arg: () => [P.pair, 'backs'], state: focusFirst(P.pair, 'backs') },
]), 'Institutions, owner\'s page, 1440: a name that is a link (rest, pointer, keyboard focus)', join(OUT, `${pageNo()}-cut-link-states-1440.png`), 2));

made.push(await compose([
  ...await cutRows('desk', [{ key: 'pair', title: `Two names on one line at 1440: the Backs line of ${P.pair}`, full: false, pad: 12, fn: el.line, arg: () => [P.pair, 'backs'] }]),
  ...await cutRows('phone', [
    { key: 'pair', title: `The same Backs line at 390`, full: false, pad: 12, fn: el.line, arg: () => [P.pair, 'backs'] },
    { key: 'wrap', title: `A long line of names on a phone: the Services line of ${P.wrap} (${P.wrapCount} services), at 390`, full: false, pad: 12, fn: el.line, arg: () => [P.wrap, 'services'] },
  ]),
], 'Institutions, owner\'s page: two names on one line, and a long line of names that wraps on a phone', join(OUT, `${pageNo()}-cut-names-on-a-line.png`), 2));

made.push(await compose([
  ...await cutRows('desk', [{ key: 'between', title: `The line between two houses at 1440: ${P.first} above, ${P.second} below`, fn: el.between, arg: () => [P.first, P.second] }]),
  ...await cutRows('phone', [{ key: 'between', title: 'The same at 390', fn: el.between, arg: () => [P.first, P.second] }]),
], 'Institutions, owner\'s page: the line between two houses', join(OUT, `${pageNo()}-cut-between-houses.png`), 2));

made.push(await compose([
  ...await cutRows('desk', [{ key: 'category', title: `A category, printed by the first house of its run, at 1440: ${P.first}`, fn: el.house, arg: () => P.first }]),
  ...await cutRows('phone', [{ key: 'category', title: 'The same at 390', fn: el.house, arg: () => P.first }]),
], 'Institutions, owner\'s page: a category (in the margin on the rebuilt tab)', join(OUT, `${pageNo()}-cut-category.png`), 2));

made.push(await compose([
  ...await cutRows('desk', [{ key: 'status', title: `A house with its status word ("${P.statusWord}") at 1440: ${P.status}`, fn: el.house, arg: () => P.status }]),
  ...await cutRows('phone', [{ key: 'status', title: 'The same at 390', fn: el.house, arg: () => P.status }]),
], 'Institutions, owner\'s page: a house with its status word', join(OUT, `${pageNo()}-cut-status-word.png`), 2));

const pillOpen = async (page, side) => { await page.locator(side === 'live' ? '[data-testid="institutions-header"] button' : '.lk-houses-head .lk-pill__q').first().hover(); await page.waitForTimeout(300); figures[`help-open-${page.viewportSize().width}-${side}`] = await tipCover(page, side); };
const helpRect = ([side]) => { const head = side === 'live' ? document.querySelector('[data-testid="institutions-header"]') : document.querySelector('.lk-houses-head'); const a = head.getBoundingClientRect(); return { left: Math.max(0, a.right - 620), top: a.top - 10, width: 920, height: 250 }; };
const tipCover = async (page, side) => page.evaluate((side) => { const tip = document.querySelector(side === 'live' ? '[role="tooltip"]' : '.lk-houses-head .lk-pill__tip'); if (!tip || getComputedStyle(tip).display === 'none') return { open: false }; const r = tip.getBoundingClientRect(); let covered = 0; let n = 0; let by = null; for (let x = r.left + 4; x < r.right - 4; x += 8) for (let y = r.top + 4; y < r.bottom - 4; y += 8) { n += 1; const e = document.elementFromPoint(x, y); if (e && !tip.contains(e)) { covered += 1; by = by || (e.closest('aside, [class*="rail"], [data-testid]')?.getAttribute('data-testid') || e.tagName); } } return { open: true, tip: { left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width) }, coveredShare: +(covered / n).toFixed(2), coveredBy: by, text: tip.textContent.trim().slice(0, 80) }; }, side);
made.push(await compose([
  ...await cutRows('desk', [
    { key: 'help-rest', full: false, title: 'The "?" at rest, 1440', fn: helpRect, arg: (s) => [s] },
    { key: 'help-open', full: false, title: 'The "?" under the pointer, 1440, and what it opens', fn: helpRect, arg: (s) => [s], before: pillOpen },
  ]),
  ...await cutRows('phone', [
    { key: 'help-open', full: false, title: 'The "?" under the pointer at 390 (a mouse pointer; no touch was tried)', fn: ([side]) => { const head = side === 'live' ? document.querySelector('[data-testid="institutions-header"]') : document.querySelector('.lk-houses-head'); const a = head.getBoundingClientRect(); return { left: 0, top: a.top - 10, width: innerWidth, height: 260 }; }, arg: (s) => [s], before: pillOpen },
  ]),
], 'Institutions, owner\'s page: the "?" and what it opens', join(OUT, `${pageNo()}-cut-help.png`), 2));

made.push(await compose([
  ...await cutRows('desk', [{ key: 'fabric', title: `The town's fabric at 1440: its heading and its entries (this town has ${P.fabric.length})`, fn: el.fabric, arg: (s) => [s, P.fabric] }]),
  ...await cutRows('phone', [{ key: 'fabric', title: 'The same at 390', fn: el.fabric, arg: (s) => [s, P.fabric] }]),
], "Institutions, owner's page: the town's fabric", join(OUT, `${pageNo()}-cut-fabric.png`), 2));

figures.pick = P;
figures.made = made.map((m) => ({ file: m.out.split('/').pop(), px: m.px }));
writeFileSync(join(OUT, 'figures.json'), JSON.stringify(figures, null, 2) + '\n');
console.log(JSON.stringify(figures.made, null, 1));
await servers.close(); await browser.close();
