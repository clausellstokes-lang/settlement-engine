const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => { const b = await chromium.launch(); for (const w of [1440,390]) { const c = await b.newContext({ viewport: { width: w, height: 844 }, isMobile: w<600, hasTouch: w<600 }); const p = await c.newPage();
 await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, r => r.abort());
 await p.goto('http://localhost:4180/gallery'); await p.waitForTimeout(3000);
 console.log(w, JSON.stringify(await p.evaluate(() => Array.from(document.querySelectorAll('body *')).filter(e => { const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return /fixed|sticky/.test(s.position) && r.height > 10; }).map(e => e.tagName + '.' + String(e.className).slice(0, 40) + '#' + e.id + ' ' + JSON.stringify(e.getBoundingClientRect()).slice(0, 80) + ' aria=' + e.getAttribute('aria-label')))));
 await c.close(); } await b.close(); })();
