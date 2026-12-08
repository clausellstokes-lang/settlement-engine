// G5: what three surfaces print in a given door state: the DM Screen's head (nothing open), the Account's subscription
// line on what the top tier unlocks (with whether a door's mark ends it), and a plain map's party link (the double
// answers the share as a plain map, not a campaign).
// usage: node g5.cjs <server> <open doors: none | a,b> <out.json>
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { setup, newLog, settle } = require('../../doors-check-3/tools/lib.cjs');
const [, , SERVER, OPEN = 'none', OUT = 'g5.json'] = process.argv;
const ROOT = path.resolve(__dirname, '../../../../../..');
const IDS = [{ n: 'free', tier: 'free' }, { n: 'cartographer', tier: 'premium' }];
const WIDTHS = [[1440, 900], [390, 844]];
const PLAIN = { share_kind: 'map', name: 'A plain shared map', slug: 'dc5-plain-map' };
(async () => {
  const { openDoors } = await import(path.join(ROOT, 'e2e/support/openDoors.js'));
  const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--headless=new', '--no-sandbox'] });
  const out = [];
  for (const id of IDS) for (const [w, h] of WIDTHS) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    const log = newLog();
    await setup(ctx, id, log, { answer: async (rec) => (rec.p === 'rest:rpc/get_unlisted_map' ? { body: PLAIN } : undefined) });
    const page = await ctx.newPage();
    if (OPEN !== 'none') await openDoors(page, OPEN.split(','));
    const row = { id: id.n, w };
    await page.goto(SERVER + '/screen'); await settle(page, 1500);
    row.screenHead = await page.evaluate(() => { const h = document.querySelector('h1'); const box = h && (h.closest('header') || h.parentElement.parentElement); return box ? box.innerText.replace(/\s+/g, ' ').trim().slice(0, 200) : null; });
    await page.goto(SERVER + '/account?section=subscription'); await settle(page, 2000);
    row.sb3 = await page.evaluate(() => { const b = [...document.querySelectorAll('b')].find((x) => x.textContent.includes('Cartographer unlocks')); if (!b) return null; const p = b.parentElement; return { text: p.innerText.replace(/\s+/g, ' ').trim(), mark: !!p.querySelector('[data-under-development-mark]'), markLast: !!(p.lastElementChild && p.lastElementChild.matches('[data-under-development-mark], [data-under-development-mark] *') ) || !!(p.lastElementChild && p.lastElementChild.querySelector && p.lastElementChild.querySelector('[data-under-development-mark]')) }; });
    const before = log.req.length;
    await page.goto(SERVER + '/gallery/dc5-plain-map'); await settle(page, 2000);
    row.plainLink = await page.evaluate(() => ({ text: (document.querySelector('main') || document.body).innerText.replace(/\s+/g, ' ').trim().slice(0, 160), door: [...document.querySelectorAll('[data-under-development]')].map((d) => d.getAttribute('data-under-development')) }));
    row.plainLinkReqs = log.req.slice(before).filter((r) => /get_gallery_dossier|get_unlisted/.test(r.p)).map((r) => r.p.replace('rest:rpc/', ''));
    out.push(row); await ctx.close();
  }
  await b.close();
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
  console.log(OUT, out.length);
})().catch((e) => { console.error(e); process.exit(1); });
