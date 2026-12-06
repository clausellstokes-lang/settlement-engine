// Reads the Gallery sidebar filters (configured copy, stubbed data as in cap.cjs row 51) and the Realm toolbar
// (row 11, premium mock auth + seed). Reads only; clicks only toolbar menu buttons to read their items, then Escape.
const { chromium } = require('playwright'); const fs = require('fs');
const seed = JSON.parse(fs.readFileSync(__dirname + '/seed-storage.json', 'utf8'));
(async () => {
  const b = await chromium.launch(); const out = {};
  const c1 = await b.newContext({ viewport: { width: 1440, height: 900 }, locale: 'en-GB' }); const p = await c1.newPage();
  await p.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
  await p.goto('http://localhost:4180/gallery'); await p.waitForTimeout(5000);
  out.gallery = await p.evaluate(() => {
    const side = document.querySelector('aside') || document.body; const res = [];
    side.querySelectorAll('h2,h3,h4,button,label,input,select').forEach((e) => { if (!e.getClientRects().length) return; res.push(e.tagName.toLowerCase() + (e.type ? ':' + e.type : '') + ' | ' + (e.innerText || e.getAttribute('aria-label') || e.placeholder || '').replace(/\s+/g, ' ').trim().slice(0, 60) + (e.getAttribute('aria-pressed') ? ' [' + e.getAttribute('aria-pressed') + ']' : '')); });
    return res;
  });
  const PREM = { user: { id: 'mock-house-paid', email: 'paid@example.test', user_metadata: {} }, session: { access_token: 'mock-token' }, tier: 'premium', role: 'user', displayName: 'Cartographer', isFounder: false, needsVerification: false, emailNotifications: true };
  const c2 = await b.newContext({ viewport: { width: 1440, height: 900 }, locale: 'en-GB' });
  await c2.addInitScript(({ a, st }) => { if (sessionStorage.getItem('__i')) return; sessionStorage.setItem('__i', '1'); localStorage.clear(); for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v); localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); }, { a: PREM, st: seed });
  const q = await c2.newPage(); await q.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
  await q.goto('http://localhost:4180/realm'); await q.waitForTimeout(7000);
  out.realmTop = await q.evaluate(() => Array.from(document.querySelectorAll('button, select, input, [role=tab]')).filter((e) => e.getClientRects().length && !e.closest('header') && !e.closest('footer')).map((e) => e.tagName.toLowerCase() + ' | ' + (e.innerText || e.getAttribute('aria-label') || e.placeholder || '').replace(/\s+/g, ' ').trim().slice(0, 50)));
  out.realmMenus = {};
  for (const name of ['View', 'Terrain', 'Annotate']) {
    try { await q.getByRole('button', { name, exact: true }).first().click({ timeout: 3000 }); await q.waitForTimeout(600);
      out.realmMenus[name] = await q.evaluate(() => Array.from(document.querySelectorAll('[role=menu] *, [role=menuitem], [role=dialog] button, [role=dialog] select, [role=dialog] input, [data-popover] button')).filter((e) => e.getClientRects().length).map((e) => (e.innerText || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 50)).filter(Boolean).slice(0, 60));
      await q.keyboard.press('Escape'); await q.waitForTimeout(300);
    } catch (e) { out.realmMenus[name] = 'ERR ' + String(e).slice(0, 80); }
  }
  fs.writeFileSync(__dirname + '/gallery-realm-controls.json', JSON.stringify(out, null, 1)); await b.close();
})();
