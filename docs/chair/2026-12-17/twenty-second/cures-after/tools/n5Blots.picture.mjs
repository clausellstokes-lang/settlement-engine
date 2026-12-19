// CURES AFTER 14, unit (5): the one pair the measure found (n5Blots.measure.mjs): on /compendium/institutions at 1440, the pointer
// on "Thorpe" beside the chosen "All sizes". Two pictures of the size filter's row, at rest and with the pointer on "Thorpe", each
// enlarged twice. node n5Blots.picture.mjs <outDir> [url]. A record.
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
const [OUT, BASE = 'http://localhost:4310'] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
const p = await ctx.newPage();
await p.goto(`${BASE}/compendium/institutions`); await p.waitForTimeout(2500); await p.evaluate(() => document.fonts.ready);
const row = p.locator('.cx-filters').first(); await row.scrollIntoViewIfNeeded(); await p.mouse.move(0, 0); await p.waitForTimeout(400);
const r = await row.boundingBox(); const clip = { x: r.x - 24, y: r.y - 16, width: 300, height: r.height + 32 };
await p.screenshot({ path: `${OUT}/n5-institutions-filter-rest-1440.png`, clip });
await p.locator('.cx-filters button').nth(1).hover(); await p.waitForTimeout(400);
await p.screenshot({ path: `${OUT}/n5-institutions-filter-pointer-on-thorpe-1440.png`, clip });
await b.close();
