const { chromium } = require('/opt/node-tools/node_modules/playwright');
const path = require('path');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1300, height: 600 }, deviceScaleFactor: 2 }); const p = await ctx.newPage();
  await p.route(/^https?:\/\//, (r) => r.abort()); await p.goto('file://' + path.join(__dirname, '..', 'work2', 'pair-390.html'));
  await p.evaluate(async () => { for (const i of document.images) await i.decode(); });
  await (await p.$('.row')).screenshot({ path: path.join(__dirname, '..', 'pair-390.png') }); await b.close(); })();
