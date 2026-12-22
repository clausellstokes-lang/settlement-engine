/**
 * tests/domain/worldPulse/seatKeysFold.test.js: A SAVED REALM'S KEYS OF AN OLD COUNCIL ARE THE POWER'S IN THE SEAT (GOVERNMENT ONE 12).
 */
import { describe, expect, test } from 'vitest';
import { withSeatKeysFolded } from '../../../src/domain/worldPulse/seatKeysFold.js';
import { authorityTransferEpochFor, previousGovernmentLabelsOf } from '../../../src/domain/rulingPower.js';
import { resolveFactionRef } from '../../../src/domain/factionRefs.js';
import { getSpatialLedger } from '../../../src/domain/spatial/distanceRead.js';
import { foldedOf } from '../../helpers/seatedTown.js';

const row = (/** @type {string} */ faction, /** @type {number} */ power, more = {}) => ({ faction, power, category: 'other', powerLabel: 'Minor', ...more });
const old = {
  id: 's1', name: 'Ashford', tier: 'town', config: {}, npcs: [],
  powerStructure: {
    governingName: 'Military Council', government: 'Military Council', factionRelationships: [], conflicts: [],
    factions: [row('Religion', 20, { category: 'religious', modifiers: ['ascendant'] }), row('Military Council', 40, { category: 'military', isGoverning: true }), row('Military', 40, { category: 'military' })],
  },
};
const folded = /** @type {any} */ (foldedOf(old));
const seated = { ...folded, powerStructure: { ...folded.powerStructure, factions: folded.powerStructure.factions.map((/** @type {any} */ f) => (f.isGoverning ? { ...f, formerNames: ['Military Council'] } : f)) } };
const snapshot = { settlements: [{ id: 's1', settlement: seated }] };
const state = (/** @type {string} */ slug, more = {}) => ({ factionId: `s1:${slug}`, settlementId: 's1', name: slug, rivals: [], ...more });

describe('the keys of an old council', () => {
  test('move to the power; where the power has its own, its own stands', () => {
    const world = {
      factionStates: {
        's1:military_council': state('military_council', { name: 'Military Council', momentum: 0.9 }), 's1:military': state('military', { name: 'Military', momentum: 0.1 }),
        's1:religion': state('religion', { rivals: ['s1:military_council', 's1:military'] }), 's2:military_council': { ...state('military_council'), settlementId: 's2', factionId: 's2:military_council' },
      },
      factionPairStates: {
        's1:military_council|s1:religion': { trust: 0, resentment: 0.5, week: 2, incidents: [{ tick: 1, type: 'war_decision', sev: 0.5, context: { governingFactionId: 's1:military_council', factionId: 's1:religion' } }] },
        's1:military|s1:military_council': { trust: 1, resentment: 0, week: 1, incidents: [] },
      },
      politicsLedgers: { s1: { blocs: [{ id: 'b', members: ['Military Council', 'Military', 'Religion'] }] } },
      spatialLedgers: { npcLadder: { s1: { factions: { 'fac.military_council': { rungs: ['n1'] }, 'fac.religion': { rungs: ['n2'] } } } } },
    };
    const bytes = JSON.stringify(world);
    const next = /** @type {any} */ (withSeatKeysFolded(world, snapshot));
    expect(JSON.stringify(world)).toBe(bytes);
    expect(Object.keys(next.factionStates).sort()).toEqual(['s1:military', 's1:religion', 's2:military_council']);
    expect(next.factionStates['s1:military'].momentum).toBe(0.1);
    expect(next.factionStates['s1:religion'].rivals).toEqual(['s1:military']);
    expect(Object.keys(next.factionPairStates)).toEqual(['s1:military|s1:religion']);
    expect(next.factionPairStates['s1:military|s1:religion'].incidents[0].context.governingFactionId).toBe('s1:military');
    expect(next.politicsLedgers.s1.blocs[0].members).toEqual(['Military', 'Religion']);
    expect(Object.keys(/** @type {any} */ (getSpatialLedger(next, 'npcLadder')).s1.factions).sort()).toEqual(['fac.military', 'fac.religion']);
    // once moved there is nothing left to move
    expect(withSeatKeysFolded(next, snapshot)).toBe(next);
  });

  test('a Realm with no such key, and one of unfolded places, is handed back by reference', () => {
    const world = { factionStates: { 's1:religion': state('religion') } };
    expect(withSeatKeysFolded(world, snapshot)).toBe(world);
    expect(withSeatKeysFolded(world, { settlements: [{ id: 's1', settlement: old }] })).toBe(world);
  });

  test('the fold is no change of ruler, and an old name still finds its power', () => {
    expect(authorityTransferEpochFor(seated)).toBe(authorityTransferEpochFor(old));
    expect(previousGovernmentLabelsOf(seated)).toEqual(['Military Council']);
    expect(resolveFactionRef(seated.powerStructure.factions, 'Military Council')?.faction).toBe('Military');
  });
});
