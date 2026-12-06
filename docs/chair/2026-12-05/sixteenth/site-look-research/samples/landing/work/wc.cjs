// wc.cjs: words inside the sample town's own artifacts on the new side (for the budget split; rough, innerText words)
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
  await p.goto('http://localhost:4180/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3000);
  const H = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H; y += 600) { await p.evaluate((yy) => scrollTo(0, yy), y); await p.waitForTimeout(150); }
  const html = fs.readFileSync('../new.html', 'utf8'); const edits = fs.readFileSync('../new-edits.js', 'utf8');
  await p.evaluate(`(${edits.replace(/^\/\/.*$/mg, '')})(${JSON.stringify({ variant: 'A', html })})`);
  const r = await p.evaluate(() => {
    const w = (e) => (e.innerText.match(/[A-Za-zÀ-ÿ0-9][\w'’À-ÿ.-]*/g) || []).length;
    const find = (start) => { const t = [...document.querySelectorAll('main div')].filter((d) => d.innerText.trim().startsWith(start)); return t[t.length - 1]; };
    const pick = (start, up) => { let e = [...document.querySelectorAll('main *')].find((d) => d.childNodes[0] && d.textContent.trim().startsWith(start) && d.children.length === 0); for (let i = 0; i < up; i++) e = e.parentElement; return e; };
    const out = {};
    const card = (txt) => { let e = [...document.querySelectorAll('main *')].find((d) => d.children.length === 0 && d.textContent.trim() === txt); while (e && !e.dataset.lpPlate) e = e.parentElement; return e; };
    for (const [k, t] of [['dossier', 'Cnocby'], ['raw', 'Raw'], ['narrated', 'Narrated'], ['timeline', 'Week 1'], ['clock', 'Realm clock'], ['chronicle', 'The Chronicle']]) { const e = card(t); out[k] = e ? [w(e), e.innerText.slice(0, 40)] : null; }
    out.main = w(document.querySelector('main'));
    const fw = [...document.querySelectorAll('main button')].filter((b) => /^Visit /.test(b.textContent)); out.fwcards = fw.map((b) => { let e = b; for (let i = 0; i < 6 && !(e.innerText.includes('Visit') && e.querySelector('h3')); i++) e = e.parentElement; return w(e); });
    return out;
  });
  console.log(JSON.stringify(r)); await b.close();
})();
