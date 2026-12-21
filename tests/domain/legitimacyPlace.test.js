/**
 * tests/domain/legitimacyPlace.test.js: the pass of the ruler's place (POWER LAW 1, unit 3;
 * src/domain/factions/legitimacyPlace.js; the chair's ruling of 15:14 UTC on 2026-12-20, point 3 (a)).
 */
import { describe, expect, test } from 'vitest';
import { PLACE_BREAKDOWN_KEY, legitimacyBandAt, withRulerPlaceCut } from '../../src/domain/factions/legitimacyPlace.js';
import { legitimacyBandFor } from '../../src/generators/factionDynamics.js';

const legit = (score) => ({ score, ...legitimacyBandFor(score), breakdown: { prosperity: 0, safety: 0, defense: score - 50, food: 0 } });
// legitimacyBandFor's key order puts the breakdown after bg; build the object in the making's own order.
const madeLegit = (score) => {
  const b = legitimacyBandFor(score);
  return { score, label: b.label, color: b.color, bg: b.bg, breakdown: { prosperity: 0, safety: 0, defense: score - 50, food: 0 },
    govMultiplier: b.govMultiplier, crimMultiplier: b.crimMultiplier, isEndorsed: b.isEndorsed, isApproved: b.isApproved,
    isTolerated: b.isTolerated, isContested: b.isContested, isLegitimacyCrisis: b.isLegitimacyCrisis, governanceFractured: b.governanceFractured };
};
const town = (score, rulerPower, ...others) => ({
  name: 'Test', powerStructure: {
    factions: [{ faction: 'Town Council', category: 'government', isGoverning: true, power: rulerPower },
      ...others.map(([faction, category, power]) => ({ faction, category, power }))],
    publicLegitimacy: madeLegit(score),
  },
});

describe('withRulerPlaceCut', () => {
  test('the band derivation is one: legitimacyBandAt equals legitimacyBandFor at every score', () => {
    for (let s = 0; s <= 100; s += 1) expect(legitimacyBandAt(s)).toEqual(legitimacyBandFor(s));
    expect(legitimacy(legit(50))).toBe(true);
  });

  test('a ruler third: the score is the fares less the cut, the place row is the last key, the object is whole by its band', () => {
    const s = town(62, 20, ['Merchant Guilds', 'economy', 40], ['Temple of the Dawn', 'religious', 30]);
    const out = withRulerPlaceCut(s);
    const L = out.powerStructure.publicLegitimacy;
    expect(L.score).toBe(56);
    expect(Object.keys(L.breakdown).at(-1)).toBe(PLACE_BREAKDOWN_KEY);
    expect(L.breakdown[PLACE_BREAKDOWN_KEY]).toBe(-6);
    expect(L).toMatchObject(legitimacyBandFor(56));
    expect(Object.keys(L)).toEqual(Object.keys(s.powerStructure.publicLegitimacy));
    expect(out.powerStructure.factions).toBe(s.powerStructure.factions);
    expect(s.powerStructure.publicLegitimacy.score).toBe(62);
  });

  test('never under nought: the place row carries the cut taken', () => {
    const L = withRulerPlaceCut(town(4, 10, ['Merchant Guilds', 'economy', 60], ['Temple of the Dawn', 'religious', 30])).powerStructure.publicLegitimacy;
    expect(L.score).toBe(0);
    expect(L.breakdown[PLACE_BREAKDOWN_KEY]).toBe(-4);
    expect(L).toMatchObject(legitimacyBandFor(0));
  });

  test('laid twice equals laid once', () => {
    for (const s of [town(62, 20, ['Merchant Guilds', 'economy', 40]), town(4, 10, ['Merchant Guilds', 'economy', 60], ['Guard', 'military', 30]), town(50, 40)]) {
      const once = withRulerPlaceCut(s);
      expect(JSON.stringify(withRulerPlaceCut(once))).toBe(JSON.stringify(once));
    }
  });

  test('a ruler first leaves the record equal to the byte', () => {
    const s = town(55, 40, ['Merchant Guilds', 'economy', 30]);
    const before = JSON.stringify(s);
    expect(withRulerPlaceCut(s)).toBe(s);
    expect(JSON.stringify(s)).toBe(before);
  });

  test('a record carrying a place row whose ruler now stands first is given its score back, and the row leaves', () => {
    const cut = withRulerPlaceCut(town(62, 20, ['Merchant Guilds', 'economy', 40]));
    const risen = { ...cut, powerStructure: { ...cut.powerStructure, factions: [{ ...cut.powerStructure.factions[0], power: 60 }, { ...cut.powerStructure.factions[1], power: 40 }] } };
    const L = withRulerPlaceCut(risen).powerStructure.publicLegitimacy;
    expect(L.score).toBe(62);
    expect(Object.hasOwn(L.breakdown, PLACE_BREAKDOWN_KEY)).toBe(false);
    expect(JSON.stringify(L)).toBe(JSON.stringify(town(62, 60).powerStructure.publicLegitimacy));
  });
});

/** @param {object} L @returns {boolean} the object carries the band of its own score */
function legitimacy(L) { return Object.entries(legitimacyBandFor(L.score)).every(([k, v]) => L[k] === v); }
