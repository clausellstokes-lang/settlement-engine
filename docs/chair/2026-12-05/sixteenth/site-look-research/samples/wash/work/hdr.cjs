// hdr.cjs: compare the header band (and the footer band) between captures, pixel for pixel.
// usage: node hdr.cjs <bandTopCss> <bandBottomCss> <dsf> <a.png> <b.png> [...]  (each against the first)
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs = require('fs');
(async () => { const [t0, t1, dsf, ...files] = process.argv.slice(2); const b = await chromium.launch(); const p = await (await b.newContext()).newPage();
  const r = await p.evaluate(async ({ imgs, t0, t1, dsf }) => {
    const load = async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height); };
    const A = await load(imgs[0]); const out = [];
    for (const s of imgs.slice(1)) { const B = await load(s); let max = 0, n = 0; const y0 = Math.round(t0 * dsf), y1 = Math.round(t1 * dsf);
      for (let y = y0; y < y1; y++) for (let x = 0; x < A.width; x++) { const i = (y * A.width + x) * 4; const d = Math.max(Math.abs(A.data[i] - B.data[i]), Math.abs(A.data[i+1] - B.data[i+1]), Math.abs(A.data[i+2] - B.data[i+2])); if (d > max) max = d; if (d > 2) n++; }
      out.push({ maxChannelDiff: max, pixelsOver2: n }); }
    return out; }, { imgs: files.map((f) => fs.readFileSync(f).toString('base64')), t0: +t0, t1: +t1, dsf: +dsf });
  files.slice(1).forEach((f, i) => console.log(f.split('/').pop(), 'vs', files[0].split('/').pop(), `band ${t0}-${t1}`, JSON.stringify(r[i])));
  await b.close(); })();
