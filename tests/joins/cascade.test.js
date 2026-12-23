/**
 * Join harness — supply-chain cascade pass.
 *
 * The cascade pass joins three tables:
 *   SUPPLY_CHAIN_NEEDS chain processors  →  adjacency map (16-char lowercase
 *   prefix keys)  →  institutionalCatalog entries, whose probability field is
 *   `baseChance` (the catalog defines no `p` field — reading any other field
 *   silently yields 0 and kills the whole pass).
 *
 * These tests pin that join end to end:
 *   1. schema: the catalog really is a baseChance schema (no legacy p/on),
 *   2. data join: chain-adjacent catalog entries resolve a nonzero chance
 *      through the cascade math,
 *   3. matcher join: applyCascadeInstitutions (the real matcher) produces
 *      additions for most chains and respects the 0.45 dampening cap,
 *   4. behavior: a seeded full generation produces cascade additions, and an
 *      airship settlement gets its maritime override independent of whether
 *      the cascade added anything.
 */

import { describe, test, expect, afterEach } from 'vitest';
import { institutionalCatalog } from '../../src/data/institutionalCatalog.js';
import { SUPPLY_CHAIN_NEEDS } from '../../src/data/supplyChainData.js';
import { applyCascadeInstitutions } from '../../src/generators/cascadeGenerator.js';
import { setActiveRng, clearActiveRng } from '../../src/kernel/rngContext.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

// Same match key the cascade uses (cascadeGenerator.js `mk`): institutions and
// catalog entries join on the first 16 lowercased characters of the name.
const mk = (n) => n.toLowerCase().slice(0, 16);

/** Every catalog leaf def, flattened: { tier, category, name, def }. */
function allCatalogDefs() {
  const out = [];
  for (const [tier, tierCat] of Object.entries(institutionalCatalog)) {
    for (const [category, insts] of Object.entries(tierCat)) {
      for (const [name, def] of Object.entries(insts)) {
        out.push({ tier, category, name, def });
      }
    }
  }
  return out;
}

/** All multi-processor chains (the only ones that produce adjacency). */
function multiProcessorChains() {
  const out = [];
  for (const need of Object.values(SUPPLY_CHAIN_NEEDS)) {
    for (const chain of need.chains) {
      const procs = chain.processingInstitutions || [];
      if (procs.length >= 2) out.push(chain);
    }
  }
  return out;
}

afterEach(() => clearActiveRng());

// ── 1. Catalog probability schema ───────────────────────────────────────────

describe('join: institutionalCatalog probability schema', () => {
  test('catalog uses baseChance — no def carries the legacy p/on fields', () => {
    const defs = allCatalogDefs();
    expect(defs.length).toBeGreaterThan(0);
    const legacy = defs.filter(({ def }) => 'p' in def || 'on' in def);
    expect(legacy.map((d) => d.name)).toEqual([]);
  });

  test('every def with baseChance has a numeric probability in [0, 1]', () => {
    // 0 is legal (entry appears only when required/forced/toggled);
    // anything non-numeric or out of range would silently break every
    // probability consumer, the cascade included.
    for (const { name, def } of allCatalogDefs()) {
      if (!('baseChance' in def)) continue;
      expect(typeof def.baseChance, `${name} baseChance type`).toBe('number');
      expect(def.baseChance, `${name} baseChance >= 0`).toBeGreaterThanOrEqual(0);
      expect(def.baseChance, `${name} baseChance <= 1`).toBeLessThanOrEqual(1);
    }
  });
});

// ── 2. Data-level join: chain adjacency → catalog baseChance ────────────────

describe('join: chain processors resolve to cascade-eligible catalog entries', () => {
  test('>=1 adjacency target is a catalog entry with nonzero baseChance', () => {
    // Adjacency targets: every processor of a multi-processor chain other
    // than itself is reachable as an up/down neighbour of some processor.
    const targetKeys = new Set();
    for (const chain of multiProcessorChains()) {
      for (const proc of chain.processingInstitutions) targetKeys.add(mk(proc));
    }
    const eligible = allCatalogDefs().filter(
      ({ name, def }) =>
        targetKeys.has(mk(name)) && typeof def.baseChance === 'number' && def.baseChance > 0,
    );
    // Through the cascade math: min(baseChance * boost, 0.45) > 0 whenever
    // baseChance > 0 and boost > 1, so each of these is genuinely rollable.
    expect(eligible.length).toBeGreaterThanOrEqual(1);
    // The join is broad, not a single lucky hit — dozens of catalog entries
    // sit on chain adjacency. Floor kept loose so vocabulary fixes in other
    // tables don't thrash this test.
    expect(eligible.length).toBeGreaterThanOrEqual(20);
  });
});

// ── 3. Matcher-level join: applyCascadeInstitutions ─────────────────────────

describe('join: applyCascadeInstitutions resolves the adjacency', () => {
  const TIERS = ['village', 'town', 'city', 'metropolis'];

  test('most multi-processor chains yield >=1 addition when the rng is forced low', () => {
    // rng forced to 0: every eligible target with cascadeChance > 0 is added,
    // so this measures pure join resolvability, not luck.
    setActiveRng({ random: () => 0 });
    const chains = multiProcessorChains();
    let resolvable = 0;
    for (const chain of chains) {
      const seedInst = [{ name: chain.processingInstitutions[0] }];
      if (TIERS.some((tier) => applyCascadeInstitutions(seedInst, tier).length > 0)) {
        resolvable++;
      }
    }
    expect(chains.length).toBeGreaterThan(0);
    // Measured 57/59 at time of writing; loose floor tolerates chain-table
    // edits without letting the pass die silently again.
    expect(resolvable).toBeGreaterThanOrEqual(Math.max(10, Math.floor(chains.length / 2)));
  });

  test('smelter pulls its chain neighbour, carrying catalog metadata', () => {
    // The owner's canonical cascade example: the metal chain is
    // ['Smelter', 'Specialized metalworkers'], so a city with a smelter
    // creates demand for the metalworkers.
    setActiveRng({ random: () => 0 });
    const adds = applyCascadeInstitutions([{ name: 'Smelter' }], 'city');
    const names = adds.map((a) => a.name);
    expect(names).toContain('Specialized metalworkers');
    for (const add of adds) {
      // Cascade additions must look like assemble-path institutions:
      // downstream passes classify by tags, and the subsistence strip
      // deletes untagged institutions as presumed trade.
      expect(Array.isArray(add.tags), `${add.name} tags`).toBe(true);
      expect(typeof add.desc, `${add.name} desc`).toBe('string');
      expect(add.source).toBe('cascade');
      expect(add.cascadeAdded).toBe(true);
      expect(add.cascadeBoost).toBeGreaterThan(1);
    }
  });

  test("a cascade seat never carries the source tier's `required` contract", () => {
    // `required` is scoped to the tier whose catalog declares it. The cascade
    // seats a BORROWED lower-tier def at a higher tier, so the flag would arrive
    // attached to something nothing at this tier requires. The non-roster readers
    // (institution lifecycle, calamity) read the flag straight off the record, so
    // the seat writes the truth: required: false (owner-ratified 2026-07-26).
    setActiveRng({ random: () => 0 });
    let borrowed = 0;
    for (const tier of TIERS) {
      for (const chain of multiProcessorChains()) {
        const adds = applyCascadeInstitutions([{ name: chain.processingInstitutions[0] }], tier);
        for (const add of adds) {
          expect(add.required, `${add.name} cascaded into ${tier} carrying a borrowed required flag`)
            .toBe(false);
          if (institutionalCatalog[add.tier]?.[add.category]?.[add.name]?.required === true) borrowed++;
        }
      }
    }
    // Not vacuous: real catalog defs do declare `required`, and the override is
    // what stops them arriving immune to decline, abolition, and calamity.
    expect(borrowed).toBeGreaterThan(0);
  });

  test('the 0.45 dampening cap holds: no addition can beat a 0.45 roll', () => {
    // cascadeChance = min(baseChance * boost, 0.45), so a roll of 0.5 must
    // never pass — cascades supplement generation, they cannot dominate it.
    setActiveRng({ random: () => 0.5 });
    for (const chain of multiProcessorChains()) {
      const adds = applyCascadeInstitutions(
        [{ name: chain.processingInstitutions[0] }], 'city',
      );
      expect(adds).toEqual([]);
    }
  });

  test('geography gates hold: trade-gated institutions cannot cascade into an isolated town', () => {
    // The cascade re-rolls catalog entries, so it must honour the same
    // tradeRouteRequired gate as assembleInstitutions — a boost is not a
    // licence to put a customs house in a settlement with no routes.
    setActiveRng({ random: () => 0 });
    for (const chain of multiProcessorChains()) {
      const adds = applyCascadeInstitutions(
        [{ name: chain.processingInstitutions[0] }], 'town', { tradeRoute: 'isolated' },
      );
      for (const add of adds) {
        const gated = Array.isArray(add.tradeRouteRequired)
          && add.tradeRouteRequired.length > 0
          && !add.tradeRouteRequired.includes('isolated');
        expect(gated, `${add.name} requires a trade route but cascaded into an isolated town`)
          .toBe(false);
      }
    }
  });

  test('already-present targets are never re-added', () => {
    setActiveRng({ random: () => 0 });
    // The Smelter-only roster is the liveness anchor: from it the cascade DOES add the
    // metalworkers, so the absence below measures the already-present guard rather
    // than a cascade that quietly stopped resolving the adjacency at all.
    const withoutTarget = applyCascadeInstitutions([{ name: 'Smelter' }], 'city')
      .map((a) => a.name);
    const roster = [{ name: 'Smelter' }, { name: 'Specialized metalworkers' }];
    const adds = applyCascadeInstitutions(roster, 'city').map((a) => a.name);
    expectPresentThenAbsent(
      withoutTarget, adds, 'Specialized metalworkers', 'the already-present guard',
    );
  });
});

// ── 4. Seeded end-to-end behavior ───────────────────────────────────────────

describe('behavior: seeded generation produces cascade output', () => {
  const TOWN_CFG = {
    settType: 'town', culture: 'germanic', terrain: 'mountains', tradeRouteAccess: 'road',
  };
  const gen = (config, seed) =>
    generateSettlementPipeline(config, null, { seed, customContent: {} });

  test('pinned seed: a town generation includes cascade additions with receipts', () => {
    // RE-KEYED 2026-12-23 (RUN 25): cascade-join-3 to cascade-join-0. Since 3d53e4737e (what stands where) the cascade adds nothing to -3's
    // town (it added two); -0 is the lowest of the family to which it adds.
    const s = gen(TOWN_CFG, 'cascade-join-0');
    const adds = (s.institutions || []).filter((i) => i.cascadeAdded);
    expect(adds.length, 'premise: the cascade adds to this town').toBeGreaterThan(0);
    for (const add of adds) {
      expect(Array.isArray(add.tags)).toBe(true);
      expect(add.source).toBe('cascade');
    }
    // The DM-visible receipt: each addition gets a 'cascaded' trace.
    const cascadeTraces = (s.simulationTrace || []).filter(
      (t) => t.step === 'cascadePass' && t.result === 'cascaded',
    );
    expect(cascadeTraces.length).toBeGreaterThan(0);
  });

  test('cascade fires for most seeds, not just a lucky one', () => {
    const seeds = Array.from({ length: 8 }, (_, i) => `cascade-join-${i}`);
    const hits = seeds.filter(
      (seed) => gen(TOWN_CFG, seed).institutions.some((i) => i.cascadeAdded),
    );
    // Measured 8/8 at time of writing; >=4 keeps slack for roster-shifting
    // fixes elsewhere while still proving the pass is alive.
    expect(hits.length).toBeGreaterThanOrEqual(4);
  });

  test('airship settlements get maritime infrastructure regardless of cascade outcome', () => {
    // Airship docking is rolled in main generation (metropolis, high magic);
    // the maritime override must fire independently of cascade additions.
    const METRO_CFG = {
      settType: 'metropolis', culture: 'germanic', terrain: 'grassland',
      tradeRouteAccess: 'road', priorityMagic: 100,
    };
    const MARITIME = new Set(['Docks/port facilities', "Harbour master's office"]);
    let airshipSeen = 0;
    let maritimeHit = null;
    // Deterministic scan with early exit — seed 'airship-join-0' hits on the
    // first iteration at time of writing; the window absorbs roster drift.
    for (let i = 0; i < 20 && !maritimeHit; i++) {
      const s = gen(METRO_CFG, `airship-join-${i}`);
      const names = (s.institutions || []).map((x) => x.name);
      if (!names.some((n) => /airship/i.test(n))) continue;
      airshipSeen++;
      if (names.some((n) => MARITIME.has(n))) maritimeHit = `airship-join-${i}`;
    }
    expect(airshipSeen).toBeGreaterThan(0);
    expect(maritimeHit).toBeTruthy();
  });
});

// ── Verify fold-ins: the cascade obeys the ladders, floors, and the DM's toggles ──
import { UPGRADE_CHAINS } from '../../src/generators/steps/assembleInstitutions.js';

describe('behavior: cascade additions cannot contradict the roster', () => {
  const gen = (config, seed) =>
    generateSettlementPipeline(config, null, { seed, customContent: {} });

  test('no upgrade-chain pair coexists after generation (cities listed Town hall + City hall before)', () => {
    // Covers the verifier's offending seeds plus a tier spread.
    const cases = [
      ['viol-city-1', { settType: 'city', culture: 'germanic' }],
      ['viol-city-9', { settType: 'city', culture: 'germanic' }],
      ['viol-town-1', { settType: 'town', culture: 'germanic' }],
      ['viol-town-7', { settType: 'town', culture: 'germanic' }],
      ['viol-metro-1', { settType: 'metropolis', culture: 'germanic' }],
      ['viol-village-1', { settType: 'village', culture: 'germanic' }],
    ];
    // Every case runs: a coexistence bug that hits four of the six seeds must report
    // four, or the tier spread this list exists to cover goes unexercised after the
    // first casualty.
    const failures = collectSeedFailures(cases, ([seed, cfg]) => {
      const names = new Set(gen(cfg, seed).institutions.map((i) => i.name));
      for (const [lesser, greater] of UPGRADE_CHAINS) {
        expect(names.has(lesser) && names.has(greater), `${seed}: "${lesser}" + "${greater}" coexist`).toBe(false);
      }
    });
    expectNoSeedFailures(failures, 'no upgrade-chain pair coexists after generation');
  });

  test('a DM exclude-toggle survives the cascade (no resurrection of excluded institutions)', () => {
    // Force the cascade roll to always pass, give it an adjacency source, and
    // exclude a target via toggle: the toggle must win.
    setActiveRng({ random: () => 0, chance: () => true, fork: () => ({ random: () => 0, chance: () => true }) });
    try {
      const roster = [{ name: 'Smelter', category: 'Crafts', exclusiveGroup: null }];
      const unrestricted = applyCascadeInstitutions([...roster], 'city', {});
      expect(unrestricted.length).toBeGreaterThan(0);
      const target = unrestricted[0];
      const toggles = { [`city::${target.category}::${target.name}`]: { allow: false } };
      const gated = applyCascadeInstitutions([...roster], 'city', { institutionToggles: toggles });
      expect(gated.some((a) => a.name === target.name)).toBe(false);
    } finally {
      clearActiveRng();
    }
  });

  test('minTier floors hold: no cascade addition sits below its declared floor', () => {
    setActiveRng({ random: () => 0, chance: () => true, fork: () => ({ random: () => 0, chance: () => true }) });
    try {
      const TIER_ORD = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
      for (const tier of ['village', 'town', 'city']) {
        const roster = [{ name: 'Smelter', category: 'Crafts' }, { name: 'Mill', category: 'Essential' }];
        for (const add of applyCascadeInstitutions([...roster], tier, {})) {
          if (add.minTier) {
            expect(TIER_ORD.indexOf(add.minTier)).toBeLessThanOrEqual(TIER_ORD.indexOf(tier));
          }
        }
      }
    } finally {
      clearActiveRng();
    }
  });
});
