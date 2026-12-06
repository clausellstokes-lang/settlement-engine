// loc.cjs: page y of the forge heading and the Realm paragraph on the new side at 1440 (for crops). Off-localhost aborted.
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs = require('fs'); const path = require('path');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
  await p.goto('http://localhost:4180/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3000);
  const H = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H; y += 600) { await p.evaluate((yy) => scrollTo(0, yy), y); await p.waitForTimeout(100); }
  const html = fs.readFileSync(path.join(__dirname, '..', 'new.html'), 'utf8'); const edits = fs.readFileSync(path.join(__dirname, '..', 'new-edits.js'), 'utf8');
  await p.evaluate(`(${edits.replace(/^\/\/.*$/mg, '')})(${JSON.stringify({ variant: 'A', html })})`);
  console.log(JSON.stringify(await p.evaluate(() => { const y = (e) => e && Math.round(e.getBoundingClientRect().top + scrollY);
    return { forge: y(document.querySelector('#sf-forge-title')), realm: y([...document.querySelectorAll('main p')].find((p) => p.textContent.startsWith('Then advance time'))), rh: y(document.querySelector('#sf-realm-title')), closer: y(document.querySelector('#sf-closer-title')), H: document.documentElement.scrollHeight }; }))); await b.close(); })();
