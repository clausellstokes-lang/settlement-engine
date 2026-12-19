// CURES AFTER 14, unit (5), THE NEIGHBOURS' BLOTS (the rule: no two ink blots that stand side by side overlap), on this lane after
// merge 15, built (`vite build --mode e2e`, `vite preview` on 4310). Wider than CURES AFTER 13's (7) (`m7.measure.mjs`, which read
// `.sf-blot` and the grammar's two buttons alone): EVERY element whose ::before paints at rest through a mask (an ink blot) is a
// candidate, whether it paints at rest or only under the pointer; its patch is its box grown by the ::before's insets. For each pair whose boxes do not meet and whose patches' rectangles
// do, THE PIXELS decide: the region is captured three times (both blots hidden, A alone shown, B alone shown); a pixel is A's where
// A's capture differs from the bare one, B's likewise; the pair MEETS where some pixel is both. Measure only.
// node n5Blots.measure.mjs <outDir> [url]
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
const [OUT, BASE = 'http://localhost:4310'] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const table = [];
const helper = await (await b.newContext()).newPage();
/** The count of pixels painted by both A and B: each capture against the bare one, in a blank page's canvas. */
const bothCount = (none, a, c) => helper.evaluate(async ([n, x, y]) => {
  const px = async (b64) => { const bm = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob());
    const cv = new OffscreenCanvas(bm.width, bm.height); const g = cv.getContext('2d'); g.drawImage(bm, 0, 0); return g.getImageData(0, 0, bm.width, bm.height).data; };
  const [N, A, B] = [await px(n), await px(x), await px(y)];
  let both = 0;
  for (let k = 0; k < N.length; k += 4) {
    const d = (I) => Math.abs(I[k] - N[k]) + Math.abs(I[k + 1] - N[k + 1]) + Math.abs(I[k + 2] - N[k + 2]);
    if (d(A) > 24 && d(B) > 24) both += 1;
  }
  return both;
}, [none, a, c]);
for (const path of ['/', '/forge', '/compendium/institutions', '/pricing', '/about']) for (const W of [1440, 390]) {
  const phone = W < 600;
  const ctx = await b.newContext({ deviceScaleFactor: 1, viewport: { width: W, height: phone ? 844 : 900 }, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(BASE + path);
  await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'), null, { timeout: 60_000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(2000); await page.mouse.move(0, 0);
  const found = await page.evaluate(() => {
    const px = (v) => parseFloat(v) || 0;
    const rows = [];
    for (const e of document.querySelectorAll('body *')) {
      if (!e.getClientRects().length) continue;
      const cs = getComputedStyle(e, '::before');
      if (cs.content === 'none' || cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
      const mask = cs.maskImage || cs.webkitMaskImage || 'none';
      if (mask === 'none') continue;
      const bg = cs.backgroundColor; const rest = !(/rgba\(.*,\s*0\)$/.test(bg) || bg === 'transparent');
      const r = e.getBoundingClientRect();
      const sx = scrollX, sy = scrollY;
      rows.push({ rest, i: rows.length, name: (e.getAttribute('aria-label') || e.textContent || e.className || '').toString().trim().replace(/\s+/g, ' ').slice(0, 40),
        box: { l: r.left + sx, t: r.top + sy, r: r.right + sx, b: r.bottom + sy },
        patch: { l: r.left + sx + px(cs.left), t: r.top + sy + px(cs.top), r: r.right + sx - px(cs.right), b: r.bottom + sy - px(cs.bottom) } });
      e.setAttribute('data-n5', String(rows.length - 1));
    }
    return rows;
  });
  const hit = (a, c) => a.l < c.r && c.l < a.r && a.t < c.b && c.t < a.b;
  const cand = [];
  // AT REST: two blots that paint at rest. UNDER THE POINTER: a blot that paints only under the pointer (A, hovered) beside one that
  // paints at rest (B). Two blots that paint only under the pointer are never painted together.
  for (let i = 0; i < found.length; i++) for (let j = 0; j < found.length; j++) {
    const A = found[i], B = found[j];
    if (i === j || !B.rest || (A.rest && j < i)) continue;
    if (hit(A.box, B.box) || !hit(A.patch, B.patch)) continue;
    const contains = await page.evaluate(([x, y]) => { const a = document.querySelector(`[data-n5="${x}"]`), c = document.querySelector(`[data-n5="${y}"]`); return a.contains(c) || c.contains(a); }, [i, j]);
    if (!contains) cand.push([A, B]);
  }
  const meets = [];
  for (const [A, B] of cand) {
    if (!A.rest) { await page.locator(`[data-n5="${A.i}"]`).hover({ force: true }).catch(() => {}); await page.waitForTimeout(200); }
    const clip = { x: Math.floor(Math.max(A.patch.l, B.patch.l)), y: Math.floor(Math.max(A.patch.t, B.patch.t)) };
    clip.width = Math.max(1, Math.ceil(Math.min(A.patch.r, B.patch.r)) - clip.x); clip.height = Math.max(1, Math.ceil(Math.min(A.patch.b, B.patch.b)) - clip.y);
    const shot = async (show) => {
      await page.evaluate(([a, c, s]) => {
        let st = document.getElementById('n5-style'); if (!st) { st = document.createElement('style'); st.id = 'n5-style'; document.head.append(st); }
        st.textContent = `[data-n5="${a}"]::before{visibility:${s.includes('A') ? 'visible' : 'hidden'} !important} [data-n5="${c}"]::before{visibility:${s.includes('B') ? 'visible' : 'hidden'} !important}`;
      }, [A.i, B.i, show]);
      await page.waitForTimeout(80);
      return (await page.screenshot({ clip, fullPage: true })).toString('base64');
    };
    const none = await shot(''), onlyA = await shot('A'), onlyB = await shot('B');
    await page.evaluate(() => document.getElementById('n5-style')?.remove());
    const both = await bothCount(none, onlyA, onlyB);
    if (!A.rest) await page.mouse.move(0, 0);
    meets.push({ state: A.rest ? 'rest' : 'pointer on a', a: A.name, b: B.name, rectOverlap: [clip.width, clip.height], pixelsBoth: both });
  }
  table.push({ page: path, width: W, blots: found.length, atRest: found.filter((f) => f.rest).length, rectPairs: cand.length, meeting: meets.filter((m) => m.pixelsBoth > 0), all: meets });
  await ctx.close();
}
writeFileSync(`${OUT}/n5.json`, JSON.stringify(table, null, 1));
for (const r of table) console.log(`${r.page} @${r.width}: blots ${r.blots} (at rest ${r.atRest}), patch rectangles meeting ${r.rectPairs}, pixels meeting ${r.meeting.length}`, JSON.stringify(r.all.slice(0, 6)));
await b.close();
