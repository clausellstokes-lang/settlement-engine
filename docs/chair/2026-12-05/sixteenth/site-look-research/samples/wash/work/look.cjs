// quick look: node look.cjs <route> <w> <out> [css] [scrollFrac]
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs=require('fs');
(async () => {
  const [route,w0,out,css,frac]=process.argv.slice(2); const w=+w0;
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: w, height: w<600?844:900 }, deviceScaleFactor: 1, locale:'en-GB', isMobile: w<600, hasTouch: w<600 });
  const p = await ctx.newPage();
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
  await p.goto('http://localhost:4180'+route); await p.waitForTimeout(400);
  try { await p.waitForSelector('[data-sf-route-loading]', { state: 'detached', timeout: 15000 }); } catch (_) {}
  await p.waitForTimeout(1500);
  if (css && css!=='-') await p.addStyleTag({content: fs.readFileSync(css,'utf8')});
  const info = await p.evaluate(()=>{const f=document.querySelector('footer'); return {pos:getComputedStyle(f).position, nav: document.querySelector('nav') && getComputedStyle(document.querySelector('nav')).position}});
  console.log(JSON.stringify(info));
  if (frac) await p.evaluate((f)=>window.scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*f), +frac);
  await p.waitForTimeout(500);
  await p.screenshot({path: out});
  await b.close();
})();
