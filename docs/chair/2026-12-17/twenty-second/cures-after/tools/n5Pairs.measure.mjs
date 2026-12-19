// CURES AFTER 15, unit (5b), measure only (built site, `vite build --mode e2e`, `vite preview`; the browser at /opt/pw-browsers/chromium).
// pairs.mjs <base> [W,...]: on the Compendium's four pages, every row of options (.cx-filters): for each ordered pair of
// neighbours A, B (side by side on a line, or on neighbouring lines), A chosen (pressed) and the pointer on B; the pixels
// painted by both (n5's method: the region captured with neither ::before, A's alone and B's alone, in the viewport, not a
// full-page shot), each pair captured twice and the larger count kept. A row of one option has no pair.
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
const [BASE, WS = '1440,390', CSS = '', PAGES = '/compendium/institutions,/compendium/powers,/compendium/operations,/compendium/living-world'] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const helper = await (await b.newContext()).newPage();
const both = (n, x, y) => helper.evaluate(async ([n, x, y]) => {
  const px = async (s) => { const bm = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()); const cv = new OffscreenCanvas(bm.width, bm.height); const g = cv.getContext('2d'); g.drawImage(bm, 0, 0); return g.getImageData(0, 0, bm.width, bm.height).data; };
  const [N, A, B] = [await px(n), await px(x), await px(y)]; let c = 0;
  for (let k = 0; k < N.length; k += 4) { const d = (I) => Math.abs(I[k] - N[k]) + Math.abs(I[k + 1] - N[k + 1]) + Math.abs(I[k + 2] - N[k + 2]); if (d(A) > 24 && d(B) > 24) c++; }
  return c; }, [n, x, y]);
for (const W of WS.split(',').map(Number)) for (const path of PAGES.split(',')) {
  const phone = W < 600;
  const ctx = await b.newContext({ deviceScaleFactor: 1, viewport: { width: W, height: 900 }, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' });
  const p = await ctx.newPage(); await p.goto(BASE + path); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(2500);
  if (CSS) { await p.addStyleTag({ content: CSS }); await p.waitForTimeout(600); }
  const nrows = await p.evaluate(() => document.querySelectorAll('.cx-filters').length);
  for (let ri = 0; ri < nrows; ri++) {
    const n = await p.evaluate((ri) => { const row = document.querySelectorAll('.cx-filters')[ri]; document.querySelectorAll('[data-px]').forEach((e) => e.removeAttribute('data-px')); [...row.children].forEach((e, i) => e.setAttribute('data-px', i)); row.scrollIntoView({ block: 'center' }); return row.children.length; }, ri);
    await p.waitForTimeout(400);
    const geo = async () => p.evaluate(() => [...document.querySelectorAll('[data-px]')].map((e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; }));
    const G = await geo(); const lines = [...new Set(G.map((g) => Math.round(g.t)))];
    const line = (i) => lines.indexOf(Math.round(G[i].t));
    const pairs = [];
    for (let a = 0; a < n; a++) for (let c = 0; c < n; c++) { if (a === c) continue;
      const same = line(a) === line(c) && Math.abs(a - c) === 1; const next = Math.abs(line(a) - line(c)) === 1 && G[a].l < G[c].r + 40 && G[c].l < G[a].r + 40;
      if (same || next) pairs.push([a, c]); }
    let worst = 0; const hits = [];
    const words = await p.evaluate(() => [...document.querySelectorAll('[data-px]')].map((e) => e.textContent.trim()));
    for (const [a, c] of pairs) {
      let k = 0;
      for (let rep = 0; rep < 2; rep++) {
        await p.mouse.move(0, 0); await p.locator(`[data-px="${a}"]`).click(); await p.waitForTimeout(350);
        await p.evaluate(() => document.querySelector('[data-px]').closest('.cx-filters').scrollIntoView({ block: 'center' })); await p.waitForTimeout(200);
        await p.locator(`[data-px="${c}"]`).hover(); await p.waitForTimeout(350);
        const g = await geo(); const A = g[a], B = g[c];
        const clip = { x: Math.max(0, Math.floor(Math.min(A.l, B.l) - 30)), y: Math.max(0, Math.floor(Math.min(A.t, B.t) - 20)) };
        clip.width = Math.min(W - clip.x, Math.ceil(Math.max(A.r, B.r) + 30) - clip.x); clip.height = Math.ceil(Math.max(A.b, B.b) + 20) - clip.y;
        const shot = async (s) => { await p.evaluate(([a, c, s]) => { let st = document.getElementById('px'); if (!st) { st = document.createElement('style'); st.id = 'px'; document.head.append(st); }
          st.textContent = `[data-px="${a}"]::before{visibility:${s.includes('A') ? 'visible' : 'hidden'} !important} [data-px="${c}"]::before{visibility:${s.includes('B') ? 'visible' : 'hidden'} !important}`; }, [a, c, s]); await p.waitForTimeout(80); return (await p.screenshot({ clip })).toString('base64'); };
        k = Math.max(k, await both(await shot(''), await shot('A'), await shot('B'))); await p.evaluate(() => document.getElementById('px')?.remove());
      }
      if (k > worst) worst = k; if (k) hits.push(`${words[a]}(chosen)/${words[c]}(pointer):${k}`);
    }
    console.log(`${path} @${W} row ${ri} [${words.join(', ')}] lines ${lines.length} pairs ${pairs.length} worst ${worst} ${hits.join(' ')}`);
  }
  await ctx.close();
}
await b.close();
