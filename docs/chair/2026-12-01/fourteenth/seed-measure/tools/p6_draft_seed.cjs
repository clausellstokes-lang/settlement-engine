// An account forges in Advanced (the config's own Generate), then presses Back to the config view: does "Current draft seed" print the draft's seed?
const { chromium, BASE, ctxFor, waitStoreSettlement } = require('./common.cjs');
const { scan } = require('./scan.cjs');
(async () => {
  const b = await chromium.launch();
  const p = await (await ctxFor(b, 'owner-c', 'free')).newPage();
  await p.goto(BASE + '/create'); await p.waitForTimeout(4000);
  await p.getByRole('button', { name: /^Advanced/ }).first().click();
  await p.getByLabel('Exact seed').waitFor({ timeout: 20000 });
  await p.getByLabel('Exact seed').fill('probe-draft-1');
  await p.getByRole('button', { name: 'Forge seed' }).click();
  await waitStoreSettlement(p, null);
  await p.getByRole('button', { name: /^Back$/ }).first().click({ timeout: 90000 });
  await p.waitForTimeout(2500);
  const seed = await p.evaluate(() => window.__store.getState().lastSeed);
  const hits = await scan(p, seed);
  await p.screenshot({ path: process.argv[2] + '/C-back-to-config.png' });
  console.log(JSON.stringify({ seed, hits }, null, 1));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
