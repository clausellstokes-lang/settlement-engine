// CURES AFTER 16, unit (5c): pictures of the Institutions and Powers rows of options, OLD (the lane's tip before the unit, built)
// above NEW (after, built), the row scrolled to the viewport's middle. At 1440 the option whose letters stood on the pale fade on
// the tip pressed ("Village", "Magic") and the pointer on its right neighbour; at 390 at rest with that option pressed
// ("Metropolis", "Magic", the phone's worst on the tip). node n5cLegible.pictures.mjs <outDir> <oldBase> <newBase>
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
import { writeFileSync } from 'node:fs';
const [OUT, OLD, NEW] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const SHOTS = [['institutions', 1440, 'Village', 'Town'], ['institutions', 390, 'Metropolis', null], ['powers', 1440, 'Magic', 'Criminal'], ['powers', 390, 'Magic', null]];
const grab = async (base, slug, W, chosen, pointer) => {
  const phone = W < 600;
  const ctx = await b.newContext({ deviceScaleFactor: 2, viewport: { width: W, height: 900 }, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' });
  const p = await ctx.newPage(); await p.goto(`${base}/compendium/${slug}`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(2500);
  const row = p.locator('.cx-filters').first(); await row.evaluate((e) => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(300);
  await row.getByRole('button', { name: chosen, exact: true }).click(); await p.waitForTimeout(300);
  if (pointer) { await row.getByRole('button', { name: pointer, exact: true }).hover(); } else { await p.mouse.move(0, 0); }
  await p.waitForTimeout(400);
  const r = await row.boundingBox();
  const buf = await p.screenshot({ clip: { x: Math.max(0, r.x - 30), y: Math.max(0, r.y - 24), width: Math.min(W - Math.max(0, r.x - 30), phone ? W : 680), height: r.height + 48 } });
  await ctx.close(); return buf;
};
const helper = await (await b.newContext()).newPage();
for (const [slug, W, chosen, pointer] of SHOTS) {
  const [o, n] = [await grab(OLD, slug, W, chosen, pointer), await grab(NEW, slug, W, chosen, pointer)];
  const png = await helper.evaluate(async ([o, n]) => {
    const im = async (s) => createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob());
    const [A, B] = [await im(o), await im(n)]; const gap = 24; const w = Math.max(A.width, B.width);
    const cv = new OffscreenCanvas(w, A.height + B.height + gap); const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
    g.drawImage(A, 0, 0); g.fillStyle = '#888'; g.fillRect(0, A.height + gap / 2 - 1, w, 2); g.drawImage(B, 0, A.height + gap);
    const bl = await cv.convertToBlob({ type: 'image/png' }); const ab = new Uint8Array(await bl.arrayBuffer()); let s = ''; for (const x of ab) s += String.fromCharCode(x); return btoa(s);
  }, [o.toString('base64'), n.toString('base64')]);
  writeFileSync(`${OUT}/n5c-${slug}-${W}.png`, Buffer.from(png, 'base64'));
}
await b.close();
