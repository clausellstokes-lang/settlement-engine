// SITE-DEFECTS I: pictures of the two smallest choices for the owner (nothing built: each
// choice is laid on the tip's build by a style injected at picture time). Rows: pages at their
// top; columns: Today, Choice A, Choice B. Each cell also reads whether the tab meets a control.
// Usage: PD_TIP_URL=http://127.0.0.1:4302 node sd-choices-pictures.cjs <outdir> 390x844
const fs = require('fs');
const path = require('path');
const { URLS, browser, context, settle, frames } = require('./pd-lib.cjs');
const OUTDIR = process.argv[2]; const [W, H] = (process.argv[3] || '390x844').split('x').map(Number);
const CROP = 300;
const CHOICES = {
  Today: '',
  'Choice A: the tab flush under the header (top 44), the pages\' Backs 8 px lower':
    '.sf-door-tab.sf-door-tab--phone{top:44px !important}',
  'Choice B: the tab hangs from the header\'s foot (top 44, 150 px from the left)':
    '.sf-door-tab.sf-door-tab--phone{top:44px !important;left:150px !important;border-radius:0 0 10px 10px !important}',
};
const lowerBacks = () => { for (const b of document.querySelectorAll('button')) { const t = (b.textContent || '').trim(); if (t === 'Back to list' || t === 'Back to gallery' || b.title === 'Back to configuration') b.style.marginTop = '8px'; } };
const PAGES = [
  ['a made settlement', async (p) => { await p.goto(URLS.tip + '/create'); await settle(p); await p.getByRole('button', { name: /Generate a|Forge a|Begin a settlement/i }).first().click(); await p.getByRole('button', { name: /^Save to Library$/ }).waitFor({ timeout: 30000 }); await p.keyboard.press('Escape').catch(() => {}); await p.waitForTimeout(1200); await settle(p); }],
  ['a compendium section (/compendium/tiers, tapped)', async (p) => { await p.goto(URLS.tip + '/compendium'); await settle(p); await p.locator('a[href="/compendium/tiers"]').first().click(); await settle(p); }],
  ['a gallery hub (/gallery/at-war)', async (p) => { await p.goto(URLS.tip + '/gallery/at-war'); await settle(p); }],
  ['/create', async (p) => { await p.goto(URLS.tip + '/create'); await settle(p); }],
  ['/about/guide', async (p) => { await p.goto(URLS.tip + '/about/guide'); await settle(p); }],
];
function meetsInPage() {
  const tab = document.querySelector('.sf-door-tab'); const t = tab.getBoundingClientRect();
  const SEL = 'a[href], button, input, select, textarea, summary, [role="button"], [role="link"], [role="tab"], [role="checkbox"], [role="switch"], [role="menuitem"], [tabindex]:not([tabindex="-1"])';
  return [...document.querySelectorAll(SEL)].filter((el) => !tab.contains(el) && getComputedStyle(el).visibility !== 'hidden').filter((el) => { const r = el.getBoundingClientRect(); return r.width >= 1 && Math.min(r.right, t.right) - Math.max(r.left, t.left) > 0 && Math.min(r.bottom, t.bottom) - Math.max(r.top, t.top) > 0; }).map((el) => (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 20));
}
(async () => {
  fs.mkdirSync(OUTDIR, { recursive: true });
  const b = await browser(); const cells = [];
  for (const [pname, reach] of PAGES) for (const [cname, css] of Object.entries(CHOICES)) {
    const ctx = await context(b, { w: W, h: H, phone: true, signedIn: true }); const page = await ctx.newPage();
    await reach(page);
    if (css) await page.addStyleTag({ content: css });
    if (cname.startsWith('Choice A')) await page.evaluate(lowerBacks);
    await page.evaluate(() => window.scrollTo(0, 0)); await frames(page); await page.waitForTimeout(300);
    const met = await page.evaluate(meetsInPage);
    const f = path.join(OUTDIR, `cell-${cells.length}.png`);
    await page.screenshot({ path: f, clip: { x: 0, y: 0, width: W, height: CROP } });
    cells.push({ pname, cname, f, met }); console.log(JSON.stringify({ size: `${W}x${H}`, page: pname, choice: cname.split(':')[0], meets: met }));
    await ctx.close();
  }
  const cols = Object.keys(CHOICES);
  const img = (f) => `data:image/png;base64,${fs.readFileSync(f).toString('base64')}`;
  const html = `<html><body style="margin:0;padding:12px;background:#fff;font:13px system-ui;color:#111"><div style="font-weight:700;margin-bottom:8px">The Surveyor's tab at rest, ${W}x${H}, the top ${CROP} px of each page (tip 481525cfe; choices laid on by style, nothing built)</div>
<table style="border-collapse:collapse"><tr><td></td>${cols.map((c) => `<td style="padding:4px;width:${W}px;vertical-align:bottom;font-weight:600">${c}</td>`).join('')}</tr>
${PAGES.map(([pn]) => `<tr><td style="padding:4px;width:110px;vertical-align:top;font-weight:600">${pn}</td>${cols.map((c) => { const x = cells.find((k) => k.pname === pn && k.cname === c); return `<td style="padding:4px;vertical-align:top"><img src="${img(x.f)}" style="width:${W}px;border:1px solid #999;display:block"><div style="color:${x.met.length ? '#b00' : '#060'}">${x.met.length ? 'the tab meets: ' + x.met.join(', ') : 'the tab meets no control'}</div></td>`; }).join('')}</tr>`).join('')}</table></body></html>`;
  const hp = path.join(OUTDIR, 'sheet.html'); fs.writeFileSync(hp, html);
  const ctx = await b.newContext({ viewport: { width: 140 + 3 * (W + 10), height: 400 }, deviceScaleFactor: 2 }); const pg = await ctx.newPage();
  await pg.goto('file://' + hp); await pg.screenshot({ path: path.join(OUTDIR, `choices-${W}x${H}.png`), fullPage: true });
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
