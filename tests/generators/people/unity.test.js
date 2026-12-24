/**
 * unity.test.js: THE UNITY OF A POWER (RANKS D, the owner's word of 2026-12-24): a power gains or loses up to a tenth by how its people
 * stand with one another. It never moves the seat, no figure by more than a tenth of itself, and the powers keep their hundred.
 */
import { describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { STRESS_ECONOMIC_EFFECTS } from '../../../src/data/npcData.js';
import { UNITY_TUNING, figuresByUnity, layUnity, unityOf, withoutUnity } from '../../../src/generators/people/unity.js';
import { RELATIONSHIP_STRENGTHS } from '../../../src/generators/people/ties.js';
import { figuresOf } from '../../helpers/placesHold.js';

const member = (id, rank, power = 'Merchants') => ({ id, memberships: [{ power, rank, share: 1 }] });
const tie = (from, to, archetypeKey = 'genuine_respect', strength = (RELATIONSHIP_STRENGTHS[STRESS_ECONOMIC_EFFECTS[archetypeKey].type] || RELATIONSHIP_STRENGTHS.respect)[2]) => ({ id: `tie_${from}`, from, to, archetypeKey, strength });
const PEOPLE = [member('first', 1), member('second', 2), member('third', 3), member('fourth', null), member('priest', 1, 'Religion')];

describe('what a power\'s people make of it', () => {
  it('nobody or one member, or no tie between two of them: as it stands', () => {
    expect([unityOf('Merchants', PEOPLE, []), unityOf('Religion', PEOPLE, [tie('priest', 'first')]), unityOf('Officials', PEOPLE, [])]).toEqual([1, 1, 1]);
    expect(unityOf('Merchants', PEOPLE, [tie('first', 'priest')]), 'a tie out of the power').toBe(1);
  });

  it('a tie of the first counts half as much again, one whose better end is the second a quarter more; against its members, three at least', () => {
    const one = (from, to, key) => (unityOf('Merchants', PEOPLE, [tie(from, to, key)]) - 1) / UNITY_TUNING.most * 4;
    const plain = one('third', 'fourth');
    expect(plain).toBeGreaterThan(0);
    expect(one('fourth', 'first') / plain).toBeCloseTo(1.5);
    expect(one('second', 'third') / plain).toBeCloseTo(1.25);
    expect(one('first', 'second') / plain).toBeCloseTo(1.5);
    expect(one('third', 'fourth', 'bitter_history')).toBeLessThan(0);
    const two = [member('a', null), member('b', null)];
    expect((unityOf('Merchants', two, [tie('a', 'b')]) - 1) / (unityOf('Merchants', PEOPLE, [tie('third', 'fourth')]) - 1)).toBeCloseTo(4 / 3);
  });

  it('a tenth at the most, either way; a tie nobody sees and one a person has with themself count nothing', () => {
    const all = (key) => ['first', 'second', 'third', 'fourth'].flatMap((a, i, ids) => ids.slice(i + 1).map((b) => tie(a, b, key)));
    expect([unityOf('Merchants', PEOPLE, all('genuine_respect')), unityOf('Merchants', PEOPLE, all('bitter_history'))]).toEqual([1.1, 0.9]);
    expect(unityOf('Merchants', PEOPLE, all('genuine_respect').map((t) => ({ ...t, covert: true })))).toBe(1);
    expect(unityOf('Merchants', PEOPLE, [tie('first', 'first')])).toBe(1);
  });
});

describe('laid on the figures', () => {
  it('whole points, the same sum, none by more than a tenth of itself, whatever the parts are', () => {
    let moved = 0;
    for (let n = 0; n < 400; n += 1) {
      const cuts = [7 + (n * 13) % 40, 3 + (n * 7) % 20, 1 + (n * 5) % 11, (n * 3) % 9];
      const figures = [100 - cuts.reduce((a, b) => a + b, 0), ...cuts];
      const parts = figures.map((_, i) => 1 + ((n * (i + 3)) % 5 - 2) / 20);
      const next = figuresByUnity(figures, parts);
      expect(next.reduce((a, b) => a + b, 0)).toBe(100);
      next.forEach((v, i) => { expect(Number.isInteger(v)).toBe(true); expect(Math.abs(v - figures[i])).toBeLessThanOrEqual(figures[i] * UNITY_TUNING.most); });
      if (next.some((v, i) => v !== figures[i])) moved += 1;
    }
    expect(moved).toBeGreaterThan(100);
  });

  it('at a birth: the seat stays, the figures without it are those it was laid on, a hidden power keeps its own, and it is laid the same again', () => {
    let moved = 0;
    for (const settType of ['village', 'town', 'city', 'metropolis']) for (let n = 0; n < 8; n += 1) {
      const s = generateSettlementPipeline({ settType, tier: settType }, null, { seed: `unity-${settType}-${n}` });
      const rows = s.townPlaces?.unity ?? [];
      const bare = withoutUnity(s);
      expect(bare.townPlaces?.unity).toBeUndefined();
      const [was, now] = [figuresOf(bare), figuresOf(s)];
      expect(Object.values(now).reduce((a, b) => a + b, 0)).toBe(Object.values(was).reduce((a, b) => a + b, 0));
      expect(bare.powerStructure.factions.map((f) => [f.faction, f.isGoverning === true])).toEqual(s.powerStructure.factions.map((f) => [f.faction, f.isGoverning === true]));
      for (const f of s.powerStructure.factions) {
        expect(Math.abs(now[f.faction] - was[f.faction]), f.faction).toBeLessThanOrEqual(was[f.faction] * UNITY_TUNING.most + 1e-9);
        if (f.hidden) expect(now[f.faction]).toBe(was[f.faction]);
      }
      expect(figuresOf(layUnity(structuredClone(bare)))).toEqual(now);
      moved += rows.length;
    }
    expect(moved, 'NOT VACUOUS').toBeGreaterThan(3);
  }, 120_000);
});
