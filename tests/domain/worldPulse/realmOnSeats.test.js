/**
 * tests/domain/worldPulse/realmOnSeats.test.js: TWENTY TICKS OF THE REALM ON PLACES WHOSE GOVERNMENT IS NO POWER (GOVERNMENT ONE 12; plan 5,
 * case 12). One world of eight settlements, everything lit, with a coup brewing and two hostile armies: once as saved places folded at
 * their door, once as places whose seat the ranking decided. Nothing throws; at every tick each record holds the law (one marked row, the
 * government the name of no row); a coup and a conquest happen of themselves; an undo and a replay give the same bytes.
 */
import { describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { advanceCampaignWorld } from '../../../src/domain/worldPulse/index.js';
import { ensureRegionalGraph } from '../../../src/domain/region/index.js';
import { foldedOf, seatedAs } from '../../helpers/seatedTown.js';

const RULES = {
  propagationMode: 'full', intensity: 'dramatic', migrationMode: 'roll', stressorsEnabled: true, emergentEventsEnabled: true, relationshipDynamicsEnabled: true,
  npcAgencyEnabled: true, factionCompetitionEnabled: true, populationDynamicsEnabled: true, migrationFlowsEnabled: true, tradeFlowsEnabled: true,
  resourceDriftEnabled: true, tierDriftEnabled: true, institutionLifecycleEnabled: true, warLayerEnabled: true, settlementStrategyEnabled: true,
  religionDynamicsEnabled: true, npcLadderEnabled: true, settlementPoliticsEnabled: true, warTerminationEnabled: true, foreignSeatEnabled: true,
  irregularForceEnabled: true, majorChangesRequireProposal: false,
};
const TIERS = ['metropolis', 'city', 'city', 'town', 'town', 'village', 'hamlet', 'thorp'];
const RAW = TIERS.map((settType, i) => {
  const s = /** @type {any} */ (generateSettlementPipeline({ settType }, null, { seed: `realm-seat-${i}`, customContent: {} }));
  s.config = { ...s.config };
  if (i % 2) s.powerStructure = { ...s.powerStructure, publicLegitimacy: { ...s.powerStructure.publicLegitimacy, score: 18, label: 'Legitimacy Crisis', govMultiplier: 0.6 } };
  return s;
});
const strongestOf = (/** @type {any} */ s) => [...s.powerStructure.factions].filter((f) => !f.isGoverning && f.category !== 'criminal').sort((a, b) => b.power - a.power)[0];
const WORLDS = /** @type {Array<[string, any[]]>} */ ([
  ['saved places, folded', RAW.map(foldedOf)],
  ['places whose seat the ranking decided', RAW.map((s, i) => (strongestOf(s) && i !== 7 && i % 3 !== 2 ? seatedAs(s, { power: strongestOf(s).faction, way: ['council', 'crown'][i % 3] }) : seatedAs(s)))],
]);
const edge = (/** @type {number} */ a, /** @type {number} */ b, /** @type {string} */ relationshipType) => ({ id: `edge.s${a}.s${b}`, from: `s${a}`, to: `s${b}`, relationshipType });

/** @param {any[]} towns */
function worldOf(towns) {
  const edges = [edge(0, 3, 'hostile'), edge(1, 4, 'hostile'), edge(2, 5, 'rival'), edge(0, 1, 'allied'), edge(1, 2, 'trade_partner'), edge(2, 6, 'trade_partner'), edge(3, 7, 'trade_partner')];
  return {
    saves: towns.map((settlement, i) => ({ id: `s${i}`, name: settlement.name, phase: 'canon', settlement, campaignState: { phase: 'canon', eventLog: [], locks: {} } })),
    campaign: {
      id: 'r', name: 'r', settlementIds: towns.map((_, i) => `s${i}`), wizardNews: { currentTick: 0, entries: [] }, regionalGraph: ensureRegionalGraph({ edges, channels: [] }),
      worldState: {
        rngSeed: 'realm-seat', tick: 0, volatility: 'turbulent', simulationRules: RULES,
        stressors: [{ id: 'world_stressor.coup.s4', type: 'coup_detat', severity: 0.85, affectedSettlementIds: ['s4'], originSettlementId: 's4' }],
        relationshipStates: Object.fromEntries(edges.slice(0, 3).map((e) => [e.id, { relationshipType: e.relationshipType }])),
      },
    },
  };
}
/** @param {any} world @param {number} t */
function tick({ campaign, saves }, t) {
  const r = /** @type {any} */ (advanceCampaignWorld(/** @type {any} */ ({ campaign, saves, interval: 'one_week', now: `2026-03-01T00:00:${String(t).padStart(2, '0')}.000Z` })));
  return {
    campaign: { ...campaign, worldState: r.worldState, regionalGraph: r.regionalGraph, wizardNews: r.wizardNews },
    saves: saves.map((/** @type {any} */ s) => { const u = r.settlementUpdates?.find((/** @type {any} */ x) => String(x.saveId) === s.id); return u ? { ...s, settlement: u.settlement } : s; }),
  };
}

describe.each(WORLDS)('%s', (_label, towns) => {
  test('twenty ticks throw nothing, hold the law, and an undo and a replay give the same', () => {
    const start = /** @type {any} */ (worldOf(towns));
    const startBytes = JSON.stringify(start);
    let world = start;
    /** @type {any[]} */ const held = [];
    for (let t = 0; t < 20; t += 1) {
      world = tick(world, t);
      held.push(world);
      for (const { id, settlement } of world.saves) {
        const ps = settlement.powerStructure;
        const names = ps.factions.map((/** @type {any} */ f) => f.faction);
        expect(ps.factions.filter((/** @type {any} */ f) => f.isGoverning).map((/** @type {any} */ f) => f.faction), `${id} at ${t}`).toEqual([ps.governingName]);
        expect(names, `${id} at ${t}`).not.toContain(ps.government);
        expect((ps.factionRelationships || []).every((/** @type {any} */ r) => r.pair[0] !== r.pair[1]), `${id} at ${t}`).toBe(true);
      }
    }
    // no ruler set out to overthrow itself, and the great changes came of themselves
    const changes = world.saves.flatMap((/** @type {any} */ s) => s.settlement.powerStructure.previousGovernments || []);
    expect(changes.map((/** @type {any} */ c) => c.cause)).toEqual(expect.arrayContaining(['coup', 'conquest']));
    expect(changes.every((/** @type {any} */ c) => typeof c.power === 'string' && c.power !== '')).toBe(true);
    const taken = world.saves.find((/** @type {any} */ s) => s.settlement.powerStructure.governingName === 'The Occupiers').settlement.powerStructure;
    expect(taken.government).toBe('Occupation Authority');
    expect(taken.seat.standing.power).toBeTruthy();
    // an undo: the world as it stood after a tick is what it was, and going on from it gives the same; a replay from the start too
    expect(JSON.stringify(start)).toBe(startBytes);
    let again = held[5];
    for (let t = 6; t < 10; t += 1) again = tick(again, t);
    expect(JSON.stringify(again)).toBe(JSON.stringify(held[9]));
    let replay = JSON.parse(startBytes);
    for (let t = 0; t < 4; t += 1) replay = tick(replay, t);
    expect(JSON.stringify(replay)).toBe(JSON.stringify(held[3]));
  }, 120_000);
});
