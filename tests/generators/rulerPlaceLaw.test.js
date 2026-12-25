/**
 * tests/generators/rulerPlaceLaw.test.js: THE LAW OF THE RULER'S PLACE AT A TOWN'S MAKING (POWER LAW, unit 3; the
 * chair's ruling of 15:14 UTC on 2026-12-20, point 3 (b)). On every settled record the score is what the town's fares
 * give less the cut at the settled roster's place, and the pass stands last in the making, after every write of a share.
 */
import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { PLACE_BREAKDOWN_KEY, withRulerPlaceCut } from '../../src/domain/factions/legitimacyPlace.js';
import { legitimacyCutForPlace, rulerPlaceOf } from '../../src/domain/factions/rulerPlace.js';
import { legitimacyBandFor } from '../../src/generators/factionDynamics.js';

const SAMPLE = [
  ['village', 'c24-village-0', []], ['village', 'c24-village-1', []], ['thorp', 'c24-thorp-2', []],
  ['town', 'pl-occupied-town-0', ['occupied']], ['city', 'pl-politically_fractured-city-0', ['politically_fractured']],
  ['town', 'pl-succession_void-town-1', ['succession_void']], ['hamlet', 'pl-wartime-hamlet-0', ['wartime']],
  ['metropolis', 'c24-metropolis-0', []],
];
const made = SAMPLE.map(([settType, seed, crises]) => generateSettlementPipeline(
  crises.length ? { settType, selectedStressesRandom: false, selectedStresses: crises } : { settType }, null, { seed, customContent: {} }));

describe('the law of the ruler\'s place on the settled record', () => {
  test('the score is the fares less the cut at the settled place, never under nought; the word is the band\'s own', () => {
    let cut = 0;
    for (const s of made) {
      const L = s.powerStructure.publicLegitimacy;
      const { [PLACE_BREAKDOWN_KEY]: place = 0, ...fares } = L.breakdown;
      const given = Math.max(0, Math.min(100, 50 + Object.values(fares).reduce((a, b) => a + b, 0)));
      const want = Math.max(0, given - legitimacyCutForPlace(rulerPlaceOf(s)));
      expect(L.score).toBe(want);
      expect(place).toBe(want - given);
      expect(L).toMatchObject(legitimacyBandFor(L.score));
      if (place) { cut += 1; expect(Object.keys(L.breakdown).at(-1)).toBe(PLACE_BREAKDOWN_KEY); }
    }
    expect(cut).toBeGreaterThan(0);
  });

  test('the making leaves a fixed point of the pass: laid again, every record is equal to the byte', () => {
    for (const s of made) expect(JSON.stringify(withRulerPlaceCut(s))).toBe(JSON.stringify(s));
  });

  test('the pass is called once, after the last write of a share and the settle steps, and before the relation rows are read', () => {
    const src = readFileSync(new URL('../../src/generators/generateSettlementPipeline.js', import.meta.url), 'utf8');
    const body = src.slice(src.indexOf('weighFinalRecord(finalCtx.settlement'));
    const call = body.indexOf('settleRulerPlace(');
    expect(src.split('settleRulerPlace(').length - 1).toBe(1); // the pass with its tail (point 4 (b)), called once
    // 2026-12-23: the powers' words are written by wordsAtFinalShares, which took keepOneDominant's place (51275a65a2) and calls it
    for (const step of ['wordsAtFinalShares(', 'settleClergyToFinalRoster(', 'settleArcaneToPractitioners(', 'settleSeatHolderToRecord(']) {
      expect(body.indexOf(step)).toBeGreaterThan(-1);
      expect(body.indexOf(step)).toBeLessThan(call);
    }
    // the chair's ruling of 15:34 UTC, point 4 (d): BEFORE the tail's readers of the relation rows
    // RE-AIMED 2026-12-25: the relation rows are read by powersAtTheEnd, which calls withConflictRelations or lays the ties of today (tiesToday.js; 1eff59dd96)
    expect(body.indexOf('powersAtTheEnd(')).toBeGreaterThan(call);
    // after the call the powers are written once more, by the relation rows alone; no share is written
    const after = body.slice(body.lastIndexOf('\n', call), body.indexOf('return finalCtx.settlement;'));
    expect(after.split('powerStructure =').length - 1).toBe(1);
    expect(after).toMatch(/finalCtx\.settlement = settleRulerPlace\(/);
    expect(after).toMatch(/powerStructure = powersAtTheEnd\(/);
    expect(after).not.toMatch(/\.power\s*=|factions\s*=/); // anchored: the same slice is found to hold the two writes on the lines above
  });
});
