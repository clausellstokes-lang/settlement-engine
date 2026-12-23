import { describe, expect, test } from 'vitest';
import {
  chmodSync, mkdtempSync, rmSync, symlinkSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { run } from '../../scripts/check-observed-shape-readers.mjs';
import {
  assertBaselineRow,
  BASELINE_SCHEMA,
  parseLeafBaselineIdentity,
  RETIRED_BANKED_EXPLAINED_WRITER_BASELINE_SCHEMA,
  RETIRED_CORPUS_COVERAGE_BASELINE_SCHEMA,
  RETIRED_EPOCH_DARK_CORPUS_BASELINE_SCHEMA,
  RETIRED_PROSE_REGEN_BASELINE_SCHEMA,
  RETIRED_TREASURY_ADMISSION_BASELINE_SCHEMA,
  RETIRED_GENESIS_TIES_BASELINE_SCHEMA,
  RETIRED_DEAD_DEPENDENCY_BASELINE_SCHEMA,
  RETIRED_PRESET_LIGHT_BASELINE_SCHEMA,
  RETIRED_STABLE_CORE_BASELINE_SCHEMA,
  RETIRED_COMPANION_GATE_BASELINE_SCHEMA,
  RETIRED_STRESS_TOPOLOGY_BASELINE_SCHEMA,
  RETIRED_LINEAGE_REANCHOR_BASELINE_SCHEMA,
  RETIRED_EXEMPTION_RETIREMENT_BASELINE_SCHEMA,
  RETIRED_BANK_FENCE_BASELINE_SCHEMA,
  RETIRED_RELATIONSHIPS_MOUNT_BASELINE_SCHEMA,
  RETIRED_DOMAIN_READER_BASELINE_SCHEMA,
  RETIRED_EDIT_MODE_READERS_BASELINE_SCHEMA,
  RETIRED_CORPUS_REDEAL_BASELINE_SCHEMA,
  RETIRED_ADVISORY_LOCKFILE_BASELINE_SCHEMA,
  RETIRED_FED_WORLD_BASELINE_SCHEMA,
  RETIRED_WINDOW_RUNG1_BASELINE_SCHEMA,
  RETIRED_TIER_COVERAGE_BASELINE_SCHEMA,
  RETIRED_MIGRATION_DIRECTION_BASELINE_SCHEMA,
  RETIRED_PEOPLE_CAST_BASELINE_SCHEMA,
  RETIRED_PEOPLE_LANDING_BASELINE_SCHEMA,
  RETIRED_CAR_MERGE_BASELINE_SCHEMA,
  RETIRED_WAVE_W2_BASELINE_SCHEMA,
  RETIRED_WAVE_FOOD_BASELINE_SCHEMA,
  RETIRED_WAVE_VEIL_BASELINE_SCHEMA,
  RETIRED_TRAIN_CAR1_BASELINE_SCHEMA,
  RETIRED_TRAIN_CAR2_BASELINE_SCHEMA,
  RETIRED_TRAIN_CAR3_BASELINE_SCHEMA,
  RETIRED_TRAIN_CAR4_BASELINE_SCHEMA,
  RETIRED_PUBLIC_PROSE_BASELINE_SCHEMA,
  RETIRED_PLAYED_WORLDS_BASELINE_SCHEMA,
  RETIRED_AGREE_TIER_SEED_BASELINE_SCHEMA,
  RETIRED_CLOSE_ROUND_BASELINE_SCHEMA,
  RETIRED_FINAL_PASS_BASELINE_SCHEMA,
  RETIRED_LAST_CLOSE_BASELINE_SCHEMA,
  RETIRED_FORTUNE_MERITS_BASELINE_SCHEMA,
  RETIRED_RENAME_TAIL_BASELINE_SCHEMA,
  RETIRED_CLOSE_MERGE_BASELINE_SCHEMA,
  RETIRED_EXACT_BASELINE_SCHEMA,
  validateSchema3Baseline,
  RETIRED_FILTERED_LEAF_BASELINE_SCHEMA,
  RETIRED_SURFACE_FILTERED_LEAF_BASELINE_SCHEMA,
  RETIRED_UNFILTERED_LEAF_BASELINE_SCHEMA,
  validateSchema4Baseline,
  validateSchema5Baseline,
  validateSchema6Baseline,
  validateSchema7Baseline,
  validateSchema8Baseline,
  validateSchema9Baseline,
  validateSchema10Baseline,
  validateSchema11Baseline,
  validateSchema12Baseline,
  validateSchema13Baseline,
  validateSchema14Baseline,
  validateSchema15Baseline,
  validateSchema16Baseline,
  validateSchema17Baseline,
  validateSchema18Baseline,
  validateSchema19Baseline,
  validateSchema20Baseline,
  validateSchema21Baseline,
  validateSchema22Baseline,
  validateSchema23Baseline,
  validateSchema24Baseline,
  validateSchema25Baseline,
  validateSchema26Baseline,
  validateSchema27Baseline,
  validateSchema28Baseline,
  validateSchema29Baseline,
  validateSchema30Baseline,
  validateSchema31Baseline,
  validateSchema32Baseline,
  validateSchema33Baseline,
  validateSchema34Baseline,
  validateSchema35Baseline,
  validateSchema36Baseline,
  validateSchema37Baseline,
  validateSchema38Baseline,
  validateSchema39Baseline,
  validateSchema40Baseline,
  validateSchema41Baseline,
  validateSchema42Baseline,
  validateSchema43Baseline,
  validateSchema44Baseline,
  validateSchema45Baseline,
  validateSchema46Baseline,
  validateSchema47Baseline,
  validateSchema48Baseline,
  validateSchema49Baseline,
} from '../../scripts/lib/observed-shape-baseline.mjs';
import {
  digestOf,
  fileManifestOf,
  governedLegacyAlgorithmOf,
  governedLegacyDetectorSha256,
  scannerToolDigestOf,
} from '../../scripts/lib/observed-shape-governance.mjs';
import { everyRow } from '../helpers/everyRow.js';

const SHA = '1'.repeat(40);
const HASH = 'a'.repeat(64);
const LEGACY_MODULE_SHA = governedLegacyDetectorSha256();
const SITE = `v2|owner=function%3Aprobe|context=${HASH}|expr=${HASH}|ordinal=0|kind=dot|key=ghost`;
const IDENTITY = `ghost on record @ root%3Arecord # ${SITE}`;

function manifest(paths) {
  const entries = paths.map((path) => ({
    path,
    type: 'file',
    mode: '100644',
    size: path.length,
    sha256: path === 'scripts/lib/legacy-reader-shape-scan.mjs'
      ? LEGACY_MODULE_SHA
      : (path.startsWith('src/') ? 'b'.repeat(64) : 'c'.repeat(64)),
  }));
  return {
    algorithm: 'sha256-canonical-path-type-mode-size-content-v2',
    entries,
    digest: digestOf(entries),
  };
}

function validBaseline() {
  const scanTree = manifest(['src/probe.js']);
  const sourceTree = manifest(['src/probe.js']);
  const detectorTree = manifest([
    'scripts/lib/legacy-reader-shape-scan.mjs',
    'scripts/scanner.mjs',
  ]);
  const executionTree = manifest([
    'scripts/lib/legacy-reader-shape-scan.mjs',
    'scripts/scanner.mjs',
    'src/probe.js',
  ]);
  const manifests = { scanTree, sourceTree, detectorTree, executionTree };
  const inventory = { 'src/probe.js': { [IDENTITY]: 1 } };
  const scanStats = {
    files: 1,
    reads: 2,
    resolved: 1,
    resolvedOrigins: 1,
    unresolved: 1,
    depthTruncations: 0,
    cycleCuts: 0,
    computedRecordUnknown: 0,
    objectValuesRecordUnknown: 0,
  };
  const sentinel = {
    usableShapes: 1,
    totalKeys: 1,
    usableOrigins: 1,
    originKeys: 1,
    transitions: 1,
    resolvedReads: 1,
    resolvedOrigins: 1,
    corpusDepthTruncations: 0,
    resolverDepthTruncations: 0,
    depthTruncations: 0,
    corpusCycleCuts: 0,
    resolverCycleCuts: 0,
    cycleCuts: 0,
  };
  const corpusMeta = { generations: 1 };
  const legacyAlgorithm = governedLegacyAlgorithmOf(detectorTree);
  const migrationReview = {
    bundleDigest: '1'.repeat(64),
    reportDigest: '2'.repeat(64),
    reviewDigest: '3'.repeat(64),
    predecessorBaselineDigest: '4'.repeat(64),
    predecessorBaselineTextSha256: '5'.repeat(64),
    predecessorInventoryDigest: 'e'.repeat(64),
    legacyArtifactDigest: '6'.repeat(64),
    currentArtifactDigest: '7'.repeat(64),
    subjectSha: SHA,
    sourceTreeDigest: sourceTree.digest,
    scanTreeDigest: scanTree.digest,
    executionTreeDigest: executionTree.digest,
    detectorTreeDigest: detectorTree.digest,
    corpusDigest: 'f'.repeat(64),
    scanConfigDigest: digestOf({ corpusGraphSchema: 2, minRows: 40, originMinRows: 8 }),
    targetInventoryDigest: digestOf(inventory),
    currentFindingsDigest: '8'.repeat(64),
    legacyScannerSha: SHA,
    legacyAlgorithmBaseSha: '6e7acc4dd88a43cb608f40bc77db3b2130a1e2de',
    legacyDetectorDigest: detectorTree.digest,
    legacyScannerToolDigest: scannerToolDigestOf({
      scannerSha: SHA,
      detectorTreeDigest: detectorTree.digest,
      legacyAlgorithm,
    }),
    currentScannerSha: SHA,
    currentDetectorDigest: detectorTree.digest,
    currentScannerToolDigest: scannerToolDigestOf({
      scannerSha: SHA,
      detectorTreeDigest: detectorTree.digest,
    }),
  };
  return {
    _doc: ['test fixture'],
    schema: 3,
    frozen: '2026-08-09',
    frozenAtSha: SHA,
    minRows: 40,
    originMinRows: 8,
    corpusMeta,
    scanStats,
    sentinel,
    total: 1,
    identities: 1,
    inventory,
    migrationReview,
    manifests,
    scannerProvenance: {
      scanTreeDigest: scanTree.digest,
      sourceTreeDigest: sourceTree.digest,
      detectorDigest: detectorTree.digest,
      executionTreeDigest: executionTree.digest,
      unscannedInputDigest: digestOf([]),
    },
    digests: {
      corpusMeta: digestOf(corpusMeta),
      scanStats: digestOf(scanStats),
      sentinel: digestOf(sentinel),
      inventory: digestOf(inventory),
      manifests: digestOf(manifests),
      migrationReview: digestOf(migrationReview),
    },
  };
}

function mutateBaseline(mutator) {
  const baseline = validBaseline();
  mutator(baseline);
  // Recompute content digests so each test reaches structural validation rather
  // than failing merely because the attacker forgot to re-sign their edit.
  baseline.digests.inventory = digestOf(baseline.inventory);
  baseline.digests.sentinel = digestOf(baseline.sentinel);
  baseline.digests.scanStats = digestOf(baseline.scanStats);
  baseline.digests.manifests = digestOf(baseline.manifests);
  if (baseline.migrationReview) {
    baseline.digests.migrationReview = digestOf(baseline.migrationReview);
  }
  return baseline;
}

describe('observed-shape schema-3 baseline envelope', () => {
  test('file manifests bind regular-file type, executable mode, size, and bytes', () => {
    const root = mkdtempSync(join(tmpdir(), 'osr-manifest-'));
    const file = join(root, 'scanner.mjs');
    const alias = join(root, 'alias.mjs');
    try {
      writeFileSync(file, 'export default true;\n');
      chmodSync(file, 0o755);
      const manifestValue = fileManifestOf(root, [file]);
      expect(manifestValue.entries).toEqual([expect.objectContaining({
        path: 'scanner.mjs', type: 'file', mode: '100755', size: 21,
      })]);
      symlinkSync(file, alias);
      expect(() => fileManifestOf(root, [alias])).toThrow(/regular file/);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test('accepts one canonical, singular, migration-born inventory', () => {
    const baseline = validBaseline();
    expect(validateSchema3Baseline(baseline)).toBe(baseline);
  });

  test('fails closed on %s', () => everyRow([
    ['missing migration genesis', (baseline) => { delete baseline.migrationReview; }],
    ['string count', (baseline) => { baseline.inventory['src/probe.js'][IDENTITY] = '1'; }],
    ['boolean count', (baseline) => { baseline.inventory['src/probe.js'][IDENTITY] = true; }],
    ['zero count', (baseline) => { baseline.inventory['src/probe.js'][IDENTITY] = 0; }],
    ['count above one', (baseline) => { baseline.inventory['src/probe.js'][IDENTITY] = 2; }],
    ['empty row', (baseline) => { baseline.inventory['src/probe.js'] = {}; }],
    ['traversal file', (baseline) => {
      baseline.inventory['src/../probe.js'] = baseline.inventory['src/probe.js'];
      delete baseline.inventory['src/probe.js'];
    }],
    ['malformed identity', (baseline) => {
      baseline.inventory['src/probe.js'] = { 'ghost on record': 1 };
    }],
    ['site key mismatch', (baseline) => {
      baseline.inventory['src/probe.js'] = { [`other on record @ root%3Arecord # ${SITE}`]: 1 };
    }],
    ['inconsistent total', (baseline) => { baseline.total = 2; }],
    ['inconsistent identities', (baseline) => { baseline.identities = 2; }],
    ['zero sentinel floor', (baseline) => { baseline.sentinel.usableOrigins = 0; }],
    ['string sentinel', (baseline) => { baseline.sentinel.totalKeys = '1'; }],
    ['short frozen SHA', (baseline) => { baseline.frozenAtSha = 'abcdef1'; }],
    ['scanner-tool receipt drift', (baseline) => {
      baseline.migrationReview.currentScannerToolDigest = 'f'.repeat(64);
    }],
    ['legacy scanner-tool receipt drift', (baseline) => {
      baseline.migrationReview.legacyScannerToolDigest = 'f'.repeat(64);
    }],
    ['scan-config receipt drift', (baseline) => {
      baseline.migrationReview.scanConfigDigest = 'f'.repeat(64);
    }],
    ['genesis source-tree receipt drift', (baseline) => {
      baseline.migrationReview.sourceTreeDigest = 'f'.repeat(64);
    }],
    ['genesis target-inventory receipt drift', (baseline) => {
      baseline.migrationReview.targetInventoryDigest = 'f'.repeat(64);
    }],
  ], (_label, mutator) => {
    expect(() => validateSchema3Baseline(mutateBaseline(mutator))).toThrow();
  }));

  test('integrity-binds every persisted migration receipt field', () => {
    const baseline = validBaseline();
    baseline.migrationReview.reviewDigest = 'f'.repeat(64);
    expect(() => validateSchema3Baseline(baseline)).toThrow(/migrationReview digest mismatch/);
  });

  test('the RETIRED exact definition still names schema 3, and refuses the live schema', () => {
    expect(RETIRED_EXACT_BASELINE_SCHEMA).toBe(3);
    // ⭐ SCHEMA 12 (lane T5-CURE, chair ruling ODQ §819). Schema 11's tagged topology
    // envelope re-governed to a SUBJECT TREE THAT GREW A NEW READER — a third kind of
    // rung again. 9 and 10 declared nothing; 11 bound a repaired DETECTOR; 12 changes no
    // detector semantics at all and exists only because the shrink-only `--write` cannot
    // express INVENTORY GROWTH and refuses it in those words. It admits three rows for
    // `src/domain/instantWorld/genesisDiplomacy.js`, one of them tagged BY RULE, and
    // declares NO new mechanism and NO new exemption.
    // ⭐ SCHEMA 13 (lane T5-CURE / TE-MINT-1, chair order ODQ §783.3/§788.2(d)/§821).
    // Schema 12's tagged topology envelope re-governed to a DEPENDENCY THAT LEFT — the
    // first rung driven by neither the detector nor the inventory. `three@0.185.1` had
    // zero importers; package.json and package-lock.json are deliberate detector inputs
    // ("a dependency bump can move the parser"), so only a migration can bind the new
    // bytes. Its reconciliation is EMPTY by construction, and measured so.
    // ⭐ SCHEMA 15 (lane T8, chair ruling R-T8-OSR option C). Schema 14's tagged topology
    // envelope re-governed to a CLASSIFIER THAT NO LONGER CALLS A RECORD A MAP: the
    // corpus builder's churn branch judged a node by a corner of it, so a fixed record
    // with two optional ledgers collapsed into an id-keyed map and its grandchildren's
    // keys landed on its own shape. The branch now states the guarantee its two sibling
    // branches already had. Classification-only, so its reconciliation is EMPTY — the
    // cured tip reproduces the schema-14 register row for row.
    // ⭐ SCHEMA 17 (lane OSR-SCHEMA17). Schema 16's tagged topology envelope re-governed to
    // a CORPUS THAT CAN OBSERVE A STRESS-GATED WRITER — the first rung since 8 whose
    // subject is the corpus builder. Unlike 13, 14, 15 and 16 its reconciliation is NOT
    // empty: it clears twelve frozen rows and adds none, because the readers it clears were
    // never dead, only unobserved.
    // ⭐ SCHEMA 18 (lane OSR-SCHEMA18). Schema 17's envelope re-governed to a migration
    // receipt whose SUBJECT COMMIT lies inside the lineage carrying the register: 17's
    // genesis was cherry-picked out of its own dock, so `validateBaselineHistory` could
    // reconstruct it from nothing here and refused the gate AND every `--write`.
    // Verdict-only like 13, 14, 15 and 16 — its reconciliation is EMPTY.
    // ⭐ SCHEMA 19 (owner order, 2026-09-17). Schema 18's envelope re-governed to a
    // declared M8/M9 bank of EIGHT: `factions on locks` is RETIRED because the owner's
    // order removing every dossier lock control deleted its named writer,
    // `src/components/dossier/LockControls.jsx`, and gate 0 refuses an entry whose writer
    // it cannot read. Like 17 and unlike 18 its reconciliation is NOT empty — six rows
    // move, five GONE and one DECREASED — but the CAUSE is inverted: 17 moved rows
    // because the instrument's reach GREW, this one because the ESTATE shrank.
    // ⭐ SCHEMA 20 (2026-09-18). Schema 19's envelope re-governed to a `--write` that
    // refuses to freeze a bank its hand-owned twins do not already state: the walker's
    // literal module on every write, the rung's own declared post-bank on a migration
    // write. The first rung whose subject is the WRITE rather than the detector, the
    // corpus, the receipt or the roster. Verdict-only like 13–16 and 18 — its
    // reconciliation is EMPTY, and inventory and rowTags are byte-identical to 19's.
    // ⭐ SCHEMA 21 (2026-09-18, ODQ §934.9). Schema 20's envelope, tag law and roster
    // UNCHANGED, re-governed to a register that ADMITS THREE ROWS — DS-REL-1's list
    // assembler, lit so the paid PDF's `relationships.network` prints on a saved world.
    // The first rung since 17 and 19 to move rows, the first EVER to move them UPWARD, and
    // the first to GROW the bank (60/39 -> 61/40), which is the bank fence's first real
    // exercise: 20 minted the fence and declared the same pair it inherited.
    // ⭐ SCHEMA 22 (2026-09-19, ODQ §934.16 + §934.18). Schema 21's envelope, tag law and
    // roster UNCHANGED, re-governed to a register that FOLLOWS the same assembler DOWN A
    // LAYER: the owner ruled that a domain-side reader of the relationship keys is bought
    // with a governed migration, not refused by one. TWO rows change file, TWO are deleted,
    // and NO row is added — `crossSettlementConflicts on settlement` reaches zero addresses
    // and leaves the register. The bank does NOT move (61/40), which is the fence's second
    // exercise: 21 proved it catches a growth, 22 proves it does not mistake a MOVE for one.
    // ⭐ SCHEMA 23 (2026-09-23, EM-C4b / EM-E1 / EM-F1, judgment 273, under the SAME
    // ODQ §934.16 ruling rung 22 spent). Schema 22's envelope and tag law UNCHANGED,
    // re-governed to a register that ADMITS THE EDIT MODE'S SAVE-TIME READERS: four NEW rows
    // at `kind on settlement` (the phantom counterparty's discriminant, minted by
    // `mintPhantom`) and `decrees on settlement` (the decree registry, assigned by
    // `commitRegistry` in the store). BOTH identities are DECLARED, which takes the roster
    // EIGHT -> TEN — the first growth since 11 and the first ever of two — and, because the
    // roster is keyed by IDENTITY, tags the one ordinary `decrees on settlement` row the
    // estate already carried. The bank therefore goes 61/40 -> 69/45, the fence's third
    // exercise and its first over a ROSTER growth.
    // ⭐ SCHEMA 24: THE URBAN BAND'S CORPUS RE-DEAL (2026-10-01, ODQ §934.86 and its addendum 2): schema 23's envelope, tag law and ten-identity roster UNCHANGED, re-governed to a register that admits 53 ordinary rows the re-dealt AO-0 year exposes and shrinks one; nothing is declared and the bank holds at 69/45.
    // ⭐ SCHEMA 25: THE 2026-10 ADVISORY LOCKFILE BUMP (the chair's ruling of 2026-10-23, under the schema-13 precedent TE-MINT-1, ODQ §783.3/§821/§825): schema 24's envelope, tag law, roster and register UNCHANGED, re-governed to a lockfile that moves dompurify 3.4.12 -> 3.4.17 and fflate 0.8.2 -> 0.8.3 with package.json byte-identical. Like 13, its reconciliation is EMPTY by construction, and measured so.
    // ⭐ SCHEMA 26: THE FED WORLD (the chair's ruling (i) on lane OSR-RUNG's STOP, 2026-11-03, ODQ §934.104): schema 25's envelope, tag law and roster UNCHANGED, re-governed to a corpus with a famine topology pass (the schema-17 shape) and a register that admits 22 rows the self-feeding worlds of FOOD-1/FOOD-2 no longer resolve (the schema-24 shape); four rows go, two shrink, the bank holds at 69/45.
    // ⭐ SCHEMA 27: THE RUNG-1 WINDOW (the chair's rulings on lane LANDING-2b's STOP, 2026-11-04): schema 26's envelope and tag law re-governed to the shape-family theta 0.76 (the crisis cast on `stressors`), a corpus topology pass that cures the window's `facets`/`issues` erosion, three crisis declarations (the roster 10 -> 13, the bank 69/45 -> 76/50) and the window's rows admitted with attribution.
    // ⭐ SCHEMA 28: THE TIER-CHANGE COVERAGE PASS (the chair's corpus-coverage ruling of 2026-11-06, the militia precedent): schema 27's envelope, tag law, roster and register UNCHANGED, re-governed to a corpus builder whose producer 2b pulses one town generated over the city cut (osr-tier-14) so the stamp law mints the tier candidate R-B1 took from producer 2. Like 25, its reconciliation is EMPTY, and measured so.
    // ⭐ SCHEMA 29: THE MIGRATION-DIRECTION DECLARATION (the chair's ruling of 2026-11-07 03:55 UTC, ODQ §934.105, lane WIRING-W0): schema 28's envelope, tag law, corpus and register re-governed to ONE declaration of the fifth class, `migrationDirection on config` (writer generators/steps/stressConfirmPass.js; no corpus world draws a mass migration); the roster 13 -> 14, the bank 76/50 -> 77/51, the one new row admitted tagged.
    // ⭐ SCHEMA 30: THE PEOPLE CAR'S CAST (the owner's charter, ODQ §934.105; lane PEOPLE-1 CAST, 2026-11-07): schema 29's envelope, tag law, roster and corpus definition UNCHANGED, re-governed to a register that admits 19 ordinary rows the cast's year exposes and lets 0 go; nothing is declared and the bank holds at 77/51.
    // ⭐ SCHEMA 31: THE PEOPLE CAR'S LANDING (ODQ §934.105; the landing seat PEOPLE-LAND, 2026-11-07): schema 30's envelope, tag law, roster and corpus definition UNCHANGED, re-governed to a NEW GENESIS from a restored consistent schema-30 predecessor; the grouping and the per-NPC faction fields leave the record (M-2, M-7), 90 rows admitted with attribution by lane cause, 9 go, 2 decrease; nothing is declared and the bank holds at 77/51.
    // ⭐ SCHEMA 32: MERGE-CAR (the people car merged into the integration branch over the rung-2 landing; the chair's brief, 2026-11-08): schema 31's envelope, tag law, roster and corpus definition UNCHANGED; the car's genesis at 31 STANDS and the integration side's schema-30 reads (R2's census readers) are admitted by cause, 15 rows admitted, 12 go; nothing is declared and the bank is 76/50.
    // ⭐ SCHEMA 33: MERGE-WAVE at the W2 DEF merge (one rung per cause, the chair's ruling of 2026-11-08): schema 32's envelope, tag law, roster and corpus definition UNCHANGED; one grounded read admitted by cause.
    // ⭐ SCHEMA 34: MERGE-WAVE at the FIX-FOOD-ISOLATION merge (one rung per cause): one row admitted by cause.
    // ⭐ SCHEMA 35: MERGE-WAVE at the FIX-PUBLIC-VEIL merge (one rung, two causes, the chair's option B).
    // ⭐ SCHEMA 36: MERGE-TRAIN at the ALLEGIANCE-CAR1 merge (one rung, two causes: the hidden allegiance and the J-19 re-deal; the car's own 33, the veil merge, is not re-minted).
    // ⭐ SCHEMA 37: MERGE-TRAIN at the ALLEGIANCE-CAR2 merge (one rung, one cause: the guild's push re-deals the year, 13 rows retired).
    // ⭐ SCHEMA 38: MERGE-TRAIN at the ALLEGIANCE-CAR3 merge (one rung, two causes: car 3's dial re-deals the year, 13 admitted and 5 retired; the bought watch retires 1).
    // ⭐ SCHEMA 39: MERGE-TRAIN at the ALLEGIANCE-CAR4 merge (one rung, two causes: the goals rebuilt — 7 admitted, 4 repaired, 16 uncured instrument erosion — and the fingerprint re-based, 1 admitted).
    // ⭐ SCHEMA 40: THE PUBLIC PROSE WRITER'S ADMISSION (lane SW-B7b PROJECTION, the chair's grant of 2026-11-09 13:5x): ONE save-time-writer declaration, `publicProse on settlement` (the roster 14 -> 15, the bank 77/51); its one new row is admitted tagged and nothing else moves.
    // ⭐ SCHEMA 41: THE PLAYED-WORLDS WRITER'S ADMISSION (STYLE-2-MERGE closing act 5, the chair's FINAL RULING of 2026-11-09 21:2x): a NEW writer class, played-worlds-writer, and its first declaration, `outcome on outcome` (the roster 15 -> 16, the bank 78/52); its one row, admitted ordinary at 40, is tagged and nothing else moves.
    // ⭐ SCHEMA 42: the agreement lane's tier seed (STYLE-2-MERGE point 47, STOP 47a) — producer 2b's seed re-searched (osr-tier-14 -> osr-tier-19); topology, tag law, roster and bank unchanged.
    // ⭐ SCHEMA 43: the close of the round of 2026-11-14/15 (the chair's ruling OR2, record 456) — the round's moved rows each with its cause and class; topology, tag law, roster and bank unchanged.
    expect(RETIRED_AGREE_TIER_SEED_BASELINE_SCHEMA).toBe(42);
    // ⭐ SCHEMA 44: the close's final pass (OR2's law at f76fe38fd) — one lawful shrink, one row recorded as uncured erosion.
    // ⭐ SCHEMA 45: the last close (the chair's ruling CL26) — eleven new reads admitted by cause; nothing declared, nothing gone.
    // ⭐ SCHEMA 46: the fortune merits writer's admission (the chair's ruling of 2026-11-20 22:18 UTC, FORTUNE U5a-CURE item 2, route B) — ONE conditional-generator-branch declaration, `merits on breakdown`; its one row tagged, nothing else moves.
    // ⭐ SCHEMA 47: the rename tail's two save-time writers (point 124c, the twelfth chair's rulings of 21:28 and 21:33 UTC on 2026-11-29) — TWO save-time-writer declarations, `nameSetByOwner on settlement` and `type on eventLog`; the two new rows and the identity's three ordinary rows tagged, nothing else moves.
    // ⭐ SCHEMA 48: THE CLOSE (the fourteenth chair, 2026-12-02) — the ws advisory lockfile and master's ledger-leak cure merged into the line; nothing declared.
    // SCHEMA 49: THE TEXT CLEANER'S LOCKFILE BUMP (DIAL 1, 2026-12-22): dompurify 3.4.17 -> 3.5.1 in the lock file alone; nothing declared.
    expect(BASELINE_SCHEMA).toBe(49);
    expect(RETIRED_CLOSE_MERGE_BASELINE_SCHEMA).toBe(48);
    expect(RETIRED_RENAME_TAIL_BASELINE_SCHEMA).toBe(47);
    expect(RETIRED_FORTUNE_MERITS_BASELINE_SCHEMA).toBe(46);
    expect(RETIRED_LAST_CLOSE_BASELINE_SCHEMA).toBe(45);
    expect(RETIRED_FINAL_PASS_BASELINE_SCHEMA).toBe(44);
    expect(RETIRED_CLOSE_ROUND_BASELINE_SCHEMA).toBe(43);
    expect(RETIRED_PLAYED_WORLDS_BASELINE_SCHEMA).toBe(41);
    expect(RETIRED_PUBLIC_PROSE_BASELINE_SCHEMA).toBe(40);
    expect(RETIRED_TRAIN_CAR4_BASELINE_SCHEMA).toBe(39);
    expect(RETIRED_TRAIN_CAR3_BASELINE_SCHEMA).toBe(38);
    expect(RETIRED_TRAIN_CAR2_BASELINE_SCHEMA).toBe(37);
    expect(RETIRED_TRAIN_CAR1_BASELINE_SCHEMA).toBe(36);
    expect(RETIRED_WAVE_VEIL_BASELINE_SCHEMA).toBe(35);
    expect(RETIRED_WAVE_FOOD_BASELINE_SCHEMA).toBe(34);
    expect(RETIRED_WAVE_W2_BASELINE_SCHEMA).toBe(33);
    expect(RETIRED_PEOPLE_LANDING_BASELINE_SCHEMA).toBe(31);
    expect(RETIRED_CAR_MERGE_BASELINE_SCHEMA).toBe(32);
    expect(RETIRED_PEOPLE_CAST_BASELINE_SCHEMA).toBe(30);
    expect(RETIRED_MIGRATION_DIRECTION_BASELINE_SCHEMA).toBe(29);
    expect(RETIRED_TIER_COVERAGE_BASELINE_SCHEMA).toBe(28);
    expect(RETIRED_WINDOW_RUNG1_BASELINE_SCHEMA).toBe(27);
    expect(RETIRED_FED_WORLD_BASELINE_SCHEMA).toBe(26);
    expect(RETIRED_ADVISORY_LOCKFILE_BASELINE_SCHEMA).toBe(25);
    expect(RETIRED_CORPUS_REDEAL_BASELINE_SCHEMA).toBe(24);
    expect(RETIRED_EDIT_MODE_READERS_BASELINE_SCHEMA).toBe(23);
    expect(RETIRED_DOMAIN_READER_BASELINE_SCHEMA).toBe(22);
    expect(RETIRED_RELATIONSHIPS_MOUNT_BASELINE_SCHEMA).toBe(21);
    expect(RETIRED_BANK_FENCE_BASELINE_SCHEMA).toBe(20);
    expect(RETIRED_EXEMPTION_RETIREMENT_BASELINE_SCHEMA).toBe(19);
    expect(RETIRED_LINEAGE_REANCHOR_BASELINE_SCHEMA).toBe(18);
    expect(RETIRED_GENESIS_TIES_BASELINE_SCHEMA).toBe(12);
    expect(RETIRED_TREASURY_ADMISSION_BASELINE_SCHEMA).toBe(11);
    expect(RETIRED_PROSE_REGEN_BASELINE_SCHEMA).toBe(10);
    expect(RETIRED_EPOCH_DARK_CORPUS_BASELINE_SCHEMA).toBe(9);
    expect(RETIRED_CORPUS_COVERAGE_BASELINE_SCHEMA).toBe(8);
    expect(RETIRED_BANKED_EXPLAINED_WRITER_BASELINE_SCHEMA).toBe(7);
    expect(RETIRED_UNFILTERED_LEAF_BASELINE_SCHEMA).toBe(4);
    expect(RETIRED_FILTERED_LEAF_BASELINE_SCHEMA).toBe(5);
    // ⚠⚠ A RETIRED DEFINITION THAT THE LIVE ONE CAN MOVE IS NOT RETIRED. If the
    // schema-3 validator ever picked up `BASELINE_SCHEMA` again, every recorded
    // schema-3 reference would silently start meaning something else.
    const promoted = mutateBaseline((baseline) => { baseline.schema = BASELINE_SCHEMA; });
    expect(() => validateSchema3Baseline(promoted)).toThrow(/not schema 3/);
  });
});

/* ══ SCHEMA 6 — THE RETIRED NUMERIC HEURISTIC-LEAF ENVELOPE ═══════════════ */

const LEAF_IDENTITY = 'ghost on record';

function validSchema4Baseline() {
  const scanTree = manifest(['src/probe.js']);
  const sourceTree = manifest(['src/probe.js']);
  const detectorTree = manifest([
    'scripts/lib/legacy-reader-shape-scan.mjs',
    'scripts/scanner.mjs',
  ]);
  const executionTree = manifest([
    'scripts/lib/legacy-reader-shape-scan.mjs',
    'scripts/scanner.mjs',
    'src/probe.js',
  ]);
  const manifests = { scanTree, sourceTree, detectorTree, executionTree };
  // MULTIPLICITY 3 on purpose: schema 3's `count === 1` law must be visibly gone,
  // and a fixture stuck at 1 could not tell the two laws apart.
  const inventory = { 'src/probe.js': { [LEAF_IDENTITY]: 3 } };
  const scanStats = { files: 1, reads: 5, resolved: 3, unresolved: 2 };
  const sentinel = { usableShapes: 1, totalKeys: 1, resolvedReads: 3 };
  const corpusMeta = { generations: 1 };
  const legacyAlgorithm = governedLegacyAlgorithmOf(detectorTree);
  const legacyScannerToolDigest = scannerToolDigestOf({
    scannerSha: SHA,
    detectorTreeDigest: detectorTree.digest,
    legacyAlgorithm,
  });
  const migrationReview = {
    bundleDigest: '1'.repeat(64),
    reportDigest: '2'.repeat(64),
    reviewDigest: '3'.repeat(64),
    predecessorBaselineDigest: '4'.repeat(64),
    predecessorBaselineTextSha256: '5'.repeat(64),
    predecessorInventoryDigest: 'e'.repeat(64),
    legacyArtifactDigest: '6'.repeat(64),
    currentArtifactDigest: '6'.repeat(64),
    subjectSha: SHA,
    sourceTreeDigest: sourceTree.digest,
    scanTreeDigest: scanTree.digest,
    executionTreeDigest: executionTree.digest,
    detectorTreeDigest: detectorTree.digest,
    corpusDigest: 'f'.repeat(64),
    scanConfigDigest: digestOf({ corpusGraphSchema: 2, minRows: 40, originMinRows: 8 }),
    targetInventoryDigest: digestOf(inventory),
    currentFindingsDigest: '8'.repeat(64),
    legacyScannerSha: SHA,
    legacyAlgorithmBaseSha: '6e7acc4dd88a43cb608f40bc77db3b2130a1e2de',
    legacyDetectorDigest: detectorTree.digest,
    legacyScannerToolDigest,
    currentScannerSha: SHA,
    currentDetectorDigest: detectorTree.digest,
    currentScannerToolDigest: legacyScannerToolDigest,
  };
  return {
    _doc: ['test fixture'],
    schema: RETIRED_SURFACE_FILTERED_LEAF_BASELINE_SCHEMA,
    frozen: '2026-08-10',
    frozenAtSha: SHA,
    minRows: 40,
    originMinRows: 8,
    corpusMeta,
    scanStats,
    sentinel,
    total: 3,
    identities: 1,
    inventory,
    migrationReview,
    manifests,
    scannerProvenance: {
      scanTreeDigest: scanTree.digest,
      sourceTreeDigest: sourceTree.digest,
      detectorDigest: detectorTree.digest,
      executionTreeDigest: executionTree.digest,
      unscannedInputDigest: digestOf([]),
    },
    digests: {
      corpusMeta: digestOf(corpusMeta),
      scanStats: digestOf(scanStats),
      sentinel: digestOf(sentinel),
      inventory: digestOf(inventory),
      manifests: digestOf(manifests),
      migrationReview: digestOf(migrationReview),
    },
  };
}

function mutateSchema4(mutator) {
  const baseline = validSchema4Baseline();
  mutator(baseline);
  baseline.digests.inventory = digestOf(baseline.inventory);
  baseline.digests.sentinel = digestOf(baseline.sentinel);
  baseline.digests.scanStats = digestOf(baseline.scanStats);
  baseline.digests.manifests = digestOf(baseline.manifests);
  if (baseline.migrationReview) {
    baseline.digests.migrationReview = digestOf(baseline.migrationReview);
  }
  if (baseline.rowTags) baseline.digests.rowTags = digestOf(baseline.rowTags);
  return baseline;
}

function validSchema7Baseline() {
  const baseline = validSchema4Baseline();
  baseline.schema = RETIRED_BANKED_EXPLAINED_WRITER_BASELINE_SCHEMA;
  baseline.rowTags = {
    'src/probe.js': {
      [LEAF_IDENTITY]: { reason: 'CR-H26 test ruling', rule: 'explained-writer' },
    },
  };
  baseline.digests.rowTags = digestOf(baseline.rowTags);
  return baseline;
}

function validSchema8Baseline() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_CORPUS_COVERAGE_BASELINE_SCHEMA;
  return baseline;
}

function validSchema9Baseline() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_EPOCH_DARK_CORPUS_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-10 envelope, pinned to its own LITERAL number. It used to read
 *  `BASELINE_SCHEMA`, which was correct only while 10 was the live rung — the moment the
 *  authority moved to 11 that spelling would have silently re-pointed this fixture at the
 *  new number and stopped testing the retired one at all. */
function validSchema10Baseline() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_PROSE_REGEN_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-11 envelope, pinned to its own LITERAL number for the reason the
 *  schema-10 fixture above records: a retired fixture that reads `BASELINE_SCHEMA` stops
 *  testing the rung it is named after the moment the authority moves past it. */
function validSchema11Baseline() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_TREASURY_ADMISSION_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-12 envelope, pinned to its own LITERAL number for the reason the
 *  schema-10 and schema-11 fixtures above record. */
function validSchema12Baseline() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_GENESIS_TIES_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-13 envelope, pinned to its own LITERAL number for the reason the
 *  schema-10, schema-11 and schema-12 fixtures above record. */
function validSchema13Baseline() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_DEAD_DEPENDENCY_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-14 envelope, pinned to its own LITERAL number for the reason the
 *  schema-10 through schema-13 fixtures above record. */
function validSchema14Baseline() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_PRESET_LIGHT_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-15 envelope, pinned to its own LITERAL number for the reason the
 *  schema-10 through schema-14 fixtures above record. */
function validSchema15Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_STABLE_CORE_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-16 envelope, pinned to its own LITERAL number for the reason the
 *  schema-10 through schema-15 fixtures above record. */
function validSchema16Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_COMPANION_GATE_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-17 envelope, pinned to its own LITERAL number for the reason the
 *  schema-10 through schema-16 fixtures above record. */
function validSchema17Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_STRESS_TOPOLOGY_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-18 envelope, pinned to its own LITERAL number for the reason the
 *  schema-10 through schema-17 fixtures above record. */
function validSchema18Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_LINEAGE_REANCHOR_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-19 envelope, pinned to its own LITERAL number for the reason the
 *  schema-10 through schema-18 fixtures above record. */
function validSchema19Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_EXEMPTION_RETIREMENT_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-20 envelope, pinned to its own LITERAL number for the reason the
 *  schema-10 through schema-19 fixtures above record. */
function validSchema20Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_BANK_FENCE_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-21 envelope, pinned to its own LITERAL number for the reason the
 *  schema-10 through schema-20 fixtures above record. */
function validSchema21Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_RELATIONSHIPS_MOUNT_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-22 envelope, pinned to its own LITERAL number for the reason the
 *  schema-10 through schema-21 fixtures above record. */
function validSchema22Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_DOMAIN_READER_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-23 envelope, pinned to its own LITERAL number for the reason the
 *  schema-10 through schema-22 fixtures above record. */
function validSchema23Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_EDIT_MODE_READERS_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-24 envelope, pinned to its own LITERAL number for the reason the
 *  schema-10 through schema-23 fixtures above record. */
function validSchema24Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_CORPUS_REDEAL_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-25 envelope, pinned to its own LITERAL number for the reason the
 *  schema-10 through schema-24 fixtures above record. */
function validSchema25Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_ADVISORY_LOCKFILE_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-26 envelope, pinned to its own LITERAL number for the reason the
 *  schema-10 through schema-25 fixtures above record. */
function validSchema26Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_FED_WORLD_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-27 envelope, pinned to its own LITERAL number for the reason the
 *  schema-10 through schema-26 fixtures above record. */
function validSchema27Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_WINDOW_RUNG1_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-28 envelope, pinned to its own LITERAL number for the reason the
 *  schema-10 through schema-27 fixtures above record. */
function validSchema28Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_TIER_COVERAGE_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-29 envelope, pinned to its own LITERAL number for the reason the
 *  schema-10 through schema-28 fixtures above record. */
function validSchema29Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_MIGRATION_DIRECTION_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-30 envelope, pinned to its own LITERAL number (the people-landing rung). */
function validSchema30Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_PEOPLE_CAST_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-31 envelope, pinned to its own LITERAL number (the car-merge rung). */
function validSchema31Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_PEOPLE_LANDING_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-32 envelope, pinned to its own LITERAL number (the W2-merge rung). */
function validSchema32Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_CAR_MERGE_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-33 envelope, pinned to its own LITERAL number (the food-isolation rung). */
function validSchema33Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_WAVE_W2_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-34 envelope, pinned to its own LITERAL number (the public-veil rung). */
function validSchema34Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_WAVE_FOOD_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-35 envelope, pinned to its own LITERAL number (the allegiance-car1 rung). */
function validSchema35Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_WAVE_VEIL_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-36 envelope, pinned to its own LITERAL number (the allegiance-car2 rung). */
function validSchema36Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_TRAIN_CAR1_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-37 envelope, pinned to its own LITERAL number (the allegiance-car3 rung). */
function validSchema37Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_TRAIN_CAR2_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-38 envelope, pinned to its own LITERAL number (the allegiance-car4 rung). */
function validSchema38Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_TRAIN_CAR3_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-39 envelope, pinned to its own LITERAL number (the public-prose rung). */
function validSchema39Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_TRAIN_CAR4_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-40 envelope, pinned to its own LITERAL number (the played-worlds rung). */
function validSchema40Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_PUBLIC_PROSE_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-41 envelope, pinned to its own LITERAL number (the tier-seed rung). */
function validSchema41Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_PLAYED_WORLDS_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-42 envelope, pinned to its own LITERAL number (the close-of-round rung). */
function validSchema42Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_AGREE_TIER_SEED_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-43 envelope, pinned to its own LITERAL number (the final-pass rung). */
function validSchema43Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_CLOSE_ROUND_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-44 envelope, pinned to its own LITERAL number (the last-close rung). */
function validSchema44Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_FINAL_PASS_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-48 envelope, pinned to its own LITERAL number (the text cleaner's rung). */
function validSchema48Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_CLOSE_MERGE_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-47 envelope, pinned to its own LITERAL number (THE CLOSE's rung). */
function validSchema47Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_RENAME_TAIL_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-46 envelope, pinned to its own LITERAL number (the rename-tail rung). */
function validSchema46Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_FORTUNE_MERITS_BASELINE_SCHEMA;
  return baseline;
}

/** The RETIRED schema-45 envelope, pinned to its own LITERAL number (the fortune-merits rung). */
function validSchema45Baseline_fixture() {
  const baseline = validSchema7Baseline();
  baseline.schema = RETIRED_LAST_CLOSE_BASELINE_SCHEMA;
  return baseline;
}

/** The LIVE envelope, whatever number is in force. */
function validLiveBaseline() {
  const baseline = validSchema7Baseline();
  baseline.schema = BASELINE_SCHEMA;
  return baseline;
}

function mutateSchema8(mutator) {
  const baseline = validSchema8Baseline();
  mutator(baseline);
  baseline.digests.inventory = digestOf(baseline.inventory);
  baseline.digests.rowTags = digestOf(baseline.rowTags);
  baseline.digests.sentinel = digestOf(baseline.sentinel);
  baseline.digests.scanStats = digestOf(baseline.scanStats);
  baseline.digests.manifests = digestOf(baseline.manifests);
  if (baseline.migrationReview) {
    baseline.digests.migrationReview = digestOf(baseline.migrationReview);
  }
  return baseline;
}

function mutateSchema9(mutator) {
  const baseline = validSchema9Baseline();
  mutator(baseline);
  baseline.digests.inventory = digestOf(baseline.inventory);
  baseline.digests.rowTags = digestOf(baseline.rowTags);
  baseline.digests.sentinel = digestOf(baseline.sentinel);
  baseline.digests.scanStats = digestOf(baseline.scanStats);
  baseline.digests.manifests = digestOf(baseline.manifests);
  if (baseline.migrationReview) {
    baseline.digests.migrationReview = digestOf(baseline.migrationReview);
  }
  return baseline;
}

/** Mutate the LIVE envelope. It reads the live fixture rather than the retired schema-10
 *  one because its callers feed the result to a real `run()`: a retired-schema baseline
 *  would be refused for its NUMBER before any malformation could be judged, and the test
 *  would pass for the wrong reason. */
function mutateSchema10(mutator) {
  const baseline = validLiveBaseline();
  mutator(baseline);
  baseline.digests.inventory = digestOf(baseline.inventory);
  baseline.digests.rowTags = digestOf(baseline.rowTags);
  baseline.digests.sentinel = digestOf(baseline.sentinel);
  baseline.digests.scanStats = digestOf(baseline.scanStats);
  baseline.digests.manifests = digestOf(baseline.manifests);
  if (baseline.migrationReview) {
    baseline.digests.migrationReview = digestOf(baseline.migrationReview);
  }
  return baseline;
}

function mutateSchema7(mutator) {
  const baseline = validSchema7Baseline();
  mutator(baseline);
  baseline.digests.inventory = digestOf(baseline.inventory);
  baseline.digests.rowTags = digestOf(baseline.rowTags);
  baseline.digests.sentinel = digestOf(baseline.sentinel);
  baseline.digests.scanStats = digestOf(baseline.scanStats);
  baseline.digests.manifests = digestOf(baseline.manifests);
  if (baseline.migrationReview) {
    baseline.digests.migrationReview = digestOf(baseline.migrationReview);
  }
  return baseline;
}

describe('observed-shape schema-6 baseline envelope', () => {
  test('accepts one canonical, governed, heuristic-leaf inventory WITH multiplicity', () => {
    const baseline = validSchema4Baseline();
    expect(validateSchema6Baseline(baseline)).toBe(baseline);
    // The count law genuinely moved: schema 3 would refuse this exact row.
    expect(baseline.inventory['src/probe.js'][LEAF_IDENTITY]).toBe(3);
    expect(baseline.total).not.toBe(baseline.identities);
    // ⚠⚠ SCHEMAS 4, 5 AND 6 SHARE THIS ENVELOPE LAW AND NOTHING ELSE. They are
    // the same 16 keys, the same identity grammar and the same receipt — only the
    // finding-set PRODUCER differs — so one validator serves all three and the
    // NUMBER is the argument. That is exactly why the number must be pinned in
    // EVERY direction: a shared law with an unpinned number is a schema that can
    // drift into meaning one of its predecessors.
    expect(() => validateSchema4Baseline(baseline)).toThrow(/is not schema 4/);
    expect(() => validateSchema5Baseline(baseline)).toThrow(/is not schema 5/);
    const unfiltered = { ...baseline, schema: RETIRED_UNFILTERED_LEAF_BASELINE_SCHEMA };
    expect(validateSchema4Baseline(unfiltered)).toBe(unfiltered);
    expect(() => validateSchema5Baseline(unfiltered)).toThrow(/is not schema 5/);
    expect(() => validateSchema6Baseline(unfiltered)).toThrow(/is not schema 6/);
    const filtered = { ...baseline, schema: RETIRED_FILTERED_LEAF_BASELINE_SCHEMA };
    expect(validateSchema5Baseline(filtered)).toBe(filtered);
    expect(() => validateSchema4Baseline(filtered)).toThrow(/is not schema 4/);
    expect(() => validateSchema6Baseline(filtered)).toThrow(/is not schema 6/);
  });

  test('⭐ CR-OSR-FREEZE-8: ONE row law, and both consumers reach the same home', () => {
    // `assertBaselineRow` is the single definition; `rowOf` in the gate script
    // delegates to it, and the envelope validator calls it per file. A change
    // here therefore cannot leave a stale twin behind.
    expect(assertBaselineRow({ [LEAF_IDENTITY]: 4 }, 'src/x.js')).toEqual({ [LEAF_IDENTITY]: 4 });
    expect(() => assertBaselineRow(10, 'src/x.js')).toThrow(/RETIRED count-only form/);
    expect(() => assertBaselineRow([], 'src/x.js')).toThrow(/RETIRED count-only form/);
    expect(() => assertBaselineRow({}, 'src/x.js')).toThrow(/is empty/);
    expect(() => assertBaselineRow({ [LEAF_IDENTITY]: 0 }, 'src/x.js'))
      .toThrow(/positive safe integer/);
    expect(() => assertBaselineRow({ [LEAF_IDENTITY]: 1.5 }, 'src/x.js'))
      .toThrow(/positive safe integer/);
    expect(() => assertBaselineRow({ [LEAF_IDENTITY]: '2' }, 'src/x.js'))
      .toThrow(/positive safe integer/);
  });

  test('⚠⚠ the RETIRED exact spelling is refused STRUCTURALLY, not by a blocklist', () => {
    expect(parseLeafBaselineIdentity(LEAF_IDENTITY)).toEqual({ key: 'ghost', shape: 'record' });
    expect(parseLeafBaselineIdentity('id on factions|steadings'))
      .toEqual({ key: 'id', shape: 'factions|steadings' });
    // The exact identity carries interior spaces, so `\S+ on \S+` cannot match
    // it — no list of forbidden substrings is consulted, and none can be
    // forgotten. This is the pin that stops a schema-3 row being read as a leaf
    // row whose "shape" is a truncated origin.
    expect(() => parseLeafBaselineIdentity(IDENTITY)).toThrow(/heuristic identity is malformed/);
    expect(() => parseLeafBaselineIdentity('ghost on record @ root/record'))
      .toThrow(/heuristic identity is malformed/);
    expect(() => parseLeafBaselineIdentity('ghost on')).toThrow(/heuristic identity is malformed/);
    expect(() => parseLeafBaselineIdentity('ghost')).toThrow(/heuristic identity is malformed/);
    expect(() => parseLeafBaselineIdentity('')).toThrow(/nonempty string/);
    expect(() => validateSchema6Baseline(mutateSchema4((baseline) => {
      baseline.inventory['src/probe.js'] = { [IDENTITY]: 1 };
    }))).toThrow(/heuristic identity is malformed/);
  });

  test('fails closed on %s', () => everyRow([
    ['a schema-3 envelope', (baseline) => { baseline.schema = RETIRED_EXACT_BASELINE_SCHEMA; }],
    ['missing migration genesis', (baseline) => { delete baseline.migrationReview; }],
    ['string count', (baseline) => { baseline.inventory['src/probe.js'][LEAF_IDENTITY] = '1'; }],
    ['zero count', (baseline) => { baseline.inventory['src/probe.js'][LEAF_IDENTITY] = 0; }],
    ['empty row', (baseline) => { baseline.inventory['src/probe.js'] = {}; }],
    ['traversal file', (baseline) => {
      baseline.inventory['src/../probe.js'] = baseline.inventory['src/probe.js'];
      delete baseline.inventory['src/probe.js'];
    }],
    ['unscanned inventory file', (baseline) => {
      baseline.inventory['src/never-scanned.js'] = { [LEAF_IDENTITY]: 1 };
    }],
    ['inconsistent total', (baseline) => { baseline.total = 2; }],
    ['inconsistent identities', (baseline) => { baseline.identities = 2; }],
    ['zero sentinel floor', (baseline) => { baseline.sentinel.usableShapes = 0; }],
    // ⚠⚠ MODE MIX-UP: an EXACT-origin sentinel/stats record in a schema-4
    // envelope. The key sets are checked EXACTLY, so extra fields fail closed
    // rather than validating on the subset they share.
    ['an exact-origin sentinel record', (baseline) => {
      baseline.sentinel = {
        ...baseline.sentinel, usableOrigins: 1, originKeys: 1, transitions: 1, resolvedOrigins: 1,
      };
    }],
    ['an exact-origin scanStats record', (baseline) => {
      baseline.scanStats = { ...baseline.scanStats, resolvedOrigins: 3, depthTruncations: 0 };
    }],
    ['stats that do not conserve reads', (baseline) => { baseline.scanStats.unresolved = 1; }],
    ['stats disagreeing with the scan tree', (baseline) => { baseline.scanStats.files = 2; }],
    ['short frozen SHA', (baseline) => { baseline.frozenAtSha = 'abcdef1'; }],
    // ⚠⚠ TWO DETECTORS. A schema-4 receipt naming an EXACT-detector tool digest
    // as "current" claims provenance from an instrument that cannot complete a
    // full-tree scan — the exact failure the mint exists to make impossible.
    ['a second (exact) current scanner tool', (baseline) => {
      baseline.migrationReview.currentScannerToolDigest = scannerToolDigestOf({
        scannerSha: SHA,
        detectorTreeDigest: baseline.manifests.detectorTree.digest,
      });
    }],
    ['a second current artifact', (baseline) => {
      baseline.migrationReview.currentArtifactDigest = '7'.repeat(64);
    }],
    ['scan-config receipt drift', (baseline) => {
      baseline.migrationReview.scanConfigDigest = 'f'.repeat(64);
    }],
    ['genesis source-tree receipt drift', (baseline) => {
      baseline.migrationReview.sourceTreeDigest = 'f'.repeat(64);
    }],
    ['genesis target-inventory receipt drift', (baseline) => {
      baseline.migrationReview.targetInventoryDigest = 'f'.repeat(64);
    }],
  ], (_label, mutator) => {
    expect(() => validateSchema6Baseline(mutateSchema4(mutator))).toThrow();
  }));

  test('integrity-binds every persisted migration receipt field', () => {
    const baseline = validSchema4Baseline();
    baseline.migrationReview.reviewDigest = 'f'.repeat(64);
    expect(() => validateSchema6Baseline(baseline)).toThrow(/migrationReview digest mismatch/);
  });

  test('gate and maintenance write reject a malformed baseline before corpus execution', async () => {
    // ⚠ THE FIXTURE MUST CARRY THE LIVE SCHEMA. A predecessor-schema envelope
    // returns 1 at the schema rung before the envelope law is ever reached, so
    // it would prove the wrong refusal — this test is about the ENVELOPE
    // validator running before the corpus, not about the schema check.
    const malformed = mutateSchema10((baseline) => { delete baseline.migrationReview; });
    let corpusCalls = 0;
    const overrides = {
      baselineExists: () => true,
      readBaseline: () => malformed,
      corpusFor: async () => { corpusCalls += 1; throw new Error('must not execute'); },
    };
    await expect(run([], overrides)).rejects.toThrow(/noncanonical fields/);
    await expect(run(['--write'], overrides)).rejects.toThrow(/noncanonical fields/);
    expect(corpusCalls).toBe(0);
  });
});

describe('observed-shape schema-7 bank-by-rule envelope', () => {
  // ⚠ TITLE HELD ACROSS THE SCHEMA-9 MINT — a test title is a census key, and a
  // rename is a delete-plus-add. Schemas 8 and 9 joined schema 7 in the tagged
  // half; the assertions below say so, the name does not have to.
  test('A5: schemas 4-6 keep numeric inventory and only schema 7 admits sparse rowTags', () => {
    const retired = validSchema7Baseline();
    const baseline = validSchema8Baseline();
    const epochDark = validSchema9Baseline();
    const proseRegen = validSchema10Baseline();
    const treasuryAdmission = validSchema11Baseline();
    const genesisTies = validSchema12Baseline();
    const deadDependency = validSchema13Baseline();
    const presetLight = validSchema14Baseline();
    const live = validLiveBaseline();
    expect(validateSchema7Baseline(retired)).toBe(retired);
    expect(validateSchema8Baseline(baseline)).toBe(baseline);
    expect(validateSchema9Baseline(epochDark)).toBe(epochDark);
    expect(validateSchema10Baseline(proseRegen)).toBe(proseRegen);
    expect(validateSchema11Baseline(treasuryAdmission)).toBe(treasuryAdmission);
    expect(validateSchema12Baseline(genesisTies)).toBe(genesisTies);
    expect(validateSchema13Baseline(deadDependency)).toBe(deadDependency);
    expect(validateSchema14Baseline(presetLight)).toBe(presetLight);
    // ⭐ 15 IS RETIRED AT §893.4 and now validates its OWN literal, so it is paired with a
    // schema-15 fixture rather than with `live` — the same move every rung makes when the
    // authority passes it. `live` belongs to 16 now.
    const stableCore = validSchema15Baseline_fixture();
    expect(validateSchema15Baseline(stableCore)).toBe(stableCore);
    // ⭐ 16 IS RETIRED at the schema-17 rung and now validates its OWN literal, so it too
    // is paired with a fixture rather than with `live`. `live` belongs to 17 now.
    const companionGate = validSchema16Baseline_fixture();
    expect(validateSchema16Baseline(companionGate)).toBe(companionGate);
    // ⭐ 17 IS RETIRED at the schema-18 rung and now validates its OWN literal, so it too
    // is paired with a fixture rather than with `live`. `live` belongs to 18 now.
    const stressTopology = validSchema17Baseline_fixture();
    expect(validateSchema17Baseline(stressTopology)).toBe(stressTopology);
    // ⭐ 18 IS RETIRED at the schema-19 rung and now validates its OWN literal, so it too
    // is paired with a fixture rather than with `live`. `live` belongs to 19 now.
    const lineageReanchor = validSchema18Baseline_fixture();
    expect(validateSchema18Baseline(lineageReanchor)).toBe(lineageReanchor);
    // ⭐ 19 IS RETIRED at the schema-20 rung and now validates its OWN literal, so it too
    // is paired with a fixture rather than with `live`. `live` belongs to 20 now.
    const exemptionRetirement = validSchema19Baseline_fixture();
    expect(validateSchema19Baseline(exemptionRetirement)).toBe(exemptionRetirement);
    // ⭐ 20 IS RETIRED at the schema-21 rung and now validates its OWN literal, so it too
    // is paired with a fixture rather than with `live`. `live` belongs to 21 now.
    const bankFence = validSchema20Baseline_fixture();
    expect(validateSchema20Baseline(bankFence)).toBe(bankFence);
    // ⭐ 21 IS RETIRED at the schema-22 rung and now validates its OWN literal, so it too
    // is paired with a fixture rather than with `live`. `live` belongs to 22 now.
    const relationshipsMount = validSchema21Baseline_fixture();
    expect(validateSchema21Baseline(relationshipsMount)).toBe(relationshipsMount);
    // ⭐ 22 IS RETIRED at the schema-23 rung and now validates its OWN literal, so it too
    // is paired with a fixture rather than with `live`. `live` belongs to 23 now.
    const domainReader = validSchema22Baseline_fixture();
    expect(validateSchema22Baseline(domainReader)).toBe(domainReader);
    // ⭐ 23 IS RETIRED at the schema-24 rung and now validates its OWN literal, so it too
    // is paired with a fixture rather than with `live`. `live` belongs to 24 now.
    const editModeReaders = validSchema23Baseline_fixture();
    expect(validateSchema23Baseline(editModeReaders)).toBe(editModeReaders);
    // ⭐ 24 IS RETIRED at the schema-25 rung and now validates its OWN literal, so it too
    // is paired with a fixture rather than with `live`. `live` belongs to 25 now.
    // ⚠ THE 24/25 PAIR IS AS TIGHT AS 12/13 WAS: schema 25 re-governs schema 24's envelope
    // with NOT ONE row moved — the two registers differ in the schema number and the recorded
    // provenance and in nothing else — so the number is the ONLY thing keeping a stale freeze
    // from validating as a current one.
    const corpusRedeal = validSchema24Baseline_fixture();
    expect(validateSchema24Baseline(corpusRedeal)).toBe(corpusRedeal);
    // ⭐ 25 IS RETIRED at the schema-26 rung and now validates its OWN literal, so it too
    // is paired with a fixture rather than with `live`. `live` belongs to 26 now.
    const advisoryLockfile = validSchema25Baseline_fixture();
    expect(validateSchema25Baseline(advisoryLockfile)).toBe(advisoryLockfile);
    // ⭐ 26 IS RETIRED at the schema-27 rung and now validates its OWN literal, so it too
    // is paired with a fixture rather than with `live`. `live` belongs to 27 now.
    const fedWorld = validSchema26Baseline_fixture();
    expect(validateSchema26Baseline(fedWorld)).toBe(fedWorld);
    // ⭐ 27 IS RETIRED at the schema-28 rung and now validates its OWN literal, so it too
    // is paired with a fixture rather than with `live`. `live` belongs to 28 now.
    // ⚠ THE 27/28 PAIR IS AS TIGHT AS 24/25 WAS: schema 28 re-governs schema 27's register with
    // NOT ONE row moved, so the number is the ONLY thing keeping a stale freeze from validating
    // as a current one.
    const windowRung1 = validSchema27Baseline_fixture();
    expect(validateSchema27Baseline(windowRung1)).toBe(windowRung1);
    // ⭐ 28 IS RETIRED at the schema-29 rung and now validates its OWN literal, so it too
    // is paired with a fixture rather than with `live`. `live` belongs to 29 now.
    const tierCoverage = validSchema28Baseline_fixture();
    expect(validateSchema28Baseline(tierCoverage)).toBe(tierCoverage);
    // ⭐ 29 IS RETIRED at the schema-30 rung and now validates its OWN literal, so it too
    // is paired with a fixture rather than with `live`. `live` belongs to 30 now.
    const migrationDirection = validSchema29Baseline_fixture();
    expect(validateSchema29Baseline(migrationDirection)).toBe(migrationDirection);
    // ⭐ 30 IS RETIRED at the schema-31 rung (the people car's landing) and validates its OWN
    // literal, paired with a fixture; `live` belongs to 31 now.
    const peopleCast = validSchema30Baseline_fixture();
    expect(validateSchema30Baseline(peopleCast)).toBe(peopleCast);
    // ⭐ 31 IS RETIRED at the schema-32 rung (MERGE-CAR) and validates its OWN literal, paired
    // with a fixture; `live` belongs to 32 now.
    const peopleLanding = validSchema31Baseline_fixture();
    expect(validateSchema31Baseline(peopleLanding)).toBe(peopleLanding);
    expect(() => validateSchema31Baseline(live)).toThrow(/is not schema 31/);
    expect(() => validateSchema32Baseline(peopleLanding)).toThrow(/is not schema 32/);
    // ⭐ 32 IS RETIRED at the schema-33 rung (MERGE-WAVE, W2 DEF) and validates its OWN literal, paired
    // with a fixture; `live` belongs to 33 now.
    const carMerge = validSchema32Baseline_fixture();
    expect(validateSchema32Baseline(carMerge)).toBe(carMerge);
    expect(() => validateSchema32Baseline(live)).toThrow(/is not schema 32/);
    expect(() => validateSchema33Baseline(carMerge)).toThrow(/is not schema 33/);
    // ⭐ 33 IS RETIRED at the schema-34 rung (MERGE-WAVE, FIX-FOOD-ISOLATION) and validates its OWN literal.
    const waveW2 = validSchema33Baseline_fixture();
    expect(validateSchema33Baseline(waveW2)).toBe(waveW2);
    expect(() => validateSchema33Baseline(live)).toThrow(/is not schema 33/);
    expect(() => validateSchema34Baseline(waveW2)).toThrow(/is not schema 34/);
    // ⭐ 34 IS RETIRED at the schema-35 rung (MERGE-WAVE, FIX-PUBLIC-VEIL) and validates its OWN literal.
    const waveFood = validSchema34Baseline_fixture();
    expect(validateSchema34Baseline(waveFood)).toBe(waveFood);
    expect(() => validateSchema34Baseline(live)).toThrow(/is not schema 34/);
    expect(() => validateSchema35Baseline(waveFood)).toThrow(/is not schema 35/);
    // ⭐ 35 IS RETIRED at the schema-36 rung (MERGE-TRAIN, ALLEGIANCE-CAR1) and validates its OWN literal.
    const waveVeil = validSchema35Baseline_fixture();
    expect(validateSchema35Baseline(waveVeil)).toBe(waveVeil);
    expect(() => validateSchema35Baseline(live)).toThrow(/is not schema 35/);
    expect(() => validateSchema36Baseline(waveVeil)).toThrow(/is not schema 36/);
    // ⭐ 36 IS RETIRED at the schema-37 rung (MERGE-TRAIN, ALLEGIANCE-CAR2) and validates its OWN literal.
    const trainCar1 = validSchema36Baseline_fixture();
    expect(validateSchema36Baseline(trainCar1)).toBe(trainCar1);
    expect(() => validateSchema36Baseline(live)).toThrow(/is not schema 36/);
    expect(() => validateSchema37Baseline(trainCar1)).toThrow(/is not schema 37/);
    // ⭐ 37 IS RETIRED at the schema-38 rung (MERGE-TRAIN, ALLEGIANCE-CAR3) and validates its OWN literal.
    const trainCar2 = validSchema37Baseline_fixture();
    expect(validateSchema37Baseline(trainCar2)).toBe(trainCar2);
    expect(() => validateSchema37Baseline(live)).toThrow(/is not schema 37/);
    expect(() => validateSchema38Baseline(trainCar2)).toThrow(/is not schema 38/);
    // ⭐ 38 IS RETIRED at the schema-39 rung (MERGE-TRAIN, ALLEGIANCE-CAR4) and validates its OWN literal.
    const trainCar3 = validSchema38Baseline_fixture();
    expect(validateSchema38Baseline(trainCar3)).toBe(trainCar3);
    expect(() => validateSchema38Baseline(live)).toThrow(/is not schema 38/);
    expect(() => validateSchema39Baseline(trainCar3)).toThrow(/is not schema 39/);
    // ⭐ 39 IS RETIRED at the schema-40 rung (SW-B7b, the public prose writer) and validates its OWN literal.
    const trainCar4 = validSchema39Baseline_fixture();
    expect(validateSchema39Baseline(trainCar4)).toBe(trainCar4);
    expect(() => validateSchema39Baseline(live)).toThrow(/is not schema 39/);
    expect(() => validateSchema40Baseline(trainCar4)).toThrow(/is not schema 40/);
    // ⭐ 40 IS RETIRED at the schema-41 rung (STYLE-2-MERGE closing act 5, the played-worlds writer) and validates its OWN literal.
    const publicProse = validSchema40Baseline_fixture();
    expect(validateSchema40Baseline(publicProse)).toBe(publicProse);
    expect(() => validateSchema40Baseline(live)).toThrow(/is not schema 40/);
    expect(() => validateSchema41Baseline(publicProse)).toThrow(/is not schema 41/);
    // ⭐ 41 IS RETIRED at the schema-42 rung (the agreement lane's tier seed (STYLE-2-MERGE point 47, STOP 47a)) and validates its OWN literal.
    const playedWorlds = validSchema41Baseline_fixture();
    expect(validateSchema41Baseline(playedWorlds)).toBe(playedWorlds);
    expect(() => validateSchema41Baseline(live)).toThrow(/is not schema 41/);
    expect(() => validateSchema42Baseline(playedWorlds)).toThrow(/is not schema 42/);
    // ⭐ 42 IS RETIRED at the schema-43 rung (the close of the round of 2026-11-14/15, the chair's ruling OR2) and validates its OWN literal.
    const tierSeed = validSchema42Baseline_fixture();
    expect(validateSchema42Baseline(tierSeed)).toBe(tierSeed);
    expect(() => validateSchema42Baseline(live)).toThrow(/is not schema 42/);
    expect(() => validateSchema43Baseline(tierSeed)).toThrow(/is not schema 43/);
    // ⭐ 43 IS RETIRED at the schema-44 rung (the close's final pass) and validates its OWN literal.
    const closeRound = validSchema43Baseline_fixture();
    expect(validateSchema43Baseline(closeRound)).toBe(closeRound);
    expect(() => validateSchema43Baseline(live)).toThrow(/is not schema 43/);
    expect(() => validateSchema44Baseline(closeRound)).toThrow(/is not schema 44/);
    // ⭐ 44 IS RETIRED at the schema-45 rung (the last close, CL26) and validates its OWN literal.
    const finalPass = validSchema44Baseline_fixture();
    expect(validateSchema44Baseline(finalPass)).toBe(finalPass);
    expect(() => validateSchema44Baseline(live)).toThrow(/is not schema 44/);
    expect(() => validateSchema45Baseline(finalPass)).toThrow(/is not schema 45/);
    // ⭐ 45 IS RETIRED at the schema-46 rung (the fortune merits writer's admission, the chair's ruling of 2026-11-20 22:18 UTC) and validates its OWN literal.
    const lastClose = validSchema45Baseline_fixture();
    expect(validateSchema45Baseline(lastClose)).toBe(lastClose);
    expect(() => validateSchema45Baseline(live)).toThrow(/is not schema 45/);
    expect(() => validateSchema46Baseline(lastClose)).toThrow(/is not schema 46/);
    // ⭐ 46 IS RETIRED at the schema-47 rung (the rename tail's two save-time writers, the twelfth chair's rulings of 2026-11-29 21:28 and 21:33 UTC) and validates its OWN literal.
    const fortuneMerits = validSchema46Baseline_fixture();
    expect(validateSchema46Baseline(fortuneMerits)).toBe(fortuneMerits);
    // ⭐ 47 IS RETIRED at the schema-48 rung (THE CLOSE, 2026-12-02) and validates its OWN literal.
    const renameTail = validSchema47Baseline_fixture();
    expect(validateSchema47Baseline(renameTail)).toBe(renameTail);
    // 48 IS RETIRED at the schema-49 rung (the text cleaner's lockfile bump, 2026-12-22) and validates its OWN literal.
    const closeMerge = validSchema48Baseline_fixture();
    expect(validateSchema48Baseline(closeMerge)).toBe(closeMerge);
    expect(validateSchema49Baseline(live)).toBe(live);
    expect(() => validateSchema46Baseline(live)).toThrow(/is not schema 46/);
    expect(() => validateSchema47Baseline(live)).toThrow(/is not schema 47/);
    expect(() => validateSchema47Baseline(fortuneMerits)).toThrow(/is not schema 47/);
    expect(() => validateSchema48Baseline(renameTail)).toThrow(/is not schema 48/);
    expect(() => validateSchema48Baseline(live)).toThrow(/is not schema 48/);
    expect(() => validateSchema49Baseline(closeMerge)).toThrow(/is not schema 49/);
    expect(() => validateSchema30Baseline(live)).toThrow(/is not schema 30/);
    expect(() => validateSchema31Baseline(peopleCast)).toThrow(/is not schema 31/);
    expect(() => validateSchema29Baseline(live)).toThrow(/is not schema 29/);
    expect(() => validateSchema30Baseline(migrationDirection)).toThrow(/is not schema 30/);
    expect(() => validateSchema30Baseline(tierCoverage)).toThrow(/is not schema 30/);
    expect(() => validateSchema28Baseline(migrationDirection)).toThrow(/is not schema 28/);
    expect(() => validateSchema28Baseline(live)).toThrow(/is not schema 28/);
    expect(() => validateSchema29Baseline(tierCoverage)).toThrow(/is not schema 29/);
    expect(() => validateSchema29Baseline(windowRung1)).toThrow(/is not schema 29/);
    expect(() => validateSchema27Baseline(tierCoverage)).toThrow(/is not schema 27/);
    expect(() => validateSchema27Baseline(live)).toThrow(/is not schema 27/);
    expect(() => validateSchema28Baseline(windowRung1)).toThrow(/is not schema 28/);
    expect(() => validateSchema28Baseline(fedWorld)).toThrow(/is not schema 28/);
    expect(() => validateSchema26Baseline(live)).toThrow(/is not schema 26/);
    expect(() => validateSchema27Baseline(fedWorld)).toThrow(/is not schema 27/);
    expect(() => validateSchema27Baseline(advisoryLockfile)).toThrow(/is not schema 27/);
    expect(() => validateSchema25Baseline(live)).toThrow(/is not schema 25/);
    expect(() => validateSchema26Baseline(advisoryLockfile)).toThrow(/is not schema 26/);
    expect(() => validateSchema26Baseline(corpusRedeal)).toThrow(/is not schema 26/);
    expect(() => validateSchema23Baseline(live)).toThrow(/is not schema 23/);
    expect(() => validateSchema24Baseline(live)).toThrow(/is not schema 24/);
    expect(() => validateSchema24Baseline(editModeReaders)).toThrow(/is not schema 24/);
    expect(() => validateSchema24Baseline(domainReader)).toThrow(/is not schema 24/);
    expect(() => validateSchema25Baseline(corpusRedeal)).toThrow(/is not schema 25/);
    expect(() => validateSchema25Baseline(editModeReaders)).toThrow(/is not schema 25/);
    expect(() => validateSchema19Baseline(live)).toThrow(/is not schema 19/);
    expect(() => validateSchema20Baseline(live)).toThrow(/is not schema 20/);
    expect(() => validateSchema21Baseline(live)).toThrow(/is not schema 21/);
    expect(() => validateSchema21Baseline(bankFence)).toThrow(/is not schema 21/);
    expect(() => validateSchema22Baseline(live)).toThrow(/is not schema 22/);
    expect(() => validateSchema22Baseline(relationshipsMount)).toThrow(/is not schema 22/);
    expect(() => validateSchema23Baseline(exemptionRetirement)).toThrow(/is not schema 23/);
    expect(() => validateSchema23Baseline(domainReader)).toThrow(/is not schema 23/);
    expect(() => validateSchema7Baseline(baseline)).toThrow(/is not schema 7/);
    expect(() => validateSchema8Baseline(retired)).toThrow(/is not schema 8/);
    // ⚠ EVERY ADJACENT PAIR IS PINNED IN BOTH DIRECTIONS FOR ONE REASON: FOUR
    // schemas now share one tagged envelope law, so the only thing keeping them
    // from meaning each other is the NUMBER each accepts. ⚠⚠ THE 9/10 PAIR IS
    // THE ONE THAT MATTERS MOST RIGHT NOW — schema 10 re-governs schema 9's
    // envelope with NOTHING ELSE CHANGED, so these two are byte-identical in
    // every field except the number, and a validator that shrugged at the
    // number would accept a stale freeze as a current one.
    expect(() => validateSchema9Baseline(baseline)).toThrow(/is not schema 9/);
    expect(() => validateSchema8Baseline(epochDark)).toThrow(/is not schema 8/);
    expect(() => validateSchema7Baseline(epochDark)).toThrow(/is not schema 7/);
    expect(() => validateSchema10Baseline(epochDark)).toThrow(/is not schema 10/);
    expect(() => validateSchema11Baseline(epochDark)).toThrow(/is not schema 11/);
    // …and the LIVE validator names 12, so every retired rung above keeps its own number.
    // ⚠ THE 11/12 PAIR IS NOW THE TIGHTEST ONE: schema 12 re-governs schema 11's envelope
    // with NOTHING ELSE CHANGED — not even a detector byte — so these two are identical in
    // every field except the number, and only the number keeps a stale freeze from
    // validating as a current one.
    expect(() => validateSchema12Baseline(epochDark)).toThrow(/is not schema 12/);
    expect(() => validateSchema11Baseline(live)).toThrow(/is not schema 11/);
    expect(() => validateSchema12Baseline(treasuryAdmission)).toThrow(/is not schema 12/);
    // ⚠ THE 12/13 PAIR: schema 13 re-governs schema 12's envelope with NOT ONE row moved —
    // the two baselines differ in the schema number and the recorded package digests and in
    // nothing else.
    expect(() => validateSchema13Baseline(epochDark)).toThrow(/is not schema 13/);
    expect(() => validateSchema13Baseline(genesisTies)).toThrow(/is not schema 13/);
    // ⚠⚠ THE 13/14 PAIR: schema 14 re-governs schema 13's envelope with NOT ONE row moved
    // AND NOT ONE recorded digest differing outside the three instrument files — a widened
    // detector clause that convicts nothing in the live manifest leaves the two baselines
    // identical in every field except the number and the scanner provenance.
    expect(() => validateSchema14Baseline(epochDark)).toThrow(/is not schema 14/);
    expect(() => validateSchema14Baseline(genesisTies)).toThrow(/is not schema 14/);
    expect(() => validateSchema14Baseline(deadDependency)).toThrow(/is not schema 14/);
    expect(() => validateSchema13Baseline(presetLight)).toThrow(/is not schema 13/);
    // …and the LIVE validator names 15. ⚠⚠ THE 14/15 PAIR IS AS TIGHT AS 13/14 WAS AND FOR
    // the same reason: schema 15's rung is CLASSIFICATION-ONLY, so the cured register
    // reproduces schema 14's row for row and the two baselines differ in the number and
    // the scanner provenance ALONE. The number is the only thing keeping a stale freeze
    // from validating as a current one.
    expect(() => validateSchema15Baseline(epochDark)).toThrow(/is not schema 15/);
    expect(() => validateSchema15Baseline(genesisTies)).toThrow(/is not schema 15/);
    expect(() => validateSchema15Baseline(deadDependency)).toThrow(/is not schema 15/);
    expect(() => validateSchema15Baseline(presetLight)).toThrow(/is not schema 15/);
    expect(() => validateSchema14Baseline(live)).toThrow(/is not schema 14/);
    expect(() => validateSchema13Baseline(live)).toThrow(/is not schema 13/);
    expect(() => validateSchema12Baseline(live)).toThrow(/is not schema 12/);
    expect(() => validateSchema9Baseline(live)).toThrow(/is not schema 9/);
    expect(() => validateSchema8Baseline(live)).toThrow(/is not schema 8/);
    expect(() => validateSchema7Baseline(live)).toThrow(/is not schema 7/);
    expect(typeof baseline.inventory['src/probe.js'][LEAF_IDENTITY]).toBe('number');
    for (const [schema, validate] of [
      [RETIRED_UNFILTERED_LEAF_BASELINE_SCHEMA, validateSchema4Baseline],
      [RETIRED_FILTERED_LEAF_BASELINE_SCHEMA, validateSchema5Baseline],
      [RETIRED_SURFACE_FILTERED_LEAF_BASELINE_SCHEMA, validateSchema6Baseline],
    ]) {
      expect(() => validate({ ...baseline, schema })).toThrow(/noncanonical fields/);
      expect(() => validate({ ...epochDark, schema })).toThrow(/noncanonical fields/);
      expect(() => validate({ ...live, schema })).toThrow(/noncanonical fields/);
    }
  });

  test('A5 fails closed on %s', () => everyRow([
    ['missing rowTags', (baseline) => { delete baseline.rowTags; }],
    ['empty per-file row', (baseline) => { baseline.rowTags['src/probe.js'] = {}; }],
    ['orphan identity', (baseline) => {
      baseline.rowTags['src/probe.js']['other on record'] = baseline.rowTags['src/probe.js'][LEAF_IDENTITY];
    }],
    ['orphan file', (baseline) => {
      baseline.rowTags['src/other.js'] = baseline.rowTags['src/probe.js'];
    }],
    ['bad rule', (baseline) => {
      baseline.rowTags['src/probe.js'][LEAF_IDENTITY].rule = 'exempt';
    }],
    ['blank reason', (baseline) => {
      baseline.rowTags['src/probe.js'][LEAF_IDENTITY].reason = ' ';
    }],
    ['multiline reason', (baseline) => {
      baseline.rowTags['src/probe.js'][LEAF_IDENTITY].reason = 'first\nsecond';
    }],
    ['too-long reason', (baseline) => {
      baseline.rowTags['src/probe.js'][LEAF_IDENTITY].reason = 'x'.repeat(241);
    }],
    ['extra tag field', (baseline) => {
      baseline.rowTags['src/probe.js'][LEAF_IDENTITY].extra = true;
    }],
  ], (_label, mutator) => {
    expect(() => validateSchema7Baseline(mutateSchema7(mutator))).toThrow();
    expect(() => validateSchema8Baseline(mutateSchema8(mutator))).toThrow();
    expect(() => validateSchema9Baseline(mutateSchema9(mutator))).toThrow();
    expect(() => validateSchema10Baseline(mutateSchema10(mutator))).toThrow();
  }));

  test('A5 independently integrity-binds the sparse tag map', () => {
    const baseline = validSchema7Baseline();
    baseline.rowTags['src/probe.js'][LEAF_IDENTITY].reason = 'changed after signing';
    expect(() => validateSchema7Baseline(baseline)).toThrow(/rowTags digest mismatch/);
    const retired = validSchema8Baseline();
    retired.rowTags['src/probe.js'][LEAF_IDENTITY].reason = 'changed after signing';
    expect(() => validateSchema8Baseline(retired)).toThrow(/rowTags digest mismatch/);
    const epochDark = validSchema9Baseline();
    epochDark.rowTags['src/probe.js'][LEAF_IDENTITY].reason = 'changed after signing';
    expect(() => validateSchema9Baseline(epochDark)).toThrow(/rowTags digest mismatch/);
    const live = validSchema10Baseline();
    live.rowTags['src/probe.js'][LEAF_IDENTITY].reason = 'changed after signing';
    expect(() => validateSchema10Baseline(live)).toThrow(/rowTags digest mismatch/);
  });
});
