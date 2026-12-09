#!/usr/bin/env node
// reach.mjs: READING 1, WHAT A VISITOR CAN REACH (PAGE CHECK GROUND, 2026-12-09). On each washed page, base build
// beside tip build, at 1440 x 900 and 390 x 844 (a phone: touch), as a visitor and as each signed-in double of the
// e2e build (localStorage `settlement_mock_auth`, e2e/support/pageProof.js AUTH; never a real account):
//   STATES: at rest at the top, a third down, at the end; then, on a fresh page scrolled to the end, each OPENER pressed
//   (every <button> outside <main> and every [aria-haspopup]/[aria-expanded] control, found on the tip and pressed on
//   both; Ctrl+K at the desk), the state after it measured where the URL did not change.
//   LAYERS: every element whose computed position is fixed or sticky, visible and in the viewport, with no fixed or
//   sticky ancestor. For each (the header and the footer apart): (a) PAINT: where its box overlaps the header's or the
//   footer's, what is PAINTED at the overlap's centre (pointer-events lifted for that one hit-test, the e2e's probe);
//   (b) TAP: a real hit-test at the centre and the four corners inset by min(6px, a quarter of the side) of each
//   interactive part of the layer (the layer itself where it has none): which reach the part.
//   COVER: every interactive element in the viewport, a real hit-test at its centre: reached or not.
// Out: one JSON (--out) and a summary on stdout: the layers' paint and tap, base beside tip, every difference named;
// every element reached on the base and not on the tip (COVERED AT TIP) and the reverse.
//   node reach.mjs --base-dist <dir> --tip-dist <dir> --tree <tip checkout> --out <file.json>
//        [--pages /terms,...] [--widths 1440,390] [--who anon,free,paid]
import { writeFileSync } from 'node:fs';
import { chromium, serve, args, openPage, scrollTo, authRecords, KEY_SRC, LABEL_SRC } from './lib.mjs';

const a = args(process.argv.slice(2), { widths: '1440,390', who: 'anon,free,paid',
  pages: '/terms,/refunds,/privacy,/first-hundred,/about/what-this-is,/roadmap,/about/guide' });
const AUTH = await authRecords(a.tree);
const servers = [await serve(a['base-dist'], 4301), await serve(a['tip-dist'], 4302)];
const TREES = { base: 'http://localhost:4301', tip: 'http://localhost:4302' };
const browser = await chromium.launch();

const MEASURE = `(${(keySrc, labelSrc) => {
  const key = new Function(`return (${keySrc})`)();
  const label = new Function(`return (${labelSrc})`)();
  const vis = (el) => { const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return null; const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1 || r.bottom <= 0 || r.right <= 0 || r.top >= innerHeight || r.left >= innerWidth) return null; return r; };
  const painted = (x, y) => { const s = document.createElement('style'); s.textContent = '*{pointer-events:auto!important}'; document.head.appendChild(s); const el = document.elementFromPoint(x, y); s.remove(); return el; };
  const header = document.querySelector('header[data-sf-arrow-header]');
  const footer = document.querySelector('footer');
  const all = [...document.querySelectorAll('body *')];
  const layers = all.filter((el) => { const p = getComputedStyle(el).position; if (p !== 'fixed' && p !== 'sticky') return false; for (let e = el.parentElement; e; e = e.parentElement) { const q = getComputedStyle(e).position; if (q === 'fixed' || q === 'sticky') return false; } return !!vis(el); });
  const INTERACTIVE = 'a[href],button,input,select,textarea,summary,[role=button],[role=link],[role=menuitem],[role=tab],[tabindex]:not([tabindex="-1"])';
  const who = (hit, L) => !hit ? 'none' : L.contains(hit) ? 'layer' : header && header.contains(hit) ? 'header' : footer && footer.contains(hit) ? 'footer' : label(hit);
  const out = { y: Math.round(scrollY), layers: [], cover: {} };
  for (const L of layers) {
    const r = L.getBoundingClientRect();
    const cs = getComputedStyle(L);
    const row = { key: key(L), label: label(L), pos: cs.position, z: cs.zIndex, inMain: !!L.closest('main#main-content'), box: [r.left, r.top, r.width, r.height].map(Math.round), paint: {}, tap: [] };
    for (const [name, part] of [['header', header], ['footer', footer]]) {
      if (!part || part === L || part.contains(L) || L.contains(part)) continue;
      const q = vis(part); if (!q) continue;
      const x0 = Math.max(r.left, q.left, 0), x1 = Math.min(r.right, q.right, innerWidth), y0 = Math.max(r.top, q.top, 0), y1 = Math.min(r.bottom, q.bottom, innerHeight);
      if (x1 - x0 < 2 || y1 - y0 < 2) continue;
      const hit = painted((x0 + x1) / 2, (y0 + y1) / 2);
      row.paint[name] = L.contains(hit) ? 'layer over ' + name : part.contains(hit) ? name + ' over layer' : 'other: ' + label(hit);
    }
    const parts = [...L.querySelectorAll(INTERACTIVE)].filter((e) => vis(e));
    for (const t of parts.length ? parts : [L]) {
      const b = t.getBoundingClientRect();
      const i = Math.min(6, b.width / 4, b.height / 4);
      const pts = [[b.left + b.width / 2, b.top + b.height / 2], [b.left + i, b.top + i], [b.right - i, b.top + i], [b.left + i, b.bottom - i], [b.right - i, b.bottom - i]];
      const res = pts.map(([x, y]) => (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) ? 'off' : (t.contains(document.elementFromPoint(x, y)) ? 'ok' : who(document.elementFromPoint(x, y), L)));
      row.tap.push({ part: label(t), res });
    }
    out.layers.push(row);
  }
  for (const el of document.querySelectorAll(INTERACTIVE)) {
    const r = vis(el); if (!r) continue;
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
    const hit = document.elementFromPoint(x, y);
    out.cover[key(el)] = { label: label(el), reached: !!hit && (el.contains(hit) || hit.contains(el)), by: hit && !(el.contains(hit) || hit.contains(el)) ? label(hit) : '' };
  }
  return out;
}})`;
const measure = (p) => p.evaluate(`${MEASURE}(${JSON.stringify(KEY_SRC)}, ${JSON.stringify(LABEL_SRC)})`);

async function openers(p, width) {
  const list = await p.evaluate(`((keySrc, labelSrc) => { const key = new Function('return (' + keySrc + ')')(); const label = new Function('return (' + labelSrc + ')')();
    const main = document.querySelector('main#main-content');
    return [...document.querySelectorAll('button,[aria-haspopup],[aria-expanded]')].filter((el) => (!main.contains(el) || el.matches('[aria-haspopup],[aria-expanded]')) && el.getBoundingClientRect().width > 0 && getComputedStyle(el).visibility !== 'hidden')
      .map((el) => ({ key: key(el), label: label(el) })); })(${JSON.stringify(KEY_SRC)}, ${JSON.stringify(LABEL_SRC)})`);
  const out = list.filter((o) => !/Scroll to (top|bottom)/i.test(o.label));
  if (width >= 1024) out.push({ key: 'keyboard:Control+K', label: 'Ctrl+K' });
  return out;
}

async function press(p, o) {
  if (o.key.startsWith('keyboard:')) { await p.keyboard.press(o.key.slice(9)); return true; }
  return p.evaluate(`((keySrc, k) => { const key = new Function('return (' + keySrc + ')')(); const el = [...document.querySelectorAll('body *')].find((e) => key(e) === k); if (!el) return false; el.click(); return true; })(${JSON.stringify(KEY_SRC)}, ${JSON.stringify(o.key)})`);
}

const result = [];
const lines = [];
for (const who of a.who.split(',')) {
  for (const route of a.pages.split(',')) {
    for (const width of a.widths.split(',').map(Number)) {
      const rec = { who, route, width, states: {} };
      let ops = null;
      for (const tree of ['tip', 'base']) {
        const { ctx, p } = await openPage(browser, { base: TREES[tree], route, width, who: who === 'anon' ? null : who, auth: AUTH });
        if (!ops) ops = await openers(p, width);
        for (const at of ['top', 'third', 'end']) { await scrollTo(p, at); (rec.states['rest@' + at] ||= {})[tree] = await measure(p); }
        await ctx.close();
        for (const o of ops) {
          const { ctx: c2, p: q } = await openPage(browser, { base: TREES[tree], route, width, who: who === 'anon' ? null : who, auth: AUTH });
          await scrollTo(q, 'end');
          const url = q.url();
          const ok = await press(q, o);
          await q.waitForTimeout(800);
          const s = (rec.states['open ' + o.label] ||= {});
          s[tree] = !ok ? { missing: true } : q.url() !== url ? { navigates: q.url().replace(TREES[tree], '') } : await measure(q);
          await c2.close();
        }
      }
      result.push(rec);
      // the summary: differences base beside tip
      let nLayers = 0; let nTaps = 0; const diffs = [];
      for (const [state, s] of Object.entries(rec.states)) {
        if (!s.base || !s.tip || s.tip.navigates || s.tip.missing) continue;
        const bl = Object.fromEntries((s.base.layers || []).map((l) => [l.key, l]));
        for (const l of s.tip.layers || []) {
          nLayers++; nTaps += l.tap.length;
          const b = bl[l.key];
          const tipBad = l.tap.filter((t) => t.res.some((x) => x !== 'ok' && x !== 'off'));
          if (!b) { diffs.push(`${state}: layer only at tip ${l.label}`); continue; }
          if (JSON.stringify(b.paint) !== JSON.stringify(l.paint)) diffs.push(`${state}: PAINT ${l.label} base ${JSON.stringify(b.paint)} tip ${JSON.stringify(l.paint)}`);
          if (JSON.stringify(b.tap) !== JSON.stringify(l.tap)) diffs.push(`${state}: TAP ${l.label} base ${JSON.stringify(b.tap.filter((t) => t.res.some((x) => x !== 'ok')))} tip ${JSON.stringify(tipBad)}`);
        }
        for (const [k, c] of Object.entries(s.base.cover || {})) {
          const t = (s.tip.cover || {})[k];
          if (c.reached && (!t || !t.reached)) diffs.push(`${state}: COVERED AT TIP ${c.label} by ${t ? t.by : 'absent'}`);
          if (!c.reached && t && t.reached) diffs.push(`${state}: UNCOVERED AT TIP ${c.label} (base: by ${c.by})`);
        }
      }
      const line = `${who} ${route} ${width}: states ${Object.keys(rec.states).length}, layers read ${nLayers}, parts tapped ${nTaps}, differences ${diffs.length}`;
      lines.push(line, ...diffs.map((d) => '   ' + d));
      process.stdout.write(line + '\n' + diffs.map((d) => '   ' + d + '\n').join(''));
    }
  }
}
writeFileSync(a.out, JSON.stringify(result, null, 1));
await browser.close();
for (const s of servers) s.close();
