// Owner (account TIER/ROLE from argv) generates + saves a town, then (1) Library -> Select -> row checkbox -> "Export JSON"; (2) /account -> "Download JSON".
// Each downloaded file is searched for the town's seed.
const fs = require('fs');
const { chromium, BASE, waitStoreSettlement } = require('./common.cjs');
const OUT = process.argv[2]; const TIER = process.argv[3] || 'premium'; const ROLE = process.argv[4] || 'user';
const auth = { user: { id: 'owner-x', email: 'owner-x@example.test', user_metadata: {} }, session: { access_token: 'mock-token' }, tier: TIER, role: ROLE, displayName: 'owner-x', isFounder: false, needsVerification: false, emailNotifications: true };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1400, height: 1000 }, acceptDownloads: true });
  await ctx.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch {} }, auth);
  const p = await ctx.newPage();
  await p.goto(BASE + '/create');
  const hero = p.locator('section[aria-label*="generator"]').first(); await hero.waitFor({ timeout: 20000 });
  await hero.getByRole('button', { name: /Generate a|Forge a/i }).first().click();
  await waitStoreSettlement(p, null);
  await p.getByRole('button', { name: /^Save to Library$/ }).first().waitFor({ timeout: 90000 });
  const seed = await p.evaluate(() => window.__store.getState().settlement._seed);
  await p.getByRole('button', { name: /^Save to Library$/ }).first().click(); await p.waitForTimeout(2500);
  const out = { tier: TIER, role: ROLE, seed };
  // (1) library bulk export
  try {
    // the toolbar's Select needs 5 rows (the owner's threshold): copy the saved row 4 times under new ids (probe setup only)
    await p.evaluate(() => { const k = 'dnd_settlement_saves'; const arr = JSON.parse(localStorage.getItem(k) || '[]'); const r = arr[0]; for (let i = 1; i <= 4; i++) arr.push({ ...r, id: Number(r.id) + i, name: r.name + ' ' + i }); localStorage.setItem(k, JSON.stringify(arr)); });
    await p.goto(BASE + '/settlements'); await p.waitForTimeout(5000);
    await p.getByRole('button', { name: /^Select$/ }).first().click({ timeout: 8000 });
    await p.waitForTimeout(800);
    await p.locator('input[type="checkbox"]').first().check({ force: true });
    await p.waitForTimeout(500);
    const btn = p.getByRole('button', { name: /Export JSON/ });
    out.bulkButtons = await btn.count();
    out.bulkEnabled = out.bulkButtons ? await btn.first().isEnabled() : false;
    if (out.bulkEnabled) {
      const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 15000 }), btn.first().click()]);
      const f = OUT + `/bulk-${TIER}-${ROLE}.json`; await dl.saveAs(f);
      const txt = fs.readFileSync(f, 'utf8');
      out.bulk = { file: dl.suggestedFilename(), seedCount: txt.split(seed).length - 1, keys: [...new Set([...txt.matchAll(/"(\w*[sS]eed\w*)"\s*:/g)].map(m => m[1]))] };
    }
  } catch (e) { out.bulkErr = String(e).slice(0, 160); }
  await p.screenshot({ path: OUT + `/bulk-${TIER}-${ROLE}.png` });
  // (2) account export
  try {
    await p.goto(BASE + '/account'); await p.waitForTimeout(5000);
    await p.screenshot({ path: OUT + `/account-${TIER}-${ROLE}.png`, fullPage: true });
    out.accountTexts = (await p.getByRole('button').allInnerTexts()).filter(Boolean).slice(0, 60).join(' | ');
    await p.getByRole('button', { name: /^Data$/ }).first().click().catch(() => {}); await p.waitForTimeout(2500);
    const dbtn = p.getByRole('button', { name: /^Download JSON$/ });
    out.accountButtons = await dbtn.count();
    if (out.accountButtons) {
      const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 20000 }), dbtn.first().click()]);
      const f = OUT + `/account-${TIER}-${ROLE}.json`; await dl.saveAs(f);
      const txt = fs.readFileSync(f, 'utf8');
      out.account = { file: dl.suggestedFilename(), seedCount: txt.split(seed).length - 1, keys: [...new Set([...txt.matchAll(/"(\w*[sS]eed\w*)"\s*:/g)].map(m => m[1]))] };
    }
  } catch (e) { out.accountErr = String(e).slice(0, 160); }
  console.log(JSON.stringify(out, null, 1));
  fs.writeFileSync(OUT + `/p4_report_${TIER}_${ROLE}.json`, JSON.stringify(out, null, 1));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
