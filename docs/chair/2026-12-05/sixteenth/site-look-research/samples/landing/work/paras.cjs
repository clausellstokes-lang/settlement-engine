// paras.cjs (second pass, ruling 2): every paragraph in main over 40 words on the new side at 1440 (words split on spaces).
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, locale: 'en-GB' }); const p = await ctx.newPage();
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
  await p.goto('http://localhost:4180/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3000);
  const H = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H; y += 600) { await p.evaluate((yy) => scrollTo(0, yy), y); await p.waitForTimeout(120); }
  const html = fs.readFileSync(path.join(__dirname, '..', 'new.html'), 'utf8'); const edits = fs.readFileSync(path.join(__dirname, '..', 'new-edits.js'), 'utf8');
  console.log(JSON.stringify(await p.evaluate(`(${edits.replace(/^\/\/.*$/mg, '')})(${JSON.stringify({ variant: 'A', html })})`)));
  const r = await p.evaluate(() => {
    const out = []; const main = document.querySelector('main');
    for (const e of main.querySelectorAll('p, li, div, blockquote, span')) {
      const own = [...e.childNodes].map((n) => n.nodeType === 3 ? n.nodeValue : (['A','EM','STRONG','B','I','SPAN'].includes(n.tagName) && !n.querySelector('p,div') ? n.textContent : '')).join('');
      const w = (own.match(/\S+/g) || []).length; if (w > 40) out.push([w, e.tagName, own.trim()]);
    }
    return out;
  });
  for (const [w, t, s] of r) console.log(w, t, s);
  const h2 = await p.evaluate(() => [document.querySelector('#sf-forge-title')?.textContent]); console.log('forge h2:', h2);
  await b.close();
})();
