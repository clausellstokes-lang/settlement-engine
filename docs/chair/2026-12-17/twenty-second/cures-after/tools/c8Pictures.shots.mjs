// CURES AFTER 13's pictures for C8 (b) (the Library card's "Actions" menu stands whole): the last card's menu open, one card and six,
// at 1440 and 390, old (the lane before the unit, built) beside new (after it, built), one sheet per width and count.
// node c8Pictures.shots.mjs <outDir> [oldUrl] [newUrl] [oldSha] [newSha]. Servers: `vite preview` of each `vite build --mode e2e`.
// The saves and the mock account are e2e/library-card-menu.spec.js's. A record of how the pictures were made, not a test.
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';

const [OUT, OLD = 'http://localhost:4302', NEW = 'http://localhost:4305', OLDSHA = 'old', NEWSHA = 'new'] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const NAMES = ['Ashford', 'Brindle', 'Coldwater', 'Dunmere', 'Eastmere', 'Fallowby'];
const save = (i) => ({ id: `menu-${i}`, name: NAMES[i], tier: 'town', timestamp: '2026-01-01T00:00:00.000Z', settlement: { id: `menu-${i}`, name: NAMES[i], tier: 'town', population: 1500, config: {}, institutions: [], powerStructure: { factions: [], conflicts: [] }, npcs: [], economicState: { primaryExports: [], primaryImports: [], activeChains: [] }, activeConditions: [], neighbourNetwork: [] }, campaignState: { phase: 'draft', eventLog: [], locks: {} } });
const AUTH = { user: { id: 'mock-e2e', email: 'dm@example.test', user_metadata: {} }, session: { access_token: 'mock-token' }, tier: 'premium', role: 'user', displayName: 'DM', isFounder: false, needsVerification: false };
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
for (const W of [1440, 390]) {
  for (const count of [1, 6]) {
    for (const [tag, base] of [['old', OLD], ['new', NEW]]) {
      const phone = W < 600;
      const ctx = await browser.newContext({ deviceScaleFactor: 1, viewport: { width: W, height: phone ? 844 : 900 }, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' });
      const page = await ctx.newPage();
      await page.addInitScript(({ saves, auth }) => { localStorage.clear(); localStorage.setItem('dnd_settlement_saves', JSON.stringify(saves)); localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); }, { saves: Array.from({ length: count }, (_, i) => save(i)), auth: AUTH });
      await page.goto(`${base}/settlements`);
      const button = page.getByRole('button', { name: /^Actions for / }).last();
      await button.waitFor({ timeout: 60_000 });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(1200);
      await button.scrollIntoViewIfNeeded();
      await button.click();
      await page.getByRole('menu').waitFor();
      await page.mouse.move(0, 0);
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${OUT}/c8-${W}-${count}-${tag}.png` });
      await ctx.close();
    }
    const cw = W === 1440 ? 720 : 390;
    const img = (t) => `<img style="width:${cw}px;border:1px solid #999" src="data:image/png;base64,${readFileSync(`${OUT}/c8-${W}-${count}-${t}.png`).toString('base64')}">`;
    const page = await browser.newPage({ deviceScaleFactor: 1, viewport: { width: cw * 2 + 48, height: 600 } });
    await page.setContent(`<html><body style="margin:0;background:#fff;font:15px sans-serif"><h1 style="margin:8px;font-size:18px">C8 (b), the Library card's menu stands whole: the last card's menu open, ${count} card(s), old beside new at ${W}</h1>
      <p style="margin:0 8px 6px">This lane does not hold everything of the combined copy (the paper's last work, the blots of BLOT EACH among others): the page's paper and buttons here are this lane's, not the combined copy's.</p>
      <div style="display:flex;gap:16px;padding:0 8px"><figure style="margin:0"><figcaption>OLD (the lane at ${OLDSHA})</figcaption>${img('old')}</figure>
      <figure style="margin:0"><figcaption>NEW (the lane with C8 (b), ${NEWSHA})</figcaption>${img('new')}</figure></div></body></html>`);
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${OUT}/c8-menu-${W}-${count}-old-new.png`, fullPage: true });
    await page.close();
    for (const t of ['old', 'new']) rmSync(`${OUT}/c8-${W}-${count}-${t}.png`);
  }
}
await browser.close();
