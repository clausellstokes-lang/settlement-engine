// CURES AFTER 15, item (9), pictures: a forged draft's page, the bookmark's section links, THE POINTER ON THE CURRENT SECTION'S LINK,
// OLD (the lane before the unit, built) above NEW (after, built), at 1440 and 390 (the mock account and the forge are
// e2e/section-list-top.spec.js's). node p9CurrentLink.pictures.mjs <outDir> <oldUrl> <newUrl>
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
import { writeFileSync } from 'node:fs';
const [OUT, OLD, NEW] = process.argv.slice(2);
const AUTH = { user: { id: 'mock-free-e2e', email: 'wanderer@example.test', user_metadata: {} }, session: { access_token: 'mock-token' }, tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true };
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const helper = await (await b.newContext()).newPage();
const grab = async (base, W) => {
  const phone = W < 600;
  const ctx = await b.newContext({ deviceScaleFactor: 2, viewport: { width: W, height: 900 }, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.addInitScript((auth) => { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); }, AUTH);
  await p.goto(`${base}/create`); await p.getByRole('button', { name: /^Forge a town/ }).click();
  await p.locator('.lk-dr__verbs--draft').first().waitFor({ state: 'attached', timeout: 60_000 }); await p.waitForTimeout(1500);
  const cur = p.locator('nav.lk-sl-list a[aria-current]').first();
  const n = (await cur.count()) && (await cur.isVisible()); let info = 'the current link is not visible at this width (no list of links drawn on the page)';
  if (n) { await cur.scrollIntoViewIfNeeded(); await cur.hover(); await p.waitForTimeout(500);
    info = await cur.evaluate((a) => { const s = getComputedStyle(a), bf = getComputedStyle(a, '::before'); return `"${a.textContent.trim()}" color ${s.color} weight ${s.fontWeight} blot ${bf.backgroundColor}`; }); }
  const box = n ? await p.locator('nav.lk-sl-list').first().boundingBox() : null;
  const clip = box ? { x: Math.max(0, box.x - 40), y: Math.max(0, box.y - 20), width: Math.min(W - Math.max(0, box.x - 40), box.width + 80), height: Math.min(700, box.height + 40) } : undefined;
  const buf = await p.screenshot(clip ? { clip } : {}); await ctx.close(); return [buf, info];
};
for (const W of [1440, 390]) {
  const [[o, oi], [n, ni]] = [await grab(OLD, W), await grab(NEW, W)];
  console.log(`${W} OLD ${oi} | NEW ${ni}`);
  const png = await helper.evaluate(async ([o, n]) => {
    const im = async (s) => createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob());
    const [A, B] = [await im(o), await im(n)]; const gap = 24; const w = Math.max(A.width, B.width);
    const cv = new OffscreenCanvas(w, A.height + B.height + gap); const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
    g.drawImage(A, 0, 0); g.fillStyle = '#888'; g.fillRect(0, A.height + gap / 2 - 1, w, 2); g.drawImage(B, 0, A.height + gap);
    const bl = await cv.convertToBlob({ type: 'image/png' }); const ab = new Uint8Array(await bl.arrayBuffer()); let s = ''; for (const x of ab) s += String.fromCharCode(x); return btoa(s);
  }, [o.toString('base64'), n.toString('base64')]);
  writeFileSync(`${OUT}/p9-current-link-pointer-${W}.png`, Buffer.from(png, 'base64'));
}
await b.close();
