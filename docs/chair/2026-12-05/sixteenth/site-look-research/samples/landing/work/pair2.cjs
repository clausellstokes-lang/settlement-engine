// pair2.cjs (second pass): old beside new, as sample 1's work/pair.cjs does it. The phone's pair is first screens
// (ruling THE PHONE). Files only; every request off the disk is aborted.
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const path = require('path');
const only = process.argv[2];
(async () => {
  const b = await chromium.launch();
  for (const [f, out, dsf, vw] of [['pair-1440', 'pair-1440', 1, 2520], ['pair2-390', 'pair-390', 2, 900], ['alt-pair2-390', 'alt/pair-390', 2, 900]]) {
    if (only && !f.includes(only)) continue;
    const ctx = await b.newContext({ viewport: { width: vw, height: 600 }, deviceScaleFactor: dsf });
    const p = await ctx.newPage();
    await p.route(/^https?:\/\//, (r) => r.abort());
    await p.goto('file://' + path.join(__dirname, f + '.html'));
    await p.evaluate(async () => { for (const i of document.images) await i.decode(); });
    await (await p.$('.row')).screenshot({ path: path.join(__dirname, '..', out + '.png') });
    await ctx.close();
  }
  await b.close();
})();
