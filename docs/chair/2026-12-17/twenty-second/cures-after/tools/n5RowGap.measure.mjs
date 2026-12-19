// CURES AFTER 15, unit (5b), measure only (built site, `vite build --mode e2e`, `vite preview`; the browser at /opt/pw-browsers/chromium).
// gap.mjs <base> <W> <rowGaps comma> [extraCss]: on Institutions and Powers, for each row-gap, every pair of options on
// neighbouring lines, one chosen (pressed) and the other under the pointer, both ways: the pixels painted by both (n5's method).
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
const [BASE, Ws, GAPS, CSS = ''] = process.argv.slice(2); const W = +Ws; const phone = W < 600;
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const helper = await (await b.newContext()).newPage();
const both = (n, x, y) => helper.evaluate(async ([n, x, y]) => {
  const px = async (s) => { const bm = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()); const cv = new OffscreenCanvas(bm.width, bm.height); const g = cv.getContext('2d'); g.drawImage(bm, 0, 0); return g.getImageData(0, 0, bm.width, bm.height).data; };
  const [N, A, B] = [await px(n), await px(x), await px(y)]; let c = 0;
  for (let k = 0; k < N.length; k += 4) { const d = (I) => Math.abs(I[k] - N[k]) + Math.abs(I[k + 1] - N[k + 1]) + Math.abs(I[k + 2] - N[k + 2]); if (d(A) > 24 && d(B) > 24) c++; }
  return c; }, [n, x, y]);
for (const g of GAPS.split(',').map(Number)) {
  const out = [];
  for (const path of ['/compendium/institutions', '/compendium/powers']) {
    const ctx = await b.newContext({ deviceScaleFactor: 1, viewport: { width: W, height: 900 }, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' });
    const p = await ctx.newPage(); await p.goto(BASE + path); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(2500);
    await p.addStyleTag({ content: `${CSS} html body .sg .cx-filters{row-gap:${g}px}` }); await p.waitForTimeout(500);
    const n = await p.evaluate(() => { const row = document.querySelectorAll('.cx-filters')[0]; [...row.children].forEach((e, i) => e.setAttribute('data-gx', i)); return row.children.length; });
    const tops = async () => p.evaluate(() => [...document.querySelectorAll('[data-gx]')].map((e) => Math.round(e.getBoundingClientRect().top + scrollY)));
    let T = await tops(); const lines = [...new Set(T)];
    let worst = 0; const hits = [];
    for (let a = 0; a < n; a++) for (let c = 0; c < n; c++) {
      if (a === c) continue; const la = lines.indexOf(T[a]), lc = lines.indexOf(T[c]); if (Math.abs(la - lc) !== 1) continue;
      await p.mouse.move(0, 0); await p.locator(`[data-gx="${a}"]`).click(); await p.waitForTimeout(300);
      T = await tops(); if (Math.abs(lines.indexOf(T[a]) - lines.indexOf(T[c])) !== 1) continue;
      await p.locator(`[data-gx="${c}"]`).hover({ force: true }); await p.waitForTimeout(300);
      const box = await p.evaluate(([a, c]) => [a, c].map((i) => { const r = document.querySelector(`[data-gx="${i}"]`).getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; }), [a, c]);
      const clip = { x: Math.max(0, Math.floor(Math.min(box[0].l, box[1].l) - 30)), y: Math.max(0, Math.floor(Math.min(box[0].t, box[1].t) - 20)) };
      clip.width = Math.ceil(Math.max(box[0].r, box[1].r) + 30) - clip.x; clip.height = Math.ceil(Math.max(box[0].b, box[1].b) + 20) - clip.y;
      const shot = async (s) => { await p.evaluate(([a, c, s]) => { let st = document.getElementById('gx'); if (!st) { st = document.createElement('style'); st.id = 'gx'; document.head.append(st); }
        st.textContent = `[data-gx="${a}"]::before{visibility:${s.includes('A') ? 'visible' : 'hidden'} !important} [data-gx="${c}"]::before{visibility:${s.includes('B') ? 'visible' : 'hidden'} !important}`; }, [a, c, s]); await p.waitForTimeout(60); return (await p.screenshot({ clip })).toString('base64'); };
      const k = await both(await shot(''), await shot('A'), await shot('B')); await p.evaluate(() => document.getElementById('gx')?.remove());
      if (k > worst) worst = k; if (k) hits.push(`${a}->${c}:${k}`);
    }
    out.push(`${path.split('/').pop()} lines ${lines.length} worst ${worst} ${hits.slice(0, 4).join(' ')}`);
    await ctx.close();
  }
  console.log(`W${W} row-gap ${g}: ${out.join(' | ')}`);
}
await b.close();
