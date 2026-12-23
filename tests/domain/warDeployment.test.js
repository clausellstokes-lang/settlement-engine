import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';

import { codeOnly } from '../helpers/codeOnlySource.js';
import { razingSpoils } from '../../src/domain/worldPulse/razing.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { previewCampaignWorldPulse } from '../../src/domain/worldPulse/index.js';
import { evaluateWarLayer } from '../../src/domain/worldPulse/warDeployment.js';
import { stampWarIntent } from '../../src/domain/worldPulse/warIntent.js';
import { buildWorldSnapshot } from '../../src/domain/worldPulse/worldSnapshot.js';
import { deriveCausalState } from '../../src/domain/causalState.js';
import { ensureRegionalGraph } from '../../src/domain/region/index.js';
import { createPRNG } from '../../src/kernel/prng.js';
import { everyRow } from '../helpers/everyRow.js';

// ─────────────────────────────────────────────────────────────────────────────
// Feature A (war/deployment) — A1 test gates.
//
// Determinism contract under test: the war layer is GATED behind
// simulationRules.warLayerEnabled (default false ⇒ pure no-op ⇒ byte-identical),
// every roll forks on a stable key (siege:<T>:<tick>, deploy is deterministic),
// every output iteration is codepoint-sorted, and war_drain severity is derived
// from the PRE-TICK war_front count (no intra-tick read-after-write).
// ─────────────────────────────────────────────────────────────────────────────

const NOW = '2026-01-01T00:00:00.000Z';

function settlement(name, patch = {}) {
  return {
    name,
    tier: patch.tier || 'town',
    population: patch.population || 1800,
    config: { tradeRouteAccess: 'road', priorityEconomy: 25, priorityMilitary: 35 },
    institutions: [],
    economicState: { prosperity: 'Prosperous', primaryExports: [], primaryImports: [] },
    powerStructure: {
      publicLegitimacy: { score: patch.legitimacy ?? 60, label: 'Stable' },
      factions: patch.factions || [
        { faction: 'Military Council', category: 'military', power: 78, isGoverning: true },
        { faction: 'Merchant League', category: 'economy', power: 52 },
      ],
      conflicts: [],
    },
    npcs: [{ id: `reeve_${name}`, name: `Reeve ${name}`, importance: 'key' }],
    activeConditions: patch.activeConditions || [],
    ...('settlementPatch' in patch ? patch.settlementPatch : {}),
  };
}

function save(id, name, patch = {}) {
  return {
    id,
    name,
    phase: 'canon',
    settlement: settlement(name, patch),
    campaignState: { phase: 'canon', eventLog: [], locks: {} },
  };
}

// A strong attacker (city, big pop, military seat) hostile toward a weak target
// (village, tiny pop, legitimacy crisis). Asymmetric enough that the deploy gate
// (strength ≥ confidence AND strength > target + margin) clearly fires.
function attacker(id, name) {
  return save(id, name, { tier: 'city', population: 45000 });
}
function victim(id, name) {
  return save(id, name, {
    tier: 'village',
    population: 280,
    legitimacy: 24,
    factions: [
      { faction: 'Village Elders', category: 'civic', power: 30, isGoverning: true },
      { faction: 'Hedge Guard', category: 'military', power: 22 },
    ],
  });
}

function warCampaign(rulesPatch = {}, { edges, channels = [], extraState = {} } = {}) {
  return {
    id: 'war-fixture',
    name: 'War Fixture',
    settlementIds: edges.settlementIds,
    worldState: {
      rngSeed: 'war-seed',
      tick: 4,
      relationshipStates: edges.relationshipStates || {},
      // simulationRules live on worldState (advanceCampaignWorld reads
      // startingWorldState.simulationRules, not campaign.simulationRules).
      simulationRules: { warLayerEnabled: true, ...rulesPatch },
      ...extraState,
    },
    regionalGraph: ensureRegionalGraph({ edges: edges.edges, channels }),
    wizardNews: { currentTick: 4, entries: [] },
  };
}

function snapshotFor(campaign, saves) {
  return buildWorldSnapshot({ campaign, saves, worldState: campaign.worldState });
}

describe('war layer — OFF byte-identity', () => {
  test('warLayerEnabled:false leaves a representative pulse byte-identical to a baseline', () => {
    const saves = [attacker('strong', 'Ironhold'), victim('weak', 'Thornmere')];
    const edges = {
      settlementIds: ['strong', 'weak'],
      edges: [{ id: 'edge.strong.weak', from: 'strong', to: 'weak', relationshipType: 'hostile' }],
      relationshipStates: { 'edge.strong.weak': { relationshipType: 'hostile' } },
    };
    const offA = warCampaign({ warLayerEnabled: false }, { edges });
    const offB = warCampaign({ warLayerEnabled: false }, { edges });

    const a = previewCampaignWorldPulse({ campaign: offA, saves, interval: 'one_month', now: NOW });
    const b = previewCampaignWorldPulse({ campaign: offB, saves: [...saves].reverse(), interval: 'one_month', now: NOW });

    // No deployments minted, no war_front channels, no war outcomes.
    expect(a.worldState.deployments).toEqual({});
    expect((a.regionalGraph.channels || []).some(c => c.type === 'war_front')).toBe(false);
    expect(a.selected.some(o => o.candidateType === 'war_drain' || o.candidateType === 'conquest')).toBe(false);

    // And the OFF pulse is order-independent (the legacy invariant is untouched).
    const ids = r => r.selected.map(o => o.id).sort();
    expect(ids(b)).toEqual(ids(a));
    const bySave = r => new Map(r.settlementUpdates.map(u => [String(u.saveId), u.settlement]));
    for (const id of ['strong', 'weak']) {
      expect(bySave(b).get(id)).toEqual(bySave(a).get(id));
    }
  });

  test('the war layer is gated: ON vs OFF differ (anti-vacuity — the flag actually does something)', () => {
    const saves = [attacker('strong', 'Ironhold'), victim('weak', 'Thornmere')];
    const edges = {
      settlementIds: ['strong', 'weak'],
      edges: [{ id: 'edge.strong.weak', from: 'strong', to: 'weak', relationshipType: 'hostile' }],
      relationshipStates: { 'edge.strong.weak': { relationshipType: 'hostile' } },
    };
    // B1: a settlement cannot siege from peace — seed `strong` at a war-ready posture.
    const MOBILIZED = { warPosture: { strong: { state: 'mobilized', progress: 1, sinceTick: 0 } } };
    const off = previewCampaignWorldPulse({ campaign: warCampaign({ warLayerEnabled: false }, { edges, extraState: MOBILIZED }), saves, interval: 'one_month', now: NOW });
    const on = previewCampaignWorldPulse({ campaign: warCampaign({ warLayerEnabled: true }, { edges, extraState: MOBILIZED }), saves, interval: 'one_month', now: NOW });

    expect(off.worldState.deployments).toEqual({});
    expect(on.worldState.deployments.strong).toMatchObject({ targetId: 'weak', role: 'siege' });
    expect((on.regionalGraph.channels || []).some(c => c.type === 'war_front' && c.from === 'strong' && c.to === 'weak')).toBe(true);
  });
});

describe('war layer — deployment + drain', () => {
  test('a confident attacker deploys against a weaker hostile target and emits war_drain + army_deployed', () => {
    const saves = [attacker('strong', 'Ironhold'), victim('weak', 'Thornmere')];
    const edges = {
      settlementIds: ['strong', 'weak'],
      edges: [{ id: 'edge.strong.weak', from: 'strong', to: 'weak', relationshipType: 'hostile' }],
      relationshipStates: { 'edge.strong.weak': { relationshipType: 'hostile' } },
    };
    // B1: seed `strong` mobilized so the deploy gate (war-ready posture) admits it.
    const snap = snapshotFor(warCampaign({}, { edges, extraState: { warPosture: { strong: { state: 'mobilized', progress: 1, sinceTick: 0 } } } }), saves);
    const war = evaluateWarLayer({ snapshot: snap, worldState: snap.worldState, rng: createPRNG('r'), tick: 5, now: NOW, rules: { warLayerEnabled: true } });

    // B2 — the deployment record is now STATEFUL (enriched at deploy time): it keeps
    // the light A1 fields AND carries effective strength + supporting facets.
    expect(war.deployments.strong).toMatchObject({ targetId: 'weak', sinceTick: 5, role: 'siege' });
    expect(war.deployments.strong.maxStartStrength).toBeGreaterThan(0);
    expect(war.deployments.strong.currentEffectiveStrength).toBe(war.deployments.strong.maxStartStrength);
    expect(war.graphChannels.map(c => `${c.from}->${c.to}:${c.type}`)).toEqual(['strong->weak:war_front']);
    // Opening a NEW siege now also surfaces a strategy_deploy MAJOR (the deferrable
    // siege-initiation outcome) alongside the home-bleed conditions.
    const kinds = war.outcomes.map(o => o.candidateType).sort();
    expect(kinds).toEqual(['army_deployed', 'strategy_deploy', 'war_drain']);
    const drain = war.outcomes.find(o => o.candidateType === 'war_drain');
    const deployed = war.outcomes.find(o => o.candidateType === 'army_deployed');
    expect(drain.condition.archetype).toBe('war_drain');
    expect(drain.condition.severity).toBeGreaterThan(0);
    // No persisted WAR_LAYER condition exists yet: both are onset beats.
    expect(drain.recordMode).toBeUndefined();
    expect(deployed.recordMode).toBeUndefined();
  });

  test('WR-1 opener rejects stale opportunism contradicted by %s', () => everyRow([
    ['a current patron', { tier: 'town', population: 4000 }, true],
    ['an equal live host under temporary pressure', {
      tier: 'city', population: 5000,
      activeConditions: [{ archetype: 'war_pressure', severity: 1 }],
    }, false],
  ], (_counterforce, targetPatch, hasPatron) => {
    const saves = [
      save('strong', 'Ironhold', { tier: 'city', population: 5000 }),
      save('weak', 'Thornmere', targetPatch),
      ...(hasPatron ? [save('guardian', 'Highwatch', { tier: 'city', population: 8000 })] : []),
    ];
    const edges = {
      settlementIds: saves.map(item => item.id),
      edges: [
        { id: 'edge.strong.weak', from: 'strong', to: 'weak', relationshipType: 'hostile' },
        ...(hasPatron ? [{ id: 'edge.guardian.weak', from: 'guardian', to: 'weak', relationshipType: 'patron' }] : []),
      ],
      relationshipStates: {
        'edge.strong.weak': { relationshipType: 'hostile' },
        ...(hasPatron ? { 'edge.guardian.weak': { relationshipType: 'patron', patronSaveId: 'guardian' } } : {}),
      },
    };
    const staleOpportunism = {
      updatedTick: 1,
      reasons: {
        opportunism: {
          type: 'opportunism', score: 1, sinceTick: 1, tick: 1,
          receipt: 'The court remembers an undefended prize.',
        },
      },
    };
    const evaluate = warTerminationEnabled => {
      const rules = { peaceEngineEnabled: true, warTerminationEnabled };
      const campaign = warCampaign(rules, {
        edges,
        extraState: {
          warPosture: { strong: { state: 'mobilized', progress: 1, sinceTick: 0 } },
          spatialCanonVersion: 1,
          spatialLedgers: { warReasons: { 'strong>weak': staleOpportunism } },
        },
      });
      campaign.worldState = stampWarIntent(campaign.worldState, 'strong', 'weak', 4);
      const snap = snapshotFor(campaign, saves);
      return evaluateWarLayer({
        snapshot: snap, worldState: snap.worldState, rng: createPRNG('stale-opportunism'),
        tick: 5, now: NOW, rules: snap.worldState.simulationRules,
      });
    };

    const dark = evaluate(false);
    const lit = evaluate(true);
    expect(dark.deployments.strong?.casusReasons).toEqual([{
      type: 'opportunism', score: 1, receipt: 'The court remembers an undefended prize.',
    }]);
    expect(lit.deployments.strong, 'counterforced opportunism cannot open one stale war').toBeUndefined();
    expect(lit.graphChannels).toEqual([]);
  }));

  test('a fresh age-0 deployment keeps its first conscription visible and conserved', () => {
    const saves = [attacker('strong', 'Ironhold'), victim('weak', 'Thornmere')];
    const edges = {
      settlementIds: ['strong', 'weak'],
      edges: [{ id: 'edge.strong.weak', from: 'strong', to: 'weak', relationshipType: 'hostile' }],
      relationshipStates: { 'edge.strong.weak': { relationshipType: 'hostile' } },
    };
    const rules = { warLayerEnabled: true, warEconomyDrainEnabled: true };
    const snap = snapshotFor(warCampaign(rules, {
      edges,
      extraState: { warPosture: { strong: { state: 'mobilized', progress: 1, sinceTick: 0 } } },
    }), saves);
    const war = evaluateWarLayer({
      snapshot: snap,
      worldState: snap.worldState,
      rng: createPRNG('r'),
      tick: 5,
      now: NOW,
      rules,
    });
    const conscription = war.outcomes.find(o => o.candidateType === 'war_conscription');

    expect(war.deployments.strong.deploymentAge).toBe(0);
    expect(conscription.recordMode).toBeUndefined();
    expect(-conscription.populationDeltas[0].delta)
      .toBe(war.deployments.strong.deployedPopulation);
  });

  test('light-record migration preserves pinned causes, sacred anchors, and auxiliary deployment state', () => {
    const saves = [attacker('strong', 'Ironhold'), victim('weak', 'Thornmere')];
    const edges = {
      settlementIds: ['strong', 'weak'],
      edges: [{ id: 'edge.strong.weak', from: 'strong', to: 'weak', relationshipType: 'hostile' }],
      relationshipStates: { 'edge.strong.weak': { relationshipType: 'hostile' } },
    };
    const original = {
      targetId: 'weak', sinceTick: 1, role: 'siege',
      casusReasons: [{ type: 'sacred_claim', score: 0.8, receipt: 'The rival patron remains an offense.', atTick: 1 }],
      attackerPatronRef: 'deity:ash', defenderPatronRef: 'deity:river',
      auxiliary: { campaignKey: 'winter-oath' },
    };
    const snap = snapshotFor(warCampaign({}, { edges, extraState: { deployments: { strong: original } } }), saves);
    const war = evaluateWarLayer({ snapshot: snap, worldState: snap.worldState, rng: createPRNG('migration'), tick: 5, now: NOW, rules: { warLayerEnabled: true } });
    expect(war.deployments.strong.casusReasons).toEqual(original.casusReasons);
    expect(war.deployments.strong).toMatchObject({
      attackerPatronRef: 'deity:ash', defenderPatronRef: 'deity:river',
      auxiliary: { campaignKey: 'winter-oath' }, sinceTick: 1, deploymentAge: 5,
    });
    expect(war.deployments.strong.currentEffectiveStrength).toBeGreaterThan(0);
  });

  // Landed W2b causalState wave — needs causalState economic_capacity system variable
  test('war_drain drains the home economic_capacity (the homeostasis SOURCE is live)', () => {
    const saves = [attacker('strong', 'Ironhold'), victim('weak', 'Thornmere')];
    const edges = {
      settlementIds: ['strong', 'weak'],
      edges: [{ id: 'edge.strong.weak', from: 'strong', to: 'weak', relationshipType: 'hostile' }],
      relationshipStates: { 'edge.strong.weak': { relationshipType: 'hostile' } },
    };
    // B1: seed `strong` mobilized so it actually deploys and accrues war_drain.
    const pulse = previewCampaignWorldPulse({ campaign: warCampaign({}, { edges, extraState: { warPosture: { strong: { state: 'mobilized', progress: 1, sinceTick: 0 } } } }), saves, interval: 'one_month', now: NOW });
    const before = deriveCausalState(saves[0].settlement).scores.economic_capacity;
    const conquered = pulse.settlementUpdates.find(u => String(u.saveId) === 'strong');
    const after = deriveCausalState(conquered.settlement).scores.economic_capacity;
    // The war_drain condition (affectedSystems: economic_capacity) subtracts severity×18.
    expect(after).toBeLessThan(before);
  });
});

describe('war layer — coalition order-independence', () => {
  test('two attackers besieging one target → reversing the saves/edges yields identical outcomes', () => {
    const saves = [
      attacker('alpha', 'Alphaforge'),
      attacker('bravo', 'Bravewatch'),
      victim('target', 'Tinytown'),
    ];
    // Both alpha and bravo already have a war_front into target (a live coalition siege),
    // and both have a deployment. This tick the siege either holds or resolves.
    const channels = [
      { type: 'war_front', from: 'alpha', to: 'target', status: 'confirmed' },
      { type: 'war_front', from: 'bravo', to: 'target', status: 'confirmed' },
    ];
    const edges = {
      settlementIds: ['alpha', 'bravo', 'target'],
      edges: [
        { id: 'edge.alpha.target', from: 'alpha', to: 'target', relationshipType: 'hostile' },
        { id: 'edge.bravo.target', from: 'bravo', to: 'target', relationshipType: 'hostile' },
      ],
      relationshipStates: {
        'edge.alpha.target': { relationshipType: 'hostile' },
        'edge.bravo.target': { relationshipType: 'hostile' },
      },
    };
    const deployments = {
      alpha: { targetId: 'target', sinceTick: 1, role: 'siege' },
      bravo: { targetId: 'target', sinceTick: 1, role: 'siege' },
    };

    const run = (orderedSaves) => {
      const campaign = warCampaign({}, { edges, channels, extraState: { deployments } });
      const snap = snapshotFor(campaign, orderedSaves);
      const war = evaluateWarLayer({ snapshot: snap, worldState: snap.worldState, rng: createPRNG('coalition'), tick: 7, now: NOW, rules: { warLayerEnabled: true } });
      return {
        outcomes: war.outcomes.map(o => `${o.candidateType}@${o.targetSaveId}:${o.severity?.toFixed?.(3)}`).sort(),
        conquest: war.outcomes.find(o => o.candidateType === 'conquest')?.powerTransfer?.toPowerName || null,
        resolved: war.resolvedDeployments.map(r => r.attackerId).sort(),
        deployments: war.deployments,
      };
    };

    const forward = run(saves);
    const reversed = run([...saves].reverse());

    expect(reversed.outcomes).toEqual(forward.outcomes);
    expect(reversed.conquest).toEqual(forward.conquest);
    expect(reversed.resolved).toEqual(forward.resolved);
    expect(reversed.deployments).toEqual(forward.deployments);

    // Anti-vacuity: the coalition siege actually does something (holds or conquers).
    expect(forward.outcomes.length + (forward.conquest ? 1 : 0)).toBeGreaterThan(0);
  });
});

describe('war layer — conquest fires + transfers ruling power', () => {
  test('a strong attacker vs a weak besieged target eventually conquers and transfers power', () => {
    const saves = [attacker('strong', 'Ironhold'), victim('weak', 'Thornmere')];
    const channels = [{ type: 'war_front', from: 'strong', to: 'weak', status: 'confirmed' }];
    const edges = {
      settlementIds: ['strong', 'weak'],
      edges: [{ id: 'edge.strong.weak', from: 'strong', to: 'weak', relationshipType: 'hostile' }],
      relationshipStates: { 'edge.strong.weak': { relationshipType: 'hostile' } },
    };
    const deployments = { strong: { targetId: 'weak', sinceTick: 1, role: 'siege' } };

    let conquered = false;
    let toPowerName = null;
    // The siege verdict forks on tick, so it resolves within a bounded number of ticks.
    for (let tick = 5; tick < 60 && !conquered; tick += 1) {
      const campaign = warCampaign({}, { edges, channels, extraState: { deployments } });
      const snap = snapshotFor(campaign, saves);
      const war = evaluateWarLayer({ snapshot: snap, worldState: snap.worldState, rng: createPRNG('war-seed'), tick, now: NOW, rules: { warLayerEnabled: true } });
      const conquest = war.outcomes.find(o => o.candidateType === 'conquest');
      if (conquest) {
        conquered = true;
        toPowerName = conquest.powerTransfer.toPowerName;
        expect(conquest.type).toBe('power_transfer');
        expect(conquest.powerTransfer.cause).toBe('conquest');
        expect(conquest.targetSaveId).toBe('weak');
        // The besieger's army returns home on conquest.
        expect(war.resolvedDeployments.map(r => r.attackerId)).toEqual(['strong']);
        expect(war.deployments.strong).toBeUndefined();
      }
    }
    expect(conquered).toBe(true);
    expect(toPowerName).toBe('Ironhold occupation authority');
  });

  test('the conquest power_transfer actually transfers ruling power through the full pulse', () => {
    const saves = [attacker('strong', 'Ironhold'), victim('weak', 'Thornmere')];
    const channels = [{ type: 'war_front', from: 'strong', to: 'weak', status: 'confirmed' }];
    const edges = {
      settlementIds: ['strong', 'weak'],
      edges: [{ id: 'edge.strong.weak', from: 'strong', to: 'weak', relationshipType: 'hostile' }],
      relationshipStates: { 'edge.strong.weak': { relationshipType: 'hostile' } },
    };
    const deployments = { strong: { targetId: 'weak', sinceTick: 1, role: 'siege' } };
    let worldState = { rngSeed: 'war-seed', tick: 4, relationshipStates: edges.relationshipStates, deployments, simulationRules: { warLayerEnabled: true } };

    let transferred = false;
    for (let i = 0; i < 60 && !transferred; i += 1) {
      const campaign = {
        id: 'war-conquest', name: 'War Conquest', settlementIds: ['strong', 'weak'],
        worldState, regionalGraph: ensureRegionalGraph({ edges: edges.edges, channels }),
        wizardNews: { currentTick: worldState.tick, entries: [] },
      };
      const pulse = previewCampaignWorldPulse({ campaign, saves, interval: 'one_month', now: NOW });
      const weak = pulse.settlementUpdates.find(u => String(u.saveId) === 'weak');
      const ps = weak.settlement.powerStructure;
      // transferRulingPower makes the occupier the power BEHIND the reshaped seat:
      // it gains the 'ascendant' modifier, the governing seat is relabeled to its
      // military government type, and a conquest entry lands in previousGovernments.
      const occupier = (ps.factions || []).find(f => /occupation authority/i.test(f.faction || ''));
      const conquestRecord = (ps.previousGovernments || []).some(g => g.cause === 'conquest');
      if (occupier && (occupier.modifiers || []).includes('ascendant') && conquestRecord) {
        transferred = true;
      }
      worldState = pulse.worldState;
    }
    expect(transferred).toBe(true);
  });
});

describe('Z1 — pulse-conquered occupation parity (matches a generation-occupied town)', () => {
  test('a conquered town is DISARMED (local military ×0.3) and carries the vassal_extraction occupation condition', () => {
    const saves = [attacker('strong', 'Ironhold'), victim('weak', 'Thornmere')];
    const channels = [{ type: 'war_front', from: 'strong', to: 'weak', status: 'confirmed' }];
    const edges = {
      settlementIds: ['strong', 'weak'],
      edges: [{ id: 'edge.strong.weak', from: 'strong', to: 'weak', relationshipType: 'hostile' }],
      relationshipStates: { 'edge.strong.weak': { relationshipType: 'hostile' } },
    };
    const deployments = { strong: { targetId: 'weak', sinceTick: 1, role: 'siege' } };
    let worldState = { rngSeed: 'war-seed', tick: 4, relationshipStates: edges.relationshipStates, deployments, simulationRules: { warLayerEnabled: true } };

    // ⚠ THE FIXTURE'S MILITARY ROW WAS RENAMED BY SR-b (the WAR mini-window, cause :261),
    // and the rename is the point rather than cosmetics: this arm's own title claims parity
    // with a generation-occupied town, and it was passing on a faction — 'Hedge Wardens' —
    // that the GENERATOR would never have disarmed at all. The arm was certifying the very
    // mismatch laneT4-receipt.md:257-261 recorded. 'Hedge Guard' is a name BOTH the sim's
    // (now generator-identical) predicate and the generator's own call military, so the ×0.3
    // assertion below is finally an end-to-end proof of the parity the title claims.
    // The SHIFT RECORD is in tests/domain/occupationLiberationUninstall.test.js.
    // The victim's pre-conquest military faction (Hedge Guard, power 22).
    const PRE_MILITARY_POWER = 22;
    let parity = false;
    for (let i = 0; i < 60 && !parity; i += 1) {
      const campaign = {
        id: 'war-occ', name: 'War Occupation', settlementIds: ['strong', 'weak'],
        worldState, regionalGraph: ensureRegionalGraph({ edges: edges.edges, channels }),
        wizardNews: { currentTick: worldState.tick, entries: [] },
      };
      const pulse = previewCampaignWorldPulse({ campaign, saves, interval: 'one_month', now: NOW });
      const weak = pulse.settlementUpdates.find(u => String(u.saveId) === 'weak');
      const ps = weak.settlement.powerStructure;
      const conquered = (ps.previousGovernments || []).some(g => g.cause === 'conquest');
      if (conquered) {
        // The local military faction was disarmed (×0.3) and flagged.
        const military = (ps.factions || []).find(f => /hedge guard/i.test(f.faction || f.name || ''));
        expect(military).toBeTruthy();
        expect(military.power).toBeLessThanOrEqual(Math.round(PRE_MILITARY_POWER * 0.3) + 1);
        expect((military.modifiers || []).includes('disarmed')).toBe(true);
        // The occupation condition is stamped — the SAME archetype a generation-
        // occupied town carries (conditionPromotion maps 'occupied' → vassal_extraction).
        const occCond = (weak.settlement.activeConditions || []).find(c => c.archetype === 'vassal_extraction');
        expect(occCond).toBeTruthy();
        expect(occCond.affectedSystems).toContain('defense_readiness');
        expect(occCond.affectedSystems).toContain('trade_connectivity');
        parity = true;
      }
      worldState = pulse.worldState;
    }
    expect(parity).toBe(true);
  });
});

describe('war layer — mutual-siege numeric convergence', () => {
  test('A besieges B and B besieges A → the system converges (someone wins) within bounded ticks', () => {
    // Two near-symmetric powers, mutually hostile, each besieging the other. The
    // siege verdict forks on tick (the avalanche hash moves), so the standoff
    // cannot oscillate forever — one side falls within a bounded horizon.
    const saves = [attacker('atlas', 'Atlas'), attacker('borin', 'Borin')];
    const channels = [
      { type: 'war_front', from: 'atlas', to: 'borin', status: 'confirmed' },
      { type: 'war_front', from: 'borin', to: 'atlas', status: 'confirmed' },
    ];
    const edges = {
      settlementIds: ['atlas', 'borin'],
      edges: [{ id: 'edge.atlas.borin', from: 'atlas', to: 'borin', relationshipType: 'hostile' }],
      relationshipStates: { 'edge.atlas.borin': { relationshipType: 'hostile' } },
    };
    const deployments = {
      atlas: { targetId: 'borin', sinceTick: 1, role: 'siege' },
      borin: { targetId: 'atlas', sinceTick: 1, role: 'siege' },
    };

    let resolved = false;
    let winner = null;
    for (let tick = 2; tick < 200 && !resolved; tick += 1) {
      const campaign = warCampaign({}, { edges, channels, extraState: { deployments } });
      const snap = snapshotFor(campaign, saves);
      const war = evaluateWarLayer({ snapshot: snap, worldState: snap.worldState, rng: createPRNG('mutual'), tick, now: NOW, rules: { warLayerEnabled: true } });
      const conquest = war.outcomes.find(o => o.candidateType === 'conquest');
      if (conquest) {
        resolved = true;
        winner = conquest.powerTransfer.toPowerName;
      }
    }
    expect(resolved).toBe(true);
    expect(winner).toMatch(/occupation authority/);
  });

  test('mutual siege is order-independent: swapping the saves array yields the identical first resolution', () => {
    const saves = [attacker('atlas', 'Atlas'), attacker('borin', 'Borin')];
    const channels = [
      { type: 'war_front', from: 'atlas', to: 'borin', status: 'confirmed' },
      { type: 'war_front', from: 'borin', to: 'atlas', status: 'confirmed' },
    ];
    const edges = {
      settlementIds: ['atlas', 'borin'],
      edges: [{ id: 'edge.atlas.borin', from: 'atlas', to: 'borin', relationshipType: 'hostile' }],
      relationshipStates: { 'edge.atlas.borin': { relationshipType: 'hostile' } },
    };
    const deployments = {
      atlas: { targetId: 'borin', sinceTick: 1, role: 'siege' },
      borin: { targetId: 'atlas', sinceTick: 1, role: 'siege' },
    };
    const firstResolution = (orderedSaves) => {
      for (let tick = 2; tick < 200; tick += 1) {
        const campaign = warCampaign({}, { edges, channels, extraState: { deployments } });
        const snap = snapshotFor(campaign, orderedSaves);
        const war = evaluateWarLayer({ snapshot: snap, worldState: snap.worldState, rng: createPRNG('mutual'), tick, now: NOW, rules: { warLayerEnabled: true } });
        const conquest = war.outcomes.find(o => o.candidateType === 'conquest');
        if (conquest) return { tick, winner: conquest.powerTransfer.toPowerName, target: conquest.targetSaveId };
      }
      return null;
    };
    expect(firstResolution([...saves].reverse())).toEqual(firstResolution(saves));
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// WR-8 AMENDMENT R — THE THIRD INTENT, AT ITS ONE MOUTH (lane WZ-2).
//
// Two slices of WR-8 shipped DARK because `warDeployment.js` had no room for the
// fork. It has room now, and this is the fork executed: the SAME fixture that
// conquers above burns instead, and the razing REPLACES the power transfer
// rather than riding beside it. Every assertion here is driven through the real
// `evaluateWarLayer`, because the whole claim is about what the war layer emits.
// ─────────────────────────────────────────────────────────────────────────────
describe('WR-8 R — the razing fork at the conquest power-transfer site', () => {
  /** Every prerequisite flag WR-8 lights behind, spelled where the fixture reads it. */
  const DOCTRINE_LIT = Object.freeze({
    warLayerEnabled: true,
    warTerminationEnabled: true,
    peaceEngineEnabled: true,
    dispositionChannelsEnabled: true,
    coalitionLedgerEnabled: true,
    envoyDiplomacyEnabled: true,
    demographicsEnabled: true,
    conquestDoctrineEnabled: true,
  });

  /**
   * The conquering fixture, plus everything the razing law requires and nothing
   * it does not: an openly hostile border with the resentment above hostility's
   * own floor, ONE maxed live grievance (CR-WR8-B-CLARIFIED), and a besieger
   * whose derived alignment is malicious (an evil patron and a war-scarred
   * ledger — the razer's nature is READ, never handed in).
   */
  function razingFixture() {
    const strong = attacker('strong', 'Ironhold');
    strong.settlement.config.primaryDeitySnapshot = { name: 'The Iron Maw', alignmentAxis: 'evil' };
    strong.settlement.institutions = [];
    const weak = victim('weak', 'Thornmere');
    weak.settlement.institutions = [
      { id: 'temple', name: 'Temple of the Quiet Road' },
      { id: 'granary', name: 'The Granary', protectedFromSack: true },
    ];
    const edges = {
      settlementIds: ['strong', 'weak'],
      edges: [{ id: 'edge.strong.weak', from: 'strong', to: 'weak', relationshipType: 'hostile' }],
      relationshipStates: {
        'edge.strong.weak': { relationshipType: 'hostile', resentment: 0.95, trust: 0.02, fear: 0.5 },
      },
    };
    return {
      saves: [strong, weak],
      edges,
      channels: [{ type: 'war_front', from: 'strong', to: 'weak', status: 'confirmed' }],
      extraState: {
        deployments: { strong: { targetId: 'weak', sinceTick: 1, role: 'siege' } },
        // The scar that makes the court malicious through the real alignment read.
        warExhaustion: { strong: 1 },
        spatialLedgers: {
          warReasons: {
            'strong>weak': {
              reasons: {
                grievance: {
                  type: 'grievance', score: 1, tick: 4,
                  receipt: 'Thornmere burned Ironhold’s daughter-village and never answered for it',
                },
              },
            },
          },
        },
      },
    };
  }

  /** Drive the real war layer until the siege resolves; return that outcome. */
  function firstSiegeResolution(rulesPatch) {
    const { saves, edges, channels, extraState } = razingFixture();
    for (let tick = 5; tick < 60; tick += 1) {
      const campaign = warCampaign(rulesPatch, { edges, channels, extraState });
      const snap = snapshotFor(campaign, saves);
      const war = evaluateWarLayer({
        snapshot: snap, worldState: snap.worldState, rng: createPRNG('war-seed'),
        tick, now: NOW, rules: { warLayerEnabled: true },
      });
      const resolution = war.outcomes.find(
        (o) => o.candidateType === 'conquest' || o.candidateType === 'razing',
      );
      if (resolution) return { resolution, war, tick };
    }
    return null;
  }

  test('THE FORK — a wicked victor at the extreme BURNS, and mints no power transfer', () => {
    const found = firstSiegeResolution(DOCTRINE_LIT);
    expect(found).not.toBeNull();
    const { resolution, war } = /** @type {{ resolution: any, war: any }} */ (found);
    expect(resolution.candidateType).toBe('razing');
    // LAW 6 — the signature. No occupation, and therefore no power transfer.
    expect(resolution.type).toBe('condition');
    expect(resolution.powerTransfer).toBeUndefined();
    expect(resolution.razing.departure.occupation).toBeNull();
    expect(resolution.razing.departure.garrison).toBeNull();
    expect(resolution.razing.departure.terms).toBeNull();
    expect(resolution.summary).toContain('rode home');
    // The road is the WICKED one: no license was minted or spent.
    expect(resolution.razing.road).toBe('initiation');
    expect(resolution.razing.licenseId).toBeNull();
    // The conserved sack rides the outcome, and takes people from the victim ONLY —
    // a razing carries no captives home.
    expect(resolution.populationDeltas).toHaveLength(1);
    expect(resolution.populationDeltas[0].saveId).toBe('weak');
    expect(resolution.populationDeltas[0].delta).toBeLessThan(0);
    // The institution stamps ride it too, and the protected one is reported unstamped.
    const byId = Object.fromEntries(resolution.razing.institutions.map((i) => [i.id, i]));
    expect(byId.temple.impairment.type).toBe('capacity');
    expect(byId.granary.impairment).toBeNull();
    expect(byId.granary.protected).toBe(true);
    // The siege still RESOLVED: the army came home and the front retired.
    expect(war.deployments.strong).toBeUndefined();
    expect(war.resolvedDeployments.map((r) => r.outcome)).toEqual(['razing']);
    expect(war.retiredChannels.length).toBeGreaterThan(0);
  });

  test('NEGATIVE CONTROL — the SAME fixture with the doctrine DARK conquers exactly as it always did', () => {
    // The dormancy proof that matters: not "nothing happened", but "the OLD
    // thing happened, unchanged". Every campaign that has ever run is this one.
    const found = firstSiegeResolution({});
    expect(found).not.toBeNull();
    const { resolution, war } = /** @type {{ resolution: any, war: any }} */ (found);
    expect(resolution.candidateType).toBe('conquest');
    expect(resolution.type).toBe('power_transfer');
    expect(resolution.powerTransfer.toPowerName).toBe('Ironhold occupation authority');
    expect(resolution.razing).toBeUndefined();
    expect(war.resolvedDeployments.map((r) => r.outcome)).toEqual(['conquest']);
  });

  test('NEGATIVE CONTROL — lit, but the quarrel is merely bad: the victor holds the walls', () => {
    // The gate the amendment says must pin hardest. Same lit world, same wicked
    // court, one conjunct removed (the border is a rivalry rather than open
    // hostility) — and the acquisition ladder is back.
    const { saves, edges, channels, extraState } = razingFixture();
    edges.edges[0].relationshipType = 'rival';
    edges.relationshipStates['edge.strong.weak'].relationshipType = 'rival';
    let resolution = null;
    for (let tick = 5; tick < 60 && !resolution; tick += 1) {
      const campaign = warCampaign(DOCTRINE_LIT, { edges, channels, extraState });
      const snap = snapshotFor(campaign, saves);
      const war = evaluateWarLayer({
        snapshot: snap, worldState: snap.worldState, rng: createPRNG('war-seed'),
        tick, now: NOW, rules: { warLayerEnabled: true },
      });
      resolution = war.outcomes.find(
        (o) => o.candidateType === 'conquest' || o.candidateType === 'razing',
      ) || null;
    }
    expect(resolution).not.toBeNull();
    expect(/** @type {any} */ (resolution).candidateType).toBe('conquest');
  });
});

describe('WR-8 R2 — the license patch\'s one road into the world', () => {
  const KERNEL = readFileSync(new URL('../../src/domain/worldPulse/pulseKernel.js', import.meta.url), 'utf8');

  test('✅ LANDED — the kernel spreads the patch on the war-ON re-seat, and never on the other one', () => {
    // ⚠️⚠️ THE LINE OCCURS TWICE AND ONLY ONE OF THEM IS THE RIGHT ONE. The
    // war-exhaustion re-seat is written once inside `if (simulationRules
    // .warLayerEnabled)` — where `evaluateWarLayer` resolved a siege and a town
    // could have burned — and once inside the WAR-OFF WIND-DOWN branch, where
    // every deployment was resolved as a WITHDRAWAL. A razing needs a WON siege,
    // which the wind-down branch cannot produce, so patching THAT line would let
    // a ledger ride out of a branch incapable of minting one.
    //
    // ✅ AND THE PATCH IS NOW SPREAD (lane WZ-3, chair ruling CR-PK-1). This pin
    // was written while the edit was STOPPED, and it deliberately permitted zero
    // or one spread so it would guard the mistake rather than freeze the stop.
    // The stop is over: the blocker was the pre-commit hook refusing a file whose
    // two `no-useless-assignment` errors had been recorded as unfixable, and that
    // record was false on both legs (the flagged reassignment is not inside any
    // conditional, and the merge it feeds cannot tell `undefined` from `[]`). So
    // the count is now EXACTLY ONE: permitting zero would leave a hole exactly
    // where the ledger's only road runs. The kernel edit was net-zero on the size
    // ratchet's own metric — 1580 effective before and after.
    const lines = KERNEL.split('\n');
    const reseats = lines.filter(
      (l) => l.includes('deployments: war.deployments, warExhaustion: war.warExhaustion'),
    );
    expect(reseats).toHaveLength(2); // the anchor: both re-seats exist
    const patched = lines.filter((l) => l.includes('...war.worldStatePatch'));
    expect(patched).toHaveLength(1);
    // …and it is the war-ON one: the single patched line is also a re-seat line.
    expect(patched[0]).toContain('deployments: war.deployments');
    // THE FORBIDDEN LINE, identified by the branch it lives in. The wind-down
    // re-seat is the one preceded by the WAR-OFF wind-down comment block.
    const windDownIndex = lines.findIndex((l) => l.includes('WAR-OFF WIND-DOWN'));
    expect(windDownIndex).toBeGreaterThan(-1); // the anchor: the branch is findable
    const windDownReseat = lines.findIndex(
      (l, i) => i > windDownIndex
        && l.includes('deployments: war.deployments, warExhaustion: war.warExhaustion'),
    );
    expect(windDownReseat).toBeGreaterThan(windDownIndex);
    expect(lines[windDownReseat]).not.toContain('...war.worldStatePatch');
  });

  test('⚠️ THE MOUTH FOLDS THE LEDGER FORWARD — a second burning may not erase the first', () => {
    // ⚠️⚠️ THIS PIN IS STRUCTURAL AND SAYS SO, because the behavioural version is
    // not affordable here and a silent structural pin is how a lane pretends.
    // The leaf seam is proved BEHAVIOURALLY in razingExecutionWr8.test.js ("A TICK
    // THAT BURNS TWO TOWNS KEEPS BOTH LEDGERS"), with the counterfactual measured:
    // hand the second burning the untouched world and the first town's license is
    // gone. What that pin cannot reach is whether THE MOUTH does the threading,
    // and a mutant deleting the fold survived every suite — so this exists.
    // A behavioural mouth-level proof needs a fixture where TWO sieges are won on
    // ONE tick, which is a seed search rather than a fixture; DELIBERATELY
    // DEFERRED, documented here, not a bug to re-find.
    const SRC = readFileSync(new URL('../../src/domain/worldPulse/warDeployment.js', import.meta.url), 'utf8');
    // Non-vacuity floor: the module is real and the razing branch is findable, so
    // a relocation or a rename reds here instead of quietly proving nothing.
    expect(SRC.length).toBeGreaterThan(10000);
    expect(SRC).toContain('razingSiegeEmission({');
    const lines = SRC.split('\n');
    const callIndex = lines.findIndex((l) => l.includes('razingSiegeEmission({'));
    expect(callIndex).toBeGreaterThan(-1);
    // 1. The accumulator is DECLARED before the siege loop and seeded from the
    //    tick's own worldState.
    const seedIndex = lines.findIndex((l) => l.includes('let razingLicenseState = worldState;'));
    expect(seedIndex).toBeGreaterThan(-1);
    expect(seedIndex).toBeLessThan(callIndex);
    // 2. The emission is HANDED it (and not the raw worldState twice over).
    const handed = lines.findIndex((l, i) => i > callIndex && i < callIndex + 20 && l.includes('licenseState: razingLicenseState,'));
    expect(handed).toBeGreaterThan(callIndex);
    // 3. And the patch is FOLDED BACK IN after each razing, below the call.
    const folded = lines.findIndex((l, i) => i > callIndex
      && l.includes('razingLicenseState = { ...razingLicenseState, ...razed.worldStatePatch };'));
    expect(folded).toBeGreaterThan(handed);
  });

  test('⚠️ THE PATCH ACTUALLY LEAVES THE LAYER — a razing tick carries the minted license home', () => {
    // THIS PIN EXISTS BECAUSE ITS ABSENCE WAS MEASURED. A mutant that deleted
    // the ONE line carrying `razed.worldStatePatch` onto the bag left every
    // other suite GREEN: the emission's own pins prove the patch is BUILT, and
    // nothing proved it is RETURNED. The road out of the layer needs its own
    // proof, and this is it.
    const strong = attacker('strong', 'Ironhold');
    strong.settlement.config.primaryDeitySnapshot = { name: 'The Iron Maw', alignmentAxis: 'evil' };
    const weak = victim('weak', 'Thornmere');
    // The mourner: bordered by the razer, and close to the town that burns.
    const ally = save('ally', 'Everdeep');
    const edges = {
      settlementIds: ['strong', 'weak', 'ally'],
      edges: [
        { id: 'edge.strong.weak', from: 'strong', to: 'weak', relationshipType: 'hostile' },
        { id: 'edge.strong.ally', from: 'strong', to: 'ally', relationshipType: 'cordial' },
        { id: 'edge.ally.weak', from: 'ally', to: 'weak', relationshipType: 'allied' },
      ],
      relationshipStates: {
        'edge.strong.weak': { relationshipType: 'hostile', resentment: 0.95, trust: 0.02, fear: 0.5 },
        'edge.strong.ally': { relationshipType: 'cordial', resentment: 0.1, trust: 0.4 },
        'edge.ally.weak': { relationshipType: 'allied', resentment: 0.02, trust: 0.95 },
      },
    };
    const extraState = {
      deployments: { strong: { targetId: 'weak', sinceTick: 1, role: 'siege' } },
      warExhaustion: { strong: 1 },
      spatialLedgers: {
        warReasons: {
          'strong>weak': {
            reasons: { grievance: { type: 'grievance', score: 1, tick: 4, receipt: 'blood is owed' } },
          },
        },
      },
    };
    const channels = [{ type: 'war_front', from: 'strong', to: 'weak', status: 'confirmed' }];
    const saves = [strong, weak, ally];
    let patch = null;
    for (let tick = 5; tick < 60 && !patch; tick += 1) {
      const campaign = warCampaign({
        warLayerEnabled: true, warTerminationEnabled: true, peaceEngineEnabled: true,
        dispositionChannelsEnabled: true, coalitionLedgerEnabled: true,
        envoyDiplomacyEnabled: true, demographicsEnabled: true, conquestDoctrineEnabled: true,
      }, { edges, channels, extraState });
      const snap = snapshotFor(campaign, saves);
      const war = evaluateWarLayer({
        snapshot: snap, worldState: snap.worldState, rng: createPRNG('war-seed'),
        tick, now: NOW, rules: { warLayerEnabled: true },
      });
      if (war.outcomes.some((o) => o.candidateType === 'razing')) patch = war.worldStatePatch;
    }
    expect(patch).not.toBeNull();
    const licenses = /** @type {any} */ (patch).spatialLedgers.vengeanceLicenses;
    const [id] = Object.keys(licenses);
    expect(id).toMatch(/^vengeance_license\.strong\.weak\./);
    expect(licenses[id].holders).toEqual(['ally']);
    expect(licenses[id].consumedBy).toBeNull();
  });

  test('the evaluator always answers with a patch — every return, including both dark ones', () => {
    // TOTALITY, because `{...undefined}` is legal JS and a missing key would be
    // an invisible hole rather than a crash.
    const saves = [attacker('strong', 'Ironhold'), victim('weak', 'Thornmere')];
    const edges = {
      settlementIds: ['strong', 'weak'],
      edges: [{ id: 'edge.strong.weak', from: 'strong', to: 'weak', relationshipType: 'hostile' }],
      relationshipStates: { 'edge.strong.weak': { relationshipType: 'hostile' } },
    };
    for (const rules of [{ warLayerEnabled: false }, { warLayerEnabled: true }]) {
      const campaign = warCampaign(rules, { edges });
      const snap = snapshotFor(campaign, saves);
      const war = evaluateWarLayer({
        snapshot: snap, worldState: snap.worldState, rng: createPRNG('war-seed'),
        tick: 6, now: NOW, rules,
      });
      expect(war.worldStatePatch).toEqual({});
      expect(Object.isFrozen(war.worldStatePatch)).toBe(true);
    }
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// LT40 car 3 — §733.2, THE RAZING SPOILS. A guard, deliberately not a cure.
//
// `warDeployment.js` hands `razingSiegeEmission` a `movableWealth` read off
// `conqueredSettlement.economicState.wealthIndex`. That field has ONE reader —
// that line — and NO WRITER anywhere in the estate, so the read is 0 on every
// conquest that has ever resolved and the whole razing-spoils subsystem is
// inert. The cure §733.2 names is the TREASURY FIELD, which is W-COIN: a new
// persistence shape, panel-gated at §733.1, and not built. So this file gets the
// GUARD instead — the dead read is pinned dead, and the day a writer lands the
// pin reds rather than the subsystem quietly starting to lie.
//
// ⛔ THE SECOND HALF OF §733.2 IS ALREADY CURED AND IS RECORDED HERE SO IT IS NOT
// RE-FOUND: `peaceTermsDrafting.js` no longer promises players "N% of the
// treasury". TE-HERALD-1 retired the percentage — `TERM_SHARE_WORDS` at :95,
// `treasuryShareWords` at :97, rendered at :108 as "A tribute stream: a modest
// share of the treasury for N years" — for the reason its own docblock gives at
// :85-88, "a fraction of a quantity no reader can see".
// ─────────────────────────────────────────────────────────────────────────────
describe('§733.2 — the razing spoils read, pinned inert until a writer exists', () => {
  /** @param {string} tier @param {string} seed */
  const producedTown = (tier, seed) => generateSettlementPipeline(
    {
      settType: tier, culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road',
    },
    null,
    { seed, customContent: {} },
  );

  test('THE RAZING SPOILS ARE PROVABLY INERT: one reader, no writer, 0 on every produced town', () => {
    // ── (1) THE SOURCE FENCE, ON CODE RATHER THAN BYTES ────────────────────────
    // The read's own docblock names `wealthIndex` a dozen times explaining why it
    // is dead, so a raw-byte scan would convict the explanation. `codeOnly`
    // blanks comments and string CONTENTS while preserving offsets, which is the
    // estate's shared answer to exactly this (tests/helpers/codeOnlySource.js).
    const candidates = execSync(
      'grep -rl "wealthIndex" src --include=*.js --include=*.jsx 2>/dev/null || true',
      { cwd: new URL('../..', import.meta.url).pathname, encoding: 'utf8' },
    ).trim();
    const files = candidates === '' ? [] : candidates.split('\n');
    // The grep must be able to find something, or every refusal below is vacuous.
    expect(files.length, 'the scan found no src/ file naming the field at all').toBeGreaterThan(0);
    /** @type {string[]} */
    const readers = [];
    /** @type {string[]} */
    const writers = [];
    for (const rel of files) {
      const code = codeOnly(readFileSync(new URL(`../../${rel}`, import.meta.url), 'utf8'));
      // A READ is a member access; a WRITE is an object key or an assignment.
      if (/\.\s*wealthIndex\b/.test(code) || /\?\.\s*wealthIndex\b/.test(code)) readers.push(rel);
      if (/\bwealthIndex\s*:/.test(code) || /\bwealthIndex\s*=[^=]/.test(code)) writers.push(rel);
    }
    expect(readers, 'the one reader of economicState.wealthIndex')
      .toEqual(['src/domain/worldPulse/warDeployment.js']);
    expect(
      writers,
      'a writer of economicState.wealthIndex appeared. The razing-spoils subsystem has been'
      + ' inert since it shipped and this pin holds it inert on purpose: if W-COIN (the'
      + ' treasury field, §733.1-gated) has landed, retire this pin DELIBERATELY and price the'
      + ' razing outcomes it moves — do not delete it to make a red go away.',
    ).toEqual([]);
    // LIVENESS FOR BOTH REFUSALS: the reader's exact spelling is still the line
    // this pin is about, so an emptied or renamed read cannot pass as "no writer".
    const warDeploymentCode = codeOnly(readFileSync(
      new URL('../../src/domain/worldPulse/warDeployment.js', import.meta.url), 'utf8',
    ));
    expect(warDeploymentCode).toMatch(
      /movableWealth:\s*Number\(conqueredSettlement\?\.economicState\?\.wealthIndex\)\s*\|\|\s*0/,
    );

    // ── (2) MEASURED ON PRODUCED TOWNS, not asserted about a fixture ───────────
    /** @type {string[]} */
    const carriers = [];
    let scanned = 0;
    for (const tier of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) {
      const settlement = producedTown(tier, `spoils-${tier}`);
      scanned += 1;
      // The economic state really is built — the liveness anchor for the absence.
      expect(settlement.economicState, `${tier} produced no economicState`).toBeTruthy();
      expect(Object.keys(settlement.economicState).length).toBeGreaterThan(5);
      if (settlement.economicState.wealthIndex !== undefined) carriers.push(tier);
      // The read spelled EXACTLY as warDeployment.js:763 spells it.
      const movableWealth = Number(settlement?.economicState?.wealthIndex) || 0;
      expect(movableWealth).toBe(0);
      const spoils = razingSpoils({ movableWealth, population: settlement.population });
      expect(spoils.plunder).toBe(0);
      expect(spoils.tributePerYear).toBe(0);
      expect(spoils.nothingLeft).toBe(true);
      expect(spoils.receipt).toContain('there is nothing in the ash');
    }
    expect(scanned).toBe(6);
    expect(carriers, 'a generated settlement began carrying economicState.wealthIndex').toEqual([]);

    // ── (3) THE POSITIVE TWIN ─────────────────────────────────────────────────
    // The zero above must be the FIELD's emptiness, never a dead function. Hand
    // the same call a real number and the spoils are live, so the day a writer
    // exists this read starts reporting rather than staying silently at zero.
    const live = razingSpoils({ movableWealth: 900, population: 5000 });
    expect(live.plunder).toBeGreaterThan(0);
    expect(live.nothingLeft).toBe(false);
  });
});
