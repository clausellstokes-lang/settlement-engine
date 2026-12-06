const { chromium } = require('/opt/node-tools/node_modules/playwright');
const AUTH = { user: { id: 'mock-house-free', email: 'gm@example.test', user_metadata: {} }, session: { access_token: 'mock-token' }, tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false };
(async () => { const b = await chromium.launch();
 for (const w of [1440, 390]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, isMobile: w<600, hasTouch: w<600 });
  await ctx.addInitScript((a) => { if (sessionStorage.getItem('__i')) return; sessionStorage.setItem('__i','1'); localStorage.clear(); localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); }, AUTH);
  const p = await ctx.newPage(); await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
  await p.goto('http://localhost:4180/create'); await p.waitForTimeout(3500);
  await p.getByRole('button', { name: /Basic Generate/i }).first().click(); await p.waitForTimeout(1500);
  console.log(w, JSON.stringify(await p.evaluate(() => Array.from(document.querySelectorAll('main button')).filter(b => b.innerText.trim()==='?').map(b => { const s=getComputedStyle(b); const r=b.getBoundingClientRect(); return [b.getAttribute('aria-label'), s.fontSize, s.fontWeight, s.color, s.backgroundImage, s.backgroundColor, s.borderRadius, s.border, s.padding, Math.round(r.width)+'x'+Math.round(r.height)]; }))));
  await ctx.close(); }
 await b.close(); })();
