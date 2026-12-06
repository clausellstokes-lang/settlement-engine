// probe2.cjs: Advanced as loaded (1440, 390), the services fold searched for one word, the purple button's drawing,
// and the signed-in first screen's gauge. Reads only; every request off localhost is aborted.
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs'); const path = require('path');
const AUTH = { user: { id: 'mock-house-free', email: 'gm@example.test', user_metadata: {} }, session: { access_token: 'mock-token' }, tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true };
const Q = process.argv[2] || 'inn';
async function open(b, w, auth) {
  const ctx = await b.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, locale: 'en-GB', isMobile: w < 600, hasTouch: w < 600 });
  if (auth) await ctx.addInitScript((a) => { if (sessionStorage.getItem('__i')) return; sessionStorage.setItem('__i', '1'); localStorage.clear(); localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); }, AUTH);
  const p = await ctx.newPage();
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
  await p.goto('http://localhost:4180/create'); await p.waitForTimeout(4000);
  return { ctx, p };
}
(async () => {
  const b = await chromium.launch(); const out = {};
  for (const w of [1440, 390]) {
    const { ctx, p } = await open(b, w, true);
    out['first-in-' + w] = await p.evaluate(() => {
      const g = document.querySelector('[role=group][aria-label]');
      return { text: document.querySelector('main#main-content').innerText, gauge: g ? g.outerHTML.slice(0, 3000) : null };
    });
    await p.getByRole('button', { name: /Advanced Generate/i }).first().click(); await p.waitForTimeout(2000);
    out['adv-' + w] = await p.evaluate(() => document.querySelector('main#main-content').innerText);
    if (w === 1440) {
      out.upgrade = await p.evaluate(() => { const bt = Array.from(document.querySelectorAll('button')).find((x) => /Upgrade/.test(x.innerText)); if (!bt) return null;
        const st = (e) => { const s = getComputedStyle(e); return { bg: s.backgroundImage + ' | ' + s.backgroundColor, color: s.color, border: s.border, radius: s.borderRadius, font: s.font, pad: s.padding, h: e.getBoundingClientRect().height }; };
        return { html: bt.outerHTML.slice(0, 1500), self: st(bt), kids: Array.from(bt.querySelectorAll('*')).map((k) => ({ tag: k.tagName, text: k.innerText, ...st(k) })) }; });
      await p.getByRole('button', { name: /Available Services/i }).first().click(); await p.waitForTimeout(800);
      await p.getByPlaceholder('Search services…').fill(Q); await p.waitForTimeout(800);
      out.search = await p.evaluate(() => Array.from(document.querySelectorAll('button[aria-label$="services, expand"]')).map((x) => x.innerText.replace(/\s+/g, ' ').trim()));
      out.searchHint = await p.evaluate(() => { const i = document.querySelector('input[placeholder="Search services…"]'); return { size: getComputedStyle(i).fontSize }; });
    }
    await ctx.close();
  }
  fs.writeFileSync(path.join(__dirname, 'probe2.json'), JSON.stringify(out, null, 1));
  await b.close();
})();
