const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const p = await ctx.newPage();
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, r => r.abort());
  await p.goto('http://localhost:4180/pricing'); await p.waitForTimeout(3000);
  await p.addStyleTag({ content: 'main#main-content > :not(.sg){display:none !important}' });
  await p.evaluate((h) => { const m = document.querySelector('main#main-content'); const r = document.createElement('div'); r.className = 'sg'; r.innerHTML = h; m.appendChild(r); }, fs.readFileSync('../new.html', 'utf8'));
  await p.addStyleTag({ path: '../../grammar/site-grammar.css' }); await p.addStyleTag({ path: '../extra.css' }); await p.waitForTimeout(800);
  const r = await p.evaluate(() => { const o = {}; const t = document.querySelector('.pr-plans'); const tw = document.createTreeWalker(t, NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) { if (!n.nodeValue.trim()) continue; const e = n.parentElement; if (e.closest('.sg-vh')) continue; const inHead = !!e.closest('thead, .sg-group'); const k = (inHead ? 'head ' : 'cell ') + getComputedStyle(e).fontSize; (o[k] = o[k] || new Set()).add(n.nodeValue.trim().slice(0, 24)); }
    const tb = t.getBoundingClientRect(); return { sizes: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, [...v].slice(0, 4)])), tableW: tb.width, right: tb.right, scrollW: document.documentElement.scrollWidth,
      over: [...t.querySelectorAll('th,td,button,a')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.slice(0, 30)) }; });
  console.log(JSON.stringify(r, null, 1)); await b.close();
})();
