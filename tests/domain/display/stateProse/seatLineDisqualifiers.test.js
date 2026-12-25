/** seatLineDisqualifiers.test.js: the lines on the rule and the succession, each struck where the seat makes it false (SLIPS POWER). */
import { describe, expect, test } from 'vitest';
import { DOSSIER_STATE_PROSE_POWER as CORPUS } from '../../../../src/data/dossierStateProse/power.generated.js';
import { SEAT_LINE_DISQUALIFIERS, SEAT_LINE_FACTS, corpusAdmittingSeatLines } from '../../../../src/domain/display/stateProse/seatLineDisqualifiers.js';

const HOLDING = 'riskLabel: Holding';
const town = ({ own = 30, rival = 20, way = 'office', kind = 'civic', tie = null, argued = false, stability = 'Stable' } = {}) => ({
  powerStructure: { stability, seat: { way, kind }, factions: [{ faction: 'Officials', power: own, isGoverning: true }, { faction: 'Merchants', power: rival }], factionRelationships: tie ? [{ pair: ['Officials', 'Merchants'], type: tie }] : [] },
  history: { currentTensions: argued ? [{ type: 'succession_crisis' }] : [] } });
const vids = (pool, settlement) => { const block = pool.startsWith('riskLabel') ? 'DS-POW-4' : 'DS-POW-5'; return corpusAdmittingSeatLines(CORPUS, block, settlement)[block].pools[pool].map((v) => v.vid); };

test('every declaration opens on the words of its line and names facts that are asked', () => {
  for (const [key, byVid] of Object.entries(SEAT_LINE_DISQUALIFIERS)) {
    const [block, pool] = [key.slice(0, key.indexOf('::')), key.slice(key.indexOf('::') + 2)];
    for (const [vid, d] of Object.entries(byVid)) {
      expect(CORPUS[block].pools[pool].find((v) => v.vid === Number(vid)).text.startsWith(d.opens), `${key} ${vid}`).toBe(true);
      expect(d.falseWhere.length && d.falseWhere.every((f) => f in SEAT_LINE_FACTS)).toBe(true);
    }
  }
});

describe('the lines left in each state', () => {
  test('a rival above the seat, level with it, and beneath it', () => {
    expect(vids(HOLDING, town({ own: 19, rival: 22 }))).toEqual([7, 8]);
    expect(vids(HOLDING, town({ own: 22, rival: 22 }))).toEqual([2, 3, 5, 6]);
    expect(vids(HOLDING, town())).toEqual([1, 2, 3, 4, 5, 6]);
  });
  test('people argue over who leads next', () => {
    expect(vids(HOLDING, town({ argued: true }))).toEqual([1, 2, 3, 4, 9]);
    expect(vids('riskLabel: Stable (no challengers)', town({ argued: true }))).toEqual([3, 4, 5, 6, 7]);
  });
  test('one person decides, alone or with powers at odds with the seat', () => {
    expect(vids('autocrat', town())).toEqual([1, 2, 3, 4, 5, 6]);
    expect(vids('autocrat', town({ tie: 'tense' }))).toEqual([3, 5, 6, 7, 8]);
    expect(vids('autocrat', town({ own: 19, rival: 22 }))).toEqual([1, 3, 5, 6, 7, 8]);
  });
  test('a majority, a seat of the crafts, a stable rule', () => {
    expect(vids('council', town({ way: 'assembly' }))).not.toContain(1);
    expect(vids('merchant_league', town({ kind: 'craft' }))).toEqual([2, 3, 4, 5]);
    expect(vids('merchant_league', town({ kind: 'merchant' }))).toEqual([1, 2, 3, 4]);
    expect(vids('riskLabel: Critical. The seat could fall', town())).toEqual([3]);
    expect(vids('riskLabel: Critical. The seat could fall', town({ stability: 'Tense (the hall\'s orders are refused)' }))).toEqual([1, 2, 3]);
  });
});
