const { chromium } = require('/opt/node-tools/node_modules/playwright');
const { openPage } = require('./cap.cjs');
(async () => { const b = await chromium.launch();
 for (const it of process.argv.slice(2)) { const [page,v,w]=it.split(':');
  const { ctx, p } = await openPage(b, page, v, +w, 1);
  console.log(it, JSON.stringify(await p.evaluate(()=>{const m=document.querySelector('main#main-content'); const f=m.firstElementChild.getBoundingClientRect(); const bs=getComputedStyle(m,'::before');
   return {frame:[f.x,f.y+scrollY,f.width,f.height].map(Math.round), sw:document.documentElement.scrollWidth, cw:document.documentElement.clientWidth, before:[bs.left,bs.top,bs.width,bs.height], mainW:m.getBoundingClientRect().width}})));
  await ctx.close(); }
 await b.close(); })();
