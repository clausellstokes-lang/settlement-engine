#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe d1-shape-counts: THE TWO SHAPES BEHIND THE BUILDER's TWO CALLS,
 * counted on today's births (my own).   TOWNS=300 node d1-shape-counts.mjs
 *   (i)  does every record filed under `defenseProfile.institutions.<bucket>[]` carry a `name`,
 *        and is it the very object of `institutions[]` at birth (so the producer DOES write the
 *        key the observed-shape gate said no run shows)? does each name answer to exactly one house?
 *   (ii) does any `powerStructure.factions[]` carry a `members` list (the arm the builder dropped)?
 */
import { MASTER, TOWNS, tree, configSweep, birth, json } from './lib.mjs';
const M = await tree(MASTER); const cfg = configSweep(MASTER);
const R = { towns: TOWNS, defenceCopies: 0, withName: 0, sameObjectAsHouse: 0, nameAnswersToOneHouse: 0, nameAnswersToNone: 0, nameAnswersToSeveral: 0, buckets: {}, powersWithMembers: 0, powers: 0, rosterCopies: 0, townsWithDuplicateHouseNames: 0 };
for (let k = 0; k < TOWNS; k += 1) {
  const born = birth(M, cfg, k);
  const houses = born.institutions || [];
  const names = houses.map(h => h.name);
  if (new Set(names).size !== names.length) R.townsWithDuplicateHouseNames += 1;
  for (const [b, rows] of Object.entries((born.defenseProfile && born.defenseProfile.institutions) || {})) {
    for (const c of Array.isArray(rows) ? rows : []) {
      R.defenceCopies += 1; R.buckets[b] = (R.buckets[b] || 0) + 1;
      if (c && typeof c.name === 'string' && c.name) R.withName += 1;
      if (houses.includes(c)) R.sameObjectAsHouse += 1;
      const n = names.filter(x => x === (c && c.name)).length;
      if (n === 1) R.nameAnswersToOneHouse += 1; else if (n === 0) R.nameAnswersToNone += 1; else R.nameAnswersToSeveral += 1;
    }
  }
  for (const f of (born.powerStructure && born.powerStructure.factions) || []) { R.powers += 1; if (f && f.members !== undefined) R.powersWithMembers += 1; }
  for (const f of born.factions || []) R.rosterCopies += (f.members || []).length;
  void json;
}
console.log(JSON.stringify(R, null, 1));
