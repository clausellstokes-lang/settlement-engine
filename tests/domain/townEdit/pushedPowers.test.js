/**
 * A POWER THE SLIDERS RAISE (R126; the owner, 2026-12-23: "I meant to every settlement all major powers should be available.").
 * @guards src/domain/townEdit/pushedPowers.js
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { offeredPointsOf } from '../../../src/domain/townEdit/pushedPowers.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';

const forge = (/** @type {string} */ settType, /** @type {number} */ n) => generateSettlementPipeline({ ...birthConfig({ settType, selectedStresses: [], selectedStressesRandom: false }), _seatLawVersion: 3 }, null, { seed: `pushed-${n}`, customContent: {} });
const powers = (/** @type {any} */ s) => s.powerStructure.factions.map((/** @type {any} */ f) => [f.faction, f.power]);
const sum = (/** @type {any} */ s) => powers(s).reduce((/** @type {number} */ a, /** @type {[string, number]} */ [, p]) => a + p, 0);

describe('the sliders of whom a house backs', () => {
  beforeAll(loadGenerationLawPayloads);

  it('stand for every major power, and one that does not stand joins with its share and leaves when it is let go', () => {
    let raised = 0;
    for (const size of ['thorp', 'village', 'town']) for (const n of [0, 1]) {
      const s = forge(size, n);
      const stands = new Set(powers(s).map((/** @type {[string, number]} */ [name]) => name));
      for (const { name: house } of s.institutions) {
        const offered = offeredPointsOf(s, house);
        const target = offered?.listed.find((name) => !stands.has(name));
        if (!offered || !target || raised >= 12) continue;
        expect([...stands].filter((name) => !offered.listed.includes(/** @type {string} */ (name)))).toEqual([]);
        const split = offered.listed.map((name, i) => /** @type {[string, number]} */ ([name, name === target ? 0 : Math.round(offered.split[i] * 0.3)]));
        split[offered.listed.indexOf(target)][1] = 100 - split.reduce((a, [, v]) => a + v, 0);
        const pushed = applyTownChange({ settlement: s }, { kind: 'set-backs', house, split });
        expect([size, n, house, pushed.ok]).toEqual([size, n, house, true]);
        const now = pushed.town.settlement;
        expect(sum(now)).toBe(100);
        if (!powers(now).some((/** @type {[string, number]} */ [name]) => name === target)) continue; // a house of next to no weight moves no whole point
        raised += 1;
        expect(now.npcs.length).toBe(s.npcs.length);
        const back = applyTownChange({ settlement: now }, { kind: 'set-backs', house, recorded: true });
        expect(powers(back.town.settlement)).toEqual(powers(s));
      }
    }
    expect(raised).toBeGreaterThan(4);
  }, 60_000);
});
