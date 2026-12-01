const { chromium } = require('playwright');
const BASE = 'http://localhost:5173';
const auth = (id, tier) => ({ user: { id, email: `${id}@example.test`, user_metadata: {} }, session: { access_token: 'mock-token' }, tier, role: 'user', displayName: id, isFounder: false, needsVerification: false, emailNotifications: true });
async function ctxFor(browser, id, tier) {
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 1000 } });
  if (tier) await ctx.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch {} }, auth(id, tier));
  return ctx;
}
async function waitStoreSettlement(page, prevSeed, ms = 90000) {
  await page.waitForFunction((p) => { const s = window.__store?.getState(); return s?.settlement && s.settlement._seed && s.settlement._seed !== p; }, prevSeed ?? null, { timeout: ms });
}
function digest(s) {
  return JSON.stringify({ name: s.name, tier: s.tier, pop: s.population, npcs: (s.npcs || []).map(n => n.name).slice(0, 40), inst: (s.institutions || []).map(i => i.name), factions: (s.factions || []).map(f => f.name) });
}
module.exports = { chromium, BASE, ctxFor, waitStoreSettlement, digest };
