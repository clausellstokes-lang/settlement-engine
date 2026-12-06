const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await p.goto(process.argv[2]); await p.waitForTimeout(500);
  const y = await p.evaluate((t) => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; const out = []; while ((n = w.nextNode())) { if (n.textContent.toLowerCase().includes(t)) { const r = n.parentElement.getBoundingClientRect(); out.push(Math.round(r.top + window.scrollY)); } } return out; }, process.argv[3]);
  console.log(JSON.stringify(y)); await b.close(); })();
