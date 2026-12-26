/**
 * UNDER "SETTLEMENT ORIGIN" IN A SIEGE OR A PLAGUE (2026-12-26, the second reading of docs/chair/2026-12-25/round-1/place.md class 8): the ground
 * and no traffic, whether the crisis was there at the birth or was laid later.
 */
import { describe, expect, test } from 'vitest';
import { births, changed, faultsOf } from './round1PlaceBirths.js';
import { QUESTIONS } from './round1PlaceSweep.js';

describe('the line under Settlement origin where the roads are shut', () => {
  test('class 8: a birth under a siege or in a plague names the ground and no traffic', async () => {
    const [name, asks] = /** @type {[string, any]} */ (Object.entries(QUESTIONS).find(([n]) => n.startsWith('8: traffic')));
    const shut = [...await births('siege', 5, { selectedStresses: ['under_siege'], selectedStressesRandom: false }), ...await births('plague', 5, { selectedStresses: ['plague_onset'], selectedStressesRandom: false })];
    expect(shut.length).toBeGreaterThanOrEqual(60);
    expect(faultsOf(shut, asks), name).toEqual([]);
  }, 120000);
  test('class 8: a siege or a plague laid later leaves no traffic under Settlement origin', async () => {
    const asks = /** @type {any} */ (Object.entries(QUESTIONS).find(([n]) => n.startsWith('8: traffic'))?.[1]);
    const open = await births('open', 6, { selectedStresses: [], selectedStressesRandom: false });
    const shut = [...changed(open, ['siege']), ...changed(open, ['plague'])];
    expect(shut.length).toBeGreaterThanOrEqual(60);
    expect(faultsOf(shut, asks)).toEqual([]);
  }, 120000);
});
