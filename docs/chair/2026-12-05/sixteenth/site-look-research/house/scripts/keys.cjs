// Keyboard walk: Tab through each page, record what takes focus, whether a focus mark is drawn, and the order.
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const AUTH = { user: { id: 'mock-house-free', email: 'gm@example.test', user_metadata: {} }, session: { access_token: 'mock-token' }, tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false };
const PAGES = [['home', '/home', null], ['create', '/create', null], ['library', '/settlements', AUTH], ['gallery', '/gallery', null], ['pricing', '/pricing', null], ['signin', '/signin', null], ['account', '/account', AUTH]];
(async () => {
  const b = await chromium.launch();
  for (const [name, path, auth] of PAGES) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    await ctx.addInitScript((a) => { if (a && !sessionStorage.getItem('k')) { sessionStorage.setItem('k', 1); localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } }, auth);
    const p = await ctx.newPage(); await p.goto('http://localhost:4180' + path); await p.waitForTimeout(3500);
    const stops = []; let noMark = []; let back = []; let lastY = -1; const seen = new Set(); let trapped = false;
    for (let i = 0; i < 80; i++) {
      await p.keyboard.press('Tab'); await p.waitForTimeout(60);
      const info = await p.evaluate(() => {
        const el = document.activeElement; if (!el || el === document.body) return null;
        const r = el.getBoundingClientRect(); const s = getComputedStyle(el);
        const mark = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== 'none');
        const id = el.tagName + ':' + ((el.getAttribute('aria-label') || el.innerText || el.getAttribute('placeholder') || el.name || '').trim().slice(0, 30));
        return { id, y: Math.round(r.top + window.scrollY), x: Math.round(r.left), mark, vis: r.width > 0 && r.height > 0 && s.visibility !== 'hidden' };
      });
      if (!info) { stops.push('(body)'); continue; }
      if (seen.has(info.id + info.y)) { trapped = i < 5; break; }
      seen.add(info.id + info.y); stops.push(info.id);
      if (!info.mark && info.vis) noMark.push(info.id);
      if (!info.vis) noMark.push('INVISIBLE ' + info.id);
      if (lastY >= 0 && info.y < lastY - 250) back.push(info.id + ' (jumps up from y=' + lastY + ' to ' + info.y + ')');
      lastY = info.y;
    }
    console.log(JSON.stringify({ name, stops: stops.length, first: stops.slice(0, 6), noMark: noMark.slice(0, 4), noMarkCount: noMark.length, orderJumps: back.slice(0, 3) }));
    await ctx.close();
  }
  await b.close();
})();
