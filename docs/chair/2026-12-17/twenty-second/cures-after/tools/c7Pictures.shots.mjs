// CURES AFTER 12's pictures and heights for C7 (a settlement's sections do not fold): old (the merged base, built) beside new
// (this lane, built), at 1440 and 390, on the saved village of e2e/support/pageProof.js.
// node c7Pictures.shots.mjs <outDir> [oldUrl] [newUrl]
// Each picture is framed on the tab's panel (`[role="tabpanel"]`), so the bookmark's box stands out of the frame. Beside the
// pictures it writes heights.json: for each tab and width, the page's height old and new, and the sections the old page drew
// folded at first paint. A record of how the pictures were made, not a test. Servers: `vite preview` of each `vite build --mode e2e`.
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { stillInit, makeSettlement, storageOf, FIXED_TIME } from '/home/user/settlement-engine/e2e/support/pageProof.js';

const [OUT, OLD = 'http://localhost:4301', NEW = 'http://localhost:4302'] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const st = await makeSettlement('/home/user/settlement-engine');
const storage = storageOf({ who: 'free', seed: ['save'] }, st);
const TABS = ['history', 'economics', 'defense', 'resources', 'viability'];
const PICTURED = new Set(['history', 'economics', 'defense']);
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });

async function settle(page) {
  await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'), null, { timeout: 60_000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1200);
  await page.mouse.move(0, 0);
}

async function openTab(page, tab) {
  for (const g of await page.locator('[id^="sf-group-"]').all()) {
    if (await page.locator(`#sf-tab-${tab}`).count()) break;
    await g.click();
    await page.waitForTimeout(300);
  }
  await page.locator(`#sf-tab-${tab}`).click();
  await settle(page);
}

const heights = [];
for (const tab of TABS) {
  for (const W of [1440, 390]) {
    const row = { tab, width: W };
    for (const [tag, base] of [['before', OLD], ['after', NEW]]) {
      const phone = W < 600;
      const ctx = await browser.newContext({ deviceScaleFactor: 1, viewport: { width: W, height: phone ? 844 : 900 }, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' });
      const page = await ctx.newPage();
      await page.clock.setFixedTime(new Date(FIXED_TIME));
      await page.addInitScript(stillInit, { seed: 20261219, storage });
      await page.goto(`${base}/settlements/proof-save-1`);
      await page.locator('[role="tabpanel"]').waitFor({ timeout: 60_000 });
      await settle(page);
      await openTab(page, tab);
      row[tag] = await page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight));
      row[`${tag}Folded`] = await page.evaluate(() => [...document.querySelectorAll('[role="tabpanel"] details.lk-secfold:not([open]) h2')].map((h) => h.textContent));
      row[`${tag}Sections`] = await page.evaluate(() => document.querySelectorAll('[role="tabpanel"] .lk-secfold').length);
      if (PICTURED.has(tab)) {
        const h = row[tag];
        await page.setViewportSize({ width: W, height: Math.min(h, 12000) });
        await page.waitForTimeout(600);
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(300);
        const file = `${OUT}/c7-${tab}-${W}-${tag}.png`;
        await page.locator('[role="tabpanel"]').screenshot({ path: file });
        console.log(file);
      }
      await ctx.close();
    }
    heights.push(row);
    console.log(JSON.stringify(row));
  }
}
writeFileSync(`${OUT}/heights.json`, `${JSON.stringify(heights, null, 1)}\n`);
await browser.close();
