// alt-pair.cjs: the form not picked (opening line B), paired the same way into ../alt/.
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  for (const [f, dsf, vw] of [['pair-1440', 1, 2520], ['pair-390', 2, 900]]) {
    const ctx = await b.newContext({ viewport: { width: vw, height: 600 }, deviceScaleFactor: dsf });
    const p = await ctx.newPage();
    await p.route(/^https?:\/\//, (r) => r.abort());
    await p.goto('file://' + path.join(__dirname, 'alt-' + f + '.html'));
    await p.evaluate(async () => { for (const i of document.images) await i.decode(); });
    await (await p.$('.row')).screenshot({ path: path.join(__dirname, '..', 'alt', f + '.png') });
    await ctx.close();
  }
  await b.close();
})();
