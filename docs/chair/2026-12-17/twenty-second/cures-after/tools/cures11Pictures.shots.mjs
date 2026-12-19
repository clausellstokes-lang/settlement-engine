// CURES AFTER 11's pictures, old (the merged base, built) beside new (this lane, built), at 1440 and 390.
// node cures11Pictures.shots.mjs <outDir> <prefix> <scenes.json> [oldUrl] [newUrl]
// scenes.json: [{ "name": "front", "path": "/compendium", "storage": { key: value }, "full": true }]
// A record of how the pictures were made, not a test. Servers: `vite preview` of each `vite build --mode e2e`.
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
import { readFileSync, mkdirSync } from 'node:fs';
import { stillInit } from '/home/user/settlement-engine/e2e/support/pageProof.js';

const [OUT, PREFIX, SCENES, OLD = 'http://localhost:4301', NEW = 'http://localhost:4302'] = process.argv.slice(2);
const scenes = JSON.parse(readFileSync(SCENES, 'utf8'));
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });

async function settle(page) {
  await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'), null, { timeout: 60_000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1500);
  await page.mouse.move(0, 0);
}

for (const sc of scenes) {
  for (const W of [1440, 390]) {
    for (const [tag, base] of [['before', OLD], ['after', NEW]]) {
      const phone = W < 600;
      const ctx = await browser.newContext({ deviceScaleFactor: 1, viewport: { width: W, height: phone ? 844 : 900 }, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' });
      const page = await ctx.newPage();
      await page.clock.setFixedTime(new Date('2026-12-01T12:00:00Z'));
      await page.addInitScript(stillInit, { seed: 20261219, storage: sc.storage || {} });
      await page.goto(base + sc.path);
      await settle(page);
      if (sc.click) { await page.getByText(sc.click, { exact: false }).first().click().catch(() => {}); await settle(page); }
      const file = `${OUT}/${PREFIX}-${sc.name}-${W}-${tag}.png`;
      if (sc.full !== false) {
        const h = await page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight));
        await page.setViewportSize({ width: W, height: Math.min(h, 8000) });
        await page.waitForTimeout(800);
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(300);
      }
      await page.screenshot({ path: file });
      console.log(file, new URL(page.url()).pathname + new URL(page.url()).search);
      await ctx.close();
    }
  }
}
await browser.close();
