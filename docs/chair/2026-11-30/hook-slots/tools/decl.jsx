// HOOK-SLOTS: each loyalty row's declaration (needs / excludes / crisis): the facts its condition already guarantees.
import { writeFileSync } from 'node:fs';
import { NPC_FACTION_LOYALTY } from 'TREE/src/data/npcData.js';
export async function run(_plan, out) {
  const D = {};
  for (const [k, v] of Object.entries(NPC_FACTION_LOYALTY)) for (const r of v) if (r && typeof r === 'object') D[r.text] = { pool: k, needs: r.needs || [], excludes: r.excludes || [], crisis: r.crisis || [] };
  writeFileSync(out, JSON.stringify(D));
}
