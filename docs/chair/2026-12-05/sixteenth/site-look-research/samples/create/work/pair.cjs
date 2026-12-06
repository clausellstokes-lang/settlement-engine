// pair.cjs: old beside new, labelled "Today" and "Sample", as sample 1's terms/work/pair.cjs does it. No network at all.
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs'); const path = require('path');
const DIR = path.resolve(__dirname, '..');
const html = (st, w) => {
  const desk = w === 1440; const fw = desk ? 1200 : 390; const fh = desk ? 750 : 844;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
body{margin:0;background:#ffffff;font:16px/1.4 Georgia,serif;color:#222}
.row{display:inline-flex;gap:${desk ? 40 : 32}px;padding:32px}
figure{margin:0;width:${fw}px}
img{display:block;width:${fw}px;height:${fh}px;border:1px solid #ccc}
figcaption{margin-top:10px}
</style></head><body><div class="row">
<figure><img src="../${st}-old-${w}.png" alt=""><figcaption>Today</figcaption></figure>
<figure><img src="../${st}-new-${w}.png" alt=""><figcaption>Sample</figcaption></figure>
</div></body></html>`;
};
(async () => {
  const b = await chromium.launch();
  for (const st of ['first', 'first-in', 'basic', 'advanced']) for (const [w, dsf, vw] of [[1440, 1, 2520], [390, 2, 900]]) {
    const f = path.join(__dirname, `pair-${st}-${w}.html`); fs.writeFileSync(f, html(st, w));
    const ctx = await b.newContext({ viewport: { width: vw, height: 600 }, deviceScaleFactor: dsf });
    const p = await ctx.newPage(); await p.route(/^https?:\/\//, (r) => r.abort());
    await p.goto('file://' + f); await p.evaluate(async () => { for (const i of document.images) await i.decode(); });
    await (await p.$('.row')).screenshot({ path: path.join(DIR, `${st}-pair-${w}.png`) }); await ctx.close();
  }
  await b.close();
})();
