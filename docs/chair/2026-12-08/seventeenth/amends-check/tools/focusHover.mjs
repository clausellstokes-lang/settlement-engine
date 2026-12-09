// focusHover.mjs (AMENDS CHECK 1, B): the first Compendium row, by keyboard focus (pictures focused and blurred,
// pixels counted) and by pointer (the label's and the line's ink, the row's background, at rest and on hover).
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { serve } from './serveDist.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [outDir, ...builds] = process.argv.slice(2);
const browser = await chromium.launch();
for (const b of builds) {
  const [name, dir] = b.split('='); const srv = await serve(dir);
  for (const w of [1440, 390]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    await ctx.route(/^(?!http:\/\/127\.0\.0\.1).*/, (r) => r.abort());
    const page = await ctx.newPage();
    await page.goto(srv.url + '/about/guide', { waitUntil: 'networkidle' }); await page.evaluate(() => document.fonts.ready);
    const link = page.locator('a[href="/compendium?tab=tiers"]');
    let n = 0; while (n < 300 && (await page.evaluate(() => document.activeElement?.getAttribute('href'))) !== '/compendium?tab=tiers') { await page.keyboard.press('Tab'); n += 1; }
    await page.waitForTimeout(200);
    const clip = await link.evaluate((a) => { const r = (a.closest('li') || a).getBoundingClientRect(); return { x: Math.max(0, r.left - 6), y: Math.max(0, r.top - 6), width: r.width + 12, height: r.height + 12 }; });
    writeFileSync(`${outDir}/focus-${name}-${w}-on.png`, await page.screenshot({ clip }));
    await page.evaluate(() => document.activeElement.blur()); await page.waitForTimeout(100);
    writeFileSync(`${outDir}/focus-${name}-${w}-off.png`, await page.screenshot({ clip }));
    const inks = () => link.evaluate((a) => { const row = a.closest('li') || a; const spans = [...row.querySelectorAll('span')]; const c = (e) => e ? getComputedStyle(e).color.replace(/rgb\(|\)| /g, '') : '-';
      return `label ${c(spans[0] || a)} line ${c(spans[1])} bg ${getComputedStyle(a).backgroundColor.replace(/rgba?\(|\)| /g, '')} underline(label) ${getComputedStyle(spans[0] || a).textDecorationLine}`; });
    const rest = await inks();
    const r = await link.evaluate((a) => { const q = (a.closest('li') || a).getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; });
    await page.mouse.move(r[0], r[1]); await page.waitForTimeout(200);
    console.log(`${name}@${w}: tabs ${n}; at rest: ${rest} | hover: ${await inks()}`);
    await ctx.close();
  }
  await srv.close();
}
await browser.close();
