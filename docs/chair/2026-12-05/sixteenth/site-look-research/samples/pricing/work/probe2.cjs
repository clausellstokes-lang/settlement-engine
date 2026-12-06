const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, r => r.abort());
  await p.goto('http://localhost:4180/pricing'); await p.waitForTimeout(3000);
  const r = await p.evaluate(() => {
    const btn = [...document.querySelectorAll('main button')].find(e => e.innerText.startsWith('Subscribe'));
    const rules = [];
    for (const sh of document.styleSheets) { try { for (const ru of sh.cssRules) { const t = ru.cssText; if (/sf-btn|data-skin|oc-m-press|launch/.test(t)) rules.push(t); } } catch (e) {} }
    return { html: btn.outerHTML, rules };
  });
  console.log(r.html); console.log('----'); console.log(r.rules.join('\n'));
  await b.close();
})();
