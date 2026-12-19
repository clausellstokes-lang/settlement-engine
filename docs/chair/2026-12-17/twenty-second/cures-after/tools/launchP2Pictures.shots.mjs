// P2's pictures, before (the merged base) beside after (this lane), from the built sites.
// node shots.mjs <outDir> <st.json>   (servers: base-local 4301, tip-local 4302, base-conf 4303, tip-conf 4304)
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { stillInit, saveRecord } from '/home/user/settlement-engine/e2e/support/pageProof.js';
const [OUT, STJ] = process.argv.slice(2);
const st = JSON.parse(readFileSync(STJ, 'utf8'));
const URLS = { before: { local: 'http://localhost:4301', conf: 'http://localhost:4303' }, after: { local: 'http://localhost:4302', conf: 'http://localhost:4304' } };
const FREE = { user: { id: 'proof-free', email: 'gm@example.test', user_metadata: {} }, session: { access_token: 'mock-token' }, tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true };
const PAID = { ...FREE, user: { id: 'mock-e2e', email: 'dm@example.test', user_metadata: {} }, tier: 'premium', displayName: 'DM' };
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const log = [];
const rec = (id, name, extra = {}) => ({ ...saveRecord({ ...st, name }), id, name, settlement: { ...st, id, name }, ...extra });

async function ctxFor(width, storage, conf) {
  const phone = width < 600;
  const ctx = await browser.newContext({ deviceScaleFactor: 1, viewport: { width, height: phone ? 844 : 900 }, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.clock.setFixedTime(new Date('2026-12-01T12:00:00Z'));
  await page.addInitScript(stillInit, { seed: 20261219, storage });
  if (conf) await stubGallery(page);
  return { ctx, page };
}
async function settle(page) {
  await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'), null, { timeout: 60_000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1500);
  await page.mouse.move(0, 0);
}
async function stubGallery(page) {
  const tile = { id: 'srv-0', public_slug: 'dunham', name: 'Dunham', tier: 'village', published_at: '2026-11-01T10:00:00Z', view_count: 12, is_curated: false, gallery_description: '', gallery_image_url: '', gallery_tags: [], population: st.population || 900, data: { ...st, name: 'Dunham' }, author_name: 'A game master', net_votes: 1, total_count: 1, terrain: 'river', comment_count: 0 };
  await page.route('https://mock.supabase.co/**', async (r) => {
    const m = /rpc\/([a-z_]+)/.exec(r.request().url()); const fn = m ? m[1] : '';
    let pd = {}; try { pd = r.request().postDataJSON() || {}; } catch { pd = {}; }
    let body = [];
    if (fn === 'list_gallery_dossiers') body = [tile];
    else if (fn === 'get_gallery_dossier') body = pd.dossier_slug === 'dunham' ? [tile] : [];
    else if (/^get_|count/.test(fn)) body = null;
    await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
}
async function shot(page, sel, file, full = false) {
  try {
    if (sel) {
      const el = page.locator(sel).first();
      await el.waitFor({ state: 'visible', timeout: 15_000 });
      await el.scrollIntoViewIfNeeded({ timeout: 5000 }); await page.waitForTimeout(300);
      await el.screenshot({ path: file, timeout: 10_000 });
    } else if (full) {
      // the whole page in one window as tall as the page, so the fixed header and footer stand where a reader meets them
      const vp = page.viewportSize();
      const h = await page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight));
      await page.setViewportSize({ width: vp.width, height: Math.min(h, 8000) }); await page.waitForTimeout(800);
      await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(300);
      await page.screenshot({ path: file });
    } else await page.screenshot({ path: file });
    return true;
  } catch (e) { console.log('FAIL', file, e.message.split('\n')[0]); return false; }
}
const DOSSIER = (auth) => ({ settlement_mock_auth: JSON.stringify(auth), dnd_settlement_saves: JSON.stringify([rec('proof-save-1', st.name)]) });
async function dossier(page, base) {
  await page.goto(base + '/settlements/proof-save-1');
  await page.locator('.lk-tabs__groups').first().waitFor({ timeout: 60_000 });
  await settle(page);
}
const SCENES = {
  // 1. the Library, a frozen settlement at the limit (three active, one frozen by the plan)
  'library-frozen': async (u, W, file) => {
    const saves = [rec('a1', 'Ashford'), rec('a2', 'Brindle'), rec('a3', 'Coldwater'), rec('f1', 'Dunmere', { accessState: 'inactive_plan' })];
    const { ctx, page } = await ctxFor(W, { settlement_mock_auth: JSON.stringify(FREE), dnd_settlement_saves: JSON.stringify(saves) });
    await page.goto(u.local + '/settlements'); await settle(page);
    const row = page.getByText(/active settlements, the limit\./).first();
    let ok;
    if (await row.count()) { await row.scrollIntoViewIfNeeded(); await page.waitForTimeout(300); ok = await shot(page, null, file); }
    else { const fr = page.getByText(/^Frozen/).first(); if (await fr.count()) await fr.scrollIntoViewIfNeeded(); ok = await shot(page, null, file); }
    await ctx.close(); return ok;
  },
  // 2. Pricing (the whole page)
  pricing: async (u, W, file) => {
    const { ctx, page } = await ctxFor(W, {});
    await page.goto(u.local + '/pricing'); await settle(page);
    const ok = await shot(page, null, file, true); await ctx.close(); return ok;
  },
  // 3. the Account's Subscription (free)
  'account-subscription': async (u, W, file) => {
    const { ctx, page } = await ctxFor(W, { settlement_mock_auth: JSON.stringify(FREE) });
    await page.goto(u.local + '/account'); await settle(page);
    const sub = page.getByRole('link', { name: 'Subscription', exact: true }).or(page.getByRole('button', { name: 'Subscription', exact: true })).first();
    if (await sub.count()) { await sub.click(); await page.waitForTimeout(1500); } else console.log('NO SUBSCRIPTION', W);
    const ok = await shot(page, null, file, true); await ctx.close(); return ok;
  },
  // 4. a dossier's Actions
  'dossier-actions': async (u, W, file) => {
    const { ctx, page } = await ctxFor(W, DOSSIER(FREE));
    await dossier(page, u.local);
    let ok;
    if (W < 600) { const c = page.locator('.lk-dr-row__ctl').first(); if (await c.count()) { await c.click(); await page.waitForTimeout(800); } ok = await shot(page, null, file); }
    else ok = await shot(page, null, file);
    await ctx.close(); return ok;
  },
  // 5. a Gallery settlement's page (the configured build, its backend answered from fixed data)
  gallery: async (u, W, file) => {
    const { ctx, page } = await ctxFor(W, {}, true);
    await page.goto(u.conf + '/gallery/dunham');
    await page.locator('[role="tabpanel"]').first().waitFor({ timeout: 30_000 }).catch(() => {});
    await settle(page);
    const ok = await shot(page, null, file); await ctx.close(); return ok;
  },
  // 6. a dossier with the narrative buttons (and the welcome card, where drawn)
  narrative: async (u, W, file) => {
    const { ctx, page } = await ctxFor(W, DOSSIER(FREE));
    await dossier(page, u.local);
    const t = page.getByRole('button', { name: /Narrate this settlement|Generate Narrative/ }).first();
    if (await t.count()) { await t.scrollIntoViewIfNeeded(); await page.waitForTimeout(300); }
    else { const c = page.getByText(/One free narrative/).first(); if (await c.count()) await c.scrollIntoViewIfNeeded(); }
    const ok = await shot(page, null, file); await ctx.close(); return ok;
  },
  // 7. the Rumors tab on the strip (desktop strip at 1440, the phone strip at 390), opened
  rumors: async (u, W, file) => {
    const { ctx, page } = await ctxFor(W, DOSSIER(FREE));
    await dossier(page, u.local);
    const world = page.locator('[role="tab"]', { hasText: /^World$/i }).first();
    if (await world.count() && await world.isVisible()) { await world.click(); await page.waitForTimeout(1000); }
    const tab = page.locator('[role="tab"]', { hasText: /^Rumors/ }).filter({ visible: true }).first();
    if (await tab.count()) { await tab.click(); await page.waitForTimeout(1200); } else console.log('NO RUMORS TAB', W);
    await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(400);
    const ok = await shot(page, null, file); await ctx.close(); return ok;
  },
  // 8. the launch dialog, open from a plain "At launch" line (the Actions box's export)
  'launch-dialog': async (u, W, file) => {
    // No plain "At launch" line is drawn on a page this build reaches (the maker's page, a draft signed out and in, a Gallery
    // visit: hideNotYetUsable); the dialog's one door that stands is the frozen row's "Export PDF" (row 2, gated).
    const saves = [rec('a1', 'Ashford'), rec('a2', 'Brindle'), rec('a3', 'Coldwater'), rec('f1', 'Dunmere', { accessState: 'inactive_plan' })];
    const { ctx, page } = await ctxFor(W, { settlement_mock_auth: JSON.stringify(FREE), dnd_settlement_saves: JSON.stringify(saves) });
    await page.goto(u.local + '/settlements'); await settle(page);
    const row = page.getByText(/active settlements, the limit\./).first();
    if (await row.count()) { await row.scrollIntoViewIfNeeded(); await page.waitForTimeout(300); }
    const line = page.getByRole('button', { name: /^Export PDF/ }).filter({ visible: true }).first();
    if (await line.count()) { await line.click(); await page.waitForTimeout(1200); } else console.log('NO EXPORT PDF', W, u.local);
    const ok = await shot(page, null, file); await ctx.close(); return ok;
  },
  // 9. the campaign's menu place (a premium viewer, one campaign folder)
  'campaign-menu': async (u, W, file) => {
    const campaigns = [{ id: 'camp-head', name: 'The Reach', createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z', settlementIds: ['in-folder'], collapsed: false, mapState: null }];
    const { ctx, page } = await ctxFor(W, { settlement_mock_auth: JSON.stringify(PAID), dnd_settlement_saves: JSON.stringify([rec('in-folder', 'Hearthfell')]), sf_campaigns: JSON.stringify(campaigns), 'sf_campaigns:mock-e2e': JSON.stringify(campaigns) });
    await page.goto(u.local + '/settlements'); await settle(page);
    const menu = page.getByRole('button', { name: /Books and export/ }).first();
    if (await menu.count() && await menu.isVisible()) { await menu.click(); await page.waitForTimeout(600); }
    const head = page.getByRole('button', { name: 'Collapse campaign' }).first();
    if (await head.count()) await head.scrollIntoViewIfNeeded();
    const ok = await shot(page, null, file); await ctx.close(); return ok;
  },
};
const only = process.env.ONLY ? process.env.ONLY.split(',') : Object.keys(SCENES);
for (const name of only) {
  for (const W of [1440, 390]) {
    const files = {};
    for (const label of ['before', 'after']) {
      const f = `${OUT}/${name}-${W}-${label}.png`;
      files[label] = (await SCENES[name](URLS[label], W, f)) ? f : null;
    }
    log.push({ name, W, files });
    console.log(name, W, files.before ? 'ok' : 'MISS', files.after ? 'ok' : 'MISS');
  }
}
writeFileSync(`${OUT}/log.json`, JSON.stringify(log, null, 1));
await browser.close();
