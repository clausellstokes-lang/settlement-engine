/**
 * measure.mjs: THE MEASURE before the first picture. For each side and audience at 1440x900: how the tab was reached,
 * the hosts refused, the town's name and population as the dossier prints them, the houses' addresses (section ids) in
 * order with a digest, the tab's top in the document; then on the twin the typefaces its text is drawn in, each shown in
 * use by a width test (the same words set in the face and in the generic fallback differ in width) and loaded.
 */
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, serveAll, openTab, WIDTHS, S } from './housesApp.mjs';

const browser = await chromium.launch({ executablePath: process.env.HP_CHROMIUM || '/opt/pw-browsers/chromium' });
const servers = await serveAll();
const rows = [];
for (const audience of ['owner', 'players']) {
  for (const side of (process.env.SIDES || 'live,twin').split(',')) {
    const { page, context, refused } = await openTab(browser, servers, side, audience, WIDTHS.desk);
    const r = await page.evaluate(() => {
      const ids = Array.from(document.querySelectorAll('section[id^="dossier-institution"]')).map((s) => s.id);
      const txt = document.querySelector('main')?.innerText || ''; const meta = txt.match(/[^\n]*\d[\d,]* pop\.[^\n]*/); const named = (txt.match(/Khanbash/g) || []).length;
      const h1 = document.querySelector('main h1, main h2')?.textContent?.trim();
      const first = document.querySelector('section[id^="dossier-institution"]');
      const top = first ? first.getBoundingClientRect().top + scrollY : null;
      return { ids, meta: meta ? meta[0] : null, h1, named, top, scrollY, url: location.pathname };
    });
    const digest = createHash('sha256').update(r.ids.join('\n')).digest('hex').slice(0, 12);
    const row = { audience, side, url: r.url, refused: [...refused], name: r.h1, khanbashCount: r.named, meta: r.meta, houses: r.ids.length, idsDigest: digest, firstHouseTop: Math.round(r.top) };
    if (side === 'twin') {
      row.faces = await page.evaluate(async () => {
        const pick = (sel) => document.querySelector(sel);
        const els = { name: pick('.lk-entry__name'), label: pick('.lk-entry__label'), line: pick('.lk-houses-name'), desc: pick('.lk-entry__desc p'), kind: pick('.lk-entry__key, .lk-entry [class*="kind"]') };
        const out = {};
        for (const [k, el] of Object.entries(els)) {
          if (!el) { out[k] = null; continue; }
          const cs = getComputedStyle(el);
          const fam = cs.fontFamily.split(',')[0].trim().replace(/^["']|["']$/g, '');
          const generic = /serif/i.test(cs.fontFamily.split(',').slice(-1)[0]) && !/sans/i.test(cs.fontFamily.split(',').slice(-1)[0]) ? 'serif' : 'sans-serif';
          const c = document.createElement('canvas').getContext('2d');
          const sample = 'Hamburgefonstiv Backs Services 0123';
          c.font = `${cs.fontStyle} ${cs.fontWeight} 40px "${fam}", ${generic}`; const wFace = c.measureText(sample).width;
          c.font = `${cs.fontStyle} ${cs.fontWeight} 40px ${generic}`; const wGen = c.measureText(sample).width;
          const loaded = Array.from(document.fonts).filter((f) => f.family.replace(/["']/g, '') === fam).map((f) => `${f.weight}/${f.style}:${f.status}`);
          out[k] = { family: cs.fontFamily, first: fam, size: cs.fontSize, weight: cs.fontWeight, wFace: Math.round(wFace), wFallback: Math.round(wGen), inUse: Math.abs(wFace - wGen) > 1, faces: loaded };
        }
        return out;
      });
    }
    rows.push(row);
    await context.close();
  }
}
writeFileSync(join(S, 'measure.json'), JSON.stringify(rows, null, 2));
console.log(JSON.stringify(rows, null, 1));
await servers.close(); await browser.close();
