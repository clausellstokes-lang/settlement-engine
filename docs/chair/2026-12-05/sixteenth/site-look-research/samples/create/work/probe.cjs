// probe.cjs: read the Create states as they are (signed in as the study's mock "free" account). Reads only.
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs'); const path = require('path');
const AUTH = { user: { id: 'mock-house-free', email: 'gm@example.test', user_metadata: {} }, session: { access_token: 'mock-token' }, tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true };
(async () => {
  const b = await chromium.launch();
  const out = {};
  for (const mode of ['basic', 'advanced']) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, locale: 'en-GB' });
    await ctx.addInitScript((a) => { if (sessionStorage.getItem('__i')) return; sessionStorage.setItem('__i', '1'); localStorage.clear(); localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); }, AUTH);
    const p = await ctx.newPage();
    await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
    await p.goto('http://localhost:4180/create'); await p.waitForTimeout(4000);
    await p.getByRole('button', { name: mode === 'basic' ? /Basic Generate/i : /Advanced Generate/i }).first().click(); await p.waitForTimeout(2000);
    if (mode === 'advanced') {
      for (const name of [/Fine-tune/i, /Available Services/i]) { try { await p.getByRole('button', { name }).first().click({ timeout: 3000 }); await p.waitForTimeout(800); } catch (e) { console.error('open fail', String(name)); } }
    }
    out[mode] = await p.evaluate(() => {
      const m = document.querySelector('main#main-content');
      const selects = Array.from(m.querySelectorAll('select')).map((s) => ({ id: s.id, label: (s.labels && s.labels[0] ? s.labels[0].innerText : s.getAttribute('aria-label')), value: s.options[s.selectedIndex] && s.options[s.selectedIndex].text, options: Array.from(s.options).map((o) => o.text) }));
      return { text: m.innerText, selects };
    });
    await ctx.close();
  }
  fs.writeFileSync(path.join(__dirname, 'probe.json'), JSON.stringify(out, null, 1));
  await b.close();
})();
