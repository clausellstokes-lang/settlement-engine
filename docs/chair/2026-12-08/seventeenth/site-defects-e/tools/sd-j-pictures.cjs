// SITE-DEFECTS J: the five rows of the choices' picture tool (sd-choices-pictures.cjs), each page
// at its top, TODAY beside BUILT: Today from a served tree of the base, Built from a served tree
// of the tip, nothing injected. Under each cell, the tool's own reading of what the tab meets.
// Usage: PD_BASE_URL=<base served> PD_TIP_URL=<tip served> node sd-j-pictures.cjs <outdir> 390x844 [label]
const fs = require('fs');
const path = require('path');
const { URLS, browser, context, settle, frames } = require('./pd-lib.cjs');
const OUTDIR = process.argv[2]; const [W, H] = (process.argv[3] || '390x844').split('x').map(Number);
const LABEL = process.argv[4] || '';
const CROP = 300;
const COLS = [['Today', URLS.base], ['Built (form B)', URLS.tip]];
const PAGES = [
  ['a made settlement', async (p, U) => { await p.goto(U + '/create'); await settle(p); await p.getByRole('button', { name: /Generate a|Forge a|Begin a settlement/i }).first().click(); await p.getByRole('button', { name: /^Save to Library$/ }).waitFor({ timeout: 60000 }); await p.keyboard.press('Escape').catch(() => {}); await p.waitForTimeout(1200); await settle(p); }],
  ['a compendium section (/compendium/tiers, tapped)', async (p, U) => { await p.goto(U + '/compendium'); await settle(p); await p.locator('a[href="/compendium/tiers"]').first().click(); await settle(p); }],
  ['a gallery hub (/gallery/at-war)', async (p, U) => { await p.goto(U + '/gallery/at-war'); await settle(p); }],
  ['/create', async (p, U) => { await p.goto(U + '/create'); await settle(p); }],
  ['/about/guide', async (p, U) => { await p.goto(U + '/about/guide'); await settle(p); }],
];
function meetsInPage() {
  const tab = document.querySelector('.sf-door-tab'); const t = tab.getBoundingClientRect();
  const SEL = 'a[href], button, input, select, textarea, summary, [role="button"], [role="link"], [role="tab"], [role="checkbox"], [role="switch"], [role="menuitem"], [tabindex]:not([tabindex="-1"])';
  return [...document.querySelectorAll(SEL)].filter((el) => !tab.contains(el) && el !== tab && getComputedStyle(el).visibility !== 'hidden').filter((el) => { const r = el.getBoundingClientRect(); return r.width >= 1 && Math.min(r.right, t.right) - Math.max(r.left, t.left) > 0 && Math.min(r.bottom, t.bottom) - Math.max(r.top, t.top) > 0; }).map((el) => (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 20));
}
(async () => {
  fs.mkdirSync(OUTDIR, { recursive: true });
  const b = await browser(); const cells = [];
  for (const [pname, reach] of PAGES) for (const [cname, U] of COLS) {
    const ctx = await context(b, { w: W, h: H, phone: true, signedIn: true }); const page = await ctx.newPage();
    await reach(page, U);
    await page.evaluate(() => window.scrollTo(0, 0)); await frames(page); await page.waitForTimeout(300);
    const met = await page.evaluate(meetsInPage);
    const f = path.join(OUTDIR, `cell-${W}-${cells.length}.png`);
    await page.screenshot({ path: f, clip: { x: 0, y: 0, width: W, height: CROP } });
    cells.push({ pname, cname, f, met }); console.log(JSON.stringify({ size: `${W}x${H}`, page: pname, column: cname, meets: met }));
    await ctx.close();
  }
  const img = (f) => `data:image/png;base64,${fs.readFileSync(f).toString('base64')}`;
  const html = `<html><body style="margin:0;padding:12px;background:#fff;font:13px system-ui;color:#111"><div style="font-weight:700;margin-bottom:8px">The Surveyor's tab at rest on a phone, ${W}x${H}, the top ${CROP} px of each page. ${LABEL}</div>
<table style="border-collapse:collapse"><tr><td></td>${COLS.map(([c]) => `<td style="padding:4px;width:${W}px;vertical-align:bottom;font-weight:600">${c}</td>`).join('')}</tr>
${PAGES.map(([pn]) => `<tr><td style="padding:4px;width:110px;vertical-align:top;font-weight:600">${pn}</td>${COLS.map(([c]) => { const x = cells.find((k) => k.pname === pn && k.cname === c); return `<td style="padding:4px;vertical-align:top"><img src="${img(x.f)}" style="width:${W}px;border:1px solid #999;display:block"><div style="color:${x.met.length ? '#b00' : '#060'}">${x.met.length ? 'the tab meets: ' + x.met.join(', ') : 'the tab meets no control'}</div></td>`; }).join('')}</tr>`).join('')}</table></body></html>`;
  const hp = path.join(OUTDIR, `sheet-${W}x${H}.html`); fs.writeFileSync(hp, html);
  const ctx = await b.newContext({ viewport: { width: 140 + COLS.length * (W + 10), height: 400 }, deviceScaleFactor: 2 }); const pg = await ctx.newPage();
  await pg.goto('file://' + hp); await pg.screenshot({ path: path.join(OUTDIR, `p42b-${W}x${H}-today-built.png`), fullPage: true });
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
