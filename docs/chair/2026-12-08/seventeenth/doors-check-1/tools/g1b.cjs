// G1, "no setting, address or stored value opens one": flags by address and by store, the app's own keys, deep links,
// back and forward, a reload in mid navigation, the browser's caches.
const { chromium } = require('playwright');
const { setup, watchChunks, newLog, settle, doorsHere } = require('./lib.cjs');
const BASE = process.argv[2] || 'http://localhost:4173';
const FLAGS = ['discordOauth','googleOauth','copyGuard','perimeterCaptcha','imFellDisplayFace','dossierFiveTabs','inlineEdit','settlementWorkbench','heraldCommandBrief','realmItemShadowDiagnostics','settlementScene3d','settlementScene3dDefault','workshopNav','canonicalViewModel','pdfVisualChains','versionHistory','mapDropPreview','mapAutosave','welcomeBack','founderRecognition','heroV2','wizardChromeDiet','narrativeLayerStrip','compendiumInlineHelp','summaryMagazineV2','tableView','landingV2','advanceMultiTick','simAdvanceWorker','advanceWorkerParanoia','generationWorker','handbookVoice','warEconomySurfacing','sessionMode','foundryExport','pricingSimulationCopy','loadingJourneyFilm','welcomeJourneyFilm'];
const STORE = { sf_worldmap_tour_done: '1', realmInspectorSize: '480', lastActiveCampaignId: 'c1', 'sf:auth_intent': 'realm',
  sf_campaigns: JSON.stringify([{ id: 'c1', name: 'Stored realm', settlementIds: [], worldState: { tick: 4, canonizedAt: 1 }, mapState: { v: 2 } }]),
  sf_custom_content: JSON.stringify({ deities: [{ id: 'd1', name: 'Stored god' }] }), 'flag.__devPanelOpen': 'true' };
const DOORPAGES = [['realm', '/realm'], ['realm', '/map'], ['custom-content', '/compendium/custom'], ['share-maps', '/gallery', 'Maps'], ['share-campaign', '/gallery', 'Campaigns']];
const out = [];
async function visit(page, door, addr, tab, tag) {
  await page.goto(BASE + addr); await settle(page, 400);
  if (tab) { const t = page.getByRole('tab', { name: new RegExp('^' + tab, 'i') }).or(page.getByRole('button', { name: new RegExp('^' + tab + '$', 'i') })); if (await t.count()) { await t.first().click(); await settle(page, 300); } }
  const d = await doorsHere(page); out.push({ tag, addr: addr + (tab ? ' [' + tab + ']' : ''), door: d.doors.map((x) => x.door).join(',') || 'NONE', want: door, path: d.path });
}
(async () => {
  const b = await chromium.launch();
  for (const id of [{ n: 'visitor', tier: 'anon' }, { n: 'premium', tier: 'premium' }]) {
    for (const mode of ['flags-url-true', 'flags-url-false', 'flags-store-true', 'app-keys']) {
      const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
      const log = newLog(); await setup(ctx, id, log);
      if (mode === 'flags-store-true') await ctx.addInitScript((f) => { for (const n of f) { localStorage.setItem('flag.' + n, 'true'); sessionStorage.setItem('flag.' + n, 'true'); } }, FLAGS);
      if (mode === 'app-keys') await ctx.addInitScript((s) => { for (const [k, v] of Object.entries(s)) { localStorage.setItem(k, v); sessionStorage.setItem(k, v); } }, STORE);
      const page = await ctx.newPage(); watchChunks(page, log);
      const q = mode === 'flags-url-true' ? '?' + FLAGS.map((n) => 'flag.' + n + '=true').join('&') : mode === 'flags-url-false' ? '?' + FLAGS.map((n) => 'flag.' + n + '=false').join('&') : '';
      for (const [door, addr, tab] of DOORPAGES) await visit(page, door, addr + (q && !addr.includes('?') ? q : ''), tab, id.n + ' ' + mode);
      out.push({ tag: id.n + ' ' + mode + ' closedChunks', closed: log.closedChunks.length, errs: log.errors.length });
      await ctx.close();
    }
    // Deep links, back/forward, reload in mid navigation, caches.
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    const log = newLog(); await setup(ctx, id, log);
    const page = await ctx.newPage(); watchChunks(page, log);
    for (const addr of ['/realm/anything', '/realm/x/y', '/map/x/y', '/compendium/custom/x', '/gallery/maps', '/gallery/campaigns', '/compendium/custom?cat=deities&mode=custom']) {
      await page.goto(BASE + addr); await settle(page, 400); const d = await doorsHere(page);
      const t = (await page.locator('main').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 90);
      out.push({ tag: id.n + ' deep', addr, door: d.doors.map((x) => x.door).join(',') || 'NONE', path: d.path, text: d.doors.length ? '' : t });
    }
    await page.goto(BASE + '/create'); await settle(page, 400);
    await page.goto(BASE + '/realm'); await settle(page, 400);
    await page.goto(BASE + '/compendium/custom'); await settle(page, 400);
    await page.goBack(); await settle(page, 400); let d = await doorsHere(page); out.push({ tag: id.n + ' back', door: d.doors.map((x) => x.door).join(',') || 'NONE', path: d.path });
    await page.goBack(); await settle(page, 400); d = await doorsHere(page); out.push({ tag: id.n + ' back2', door: d.doors.map((x) => x.door).join(',') || 'NONE', path: d.path });
    await page.goForward(); await settle(page, 400); d = await doorsHere(page); out.push({ tag: id.n + ' fwd', door: d.doors.map((x) => x.door).join(',') || 'NONE', path: d.path });
    await page.goForward(); await settle(page, 400); d = await doorsHere(page); out.push({ tag: id.n + ' fwd2', door: d.doors.map((x) => x.door).join(',') || 'NONE', path: d.path });
    await page.goto(BASE + '/create'); await settle(page, 400);
    const nav = page.locator('a[href="/realm"], button:has-text("Realm")').first();
    if (await nav.count()) { await nav.click({ noWaitAfter: true }).catch(() => {}); await page.reload(); await settle(page, 500); d = await doorsHere(page); out.push({ tag: id.n + ' reload mid-nav', door: d.doors.map((x) => x.door).join(',') || 'NONE', path: d.path }); }
    const cache = await page.evaluate(async () => ({ sw: navigator.serviceWorker ? (await navigator.serviceWorker.getRegistrations()).length : -1, caches: (await caches.keys()).length }));
    out.push({ tag: id.n + ' caches', ...cache, closedChunks: log.closedChunks.length });
    await ctx.close();
  }
  await b.close();
  const bad = out.filter((o) => o.want && o.door !== o.want);
  console.log('probes', out.length, 'door mismatches', bad.length); for (const o of bad) console.log('MISMATCH', JSON.stringify(o));
  for (const o of out.filter((o) => !o.want)) console.log(JSON.stringify(o));
})();
