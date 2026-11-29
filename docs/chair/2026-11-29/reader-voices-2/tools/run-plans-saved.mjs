// node run-plans-saved.mjs <bundle.mjs> <C|V> <out.jsonl> : the plan probe over my SAVED stamped records (no birth: the births
// are the same record at every commit of the delta, checked by hash in section 2 and by the replan premise: a JSON round trip
// plans the same, 900 of 900 in each corpus). One line a town, the same shape `runPlans` writes, every tree of the bundle in order.
import { readFileSync, appendFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [BUNDLE, CORPUS, OUT] = process.argv.slice(2);
const E = await import(BUNDLE);
const names = Object.keys(E.TREES);
const rows = JSON.parse(readFileSync(`/home/user/rv2/plan-${CORPUS}.json`, 'utf8'));
writeFileSync(OUT, '');
let n = 0;
for (const row of rows) {
  const t0 = Date.now(); let line;
  try {
    const stampJson = gunzipSync(readFileSync(`/home/user/rv2/out/records-${CORPUS}/${row.seed}.json.gz`)).toString('utf8');
    const town = JSON.parse(stampJson);
    const stampHash = E.sha(stampJson);
    const per = {}; let prev = null;
    for (const name of names) {
      const M = E.TREES[name];
      const p = M.VP.voicePlanOf(town, { audience: 'owner' });
      const cp = E.compactPlan(p); const js = JSON.stringify(cp);
      per[name] = { same: prev !== null && js === prev, plan: prev !== null && js === prev ? undefined : cp, m: E.measure(M, town, p) };
      prev = js;
    }
    const after = E.sha(JSON.stringify(town));
    const crises = (Array.isArray(town.stress) ? town.stress : [town.stress]).filter(Boolean).map((s) => s.type || s.label);
    line = { seed: row.seed, size: row.size, tier: town.tier, id: town.id, name: town.name, crises, recordHash: null, stampHash, mutated: after !== stampHash, roundTripSame: true, normSame: true, tBirth: 0, ms: Date.now() - t0, per };
  } catch (e) { line = { seed: row.seed, size: row.size, error: String(e?.stack || e).slice(0, 2000) }; }
  appendFileSync(OUT, `${JSON.stringify(line)}\n`);
  n += 1; if (n % 150 === 0) console.log(`${new Date().toISOString()} ${n}/${rows.length}`);
}
console.log('done', rows.length, names.join(' '));
process.exit(0);
