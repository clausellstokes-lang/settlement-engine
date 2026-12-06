const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const jobs = [['pair-1440', 1, 2520, '..'], ['pair-390', 2, 1300, '..'],
    ['alt-words-pair-1440', 1, 2520, '../alt'], ['alt-words-pair-390', 2, 1300, '../alt'],
    ['alt-openA-pair-1440', 1, 2520, '../alt'], ['alt-openA-pair-390', 2, 1300, '../alt']];
  for (const [f, dsf, vw, dir] of jobs) {
    const ctx = await b.newContext({ viewport: { width: vw, height: 600 }, deviceScaleFactor: dsf });
    const p = await ctx.newPage();
    await p.route(/^https?:\/\//, (r) => r.abort());
    await p.goto('file://' + path.join(__dirname, f + '.html'));
    await p.evaluate(async () => { for (const i of document.images) await i.decode(); });
    const el = await p.$('.row');
    await el.screenshot({ path: path.join(__dirname, dir, f.replace(/^alt-/, '') + '.png') });
    await ctx.close();
  }
  await b.close();
})();
