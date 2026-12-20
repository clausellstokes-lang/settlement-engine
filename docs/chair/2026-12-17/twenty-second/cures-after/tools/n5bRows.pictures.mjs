// CURES AFTER 15, unit (5b): pictures of each Compendium row of options, OLD (the lane's tip, built) above NEW (after, built).
// At 1440 a later option chosen and the pointer on its neighbour (the pair that met at 27 px); at 390 at rest.
// node n5bRows.pictures.mjs <outDir> <oldBase> <newBase>
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
import { writeFileSync } from 'node:fs';
const [OUT, OLD, NEW] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const ROWS = [['institutions', 'Village', 'Town'], ['powers', 'Magic', 'Criminal'], ['operations', 'Macro', 'Mechanical'], ['living-world', null, null]];
const grab = async (base, slug, W, chosen, pointer) => {
  const phone = W < 600;
  const ctx = await b.newContext({ deviceScaleFactor: 2, viewport: { width: W, height: 900 }, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' });
  const p = await ctx.newPage(); await p.goto(`${base}/compendium/${slug}`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(2500);
  const row = p.locator('.cx-filters').first(); await row.scrollIntoViewIfNeeded();
  if (!phone && chosen) { await row.getByRole('button', { name: chosen, exact: true }).click(); await p.waitForTimeout(300); await row.getByRole('button', { name: pointer, exact: true }).hover(); await p.waitForTimeout(400); }
  const r = await row.boundingBox();
  const buf = await p.screenshot({ clip: { x: Math.max(0, r.x - 30), y: Math.max(0, r.y - 24), width: Math.min(W - Math.max(0, r.x - 30), phone ? W : 680), height: r.height + 48 } });
  await ctx.close(); return buf;
};
const helper = await (await b.newContext()).newPage();
for (const [slug, chosen, pointer] of ROWS) for (const W of [1440, 390]) {
  const [o, n] = [await grab(OLD, slug, W, chosen, pointer), await grab(NEW, slug, W, chosen, pointer)];
  const png = await helper.evaluate(async ([o, n]) => {
    const im = async (s) => createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob());
    const [A, B] = [await im(o), await im(n)]; const gap = 24; const w = Math.max(A.width, B.width);
    const cv = new OffscreenCanvas(w, A.height + B.height + gap); const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
    g.drawImage(A, 0, 0); g.fillStyle = '#888'; g.fillRect(0, A.height + gap / 2 - 1, w, 2); g.drawImage(B, 0, A.height + gap);
    const bl = await cv.convertToBlob({ type: 'image/png' }); const ab = new Uint8Array(await bl.arrayBuffer()); let s = ''; for (const x of ab) s += String.fromCharCode(x); return btoa(s);
  }, [o.toString('base64'), n.toString('base64')]);
  writeFileSync(`${OUT}/n5b-${slug}-${W}.png`, Buffer.from(png, 'base64'));
}
await b.close();
