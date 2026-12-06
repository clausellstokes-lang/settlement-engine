// crop.cjs <in.png> <out.png> x y w h (css px at the picture's dsf given) dsf
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs = require('fs');
(async () => { const [i, o, x, y, w, h, d] = process.argv.slice(2); const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +d })).newPage();
  await p.setContent(`<body style="margin:0;overflow:hidden"><img id=i style="position:absolute;left:${-x}px;top:${-y}px;width:auto" src="data:image/png;base64,${fs.readFileSync(i).toString('base64')}">`);
  await p.evaluate(async () => { const im = document.getElementById('i'); await im.decode(); im.style.width = (im.naturalWidth / devicePixelRatio) + 'px'; });
  await p.screenshot({ path: o }); await b.close(); })();
