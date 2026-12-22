// SIEGE 1, THE PICTURES: a besieged place's Economics, Power and Crisis at 1280, forged and drawn by the checkout the
// script is run from (a dev server of that same checkout, `vite --mode e2e`, at --url).
//   node pictures.mjs shoot <url> <outdir> <OLD|NEW>      run from the checkout, once a side
//   python3 join.py <olddir> <newdir> <outdir>            old beside new, the old one marked OLD in the picture
import { resolve, join } from 'node:path';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const PLACES = { 'siege1-town-10': { priorityCriminal: 78, priorityMilitary: 35 }, 'siege1-city-20': {}, 'siege1-metropolis-4': {} };
const PAGES = ['Economics', 'Services', 'Power', 'Crisis'];
const ONLY = process.env.ONLY; // one place alone
for (const k of Object.keys(PLACES)) if (ONLY && k !== ONLY) delete PLACES[k];
const [mode, a, b, c] = process.argv.slice(2);
const imp = (p) => import(pathToFileURL(resolve(process.cwd(), p)).href);
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch(existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
if (mode === 'shoot') {
  mkdirSync(b, { recursive: true });
  const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
  const { criminalTakeOf } = await imp('src/generators/economy/incomeShares.js');
  const proof = await imp('e2e/support/pageProof.js');
  for (const [seed, dials] of Object.entries(PLACES)) {
    const forge = (crises) => generateSettlementPipeline({ settType: seed.split('-')[1], selectedStressesRandom: false, selectedStresses: crises, ...dials }, null, { seed, customContent: {} });
    const st = JSON.parse(JSON.stringify(forge(['under_siege'])));
    writeFileSync(join(b, `${seed}.json`), JSON.stringify({ name: st.name, peace: criminalTakeOf(forge([])), siege: criminalTakeOf(st) }));
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2, locale: 'en-US', timezoneId: 'UTC', reducedMotion: 'reduce' });
    const pg = await ctx.newPage();
    pg.on('pageerror', (e) => console.log('pageerror', String(e).slice(0, 200)));
    await proof.prepare(pg, { who: 'paid', seed: ['save'] }, st, 'siege');
    await pg.goto(`${a}/settlements/proof-save-1`, { waitUntil: 'load', timeout: 90000 });
    await proof.settle(pg);
    for (const name of PAGES) {
      const tab = pg.locator('#main-content [role="tab"]', { hasText: new RegExp(`^\\s*${name}`) }).first();
      for (const group of ['Summary', 'Systems', 'Community', 'World']) {
        if (await tab.count()) break;
        await pg.locator('#main-content [role="tab"]', { hasText: new RegExp(`^\\s*${group}`) }).first().click({ timeout: 8000 });
        await proof.settle(pg);
      }
      await tab.click({ timeout: 8000 });
      await proof.settle(pg); await proof.loadEverything(pg); await proof.bringToRest(pg);
      // the window made as tall as the page, so nothing that rides on the window's edge is laid over the page
      await pg.evaluate(() => scrollTo(0, 0));
      for (let last = 0, held = 0, k = 0; held < 2 && k < 12; k += 1) {
        const tall = await pg.evaluate(() => Math.ceil(document.getElementById('main-content').getBoundingClientRect().bottom + scrollY));
        held = tall === last ? held + 1 : 0; last = tall;
        await pg.setViewportSize({ width: 1280, height: Math.max(900, tall) });
        await proof.settle(pg); await pg.waitForTimeout(500);
      }
      const cut = await pg.evaluate(() => { const last = [...document.querySelectorAll('#main-content [role="tabpanel"]')].filter((n) => n.offsetParent).pop(); return last ? Math.ceil(last.getBoundingClientRect().bottom) + 24 : innerHeight; });
      await pg.screenshot({ clip: { x: 0, y: 0, width: 1280, height: Math.max(400, cut) } }); await pg.waitForTimeout(400); // a first shot, so every tile of a tall page is painted
      await pg.screenshot({ path: join(b, `${seed}-${name}.png`), clip: { x: 0, y: 0, width: 1280, height: Math.max(400, cut) } });
      await pg.setViewportSize({ width: 1280, height: 900 });
    }
    await ctx.close(); console.log('taken', c, seed, st.name);
  }
}
await browser.close();
