/**
 * THE SHARES ADD UP AFTER AN INSTITUTION IS ADDED (SAMPLE CURES S2, 2026-12-23): to a hundred again, whoever a maker seated.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { rulerChoicesOf } from '../../../src/domain/townEdit/rulerChoose.js';

const copy = (x) => JSON.parse(JSON.stringify(x));
const forge = (settType, seed, crises = []) => copy(generateSettlementPipeline({
  ...birthConfig({ settType, selectedStressesRandom: false, selectedStresses: crises }), _seatLawVersion: 3,
}, null, { seed, customContent: {} }));
const step = (s, c) => { const done = applyTownChange({ id: 'r', name: s.name, settlement: copy(s) }, c); expect(done.ok, `${c.kind}: ${done.code} ${JSON.stringify(done.detail)}`).toBe(true); return { delta: done.delta, s: copy(done.town.settlement) }; };
const sharesOf = (s) => new Map(s.powerStructure.factions.map((f) => [f.faction, f.power]));
const sumOf = (s) => [...sharesOf(s).values()].reduce((a, b) => a + b, 0);
beforeAll(loadGenerationLawPayloads);

describe('the shares after an institution is added', () => {
  test.each([['town', 'sum-0'], ['city', 'sum-4']])('a %s (%s): they add up to a hundred, whoever the maker seated', (size, seed) => {
    const s = forge(size, seed); let seated = 0;
    for (const { id, on } of rulerChoicesOf(s)) {
      const ruled = on ? s : step(s, { kind: 'choose-ruler', power: id }).s;
      seated += 1;
      expect([id, sumOf(step(ruled, { kind: 'add-institution', name: size === 'city' ? 'Tannery' : 'Fuller' }).s)]).toEqual([id, 100]);
    }
    expect(seated).toBeGreaterThan(2);
  }, 240_000);
});
