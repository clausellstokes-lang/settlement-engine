/**
 * voiceCut.mjs: one cut of a house that carries a quoted voice line, live beside rebuilt, at 1440 and 390, on the
 * owner's page of a second town (HP_TOWN; the first town prints no voice line). Writes <out>/12-cut-voice-line.png and
 * prints what each voice line holds (its links, its colour).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, serveAll, openTab, WIDTHS } from './housesApp.mjs';
const OUT = process.argv[2];
const browser = await chromium.launch({ executablePath: process.env.HP_CHROMIUM || '/opt/pw-browsers/chromium' });
const servers = await serveAll();
const LABEL = { live: 'LEFT: the live Institutions tab at 4e5a5edd0e', twin: 'RIGHT: the rebuilt tab mounted in the app in a scratch tree (live nowhere)' };
const rows = []; const found = {};
let id = null;
for (const [wn, vp] of Object.entries(WIDTHS)) {
  const panes = {};
  for (const side of ['live', 'twin']) {
    const { page, context } = await openTab(browser, servers, side, 'owner', vp, { dsf: 2 });
    if (!id) id = await page.evaluate(() => document.querySelector('[data-testid="card-voice"]')?.closest('section[id^="dossier-institution"]')?.id || null);
    found[`${wn}-${side}`] = await page.evaluate(() => Array.from(document.querySelectorAll('[data-testid="card-voice"]')).map((v) => ({ house: v.closest('section').id, links: v.querySelectorAll('button, a').length, color: getComputedStyle(v.querySelector('span') || v).color, text: v.textContent.trim().slice(0, 70) })));
    const r = await page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.left, y: r.top + scrollY, w: r.width, h: r.height }; }, id);
    await page.evaluate(([y, h, vh]) => scrollTo(0, Math.max(0, y - (vh - h) / 2)), [r.y, r.h, vp.height]); await page.waitForTimeout(200);
    const sy = await page.evaluate(() => scrollY);
    const f = join(OUT, `_voice-${wn}-${side}.png`);
    await page.screenshot({ path: f, clip: { x: r.x, y: r.y - sy - 12, width: r.w, height: r.h + 24 } });
    panes[side] = f;
    await context.close();
  }
  rows.push({ title: `${wn === 'desk' ? 1440 : 390}`, panes });
}
const b64 = (f) => 'data:image/png;base64,' + readFileSync(f).toString('base64');
const W = (f) => readFileSync(f).readUInt32BE(16) / 2;
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;width:max-content;background:#fff;font:15px/1.35 system-ui,sans-serif;color:#111}.t{white-space:nowrap;padding:12px 16px;font-weight:700;font-size:17px;border-bottom:1px solid #999}.r{padding:10px 16px 14px;border-bottom:1px solid #ccc}.rt{font-weight:600;margin:0 0 6px}.p{display:flex;gap:24px;align-items:flex-start}.l{font-size:13px;color:#333;margin:0 0 4px}img{display:block;outline:1px solid #888}</style>
<div class="t">Institutions, owner's page of a second town (seed houses-pictures-3): a house with a quoted voice line (${id.replace('dossier-institution-', '')})</div>` + rows.map((r) => `<div class="r"><p class="rt">At ${r.title}</p><div class="p">${['live', 'twin'].map((s) => `<div><p class="l">${LABEL[s]}</p><img src="${b64(r.panes[s])}" style="width:${W(r.panes[s])}px"></div>`).join('')}</div></div>`).join('');
const ctx = await browser.newContext({ viewport: { width: 400, height: 300 }, deviceScaleFactor: 2 });
const p = await ctx.newPage(); await p.setContent(html); await p.waitForTimeout(200);
await p.screenshot({ path: join(OUT, '12-cut-voice-line.png'), fullPage: true });
console.log(JSON.stringify({ id, found }, null, 1));
await ctx.close(); await servers.close(); await browser.close();
