// CURES AFTER 16, (32b): pictures OLD (built, before) beside NEW (built, after) of the About page's mechanism band
// ("How a settlement is forged") at 1440 and 390. node c32bAboutBand.pictures.mjs <outDir> <oldBase> <newBase>
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
import { writeFileSync } from 'node:fs';
const [OUT, OLD, NEW] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const grab = async (base, W) => {
  const phone = W < 600;
  const ctx = await b.newContext({ deviceScaleFactor: 1, viewport: { width: W, height: 1600 }, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' });
  const p = await ctx.newPage(); await p.goto(base + '/about/what-this-is'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(2500);
  const h = p.getByRole('heading', { name: 'How a settlement is forged' }).first();
  const top = await h.evaluate((e) => e.getBoundingClientRect().top + window.scrollY);
  const buf = await p.screenshot({ fullPage: true, clip: { x: 0, y: Math.max(0, top - 40), width: W, height: phone ? 1300 : 900 } });
  await ctx.close(); return buf;
};
const helper = await (await b.newContext()).newPage();
for (const W of [1440, 390]) {
  const [o, n] = [await grab(OLD, W), await grab(NEW, W)];
  const png = await helper.evaluate(async ([o, n]) => {
    const im = async (s) => createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob());
    const [A, B] = [await im(o), await im(n)]; const gap = 24; const h = Math.max(A.height, B.height);
    const cv = new OffscreenCanvas(A.width + B.width + gap, h); const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
    g.drawImage(A, 0, 0); g.fillStyle = '#888'; g.fillRect(A.width + gap / 2 - 1, 0, 2, h); g.drawImage(B, A.width + gap, 0);
    const bl = await cv.convertToBlob({ type: 'image/png' }); const ab = new Uint8Array(await bl.arrayBuffer()); let s = ''; for (const x of ab) s += String.fromCharCode(x); return btoa(s);
  }, [o.toString('base64'), n.toString('base64')]);
  writeFileSync(`${OUT}/c32b-about-band-${W}-old-new.png`, Buffer.from(png, 'base64'));
}
await b.close();
