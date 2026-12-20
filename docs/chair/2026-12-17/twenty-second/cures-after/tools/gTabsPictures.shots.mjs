// CURES AFTER 13's pictures for G (the Gallery's Maps and Campaigns tabs hidden): the Gallery's head and first rows, old (the
// lane's tip before the unit, built) beside new (after it, built), at 1440 and 390, each beside the other in one sheet.
// node gTabsPictures.shots.mjs <outDir> [oldUrl] [newUrl]
// Servers: `vite preview` of each configured build (`VITE_SUPABASE_URL=https://mock.supabase.co`), the Gallery's backend answered
// from fixed data (three tiles), as tools/launchP2Pictures.shots.mjs :: stubGallery does. A record of how the pictures were made.
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
import { mkdirSync, readFileSync } from 'node:fs';
import { stillInit, makeSettlement } from '/home/user/settlement-engine/e2e/support/pageProof.js';

const [OUT, OLD = 'http://localhost:4303', NEW = 'http://localhost:4304', OLDSHA = 'old', NEWSHA = 'new'] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const st = await makeSettlement('/home/user/settlement-engine');
const tiles = ['Dunham', 'Eastmere', 'Fallowby'].map((name, i) => ({ id: `srv-${i}`, public_slug: name.toLowerCase(), name, tier: 'village', published_at: '2026-11-01T10:00:00Z', view_count: 12, is_curated: false, gallery_description: '', gallery_image_url: '', gallery_tags: [], population: st.population || 900, data: { ...st, name }, author_name: 'A game master', net_votes: 1, total_count: 3, terrain: 'river', comment_count: 0 }));
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
for (const W of [1440, 390]) {
  for (const [tag, base] of [['old', OLD], ['new', NEW]]) {
    const phone = W < 600;
    const ctx = await browser.newContext({ deviceScaleFactor: 1, viewport: { width: W, height: phone ? 844 : 900 }, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.clock.setFixedTime(new Date('2026-12-01T12:00:00Z'));
    await page.addInitScript(stillInit, { seed: 20261219, storage: {} });
    await page.route('https://mock.supabase.co/**', async (r) => {
      const m = /rpc\/([a-z_]+)/.exec(r.request().url()); const fn = m ? m[1] : '';
      let body = [];
      if (fn === 'list_gallery_dossiers') body = tiles;
      else if (/^get_|count/.test(fn)) body = null;
      await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    });
    await page.goto(`${base}/gallery`);
    await page.getByRole('group', { name: 'Gallery view' }).waitFor({ timeout: 60_000 });
    await page.getByText('Dunham').first().waitFor({ timeout: 20_000 }).catch(() => console.log('no tile', tag, W));
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1500);
    await page.mouse.move(0, 0);
    const tabs = await page.getByRole('group', { name: 'Gallery view' }).getByRole('button').allTextContents();
    console.log(W, tag, JSON.stringify(tabs));
    await page.screenshot({ path: `${OUT}/g-gallery-${W}-${tag}.png` });
    await ctx.close();
  }
  const img = (t) => `<img style="width:${W === 1440 ? 720 : 390}px;border:1px solid #999" src="data:image/png;base64,${readFileSync(`${OUT}/g-gallery-${W}-${t}.png`).toString('base64')}">`;
  const page = await browser.newPage({ deviceScaleFactor: 1, viewport: { width: (W === 1440 ? 720 : 390) * 2 + 48, height: 600 } });
  await page.setContent(`<html><body style="margin:0;background:#fff;font:15px sans-serif"><h1 style="margin:8px;font-size:18px">G, the Gallery's Maps and Campaigns tabs hidden: old beside new at ${W}</h1>
    <div style="display:flex;gap:16px;padding:0 8px"><figure style="margin:0"><figcaption>OLD (the lane at ${OLDSHA})</figcaption>${img('old')}</figure>
    <figure style="margin:0"><figcaption>NEW (the lane at ${NEWSHA})</figcaption>${img('new')}</figure></div></body></html>`);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/g-gallery-${W}-old-new.png`, fullPage: true });
  await page.close();
}
await browser.close();
