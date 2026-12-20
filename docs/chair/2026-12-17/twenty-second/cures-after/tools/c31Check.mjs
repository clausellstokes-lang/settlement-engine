// CURES AFTER 17, (31), the check on the built site (`vite build --mode e2e`, `vite preview`; the mock account): after a save on the made page, without leaving it: the tabs, the bookmark lines, whether the lazy read loads, console errors.
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
const [BASE] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await p.addInitScript(() => { try { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); sessionStorage.setItem('seeded', '1'); }
  localStorage.setItem('settlement_mock_auth', JSON.stringify({ user: { id: 'mock-c31', email: 'm@example.test', user_metadata: {} }, session: { access_token: 'mock-token' }, tier: 'premium', role: 'user', displayName: 'M', isFounder: false, needsVerification: false })); } catch {} });
const reqs = []; p.on('request', (r) => { if (/freshSaveListRead/.test(r.url())) reqs.push(r.url().replace(BASE, '')); }); p.on('console', (m) => { if (m.type() === 'error') console.log('  console error:', m.text().slice(0, 160)); });
await p.goto(BASE + '/create');
await p.getByRole('button', { name: /^Forge a town/ }).click();
await p.locator('[role="tabpanel"]').first().waitFor({ timeout: 40000 }); await p.waitForTimeout(1500);
const read = async (label) => {
  const tabs = await p.locator('[role="tab"]').evaluateAll((els) => els.filter((e) => e.offsetParent).map((e) => e.textContent.trim()));
  const lines = await p.locator('.lk-dr__verbs li').evaluateAll((els) => els.filter((e) => e.offsetParent).map((e) => e.getAttribute('data-draft-action') + ':' + e.textContent.trim()));
  console.log(`${label}: url ${new URL(p.url()).pathname}\n  tabs [${tabs.join(' | ')}]\n  bookmark [${lines.join(' | ')}]`);
};
await read('draft');
const more = p.locator('.lk-dr-row__more'); if (await more.isVisible()) await more.locator('summary').click();
await p.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
await p.getByRole('button', { name: /Saved to Library/ }).first().waitFor({ timeout: 15000 }); await p.waitForTimeout(2000);
await read('after save, same page');
await p.locator('[role="tab"]', { hasText: /^Notes$/ }).first().click(); await p.waitForTimeout(800);
await read('Notes pressed');
await p.screenshot({ path: (process.env.SHOT || '/tmp/x') + '.png' });
console.log('  requests:', reqs.length);
await b.close();
