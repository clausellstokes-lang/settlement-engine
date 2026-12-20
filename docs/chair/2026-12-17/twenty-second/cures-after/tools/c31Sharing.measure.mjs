// CURES AFTER 16, item (31), measure only (built site, `vite build --mode e2e`, `vite preview`; the mock account of the e2e build).
// node c31Sharing.measure.mjs <base> [tier]: forge a town, save it, look for its Community and Sharing pages; read the Library; open the
// save from the Library; read the Sharing page and its "Hide all secrets" options.
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
const [BASE, TIER = 'premium'] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
await p.addInitScript((tier) => { try { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); sessionStorage.setItem('seeded', '1'); }
  localStorage.setItem('settlement_mock_auth', JSON.stringify({ user: { id: 'mock-c31', email: 'm@example.test', user_metadata: {} }, session: { access_token: 'mock-token' }, tier, role: 'user', displayName: 'M', isFounder: false, needsVerification: false })); } catch {} }, TIER);
const state = async (label) => {
  const tabs = await p.locator('a, button, [role="tab"]').evaluateAll((els) => els.map((e) => e.textContent.trim()).filter((t) => /^Sharing$|^Comments$|^Community$/.test(t)));
  const store = await p.evaluate(() => { const s = window.__store?.getState?.(); return s ? { active: s.activeSaveId, rows: (s.savedSettlements || []).length, loaded: s.savedSettlementsLoaded } : null; });
  console.log(`${label}: url ${new URL(p.url()).pathname}; Sharing/Community controls: [${tabs.join(', ')}]; store ${JSON.stringify(store)}`);
};
await p.goto(BASE + '/create');
await p.getByRole('button', { name: /^Forge a town/ }).click();
await p.locator('[role="tabpanel"]').first().waitFor({ timeout: 40000 });
await p.waitForTimeout(1500);
await state('draft');
const name = (await p.locator('h1').first().innerText()).trim(); console.log('  name:', name);
const more = p.locator('.lk-dr-row__more'); if (await more.isVisible()) await more.locator('summary').click();
await p.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
await p.getByRole('button', { name: /Saved to Library/ }).first().waitFor({ timeout: 15000 });
await p.waitForTimeout(1500);
await state('after save, Library not read');
await p.screenshot({ path: process.env.SHOT_DIR ? process.env.SHOT_DIR + '/before.png' : '/tmp/c31-before.png' });
const cm0 = p.getByText('Community', { exact: true }); console.log('  Community control count:', await cm0.count());
const sharingBefore = p.getByText('Sharing', { exact: true });
console.log('  Sharing control count:', await sharingBefore.count());
const here = p.url();
await p.goto(BASE + '/settlements'); await p.waitForTimeout(2500);
await state('Library read');
await p.getByText(name, { exact: true }).first().click(); await p.waitForTimeout(3000);
await state('opened from the Library');
const cm = p.getByText('Community', { exact: true }).first(); if (await cm.count()) { await cm.click(); await p.waitForTimeout(1200); }
await state('Community pressed');
const sh = p.getByText('Sharing', { exact: true }).first();
if (await sh.count()) { await sh.click(); await p.waitForTimeout(1000);
  const hide = await p.evaluate(() => { const h = [...document.querySelectorAll('.ms-label')].find((e) => e.textContent.includes('Hide all secrets')); if (!h) return null; const box = h.closest('div, section, fieldset')?.parentElement || document; return [...box.querySelectorAll('button')].filter((x) => /^(Yes|No)$/.test(x.textContent.trim())).map((x) => `${x.textContent.trim()} pressed=${x.getAttribute('aria-pressed')} disabled=${x.disabled}`); });
  console.log('  Hide all secrets:', JSON.stringify(hide)); }
await p.screenshot({ path: process.env.SHOT_DIR ? process.env.SHOT_DIR + '/after.png' : '/tmp/c31-after.png' });
await b.close();
