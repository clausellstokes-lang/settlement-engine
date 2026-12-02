const { chromium } = require('playwright');
const auth = (id, tier, role = 'user') => ({ user: { id, email: `${id}@example.test`, user_metadata: {} }, session: { access_token: 'mock-token' }, tier, role, displayName: id, isFounder: false, needsVerification: false, emailNotifications: true });
async function ctxFor(browser, id, tier, role) {
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 1000 }, acceptDownloads: true });
  if (tier) await ctx.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch {} }, auth(id, tier, role));
  return ctx;
}
module.exports = { chromium, ctxFor, auth };
