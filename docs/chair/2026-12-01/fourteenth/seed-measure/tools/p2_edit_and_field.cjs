// (a) Owner A: saved detail page in Edit mode -> scan for the seed (ProvenanceBlock). (b) A's /create Advanced -> scan (Current draft seed).
// (c) Visitor B (free account, other browser): /create -> Advanced -> type A's seed in "Exact seed" -> Forge seed -> compare with A's town.
const fs = require('fs');
const { chromium, BASE, ctxFor, waitStoreSettlement, digest } = require('./common.cjs');
const { scan } = require('./scan.cjs');
const OUT = process.argv[2];
const A = JSON.parse(fs.readFileSync(OUT + '/townA.json'));
(async () => {
  const b = await chromium.launch();
  const rep = {};
  // A's browser is gone (fresh context): replant A's library from the probe's own save by regenerating? No: reuse localStorage dump is not kept, so A part (a)/(b) runs on a fresh A town.
  const ctxA = await ctxFor(b, 'owner-a', 'premium');
  const pa = await ctxA.newPage();
  await pa.goto(BASE + '/create');
  const hero = pa.locator('section[aria-label*="generator"]').first();
  await hero.waitFor({ timeout: 20000 });
  await hero.getByRole('button', { name: /Generate a|Forge a/i }).first().click();
  await waitStoreSettlement(pa, null);
  await pa.getByRole('button', { name: /^Save to Library$/ }).first().waitFor({ timeout: 90000 });
  const sA = await pa.evaluate(() => window.__store.getState().settlement);
  await pa.getByRole('button', { name: /^Save to Library$/ }).first().click(); await pa.waitForTimeout(2500);
  const saveId = await pa.evaluate(() => JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0]?.id);
  await pa.goto(BASE + '/settlements/' + encodeURIComponent(saveId)); await pa.waitForTimeout(6000);
  const edit = pa.getByRole('button', { name: /Edit Dossier/i });
  console.log('edit buttons', await edit.count());
  if (await edit.count()) { await edit.first().click(); await pa.waitForTimeout(3000); }
  rep.A_seed = sA._seed;
  rep.A_editDetail = await scan(pa, sA._seed);
  rep.A_editDetail_short = await scan(pa, sA._seed.slice(0, 8));
  await pa.screenshot({ path: OUT + '/A-edit.png', fullPage: true });
  // A's /create in Advanced
  await pa.goto(BASE + '/create'); await pa.waitForTimeout(4000);
  await pa.getByRole('button', { name: /^Advanced/ }).first().click().catch(e => console.log('adv click', String(e).slice(0, 80)));
  await pa.waitForTimeout(4000);
  rep.A_createAdvanced = await scan(pa, sA._seed);
  await pa.screenshot({ path: OUT + '/A-advanced.png' });
  // B: other browser, free account, types the seed of the FIRST probe's town (townA.json)
  const ctxB = await ctxFor(b, 'visitor-b', 'free');
  const pb = await ctxB.newPage();
  await pb.goto(BASE + '/create'); await pb.waitForTimeout(4000);
  await pb.getByRole('button', { name: /^Advanced/ }).first().click();
  const field = pb.getByLabel('Exact seed');
  await field.waitFor({ timeout: 20000 });
  const cfgB = await pb.evaluate(() => ({ settType: window.__store.getState().config?.settType, rsm: window.__store.getState().randomSliderMode }));
  await field.fill(A.seed);
  await pb.getByRole('button', { name: 'Forge seed' }).click();
  await waitStoreSettlement(pb, null);
  await pb.waitForTimeout(1500);
  const sB = await pb.evaluate(() => window.__store.getState().settlement);
  const dB = JSON.parse(digest(sB));
  rep.B_cfg = cfgB;
  rep.B_seed = sB._seed;
  rep.B_equalsA = JSON.stringify(dB) === JSON.stringify(A.digest);
  rep.B_vs_A = { A: { name: A.digest.name, tier: A.digest.tier, pop: A.digest.pop, npc0: A.digest.npcs.slice(0, 3) }, B: { name: dB.name, tier: dB.tier, pop: dB.pop, npc0: dB.npcs.slice(0, 3) } };
  fs.writeFileSync(OUT + '/p2_report.json', JSON.stringify(rep, null, 1));
  console.log(JSON.stringify({ A_editDetail: rep.A_editDetail, A_editDetail_short: rep.A_editDetail_short.length, A_createAdvanced: rep.A_createAdvanced, B_cfg: cfgB, B_seed: rep.B_seed, B_equalsA: rep.B_equalsA, B_vs_A: rep.B_vs_A }, null, 1));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
