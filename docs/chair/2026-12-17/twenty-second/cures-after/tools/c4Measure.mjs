// CURES AFTER 12, C4 part two, the measures part one could not take: the Gallery's list and a hub WITH TILES (the configured build,
// its backend answered from fixed data: twelve tiles), and the DM screen with no settlement SIGNED IN (the local build).
// node c4Measure.mjs <localUrl> <configuredUrl>. Each page at 1440: its sheet box and its words' reach (the outermost fiftieth each
// side left out), as tools/cures11Widths.measure.mjs reads them. A record, not a test.
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
import { stillInit, AUTH, makeSettlement } from '/home/user/settlement-engine/e2e/support/pageProof.js';
const [LOCAL = 'http://localhost:4302', CONF = 'http://localhost:4304'] = process.argv.slice(2);
const st = await makeSettlement('/home/user/settlement-engine');
const NAMES = ['Dunham', 'Ashford', 'Brindle', 'Corrow', 'Dellmere', 'Eastwick', 'Fallow', 'Greyholt', 'Harrowgate', 'Ivel', 'Jesmond', 'Kettering'];
const tiles = NAMES.map((name, i) => ({ id: `srv-${i}`, public_slug: name.toLowerCase(), name, tier: 'village', published_at: '2026-11-01T10:00:00Z', view_count: 12, is_curated: false, gallery_description: '', gallery_image_url: '', gallery_tags: [], population: st.population || 900, data: { ...st, name }, author_name: 'A game master', net_votes: 1, total_count: NAMES.length, terrain: 'river', comment_count: 0 }));
async function stub(page) {
  await page.route('https://mock.supabase.co/**', async (r) => {
    const m = /rpc\/([a-z_]+)/.exec(r.request().url()); const fn = m ? m[1] : '';
    let body = [];
    if (/^list_gallery/.test(fn)) body = tiles;
    else if (/^get_|count/.test(fn)) body = null;
    await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
}
const pages = [
  [CONF, '/gallery', null, true], [CONF, '/gallery/tier/village', null, true], [CONF, '/gallery/at-war', null, true],
  [LOCAL, '/screen', AUTH.paid],
];
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
for (const [base, path, auth, conf] of pages) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.addInitScript(stillInit, { seed: 1, storage: auth ? { settlement_mock_auth: JSON.stringify(auth) } : {} });
  if (conf) await stub(p);
  await p.goto(base + path); await p.waitForTimeout(4000);
  const r = await p.evaluate(() => {
    const main = document.querySelector('main') || document.body;
    const se = document.querySelector('[data-sheet]'); const sheet = se ? se.getAttribute('data-sheet') + ' ' + (() => { const k = se.querySelector('.sg-sheet') || se; const r = k.getBoundingClientRect(); return Math.round(r.left) + '-' + Math.round(r.right); })() : null;
    const L = [], R = [];
    const w = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
    let n; const range = document.createRange();
    while ((n = w.nextNode())) {
      if (!n.textContent.trim()) continue;
      const el = n.parentElement; if (!el || el.closest('header,footer,nav[aria-label="Main"],[aria-hidden="true"]')) continue;
      range.selectNodeContents(n);
      for (const rc of range.getClientRects()) { if (rc.width < 1 || rc.height < 1) continue; L.push(rc.left); R.push(rc.right); }
    }
    L.sort((a, b) => a - b); R.sort((a, b) => a - b);
    const q = (arr, f) => arr.length ? Math.round(arr[Math.min(arr.length - 1, Math.floor(arr.length * f))]) : null;
    const tilesDrawn = document.querySelectorAll('main a[href*="/gallery/"]').length;
    return { sheet, words: [q(L, 0.02), q(R, 0.98)], n: L.length, links: tilesDrawn, wash: document.querySelector('[data-wash]')?.getAttribute('data-wash') || null };
  });
  console.log(JSON.stringify({ path, who: auth ? auth.tier : 'visitor', url: new URL(p.url()).pathname, ...r }));
  await ctx.close();
}
await b.close();
