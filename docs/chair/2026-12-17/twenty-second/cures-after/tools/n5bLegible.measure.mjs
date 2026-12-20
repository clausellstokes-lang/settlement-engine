// CURES AFTER 15, unit (5b)/(5c), measure only (built site). MODE=rest|pointer, LT = the ground's R+G+B above which a word's pixel counts as off the ink (384 = mid grey).
// CURES AFTER 16, (5c): THE GROUND CAPTURE MADE RIGHT. The words wear a stroke (-webkit-text-stroke 0.35 px of their own light colour) and an
// underline; the old ground capture hid only the fill, so the stroke and the underline stood in the ground and counted as letters off the ink
// (5 to 45 per option under the pointer on the tip). The ground now hides fill, stroke, underline and shadow (inline, `!important`, since the a11y sheet sets the stroke and the underline
// `!important`), and the pointer stays where it is
// between the two captures (no move away and back). The underline is counted with the letters (stricter). Optional 5th argument: the slugs.
// MODE=grey: the option pressed and the pointer on its neighbour (the pressed one's blot thins to the grey, `blot.css` (b)).
// The row is scrolled to the viewport's middle (a wrapped row's second line stood under the dark band at the viewport's foot).
// legible.mjs <base> <W>: each option of the Institutions and Powers rows pressed in turn (at rest, pointer away): the count of the
// word's pixels that fall where the blot left the paper light (the word's own colour is light on a blot), i.e. letters off the ink.
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
const [BASE, Ws, CSS = '', SLUGS = 'institutions,powers,operations'] = process.argv.slice(2); const W = +Ws; const phone = W < 600;
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const helper = await (await b.newContext()).newPage();
const LT = +(process.env.LT || 480);
const off = (t, g) => helper.evaluate(async ([t, g, lt]) => {
  const px = async (s) => { const bm = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()); const cv = new OffscreenCanvas(bm.width, bm.height); const c = cv.getContext('2d'); c.drawImage(bm, 0, 0); return c.getImageData(0, 0, bm.width, bm.height).data; };
  const [T, G] = [await px(t), await px(g)]; let glyph = 0, offInk = 0;
  for (let k = 0; k < T.length; k += 4) { const d = Math.abs(T[k] - G[k]) + Math.abs(T[k + 1] - G[k + 1]) + Math.abs(T[k + 2] - G[k + 2]); if (d > 60) { glyph++; if (G[k] + G[k + 1] + G[k + 2] > lt) offInk++; } }
  return [glyph, offInk]; }, [t, g, LT]);
for (const slug of SLUGS.split(',')) {
  const ctx = await b.newContext({ deviceScaleFactor: 1, viewport: { width: W, height: 900 }, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' });
  const p = await ctx.newPage(); await p.goto(`${BASE}/compendium/${slug}`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(2500);
  if (CSS) { await p.addStyleTag({ content: CSS }); await p.waitForTimeout(500); }
  const row = p.locator('.cx-filters').first(); await row.evaluate((e) => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(300);
  const n = await row.locator('button').count(); const out = [];
  for (let i = 0; i < n; i++) {
    const btn = row.locator('button').nth(i);
    if (process.env.MODE === 'pointer') { await row.locator('button').nth(i === 0 ? 1 : 0).click(); await btn.hover(); } else if (process.env.MODE === 'grey') { await btn.click(); await row.locator('button').nth(i === n - 1 ? i - 1 : i + 1).hover(); } else { await btn.click(); await p.mouse.move(0, 0); }
    await p.waitForTimeout(400);
    const r = await btn.boundingBox(); const clip = { x: r.x - 4, y: r.y, width: r.width + 8, height: r.height };
    const withText = (await p.screenshot({ clip })).toString('base64');
    const HIDE = [['color', 'transparent'], ['-webkit-text-fill-color', 'transparent'], ['-webkit-text-stroke-color', 'transparent'], ['text-decoration-color', 'transparent'], ['text-shadow', 'none'], ['transition', 'none']];
    await btn.evaluate((e, H) => { for (const [k, v] of H) e.style.setProperty(k, v, 'important'); }, HIDE); await p.waitForTimeout(150);
    const ground = (await p.screenshot({ clip })).toString('base64');
    await btn.evaluate((e, H) => { for (const [k] of H) e.style.removeProperty(k); }, HIDE); await p.waitForTimeout(100);
    const [g, o] = await off(withText, ground); out.push(`${(await btn.textContent()).trim()} ${o}/${g}`);
  }
  console.log(`${slug} @${W}: ${out.join(', ')}`); await ctx.close();
}
await b.close();
