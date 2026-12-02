const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const path of ['/nonexistent-xyz', '/foo/bar', '/gallery/does-not-exist-slug']) {
    const p = await b.newPage();
    await p.goto('http://localhost:5173' + path); await p.waitForTimeout(4500);
    const out = await p.evaluate(() => ({ url: location.pathname, title: document.title, h: [...document.querySelectorAll('h1,h2')].map((e) => e.innerText.trim()).filter(Boolean).slice(0, 2), text: document.body.innerText.replace(/\s+/g, ' ').slice(0, 160) }));
    console.log(path, JSON.stringify(out)); await p.close();
  }
  await b.close();
})();
