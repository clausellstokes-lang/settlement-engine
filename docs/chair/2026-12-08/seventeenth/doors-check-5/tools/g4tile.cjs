// G4 (the tile): the Compendium's front page for an account that holds custom content from before (the reader's own
// fixture, answered by the double), each tile's printed count read; on a dev server the store's own count beside it.
// usage: node g4tile.cjs <server> <open doors: none | a,b> <holds: 0|1> <out.json>
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { setup, newLog, settle } = require('../../doors-check-3/tools/lib.cjs');
const FX = require('./fixture.cjs');
const [, , SERVER, OPEN = 'none', HOLDS = '1', OUT = 'g4tile.json'] = process.argv;
const ROOT = path.resolve(__dirname, '../../../../../..');
const IDS = [{ n: 'visitor', tier: 'anon' }, { n: 'free', tier: 'free' }, { n: 'cartographer', tier: 'premium' }, { n: 'admin', tier: 'premium', role: 'admin' }];
const WIDTHS = [[1440, 900], [390, 844]];
(async () => {
  const { openDoors } = await import(path.join(ROOT, 'e2e/support/openDoors.js'));
  const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--headless=new', '--no-sandbox'] });
  const out = [];
  for (const id of IDS) for (const [w, h] of WIDTHS) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    const log = newLog(); await setup(ctx, id, log, { answer: FX.answer(HOLDS === '1') });
    const page = await ctx.newPage();
    if (OPEN !== 'none') await openDoors(page, OPEN.split(','));
    await page.goto(SERVER + '/compendium'); await settle(page, 2500);
    const seen = await page.evaluate(() => {
      const counts = [...document.querySelectorAll('[data-tile-count]')].map((e) => {
        const tile = e.closest('button, a, [role="button"], li') || e.parentElement;
        return { tile: (tile.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 60), count: e.textContent.trim() };
      });
      let store = null;
      try { const s = window.__store && window.__store.getState(); if (s) store = { count: s.getCustomContentCount(), traditions: ((s.customContent || {}).traditions || []).map((x) => x.name) }; } catch {}
      const tileText = [...document.querySelectorAll('button, a')].map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim()).filter((t) => /custom/i.test(t)).slice(0, 4);
      return { counts, store, customTiles: tileText };
    });
    const custom = seen.counts.filter((c) => /custom/i.test(c.tile));
    out.push({ id: id.n, w, customCount: custom.length ? custom.map((c) => c.count) : null, customTiles: seen.customTiles, tilesWithCount: seen.counts.length, store: seen.store, defsRead: log.req.filter((r) => r.p === 'rest:custom_content_definitions').length });
    await ctx.close();
  }
  await b.close();
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
  console.log(OUT, out.length);
})().catch((e) => { console.error(e); process.exit(1); });
