/**
 * composeInstantWorld pins (W-R2 INSTANT WORLD).
 *
 * Proves the composer's four commissioned invariants without a browser or the
 * store: DETERMINISM (same-seed fingerprint + byte-identity under injected
 * ids/clock), COMPOSITION-EQUIVALENCE (state-shape of a manual realm at t=0
 * pre-canonize), COHERENCE (dossier trust gate + sound membership), TIER-BLIND
 * (the composer never reads auth/tier), and the appropriate-N mapping.
 */
import { describe, test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { composeInstantWorld, instantWorldFingerprint } from '../../../src/lib/instantWorld/composeInstantWorld.js';
// ⭐ THE CREATE BOUNDARY'S ASYNC PRELUDE — A TEST IS A CALLER LIKE ANY OTHER
// (2026-09-08, lane LIGHT car 1b). `composeInstantWorld` is a classified BIRTH and
// is SYNCHRONOUS by design, so it cannot load the lazy payload the law it mints
// needs: since the living-content dial was lit, every world it mints is a v2 world,
// and the seam THROWS rather than degrading when the roster payload was never
// loaded. Production awaits `loadGenerationLawPayloads()` on the async edge of each
// of the composer's three callers; this file awaits it at module scope, which is
// where it has to be because this family composes outside a hook.
import { loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';

await loadGenerationLawPayloads();

import { REALM_SIZES, MAP_KINDS, TONES, deriveWorldPlan } from '../../../src/domain/instantWorld/worldPlan.js';
import { isCanonSave } from '../../../src/domain/campaign/canon.js';
import { validateDossier } from '../../../src/domain/validation/consistency.js';
import { everyRow } from '../../helpers/everyRow.js';

// Deterministic id + clock injectors for byte-identity checks.
function fixedFactories() {
  let n = 0;
  return {
    idFactory: () => `id-${n++}`,
    clock: () => '2026-07-16T00:00:00.000Z',
  };
}

describe('composeInstantWorld — determinism', () => {
  test('same seed + knobs → identical structural fingerprint', () => {
    const args = { seed: 'realm-alpha', basicConfig: { realmSize: 'small', tone: 'realistic_regional', mapKind: 'highIsland' } };
    const a = composeInstantWorld(args);
    const b = composeInstantWorld(args);
    expect(a.fingerprint).toEqual(b.fingerprint);
    expect(a.fingerprint).toEqual(instantWorldFingerprint(a));
  });

  test('with injected id + clock, the whole bundle is byte-identical', () => {
    const args = { seed: 'realm-beta', basicConfig: { realmSize: 'small' } };
    const a = composeInstantWorld({ ...args, ...fixedFactories() });
    const b = composeInstantWorld({ ...args, ...fixedFactories() });
    expect(JSON.stringify(a.campaign)).toEqual(JSON.stringify(b.campaign));
    expect(JSON.stringify(a.settlements)).toEqual(JSON.stringify(b.settlements));
  });

  test('a different seed changes the fingerprint', () => {
    const base = { basicConfig: { realmSize: 'small' } };
    const a = composeInstantWorld({ seed: 'seed-1', ...base });
    const b = composeInstantWorld({ seed: 'seed-2', ...base });
    expect(a.fingerprint).not.toEqual(b.fingerprint);
  });

  test('"Random island" resolves to a concrete, stable template from the seed', () => {
    const p1 = deriveWorldPlan({ seed: 'map-seed', basicConfig: { mapKind: '' } });
    const p2 = deriveWorldPlan({ seed: 'map-seed', basicConfig: { mapKind: '' } });
    expect(p1.mapKind).toBe(p2.mapKind);
    expect(p1.mapKind).not.toBe('');
    expect(MAP_KINDS.some(k => k.id === p1.mapKind)).toBe(true);
  });
});

describe('composeInstantWorld — the realm\'s default name (point 129)', () => {
  test('an unnamed realm is named plain "Instant Realm"', () => {
    const { campaign } = composeInstantWorld({ seed: 'realm-name-plain', basicConfig: { realmSize: 'small' }, ...fixedFactories() });
    expect(campaign.name).toBe('Instant Realm');
  });

  test('a given name is kept as given', () => {
    const { campaign } = composeInstantWorld({ seed: 'realm-name-plain', basicConfig: { realmSize: 'small' }, name: 'The Marches', ...fixedFactories() });
    expect(campaign.name).toBe('The Marches');
  });
});

describe('composeInstantWorld — reviewed content runtime', () => {
  test('threads one exact runtime snapshot through every member mint and retry', () => {
    const calls = [];
    const runtime = {
      customContent: { institutions: [{ name: 'Charter Hall' }] },
      tunables: { priorityEconomy: 73 },
      explicitConfigFields: {},
      provenance: {
        scope: 'campaign',
        bindingHash: 'a'.repeat(64),
      },
    };
    const engine = {
      generateSettlementPipeline: (config, neighbour, options) => {
        calls.push({ config, neighbour, options });
        return { name: 'Runtime Pin', tier: config.settType };
      },
    };

    const { settlements } = composeInstantWorld({
      seed: 'runtime-pin',
      basicConfig: { realmSize: 'small' },
      engine,
      contentRuntime: runtime,
    });

    expect(calls).toHaveLength(settlements.length);
    for (const call of calls) {
      expect(call.neighbour).toBeNull();
      expect(call.options).toMatchObject({
        customContent: runtime.customContent,
        contentTunables: runtime.tunables,
        explicitConfigFields: runtime.explicitConfigFields,
        contentProvenance: runtime.provenance,
      });
      expect(call.options.seed).toEqual(expect.any(String));
    }
  });

  test('omission retains the explicit headless vanilla generator contract', () => {
    const calls = [];
    const engine = {
      generateSettlementPipeline: (_config, _neighbour, options) => {
        calls.push(options);
        return { name: 'Vanilla Pin' };
      },
    };

    composeInstantWorld({
      seed: 'vanilla-contract',
      basicConfig: { realmSize: 'small' },
      engine,
    });

    for (const options of calls) {
      expect(options).toEqual({
        seed: expect.any(String),
        customContent: {},
      });
    }
  });
});

describe('composeInstantWorld — appropriate-N mapping (tier-mixed)', () => {
  test('%s realm → %i settlements', () => everyRow([['small', 5], ['medium', 9], ['large', 14]], (realmSize, n) => {
    const { settlements, campaign } = composeInstantWorld({ seed: `n-${realmSize}`, basicConfig: { realmSize } });
    expect(settlements).toHaveLength(n);
    expect(campaign.settlementIds).toHaveLength(n);
    // The tier list is genuinely tier-MIXED (spans >1 distinct tier) and matches
    // the authored realm mix.
    const tiers = settlements.map(s => s._slot).sort((a, b) => a - b).map(slot => REALM_SIZES[realmSize].tiers[slot]);
    expect(new Set(tiers).size).toBeGreaterThan(1);
  }));
});

describe('composeInstantWorld — composition-equivalence (manual pre-canonize shape)', () => {
  const { campaign, settlements } = composeInstantWorld({ seed: 'shape', basicConfig: { realmSize: 'small', tone: 'dramatic_campaign' } });

  test('lands the user IN an active campaign holding its members', () => {
    expect(campaign.id).toBeTruthy();
    expect(campaign.accessState).toBe('active');
    expect(campaign.settlementIds).toEqual(settlements.map(s => s.id));
  });

  test('members are CANON saves (the manual placement + membership prerequisite)', () => {
    for (const s of settlements) expect(isCanonSave(s)).toBe(true);
  });

  test('the realm is a v2 map with placements + a map plan, no fmg snapshot', () => {
    const ms = campaign.mapState;
    expect(ms.schemaVersion).toBe(2);
    expect(ms.fmgSnapshot).toBeNull();
    expect(ms.seed).toBeTruthy();
    expect(ms.mapKind).toBeTruthy();
    expect(ms.pendingMapGen).toBe(true);
    expect(Object.keys(ms.placements)).toHaveLength(settlements.length);
    for (const [, p] of Object.entries(ms.placements)) {
      expect(settlements.some(s => s.id === p.settlementId)).toBe(true);
    }
  });

  test('every composer-minted placement carries cellId null and a nominal-canvas x/y (the SEAM-0 input)', () => {
    // W-SEAM SEAM-0. The composer plans sites BEFORE any geography exists, so it
    // mints `cellId: null` on every placement and leaves the resolve to canonize
    // (composeInstantWorld.js, the placements block). This pin is the MINT half of
    // the SEAM-0 finding; the CONSUME half is pinned at the capture seam
    // (tests/lib/spatialPackCapture.test.js) and at the store
    // (tests/store/campaignWorldPulseSpatialCanon.test.js), where `Number(null)`
    // coerces that null to cell 0. Keep the three in lockstep.
    for (const [, p] of Object.entries(campaign.mapState.placements)) {
      expect(p.cellId).toBeNull();
      expect(Number.isFinite(p.x)).toBe(true);
      expect(Number.isFinite(p.y)).toBe(true);
    }
  });

  test('the realm carries a discovered regionalGraph', () => {
    expect(campaign.regionalGraph).toBeTruthy();
    expect(Array.isArray(campaign.regionalGraph.channels)).toBe(true);
  });

  test('the worldState is NOT spatially canonized — canonization stays the user\'s act', () => {
    expect(campaign.worldState.spatialCanonVersion || 0).toBe(0);
    expect(campaign.worldState.spatialDigest == null).toBe(true);
    expect(campaign.worldState.canonizedAt == null).toBe(true);
  });

  test('the tone knob applied the existing simulation preset', () => {
    expect(TONES.some(t => t.id === 'dramatic_campaign')).toBe(true);
    expect(campaign.worldState.simulationRules.presetId).toBe('dramatic_campaign');
  });
});

describe('composeInstantWorld — coherence (dossier trust gate + sound membership)', () => {
  const { settlements, campaign } = composeInstantWorld({ seed: 'coherence', basicConfig: { realmSize: 'medium' } });

  test('every minted member passes the dossier trust gate (no blocking contradictions)', () => {
    for (const s of settlements) {
      const { blocking } = validateDossier(s.settlement);
      expect(blocking).toHaveLength(0);
    }
  });

  test('membership is sound — every settlementId resolves to exactly one member save', () => {
    for (const id of campaign.settlementIds) {
      const matches = settlements.filter(s => s.id === id);
      expect(matches).toHaveLength(1);
    }
    // no orphan placements
    for (const [, p] of Object.entries(campaign.mapState.placements)) {
      expect(campaign.settlementIds).toContain(p.settlementId);
    }
  });
});

describe('composeInstantWorld — tier-blind', () => {
  test('composes with no auth/tier context whatsoever', () => {
    // The signature has no auth/tier param; a bundle is produced regardless.
    const { settlements } = composeInstantWorld({ seed: 'blind', basicConfig: { realmSize: 'small' } });
    expect(settlements.length).toBe(5);
  });

  test('the composer + plan source NEVER reach the auth/entitlement API', () => {
    // Targets the store's entitlement surface — NOT the settlement `.tier` domain
    // vocabulary (a settlement tier is legitimate; auth tier is what must never
    // reach the composer).
    const forbidden = /\bisPremium\b|\bisElevated\b|\bcanManageCampaigns\b|\bentitle(d|ment)?\b|\bpremium\b|auth\??\.(tier|role)|s\.auth\b|state\.auth\b/;
    for (const rel of ['../../../src/lib/instantWorld/composeInstantWorld.js', '../../../src/domain/instantWorld/worldPlan.js']) {
      const src = readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8');
      // Strip comments so prose ("tier-blind", "premium gate") doesn't trip the scan.
      const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
      expect(code).not.toMatch(forbidden);
    }
  });
});
