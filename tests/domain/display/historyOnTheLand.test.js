/** historyOnTheLand.test.js: a history that fits the land (`domain/display/historyOnTheLand.js`). */
import { describe, expect, test } from 'vitest';
import { eventOnTheLand, PLAIN_REASON, reasonOnTheLand, trialOnTheLand } from '../../../src/domain/display/historyOnTheLand.js';
import { TERRAIN_NARRATIVE_HOOKS } from '../../../src/data/narrativeData.js';

const at = (/** @type {string} */ terrainType, /** @type {string} */ tradeRouteAccess, /** @type {string[]} */ nearbyResources = ['hunting_grounds'], /** @type {string[]} */ houses = []) => ({
  tier: 'town', config: { terrainType, tradeRouteAccess, nearbyResources }, institutions: houses.map((name) => ({ name })) });

describe('the reason of the founding', () => {
  test('a port keeps every reason of a port, and a hill keeps none that names the water', () => {
    for (const reason of TERRAIN_NARRATIVE_HOOKS.port.slice(0, 5)) {
      expect(reasonOnTheLand(reason, at('coastal', 'port'))).toBe(reason);
      expect(reasonOnTheLand(reason, at('hills', 'crossroads'))).toBe(PLAIN_REASON);
    }
    for (const reason of [TERRAIN_NARRATIVE_HOOKS.river[0], TERRAIN_NARRATIVE_HOOKS.river[2], TERRAIN_NARRATIVE_HOOKS.river[5]]) {
      expect(reasonOnTheLand(reason, at('riverside', 'river'))).toBe(reason);
      expect(reasonOnTheLand(reason, at('desert', 'road'))).toBe(PLAIN_REASON);
    }
  });
  test('a deposit that was worked out still lay here, and one the land never held did not', () => {
    const reason = 'grew around a valuable deposit in the ground';
    expect(reasonOnTheLand(reason, { ...at('mountain', 'road', []), config: { terrainType: 'mountain', tradeRouteAccess: 'road', nearbyResources: [], nearbyResourcesDepleted: ['iron_deposits'] } })).toBe(reason);
    expect(reasonOnTheLand(reason, at('coastal', 'port', ['deep_harbour']))).toBe(PLAIN_REASON);
  });
  test('a reason that names no land stands, and a record that says no land refuses nothing', () => {
    expect(reasonOnTheLand('was settled by veterans granted land after a forgotten war', at('desert', 'isolated'))).toBe('was settled by veterans granted land after a forgotten war');
    expect(reasonOnTheLand('was founded as a coastal trading port', { config: {} })).toBe('was founded as a coastal trading port');
  });
});

describe('the trial and the events', () => {
  test('a trial of the water gives way inland', () => {
    expect(trialOnTheLand('disputes over docking rights', at('coastal', 'port'))).toBe('disputes over docking rights');
    expect(trialOnTheLand('disputes over docking rights', at('forest', 'road'))).toBe('rival claimants to the land');
  });
  test('a fire burns ships only where ships lie', () => {
    const fire = 'A fire that began in the harbour and coastal districts consumed ships, warehouses, and dock buildings across whole districts before it could be checked';
    expect(eventOnTheLand(fire, at('coastal', 'port'))).toBe(fire);
    expect(eventOnTheLand(fire, at('coastal', 'road'))).toBe('A fire that began in the lower districts consumed wooden buildings and merchant stalls across whole districts before it could be checked');
    expect(eventOnTheLand(fire, at('coastal', 'road', [], ['Docks/port facilities']))).toBe(fire);
  });
  test('a mountain trade wants a mountain', () => {
    expect(eventOnTheLand('The mountain trade had made the settlement rich', at('desert', 'isolated'))).toBe('The overland trade had made the settlement rich');
    expect(eventOnTheLand('The mountain trade had made the settlement rich', at('mountain', 'isolated'))).toBe('The mountain trade had made the settlement rich');
  });
});
