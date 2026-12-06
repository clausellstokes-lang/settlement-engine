// pair.cjs: old beside new, labelled "Today" and "Sample", as sample 1's pair.cjs does it. Only file:// pages; every request aborted.
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs'); const path = require('path');
const OUT = path.resolve(__dirname, '..');
const html = (a, b, w, h, gap) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
body{margin:0;background:#ffffff;font:16px/1.4 Georgia,serif;color:#222}
.row{display:inline-flex;gap:${gap}px;padding:32px}
figure{margin:0;width:${w}px}
img{display:block;width:${w}px;height:${h}px;border:1px solid #ccc}
figcaption{margin-top:10px}
</style></head><body><div class="row">
<figure><img src="${a}" alt=""><figcaption>Today</figcaption></figure>
<figure><img src="${b}" alt=""><figcaption>Sample</figcaption></figure>
</div></body></html>`;
(async () => {
  const b = await chromium.launch();
  const jobs = [];
  for (const pg of ['entry', 'section', 'hub']) {
    jobs.push([`${pg}-pair-1440`, html(`../${pg}-old-1440.png`, `../${pg}-new-1440.png`, 1200, 750, 40), 1, 2520]);
    jobs.push([`${pg}-pair-390`, html(`../${pg}-old-390.png`, `../${pg}-new-390.png`, 390, 844, 32), 2, 920]);
  }
  jobs.push(['alt/hub-drawers-pair-1440', html('../hub-old-1440.png', '../alt/hub-drawers-1440.png', 1200, 750, 40), 1, 2520]);
  jobs.push(['alt/hub-drawers-pair-390', html('../hub-old-390.png', '../alt/hub-drawers-390.png', 390, 844, 32), 2, 920]);
  for (const [f, h, dsf, vw] of jobs) {
    const file = path.join(__dirname, path.basename(f) + '.html'); fs.writeFileSync(file, h);
    const ctx = await b.newContext({ viewport: { width: vw, height: 600 }, deviceScaleFactor: dsf });
    const p = await ctx.newPage(); await p.route(/^https?:\/\//, (r) => r.abort());
    await p.goto('file://' + file); await p.evaluate(async () => { for (const i of document.images) await i.decode(); });
    await (await p.$('.row')).screenshot({ path: path.join(OUT, f + '.png') });
    await ctx.close();
  }
  await b.close();
})();
