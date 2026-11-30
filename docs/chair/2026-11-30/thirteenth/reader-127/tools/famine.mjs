const out = {};
for (const tree of ['base', 'tip']) {
  const L = `/home/user/${tree}/src`;
  const { generateSettlementPipeline } = await import(`${L}/generators/generateSettlementPipeline.js`);
  const { birthConfig, loadGenerationLawPayloads } = await import(`${L}/domain/density/densityCreateBoundary.js`);
  const { DEFAULT_CONFIG } = await import(`${L}/store/configSlice.js`);
  await loadGenerationLawPayloads();
  const dials = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
  const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...dials, selectedStresses: ['famine'], selectedStressesRandom: false, settType: 'town' }), null, { seed: 'r2s-famine-town-1', customContent: {} });
  out[tree] = (s.npcs || []).filter((n) => /emergency stores/.test(String(n?.secret?.what || ''))).map((n) => `${n.name} role="${n.role}" face="${n.institution?.title}"`);
}
console.log(JSON.stringify(out, null, 1));
