// Owner A (premium) generates a town from the hero with the defaults; read _seed; scan the dossier, every tab, and the saved detail page for it.
const fs = require('fs');
const { chromium, BASE, ctxFor, waitStoreSettlement, digest } = require('./common.cjs');
const { scan } = require('./scan.cjs');
const OUT = process.argv[2];
(async () => {
  const b = await chromium.launch();
  const ctx = await ctxFor(b, 'owner-a', 'premium');
  const page = await ctx.newPage();
  await page.goto(BASE + '/create');
  const hero = page.locator('section[aria-label*="generator"]').first();
  await hero.waitFor({ timeout: 20000 });
  await hero.getByRole('button', { name: /Generate a|Forge a/i }).first().click();
  await waitStoreSettlement(page, null);
  await page.keyboard.press('Escape').catch(() => {});
  await page.getByRole('button', { name: /^Save to Library$/ }).first().waitFor({ timeout: 90000 }).catch(e => console.log('no save btn', String(e).slice(0,80)));
  await page.waitForTimeout(2000);
  const s = await page.evaluate(() => window.__store.getState().settlement);
  const meta = await page.evaluate(() => { const g = window.__store.getState(); return { lastSeed: g.lastSeed, settType: g.config?.settType, rsm: g.randomSliderMode, view: location.pathname }; });
  console.log('A seed', s._seed, JSON.stringify(meta));
  fs.writeFileSync(OUT + '/townA.json', JSON.stringify({ seed: s._seed, tier: s.tier, digest: JSON.parse(digest(s)) }, null, 1));
  const report = { dossier: await scan(page, s._seed) };
  await page.screenshot({ path: OUT + '/A-dossier.png' });
  // walk every tab button on the dossier
  const tabs = await page.getByRole('tab').allInnerTexts().catch(() => []);
  console.log('tabs', tabs.join(' | '));
  for (const name of tabs) {
    try { await page.getByRole('tab', { name, exact: true }).first().click({ timeout: 3000 }); await page.waitForTimeout(700); const h = await scan(page, s._seed); if (h.length) report['tab:' + name] = h; } catch (e) { report['tab-fail:' + name] = String(e).slice(0, 80); }
  }
  // save and open the saved detail page
  const save = page.getByRole('button', { name: /^Save to Library$/ });
  if (await save.count()) { await save.first().click(); await page.waitForTimeout(2500); }
  const saved = await page.evaluate(() => { const arr = JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]'); return arr.map(r => ({ id: r.id, name: r.name, seed: r.seed, dseed: r.settlement?._seed ?? r.data?._seed })); });
  console.log('saved', JSON.stringify(saved));
  fs.writeFileSync(OUT + '/townA.json', JSON.stringify({ seed: s._seed, tier: s.tier, saveId: saved[0]?.id, digest: JSON.parse(digest(s)) }, null, 1));
  if (saved[0]) {
    await page.goto(BASE + '/settlements/' + encodeURIComponent(saved[0].id));
    await page.waitForTimeout(6000);
    report.detail = await scan(page, s._seed);
    await page.screenshot({ path: OUT + '/A-detail.png', fullPage: true });
    report.detailShort = await scan(page, String(s._seed).slice(0, 8));
    await page.goto(BASE + '/settlements');
    await page.waitForTimeout(4000);
    report.library = await scan(page, s._seed);
  }
  fs.writeFileSync(OUT + '/p1_report.json', JSON.stringify(report, null, 1));
  for (const [k, v] of Object.entries(report)) console.log(k, Array.isArray(v) ? v.length : v, Array.isArray(v) ? JSON.stringify(v.slice(0, 4)) : '');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
