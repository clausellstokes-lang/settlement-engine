// DOORS CHECK 2 — guarantee 1's saves: write a save on one server, read it on another, doors closed or opened.
// node saveLoad.cjs write <url> <out.json> [seed.json]       -> generates a town for the seeded account, saves it, dumps storage and the listed save
// node saveLoad.cjs read  <url> <in.json> <out.json> <open:0|1>  -> seeds storage from a dump, lists the saves, reports the listed record
const { chromium } = require('playwright');
const fs = require('fs');
const [mode, url, a, b, openFlag] = process.argv.slice(2);
const AUTH = { user: { id: 'dc2-premium', email: 'dc2@example.test', user_metadata: {} }, session: { access_token: 'dc2' }, tier: 'premium', role: 'user', displayName: 'DC2', isFounder: false, needsVerification: false, emailNotifications: true };
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext(); const page = await ctx.newPage();
  const local = mode === 'write' ? (a && fs.existsSync(a) ? JSON.parse(fs.readFileSync(a, 'utf8')).local : {}) : JSON.parse(fs.readFileSync(a, 'utf8')).local;
  await page.addInitScript(({ local, auth }) => { if (sessionStorage.getItem('__dc2')) return; for (const [k, v] of Object.entries(local)) localStorage.setItem(k, v); localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); sessionStorage.setItem('__dc2', '1'); }, { local, auth: AUTH });
  if (openFlag === '1') await page.route(/\/src\/lib\/underDevelopment\.js(\?[^#]*)?$/, async (route) => { const r = await route.fetch(); const body = (await r.text()).replace(/export const CLOSED_DOORS = Object\.freeze\(\[[\s\S]*?\]\);/, 'export const CLOSED_DOORS = Object.freeze([]);'); const h = { ...r.headers() }; delete h['content-length']; await route.fulfill({ status: r.status(), headers: h, body }); });
  await page.goto(url + '/settlements', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(3000);
  const res = await page.evaluate(async ({ mode }) => {
    const { saves } = await import('/src/lib/saves.js');
    let doorsOpen = null; try { const r = await import('/src/lib/underDevelopment.js'); doorsOpen = r.CLOSED_DOORS.length === 0; } catch { doorsOpen = 'no registry'; }
    if (mode === 'write') {
      const { useStore } = await import('/src/store/index.js'); const s = useStore.getState();
      s.updateConfig({ settType: 'town' });
      const town = await s.generateSettlement('dc2-save-0911');
      await saves.save({ name: town.name, settlement: town });
    }
    const listed = await saves.list();
    const t = listed[0]?.settlement || listed[0];
    return { doorsOpen, n: listed.length, name: t?.name, stamp: t?.customContentProvenance?.environment?.environmentId ?? null, patron: t?.config?.primaryDeityRef ?? null, customInstitutions: (t?.institutions || []).filter((i) => i?.isCustom || /Salt Exchequer/.test(i?.name || '')).map((i) => i.name), listedJson: JSON.stringify(listed) };
  }, { mode });
  const dump = await page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)])));
  fs.writeFileSync(mode === 'write' ? b : b, JSON.stringify({ res, local: dump }));
  const { listedJson, ...show } = res; console.log(JSON.stringify(show)); await br.close();
})().catch((e) => { console.error('FATAL', String(e).slice(0, 300)); process.exit(1); });
