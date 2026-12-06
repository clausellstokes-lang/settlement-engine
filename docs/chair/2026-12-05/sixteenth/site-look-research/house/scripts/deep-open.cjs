// Second-pass state script: /create as a free account in Advanced, then open Fine-tune and the three Deep-constraint
// disclosures and read every control inside, in DOM order. Also the anon gauge stations. Blocks non-localhost. Reads only.
const { chromium } = require('playwright');
const AUTH = { user: { id: 'mock-house-free', email: 'gm@example.test', user_metadata: {} }, session: { access_token: 'mock-token' }, tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true };
const read = () => {
  const vis = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
  const root = document.querySelector('[data-testid=layered-configuration-panel]') || document.body;
  const out = [];
  root.querySelectorAll('select, input, button, [role=tab], summary, [aria-expanded]').forEach((e) => {
    if (!vis(e)) return;
    const t = (e.innerText || e.value || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    out.push({ tag: e.tagName.toLowerCase(), type: e.type || '', label: e.getAttribute('aria-label') || '', text: t, pressed: e.getAttribute('aria-pressed') || '', title: (e.title || '').slice(0, 120), sec: (e.closest('[data-section-id]') || {}).dataset ? e.closest('[data-section-id]')?.dataset.sectionId : '' });
  });
  return out;
};
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, locale: 'en-GB' });
  await ctx.addInitScript((a) => { if (sessionStorage.getItem('__i')) return; sessionStorage.setItem('__i', '1'); localStorage.clear(); localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); }, AUTH);
  const p = await ctx.newPage();
  await p.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
  await p.goto('http://localhost:4180/create'); await p.waitForTimeout(5000);
  await p.getByRole('button', { name: /Advanced Generate/i }).first().click(); await p.waitForTimeout(2000);
  const closed = await p.evaluate(read);
  for (const name of [/Fine-tune/i, /Institutions\s*Force or forbid/i, /Available Services/i, /Trade Dynamics/i]) {
    try { await p.getByRole('button', { name }).first().click({ timeout: 3000 }); await p.waitForTimeout(700); } catch (e) { console.error('open fail', String(name)); }
  }
  const open = await p.evaluate(read);
  await p.screenshot({ path: '/home/user/wt/site-look/house/scripts/deep-open-1440.png', fullPage: true });
  require('fs').writeFileSync('/home/user/wt/site-look/house/scripts/deep-open.json', JSON.stringify({ closed, open }, null, 1));
  // anon gauge
  const c2 = await b.newContext({ viewport: { width: 1440, height: 900 }, locale: 'en-GB' });
  const p2 = await c2.newPage(); await p2.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
  await p2.goto('http://localhost:4180/create'); await p2.waitForTimeout(5000);
  const g = await p2.evaluate(() => { const r = document.querySelector('[role=group]'); return r ? { label: r.getAttribute('aria-label'), items: Array.from(r.querySelectorAll('button, [role=radio], input')).map((e) => (e.innerText || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim()) } : null; });
  require('fs').writeFileSync('/home/user/wt/site-look/house/scripts/gauge-anon.json', JSON.stringify(g, null, 1));
  await b.close();
})();
