const { chromium } = require('/opt/node-tools/node_modules/playwright');
const { openPage } = require('./cap.cjs');
(async () => { const b = await chromium.launch();
  const { ctx, p } = await openPage(b, 'terms', 'washA', 390, 1);
  await p.addStyleTag({ content: 'main#main-content > * { visibility: hidden !important; }' });
  for (const y of [0, 1500]) { await p.evaluate((y)=>scrollTo(0,y), y); await p.waitForTimeout(200); await p.screenshot({ path: `look/dbg-${y}.png` }); }
  await b.close(); })();
