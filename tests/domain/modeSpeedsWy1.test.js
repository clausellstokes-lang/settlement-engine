/**
 * modeSpeedsWy1.test.js — FP WY-1, THE SCALE CHARTER (docs/DESIGN_FP_ARCHITECTURE.md §5
 * block WY-1; docs/DESIGN_FP_ARCH_WY.md §1a, §2a's frozen-digest datum row, §5 WY-1, §8).
 *
 * Absolute realm distance from the map's own km scale, the per-map band derivation and
 * the one mode-speed table, all DATA-GATED by `spatialDigest.kmScale`. The acceptance
 * cases A1-A7 of the lane brief are the describe titles below. The canonize lifecycle
 * arms (create at canonize, re-receive on the rebuild, the heal receipt, the persist
 * path and the undo ring) ride the store suite that drives the real canonize body:
 * tests/store/campaignWorldPulseSpatialCanon.test.js.
 */
import { describe, expect, it } from 'vitest';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  COST_UNITS_PER_MAP_UNIT,
  DEFAULT_KM_SCALE,
  KM_SCALE_REFUSALS,
  KM_SCALE_TUNING,
  MODES,
  MODE_SPEEDS,
  MODE_SPEED_TUNING,
  REACH_BANDS,
  admitKmScale,
  costUnitsPerMapUnit,
  creationKmScale,
  kmScaleForCanonize,
  modeSpeedOf,
  reachBandOf,
} from '../../src/domain/spatial/modeSpeeds.js';
import {
  MAX_HOP_WEEKS,
  activeKmScale,
  calibration,
  hopWeeks,
  pathCost,
  realmReach,
  scaleAdmission,
} from '../../src/domain/spatial/distanceRead.js';
import { buildSpatialDigest, COST_LAW_VERSION } from '../../src/domain/spatial/index.js';
import { COST_SCALE, DIST_SCALE } from '../../src/domain/spatial/spatialCost.js';
import { ensureWorldState } from '../../src/domain/worldPulse/worldState.js';
import { hydratePersistedWorldState } from '../../src/domain/worldPulse/worldStateHydration.js';
import { serializeWorldSnapshotPublic } from '../../src/domain/display/worldSnapshotPublic.js';
import { simulateCampaignWorldPulse } from '../../src/domain/worldPulse/index.js';
import { ensureRegionalGraph } from '../../src/domain/region/index.js';
import { codeOnly } from '../helpers/codeOnlySource.js';
import {
  makeGridPack,
  makeIsthmusPack,
  makeLakePack,
  placePortSettlements,
  placeSettlements,
} from '../fixtures/spatialPackFixtures.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const sha = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const SEASONS = [null, 'spring', 'summer', 'autumn', 'winter'];

/** FMG's own distance-scale slider bounds (public/map: distanceScaleInput min .01, max 20). */
const FMG_SCALE_RANGE = [0.01, 20];

/** The REAL digests: every one is built by the production builder over a fixture pack. */
function realGeometries() {
  const golden = makeGridPack({ cols: 24, rows: 18 });
  const small = makeGridPack({ cols: 18, rows: 14 });
  const ports = makeGridPack({ cols: 24, rows: 18 });
  const isthmus = makeIsthmusPack();
  const lake = makeLakePack({});
  return [
    { name: 'golden-24x18-8', input: { pack: golden, placements: placeSettlements(golden, 8) } },
    { name: 'grid-18x14-6', input: { pack: small, placements: placeSettlements(small, 6) } },
    { name: 'ports-24x18', input: { pack: ports, placements: placePortSettlements(ports, { nCoastal: 3, nRiver: 2, nInland: 3 }), seaLanes: true, seasonalRoads: true } },
    { name: 'isthmus', input: { ...isthmus, seaLanes: true } },
    { name: 'lake-4', input: { pack: lake, placements: placeSettlements(lake, 4), lakes: true } },
  ];
}

/** Every unordered pair of a digest's settlements, codepoint-sorted. */
function pairsOf(digest) {
  const ids = [...digest.settlementIds].map(String).sort();
  const out = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) out.push([ids[i], ids[j]]);
  return out;
}

/** The implied scale of a geometry: the one km scale at which the two reads coincide. */
function impliedScaleOf(input) {
  const scaled = buildSpatialDigest({ ...input, kmScale: 1 });
  return calibration(scaled).impliedKmScale;
}

describe('WY-1 A2 — the mode table: shape frozen, every speed a positive integer in km per week', () => {
  it('the closed mode set is J-D11(b)\'s own list, and the table carries exactly those rows', () => {
    expect(MODES).toEqual(['foot', 'cart', 'river', 'coastal', 'sea']);
    expect(Object.keys(MODE_SPEEDS)).toEqual([...MODES]);
    expect(Object.keys(MODE_SPEED_TUNING)).toEqual(['MODE_SPEEDS']);
    expect(Object.keys(KM_SCALE_TUNING)).toEqual(['DEFAULT_KM_SCALE']);
    expect(MODE_SPEEDS).toBe(MODE_SPEED_TUNING.MODE_SPEEDS);
    expect(DEFAULT_KM_SCALE).toBe(KM_SCALE_TUNING.DEFAULT_KM_SCALE);
    for (const table of [MODES, MODE_SPEEDS, MODE_SPEED_TUNING, KM_SCALE_TUNING, REACH_BANDS, KM_SCALE_REFUSALS]) {
      expect(Object.isFrozen(table)).toBe(true);
    }
  });

  it('every speed is a positive integer, and the default scale is a positive number', () => {
    for (const mode of MODES) {
      expect(Number.isInteger(MODE_SPEEDS[mode]), mode).toBe(true);
      expect(MODE_SPEEDS[mode], mode).toBeGreaterThan(0);
    }
    expect(DEFAULT_KM_SCALE).toBeGreaterThan(0);
    expect(admitKmScale(DEFAULT_KM_SCALE).kmScale).toBe(DEFAULT_KM_SCALE);
  });

  it('an unknown or absent mode reads on foot, the base denomination', () => {
    expect(modeSpeedOf('sea')).toBe(MODE_SPEEDS.sea);
    expect(modeSpeedOf('foot')).toBe(MODE_SPEEDS.foot);
    for (const odd of [undefined, null, 'hovercraft', 7, {}, 'toString', '__proto__']) {
      expect(modeSpeedOf(odd), String(odd)).toBe(MODE_SPEEDS.foot);
    }
  });

  it('the frozen cost law\'s distance unit is spatialCost\'s own two constants (the leaf may not import them)', () => {
    expect(COST_UNITS_PER_MAP_UNIT[COST_LAW_VERSION]).toBe(COST_SCALE * DIST_SCALE);
    expect(costUnitsPerMapUnit(COST_LAW_VERSION)).toBe(COST_SCALE * DIST_SCALE);
    expect(costUnitsPerMapUnit(undefined)).toBe(COST_SCALE * DIST_SCALE);
    // anchored: the known version above answers a number, so these nulls are refusals, not an empty table
    expect(costUnitsPerMapUnit(COST_LAW_VERSION + 1)).toBeNull();
    expect(costUnitsPerMapUnit('1')).toBeNull();
  });

  it('the leaf is import-pinned: its one import is the dependency-free interval table', () => {
    const source = readFileSync(join(ROOT, 'src/domain/spatial/modeSpeeds.js'), 'utf8');
    const imports = [...codeOnly(source).matchAll(/^\s*import\b[^;]*;/gm)].map((m) => m[0]);
    const specifiers = [...source.matchAll(/^\s*import\b[^'"]*['"]([^'"]+)['"]/gm)].map((m) => m[1]);
    expect(imports.length).toBe(1);
    expect(specifiers).toEqual(['../worldPulse/intervalWeeks.js']);
  });
});

describe('WY-1 A1 — the band derivation is total and monotone over the km scale; every band is reachable from real digests (the dead-band law)', () => {
  it('reachBandOf is total over every input and monotone in weeks', () => {
    for (const odd of [undefined, null, 'far', NaN, {}, [], Infinity]) {
      expect(REACH_BANDS, String(odd)).toContain(reachBandOf(odd));
    }
    expect(reachBandOf(NaN)).toBe('beyond_a_year');
    expect(reachBandOf(Infinity)).toBe('beyond_a_year');
    expect(reachBandOf(-Infinity)).toBe('within_a_week');
    const ladder = [-5, 0, 0.5, 1, 1.5, 4, 5, 13, 14, 52, 53, 1e6];
    const ranks = ladder.map((w) => REACH_BANDS.indexOf(reachBandOf(w)));
    for (let i = 1; i < ranks.length; i++) expect(ranks[i]).toBeGreaterThanOrEqual(ranks[i - 1]);
    expect(ladder.map(reachBandOf)).toEqual([
      'within_a_week', 'within_a_week', 'within_a_week', 'within_a_week',
      'within_a_month', 'within_a_month', 'within_a_season', 'within_a_season',
      'within_a_year', 'within_a_year', 'beyond_a_year', 'beyond_a_year',
    ]);
  });

  it('the spectrum and the reach band rise with the km scale and never fall, on every real digest', () => {
    const [lo, hi] = FMG_SCALE_RANGE;
    const steps = 40;
    for (const g of realGeometries()) {
      let prev = null;
      for (let k = 0; k <= steps; k++) {
        const kmScale = lo * (hi / lo) ** (k / steps);
        const reach = realmReach(buildSpatialDigest({ ...g.input, kmScale }));
        expect(reach.kmScale, g.name).toBe(kmScale);
        expect(reach.legs, g.name).toBeGreaterThan(0);
        if (prev) {
          for (const key of ['minWeeks', 'medianWeeks', 'maxWeeks', 'reachWeeks', 'clampedLegs']) {
            expect(reach[key], `${g.name} ${key} @${kmScale}`).toBeGreaterThanOrEqual(prev[key]);
          }
          expect(REACH_BANDS.indexOf(reach.band), `${g.name} @${kmScale}`).toBeGreaterThanOrEqual(REACH_BANDS.indexOf(prev.band));
        }
        prev = reach;
      }
    }
  });

  it('every reach band is reached by a real digest inside FMG\'s own scale range; the normalized arm leaves the year bands dead', () => {
    const [lo, hi] = FMG_SCALE_RANGE;
    const g = realGeometries()[0];
    const seen = new Set();
    for (let k = 0; k <= 60; k++) seen.add(realmReach(buildSpatialDigest({ ...g.input, kmScale: lo * (hi / lo) ** (k / 60) })).band);
    expect([...seen].sort()).toEqual([...REACH_BANDS].sort());
    // The dead-band hazard this law exists for, measured on the same map: the normalized
    // read spans a few weeks, so a band at a year or beyond refuses nothing there.
    const legacy = realmReach(buildSpatialDigest(g.input));
    expect(legacy.kmScale).toBeNull();
    expect(REACH_BANDS.indexOf(legacy.band)).toBeLessThan(REACH_BANDS.indexOf('within_a_year'));
    expect(legacy.clampedLegs).toBe(0);
  });

  it('the spectrum is total: a missing, empty or single-settlement digest reads an empty realm, never a throw', () => {
    for (const odd of [null, undefined, {}, { distanceMatrix: {} }]) {
      const reach = realmReach(/** @type {any} */ (odd));
      expect(reach.legs).toBe(0);
      expect(REACH_BANDS).toContain(reach.band);
    }
    const lone = makeGridPack({ cols: 8, rows: 6 });
    const solo = realmReach(buildSpatialDigest({ pack: lone, placements: placeSettlements(lone, 1), kmScale: 5 }));
    expect(solo.legs).toBe(0);
    expect(solo.band).toBe('within_a_week');
  });
});

describe('WY-1 A3 — the absolute read agrees with the hop-count read at the implied scale and diverges honestly elsewhere (law M: one position model)', () => {
  it('at the implied scale every leg, in every season, reads the same weeks as the normalized read — to the bit', () => {
    for (const g of realGeometries()) {
      const legacy = buildSpatialDigest(g.input);
      const implied = impliedScaleOf(g.input);
      const scaled = buildSpatialDigest({ ...g.input, kmScale: implied });
      // Non-vacuity: the implied scale is a real number and the scaled digest carries it, so the
      // agreement below compares the ABSOLUTE arm against the normalized one, never legacy with legacy.
      expect(Number.isFinite(implied) && implied > 0, g.name).toBe(true);
      expect(scaled.kmScale, g.name).toBe(implied);
      expect(calibration(scaled).kmScale, g.name).toBe(implied);
      expect(calibration(scaled).weeksPerCost, g.name).toBe(calibration(legacy).weeksPerCost);
      for (const [a, b] of pairsOf(legacy)) {
        for (const season of SEASONS) {
          expect(hopWeeks(scaled, a, b, season), `${g.name} ${a}>${b} ${season}`).toBe(hopWeeks(legacy, a, b, season));
        }
      }
    }
  });

  it('one geometry: the scaled digest differs from the unscaled one by the datum alone, and pathCost never moves', () => {
    for (const g of realGeometries()) {
      const legacy = buildSpatialDigest(g.input);
      const scaled = buildSpatialDigest({ ...g.input, kmScale: 7 });
      const { kmScale, ...rest } = scaled;
      expect(kmScale).toBe(7);
      expect(JSON.stringify(rest)).toBe(JSON.stringify(legacy));
      for (const [a, b] of pairsOf(legacy)) expect(pathCost(scaled, a, b)).toBe(pathCost(legacy, a, b));
    }
  });

  it('at another scale the weeks diverge by exactly the scale ratio, and the receipt names both constants', () => {
    const g = realGeometries()[0];
    const legacy = buildSpatialDigest(g.input);
    const implied = impliedScaleOf(g.input);
    const doubled = buildSpatialDigest({ ...g.input, kmScale: implied * 2 });
    const receipt = calibration(doubled);
    expect(receipt.kmScale).toBe(implied * 2);
    expect(receipt.impliedKmScale).toBe(implied);
    expect(receipt.normalizedWeeksPerCost).toBe(calibration(legacy).weeksPerCost);
    expect(receipt.weeksPerCost).toBe(calibration(legacy).weeksPerCost * 2);
    let diverged = 0;
    for (const [a, b] of pairsOf(legacy)) {
      const before = hopWeeks(legacy, a, b);
      const after = hopWeeks(doubled, a, b);
      if (after !== before) diverged += 1;
      expect(after).toBe(Math.min(MAX_HOP_WEEKS, Math.max(1, Math.round(pathCost(legacy, a, b) * receipt.weeksPerCost))));
    }
    expect(diverged).toBeGreaterThan(0);
    // The unscaled receipt keeps its exact pre-WY-1 shape: the scaled keys are drop-when-absent.
    expect(Object.keys(calibration(legacy))).toEqual([
      'weeksPerCost', 'medianPrimaryHopCost', 'primaryHopCount', 'diameterCost', 'diameterWeeks', 'anchorWeeks', 'floor', 'derived',
    ]);
  });

  it('the read is ABSOLUTE: two maps at one declared scale price a km the same, whatever their median hop', () => {
    const [grid, small] = realGeometries();
    const a = buildSpatialDigest({ ...grid.input, kmScale: 4 });
    const b = buildSpatialDigest({ ...small.input, kmScale: 4 });
    // anchored: both medians are read off real builds one line below, so a differing pair is measured, not assumed
    expect(calibration(a).medianPrimaryHopCost).not.toBe(calibration(b).medianPrimaryHopCost);
    const perCost = 4 / (COST_UNITS_PER_MAP_UNIT[1] * MODE_SPEEDS.foot);
    for (const d of [a, b]) expect(calibration(d).weeksPerCost).toBeCloseTo(perCost, 15);
  });

  it('law M binds in every denomination: the one floor and the one cap hold at a tiny and a huge scale', () => {
    const g = realGeometries()[0];
    const tiny = buildSpatialDigest({ ...g.input, kmScale: 1e-6 });
    const huge = buildSpatialDigest({ ...g.input, kmScale: 1e6 });
    for (const [a, b] of pairsOf(tiny)) {
      expect(hopWeeks(tiny, a, b)).toBe(1);
      expect(hopWeeks(huge, a, b)).toBe(MAX_HOP_WEEKS);
    }
    expect(hopWeeks(tiny, 's000', 's000')).toBe(0);
    const reach = realmReach(huge);
    expect(reach.clampedLegs).toBe(reach.legs);
    expect(reach.band).toBe('beyond_a_year');
  });

  it('a named mode reads its own row on a scaled world; on an unscaled world the mode is ignored', () => {
    const g = realGeometries()[0];
    const legacy = buildSpatialDigest(g.input);
    const scaled = buildSpatialDigest({ ...g.input, kmScale: 12 });
    let slower = 0;
    for (const [a, b] of pairsOf(legacy)) {
      for (const mode of MODES) expect(hopWeeks(legacy, a, b, null, mode)).toBe(hopWeeks(legacy, a, b));
      const foot = hopWeeks(scaled, a, b);
      expect(hopWeeks(scaled, a, b, null, 'foot')).toBe(foot);
      expect(hopWeeks(scaled, a, b, null, 'hovercraft')).toBe(foot);
      expect(hopWeeks(scaled, a, b, null, 'sea')).toBeLessThanOrEqual(foot);
      if (hopWeeks(scaled, a, b, null, 'cart') > foot) slower += 1;
    }
    expect(slower).toBeGreaterThan(0);
  });
});

describe('WY-1 A4 — the datum\'s domain lifecycle: create · read · persist · import heal · veil', () => {
  const g = () => realGeometries()[0];

  it('CREATE: the builder stamps an admitted scale as the LAST key, and nothing else', () => {
    const digest = buildSpatialDigest({ ...g().input, kmScale: 5 });
    expect(Object.keys(digest).at(-1)).toBe('kmScale');
    expect(digest.kmScale).toBe(5);
    for (const refused of [undefined, null, 'far', -1, 0, NaN, Infinity, {}]) {
      const plain = buildSpatialDigest({ ...g().input, kmScale: refused });
      // anchored: the admitted build two lines up carries the key, so this absence is the refusal
      expect(plain).not.toHaveProperty('kmScale');
    }
  });

  it('READ: the scale gate admits a finite positive datum and refuses every other shape with a typed reason', () => {
    const base = buildSpatialDigest(g().input);
    expect(scaleAdmission(buildSpatialDigest({ ...g().input, kmScale: 5 }))).toEqual({ kmScale: 5, refusal: null });
    expect(scaleAdmission(base)).toEqual({ kmScale: null, refusal: null });
    const cases = [['far', 'not_a_number'], [-3, 'not_positive'], [0, 'not_positive'], [NaN, 'not_finite'], [Infinity, 'not_finite'], [{ km: 3 }, 'not_a_number']];
    for (const [raw, refusal] of cases) {
      expect(scaleAdmission({ ...base, kmScale: raw }), String(raw)).toEqual({ kmScale: null, refusal });
      expect(KM_SCALE_REFUSALS).toContain(refusal);
    }
    expect(scaleAdmission({ ...base, kmScale: 3, costLawVersion: 99 })).toEqual({ kmScale: null, refusal: 'unknown_cost_law' });
    expect(activeKmScale(null)).toBeNull();
  });

  it('PERSIST: the hot normalizer, a JSON round trip and the cold hydration all carry the datum untouched', () => {
    const digest = buildSpatialDigest({ ...g().input, kmScale: 5 });
    const world = { rngSeed: 'wy1-persist', tick: 3, spatialCanonVersion: 2, spatialDigest: digest };
    const hot = ensureWorldState(world, {});
    expect(hot.spatialDigest.kmScale).toBe(5);
    const saved = JSON.parse(JSON.stringify(hot));
    expect(saved.spatialDigest.kmScale).toBe(5);
    const loaded = hydratePersistedWorldState(saved, {});
    expect(loaded.spatialDigest.kmScale).toBe(5);
    expect(activeKmScale(loaded.spatialDigest)).toBe(5);
    expect(realmReach(loaded.spatialDigest)).toEqual(realmReach(digest));
  });

  it('IMPORT: a datum that is not a scale reads ABSENT through the gate, with its receipt, and prices exactly the legacy weeks', () => {
    const legacy = buildSpatialDigest(g().input);
    for (const [raw, refusal] of [['far', 'not_a_number'], [-2, 'not_positive'], [null, null]]) {
      const imported = hydratePersistedWorldState(
        JSON.parse(JSON.stringify({ rngSeed: 'wy1-import', tick: 1, spatialCanonVersion: 1, spatialDigest: { ...legacy, kmScale: raw } })),
        {},
      );
      expect(scaleAdmission(imported.spatialDigest), String(raw)).toEqual({ kmScale: null, refusal });
      expect(calibration(imported.spatialDigest)).toEqual(calibration(legacy));
      for (const [a, b] of pairsOf(legacy)) expect(hopWeeks(imported.spatialDigest, a, b)).toBe(hopWeeks(legacy, a, b));
    }
    // The re-canonize heals the stored bytes for good, with the receipt naming the refusal.
    expect(kmScaleForCanonize({ priorDigest: { ...legacy, kmScale: 'far' }, supplied: 9 })).toEqual({
      kmScale: null,
      receipt: { kind: 'kmScale_healed_to_absent', from: 'prior_digest', refusal: 'not_a_number', rawType: 'string' },
    });
  });

  it('VEIL: the public world snapshot of a scaled world is byte-identical to the unscaled world\'s', () => {
    const graph = ensureRegionalGraph();
    const scaledWs = ensureWorldState({ rngSeed: 'wy1-veil', tick: 2, spatialCanonVersion: 1, spatialDigest: buildSpatialDigest({ ...g().input, kmScale: 5 }) }, {});
    const plainWs = ensureWorldState({ rngSeed: 'wy1-veil', tick: 2, spatialCanonVersion: 1, spatialDigest: buildSpatialDigest(g().input) }, {});
    const scaledPublic = JSON.stringify(serializeWorldSnapshotPublic(scaledWs, graph, []));
    expect(scaledPublic).toBe(JSON.stringify(serializeWorldSnapshotPublic(plainWs, graph, [])));
    // anchored: the scaled worldState two lines up carries the datum, so its absence here is the veil holding
    expect(scaledPublic).not.toMatch(/kmScale/);
    expect(JSON.stringify(scaledWs)).toMatch(/"kmScale":5/);
  });

  it('the canonize rule: first canonize stamps the supply, a re-canonize re-receives the prior digest and never mints', () => {
    expect(kmScaleForCanonize({ priorDigest: undefined, supplied: 4 })).toEqual({ kmScale: 4, receipt: null });
    expect(kmScaleForCanonize({ priorDigest: undefined, supplied: undefined })).toEqual({ kmScale: null, receipt: null });
    expect(kmScaleForCanonize({ priorDigest: { kmScale: 6 }, supplied: 4 })).toEqual({ kmScale: 6, receipt: null });
    expect(kmScaleForCanonize({ priorDigest: {}, supplied: 4 })).toEqual({ kmScale: null, receipt: null });
    expect(kmScaleForCanonize({ priorDigest: null, supplied: -1 })).toEqual({
      kmScale: null,
      receipt: { kind: 'kmScale_healed_to_absent', from: 'supplied', refusal: 'not_positive', rawType: 'number' },
    });
    expect(kmScaleForCanonize(null)).toEqual({ kmScale: null, receipt: null });
    expect(creationKmScale(undefined)).toBe(DEFAULT_KM_SCALE);
    expect(creationKmScale('3km')).toBe(DEFAULT_KM_SCALE);
    expect(creationKmScale(2.5)).toBe(2.5);
  });
});

/* ── A5: the hash arm ───────────────────────────────────────────────────────────────── */

const NOW = '2026-01-01T00:00:00.000Z';
const IDS = ['a', 'b', 'c', 'd'];
const GRAIN = 'Bulk grain and foodstuffs';
const deity = (ref, name, align, law, rank) => ({ _deityRef: ref, name, alignmentAxis: align, lawAxis: law, rankAxis: rank });
const DAWN = deity('custom:wy1_dawn', 'Dawnfather', 'good', 'lawful', 'major');
const MAW = deity('custom:wy1_maw', 'The Maw', 'evil', 'chaotic', 'major');

/** The golden map's frozen digest re-keyed to the campaign's four nodes. */
function hashArmDigest(kmScale) {
  const pack = makeGridPack({ cols: 24, rows: 18 });
  const placements = placeSettlements(pack, IDS.length).map((p, i) => ({ id: IDS[i], cellId: p.cellId }));
  return buildSpatialDigest({ pack, placements, ...(kmScale === undefined ? {} : { kmScale }) });
}

function hashArmSave(id, name, patron, { exports = [], imports = [], conditions = [] } = {}) {
  return {
    id, name, phase: 'canon',
    settlement: {
      name, tier: 'town', population: 1600,
      config: { tradeRouteAccess: 'road', priorityEconomy: 25, priorityMilitary: 30, primaryDeityRef: patron._deityRef, primaryDeitySnapshot: patron },
      institutions: [],
      economicState: { primaryExports: exports, primaryImports: imports },
      powerStructure: { publicLegitimacy: { score: 34, label: 'Contested' }, factions: [{ faction: 'Merchant League', category: 'economy', power: 55 }], conflicts: [] },
      npcs: [{ id: `reeve_${id}`, name: `Reeve ${name}`, importance: 'key' }],
      activeConditions: conditions,
    },
    campaignState: { phase: 'canon', eventLog: [], locks: {} },
  };
}

/** Four weekly pulses of a famine propagating along grain channels; returns every pulse record. */
function pulseRecords(digest) {
  let saves = [
    hashArmSave('a', 'Ashford', DAWN, { exports: [GRAIN], conditions: [{ archetype: 'regional_import_shortage', severity: 0.7 }] }),
    hashArmSave('b', 'Briarwatch', MAW, { imports: [GRAIN] }),
    hashArmSave('c', 'Crownhold', DAWN, { imports: [GRAIN] }),
    hashArmSave('d', 'Deepmoor', MAW, { imports: [GRAIN] }),
  ];
  let campaign = {
    id: 'wy1-hash', name: 'Scale Charter', settlementIds: [...IDS],
    worldState: {
      rngSeed: 'wy1-hash-arm', tick: 1,
      simulationRules: { religionDynamicsEnabled: true, warLayerEnabled: true, propagationMode: 'first_order' },
      stressors: [{ id: 'world_stressor.famine.a', type: 'famine', severity: 0.9, affectedSettlementIds: ['a'], age: 3 }],
      spatialCanonVersion: 1,
      spatialDigest: digest,
    },
    regionalGraph: ensureRegionalGraph({
      edges: [
        { id: 'edge.a.b', from: 'a', to: 'b', relationshipType: 'trade_partner' },
        { id: 'edge.b.c', from: 'b', to: 'c', relationshipType: 'trade_partner' },
        { id: 'edge.a.d', from: 'a', to: 'd', relationshipType: 'trade_partner' },
      ],
      channels: ['b', 'c', 'd'].map((to) => ({ id: `ch.a.${to}`, type: 'trade_dependency', from: 'a', to, goods: [{ id: 'grain', label: GRAIN }], strength: 0.7, status: 'confirmed' })),
    }, { now: NOW }), // the fixed clock: the graph's provenance stamps are otherwise wall-clock
    wizardNews: { currentTick: 1, entries: [] },
  };
  const records = [];
  for (let t = 0; t < 4; t++) {
    const r = simulateCampaignWorldPulse({ campaign, saves, interval: 'one_week', now: NOW });
    records.push({ worldState: r.worldState, regionalGraph: r.regionalGraph, settlementUpdates: r.settlementUpdates });
    const updates = new Map((r.settlementUpdates || []).map((u) => [String(u.saveId), u.settlement]));
    saves = saves.map((s) => (updates.has(s.id) ? { ...s, settlement: updates.get(s.id) } : s));
    campaign = { ...campaign, worldState: r.worldState, regionalGraph: r.regionalGraph || campaign.regionalGraph };
  }
  return records;
}

/** The simulated outcome with the digest itself set aside, so only what the pulse DID is compared. */
const outcomeOf = (records) => records.map(({ worldState, ...rest }) => {
  const { spatialDigest, ...world } = worldState || {};
  return { ...rest, worldState: world };
});

// Recorded at ⟨BASE⟩ 3f05e36e0 with the base sources, BEFORE WY-1 existed: the digest is the
// committed keystone golden (tests/fixtures/spatial-digest-golden.json), the pulse records are
// this harness's four ticks. An absent datum must reproduce both, byte for byte.
const BASE_DIGEST_HASH = '3ddda43a3ff1421c339a4b1922cb0b48895083c6c824f8f246e89871dad59c2c';
// 2026-10-02 (the Voice Program wave 1, ODQ §934.88: the Herald speaks in deeds): 9dfb641e... -> 0937c69d..., TEXT ONLY,
// leaf-diffed against 8a6f6b9d3: every moved leaf is a headline, summary, applied headline or population-history
// reason; no id, tick or number moved. An absent datum still reproduces the base's facts byte for byte.
// 2026-11-06 (LANDING-7 lane E): 0937c69d... -> 865193cf..., ONE ID FAMILY: git bisect 433289899..1f2a8504e^ on this arm,
// first bad bc2a64000 (LANDING-5, record rung1-27: stressorsCore.js :: residualOutcome's id carries its tick,
// `world_outcome.residual.<tick>.<stressor>.<target>`); that commit's only source change is the id template. Green at
// 433289899 (the bands did not move it); unmoved from bc2a64000 to the landing tip. Still no datum: the absent arm holds.
// 2026-11-07 (LANDING-R2 seat C2, the pool census composed; ODQ §934.105): 865193cf... -> 5b6a1e51..., ONE cause: census-2c
// unit 3a (38d1b4c05, HOOK_ESCALATION declared: refused escalation lines take their twins in place). Measured by this
// arm's hash on git-archive trees: the census lineage moves 0937c69d (merge base bf263a78d) -> 219773db (census tip
// e36e4916f) at exactly that commit (change-point search over census-1b's first parent, into census-2 through the merge
// 2b31f33f3); at the composed tip with 38d1b4c05's src reverse-applied the arm reads 865193cf, rung 1's value, so the two
// lineages' moves compose with no interaction. Still no datum: the absent arm holds.
// 2026-11-09 (STYLE-2 SW-4, ruling A7, the clock stages in plain words): 5b6a1e51... -> d798e730..., TEXT ONLY, leaf-diffed
// against the parent a7bc2e4ce: 12 leaves, all one pulse-summary string — the legitimacy clock's stage 2 "A rival faction
// publicly questions the governing faction." -> "A rival power publicly questions the ruling power." No id, tick or number moved.
// 2026-11-09 (SW-11 PULSE-CARD, STYLE-RULINGS-2 C1, UNSIGNED for STYLE-2-MERGE): 5b6a1e51... -> d8118b6a..., TEXT ONLY,
// leaf-diffed against 2053a809c: 28,711 leaves on both sides, the same paths, 252 moved, every one a string (summary 79,
// reasons 75, gates 61, reason 26, headline 7, postureReasons 4) — the A1 rows' named sentences (deityStanceLane,
// religiousContest, the relationship rules, warHomeCosts). No id, tick or number moved. Still no datum: the absent arm holds.
// STYLE-2-MERGE at the SW-11 merge (2026-11-09): the two lanes' text-only moves composed (SW-4's clock stage and SW-11's A1 sentences);
// the hash re-measured at the merged tree: d798e730... / d8118b6a... -> b709ee7a... (each lane leaf-diffed TEXT ONLY on its own base).
// 2026-11-09 (STYLE-2 C2, lane SW-12 PULSE-LINES): 5b6a1e51... -> b716843d..., ONE cause, TEXT ONLY: stressorsCore.js ::
// residualOutcome (the residual headline and summary in plain words; the two pills that restated them struck).
// Leaf-diffed against 2053a809c: 70 string leaves and 56 array-tail keys where a struck reason shortened a list; no id,
// tick or number moved. tradeWar.js and causeLifecycle.js (the lane's other causes) leave this arm byte-identical.
// Still no datum: the absent arm holds.
// 2026-11-09 (STYLE-2 C2, lane SW-12, the next cause): b716843d... -> a55e7cd3..., ONE cause, TEXT ONLY: stressors.js (the
// birth summary by type, its pressure fallback, the escalation summary and its evidence reasons, the recovery receipt in
// words). Leaf-diffed against the parent: 110 string leaves and 35 array-tail keys; no id, tick or number moved.
// 2026-11-09 (STYLE-2 C2, lane SW-12's second seat): a55e7cd3... -> 12ac14ad..., ONE cause, TEXT ONLY: populationDynamics.js
// (the population summary as people gained or lost, four vantages; the strain receipt in plain clauses; the interval and
// migration-mode machinery struck). Leaf-diffed against the parent in a clean worktree: 78 string leaves and 39 array-tail
// keys (the struck interval line); no id, tick, number or rumour seed moved. The strain receipt is seeded by the town, never
// the tick, because a drift outcome's reasons are the metronome key (worldPulseFeedCuration.js :: isMetronomeRepeat): a
// tick-seeded first draft added two hidden rumour seeds here and was refused by this arm. Still no datum: the absent arm holds.
// 2026-11-09 (STYLE-2 C2, lane SW-12's second seat, the next cause): 12ac14ad... -> 1123201b..., ONE cause, TEXT ONLY:
// factionCompetition.js (the power-action summary per kind, the challenge and institution receipts in words; the rule-text
// receipt struck). Leaf-diffed against the parent in a clean worktree: 121 string leaves and 25 array-tail keys; no id, tick,
// number or rumour seed moved. Still no datum: the absent arm holds.
// 2026-11-09 (STYLE-2 C2, lane SW-12's second seat, the next cause): 1123201b... -> ed80ff1d..., ONE cause, TEXT ONLY:
// candidateEvents.js (the organic pressure gate's rule text struck from the condition receipts). Leaf-diffed against the
// parent in a clean worktree: 0 string leaves and 171 array-tail keys (the struck line); no id, tick, number or rumour
// seed moved. occupation.js, warDeployment.js, feasibilityGate.js and realmEvents.js leave this arm byte-identical.
// 2026-11-09 (STYLE-2 C2, lane SW-12's second seat, A2·74): ed80ff1d... -> 146027f8..., ONE cause, TEXT ONLY: the organic
// pressure condition's reasons read through stressors.js :: readerPressureReasons (evidence only). Leaf-diffed against the
// parent in a clean worktree: 64 string leaves (reasons and the roll explanations' gate lines that copy them) and 120
// array-tail keys (phrases with no reader sentence, dropped); no id, tick, number or rumour seed moved. warRecordMode.js and
// mobilizationReactions.js leave this arm byte-identical.
// 2026-11-09 (STYLE-2 C2, lane SW-12's third seat, A2·183): 146027f8... -> 60470ac9..., ONE cause, TEXT ONLY: flows.js (the
// trade-scarcity receipts in plain words). Leaf-diffed against the parent 53d6cc3a0 in a clean worktree: 88 string leaves
// (the two reasons and the roll explanations' gate lines that copy them); 0 keys added or lost; no id, tick, number or
// rumour seed moved. stressorGates.js, deploymentReturn.js, resourceTaxonomy.js, institutionLifecycle.js,
// moralInstitutionPressure.js and relationshipHierarchy.js leave this arm byte-identical.
// 2026-11-09 (STYLE-2 C2, lane SW-12's third seat, §6l): 60470ac9... -> bd7c4e79..., ONE cause, TEXT ONLY: stressors.js ::
// readerPressureReasons (an active condition said in its own words, three orders seeded by the place and the conditions).
// Leaf-diffed against the parent c3a5ee49d in a clean worktree: 61 string leaves (the roll explanations' gate lines and the
// reasons that copy "Regional import shortage already burdens the settlement."); 0 keys added or lost; no id, tick, number
// or rumour seed moved. Still no datum: the absent arm holds.
// STYLE-2-MERGE-2 at the SW-12 merge (2026-11-09): the two lines' text-only moves composed (the integration side's
// b709ee7a... and SW-12's bd7c4e79..., each leaf-diffed TEXT ONLY on its own base); the hash re-measured at the merged tree:
// b709ee7a... / bd7c4e79... -> aabbf48b...
// 2026-11-09 (STYLE-2-PULSE-FOLLOWUP, A2·169–170, ruling C2): 5b6a1e51... -> 95f4af4f..., TEXT ONLY, one cause: npcAgency's
// candidate reasons in plain words (eventProse.js :: npcCandidateReasons). Leaf-diffed in a clean worktree at bd07005b9 (the parent d4e8d0487 reads the same hash) — in a
// word: 152 string leaves moved (88 reasons, 64 gate reasons), 0 non-string, 0 keys added or lost; no id, tick
// or number moved. Still no datum: the absent arm holds.
// STYLE-2-MERGE-3 at the PULSE-FOLLOW-UP merge (2026-11-09, point 20): the two lines' text-only moves composed (the integration
// side's aabbf48b... and PULSE-FOLLOW-UP's 95f4af4f..., each leaf-diffed TEXT ONLY on its own base); the hash re-measured at the
// merged tree: aabbf48b... / 95f4af4f... -> 5b023789...
// 2026-11-09 (STYLE-2 SW-8 RENAME-POWERS, the owner's map, Part B4): 5b6a1e51... -> bce07bf5..., ONE cause, TEXT ONLY:
// C5 e1a550158 (the world pulse's words). Bisected over the lane bd07005b9..e63c6aae6: unmoved through 417ca5cbe, moved
// at e1a550158, unmoved after. Leaf-diffed 417ca5cbe -> e1a550158: 15 leaves, all strings — "Factions with the power to
// move: …" -> "Powers strong enough to move: …" (x9), the label "Faction challenge" -> "Challenge to the rulers" (x3), its
// reason line (x3); no id, tick or number moved. Still no datum: the absent arm holds.
// STYLE-2-MERGE-4 at the SW-8 RENAME-POWERS merge (2026-11-10, point 24): the two lines' text-only moves composed (the
// integration side's 5b023789... and SW-8's bce07bf5..., each leaf-diffed TEXT ONLY on its own base); the hash re-measured at
// the merged tree: 5b023789... / bce07bf5... -> f94c5ff6...
// STYLE-2-MERGE-9 at the VISIBLE-BUGS merge (2026-11-12, point 44, merge a390ef97b): RE-KEYED BY IDENTITY at the merged tree,
// f94c5ff6... -> 936751d9..., ONE cause, TEXT ONLY: the lane's component (B), VISIBLE-BUGS 3b 5aabf82c0 + 6dbf92bff (the deed
// body gives the aim as that deed's reason). Leaf-diffed f72262c68 -> the merge over this arm's four records: 29,345 leaves
// each side, 44 moved, all strings, every one a summary whose old value held "is out to" (pulseHistory selected/consequence/
// impactDigest summaries 12 each, proposals[].summary and .outcome.summary 4 each); no id, tick or number moved; components
// (A) and (C) reach no line of these four records. Still no datum: the absent arm holds.
// TAIL-CONTENT-CLOSE-1 (2026-11-15, cure 1: the trade fact names the market's stalls only where a market stands):
// RE-KEYED BY IDENTITY, 936751d9... -> b93562fb..., ONE cause, TEXT ONLY. Leaf-diffed at the base bb75314d6 -> the cure over
// this arm's four records: 28,265 leaves, 9 moved, all strings, every one the trade condition's summary for Ashford (which
// holds no market): "…and its market stalls stand half empty." -> "…and its traders have little to sell." (pulseHistory
// selected/consequence/impactDigest summaries 3 each); no id, tick, number or key moved. Still no datum: the absent arm holds.
// 2026-12-22, THE WHOLE COPY (DIAL 1): RE-KEYED BY IDENTITY, b93562fb... -> cf9cb704..., TEXT ONLY. The four records leaf-diffed at the last close e74a9cce6d
// (which reproduces b93562fb...) -> here: every moved leaf is a sentence (an article before a power's name, "the Merchant League"; the reason a creed is
// not trusted, said anew; one British spelling); no id, tick, number or key moved. Still no datum: the absent arm holds.
// 2026-12-23, THE ONE RECORDING (DIAL 3): RE-KEYED BY IDENTITY, cf9cb704... -> 877f5c02..., TEXT ONLY, the spelling of every pool at its source
// (ea521f2beb). Leaf-diffed at e74a9cce6d -> here: 225 string leaves of 28,265, the sentences named above and "neighbour",
// "favourable", "rumours"; no id, tick, number, length or key moved. Still no datum: the absent arm holds.
// 2026-12-26, THE LANES JOINED: RE-KEYED BY IDENTITY, 877f5c02... -> afc87b99..., TEXT ONLY, one sentence. Leaf-diffed at e604dbd5d4 (which reproduces 877f5c02...) -> here: 10 string leaves
// of 28,265, every one "Deepmoor's granaries are running low, and bread has gone dear." -> "... and food has gone dear."; no id, tick, number, length or key moved.
const BASE_PULSE_HASH = 'afc87b999d342c831610a4c124531c6cd6ec8dfedc4235d27f2386c894bd66b3';

describe('WY-1 A5 — dark by ABSENT DATA: the digest and the pulse record are byte-identical to the base', () => {
  it('ABSENT or refused datum: the golden digest hashes to the base, whatever refused shape was supplied', () => {
    const pack = makeGridPack({ cols: 24, rows: 18 });
    const placements = placeSettlements(pack, 8);
    for (const kmScale of [undefined, null, 'far', -1, 0, NaN, Infinity]) {
      expect(sha(buildSpatialDigest({ pack, placements, ...(kmScale === undefined ? {} : { kmScale }) })), String(kmScale)).toBe(BASE_DIGEST_HASH);
    }
  });

  it('ABSENT datum: four pulse records hash to the base', () => {
    expect(sha(pulseRecords(hashArmDigest(undefined)))).toBe(BASE_PULSE_HASH);
  }, 60_000);

  it('PRESENT datum: the digest carries it and the pulse OUTCOME moves (the arm the base sources must fail)', () => {
    const plain = hashArmDigest(undefined);
    const scaled = hashArmDigest(calibration(hashArmDigest(1)).impliedKmScale * 6);
    expect(scaled.kmScale).toBeGreaterThan(0);
    const before = outcomeOf(pulseRecords(plain));
    const after = outcomeOf(pulseRecords(scaled));
    // anchored: the scaled digest carries its datum (asserted above), so an unmoved outcome would be the datum ignored
    expect(sha(after)).not.toBe(sha(before));
  }, 60_000);
});

describe('WY-1 A6 — the port program\'s flag is not read by any WY-1 code (a token scan)', () => {
  const WY1_FILES = [
    'src/domain/spatial/modeSpeeds.js',
    'src/domain/spatial/distanceRead.js',
    'src/domain/spatial/spatialDigest.js',
    'src/store/campaignSpatialCanonize.js',
  ];
  const FLAG_RE = /\bportOpportunityEnabled\b/;

  it('no WY-1 file names the flag in executable code', () => {
    const hits = WY1_FILES.filter((rel) => FLAG_RE.test(codeOnly(readFileSync(join(ROOT, rel), 'utf8'))));
    expect(hits).toEqual([]);
    // anchored: the planted read below is found by the same scan, so the empty list is not a blind scanner
    expect(FLAG_RE.test(codeOnly('const lit = rules.portOpportunityEnabled === true;'))).toBe(true);
    expect(FLAG_RE.test(codeOnly('// portOpportunityEnabled stays the port program\'s flag'))).toBe(false);
  });
});

describe('WY-1 A7 — the DRAFT tuning rows exist, unsigned, with every leaf united', () => {
  it('both tables carry a draft row whose unit map covers every leaf', () => {
    const register = JSON.parse(readFileSync(join(ROOT, 'tests/lint/.tuning-register.json'), 'utf8'));
    // The register has been at v1 since the owner's record of 2026-11-06 (Register VII, ODQ
    // §934.105); the claim here is about THESE rows: no signature names them.
    const signedIds = (register.signatures ?? []).flatMap((entry) => entry.ids);
    // The liveness anchor is a signed id that travels the same path (Register VII's DENSITY_BANDS,
    // signed at v1): the exclusion below cannot pass on an empty or drifted signatures[].
    const ANCHOR = 'src/domain/density/densityBands.js#DENSITY_BANDS';
    expectAbsentWithAnchor(signedIds, 'src/domain/spatial/modeSpeeds.js#MODE_SPEED_TUNING', ANCHOR, 'WY-1 A7');
    expectAbsentWithAnchor(signedIds, 'src/domain/spatial/modeSpeeds.js#KM_SCALE_TUNING', ANCHOR, 'WY-1 A7');
    const mode = register.tables['src/domain/spatial/modeSpeeds.js#MODE_SPEED_TUNING'];
    const scale = register.tables['src/domain/spatial/modeSpeeds.js#KM_SCALE_TUNING'];
    for (const row of [mode, scale]) {
      expect(row.status).toBe('draft');
      expect(row.signedAt).toBeNull();
    }
    expect(Object.keys(mode.unit)).toEqual(MODES.map((m) => `MODE_SPEEDS.${m}`));
    expect(Object.keys(scale.unit)).toEqual(['DEFAULT_KM_SCALE']);
  });
});
