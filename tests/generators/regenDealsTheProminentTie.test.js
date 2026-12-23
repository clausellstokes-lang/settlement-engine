/**
 * A REGENERATION OF THE PEOPLE DEALS THE PROMINENT TIE ANEW (SAMPLE CURES S6, 2026-12-23), among the people who stand, by the forge's own
 * dealer. The pass answers it with the other parts, so the page and the engine service, which run this one pass, write the same tie.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline, regenNPCsPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';

const copy = (x) => JSON.parse(JSON.stringify(x));
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** @type {Array<{ before: any, parts: any, after: any }>} */
let towns = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  towns = Array.from({ length: 36 }, (_, i) => {
    const before = copy(generateSettlementPipeline({ ...birthConfig({ settType: SIZES[i % 6] }), _seatLawVersion: 3 }, null, { seed: `regen-tie-${i}`, customContent: {} }));
    const parts = copy(regenNPCsPipeline(before, before.config, { seed: `regen-tie-again-${i}` }));
    return { before, parts, after: { ...before, ...parts } };
  });
}, 240_000);

describe('the prominent tie after a regeneration of the people', () => {
  test('it joins two people of the settlement by a tie the settlement holds, or there is none', () => {
    let held = 0;
    for (const { parts, after } of towns) {
      expect(parts).toHaveProperty('prominentRelationship');
      const tie = after.prominentRelationship;
      if (!tie) continue;
      held += 1;
      const names = after.npcs.map((p) => p.name);
      expect(names).toEqual(expect.arrayContaining([tie.npc1, tie.npc2]));
      const said = after.relationships.find((r) => r.npc1Name === tie.npc1 && r.npc2Name === tie.npc2 && r.typeName === tie.type && r.description === tie.full && r.tension === tie.tension);
      expect(said, `${tie.npc1} and ${tie.npc2}`).toBeTruthy();
      expect(said.covert === true).toBe(false);
    }
    expect(held).toBeGreaterThan(10);
    expect(towns.some(({ before, after }) => before.prominentRelationship && after.prominentRelationship && before.prominentRelationship.npc1 !== after.prominentRelationship.npc1)).toBe(true);
  });

  test('the same seed deals the same tie', () => {
    const { before, parts } = towns.find((t) => t.after.prominentRelationship);
    expect(copy(regenNPCsPipeline(before, before.config, { seed: parts._regenSeed })).prominentRelationship).toEqual(parts.prominentRelationship);
  });

  test('a phrase the maker wrote stays, over the new tie', () => {
    const { before, parts } = towns.find((t) => t.after.prominentRelationship);
    const value = 'They have not spoken since the flood.';
    const own = { ...before, _userEdits: { 'prominentRelationship.phrasing': { original: '', value } } };
    expect(copy(regenNPCsPipeline(own, own.config, { seed: parts._regenSeed })).prominentRelationship).toEqual({ ...parts.prominentRelationship, phrasing: value });
  });
});
