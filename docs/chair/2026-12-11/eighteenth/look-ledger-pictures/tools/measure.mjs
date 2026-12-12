/**
 * measure.mjs (LOOK LEDGER PICTURES 1): THE MEASURE before the first picture, for each tab, audience and side at 1440x900
 * and 390x844: how the tab was reached, the hosts refused, the town's name and population as the dossier's bar prints
 * them, the tab's height and any sideways scroll, the figures the tab prints (every run of digits, in page order, with a
 * digest) and the fold heads open at first paint; at 1440 the typefaces of the body, a figure and a label, each shown in
 * use by a width test (the same words in the face and in the generic fallback) and loaded. Writes measure.json.
 *   HP_TOWN=<town.json> node measure.mjs
 */
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, serveAll, openTab, WIDTHS, S } from './ledgerApp.mjs';

export const IN_PAGE = `(() => {
  window.__norm = (t) => t.replace(/\s+/g, ' ').replace(/[\u2018\u2019]/g, "'").trim().toLowerCase();
  window.__deep = (root, want) => { want = window.__norm(want); let best = null; for (const el of root.querySelectorAll('*')) { const t = window.__norm(el.textContent); if (t.includes(want) && el.getBoundingClientRect().height > 0 && (!best || t.length <= window.__norm(best.textContent).length)) best = el; } return best; };
  window.__face = async (el) => {
    if (!el) return null; const cs = getComputedStyle(el);
    const fam = cs.fontFamily.split(',')[0].trim().replace(/^["']|["']$/g, '');
    const last = cs.fontFamily.split(',').slice(-1)[0].trim(); const generic = /^serif$/i.test(last) ? 'serif' : 'sans-serif';
    const c = document.createElement('canvas').getContext('2d'); const sample = 'Hamburgefonstiv Trade 0123456789';
    c.font = cs.fontStyle + ' ' + cs.fontWeight + ' 40px "' + fam + '", ' + generic; const wFace = c.measureText(sample).width;
    c.font = cs.fontStyle + ' ' + cs.fontWeight + ' 40px ' + generic; const wGen = c.measureText(sample).width;
    const loaded = Array.from(document.fonts).filter((f) => f.family.replace(/["']/g, '') === fam && f.status === 'loaded').length;
    return { text: el.textContent.trim().slice(0, 40), family: fam, size: cs.fontSize, weight: cs.fontWeight, numeric: cs.fontVariantNumeric, inUse: Math.abs(wFace - wGen) > 1, facesLoaded: loaded };
  };
})()`;

export async function facesOf(page, side, tab, wants = null) {
  await page.evaluate(IN_PAGE);
  return page.evaluate(async ([side, tab, wants]) => {
    const p = document.querySelector('[role=tabpanel][id^="sf-panel-"]');
    const tw = (sel) => p.querySelector(sel);
    const picks = tab === 'Economics'
      ? { body: tw('.lk-ledger-desk'), figure: Array.from(p.querySelectorAll('.lk-account__fig')).find((e) => /\d,\d/.test(e.textContent)), label: Array.from(p.querySelectorAll('.lk-roll__label')).find((e) => /^Exports$/.test(e.textContent.trim())) }
      : { body: tw('.lk-ledger-desk'), figure: tw('.lk-entry__key'), label: Array.from(p.querySelectorAll('.lk-roll__label')).find((e) => /^Abundant$/.test(e.textContent.trim())) };
    const out = {};
    for (const [k, el] of Object.entries(picks)) {
      if (side === 'twin') { out[k] = await window.__face(el); continue; }
      // the same words found on the live tab
      const want = wants ? wants[k] : null;
      out[k] = want ? await window.__face(window.__deep(p, want.replace(/\s+/g, ' ').slice(0, 24))) : null;
    }
    return out;
  }, [side, tab, wants]);
}

const towns = process.env.MEASURE_TABS ? process.env.MEASURE_TABS.split(',') : ['Economics', 'Resources'];
if (process.argv[1].endsWith('measure.mjs')) {
  const browser = await chromium.launch({ executablePath: process.env.HP_CHROMIUM || '/opt/pw-browsers/chromium' });
  const servers = await serveAll();
  const rows = [];
  for (const tab of towns) for (const audience of ['owner', 'players']) for (const [wname, vp] of Object.entries(WIDTHS)) {
    const pair = {};
    for (const side of ['twin', 'live']) {
      const { page, context, refused, how } = await openTab(browser, servers, side, audience, vp, { tab });
      const r = await page.evaluate(() => {
        const p = document.querySelector('[role=tabpanel][id^="sf-panel-"]');
        const bar = document.querySelector('main')?.innerText.match(/[^\n]*\d[\d,]* pop\.[^\n]*/)?.[0] || null;
        const figs = (p.innerText.match(/\d[\d,]*(\.\d+)?/g) || []);
        const heads = [...Array.from(p.querySelectorAll('[aria-expanded]')).map((b) => `${b.textContent.trim().replace(/\s+/g, ' ').slice(0, 30)}=${b.getAttribute('aria-expanded')}`),
          ...Array.from(p.querySelectorAll('details')).map((d) => `${d.querySelector('summary')?.textContent.trim().replace(/\s+/g, ' ').slice(0, 30)}=${d.open}`)];
        const words = [...new Set((p.innerText.toLowerCase().match(/[\p{L}']+/gu) || []))];
        return { words, panel: p.id, bar, height: Math.round(p.getBoundingClientRect().height), docH: document.documentElement.scrollHeight, sideways: document.documentElement.scrollWidth - innerWidth, figs, heads, url: location.pathname };
      });
      const sorted = [...r.figs].sort();
      pair[side] = { how, refused: [...refused], url: r.url, panel: r.panel, bar: r.bar, tabHeight: r.height, pageHeight: r.docH, sideways: r.sideways,
        figures: r.figs.length, figDigestSorted: createHash('sha256').update(sorted.join(' ')).digest('hex').slice(0, 12), heads: r.heads };
      pair[side]._figs = sorted; pair[side]._words = r.words;
      if (wname === 'desk') pair[side].faces = await facesOf(page, side, tab, side === 'live' ? Object.fromEntries(Object.entries(pair.twin.faces).map(([k, v]) => [k, v?.text || null])) : null);
      await context.close();
    }
    const wl = pair.live._words; const wt = pair.twin._words; delete pair.live._words; delete pair.twin._words;
    const wordsOnlyLive = wl.filter((x) => !wt.includes(x)); const wordsOnlyTwin = wt.filter((x) => !wl.includes(x));
    const a = pair.live._figs; const b = pair.twin._figs; delete pair.live._figs; delete pair.twin._figs;
    const onlyLive = a.filter((x) => { const i = b.indexOf(x); if (i >= 0) { b.splice(i, 1); return false; } return true; });
    rows.push({ tab, audience, width: vp.width, ...pair, figuresOnlyLive: onlyLive, figuresOnlyTwin: b, wordsBoth: wl.length - wordsOnlyLive.length, wordsOnlyLive, wordsOnlyTwin });
    console.log(tab, audience, vp.width, 'done');
  }
  writeFileSync(join(S, process.env.MEASURE_OUT || 'measure.json'), JSON.stringify(rows, null, 2));
  await servers.close(); await browser.close();
}
