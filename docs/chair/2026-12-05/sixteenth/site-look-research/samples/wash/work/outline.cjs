// outline.cjs: (1) how visible the clearing is: the muted painting (veil only, the wash hidden, main's content hidden)
// against the paper #FBF5E6, WCAG ratio over every pixel of the first screen between the header and the footer:
// lightest point, darkest point, and the 5th / 50th / 95th percentiles of luminance.
// (2) the header and its feather are not veiled: the pixels the header draws opaquely (identical when the ground
// under it is painted black and white) are compared, today against each variant.
// usage: node outline.cjs <page:variant:width,...>
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const { openPage } = require('./cap.cjs');

async function pix(helper, png, y0, y1) {
  return helper.evaluate(async ({ b64, y0, y1 }) => {
    const i = new Image(); i.src = 'data:image/png;base64,' + b64; await i.decode();
    const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0);
    return Array.from(g.getImageData(0, y0, c.width, y1 - y0).data);
  }, { b64: png.toString('base64'), y0, y1 });
}
const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
const L = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const LP = L(251, 245, 230);

(async () => {
  const b = await chromium.launch();
  const helper = await (await b.newContext()).newPage();
  for (const item of process.argv[2].split(',')) {
    const [page, v, w0] = item.split(':'); const w = +w0;
    // (1)
    let { ctx, p } = await openPage(b, page, v, w, 1);
    await p.addStyleTag({ content: 'main#main-content > * { visibility: hidden !important; } main#main-content::before { display: none !important; }' });
    await p.waitForTimeout(200);
    const band = await p.evaluate(() => { const h = document.querySelector('header').getBoundingClientRect(); const hang = document.querySelector('.sf-arrow-hang'); let hb = h.bottom; if (hang) for (const e of hang.querySelectorAll('*')) hb = Math.max(hb, e.getBoundingClientRect().bottom); let fb = innerHeight; for (const e of document.querySelectorAll('footer, body > * nav, nav')) { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); if ((s.position === 'fixed' || s.position === 'sticky') && r.top < fb && r.top > innerHeight / 2) fb = r.top; } const f = document.querySelector('footer').getBoundingClientRect(); if (f.top < fb) fb = f.top; return [Math.ceil(hb), Math.floor(fb) - 24]; });
    const d = await pix(helper, await p.screenshot(), band[0], band[1]);
    const lums = []; for (let i = 0; i < d.length; i += 4) lums.push(L(d[i], d[i + 1], d[i + 2]));
    lums.sort((a, c) => a - c);
    const ratio = (l) => +((Math.max(l, LP) + 0.05) / (Math.min(l, LP) + 0.05)).toFixed(2);
    const q = (f) => lums[Math.floor(f * (lums.length - 1))];
    const res = { item, rows: band, darkest: ratio(lums[0]), p5: ratio(q(0.05)), median: ratio(q(0.5)), p95: ratio(q(0.95)), lightest: ratio(lums[lums.length - 1]) };
    await ctx.close();
    // (2) the header's opaque pixels
    const shots = {};
    for (const [k, vv, ground] of [['black', 'today', '#000'], ['white', 'today', '#fff'], ['today', 'today', null], ['var', v, null]]) {
      ({ ctx, p } = await openPage(b, page, vv, w, 1));
      if (ground) await p.addStyleTag({ content: `.page-painted, .page-bg { background: ${ground} !important; } main#main-content { visibility: hidden !important; }` });
      await p.waitForTimeout(200);
      shots[k] = await pix(helper, await p.screenshot(), 0, w < 600 ? 90 : 130);
      await ctx.close();
    }
    let opaque = 0, diff = 0, maxd = 0;
    for (let i = 0; i < shots.black.length; i += 4) {
      if (Math.abs(shots.black[i] - shots.white[i]) > 1 || Math.abs(shots.black[i + 1] - shots.white[i + 1]) > 1 || Math.abs(shots.black[i + 2] - shots.white[i + 2]) > 1) continue;
      opaque++;
      const m = Math.max(Math.abs(shots.today[i] - shots.var[i]), Math.abs(shots.today[i + 1] - shots.var[i + 1]), Math.abs(shots.today[i + 2] - shots.var[i + 2]));
      if (m > 0) diff++; maxd = Math.max(maxd, m);
    }
    res.headerOpaquePixels = opaque; res.headerOpaqueChanged = diff; res.headerMaxDiff = maxd;
    console.log(JSON.stringify(res));
  }
  await b.close();
})();
