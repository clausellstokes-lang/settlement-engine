// CULTURE-TITLES 3 (127-33): READER 127's fourth seat's case: V dp-village-126, Eadgyth Klein edited (kept), five people rerolls
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { generateSettlementPipeline, regenNPCsPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  const row = JSON.parse(readFileSync(plan, 'utf8')).find((r) => r.seed === 'dp-village-126');
  const t = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
  t.npcs.find((n) => n.name === 'Eadgyth Klein')._authored = true;
  const res = [];
  for (let k = 0; k < 5; k += 1) {
    const next = regenNPCsPipeline(t, t.config, { seed: `reroll127-${k}` });
    const npcs = next?.npcs || [];
    res.push({ k, priests: npcs.filter((n) => /^Elder Priest/.test(String(n.role))).map((n) => `${n.name}|${n.role}`), roster: npcs.map((n) => `${n.id}|${n.name}|${n.role}`), hash: createHash('sha1').update(JSON.stringify(next)).digest('hex') });
  }
  writeFileSync(out, JSON.stringify(res, null, 1));
}
const [, , PLAN, OUT] = process.argv;
if (PLAN) await run(PLAN, OUT);
