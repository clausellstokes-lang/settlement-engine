// READER CLOSE: births on a tree (ROOT), plain Node.
export async function loadTree(ROOT) {
  const gen = await import(`${ROOT}/src/generators/generateSettlementPipeline.js`);
  const dens = await import(`${ROOT}/src/domain/density/densityCreateBoundary.js`);
  const cfg = await import(`${ROOT}/src/store/configSlice.js`);
  if (dens.loadGenerationLawPayloads) await dens.loadGenerationLawPayloads();
  const ue = await import(`${ROOT}/src/domain/userEdits.js`);
  const ps = await import(`${ROOT}/src/domain/display/publicSafe.js`);
  return {
    birth: (seed, extra = {}) => JSON.parse(JSON.stringify(gen.generateSettlementPipeline(dens.birthConfig({ ...cfg.DEFAULT_CONFIG, ...extra }), null, { seed, customContent: {} }))),
    ue, ps, ROOT,
  };
}
