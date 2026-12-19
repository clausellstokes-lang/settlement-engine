// CURES AFTER 16, item (32): pictures OLD (the lane's tip before the unit, built) beside NEW (after, built) of the Compendium's
// front page (its tiles) and its A to Z (the letters' index and the first letters), at 1440 and 390.
// node c32Operations.pictures.mjs <outDir> <oldBase> <newBase>
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
import { writeFileSync } from 'node:fs';
const [OUT, OLD, NEW] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const grab = async (base, path, W) => {
  const phone = W < 600;
  const ctx = await b.newContext({ deviceScaleFactor: 1, viewport: { width: W, height: 1600 }, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' });
  const p = await ctx.newPage(); await p.goto(base + path); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(2500);
  const sel = path === '/compendium' ? 'nav[aria-label="Compendium sections"]' : '#az';
  const el = p.locator(sel).first(); const top = await el.evaluate((e) => e.getBoundingClientRect().top + window.scrollY);
  const start = Math.max(0, top - (path === '/compendium' ? 24 : 260));
  const height = path === '/compendium' ? Math.min(2600, (await el.boundingBox()).height + 48) : 1300;
  const buf = await p.screenshot({ fullPage: true, clip: { x: 0, y: start, width: W, height } });
  await ctx.close(); return buf;
};
const helper = await (await b.newContext()).newPage();
for (const [path, name] of [['/compendium', 'front'], ['/compendium/a-z', 'a-z']]) for (const W of [1440, 390]) {
  const [o, n] = [await grab(OLD, path, W), await grab(NEW, path, W)];
  const png = await helper.evaluate(async ([o, n]) => {
    const im = async (s) => createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob());
    const [A, B] = [await im(o), await im(n)]; const gap = 24; const h = Math.max(A.height, B.height);
    const cv = new OffscreenCanvas(A.width + B.width + gap, h); const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
    g.drawImage(A, 0, 0); g.fillStyle = '#888'; g.fillRect(A.width + gap / 2 - 1, 0, 2, h); g.drawImage(B, A.width + gap, 0);
    const bl = await cv.convertToBlob({ type: 'image/png' }); const ab = new Uint8Array(await bl.arrayBuffer()); let s = ''; for (const x of ab) s += String.fromCharCode(x); return btoa(s);
  }, [o.toString('base64'), n.toString('base64')]);
  writeFileSync(`${OUT}/c32-${name}-${W}-old-new.png`, Buffer.from(png, 'base64'));
}
await b.close();
