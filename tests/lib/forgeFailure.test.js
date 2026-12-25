/**
 * forgeFailure.test.js - the parts every forged record has, held to real births of every size; and what a real receipt says of itself.
 */
import { beforeAll, expect, test } from 'vitest';
import { WHOLE_PARTS, checkSaid, missingParts } from '../../src/lib/forgeFailure.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** @type {any[]} */ let born;
beforeAll(async () => {
  const { birthConfig, loadGenerationLawPayloads } = await import('../../src/domain/density/densityCreateBoundary.js');
  const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
  await loadGenerationLawPayloads();
  born = SIZES.flatMap((settType) => [1, 2].map((n) => generateSettlementPipeline(birthConfig({ settType }), null, { seed: `whole-parts-${settType}-${n}`, customContent: {} })));
}, 120_000);

test('every real birth has every part of the list, and one that lacks a part is said by its code', () => {
  for (const settlement of born) expect(missingParts(settlement), settlement.tier).toEqual([]);
  for (const part of WHOLE_PARTS) {
    const { [part]: _gone, ...lacking } = born[0];
    expect(missingParts(lacking)).toEqual([part.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)]);
  }
  expect(missingParts(undefined)).toHaveLength(WHOLE_PARTS.length);
});

test('a real receipt says its status, the codes of what found something and the number of its repairs; what is not a code is said as "other"', () => {
  for (const settlement of born) {
    const receipt = settlement.generationCoherenceReceipt;
    // the battery's judgement may find two lines that disagree in a real birth; every check itself passes
    const found = receipt.judgments.filter((/** @type {any} */ j) => j.status === 'needs_review').map((/** @type {any} */ j) => j.id);
    expect(found.filter((/** @type {string} */ id) => id !== 'record_coherence_battery')).toEqual([]);
    expect(checkSaid(settlement)).toEqual({ check_status: receipt.status, check_found: found, check_repairs: receipt.repairs.length });
    expect(receipt.status).toBe('coherent');
  }
  const odd = { generationCoherenceReceipt: { status: 'Lady Mirelle', checks: [{ id: 'Lady Mirelle', status: 'fail' }], judgments: [{ id: 'user_intent_fulfillment', status: 'needs_review' }] } };
  expect(checkSaid(odd)).toEqual({ check_status: 'other', check_found: ['other', 'user_intent_fulfillment'], check_repairs: 0 });
  expect(checkSaid({})).toEqual({});
});
