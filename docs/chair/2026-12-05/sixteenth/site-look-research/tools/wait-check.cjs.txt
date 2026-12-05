// Does a site's own visitor check let an ordinary automated browser through if it simply waits?
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const bad = {}; p.on('requestfailed', (r) => { try { const h = new URL(r.url()).host; bad[h] = (bad[h] || 0) + 1; } catch (_) {} });
  const r = await p.goto(process.argv[2], { waitUntil: 'domcontentloaded', timeout: 45000 }).catch((e) => null);
  await p.waitForTimeout(15000);
  console.log(JSON.stringify({ first: r && r.status(), title: await p.title(), url: p.url(), bad }));
  if (process.argv[3]) await p.screenshot({ path: process.argv[3] });
  await b.close();
})();
