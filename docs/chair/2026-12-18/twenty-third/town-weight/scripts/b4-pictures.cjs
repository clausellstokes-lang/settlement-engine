// TOWN WEIGHT 2, (b4): the pictures. Serve a built dist (vite build --mode e2e, then vite preview), make the record with
// b4-record.mjs, then: node b4-pictures.cjs <port> <record.json> <old|new> <out dir>. A draft forged and saved on Create
// gives a saved entry; its settlement is replaced by the record; the page and its Power tab are shot at 1440 and 390.
const { chromium } = require('playwright'); const fs = require('fs');
const AUTH = { user: { id: 'mock-free-e2e', email: 'wanderer@example.test', user_metadata: {} }, session: { access_token: 'mock-token' }, tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true };
const [port, recPath, tag, outDir] = process.argv.slice(2);
const rec = JSON.parse(fs.readFileSync(recPath, 'utf8'));
(async () => {
  const b = await chromium.launch();
  const c0 = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p0 = await c0.newPage();
  await p0.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch {} }, AUTH);
  await p0.goto(`http://localhost:${port}/create`);
  await p0.getByRole('button', { name: /^Forge a town/ }).click();
  await p0.locator('.lk-dr__verbs--draft').waitFor({ timeout: 60000 });
  await p0.locator('.lk-dr__verbs--draft').getByRole('button', { name: /^Save to Library$/ }).click();
  await p0.getByRole('button', { name: /Saved to Library/ }).waitFor({ timeout: 15000 });
  const { id, saves } = await p0.evaluate((r) => {
    const all = JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]'); const e = all[0];
    e.name = r.settlement.name; e.tier = r.settlement.tier; e.settlement = r.settlement; e.config = { ...e.config, ...r.config }; e.seed = 'golden-master-v3';
    return { id: String(e.id), saves: JSON.stringify(all) };
  }, rec);
  await c0.close();
  for (const w of [1440, 390]) {
    const ctx = await b.newContext({ viewport: { width: w, height: w === 390 ? 844 : 900 }, deviceScaleFactor: 2 });
    const p = await ctx.newPage();
    await p.addInitScript(([a, s]) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); if (!sessionStorage.getItem('seeded')) { localStorage.setItem('dnd_settlement_saves', s); sessionStorage.setItem('seeded', '1'); } } catch {} }, [AUTH, saves]);
    await p.goto(`http://localhost:${port}/settlements/${encodeURIComponent(id)}`);
    await p.locator('[role="tabpanel"]').waitFor({ timeout: 30000 });
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `${outDir}/${tag}-${w}-settlement.png` });
    try {
      await p.getByRole('tab', { name: /^Systems$/i }).first().click({ timeout: 5000 });
      await p.waitForTimeout(800);
      await p.getByRole('tab', { name: /^Power$/i }).first().click({ timeout: 5000 });
    } catch (e) { fs.writeFileSync(`${outDir}/${tag}-${w}-tabs.txt`, (await p.locator('body').innerText()).slice(0, 3000)); throw e; }
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `${outDir}/${tag}-${w}-power.png`, fullPage: true });
    fs.writeFileSync(`${outDir}/${tag}-${w}-power.txt`, await p.locator('[role="tabpanel"]').innerText());
    await ctx.close();
  }
  await b.close();
})().catch((e) => { console.error(String(e).slice(0, 400)); process.exit(1); });
