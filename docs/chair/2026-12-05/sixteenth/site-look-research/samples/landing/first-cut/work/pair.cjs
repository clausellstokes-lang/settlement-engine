// pair.cjs: old beside new, as sample 1's work/pair.cjs does it. Files only; every request off the disk is aborted.
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  for (const [f, dsf, vw] of [['pair-1440', 1, 2520], ['pair-390', 2, 900]]) {
    const ctx = await b.newContext({ viewport: { width: vw, height: 600 }, deviceScaleFactor: dsf });
    const p = await ctx.newPage();
    await p.route(/^https?:\/\//, (r) => r.abort());
    await p.goto('file://' + path.join(__dirname, f + '.html'));
    await p.evaluate(async () => { for (const i of document.images) await i.decode(); });
    const el = await p.$('.row');
    await el.screenshot({ path: path.join(__dirname, '..', f + '.png') });
    await ctx.close();
  }
  await b.close();
})();
