// DOSSIER-LOOK capture harness: puts a sample-bench town in front of the browser as the LIVE dossier and
// captures every tab, as the owner's page or as the players' page stamped at rest.
//   Dev server first (a clean checkout: npm ci):  npm run dev -- --mode e2e --port 5173 --strictPort
//   node docs/chair/2026-12-04/fifteenth/dossier-look/tools/look-live-town.cjs <city|thorp> <owner|players> <width> <outdir> [dsf]
// The town is born exactly as tests/design/organicSampleTowns.test.jsx births it (generateSettlementPipeline over
// birthConfig({...DEFAULT_CONFIG, settType}) with the seed), so it is the fixture's town, not the store's own birth.
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const TOWNS = { city: { settType: 'city', seed: 'look-city' }, thorp: { settType: 'thorp', seed: 'look-thorp' } };
const [townKey, audience, widthArg, outDir, dsfArg] = process.argv.slice(2);
const town = TOWNS[townKey]; const width = Number(widthArg || 1440); const dsf = Number(dsfArg || 2);
if (!town || !['owner', 'players'].includes(audience) || !outDir) { console.error('usage: <city|thorp> <owner|players> <width> <outdir> [dsf]'); process.exit(2); }
fs.mkdirSync(outDir, { recursive: true });
const AUTH = { user: { id: 'look', email: 'gm@example.test', user_metadata: {} }, session: { access_token: 't' }, tier: 'premium', role: 'user', displayName: 'GM', isFounder: false, needsVerification: false };
(async () => {
  // The repository pins its own Playwright; where its browser build is absent, use the machine's Chromium
  // (LOOK_CHROMIUM, else the cloud image's /opt/pw-browsers/chromium).
  const exe = process.env.LOOK_CHROMIUM || (fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);
  const browser = await chromium.launch().catch(() => chromium.launch({ executablePath: exe }));
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: dsf });
  await ctx.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch {} }, AUTH);
  const page = await ctx.newPage();
  await page.goto('http://localhost:5173/create', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.__store, null, { timeout: 90000 });
  const name = await page.evaluate(async ({ settType, seed, audience }) => {
    const { DEFAULT_CONFIG } = await import('/src/store/configSlice.js');
    const { birthConfig, loadGenerationLawPayloads } = await import('/src/domain/density/densityCreateBoundary.js');
    const { generateSettlementPipeline } = await import('/src/generators/generateSettlementPipeline.js');
    await loadGenerationLawPayloads();
    const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType }), null, { seed, customContent: {} });
    if (audience === 'owner') { window.__store.getState().setSettlement(s); return s.name; }
    // The players' page stamped at rest, mounted through the real PublicDossierView in place of the app's main.
    const urls = performance.getEntriesByType('resource').map((e) => e.name);
    const React = (await import(urls.find((u) => /\/deps\/react\.js\?v=/.test(u)))).default;
    const dm = await import(urls.find((u) => /\/deps\/react-dom_client\.js\?v=/.test(u))); const createRoot = dm.createRoot || dm.default.createRoot;
    const { toPublicSafe } = await import('/src/domain/display/publicSafe.js');
    const { withPublicProse } = await import('/src/domain/display/publicProse.js');
    const { composePublicProse } = await import('/src/components/new/publicProseCompose.js');
    const { projectShareVeil, writeShareVeil } = await import('/src/domain/display/galleryVeil.js');
    const settlement = projectShareVeil(toPublicSafe(withPublicProse(s, composePublicProse(s))), writeShareVeil({}, []));
    const PDV = (await import('/src/components/PublicDossierView.jsx')).default;
    const main = document.querySelector('main') || document.body; const host = document.createElement('div'); host.id = 'look-root'; main.replaceChildren(host);
    createRoot(host).render(React.createElement(PDV, { dossier: { id: 'look', slug: 'look', name: s.name, tier: s.tier, settlement, chronicle: [], shareDm: false, galleryMode: 'live' } }));
    return s.name;
  }, { ...town, audience });
  await page.keyboard.press('Escape').catch(() => {});
  await page.waitForSelector('[role="tablist"][aria-label="Dossier sections"]', { timeout: 90000 });
  await page.waitForTimeout(1200);
  await page.addStyleTag({ content: 'footer{position:static!important}' });
  const shots = [];
  await page.screenshot({ path: path.join(outDir, `${townKey}-${audience}-firstscreen-${width}.png`) });
  for (const g of await page.$$eval('[aria-label="Dossier sections"] [role="tab"]', (bs) => bs.map((b) => b.id))) {
    await page.$eval('#' + g, (el) => el.click()); await page.waitForTimeout(300);
    for (const t of await page.$$eval('[aria-label="Dossier tabs"] [role="tab"]', (bs) => bs.map((b) => b.id))) {
      await page.$eval('#' + t, (el) => el.click()); await page.waitForTimeout(700);
      const file = `${townKey}-${audience}-${t.replace('sf-tab-', '')}-${width}.png`;
      await page.screenshot({ path: path.join(outDir, file), fullPage: true }); shots.push(file);
    }
  }
  console.log(JSON.stringify({ town: name, audience, width, shots: shots.length }));
  await browser.close();
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
