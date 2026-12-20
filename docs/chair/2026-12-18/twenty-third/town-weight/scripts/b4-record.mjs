// TOWN WEIGHT 2, (b4): the forest city of the pictures (city, germanic, forest, isolated, civilized; seed golden-master-v3)
// forged on the tree at <root>. Run: node b4-record.mjs <root> <out.json>
import { resolve } from 'node:path'; import { writeFileSync } from 'node:fs';
const root = process.argv[2];
const { generateSettlementPipeline } = await import(resolve(root, 'src/generators/generateSettlementPipeline.js'));
const cfg = { settType: 'city', culture: 'germanic', terrainOverride: 'forest', tradeRouteAccess: 'isolated', monsterThreat: 'civilized' };
const s = generateSettlementPipeline(cfg, null, { seed: 'golden-master-v3', customContent: {} });
writeFileSync(process.argv[3], JSON.stringify({ config: cfg, settlement: s }));
console.log(s.name, JSON.stringify(s.powerStructure.factions.map((f) => [f.faction, f.power])));
