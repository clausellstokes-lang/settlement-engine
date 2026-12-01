// READER 127 (third seat): the rare rows that may stand for each Elder Priest holder (rareSecrets.js :: rareRowsStandingFor,
// the deal's own reading), the tip's code, on the tip-born record against the 1ef21e695-born record (only her word differs)
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { rareRowsStandingFor } from 'TREE/src/generators/people/rareSecrets.js';
import { loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
const ld = (f) => JSON.parse(gunzipSync(readFileSync(f)).toString('utf8'));
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  const res = [];
  for (const row of plan) {
    const a = ld(row.tip); const b = ld(row.prev);
    const ca = a.npcs.find((n) => n.name === row.name); const cb = b.npcs.find((n) => n.name === row.name);
    const ka = rareRowsStandingFor(a, a.npcs, a.relationships, ca.id, { seed: a._seed });
    const kb = rareRowsStandingFor(b, b.npcs, b.relationships, cb.id, { seed: b._seed });
    const keys = (k) => Object.fromEntries(Object.entries(k).map(([f, rows]) => [f, rows.map((r) => r.key).sort()]));
    const A = keys(ka); const B = keys(kb);
    const diff = {}; for (const f of Object.keys(A)) { const onlyA = A[f].filter((x) => !B[f].includes(x)); const onlyB = B[f].filter((x) => !A[f].includes(x)); if (onlyA.length || onlyB.length) diff[f] = { onlyTip: onlyA, onlyPrev: onlyB }; }
    res.push({ town: row.town, name: row.name, roleTip: ca.role, rolePrev: cb.role, standingTip: Object.values(A).flat().length, standingPrev: Object.values(B).flat().length, diff });
  }
  writeFileSync(out, JSON.stringify(res, null, 1));
  return res.map((r) => `${r.town} ${r.name}: tip ${r.standingTip} prev ${r.standingPrev} diff ${JSON.stringify(r.diff)}`).join('\n');
}
