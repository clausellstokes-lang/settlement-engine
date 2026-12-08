// G4 (and G3 a/b): the same pages read on the doors' base and on the join, every door open / closed / one at a time.
const { chromium } = require('playwright');
const fs = require('fs');
const { readPage } = require('./reader.cjs');
const [JOIN, BASE] = ['http://localhost:5181', 'http://localhost:5182'];
const DOORS = ['realm', 'custom-content', 'share-maps', 'share-campaign'];
const PREMIUM = { user: { id: 'mock_reader', email: 'reader@example.test', user_metadata: {} }, session: { access_token: 'mock_token' }, tier: 'premium', role: 'user', displayName: 'Reader', isFounder: false, avatarUrl: null, emailNotifications: true, modelPreference: 'auto', needsVerification: false };
const PAGES = ['/home', '/pricing', '/about/guide', '/about/what-this-is', '/compendium', '/compendium/custom', '/gallery', '/gallery#Maps', '/gallery#Campaigns', '/create', '/settlements', '/account', '/screen', '/terms', '/privacy', '/covenant', '/roadmap', '/founders', '/first-hundred', '/bounty', '/no-such-page', '/realm', 'TOWN'];
const TOWN_TABS = true;
let helper;
async function openDoorsRoute(page, names) {
  if (!names || !names.length) return;
  await page.route(/\/src\/lib\/underDevelopment\.js(?:\?[^#]*)?$/, async (route) => {
    const r = await route.fetch(); const served = await r.text(); const h = { ...r.headers() }; delete h['content-length'];
    await route.fulfill({ status: r.status(), headers: h, body: helper.openDoorsInSource(served, names) });
  });
}
async function settle(page, ms = 700) {
  try { await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'), null, { timeout: 20000 }); } catch {}
  try { await page.waitForLoadState('networkidle', { timeout: 3000 }); } catch {}
  await page.waitForTimeout(ms);
}
async function readAll(b, base, ident, names, saves, label) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(({ auth, saves }) => { try { if (auth) localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); if (saves) localStorage.setItem('dnd_settlement_saves', saves); localStorage.setItem('sf_consent_v1', JSON.stringify({ v: 1, analytics: false, at: 1 })); } catch {} }, { auth: ident === 'premium' ? PREMIUM : null, saves: ident === 'premium' ? saves : null });
  await ctx.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
  const page = await ctx.newPage(); await openDoorsRoute(page, names);
  const out = {};
  for (const p of PAGES) {
    try {
      if (p === 'TOWN') {
        if (ident !== 'premium' || !saves) continue;
        const id = JSON.parse(saves)[0].id;
        await page.goto(base + '/settlements/' + encodeURIComponent(id)); await settle(page, 1500);
        out['TOWN'] = await readPage(page);
        if (TOWN_TABS) {
          const tabs = page.locator('main [role=tab]'); const n = Math.min(await tabs.count(), 12);
          const names = []; for (let i = 0; i < n; i++) names.push(((await tabs.nth(i).textContent()) || '').trim());
          for (let i = 0; i < n; i++) { try { await page.locator('main [role=tab]').nth(i).click({ timeout: 4000 }); await settle(page, 600); out['TOWN#' + names[i]] = await readPage(page); } catch (e) { out['TOWN#' + names[i]] = { err: String(e).slice(0, 80) }; } }
        }
        continue;
      }
      const [path, tab] = p.split('#');
      await page.goto(base + path); await settle(page);
      if (tab) { const t = page.getByRole('tab', { name: new RegExp('^' + tab, 'i') }).or(page.getByRole('button', { name: new RegExp('^' + tab + '$', 'i') })); if (await t.count()) { await t.first().click(); await settle(page, 500); } }
      out[p] = await readPage(page);
    } catch (e) { out[p] = { err: String(e).slice(0, 100) }; }
  }
  await ctx.close(); console.error('read', label, ident, Object.keys(out).length);
  return out;
}
(async () => {
  helper = await import('../../../../../../e2e/support/openDoors.js');
  const b = await chromium.launch();
  // One town, made once on the base by the real UI, then the SAME stored save on every side.
  let saves = fs.existsSync('seed-saves.json') ? fs.readFileSync('seed-saves.json', 'utf8') : null;
  if (!saves) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    await ctx.addInitScript((auth) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch {} }, PREMIUM);
    const page = await ctx.newPage(); await page.goto(BASE + '/create'); await settle(page, 1500);
    const h = page.locator('section[aria-label*="generator"]').first();
    await h.locator('button[data-settlement-size="town"]').click();
    await h.getByRole('button', { name: /Generate a|Forge a|Begin a settlement/i }).first().click();
    await page.getByRole('button', { name: /^Save to Library$/ }).waitFor({ timeout: 90000 });
    await page.getByRole('button', { name: /^Save to Library$/ }).click();
    await page.getByRole('button', { name: /Saved to Library/ }).waitFor({ timeout: 20000 });
    saves = await page.evaluate(() => localStorage.getItem('dnd_settlement_saves'));
    fs.writeFileSync('seed-saves.json', saves); await ctx.close();
  }
  console.error('seed saves bytes', saves.length);
  const R = {};
  for (const ident of ['visitor', 'premium']) {
    R[ident] = {};
    R[ident].base = await readAll(b, BASE, ident, null, saves, 'base');
    R[ident].open = await readAll(b, JOIN, ident, DOORS, saves, 'open');
    R[ident].closed = await readAll(b, JOIN, ident, null, saves, 'closed');
    for (const d of DOORS) R[ident]['only:' + d] = await readAll(b, JOIN, ident, [d], saves, 'only:' + d);
  }
  fs.writeFileSync('g4-out.json', JSON.stringify(R));
  await b.close();
})();
