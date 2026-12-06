const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, r => r.abort());
  await p.goto('http://localhost:4180/pricing'); await p.waitForTimeout(3000);
  const r = await p.evaluate(() => [...document.querySelectorAll('main button, main a')].map(e => { const s = getComputedStyle(e); return { t: e.innerText.replace(/\s+/g,' ').slice(0,60), tag: e.tagName, dis: e.disabled, bg: s.backgroundColor, bgi: s.backgroundImage.slice(0,140), c: s.color, br: s.borderRadius, bd: s.border, fs: s.fontSize, fw: s.fontWeight, h: e.getBoundingClientRect().height, w: e.getBoundingClientRect().width, html: e.outerHTML.slice(0,400) }; }));
  console.log(JSON.stringify(r, null, 1));
  await b.close();
})();
