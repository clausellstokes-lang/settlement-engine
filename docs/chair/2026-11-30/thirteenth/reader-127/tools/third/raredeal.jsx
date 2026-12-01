// READER 127 (third seat): THE RARE DEAL, re-dealt? dealRareSecrets (the product's own deal over the final cast) on the tip-born
// and the 1ef21e695-born record of each Elder Priest town (only her office word differs), the tip's code, N seeds each.
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { dealRareSecrets } from 'TREE/src/generators/people/rareSecrets.js';
import { loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
const ld = (f) => JSON.parse(gunzipSync(readFileSync(f)).toString('utf8'));
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  const res = []; const N = 1000;
  for (const row of plan) {
    const a = ld(row.tip); const b = ld(row.prev);
    let differ = 0, herMasterPriestA = 0, herMasterPriestB = 0; const ex = [];
    for (let s = 0; s < N; s++) {
      const seed = `reader127-${s}`;
      const da = dealRareSecrets(a, a.npcs, a.relationships, { seed }); const db = dealRareSecrets(b, b.npcs, b.relationships, { seed });
      const sa = JSON.stringify(da.map((c) => [c.id, c.secret])); const sb = JSON.stringify(db.map((c) => [c.id, c.secret]));
      const ha = da.find((c) => c.name === row.name); const hb = db.find((c) => c.name === row.name);
      if (/great temple/.test(String(ha?.secret?.what))) herMasterPriestA++; if (/great temple/.test(String(hb?.secret?.what))) herMasterPriestB++;
      if (sa !== sb) { differ++; if (ex.length < 2) { const d = da.map((c, i) => [c.name, c.secret?.what, db[i]?.secret?.what]).filter(([, x, y]) => x !== y).slice(0, 2); ex.push({ seed, d }); } }
    }
    res.push({ town: row.town, name: row.name, seeds: N, dealsDiffer: differ, herMasterPriestTip: herMasterPriestA, herMasterPriestPrev: herMasterPriestB, ex });
  }
  writeFileSync(out, JSON.stringify(res, null, 1));
  return res.map((r) => `${r.town} ${r.name}: deals differ ${r.dealsDiffer}/${r.seeds}; her masterPriest tip ${r.herMasterPriestTip} prev ${r.herMasterPriestPrev} ${JSON.stringify(r.ex[0] || '')}`).join('\n');
}
