/** generationTelemetryNeighbour.test.js - a settlement forged beside a neighbour says that it has one: read off a real birth, whose neighbour has its own name in the record. */
import { expect, test } from 'vitest';
import { generationFingerprint } from '../../src/lib/generationTelemetry.js';

test('has_neighbours is true for a settlement forged with a neighbour, and false for one without', async () => {
  const { birthConfig, loadGenerationLawPayloads } = await import('../../src/domain/density/densityCreateBoundary.js');
  const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
  await loadGenerationLawPayloads();
  const alone = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'neighbour-said-1', customContent: {} });
  const beside = generateSettlementPipeline(birthConfig({ settType: 'village', _importedNeighbor: alone }), alone, { seed: 'neighbour-said-2', customContent: {} });
  expect(beside.neighbourNetwork).toBeUndefined();
  expect(generationFingerprint(alone).has_neighbours).toBe(false);
  expect(generationFingerprint(beside).has_neighbours).toBe(true);
});
