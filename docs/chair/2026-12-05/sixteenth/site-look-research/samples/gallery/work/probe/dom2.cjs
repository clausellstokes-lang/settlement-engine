const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await c.newPage();
 await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, r => r.abort());
 await p.goto('http://localhost:4180/gallery'); await p.waitForTimeout(3000);
 await p.addStyleTag({content:'header{display:none!important}'}); await p.waitForTimeout(300);
 console.log(await p.evaluate(() => { const out=[]; for (const x of [40,200,1380]) for (const y of [10,40,70]) { const els = document.elementsFromPoint(x,y).slice(0,4).map(e=>e.tagName+'.'+String(e.className).slice(0,50)+' bg='+getComputedStyle(e).backgroundImage.slice(0,60)); out.push(x+','+y+': '+els.join(' > ')); } return out.join('\n'); }));
 console.log(await p.evaluate(()=>Array.from(document.querySelectorAll('img,svg,canvas')).filter(e=>{const r=e.getBoundingClientRect();return r.top<110&&r.height>20}).map(e=>e.tagName+' '+(e.src||e.className.baseVal||'')+' '+JSON.stringify(e.getBoundingClientRect()).slice(0,70)+' parent='+e.parentElement.tagName+'.'+e.parentElement.className).join('\n')));
 await b.close(); })();
