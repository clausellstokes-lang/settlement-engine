const { chromium } = require('playwright');
const [port, out] = process.argv.slice(2); const res = [];
const routes = ['/signin','/register','/reset-password','/set-new-password','/verify-email','/confirm-email','/first-hundred'];
(async () => { const b = await chromium.launch();
for (const [w,h] of [[1440,900],[1440,1400],[800,900]]) { const p = await b.newPage({ viewport: { width: w, height: h } });
 for (const r of routes) { await p.goto(`http://localhost:${port}${r}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(300);
  res.push(await p.evaluate(([r,w,h]) => { const m = document.querySelector('main#main-content'); const mr = m.getBoundingClientRect();
   const cs = getComputedStyle(m, '::before'); const t = mr.top + scrollY + parseFloat(cs.top); const bt = mr.bottom + scrollY - parseFloat(cs.bottom);
   const dt = parseFloat(getComputedStyle(m).getPropertyValue('--wash-dt')), db = parseFloat(getComputedStyle(m).getPropertyValue('--wash-db'));
   const sg = m.querySelector('.sg').getBoundingClientRect(); const sh = m.querySelector('.sg-sheet').getBoundingClientRect();
   return { r, v: w+'x'+h, top: t, bot: bt, nomHead: t + dt/2, nomFoot: bt - db/2, sgH: sg.height, sgTop: sg.top+scrollY, mainH: mr.height }; }, [r,w,h])); }
 await p.close(); }
require('fs').writeFileSync(out, JSON.stringify(res)); await b.close(); })();
