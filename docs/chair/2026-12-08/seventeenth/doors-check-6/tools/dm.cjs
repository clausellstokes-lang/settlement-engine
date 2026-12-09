// DC6 (A2): the DM Screen as each identity reaches it, nothing open, then a forged town open (DM and Player faces).
// usage: node dm.cjs <server> <tree root for the opener> <none|realm> <label> <out.json>
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const L = require('/home/user/dc4/docs/chair/2026-12-08/seventeenth/doors-check-3/tools/lib.cjs');
const [, , SERVER, ROOT, OPEN = 'none', LABEL = 'x', OUT = 'dm.json'] = process.argv;
const IDS = [{ n: 'visitor', tier: 'anon' }, { n: 'free', tier: 'free' }, { n: 'cartographer', tier: 'premium' }, { n: 'admin', tier: 'premium', role: 'admin' }];
const STEMS = ['auspic', 'letter', 'temper', 'chronicl', 'session prep', 'realm', 'campaign', 'omen', 'under development'];
async function read(page) {
  return page.evaluate((STEMS) => {
    const vis = (el) => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
    const main = document.querySelector('main') || document.body;
    const mainText = (main.innerText || '').split('\n').map((s) => s.trim()).filter(Boolean);
    const bodyLow = (document.body.innerText || '').toLowerCase();
    const mainLow = mainText.join('\n').toLowerCase();
    const controls = [...main.querySelectorAll('button, a[href], input, select, textarea, [role=button], [role=radio], [role=tab], [role=switch]')].filter(vis)
      .map((e) => `${e.tagName.toLowerCase()}${e.getAttribute('role') ? '[' + e.getAttribute('role') + ']' : ''}:${(e.getAttribute('aria-label') || e.textContent || e.getAttribute('placeholder') || e.getAttribute('type') || '').replace(/\s+/g, ' ').trim().slice(0, 60)}${e.tagName === 'A' ? ' ->' + e.getAttribute('href') : ''}`);
    const heads = [...main.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(vis).map((h) => `${h.tagName}:${h.textContent.replace(/\s+/g, ' ').trim().slice(0, 80)}`);
    const emptyP = [...main.querySelectorAll('p')].find((p) => p.querySelector('a'));
    const stemsMain = STEMS.filter((s) => mainLow.includes(s));
    const stemsBody = STEMS.filter((s) => bodyLow.includes(s));
    const marks = [...document.querySelectorAll('[data-under-development-mark]')].filter(vis).length;
    const doors = [...document.querySelectorAll('[data-under-development]')].filter(vis).map((d) => d.getAttribute('data-under-development'));
    const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
    const dossierName = (() => { const c = [...main.querySelectorAll('*')].find((e) => e.textContent.trim() === 'Dossier' && e.children.length === 0); return c ? null : null; })();
    return { path: location.pathname, mainText, controls, heads, emptyLine: emptyP ? emptyP.textContent.replace(/\s+/g, ' ').trim() : null, emptyHref: emptyP?.querySelector('a')?.getAttribute('href') || null, stemsMain, stemsBody, marks, doors, overflow, title: document.title };
  }, STEMS);
}
(async () => {
  const { openDoors } = await import(path.join(ROOT, 'e2e/support/openDoors.js'));
  const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--headless=new', '--no-sandbox'] });
  const out = [];
  for (const w of [1440, 390]) for (const id of IDS) {
    const ctx = await b.newContext({ viewport: { width: w, height: w === 390 ? 844 : 900 } });
    const log = L.newLog(); await L.setup(ctx, id, log);
    const page = await ctx.newPage(); L.watchChunks(page, log);
    if (OPEN !== 'none') await openDoors(page, OPEN.split(','));
    const cell = { label: LABEL, open: OPEN, w, id: id.n };
    log.at = 'empty';
    await page.goto(SERVER + '/screen'); await L.settle(page, 900);
    cell.empty = await read(page);
    cell.emptyReq = log.req.map((r) => `${r.m} ${r.p}`);
    // A town forged by the product's own control, then the screen by in-app navigation.
    log.at = 'forge';
    await page.goto(SERVER + '/create'); await L.settle(page, 900);
    const forge = page.getByRole('button', { name: /^(Forge|Generate) a/ }).first();
    cell.forged = false;
    if (await forge.count()) {
      await forge.click().catch(() => {});
      const META = /\b(thorp|hamlet|village|town|city|capital|metropolis)\b\s*·\s*pop\.?\s*\d/i;
      for (let i = 0; i < 60; i++) { await page.keyboard.press('Escape').catch(() => {}); const t = await page.locator('main').innerText().catch(() => ''); if (META.test(t)) break; await page.waitForTimeout(500); }
      await L.settle(page, 600);
    }
    const reqBefore = log.req.length;
    log.at = 'open-dm';
    await page.evaluate(() => { history.pushState(null, '', '/screen'); dispatchEvent(new PopStateEvent('popstate')); });
    await L.settle(page, 1200);
    cell.dm = await read(page);
    cell.forged = cell.dm.mainText.includes('Dossier');
    log.at = 'open-player';
    const pl = page.getByRole('radio', { name: 'Player view' }).or(page.getByRole('button', { name: 'Player view' })).first();
    if (await pl.count()) { await pl.click().catch(() => {}); await L.settle(page, 600); cell.player = await read(page); }
    cell.openReq = log.req.slice(reqBefore).map((r) => `${r.m} ${r.p}`);
    cell.errors = log.errors.slice(0, 5); cell.off = log.off.slice(0, 5);
    out.push(cell);
    await ctx.close();
    process.stdout.write('.');
  }
  await b.close();
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
  console.log('\n' + OUT, out.length);
})().catch((e) => { console.error(e); process.exit(1); });
