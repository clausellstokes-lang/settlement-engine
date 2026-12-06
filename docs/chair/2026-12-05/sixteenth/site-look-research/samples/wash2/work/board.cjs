// board.cjs: lay pictures side by side under plain labels on a neutral ground.
// a label may carry a second, smaller line after "~", and end in "@<px>" to set that cell's own width.
// usage: node board.cjs <out.png> <dsf> <cellWidthCssPx> <label=file> [label=file ...]   (use "|" as a label to break a row)
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
(async () => {
  const [out, dsf, cw, ...items] = process.argv.slice(2);
  const rows = [[]];
  for (const it of items) { if (it === '|') { rows.push([]); continue; } const i = it.indexOf('='); rows[rows.length - 1].push([it.slice(0, i), it.slice(i + 1)]); }
  const cell = ([l0, f]) => { const mm = /@(\d+)$/.exec(l0); const l = mm ? l0.slice(0, mm.index) : l0; return `<figure${mm ? ` style="width:${mm[1]}px"` : ''}><figcaption>${l.split('~').map((x, i) => i ? `<span class=s>${x}</span>` : x).join('<br>')}</figcaption><img src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}"></figure>`; };
  const html = `<!doctype html><html><head><style>
    body{margin:0;background:#8a8a86;font:500 15px/1.3 system-ui,sans-serif;color:#1a1a1a}
    .b{display:inline-block;padding:20px}
    .r{display:flex;gap:20px;align-items:flex-start;margin-bottom:20px}
    figure{margin:0;width:${cw}px}
    figcaption{padding:0 0 8px;color:#111;font-size:17px}
    .s{font-size:14px;color:#222}
    img{display:block;width:100%;height:auto}
  </style></head><body><div class="b">${rows.map((r) => `<div class="r">${r.map(cell).join('')}</div>`).join('')}</div></body></html>`;
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 400, height: 300 }, deviceScaleFactor: +dsf });
  const p = await ctx.newPage();
  await p.route(/^https?:\/\//, (r) => r.abort());
  await p.setContent(html);
  await p.evaluate(async () => { for (const i of document.images) await i.decode(); });
  await (await p.$('.b')).screenshot({ path: out });
  await b.close();
})();
