// zone.cjs: the dissolving zone in px. The painting is replaced by black and the veil set to 0, main's content hidden,
// so a pixel's red channel / 251 is the wash's own opacity. On every row of a mid-page screen, the left and right
// zones are read: where opacity passes 5 percent and 95 percent (width), and where it passes 50 percent (the outline's
// position; its range over the rows is the wander). The head zone is read the same way down every column of the first screen.
// usage: node zone.cjs <page:w62:width>
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const { openPage } = require('./cap.cjs');
(async () => {
  const b = await chromium.launch(); const helper = await (await b.newContext()).newPage();
  for (const item of process.argv[2].split(',')) {
    const [page, v, w0] = item.split(':'); const w = +w0;
    const { ctx, p } = await openPage(b, page, v, w, 1);
    await p.addStyleTag({ content: 'html body .page-painted.page-painted.page-painted { background: #000 !important; } main#main-content > * { visibility: hidden !important; } header, footer, nav, .sf-arrow-hang { visibility: hidden !important; } body * { box-shadow: none !important; }' });
    const out = { item };
    for (const pos of ['top', 'mid']) {
      await p.evaluate((pos) => window.scrollTo(0, pos === 'top' ? 0 : (document.documentElement.scrollHeight - innerHeight) / 2), pos);
      await p.waitForTimeout(300);
      const png = await p.screenshot();
      out[pos] = await helper.evaluate(async ({ b64, pos }) => {
        const i = new Image(); i.src = 'data:image/png;base64,' + b64; await i.decode();
        const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0);
        const d = g.getImageData(0, 0, c.width, c.height).data; const W = c.width, H = c.height;
        const a = (x, y) => d[(y * W + x) * 4] / 251;
        const scan = (n, get) => { let f5 = -1, f50 = -1, f95 = -1; for (let k = 0; k < n; k++) { const v = get(k); if (f5 < 0 && v > 0.05) f5 = k; if (f50 < 0 && v > 0.5) f50 = k; if (v > 0.95) { f95 = k; break; } } return [f5, f50, f95]; };
        const stats = (arr) => { const ok = arr.filter((r) => r[0] >= 0 && r[2] >= 0); if (!ok.length) return null; const wd = ok.map((r) => r[2] - r[0]).sort((x, y) => x - y); const mid = ok.map((r) => r[1]); return { n: ok.length, widthMin: wd[0], widthMedian: wd[Math.floor(wd.length / 2)], widthMax: wd[wd.length - 1], outlineMin: Math.min(...mid), outlineMax: Math.max(...mid), wander: Math.max(...mid) - Math.min(...mid) }; };
        const r = {};
        if (pos === 'mid') {
          const L = [], R = [];
          for (let y = 0; y < H; y += 2) { L.push(scan(W / 2, (k) => a(k, y))); R.push(scan(W / 2, (k) => a(W - 1 - k, y))); }
          r.left = stats(L); r.right = stats(R);
        } else {
          const T = []; for (let x = 0; x < W; x += 2) T.push(scan(H, (k) => a(x, k))); r.head = stats(T);
        }
        return r;
      }, { b64: png.toString('base64'), pos });
    }
    console.log(JSON.stringify(out));
    await ctx.close();
  }
  await b.close();
})();
