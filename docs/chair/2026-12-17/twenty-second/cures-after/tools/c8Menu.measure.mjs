// CURES AFTER 13's measure for C8 (b): which box clips the Library card's open "Actions" menu, at 1440 and 390, on the first card and
// the last card. node c8Menu.measure.mjs <outDir> [url] [count]. Server: `vite preview` of `vite build --mode e2e`. A paid mock account
// with <count> saved settlements (all active). For each ancestor of the open menu whose overflow is not visible it prints the box and how
// much of the menu stands outside it; it pictures each open menu. A record of the measure, not a test.
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
import { mkdirSync } from 'node:fs';
import { stillInit, makeSettlement, saveRecord, AUTH, FIXED_TIME } from '/home/user/settlement-engine/e2e/support/pageProof.js';

const [OUT, BASE = 'http://localhost:4302', COUNT = '6', TAG = 'm'] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const st = await makeSettlement('/home/user/settlement-engine');
const names = ['Ashford', 'Brindle', 'Coldwater', 'Dunmere', 'Eastmere', 'Fallowby', 'Greyholt', 'Hollin', 'Ivybridge', 'Jarrow'];
const saves = names.slice(0, Number(COUNT)).map((name, i) => ({ ...saveRecord({ ...st, name }), id: `c8-${i}`, name, settlement: { ...st, id: `c8-${i}`, name } }));
const storage = { settlement_mock_auth: JSON.stringify(AUTH.paid), dnd_settlement_saves: JSON.stringify(saves) };
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const rows = [];
for (const W of [1440, 390]) {
  for (const which of ['first', 'last']) {
    const phone = W < 600;
    const ctx = await browser.newContext({ deviceScaleFactor: 1, viewport: { width: W, height: phone ? 844 : 900 }, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.clock.setFixedTime(new Date(FIXED_TIME));
    await page.addInitScript(stillInit, { seed: 20261219, storage });
    await page.goto(`${BASE}/settlements`);
    const buttons = page.getByRole('button', { name: /^Actions for / });
    await buttons.first().waitFor({ timeout: 60_000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1200);
    const n = await buttons.count();
    const btn = which === 'first' ? buttons.first() : buttons.nth(n - 1);
    await btn.scrollIntoViewIfNeeded();
    await btn.click();
    const menu = page.locator('[role="menu"]').first();
    await menu.waitFor({ timeout: 10_000 });
    await page.waitForTimeout(400);
    const m = await menu.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const out = { menu: [r.left, r.top, r.right, r.bottom].map(Math.round), clips: [] };
      for (let a = el.parentElement; a; a = a.parentElement) {
        const cs = getComputedStyle(a);
        if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') {
          const b = a.getBoundingClientRect();
          const cut = { left: Math.max(0, b.left - r.left), top: Math.max(0, b.top - r.top), right: Math.max(0, r.right - b.right), bottom: Math.max(0, r.bottom - b.bottom) };
          out.clips.push({ el: `${a.tagName.toLowerCase()}${a.className && typeof a.className === 'string' ? '.' + a.className.trim().split(/\s+/).join('.') : ''}`, overflow: `${cs.overflowX}/${cs.overflowY}`, box: [b.left, b.top, b.right, b.bottom].map(Math.round), cut: Object.fromEntries(Object.entries(cut).map(([k, v]) => [k, Math.round(v)])) });
        }
      }
      const hit = document.elementFromPoint(Math.round((r.left + r.right) / 2), Math.round(r.bottom - 6));
      out.bottomCentreIsMenu = !!(hit && el.contains(hit));
      return out;
    });
    const row = { width: W, card: which, cards: n, ...m };
    rows.push(row);
    console.log(JSON.stringify(row));
    const box = await menu.boundingBox();
    const pad = 120;
    await page.screenshot({ path: `${OUT}/c8-menu-${W}-${which}-${TAG}.png`, clip: { x: Math.max(0, box.x - (W < 600 ? 0 : 500)), y: Math.max(0, box.y - pad), width: Math.min(W, (W < 600 ? W : box.width + 560)), height: box.height + pad * 2 } }).catch((e) => console.log('shot', e.message));
    await ctx.close();
  }
}
await browser.close();
