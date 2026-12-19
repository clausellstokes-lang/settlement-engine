// Pictures old beside new from the built sites. node shots.mjs <oldURL> <newURL> <oldConfURL> <newConfURL> <outDir> <settlement.json>
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { stillInit, saveRecord } from '/home/user/settlement-engine/e2e/support/pageProof.js';
const [OLD, NEW, COLD, CNEW, OUT, STJ] = process.argv.slice(2);
const st = JSON.parse(readFileSync(STJ, 'utf8'));
const AUTH = { user: { id: 'proof-free', email: 'gm@example.test', user_metadata: {} }, session: { access_token: 'mock-token' }, tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true };
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const log = [];
async function stubGallery(page) {
  const names = ['Dunham', 'Cnocby', 'Mossgate'];
  const tile = (i) => ({ id: `srv-${i}`, public_slug: names[i].toLowerCase(), name: names[i], tier: 'village', published_at: `2026-11-0${i + 1}T10:00:00Z`, view_count: 12, is_curated: false, gallery_description: '', gallery_image_url: '', gallery_tags: [], population: st.population || 900, data: { ...st, name: names[i] }, author_name: 'A game master', net_votes: i, total_count: 3, terrain: 'river', comment_count: 3 });
  const comments = [
    { id: 'c1', body: 'We ran the harbour feud from this for three sessions; the guild table held up.', created_at: '2026-11-03T10:00:00Z', author_label: 'A game master', is_maker: true, is_pinned: true, like_count: 4, reply_count: 1 },
    { id: 'c2', body: 'The tannery rumour is a great hook. Stealing it for my own coast town.', created_at: '2026-11-04T10:00:00Z', author_label: 'Wanderer of the fens', like_count: 2, reply_count: 0 },
    { id: 'c3', body: 'Who holds the ferry toll here? I could not find it in the houses.', created_at: '2026-11-05T10:00:00Z', author_label: 'Cartographer', like_count: 0, reply_count: 0 },
  ];
  await page.route('https://mock.supabase.co/**', async (r) => {
    const m = /rpc\/([a-z_]+)/.exec(r.request().url()); const fn = m ? m[1] : '';
    let pd = {}; try { pd = r.request().postDataJSON() || {}; } catch { pd = {}; }
    let body = [];
    if (fn === 'list_gallery_dossiers') body = names.map((_, i) => tile(i));
    else if (fn === 'get_gallery_dossier') body = pd.dossier_slug === 'dunham' ? [tile(0)] : [];
    else if (fn === 'list_gallery_comments') body = comments;
    else if (fn === 'list_gallery_comment_replies') body = [{ id: 'c1r', body: 'The guild table is the best part.', created_at: '2026-11-03T12:00:00Z', author_label: 'Cartographer', reply_to_id: 'c1', thread_id: 'c1', like_count: 0, answering_label: 'A game master' }];
    else if (/^get_|count/.test(fn)) body = null;
    await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
}
async function forge(page, base, width) {
  await page.context().clock.setFixedTime(new Date('2026-11-20T12:00:00Z'));
  await page.addInitScript(stillInit, { seed: 20261218, storage: { settlement_mock_auth: JSON.stringify(AUTH), dnd_settlement_saves: JSON.stringify([saveRecord(st)]) } });
  await page.setViewportSize({ width, height: width < 600 ? 844 : 900 });
  await page.goto(base + '/settlements/proof-save-1');
  await page.locator('.lk-tabs__groups').first().waitFor({ timeout: 60_000 });
  await page.waitForTimeout(1500);
}
async function pageOf(base, width, conf) {
  const ctx = await browser.newContext({ deviceScaleFactor: 1, viewport: { width, height: width < 600 ? 844 : 900 }, isMobile: width < 600, hasTouch: width < 600 });
  const page = await ctx.newPage();
  if (conf) await stubGallery(page);
  return { ctx, page };
}
async function shot(page, sel, file, full) {
  await page.mouse.move(0, 0); await page.waitForTimeout(400);
  if (sel) { const el = page.locator(sel).first(); if (!(await el.count()) || !(await el.isVisible())) { console.log('MISSING', sel, file); return false; } try { await el.scrollIntoViewIfNeeded({ timeout: 5000 }); await page.waitForTimeout(300); await el.screenshot({ path: file, timeout: 10000 }); } catch (e) { console.log('FAIL', sel, file, e.message.split('\n')[0]); return false; } }
  else await page.screenshot({ path: file, fullPage: !!full });
  return true;
}
async function openTab(page, name) {
  const t = page.locator('.lk-tabs__groups [role="tab"], [role="tab"]', { hasText: name }).first();
  if (await t.count()) { await t.click(); await page.waitForTimeout(1200); return true; }
  return false;
}
async function pair(name, fn) {
  const files = [];
  for (const [label, base] of [['old', OLD], ['new', NEW]]) { const f = `${OUT}/${name}-${label}.png`; const ok = await fn(base, f, label); files.push(ok ? f : null); }
  log.push({ name, files });
}
const TABS = async (page) => page.$$eval('[role="tab"]', (ts) => ts.map((t) => t.textContent.trim()).filter(Boolean));
for (const W of [1440, 390]) {
  for (const label of ['old', 'new']) {
    const base = label === 'old' ? OLD : NEW;
    const { ctx, page } = await pageOf(base, W, false);
    await forge(page, base, W);
    if (label === 'old') console.log('TABS', W, JSON.stringify(await TABS(page)));
    await shot(page, null, `${OUT}/overview-${W}-${label}.png`, false);
    await shot(page, null, `${OUT}/overview-whole-${W}-${label}.png`, true);
    await shot(page, '.lk-tabs__groups', `${OUT}/control-tabgroups-${W}-${label}.png`);
    if (W < 600) { const c = page.locator('.lk-dr-row__ctl').first(); if (await c.count()) { await c.click(); await page.waitForTimeout(800); } await shot(page, '.lk-dr-row__more', `${OUT}/bookmark-${W}-${label}.png`); await shot(page, '.lk-dr-row__menu .lk-dr__verbs', `${OUT}/control-actionpress-${W}-${label}.png`); await c.click().catch(() => {}); await page.waitForTimeout(500); }
    await shot(page, 'aside.lk-dr', `${OUT}/bookmark-${W}-${label}.png`);
    await shot(page, 'aside.lk-dr .lk-dr__actions', `${OUT}/control-actionpress-${W}-${label}.png`);
    await shot(page, 'aside.lk-dr nav.lk-sl-list', `${OUT}/control-sectionlinks-${W}-${label}.png`);
    const groupTab = async (g) => { const t = page.locator('.lk-tabs__groups [role="tab"]', { hasText: new RegExp('^' + g + '$', 'i') }).first(); if (await t.count()) { await t.click(); await page.waitForTimeout(1200); return true; } return false; };
    const subTab = async (n) => { const t = page.locator('[role="tab"]:not(.lk-tabs__group)', { hasText: new RegExp('^' + n + '$', 'i') }).first(); if (await t.count() && await t.isVisible()) { await t.click(); await page.waitForTimeout(1200); return true; } return false; };
    for (const [g, sub, key] of [['Systems', 'Economics', 'fields'], ['World', 'NPCs', 'cards'], ['Systems', 'Institutions', 'cards2'], ['Systems', 'Power', 'fold']]) {
      await groupTab(g); if (label === 'old') console.log('SUBTABS', W, g, JSON.stringify(await TABS(page)));
      const ok = await subTab(sub); if (!ok) { console.log('NOSUB', g, sub); continue; }
      await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(400);
      await shot(page, null, `${OUT}/tab-${key}-${sub}-${W}-${label}.png`, false);
      if (key === 'fold') await shot(page, '.lk-fold__summary', `${OUT}/control-foldsummary-${W}-${label}.png`);
    }
    await ctx.close();
    const c = await pageOf(label === 'old' ? COLD : CNEW, W, true);
    await c.page.goto((label === 'old' ? COLD : CNEW) + '/gallery/dunham');
    await c.page.locator('[role="tabpanel"]').first().waitFor({ timeout: 30_000 }).catch(() => {});
    await c.page.waitForTimeout(2000);
    await shot(c.page, null, `${OUT}/gallery-top-${W}-${label}.png`, false);
    { const t = c.page.locator('[role="tab"]', { hasText: /^community$/i }).first(); if (await t.count()) { await t.click(); await c.page.waitForTimeout(2500); } }
    await shot(c.page, 'article.gv-community:has(#gv-comments-part)', `${OUT}/gallery-comments-${W}-${label}.png`);
    await c.ctx.close();
  }
}
writeFileSync(`${OUT}/log.json`, JSON.stringify(log, null, 1));
await browser.close();
