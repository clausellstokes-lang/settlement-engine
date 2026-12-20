/**
 * tests/domain/houseState.test.js: a house's state as a factor on its weight (POWER LAW 1, unit 1, as the chair
 * corrected it; src/domain/institutions/houseState.js): the built rule of weight, and no second rule.
 */
import { describe, expect, test } from 'vitest';
import { houseStateFactor } from '../../src/domain/institutions/houseState.js';
import { conditionsOf, workingOf } from '../../src/domain/townEdit/weightWorking.js';
import { WEIGHT_SETTINGS } from '../../src/domain/townEdit/townWeight.js';
import { isLiveInstitution } from '../../src/domain/institutions/institutionRoster.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

const townIn = (stressTypes, tradeRouteAccess = 'road') => ({ config: { stressTypes, tradeRouteAccess }, institutions: [] });
const STATES = {
  peace: townIn([]),
  siege: townIn(['under_siege']),
  plague: townIn(['plague_onset']),
  occupied: townIn(['occupied']),
  closedRoad: townIn([], 'isolated'),
  siegeAndPlague: townIn(['under_siege', 'plague_onset']),
  plagueAndOccupied: townIn(['plague_onset', 'occupied']),
};
const live = (name) => ({ name, status: 'active' });

describe('houseStateFactor', () => {
  test('a house that needs no traded good gives one whole in every state', () => {
    for (const town of Object.values(STATES)) expect(houseStateFactor(live('Parish church'), town)).toBe(1);
  });

  test('a house that depends on trade and is not supplied: nought under siege, a half otherwise, the lower where two hold', () => {
    const mill = live('Mill');
    expect(houseStateFactor(mill, STATES.peace)).toBe(1);
    expect(houseStateFactor(mill, STATES.siege)).toBe(0);
    expect(houseStateFactor(mill, STATES.plague)).toBe(0.5);
    expect(houseStateFactor(mill, STATES.occupied)).toBe(0.5);
    expect(houseStateFactor(mill, STATES.closedRoad)).toBe(0.5);
    expect(houseStateFactor(mill, STATES.siegeAndPlague)).toBe(0);
    expect(houseStateFactor(mill, STATES.plagueAndOccupied)).toBe(0.5);
  });

  test('a house of defence, a granary and a black market give one whole under siege', () => {
    for (const name of ['Garrison', 'Town granary', 'Black market']) expect(houseStateFactor(live(name), STATES.siege)).toBe(1);
  });

  test('a house that is not live gives nought in every state', () => {
    for (const town of Object.values(STATES)) {
      expect(houseStateFactor({ name: 'Parish church', status: 'ruined', _worldPulseInactive: true }, town)).toBe(0);
      expect(houseStateFactor({ name: 'Parish church', status: 'remnant', _worldPulseInactive: true }, town)).toBe(0);
      expect(houseStateFactor({ name: 'Parish church', status: 'active', _worldPulseInactive: true }, town)).toBe(0);
    }
  });

  test('over a sample of made towns the leaf answers as workingOf does for every live house', () => {
    const specs = [
      ['village', []], ['town', ['under_siege']], ['city', ['plague_onset']], ['hamlet', ['occupied']],
      ['town', ['plague_onset', 'occupied']],
    ];
    let compared = 0;
    for (const [settType, stresses] of specs) {
      const s = generateSettlementPipeline({ settType, selectedStressesRandom: false, selectedStresses: stresses }, null,
        { seed: `power-law-state-${settType}-${stresses.join('+')}`, customContent: {} });
      const at = conditionsOf(s);
      for (const inst of s.institutions || []) {
        if (!isLiveInstitution(inst)) continue;
        expect(houseStateFactor(inst, s)).toBe(workingOf(inst.name, at, WEIGHT_SETTINGS).working);
        compared += 1;
      }
    }
    expect(compared).toBeGreaterThan(50);
  });
});
