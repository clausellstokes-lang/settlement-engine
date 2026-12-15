#!/usr/bin/env node
/**
 * g2b-lookcity.mjs (SUPPLY 2, G2b batch 1; changes nothing under src or tests).
 * Run from the repository root: node docs/chair/2026-12-11/eighteenth/supply/tools/g2b-lookcity.mjs <out.json>
 * Births the look's sample city exactly as birth-corpus.mjs does (settType city, seed look-city) and writes its houses
 * (name, catalogue id, category, status), its grounds (nearby, native, depleted), its route, terrain and magic, and
 * the economic state's active lines with their processors.
 */
import { writeFileSync } from 'node:fs';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';

const out = process.argv[2];
await loadGenerationLawPayloads();
const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'city' }), null, { seed: 'look-city', customContent: {} });
const c = s.config || {};
const e = s.economicState || {};
const town = {
  tier: s.tier, route: c.tradeRouteAccess, terrain: c.terrainType, magic: c.magicExists === false ? 0 : (c.priorityMagic ?? 50),
  nearby: c.nearbyResources || [], depleted: c.nearbyResourcesDepleted || [],
  institutions: (s.institutions || []).map((i) => ({ name: i.name, catalogId: i.catalogId || null, category: i.category, status: i.status ?? null })),
  chains: (e.activeChains || []).map((ch) => ({ id: ch.chainId || ch.id, name: ch.name || ch.label, status: ch.status, processors: ch.processors || ch.processingInstitutions || null, inputs: ch.rawInputs || ch.inputs || null, outputs: ch.outputs || null })),
  primaryImports: e.primaryImports || [], primaryExports: e.primaryExports || [], tradeDependencies: e.tradeDependencies || [],
};
writeFileSync(out, JSON.stringify(town, null, 1));
console.log(`look-city: ${town.institutions.length} houses, ${new Set(town.institutions.map((i) => i.catalogId)).size} ids, grounds ${town.nearby.join(', ')}`);
