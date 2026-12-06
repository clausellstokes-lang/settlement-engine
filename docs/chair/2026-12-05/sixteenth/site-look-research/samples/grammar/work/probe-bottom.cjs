const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs=require('fs');
(async () => {
  const b = await chromium.launch();
  for (const w of [390, 1440]) {
  const ctx = await b.newContext({ viewport: { width: w, height: w<600?844:900 }, isMobile: w<600, hasTouch: w<600 });
  const p = await ctx.newPage(); await p.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
  await p.goto('http://localhost:4180/pricing'); await p.waitForTimeout(3500);
  await p.addStyleTag({ content: 'main#main-content > :not(.sg){display:none !important}' });
  await p.evaluate((h) => { const m = document.querySelector('main#main-content'); const r = document.createElement('div'); r.className = 'sg'; r.innerHTML = h; m.appendChild(r); }, fs.readFileSync('../specimen.html','utf8'));
  await p.addStyleTag({ content: fs.readFileSync('../site-grammar.css','utf8') });
  await p.waitForTimeout(500);
  console.log(w, JSON.stringify(await p.evaluate(() => { const R=e=>{const r=e.getBoundingClientRect();return [Math.round(r.top+scrollY),Math.round(r.bottom+scrollY)]}; const m=document.querySelector('main#main-content'); const sibs=Array.from(m.parentElement.children).map(e=>e.tagName+'.'+String(e.className).slice(0,30)+' '+JSON.stringify(R(e))+' mb='+getComputedStyle(e).marginBottom+' pb='+getComputedStyle(e).paddingBottom); return { sheet: R(document.querySelector('.sg-sheet')), sg: R(document.querySelector('.sg')), main: R(m), mainCS: [getComputedStyle(m).minHeight, getComputedStyle(m).paddingBottom, getComputedStyle(m).marginBottom], sibs, footer: R(document.querySelector('footer')), doc: document.documentElement.scrollHeight, qw: document.querySelector('.sg-q').getBoundingClientRect().width }; })));
  await ctx.close(); }
  await b.close();
})();
