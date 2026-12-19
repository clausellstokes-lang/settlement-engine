// CURES AFTER 15, C8 (a), pictures: a Wanderer's (free) one saved draft in the Library, no campaign line, the switch closed:
// OLD (the lane before the unit, merge 16 taken, built) beside NEW (after, built), at 1440 and 390. The saves and the mock
// account are e2e/library-card-menu.spec.js's, the tier free. node c8aEmptyMenu.pictures.mjs <outDir> <oldUrl> <newUrl> <oldSha> <newSha>
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
const [OUT, OLD, NEW, OLDSHA, NEWSHA] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const SAVE = { id: 'menu-0', name: 'Ashford', tier: 'town', timestamp: '2026-01-01T00:00:00.000Z', settlement: { id: 'menu-0', name: 'Ashford', tier: 'town', population: 1500, config: {}, institutions: [], powerStructure: { factions: [], conflicts: [] }, npcs: [], economicState: { primaryExports: [], primaryImports: [], activeChains: [] }, activeConditions: [], neighbourNetwork: [] }, campaignState: { phase: 'draft', eventLog: [], locks: {} } };
const AUTH = { user: { id: 'mock-e2e', email: 'dm@example.test', user_metadata: {} }, session: { access_token: 'mock-token' }, tier: 'free', role: 'user', displayName: 'DM', isFounder: false, needsVerification: false };
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
for (const W of [1440, 390]) {
  for (const [tag, base] of [['old', OLD], ['new', NEW]]) {
    const phone = W < 600;
    const ctx = await browser.newContext({ deviceScaleFactor: 2, viewport: { width: W, height: phone ? 844 : 900 }, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.addInitScript(({ saves, auth }) => { localStorage.clear(); localStorage.setItem('dnd_settlement_saves', JSON.stringify(saves)); localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); }, { saves: [SAVE], auth: AUTH });
    await page.goto(`${base}/settlements`);
    await page.getByRole('button', { name: 'Open Ashford' }).first().waitFor({ timeout: 60_000 });
    await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(1500);
    const n = await page.getByRole('button', { name: /^Actions for / }).count();
    console.log(`${W} ${tag}: "Actions" controls ${n}`);
    const row = page.locator('tr', { has: page.getByRole('button', { name: 'Open Ashford' }) }).first();
    if (await row.count()) await row.scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${OUT}/c8a-${W}-${tag}.png` });
    await ctx.close();
  }
  const cw = W === 1440 ? 720 : 390;
  const img = (t) => `<img style="width:${cw}px;border:1px solid #999" src="data:image/png;base64,${readFileSync(`${OUT}/c8a-${W}-${t}.png`).toString('base64')}">`;
  const page = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: cw * 2 + 48, height: 600 } });
  await page.setContent(`<html><body style="margin:0;background:#fff;font:15px sans-serif"><h1 style="margin:8px;font-size:18px">C8 (a): a card's menu that would hold no line draws no control (a Wanderer's draft, no campaign line)</h1>
    <p style="margin:0 8px 6px">This lane does not hold everything of the combined copy: the chair takes the owner's pictures there.</p>
    <div style="display:flex;gap:16px;padding:0 8px"><figure style="margin:0"><figcaption>OLD (the lane at ${OLDSHA})</figcaption>${img('old')}</figure>
    <figure style="margin:0"><figcaption>NEW (with C8 (a), ${NEWSHA})</figcaption>${img('new')}</figure></div></body></html>`);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/c8a-empty-menu-${W}-old-new.png`, fullPage: true });
  await page.close();
  for (const t of ['old', 'new']) rmSync(`${OUT}/c8a-${W}-${t}.png`);
}
await browser.close();
