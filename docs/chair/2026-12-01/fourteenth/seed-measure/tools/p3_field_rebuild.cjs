// Visitor B (free account, own browser): /create -> Advanced -> Population "Town" (the size A's page shows) -> type A's seed in "Exact seed" -> Forge seed.
// Compare B's town with A's (townA.json, made by p1 from the hero's defaults). Then scan B's page for the seed (Current draft seed + Copy).
const fs = require('fs');
const { chromium, BASE, ctxFor, waitStoreSettlement, digest } = require('./common.cjs');
const { scan } = require('./scan.cjs');
const OUT = process.argv[2]; const TIER = process.argv[3] || 'free';
const A = JSON.parse(fs.readFileSync(OUT + '/townA.json'));
(async () => {
  const b = await chromium.launch();
  const ctxB = await ctxFor(b, 'visitor-b', TIER);
  const pb = await ctxB.newPage();
  await pb.goto(BASE + '/create'); await pb.waitForTimeout(4000);
  await pb.getByRole('button', { name: /^Advanced/ }).first().click();
  const field = pb.getByLabel('Exact seed'); await field.waitFor({ timeout: 20000 });
  const sel = pb.locator('select:has(option[value="town"])').first();
  await sel.selectOption('town');
  await pb.waitForTimeout(500);
  const cfgB = await pb.evaluate(() => ({ settType: window.__store.getState().config?.settType }));
  await field.fill(A.seed);
  await pb.getByRole('button', { name: 'Forge seed' }).click();
  await waitStoreSettlement(pb, null);
  const sB = await pb.evaluate(() => window.__store.getState().settlement);
  const dB = JSON.parse(digest(sB));
  const out = { tier: TIER, cfgB, A_name: A.digest.name, B_name: dB.name, B_seed: sB._seed, equalDigest: JSON.stringify(dB) === JSON.stringify(A.digest), pop: [A.digest.pop, dB.pop], npcsEqual: JSON.stringify(dB.npcs) === JSON.stringify(A.digest.npcs), instEqual: JSON.stringify(dB.inst) === JSON.stringify(A.digest.inst), factionsEqual: JSON.stringify(dB.factions) === JSON.stringify(A.digest.factions), nNpcs: dB.npcs.length, nInst: dB.inst.length };
  await pb.getByRole('button', { name: /^Save to Library$/ }).first().waitFor({ timeout: 90000 }).catch(() => {});
  // back to the generator to see what the field shows after the forge
  await pb.getByRole('button', { name: /^Advanced/ }).first().click().catch(() => {});
  await pb.waitForTimeout(1500);
  out.scanAfter = await scan(pb, A.seed);
  await pb.screenshot({ path: OUT + `/B-after-forge-${TIER}.png` });
  console.log(JSON.stringify(out, null, 1));
  fs.writeFileSync(OUT + `/p3_report_${TIER}.json`, JSON.stringify(out, null, 1));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
