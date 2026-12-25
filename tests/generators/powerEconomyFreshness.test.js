/**
 * Final economy -> power freshness.
 *
 * The pipeline intentionally forms political intent from a provisional economy:
 * faction power is required before factionCorrelationPass can pull a signature
 * institution. A successful pull can then change prosperity, safety, or food.
 * The bounded powerEconomyReconcilePass must consume that final economy without
 * inventing a second political roster or reopening institution production.
 */

import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { describe, expect, test, vi } from 'vitest';
import {
  computePublicLegitimacy,
} from '../../src/generators/factionDynamics.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { withRulerPlaceCut } from '../../src/domain/factions/legitimacyPlace.js';
import { fingerprintPowerEconomyInput } from '../../src/data/economyFingerprint.js';
import {
  assertPowerEconomyFreshness,
} from '../../src/generators/power/economyReconciliation.js';
import { createPRNG } from '../../src/kernel/prng.js';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';
import { censusCorpus, runHeadless } from '../helpers/generationForkCensus.js';
import { goldenCorpus, keyOf } from '../helpers/goldenMasterCorpus.js';

/**
 * THE MINT RECORDER, DECLARED THROUGH `vi.hoisted` (EM-R3 A5). `vi.mock` is hoisted ABOVE this
 * file's STATIC imports and those imports reach `src/kernel/prng.js` transitively, so the factory
 * runs while they load — before any plain module-scope `const` below has initialized. Declared as
 * a plain const the recorder kills the whole file at load with `Cannot access ... before
 * initialization`, MEASURED on `tests/generators/pipelinePinnedChoosers.test.js` and recorded in
 * that file's own docblock; `vi.hoisted` lifts the initialization above both the mock and the
 * imports. OFF by default: only A5 turns it on, around the two runs it discriminates.
 *
 * THE WRAPPER IS A PURE PASS-THROUGH: it records the seed and returns the REAL stream, so no draw
 * order moves and no fork is re-implemented.
 */
const mintSeeds = vi.hoisted(() => ({ seeds: [], on: false, actualKeys: [] }));

vi.mock('../../src/kernel/prng.js', async (importOriginal) => {
  const actual = await importOriginal();
  mintSeeds.actualKeys = Object.keys(actual).sort();
  return {
    ...actual,
    createPRNG: (seed) => {
      if (mintSeeds.on) mintSeeds.seeds.push(String(seed));
      return actual.createPRNG(seed);
    },
  };
});

/**
 * THE TEST'S OWN SEAM over the reconciliation leaf (EM-R3 A3 and A6), also `vi.hoisted` and also
 * a pure pass-through: it COUNTS the freshness assert's reaches (A3's arm is the count, not
 * prose) and it can replace `refreshPowerGenerationTraces` with a no-op (A6 measures the record
 * with and without it). BOTH toggles are off by default, so every other arm in this file — the
 * four that predate EM-R3 included — runs against the real module exactly as before.
 *
 * `reconcilePowerStructure` is NOT wrapped: it is the member's own subject, and a wrapper over it
 * would measure the wrapper.
 */
const seam = vi.hoisted(() => ({ assertCalls: 0, countAsserts: false, skipRefresh: false }));

vi.mock('../../src/generators/power/economyReconciliation.js', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    assertPowerEconomyFreshness: (...args) => {
      if (seam.countAsserts) seam.assertCalls += 1;
      return actual.assertPowerEconomyFreshness(...args);
    },
    refreshPowerGenerationTraces: (...args) => (
      seam.skipRefresh ? undefined : actual.refreshPowerGenerationTraces(...args)
    ),
  };
});

const STALE_SEED_CONFIG = {
  settType: 'city',
  culture: 'latin',
  terrainOverride: 'plains',
  tradeRouteAccess: 'crossroads',
  priorityEconomy: 75,
  priorityMilitary: 55,
  priorityReligion: 50,
  priorityCriminal: 50,
  priorityMagic: 40,
};

function generate(config, seed, options = {}) {
  return generateSettlementPipeline(config, null, {
    seed,
    customContent: {},
    ...options,
  });
}

function powerByFaction(settlement) {
  return Object.fromEntries(
    settlement.powerStructure.factions.map(
      faction => [faction.faction, faction.power],
    ),
  );
}

// ── EM-R3's instruments ──────────────────────────────────────────────────────────────────
/** The repository root, derived from this file rather than from the working directory. */
const REPO_ROOT = resolve(process.cwd());
const RECONCILE_FILE = join(REPO_ROOT, 'src', 'generators', 'power', 'economyReconciliation.js');
const GOLDEN_MANIFEST = join(REPO_ROOT, 'tests', 'fixtures', 'generator-golden-master.json');
/** The roster assert's whole sentence, as the leaf spells it. */
const ROSTER_REFUSAL = 'Power intent replay changed the generated faction identity roster. '
  + 'Only economy-dependent projections may change during finalization.';

const text = (value) => JSON.stringify(value ?? null);
const factionName = (faction) => faction.faction || faction.name;
const factionNamed = (structure, name) => (structure?.factions || [])
  .find((faction) => factionName(faction) === name);

/**
 * The census corpus MINUS the rows whose terrain is already the flagship world change's, so
 * `terrainOverride: 'desert'` is a CHANGE in every row the arms below run.
 */
const nonDesertCorpus = () => censusCorpus().filter((row) => row.terrainOverride !== 'desert');

/** One plain run per corpus row, memoized: every bag below is built FROM the record. */
const baselines = new Map();
function baselineFor(row) {
  const key = text(row);
  if (!baselines.has(key)) baselines.set(key, runHeadless(row, createPRNG(row._seed)));
  return baselines.get(key);
}

/** The DM's share edit, on a CLONE of the record's roster: one non-governing faction halved. */
function heldWithHalvedShare(record) {
  const held = structuredClone(record.powerStructure);
  const target = (held.factions || []).find((faction) => faction.isGoverning !== true)
    || held.factions[0];
  const want = Math.max(1, Math.round((target.power || 10) / 2));
  target.power = want;
  return { held, name: factionName(target), want };
}

/** The DM's seat edit: the governing flag moved to another faction, config unchanged. */
function heldWithMovedSeat(record) {
  const held = structuredClone(record.powerStructure);
  const factions = held.factions;
  const seat = factions.findIndex((faction) => faction.isGoverning === true);
  const other = factions.findIndex(
    (faction, index) => index !== seat && faction.isGoverning !== true,
  );
  if (seat < 0 || other < 0) return null;
  factions[seat].isGoverning = false;
  factions[other].isGoverning = true;
  return { held, name: factionName(factions[other]) };
}

/**
 * THROUGH THE MEMBER: the runner's own pins channel. `powerIntent` has no record path, so the
 * runner's partial-pin rule refuses the bag and `onStrictViolation` COLLECTS that refusal
 * instead of throwing — the pin is honoured, which is how every figure here was taken.
 */
function throughTheMember(row, held, onStep) {
  return runHeadless(row, createPRNG(row._seed), {
    pins: { powerStructure: structuredClone(held) },
    onStrictViolation: () => {},
    onStep,
  });
}

/**
 * THE COUNTERFORCE INSTRUMENT: the same bag injected over the producer's patch with NO pins
 * channel, so `options.pins` never reaches the seam and the replay runs exactly as it does
 * with no member at all. It is what makes every identity below a measurement.
 */
function withoutThePinChannel(row, held) {
  return runHeadless(row, createPRNG(row._seed), {
    onStep: (name, ctx) => {
      if (name === 'generatePower') ctx.powerStructure = structuredClone(held);
    },
  });
}

/** Every `createPRNG(` site under one root — the entropy census's own two arms, re-counted. */
function createPrngSites(relativeRoot) {
  const files = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) walk(full);
      else if (/\.(js|jsx)$/.test(entry)) files.push(full);
    }
  };
  walk(join(REPO_ROOT, relativeRoot));
  return files.reduce(
    (sum, file) => sum + (readFileSync(file, 'utf-8').match(/createPRNG\(/g) || []).length, 0,
  );
}

describe('bounded final economy -> power reconciliation', () => {
  // 2026-10-01, the urban band (ODQ §934.86): THE SEED MOVED, 166 -> 19. The scenario this arm asserts (power forms
  // from a provisional Comfortable economy, the economy settles to Moderate at economyReconcilePass, the bounded
  // closeout consumes Moderate) is a property of the SEED, and under the rebuilt institution registry seed 166 stays
  // Comfortable at all three steps, so the arm could no longer see the stale join. Re-hunted by the arm's own
  // measurement over `econ-power-freshness-<n>` with the same STALE_SEED_CONFIG: 19, 93, 223 and 262 are the hits in
  // 0..399; 19 is the first, and the only one of the first three whose closeout powers equal the final powers.
  // 2026-11-04, the window-end pin re-key (REGISTERS seat, the chair's ruling 1): THE SEED MOVED, 19 -> 349. FOOD-1
  // turned seed 19's provisional prosperity Moderate and FOOD-2 its final prosperity Comfortable; at the composed tip it
  // reads Comfortable at generatePower, economyReconcilePass AND the closeout, so the stale join is gone (measured).
  // Re-hunted exactly as before over `econ-power-freshness-<n>` with the same STALE_SEED_CONFIG, every check of this arm
  // applied: 349, 547, 587, 817, 1238, 1673, 1690, 2038, 2040, 2152, 2242, 2980 and 2994 are the hits in 0..2999; 349
  // is the first. The case is kept, never retired.
  // 2026-11-06, LANDING-7 R-E12: THE SEED MOVED, 349 -> 875, and THE LAW HOLDS. X-46 car 3 U10 (751c05c7c, d is the
  // inverse of realised(d); first-parent stage 90dc22f18) re-deals seed 349's institutions so it reads Comfortable at
  // generatePower, economyReconcilePass AND the closeout (traced commit by commit inside car 3): there is no stale join
  // left on it to see. THE CLOSEOUT STILL CONSUMES THE FINAL ECONOMY: over `econ-power-freshness-0..2999` the record's
  // publicLegitimacy equals computePublicLegitimacy(final economy, final defense label, tier) in 3,000 of 3,000, so no
  // defect is hiding behind the move. Re-hunted exactly as before, every check of this arm applied: 875, 1151, 1221,
  // 1238, 1567, 1690, 2038, 2143, 2813 and 2994 are the hits in 0..2999; 875 is the first.
  // RE-KEYED 2026-12-25: 875 -> 706. Prosperity follows what a place sells and lacks (16d4381ac3), so the economy seldom moves between the two steps: 0..705 hold
  // no stale join, 706 is the first, and it turns the other way (a provisional Moderate settles to Comfortable). The law is the same: the closeout consumes the last word
  test('econ-power-freshness-706 consumes Comfortable, not provisional Moderate', () => {
    const snapshots = {};
    const settlement = generate(
      STALE_SEED_CONFIG,
      'econ-power-freshness-706',
      {
        onStep(name, ctx) {
          if (
            name === 'generatePower'
            || name === 'economyReconcilePass'
            || name === 'powerEconomyReconcilePass'
          ) {
            snapshots[name] = {
              prosperity: ctx.economicState.prosperity,
              legitimacy: structuredClone(
                ctx.powerStructure.publicLegitimacy,
              ),
              powers: Object.fromEntries(
                ctx.powerStructure.factions.map(
                  faction => [faction.faction, faction.power],
                ),
              ),
            };
          }
        },
      },
    );

    expect(snapshots.generatePower.prosperity).toBe('Moderate');
    expect(snapshots.generatePower.legitimacy.breakdown.prosperity).toBe(0);
    expect(snapshots.economyReconcilePass.prosperity).toBe('Comfortable');
    // This is the exact stale join: immediately after the economy changes,
    // power still carries Moderate's 0 until the bounded closeout runs.
    expect(
      snapshots.economyReconcilePass.legitimacy.breakdown.prosperity,
    ).toBe(0);

    expect(
      snapshots.powerEconomyReconcilePass.legitimacy.breakdown.prosperity,
    ).toBe(8);
    // Split re-pinned 2026-08-01: wave I1 added four information-brokerage entries to the
    // town/city catalogs, which moves this city's institution mix and so the power the
    // bounded closeout re-derives from the FINAL economy. Two powers traded one point
    // (Craft Guilds 9 to 8, Merchant City Council 18 to 19); the total still sums to 100
    // and the prosperity-contribution claim above (0, not the stale +8) is unchanged.
    // Re-pinned 2026-10-01 for the new seed (the urban band, ODQ §934.86), and again 2026-11-04 for seed 349 (the
    // window-end pin re-key, above): the table below is seed 349's.
    // Re-pinned 2026-11-06 for seed 875 (LANDING-7 R-E12, above): the table below is seed 875's.
    // Re-pinned 2026-12-22 (THE WHOLE COPY, DIAL 1): the crime power is weighed by its trade (9 -> 8), so four powers trade a point,
    // and the mages' power is named "Arcane"; the total still sums to 100.
    // Pinned 2026-12-25 for seed 706.
    expect(snapshots.powerEconomyReconcilePass.powers).toEqual({
      'City-State Council': 26,
      'Religion': 20,
      'Military': 13,
      'Merchants': 8,
      'Arcane': 8,
      'Artisans': 7,
      'Quarantine Council': 7,
      "Thieves' Guild": 6,
      'Nobility': 5,
    });
    // 2026-12-22 (THE WHOLE COPY, DIAL 1): the rule of weight reads the finished record after the closeout (weightPass.js) and weighs the
    // crime power by its trade there, so one point goes between the Thieves' Guild and one open power (here to the guild, from the council); every other power is the closeout's.
    // (Measured over seeds 0..1499 of this config: 4 hold the stale join, and the rule moves a point in each.)
    expect(powerByFaction(settlement)).toEqual({
      ...snapshots.powerEconomyReconcilePass.powers,
      'City-State Council': 25,
      "Thieves' Guild": 7,
    });
    expect(
      settlement.powerStructure.factions.reduce(
        (sum, faction) => sum + faction.power,
        0,
      ),
    ).toBe(100);
  });

  test('the final fingerprint and legitimacy match final dossier inputs across a cohort', () => {
    const tiers = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
    for (const tier of tiers) {
      for (let index = 0; index < 4; index += 1) {
        const config = {
          settType: tier,
          culture: index % 2 ? 'latin' : 'germanic',
          terrainOverride: index % 2 ? 'forest' : 'plains',
          tradeRouteAccess: index % 3 ? 'road' : 'crossroads',
        };
        const seed = `power-freshness-${tier}-${index}`;
        let institutionsBeforePowerCloseout;
        let institutionsAfterPowerCloseout;
        let powerCloseoutCount = 0;
        const options = {
          onStep(name, ctx) {
            if (name === 'economyReconcilePass') {
              institutionsBeforePowerCloseout = ctx.institutions.map(
                institution => institution.name,
              );
            }
            if (name === 'powerEconomyReconcilePass') {
              powerCloseoutCount += 1;
              institutionsAfterPowerCloseout = ctx.institutions.map(
                institution => institution.name,
              );
            }
          },
        };
        const first = generate(config, seed, options);
        const replay = generate(config, seed);

        expect(first.powerStructure).toEqual(replay.powerStructure);
        expect(powerCloseoutCount).toBe(1);
        expect(institutionsAfterPowerCloseout).toEqual(
          institutionsBeforePowerCloseout,
        );
        expect(first.powerStructure.powerProjectionVersion).toBe(1);
        expect(first.powerStructure.economyInputFingerprint).toBe(
          fingerprintPowerEconomyInput(first.economicState, first.tier),
        );
        expect(() => assertPowerEconomyFreshness(
          first.powerStructure,
          first.economicState,
          first.tier,
        )).not.toThrow();

        // POWER LAW (the chair's ruling of 17:10 UTC on 2026-12-20, SIGNED BY THE CHAIR): the re-derivation from the final
        // inputs lays the cut of the ruler's rank by the pass itself, never a second spelling
        const expectedLegitimacy = withRulerPlaceCut({
          ...first,
          powerStructure: {
            ...first.powerStructure,
            publicLegitimacy: computePublicLegitimacy(
              first.economicState,
              first.defenseProfile.readiness.label,
              first.tier,
            ),
          },
        }).powerStructure.publicLegitimacy;
        expect(first.powerStructure.publicLegitimacy).toEqual(
          expectedLegitimacy,
        );
        expect(first.powerIntent).toBeUndefined();
      }
    }
  }, 180_000); // its own budget, carrying the measured figure (CI-FIT-3, CLOSE-5, 2026-11-23): 8.2 s lit in the final census at c1128c8f6; about 15.1 s on a CI runner (the measured factor), over three quarters of the default 20 s

  test('the freshness assertion fails closed on changed or missing economic input', () => {
    const settlement = generate(
      STALE_SEED_CONFIG,
      'power-freshness-assertion',
    );
    const changedEconomicState = {
      ...settlement.economicState,
      prosperity:
        settlement.economicState.prosperity === 'Wealthy'
          ? 'Poor'
          : 'Wealthy',
    };
    expect(() => assertPowerEconomyFreshness(
      settlement.powerStructure,
      changedEconomicState,
      settlement.tier,
    )).toThrow(/freshness invariant failed/i);

    expect(() => assertPowerEconomyFreshness(
      {
        ...settlement.powerStructure,
        economyInputFingerprint: undefined,
      },
      settlement.economicState,
      settlement.tier,
    )).toThrow(/no economy fingerprint/i);
  });

  // TIER CHANGED city -> thorp on 2026-08-01, and the change is a FINDING, not a tidy-up.
  // This test needs a neighbour-sourced faction to exist so that "it survives both final
  // projections" is a claim about survival rather than a comparison of two empty arrays.
  // After wave I1, no seed produces one at city tier: neighbourFactions injects a mirror
  // only when `!existingTypes.has(fType)`, and a post-I1 city already holds every faction
  // category the bias can name (economy, military, religious, criminal), so the gate is
  // shut for EVERY relationship type. Measured on this tree: 0 of 200 seeds at city and
  // 0 of 60 at town, against 14 of 60 at thorp. Ablating just the four new catalog entries
  // in memory restores the original single mirror on the original seed, which is what
  // identifies I1 as the cause. Re-pinning the length to 0 was rejected outright: it would
  // convert this into a vacuous-absence pin, which is precisely the failure the
  // `toHaveLength(1)` line was written to prevent. The underlying question — whether a
  // city should be structurally incapable of receiving neighbour influence — is a design
  // call and is escalated in the reconciliation report, not decided here.
  test('neighbour identities and raw rolls survive both final projections', () => {
    const neighbour = generateSettlementPipeline(
      {
        settType: 'city',
        culture: 'imperial',
        tradeRouteAccess: 'port',
        priorityMilitary: 70,
      },
      null,
      { seed: 'renorm-neighbour-fixture', customContent: {} },
    );
    let rolledNeighbours = [];
    const settlement = generateSettlementPipeline(
      {
        settType: 'thorp',
        culture: 'imperial',
        tradeRouteAccess: 'road',
        _neighbourRelType: 'allied',
      },
      neighbour,
      {
        seed: 'renorm-allied-2',
        customContent: {},
        onStep(name, ctx) {
          if (name !== 'neighbourFactions') return;
          rolledNeighbours = ctx.powerStructure.factions
            .filter(faction => faction.source?.startsWith('neighbour_'))
            .map(faction => ({
              faction: faction.faction,
              desc: faction.desc,
              source: faction.source,
              neighbourName: faction.neighbourName,
              rawPower: faction.rawPower,
            }));
        },
      },
    );
    const finalNeighbours = settlement.powerStructure.factions
      .filter(faction => faction.source?.startsWith('neighbour_'))
      .map(faction => ({
        faction: faction.faction,
        desc: faction.desc,
        source: faction.source,
        neighbourName: faction.neighbourName,
        rawPower: faction.rawPower,
      }));

    expect(rolledNeighbours).toHaveLength(1);
    expect(finalNeighbours).toEqual(rolledNeighbours);
    expect(
      settlement.powerStructure.factions.reduce(
        (sum, faction) => sum + faction.power,
        0,
      ),
    ).toBe(100);
  });
});

/**
 * THE COINCIDENCE PROOF for A1's control (the chair's ruling C1, REGISTERS-4, 2026-11-04): a row whose control
 * lands on the held share is run ONCE MORE with a second held share (`want + 1`, or `want - 1` when `want + 1` is
 * the faction's original share). A counterforce that truly preserves the share follows it to the second figure; a
 * re-rolled roster that hit the first figure by chance does not. The census corpus is unchanged.
 */
function controlFollows(changed, held, name, want, record) {
  const original = factionNamed(record.powerStructure, name)?.power;
  const want2 = want + 1 === original ? want - 1 : want + 1;
  const held2 = structuredClone(held);
  factionNamed(held2, name).power = want2;
  const control2 = withoutThePinChannel(changed, held2);
  return factionNamed(control2.powerStructure, name)?.power === want2;
}

describe('EM-R3 — the power structure is final under a held pin', () => {
  test('A1 — the replay does not run under a held structure: the DM roster survives a changed world', () => {
    const rows = nonDesertCorpus();
    // ANTI-VACUITY: the declared census corpus, not an empty or truncated list.
    expect(rows).toHaveLength(57);
    const pinTaken = [];
    const heldIdentical = [];
    const shareKept = [];
    const threw = [];
    const controlOverwritten = [];
    const controlThrew = [];
    const controlKept = [];
    for (const row of rows) {
      const { held, name, want } = heldWithHalvedShare(baselineFor(row));
      const changed = { ...row, terrainOverride: 'desert' };
      const before = text(held);
      try {
        const after = throughTheMember(changed, held, (step, ctx) => {
          if (step !== 'generatePower') return;
          const seen = factionNamed(ctx.powerStructure, name);
          if (seen && seen.power === want) pinTaken.push(row._seed);
        });
        if (text(after.powerStructure) === before) heldIdentical.push(row._seed);
        const got = factionNamed(after.powerStructure, name);
        if (got && got.power === want) shareKept.push(row._seed);
      } catch (error) {
        threw.push(`${row._seed}: ${error.message}`);
      }
      try {
        const control = withoutThePinChannel(changed, held);
        if (text(control.powerStructure) !== before) controlOverwritten.push(row._seed);
        const got = factionNamed(control.powerStructure, name);
        if (got && got.power === want && controlFollows(changed, held, name, want, baselineFor(row))) {
          controlKept.push(row._seed);
        }
      } catch (error) {
        controlThrew.push(`${row._seed}: ${error.message}`);
      }
    }

    expect(threw, 'a pinned re-derivation refused a held power structure').toEqual([]);
    // ANTI-VACUITY: every row really took the pin at the producer, so the identity below is
    // a property of the held bag and not of a bag that never arrived.
    expect(pinTaken).toHaveLength(rows.length);
    expect(heldIdentical, 'the held power structure came back changed').toHaveLength(rows.length);
    expect(shareKept, "the DM's halved share was lost").toHaveLength(rows.length);

    // THE COUNTERFORCE, same bag, no pins channel: the replay overwrites the roster in 47 rows
    // and refuses the other 10 by the roster assert, and the DM's share survives in NONE of them.
    // 2026-10-01, the urban band (ODQ §934.86): was 56 overwritten and 1 refused. The rebuilt institution registry
    // moves more desert worlds' rosters (the replay's refusals went 1 -> 10), and the 57 rows still all land in one
    // of the two columns, so the counterforce is as live as before. Re-measured, not predicted.
    // 2026-11-04, the window-end pin re-key (REGISTERS seat): 47 -> 46 overwritten and 10 -> 11 refused, SIZE-3 (the
    // guild market), traced by stage in DOORS-4 and re-measured: village|forest|golden-master-v3 moved from the first
    // column to the second; the 57 rows still all land in one of the two.
    // 2026-11-04, the chair's ruling C1 (REGISTERS-4): from FOOD-2 the control landed on the held share in ONE row,
    // town|germanic|mountain|random_trade|civilized|gm-seed-c — Landed Gentry 22 halved to 11, and the desert replay
    // re-rolls the roster and lands that faction on its own 11. A COINCIDENCE, proved by `controlFollows`: held at 12
    // instead, the control still lands on 11, so the row leaves `controlKept`. The census corpus is unchanged.
    // 2026-11-06, LANDING-7 R-E12, re-keyed by identity with the stages (this file's own instruments, per compose on the
    // window line and commit by commit inside car 3): 46/11 -> 48/9 at X-46 car 1 U2 433289899 (the owner's bands), then
    // X-46 car 3 (90dc22f18) -> 52/5: U3 47829c070 the density factor 57/0, U9 d207c8136 50/7, U10 751c05c7c 52/5. No
    // later stage moves them. The 57 rows still all land in one of the two columns.
    expect(controlOverwritten).toHaveLength(52);
    expect(controlThrew).toHaveLength(5);
    expect(controlKept, 'the counterforce kept the share, so this arm proves nothing').toEqual([]);
  }, 180_000);

  test('A2 — the seat change sticks instead of throwing, and the roster assert is unweakened', () => {
    const rows = nonDesertCorpus();
    const seatKept = [];
    const threw = [];
    const controlThrew = [];
    const controlKept = [];
    const controlMessages = new Set();
    for (const row of rows) {
      const moved = heldWithMovedSeat(baselineFor(row));
      if (!moved) continue;
      try {
        const after = throughTheMember(row, moved.held);
        const got = factionNamed(after.powerStructure, moved.name);
        if (got?.isGoverning === true) seatKept.push(row._seed);
      } catch (error) {
        threw.push(`${row._seed}: ${error.message}`);
      }
      try {
        const control = withoutThePinChannel(row, moved.held);
        const got = factionNamed(control.powerStructure, moved.name);
        if (got?.isGoverning === true) controlKept.push(row._seed);
      } catch (error) {
        controlThrew.push(row._seed);
        controlMessages.add(error.message);
      }
    }

    expect(threw, 'a seat change still refuses under a held power structure').toEqual([]);
    expect(seatKept, 'the newly seated faction is not governing in the finished record')
      .toHaveLength(rows.length);

    // RED-FIRST / NEGATIVE CONTROL: the identical bag with no pins channel enters the replay,
    // and `assertStableGeneratedRoster` refuses it in every row, by its whole sentence.
    expect(controlThrew).toHaveLength(rows.length);
    expect(controlKept, 'the counterforce kept the seat, so this arm proves nothing').toEqual([]);
    expect([...controlMessages]).toEqual([ROSTER_REFUSAL]);

    // UNWEAKENED IN SOURCE, TOO: one declaration, module-private, and no pin reaches it.
    const reconcileSource = readFileSync(RECONCILE_FILE, 'utf-8');
    expect(
      reconcileSource.match(/function assertStableGeneratedRoster\(currentFactions, projectedFactions, \{ keyOf = factionIntentKey, deciding = false \} = \{\}\) \{/g),
      'the roster assert lost its one declaration',
    ).toHaveLength(1);
    // The toHaveLength(1) above proves the declaration is live and this file was really read, so
    // anchored: the exclusion below measures that it stayed module-private, never that it vanished.
    expect(reconcileSource).not.toContain('export function assertStableGeneratedRoster');
  }, 180_000);

  test('A3 — the freshness assert is pin-aware at its three call sites', () => {
    const rows = nonDesertCorpus();
    const callCounts = new Set();
    const staleAtCloseout = [];
    const threw = [];
    let staleWitness = null;
    for (const row of rows) {
      const { held } = heldWithHalvedShare(baselineFor(row));
      const changed = { ...row, terrainOverride: 'desert' };
      let isStale = false;
      seam.assertCalls = 0;
      seam.countAsserts = true;
      try {
        const after = throughTheMember(changed, held, (name, ctx) => {
          if (name !== 'economyReconcilePass') return;
          const expected = fingerprintPowerEconomyInput(ctx.economicState, ctx.tier);
          if (ctx.powerStructure?.economyInputFingerprint !== expected) isStale = true;
        });
        if (isStale && staleWitness === null) {
          staleWitness = { held, economicState: after.economicState, tier: after.tier };
        }
      } catch (error) {
        threw.push(`${row._seed}: ${error.message}`);
      } finally {
        seam.countAsserts = false;
      }
      callCounts.add(seam.assertCalls);
      if (isStale) staleAtCloseout.push(row._seed);
    }

    expect(threw, 'the freshness assert refused a held power structure').toEqual([]);
    // THE COUNT IS THE ARM: three sites, reached exactly three times per run, in every row.
    expect([...callCounts]).toEqual([3]);

    // THE COUNTERFORCE, and the reason the two halves are ONE member: in 46 of the 57 rows the
    // held receipt is already stale against the changed world's economy when the closeout runs,
    // so an assert that was not pin-aware would refuse there. (42 before the urban band, 2026-10-01, ODQ §934.86.)
    // 46 -> 47 at the druid rulings (2026-10-01, ODQ §934.86 addendum 2, J30–J33), measured.
    // 47 -> 28 at the window-end pin re-key (2026-11-04, REGISTERS seat): 47 -> 41 FOOD-1 (the food base numbers move
    // the economy the fingerprint reads) -> 28 FOOD-2, traced by stage in DOORS-4; the counterforce is still live.
    // 28 -> 31 (2026-11-06, LANDING-7 R-E12, by stage): 29 X-46 car 1 U2 433289899; car 3 inside (U3 19, U5 30, U9 31,
    // U10 30) composed at 90dc22f18 29; 30 rung-1 pins 37b1e746d; 34 F2 REPEAT-ONCE 272af44f3; 31 F6 BUDGET-FLOOR
    // 6d84aa834. The counterforce is still live.
    // 31 -> 32 (2026-11-06, LANDING-9-POWER, bisected by stage): lane H's step 18fd6b442, R-H5 66b1407bd alone
    // (reverse-applied: 31; 8e92c0440, 5f6d243b2 move 0). One row, thorp|germanic|coastal|port: under the desert
    // change its 2 lb of 32 now read 6% from the rounded pounds (5% before), so foodLabel Secure -> Pressured and
    // prosperity Moderate -> Poor, and the held coastal receipt is stale at the closeout. Still live.
    // 32 -> 31 (2026-11-07, FIX-FOOD-ISOLATION, measured base a3d3c31b vs the fix): one row,
    // town|germanic|forest|isolated. An isolated town is fed from outside only as far as its support
    // receipt carries, so its forest world already reads the uncovered deficit the desert change used
    // to open; the economy the fingerprint reads no longer moves under the change. Still live.
    // 31 -> 32 (2026-11-15, the close of the tail round (TAIL-CLOSE-DOORS-4, the owner's word, 2026-11-15 06:00 UTC, in the chair's chat; record docs/shift-records/2026-11-15-the-close-of-the-tail-round.json)): measured by
    // this arm's own run at the golden's tree 8c11f73ea; the round's declared economy and cast moves (the economy read off
    // the town's own record, a face for every seat of power) leave one more held receipt stale at the closeout. Still live.
    // 32 -> 29 (B1(i), CLOSE-7 BATCH; R24e (2), "the three counts are re-stated with their cause"): the 24 desert rows of the golden
    // corpus B1(i) moves, their withheld houses and what follows. Still live.
    expect(staleAtCloseout).toHaveLength(29);
    expect(staleWitness, 'no stale row was captured, so the refusal below proves nothing')
      .not.toBeNull();
    expect(() => assertPowerEconomyFreshness(
      staleWitness.held, staleWitness.economicState, staleWitness.tier,
    )).toThrow(/freshness invariant failed/i);

    // ANTI-VACUITY: with NO pin bag the same three sites still compare on every run.
    seam.assertCalls = 0;
    seam.countAsserts = true;
    try {
      runHeadless(rows[0], createPRNG(rows[0]._seed));
    } finally {
      seam.countAsserts = false;
    }
    expect(seam.assertCalls).toBe(3);
  }, 180_000);

  test('A4 — the golden is unmoved by construction, and a held bag does move it', () => {
    const rows = goldenCorpus();
    const manifest = JSON.parse(readFileSync(GOLDEN_MANIFEST, 'utf-8'));
    const stride = Math.max(1, Math.floor(rows.length / 40));
    const digestOf = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
    const moved = [];
    const diverged = [];
    let checked = 0;
    for (let index = 0; index < rows.length; index += stride) {
      const row = rows[index];
      const { _seed: seed, ...config } = row;
      checked += 1;
      const settlement = generateSettlementPipeline(config, null, { seed, customContent: {} });
      if (manifest[keyOf(row)] !== digestOf(settlement)) moved.push(keyOf(row));
      // ANTI-VACUITY, on ONE instrument: the same row through the same runner, once plain and
      // once with the DM's held bag. The identity above is a measurement only if this differs.
      const plain = baselineFor(row);
      const { held } = heldWithHalvedShare(plain);
      const pinned = throughTheMember(row, held);
      if (digestOf(pinned.settlement) !== digestOf(plain.settlement)) diverged.push(keyOf(row));
    }

    expect(checked).toBeGreaterThanOrEqual(40);
    expect(moved, 'the pin-aware guards moved generated output with no pin bag').toEqual([]);
    expect(diverged, 'a held, edited bag left the record identical').toHaveLength(checked);
  }, 180_000);

  test('A5 — no new stream, no new draw, and the later mint disappears', () => {
    const row = nonDesertCorpus()[0];
    const record = baselineFor(row);
    const mintSeed = `${row._seed}::generatePower::power-structure`;
    expect(mintSeeds.actualKeys, 'the recorder no longer stands over the real module')
      .toContain('createPRNG');
    expect(record.powerIntent.rngSeed, 'the power stream seed moved').toBe(mintSeed);

    /** Every mint the run takes, drained at each step boundary so the windows are separable. */
    const mintsByWindow = (held) => {
      const windows = new Map();
      mintSeeds.seeds = [];
      mintSeeds.on = true;
      try {
        const options = { onStep: (name) => { windows.set(name, mintSeeds.seeds.splice(0)); } };
        if (held) {
          Object.assign(options, {
            pins: { powerStructure: structuredClone(held) },
            onStrictViolation: () => {},
          });
        }
        runHeadless(row, createPRNG(row._seed), options);
        windows.set('after the last step', mintSeeds.seeds.splice(0));
      } finally {
        mintSeeds.on = false;
      }
      return windows;
    };
    const flat = (windows) => [...windows.values()].flat();

    const unpinned = mintsByWindow(null);
    const { held } = heldWithHalvedShare(record);
    const pinned = mintsByWindow(held);

    // WITH NO PIN BAG the seed is minted in BOTH windows: the producer's own projection and the
    // bounded closeout's replay of the very same intent.
    expect(unpinned.get('generatePower')).toContain(mintSeed);
    expect(unpinned.get('powerEconomyReconcilePass')).toContain(mintSeed);
    // ANTI-VACUITY: the recorder was live in the pinned run too, so the absence below is about
    // THIS seed and not about a recorder that stopped recording.
    expect(flat(pinned).length).toBeGreaterThan(0);
    // THE WHOLE-RUN ABSENCE: under a held structure the power stream is minted nowhere at all.
    expectPresentThenAbsent(
      flat(unpinned), flat(pinned), mintSeed,
      'A5: a held powerStructure mints the power stream nowhere in the whole run',
    );

    // AND NO NEW STREAM: the entropy census's two site counts are unmoved by this member.
    // 2026-12-01, POINT 128 (rulings 128-S3 and 128-S5, signed in advance on the condition shown by execution): 36 -> 35
    // and 47 -> 46, ONE cause: page truth U3 (a) (72efaa5fb) removed the one `createPRNG(` site in
    // src/domain/traditions/customFounding.js (a DM's rite no longer seeds a week off its id). Counted per file on the line
    // 08bbea4e7 against the branch: that file 1 -> 0, every other file equal. A fall, not a new stream.
    // 2026-12-22 (THE WHOLE COPY, DIAL 1): 35 -> 48 and 46 -> 67, counted per file. In the domain: the roll for a way of ruling
    // (seat/wayOfRuling.js 2) and what a maker does in the editor (editKit/ready/handful.js 1, townEdit/ 10 in eight files); outside
    // it: the name of a form (lib/formName.js 2), the crisis's people (2), the past before the government, the institutions'
    // step, the reconciliation and its step (1 each). Each seeds its own named stream; none is this member's.
    // 2026-12-24 (RANKS): 48 -> 49, townEdit/placesAnew.js 1, a goal of rank that is no longer so dealt again.
    expect(createPrngSites('src/domain')).toBe(49);
    // 2026-12-22 (the last merges, DIAL 1): 67 -> 69, src/domain unmoved: people/crisisPeople.js 2 -> 4, a crisis's person's hook drawn again where the
    // town tells it (RUN 3) and their one tie, both forked 'crisis-people' off the birth's own seed.
    // 2026-12-24 (PLACE; the owner's order 126): 69 -> 70, src/domain unmoved: lib/formPeople.js 1, the number of people of a pressed size, a chance of the page's own.
    // 2026-12-24 (the lanes joined): 70 -> 72, the domain's one above and generators/foodGenerator.js 1 (7277e8227d), the year's one harvest luck.
    expect(createPrngSites('src')).toBe(72);
  }, 180_000);

  test("A6 — the receipt stays the record's and the trace refresher is a measured no-op", () => {
    const rows = nonDesertCorpus();
    const receiptKept = [];
    const identicalWithoutRefresher = [];
    const threw = [];
    const refreshedAway = [];
    for (const row of rows) {
      const { held } = heldWithHalvedShare(baselineFor(row));
      const changed = { ...row, terrainOverride: 'desert' };
      try {
        const withRefresher = throughTheMember(changed, held);
        seam.skipRefresh = true;
        let without;
        try {
          without = throughTheMember(changed, held);
        } finally {
          seam.skipRefresh = false;
        }
        if (withRefresher.powerStructure?.economyInputFingerprint
          === held.economyInputFingerprint) receiptKept.push(row._seed);
        if (text(withRefresher) === text(without)) identicalWithoutRefresher.push(row._seed);
      } catch (error) {
        threw.push(`${row._seed}: ${error.message}`);
      }
      // ANTI-VACUITY: with NO pin bag the replay refreshes that receipt, so "it stayed the
      // record's" is a measurement rather than a field nothing ever writes.
      try {
        const control = withoutThePinChannel(changed, held);
        if (control.powerStructure?.economyInputFingerprint
          !== held.economyInputFingerprint) refreshedAway.push(row._seed);
      } catch { /* the roster assert refuses one row; it is counted by A1's own control */ }
    }

    expect(threw).toEqual([]);
    expect(receiptKept, "the held receipt was recomputed inside generation").toHaveLength(rows.length);
    expect(identicalWithoutRefresher, 'the trace refresher moved the record under a held structure')
      .toHaveLength(rows.length);
    // 36 of the 57: the desert world moves the fingerprint's own inputs in those rows, ten more
    // rows are refused outright by the roster assert, and the rest reach the same fingerprint by
    // arithmetic. What matters is that the replay DOES recompute this receipt when no pin is held.
    // (41 with one refusal before the urban band, 2026-10-01, ODQ §934.86; A1's control counts the same ten.)
    // 36 -> 37 at the druid rulings (2026-10-01, ODQ §934.86 addendum 2, J30–J33), measured.
    // 37 -> 21 at the window-end pin re-key (2026-11-04, REGISTERS seat): 37 -> 31 FOOD-1 -> 21 FOOD-2, traced by stage
    // in DOORS-4 with A3's same cause; the replay still recomputes the receipt when no pin is held.
    // 21 -> 28 (2026-11-06, LANDING-7 R-E12, A3's same stages): 22 X-46 car 1 U2 433289899; 26 X-46 car 3 90dc22f18;
    // 27 rung-1 pins 37b1e746d; 31 F2 272af44f3; 28 F6 6d84aa834.
    // 28 -> 29 (2026-11-06, LANDING-9-POWER, A3's same cause and row): R-H5 66b1407bd at lane H's step 18fd6b442,
    // thorp|germanic|coastal|port — the desert world's food reads Pressured, so the unpinned replay recomputes it.
    // 29 -> 28 (2026-11-07, FIX-FOOD-ISOLATION, A3's same cause and row, measured): town|germanic|forest|isolated.
    // 28 -> 29 (2026-11-15, the close of the tail round, TAIL-CLOSE-DOORS-4, A3's same cause, measured by this arm's own run
    // at the golden's tree 8c11f73ea): the unpinned replay recomputes one more receipt.
    // 29 -> 26 (B1(i), CLOSE-7 BATCH; R24e (2)): A3's same cause, the 24 desert golden rows B1(i) moves.
    expect(refreshedAway).toHaveLength(26);

    // ANTI-VACUITY (2): the refresher is not inert in general — skip it on an UNPINNED run and
    // the record moves, so the identity above is a property of the HELD path.
    const stride = rows.filter((_, index) => index % 6 === 0);
    const movedWhenSkipped = [];
    for (const row of stride) {
      const plain = text(runHeadless(row, createPRNG(row._seed)));
      seam.skipRefresh = true;
      let skipped;
      try {
        skipped = text(runHeadless(row, createPRNG(row._seed)));
      } finally {
        seam.skipRefresh = false;
      }
      if (plain !== skipped) movedWhenSkipped.push(row._seed);
    }
    expect(stride.length).toBeGreaterThanOrEqual(8);
    // MEASURED: it moves the record in 5 of these 10 rows — it re-keys a generatePower trace
    // only where the replay actually moved a faction identity. The claim here is that the seam
    // is LIVE, not that every row exercises it.
    expect(movedWhenSkipped.length, 'the refresher changes nothing even unpinned: the seam is inert')
      .toBeGreaterThan(0);
  }, 180_000);
});
