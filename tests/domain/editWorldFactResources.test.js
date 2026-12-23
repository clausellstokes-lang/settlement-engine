/**
 * editWorldFactResources.test.js — EM-B2b2's ACCEPTANCE BATTERY (A1 to A6).
 *
 * THE PROPERTY: the DM's word for `worldFact.resources` SURVIVES the step that resolves the
 * nearby-resource roster. EM-B2b routes an edited world fact into `config′` at its declared
 * `inputKey`, and for this one fact that key is `nearbyResources` — the very key
 * `src/generators/steps/resolveResources.js` RE-ROLLS in random mode and writes back onto
 * `record.config`. So the DM's roster stood only where the rolled roster happened to equal it.
 *
 * ⛔ THE MEASUREMENT THIS BATTERY EXISTS TO MOVE, reproduced at this branch's base (795d2a582)
 * before a line was written, over the live 63-row census corpus with the layer holding exactly
 * `worldFact:world:resources -> ['magical_node']`:
 *
 *     the DM's roster stands at `record.config.nearbyResources` on  1 of 63 rows.
 *
 * That is the estate's cardinal applied-looking-and-absent class in its second form: EM-B2b's
 * route reports APPLIED on all 63 and the fact the DM edited moves on one. Every arm below is
 * green only because that number moved.
 *
 * ⭐ THE CURE IS A MARK `config′` ALREADY CARRIES, NEVER A NEW FLAG. A new config key would be
 * spread onto `effectiveConfig` by `resolveConfig` and land on `record.config`, and a persisted
 * shape is the owner's. In RANDOM mode the roster key is GENERATOR-OWNED and the wizard writes
 * `null` into it, so an ARRAY there is an authored premise — unless it is the step's own resolved
 * echo, which always carries the `nearbyResourcesNative` sidecar beside it. A6 is that negative
 * control and it is the load-bearing half of the mechanism.
 *
 * ⭐ EVERY ASSERTED SET IS IMPORTED FROM ITS PRODUCER — the declaration table from EM-A1, the
 * record path from EM-R0a's register, the option set from its own home, the corpus from the
 * census helper. The only literals are the PRE-CHANGE digests of A2 and A6, and they were
 * captured BY COPY from the planted pre-change step rather than re-recorded from this tree.
 */
import { createHash } from 'node:crypto';

import { describe, expect, it } from 'vitest';

import { EMPTY_DM_LAYER, rederive } from '../../src/domain/edit/dmLayer.js';
import { FIELD_DECLARATIONS, declarationsFor } from '../../src/domain/edit/fieldDeclarations.js';
import { GENERATION_TIER1 } from '../../src/domain/generation/generationForkRegistry.js';
import { deriveRegenerationDelta } from '../../src/domain/regenerationDelta.js';
import { RESOURCE_DATA } from '../../src/data/resourceData.js';
import { MONSTER_THREAT_TIERS } from '../../src/data/monsterThreat.js';
import { STRESS_TYPE_MAP } from '../../src/data/stressTypes.js';
import { CULTURES, TERRAINS } from '../../src/domain/worldFactOptions.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { getStepMeta } from '../../src/generators/pipeline.js';
import { censusCorpus } from '../helpers/generationForkCensus.js';

const sha = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');

/** The injected handles, built the way the store's lazy seat builds them. */
const ENGINE = Object.freeze({ run: generateSettlementPipeline, getStepMeta });

/** EM-P3's canonical sets on the consult, each IMPORTED from the home WORLD_FACT_SOURCES cites. */
const OPTION_SETS = Object.freeze({
  terrain: TERRAINS,
  culture: CULTURES,
  monsterThreat: MONSTER_THREAT_TIERS,
  stressors: Object.keys(STRESS_TYPE_MAP),
  resources: Object.keys(RESOURCE_DATA),
});
const DECLARATIONS = Object.freeze({
  declarationsFor,
  worldFactOptions: (field) => OPTION_SETS[field] ?? [],
});

const layerOf = (pairs) => ({
  roots: Object.fromEntries(pairs), worldFacts: {}, minted: {}, phantoms: {},
});
const ROOT_KEY = 'worldFact:world:resources';

/** THE DM'S WORD. One member, a real key of the option set, and a RARE one: A1's anti-vacuity. */
const DM_ROSTER = Object.freeze(['magical_node']);

/** The DECLARED record leaf of one world fact, read from EM-R0a's register through its own tier1. */
function declaredLeafOf(field) {
  const row = FIELD_DECLARATIONS.worldFact.find((each) => each.field === field);
  const held = GENERATION_TIER1.find((each) => each.step === row.tier1.step && each.key === row.tier1.key);
  return held?.recordPath ?? null;
}

/** Read a `record.a.b` path off a settlement, own-keys only. */
function readAt(record, path) {
  let cursor = record;
  for (const segment of String(path).split('.').slice(1)) {
    if (!cursor || typeof cursor !== 'object' || !Object.hasOwn(cursor, segment)) return { found: false, value: undefined };
    cursor = cursor[segment];
  }
  return { found: true, value: cursor };
}

const census = censusCorpus();

/** One world, and the config the save stored for it — the B2b battery's own idiom. */
function worldFor(row) {
  const { _seed: seed, ...config } = row;
  return { config, seed, record: generateSettlementPipeline(config, null, { seed, customContent: {} }) };
}

/**
 * THE THREE FIXED ROWS, by INDEX into the live census so the corpus stays the producer. Chosen
 * across two tiers and two trade routes; each one carried the DM's word on NEITHER at the base.
 */
const FIXED = Object.freeze([0, 21, 42]);

/**
 * ⛔ THE PRE-CHANGE DIGESTS, CAPTURED BY COPY AND NEVER RE-RECORDED. Measured at 795d2a582 with
 * `git show HEAD:src/generators/steps/resolveResources.js` planted over the tree (sha256
 * 62e16d59b75cb173e741da40db8e6208bd021c43696a9f5d9b18fbbecaa70145) and the tree restored
 * byte-identically afterwards. `derived` is the no-layer re-derivation, which at the base equals
 * the fresh generation exactly; `replay` is the RESOLVED `record.config` handed back in as a
 * generation input, which is the shape A6 proves this change cannot see.
 */
const PRE_CHANGE = Object.freeze({
  0: Object.freeze({
    derived: 'be103b9ddd509ec5a64ab871e2dc5435eebb6426c43daf076806fe95939bc254',
    replay: 'b2fbe6d288fb2433cc86eb9d6a48245a9af18aa74c2bc5d1c7d77acb7410e966',
  }),
  21: Object.freeze({
    derived: 'f468b0f9eee09dc27ab763484a5b001b0c001f56a46eec9fd63c0acc0b3dbce3',
    replay: '2021b6773b6700843fe608d50ca2da3e489e2701c90de37a02f54b46ac8b6a9d',
  }),
  42: Object.freeze({
    derived: '1672f3a8486872aef8caa6f73b80f4ca32249bb96bae0f8a3f8a069c3c9b32cf',
    replay: '6b6671854345aa439b4c14a41b40b96a6e65e2b066cc99984f7df6945625a254',
  }),
});
// ── RE-CAPTURED 2026-10-01, the urban band (ODQ §934.86), BY THE SAME PLANT AND NEVER FROM THE LIVE STEP ALONE ─────
// The three rows' worlds moved with the rebuilt institution registry, so all six digests moved. They were re-captured
// the way the block above says: `git show dde845c15^:src/generators/steps/resolveResources.js` (sha256 62e16d59...,
// the pre-EM-B2b2 step, unchanged since but for B2b2's own +31 lines) planted over a COPY of this tree (0411738d2, whose generator is
// c9bf28ca8's; never over this checkout), and the three rows' fresh generation and replay hashed. The planted pre-change step and
// the live step produced the SAME six digests, so this change still moves not one byte of the no-edit path, and the
// re-capture is attributable to the urban band alone. Row 21's `derived` is the re-recorded golden master's own row
// 'town|germanic|plains|road|civilized|golden-master-v3' (917834e22), which the census arm A1 also pins.

// ── RE-CAPTURED 2026-10-02, the Voice Program wave 2 (ODQ §934.88), BY THE SAME PLANT ─────────────────────────────────
// The three rows' arrival scene and pressure sentence are now drawn from their own streams (ed3768dc1), so all six digests
// moved again. Re-captured as above: `git show dde845c15^:src/generators/steps/resolveResources.js` (sha256 62e16d59...)
// planted over a COPY of this tree at 426c7f7b4 (never over this checkout), and the three rows' fresh generation and
// replay hashed. The planted step and the live step produced the SAME six digests, so EM-B2b2 still moves no byte of
// the no-edit path. Row 21's `derived` is the re-recorded golden master's control row (a7202d720).
// ── RE-CAPTURED 2026-10-02 AGAIN, the Voice Program wave 3 (ODQ §934.88), BY THE SAME PLANT ──────────────────────────
// The three rows' arrival scenes are now composed beat by beat (d2dfd88b5), so all six digests moved again. Re-captured
// as above: the pre-EM-B2b2 step (sha256 62e16d59...) planted over a COPY of this tree at ff0d296bf, and the planted step
// and the live step produced the SAME six digests. Row 21's `derived` is the re-recorded golden's control row (dc8a022e1).
// ── RE-CAPTURED 2026-10-02 A THIRD TIME, the Voice Program wave 4 block 1 (ODQ §934.88), BY THE SAME PLANT ─────────────
// The three rows' arrival hooks now name only structures they hold (e76ea7f3c), so all six digests moved again. The
// pre-EM-B2b2 step (sha256 62e16d59...) planted over a COPY of this tree at 310e57f06 and the live step produced the SAME
// six digests. Row 21's `derived` is the re-recorded golden's control row (6990709a0).
// ── RE-CAPTURED 2026-10-30, the dossier consolidation's service re-map (ODQ §934.101), BY THE SAME PLANT (cure lane T12) ──
// Rows 21 and 42 moved (four digests); row 0 did not. BISECTED, not assumed: `git bisect` between eb8cd386 (the wave-4
// re-capture, digests equal to the block above) and 46109419 names f39d5ae2 (services: register every catalog service name,
// RS-1..RS-13) the first commit at which they move, and the program's later generator shifts (lane T1's arrival market gate,
// no-market pool and migration direction, 07184d91..8bc953c7) move none of the three rows. The cause is the signed shift
// docs/shift-records/2026-10-30-service-category-fidelity.json. Re-captured as above: the pre-EM-B2b2 step (12c437de4, fetched
// raw; sha256 62e16d59...) planted over a COPY of this tree at ffb4df58 (a detached probe worktree, never this checkout, and
// restored to 1c069be1...), and the planted step and the live step produced the SAME six digests, so EM-B2b2 still moves no
// byte of the no-edit path. Row 21's `derived` is the re-recorded golden's control row (b16b40bb, lane S's signed re-record).
describe('EM-B2b2 — the DM\'s nearby-resources word survives resolveResources', () => {
  it('A1 — THE DM\'S ROSTER STANDS AT ITS OWN DECLARED LEAF: byte-equal on three fixed seeds, and carried on every census row', () => {
    // ANTI-VACUITY FIRST. The leaf is read from EM-R0a's register through the row's own tier1
    // pointer, and the plant is a real member of the option set the consult serves; if either
    // moved, every claim below would be green on nothing.
    const leaf = declaredLeafOf('resources');
    expect(leaf, 'the resources row\'s tier1 pair resolves on GENERATION_TIER1').toBe('record.config.nearbyResources');
    expect(census.length, 'the census corpus is live').toBe(63);
    expect(OPTION_SETS.resources.includes(DM_ROSTER[0]), 'the DM\'s word is a real member of the '
      + 'option set, or the re-derivation below would be refused rather than carried').toBe(true);
// ── RE-CAPTURED 2026-10-31, one faction set (GS-2, ODQ §934.101), BY THE SAME PLANT (lane G2) ─────────────────────────
// All three rows moved (six digests): every world's factions[] is now the power-faction projection and its conflicts the
// crossing rivalries, derived at assembly (docs/shift-records/2026-10-31-one-faction-set.json). Re-captured as above: the
// pre-EM-B2b2 step (sha256 62e16d59..., scratchpad probe-src) planted over a COPY of this tree at the lane's manifest re-record (the detached
// proof worktree, never this checkout, restored afterwards), and the planted step and the live step produced the SAME
// six digests, so EM-B2b2 still moves no byte of the no-edit path. Row 21's `derived` is the re-recorded golden's control
// row (the GS-2 golden re-record).
// ── RE-CAPTURED 2026-10-31, tension variety (GS-1, ODQ §934.101), BY THE SAME PLANT (lane G3) ────────────────────────
// All three rows moved (six digests): every tie's description and tension are drawn without replacement from eight-variant
// pools, the index stored on the tie (docs/shift-records/2026-10-31-tension-variety.json). Re-captured as above: the
// pre-EM-B2b2 step (scratchpad probe-src/resolveResources.preB2b2.js, sha256 62e16d59...) planted over a COPY of this tree
// at the lane's committed tip (the detached worktree wt-G3-plant, never this checkout, restored afterwards), and the planted
// step and the live step produced the SAME six digests, so EM-B2b2 still moves no byte of the no-edit path. Row 21's
// `derived` is the re-recorded golden's control row (the GS-1 golden re-record).
// ── RE-CAPTURED 2026-11-04, the coherence and scale window (ODQ §934.104), BY THE SAME PLANT (REGISTERS seat, the chair's
// ruling 4) ──────────────────────────────────────────────────────────────────────────────────────────────────────────────
// All three rows moved (six digests) from FOOD-1 (the food base numbers) onward, traced by stage in DOORS-4; the window's
// later shifts (FOOD-2/3, SIZE, DEFENSE-2) moved them again under their signed records. Re-captured as above: the
// pre-EM-B2b2 step (fetched raw at dde845c15^, sha256 62e16d59...) planted over a COPY of this tree at the composed tip
// 8cd65978e (a scratchpad copy, never this checkout), and the planted step and the live step produced the SAME six
// digests, so EM-B2b2 still moves no byte of the no-edit path. Row 21's `derived` is the re-recorded golden's control row
// (b1b9502a, generationForkCensus GOLDEN_CONTROL_HASH after DOORS record 9).
// ── RE-CAPTURED 2026-11-05, the rung-1 landing (ODQ §934.105), BY THE SAME PLANT (LANDING-5, the chair's ruling 4) ──
// All six digests moved. BISECTED BY FIRST-PARENT STAGE, not assumed: the rows' fresh, derived and replay digests were
// hashed at every stage of the landing — at 1264a8152^ they equal the 2026-11-04 block byte for byte, and at 54daafda3
// they equal the landed tip's. They move at X-46 car 1 1264a8152, car 2 d4bf6431c, CRISIS d3e072368, TERRAIN-POOLS
// ac09ea83b (row 21), SELF-VOUCH 0be13b5cb, X-46 car 3 90dc22f18, SELF-VOUCH I5 cdc949867, PLACE-NOT-TIER 6129c300d
// (rows 21, 42), PINS 37b1e746d (rows 0, 42), TRUTH unit D 844acaccc, X-46 car 3 I7 6ca454d2b, F5 7e28a6331 (row 21),
// F6 6d84aa834, F1 5e9ffb220 and F10 54daafda3 (row 21); every other stage moves none of them. Re-captured as above: the
// pre-EM-B2b2 step (12c437de4, sha256 62e16d59...) planted over a COPY of this tree at 9072bca04 (a detached probe
// worktree, never this checkout), and the planted step and the live step produced the SAME six digests, so EM-B2b2
// still moves no byte of the no-edit path; on every row the fresh generation equals the dormant re-derivation. Row 21's
// `derived` (0dfd25bc) is the landed golden's control row.
// ── RE-CAPTURED 2026-11-07, the pool census composed on rung 1's final 1bff51c6d (LANDING-R2, ODQ §934.105), BY THE SAME
// PLANT ── All six digests moved. Rung 1's final reads the block above (this file green there); the census side f5dc50c6b
// red. The cause is the census's generator changes, the same 33 lane commits the generator golden's record names
// (docs/shift-records/2026-11-06-rung2-01-census-composed-generator-master.json, the chair's ruled exception: per-cause
// stages are unbuildable on this landing); MEASURED on its own lineage, 73fa1a1e7 (reader-tonight-wants R11 unit 3, the
// all-525 golden mover) moves all six against its parent 7f0632463, whose six digests equal the block above byte for
// byte. Re-captured: the pre-EM-B2b2 step (12c437de4, sha256 62e16d59...) planted over a COPY of the tip dd2aab21d (a
// scratch archive, never this checkout) and the live step produced the SAME six digests, so EM-B2b2 still moves no byte
// of the no-edit path; on every row the fresh generation equals the dormant re-derivation. Row 21's `derived`
// (b933a9c0) is the re-recorded golden's control row.

// ── RE-CAPTURED 2026-11-07, the wiring wave's writer lane W0 (ODQ §934.105, R-W7), BY THE SAME PLANT ─────────────────
// All six digests moved with the lane's records 02-05 (one import share, one food-source count, the legacy annotations
// dated at birth and the date in one home; record 01 moves none of the three rows, which draw no migration). Row 21's
// `derived` is the golden control row, traced record by record in generationForkCensus.test.js (0dfd25bc -> 27d34617);
// rows 0 and 42 measured at the lane tip. Re-captured as above: the pre-EM-B2b2 step (12c437de4, sha256 62e16d59...)
// planted over a COPY of this tree at 1dd31a377 (a detached probe worktree, never this checkout), and the planted step
// and the live step produced the SAME six digests, so EM-B2b2 still moves no byte of the no-edit path; on every row the
// fresh generation equals the dormant re-derivation.
// ── RE-CAPTURED 2026-11-08, MERGE-CAR (the integration landing: records A and B, the rung-2 landing's merge and the people
// car's merge over the integration branch; docs/shift-records/2026-11-08-merge-car-{a-rung2,b-people-car}-composition.json),
// BY THE SAME PLANT ── All six digests moved. MEASURED by stage on git-archive trees: the W0 lane tip eb4c508e1 reads the
// W0 block's six byte for byte; the W0 lane's merge into the integration branch fc834a6bd moves all six, as does the merge
// base 262e8b255, so the car's tip 373a2947b (which carried W0's six) and the integration tip 7b3ffb6ee (which carried
// LANDING-R2's) each read red, every digest moving on each side; the people car's merge 8dff691f3 moves all six against
// either side, and the merged tip 2c7437030 equals the merge. Re-captured: the pre-EM-B2b2 step (12c437de4, sha256
// 62e16d59...) planted over a COPY of 2c7437030 (a scratch archive, never this checkout) and the live step produced the
// SAME six digests, so EM-B2b2 still moves no byte of the no-edit path; on every row the fresh generation equals the
// dormant re-derivation (twice and equal). Row 21's `derived` (882e592f) is record B's golden control row
// (generationForkCensus GOLDEN_CONTROL_HASH).
// ── RE-CAPTURED 2026-11-10, the merge wave and the lanes after it (GREEN-TIP), BY THE SAME PLANT ──────────────────────────
// All three rows moved (six digests). MEASURED by an untracked probe of A2/A6 at 8308f13f8 (0 drift) and at every first-
// parent stage of 8308f13f8..bf14617ca touching src/, the helpers or scripts (73 stages, git-archive trees); the stages
// that moved a row's digests:
// W2 DEF 82a4e2856 (rows 0), W3 POW 1a160d599 (rows 0, 21, 42), W4 PEOPLE 66c23bfea (rows 0, 21, 42),
// W5 HIS e510409b1 (rows 0, 21, 42), W7 HOOKS 501c97412 (rows 0, 21, 42),
// FIX-PUBLIC-VEIL 7e65c7bec (rows 0, 21, 42), ALLEGIANCE-CAR1 e5f88930b (rows 0, 21, 42),
// ALLEGIANCE-CAR4 824a8ce2f (rows 0, 21, 42), SW-2 INSTITUTIONS ef4645832 (rows 21, 42),
// SW-B5 FRAMES 46e0121c2 (rows 0, 21, 42), SW-7 POWER-SIDE a3062d919 (rows 0, 21, 42),
// SW-B1 CONTRADICTIONS 0f2cb865c (rows 21, 42), SW-10 HOOKS 856de8427 (rows 0, 21, 42),
// SW-6 CRISIS-SURFACES ac1442a3d (rows 0, 21, 42), SW-8 RENAME-POWERS 56f3b2df7 (rows 0, 21, 42),
// URBAN-FIX 17b814803 (rows 0, 21, 42).
// Each is a lane merge with its own signed shift record; the first mover inside W2 DEF's merge is 979f45857 (safetyProfile.js,
// measured by reverting it alone on the merge); the movers inside the later merges are not isolated (PLAUSIBLE per commit,
// CONFIRMED per stage). At every stage the fresh digest equals the dormant re-derivation. Re-captured as above: the
// pre-EM-B2b2 step (`git show dde845c15^:src/generators/steps/resolveResources.js`, sha256 62e16d59...) planted over a
// COPY of this lane's tree (a detached probe worktree at 5af109812, never this checkout, removed afterwards), and the
// planted step and the live step produced the SAME six digests (cmp-equal), so EM-B2b2 still moves no byte of the
// no-edit path.
// ── RE-CAPTURED 2026-11-12, STYLE-2-MERGE point 42 (STYLE-2-MERGE-8), BY THE SAME PLANT ── Rows 0 and 42 moved (four digests;
// row 21, the golden control row, unmoved) by the COHERENCE-QUARREL merge d4723749a (lane/coherence-quarrel-2026-11-11 at
// 1c7b5786c, record docs/shift-records/2026-11-12-style-2-merge-42-coherence-quarrel.json: the quarrels' issues, stakes,
// descriptions and hooks, the safety record's plot hooks); the line's tip decc7bf15 reads all six green. Re-captured: the
// pre-EM-B2b2 step (12c437de4, sha256 62e16d59...) planted over a COPY of the merged tree (a detached probe worktree, never
// this checkout) and the live step produced the SAME six digests (cmp-equal, the live run twice and equal), so EM-B2b2
// still moves no byte of the no-edit path; on every row the fresh generation equals the dormant re-derivation.

// ── RE-CAPTURED 2026-11-12, STYLE-2-MERGE point 43 (STYLE-2-MERGE-8), BY THE SAME PLANT ── Rows 0, 21, 42 moved by the COHERENCE-PRESUME
// merge f922124d0 (docs/shift-records/2026-11-12-style-2-merge-43-coherence-presume.json: a line names a thing the town does not have: the culture lines, the re-titled watch role and the ties it re-deals, the history and institution texts); the line before the merge reads all six green. Re-captured: the pre-EM-B2b2 step (12c437de4,
// sha256 62e16d59...) planted over a COPY of the merged tree and the live step produced the SAME six digests (cmp-equal,
// the live run twice and equal); on every row the fresh generation equals the dormant re-derivation.

// ── RE-CAPTURED 2026-11-12, STYLE-2-MERGE point 46 (STYLE-2-MERGE-9), BY THE SAME PLANT ── Rows 0, 21, 42 moved by the COHERENCE-POWERS
// merge 6aeaa4154 (docs/shift-records/2026-11-13-style-2-merge-46-coherence-powers.json: the dual hat re-deals the cast); the line before the merge reads all six green. Re-captured: the pre-EM-B2b2 step (12c437de4,
// sha256 62e16d59...) planted over a COPY of the merged tree and the live step produced the SAME six digests (cmp-equal,
// the live run twice and equal); on every row the fresh generation equals the dormant re-derivation.

// ── RE-CAPTURED 2026-11-13, STYLE-2-MERGE point 47 (STYLE-2-MERGE-11), BY THE SAME PLANT ── Rows 0, 21, 42 moved by the COHERENCE-AGREE
// merge 22cc9ef7d (docs/shift-records/2026-11-13-style-2-merge-47-coherence-agree.json: one fact, one answer: the resource roll's refused members refilled, the economy and defence read off the town's own record); the line before the merge reads all six green. Re-captured: THE LANE-ERA pre-EM-B2b2 step (the live
// resolveResources.js less EM-B2b2's own 31 lines, sha256 adfd3ba4...; the same removal on the line's file reproduces 12c437de4's
// blob, sha256 62e16d59..., byte for byte; COHERENCE-AGREE rewrote the step, so 12c437de4's copy would revert the lane) planted over a COPY of the merged tree and the live step produced the SAME six digests (cmp-equal,
// the live run twice and equal); on every row the fresh generation equals the dormant re-derivation.

// ── RE-CAPTURED 2026-11-15, THE CLOSE OF THE TAIL ROUND (TAIL-CLOSE-DOORS-3), BY THE SAME PLANT ── Rows 0, 21, 42 moved by the round's
// declared moves (docs/shift-records/2026-11-15-the-close-of-the-tail-round.json; among them the resource generator's 9a3239ae7, R3-CODE-C-2),
// re-captured at the line's final tree (f76fe38fd, the doors at 752d74a15) with the golden master in the same commit. Re-captured: THE LANE-ERA
// pre-EM-B2b2 step (the live resolveResources.js less EM-B2b2's own 31 lines, sha256 adfd3ba4..., unchanged since point 47) planted over a COPY
// of the tree and the live step produced the SAME six digests (cmp-equal); on every row the fresh generation equals the dormant re-derivation.
// Row 21's `derived` is the re-recorded golden's control row (7ae63229, town|germanic|plains|road|civilized).

// ── RE-CAPTURED 2026-11-15, THE CLOSE OF THE ROUND BAR2 (BAR2-CLOSE-DOORS-2), BY THE SAME PLANT ── Rows 0, 21, 42 moved (six digests) by
// the round's declared text cures (docs/shift-records/2026-11-15-the-close-of-the-round-bar2.json; the owner's word 2026-11-15 20:27:16 UTC:
// the places' house, origin and foodways rows, the people's tie descriptions), re-captured at the joined line's 1011a8a91 with the golden
// master in the same commit. Re-captured: THE LANE-ERA pre-EM-B2b2 step (the live resolveResources.js less EM-B2b2's own 31 lines, sha256
// adfd3ba4..., the step unchanged since point 47) planted over a COPY of the tree and the live step produced the SAME six digests (cmp-equal,
// the live run twice and equal); on every row the fresh generation equals the dormant re-derivation.
// Row 21's `derived` is the re-recorded golden's control row (b05d0766, town|germanic|plains|road|civilized).

// ── RE-CAPTURED 2026-11-16, THE CLOSE OF THE ROUND BAR3 (BAR3-CLOSE-DOORS-2), BY THE SAME PLANT ── Rows 0, 21, 42 moved (six digests) by
// the round's declared text cures (docs/shift-records/2026-11-16-the-close-of-the-round-bar3.json; the owner's word 2026-11-15 20:30:10 UTC:
// "Yes that one too"), re-captured at the doors' branch over fb59da43e and the second repair seat's merge (b46b26d92) with the golden master in
// the same commit. Re-captured: THE LANE-ERA pre-EM-B2b2 step (the live resolveResources.js less EM-B2b2's own 31 lines, sha256 adfd3ba4...,
// the step unchanged since point 47) planted over a COPY of the tree and the live step produced the SAME six digests (cmp-equal, the live run
// twice and equal, at fb59da43e and again at the merged tree); the same probe reproduces the stored six at 83fc14ad6; on every row the fresh
// generation equals the dormant re-derivation. Row 21's `derived` is the re-recorded golden's control row (c42b5f20, town|germanic|plains|road|civilized).

// ── RE-CAPTURED 2026-11-16, THE CLOSE OF THE ROUND BAR4 (BAR4-CLOSE-DOORS-2), BY THE SAME PLANT ── Rows 0 and 21 moved (four digests); row 42
// did not. By the round's declared cures (docs/shift-records/2026-11-16-the-close-of-the-round-bar4.json; the owner's words 2026-11-16 08:55:14 and
// 18:51:17 UTC: "Yes to plain yes for the example-town refresh."), re-captured at the doors' branch e942f648 (it holds Part 1's final tip 6483322cc)
// after the golden master (1581ed12). Re-captured: THE LANE-ERA pre-EM-B2b2 step (the live resolveResources.js less EM-B2b2's own 31 lines, sha256
// adfd3ba4..., the step unchanged since c4ac1ef84a) planted over a COPY of the tree (a detached worktree) and the live step produced the SAME six
// digests (cmp-equal, the live run twice and equal); the same probe reproduces the stored six at c4ac1ef84a; on every row the fresh generation
// equals the dormant re-derivation. Row 21's `derived` is the re-recorded golden's control row (5437998b, town|germanic|plains|road|civilized).

// ── RE-CAPTURED 2026-11-18, THE CLOSE OF THE ROUNDS BAR5 TO BAR8 (CLOSE-DOORS-2), BY THE SAME PLANT ── Row 21 moved (both digests); rows 0 and 42
// did not. By the rounds' declared cures (docs/shift-records/2026-11-18-the-close-of-the-rounds-bar5-to-bar8.json; the owner's word 2026-11-18 03:03:46
// UTC: "yes: refresh the stored reference files and open the pull request."), measured at the frozen line 70e557d5b and re-proved at the doors'
// branch 2f4eb8acf (it holds Part 1's final tip 0af60594a; the 525 byte-equal), after the golden master (b3cfdbcc3). Re-captured: THE LANE-ERA
// pre-EM-B2b2 step (the live resolveResources.js less EM-B2b2's own 31 lines, sha256 adfd3ba4..., the step unchanged since 0ac61b4b4) planted over a
// COPY of the tree (a detached worktree) and the live step produced the SAME six digests (cmp-equal, the live run twice and equal); the same probe
// reproduces the stored six at the last green corpus 0ac61b4b4; on every row the fresh generation equals the dormant re-derivation. Row 21's
// `derived` is the re-recorded golden's control row (8bb20e96, town|germanic|plains|road|civilized).

// ── RE-CAPTURED 2026-11-19, THE LAST CLOSE BEFORE THE DEPLOY (LASTCLOSE-SIGN), BY THE SAME PLANT ── Row 21 moved (both digests); rows 0 and 42
// did not. By K-WATCH's declared cure (points 48, 49, 57: the watch's line by the hours it keeps, the control row's guardEffectivenessDesc; no other
// landed point moves the row; record docs/shift-records/2026-11-18-the-last-close-points-54-to-70.json; the owner's word 2026-11-18 about 19:07 UTC,
// "Yes to both"; the chair's line SIGN 2026-11-19 01:04 UTC), after the golden master (a7a25bd39). Re-captured: THE LANE-ERA pre-EM-B2b2 step (the
// live resolveResources.js less EM-B2b2's own 31 lines, sha256 adfd3ba4..., the step unchanged since 0dee69e17) planted over a COPY of the tree (a
// detached worktree at c9a0b1c14) and the live step produced the SAME six digests (cmp-equal, the live run twice and equal); A2 and A6 read the stored
// six green at the first close's tip 0dee69e17; on every row the fresh generation equals the dormant re-derivation. Row 21's `derived` is the
// re-recorded golden's control row (71ea4d5f, town|germanic|plains|road|civilized).

// ── RE-CAPTURED 2026-12-23, THE LAST RECORDING BEFORE THE RELEASE (DIAL 2, the chair's word), BY THE SAME PLANT ── Rows 0, 21, 42 moved (six
// digests) by what the forge changed since 2026-11-19: its causes stand in the golden master's own records, the last two
// docs/shift-records/2026-12-22-the-powers-and-the-spelling-generator-golden-master.json and docs/shift-records/2026-12-23-the-forge-stands-generator-golden-master.json.
// Re-captured: THE LANE-ERA pre-EM-B2b2 step (the live resolveResources.js less EM-B2b2's own 31 lines, sha256 82db709a...; it read adfd3ba4... at
// the last capture, and the step has changed since, PORTS 1's route terrain among it) planted over a COPY of the tree (a detached worktree) and the live step produced the SAME
// six digests (cmp-equal, the live run three times and equal, before and after the five cures of this day, which move none of the three rows); on every row
// the fresh generation equals the dormant re-derivation. Row 21's `derived` is the golden's control row (91943b57, town|germanic|plains|road|civilized).

// ── RE-CAPTURED 2026-12-23 AGAIN, THE SECOND RECORDING (DIAL 5, the chair's word), BY THE SAME PLANT ── Rows 0, 21, 42 moved (six digests) by the
// causes of docs/shift-records/2026-12-23-the-second-recording-generator-golden-master.json (the stored towns' cures S1 to S18 and the tuning's commits).
// Re-captured: THE LANE-ERA pre-EM-B2b2 step (the live resolveResources.js less EM-B2b2's own 31 lines, sha256 82db709a..., unchanged since the last
// capture) planted over a COPY of the tree (a detached worktree) and the live step produced the SAME six digests (cmp-equal); on every row the fresh
// generation equals the dormant re-derivation. Row 21's `derived` is the golden's control row (f468b0f9, town|germanic|plains|road|civilized).

    const layer = layerOf([[ROOT_KEY, [...DM_ROSTER]]]);

    // (1) THE THREE FIXED ROWS, BYTE-EQUAL. ⛔ The assertion is on the VALUE at the declared leaf
    // and never on `unapplied === []`: the defect this member cures reported an EMPTY refusal list
    // while the roster the DM stated was re-rolled out from under her.
    for (const index of FIXED) {
      const { config, record } = worldFor(census[index]);
      const moved = rederive(record, config, layer, ENGINE, DECLARATIONS);
      const at = readAt(moved.record, leaf);
      expect(at.found, `row ${index}: the declared leaf is present on the re-derived record`).toBe(true);
      expect(at.value, `row ${index}: the DM's roster stands at ${leaf}, byte-equal to her word`)
        .toEqual([...DM_ROSTER]);
    }

    // (2) AND THE WHOLE CENSUS. This is the figure EM-R7's corpus ratchet A2 row
    // `'worldFact.resources'` must read once this lands: 1 at the base, 63 here.
    const missed = [];
    for (let index = 0; index < census.length; index += 1) {
      const { config, record } = worldFor(census[index]);
      const moved = rederive(record, config, layer, ENGINE, DECLARATIONS);
      if (sha(readAt(moved.record, leaf).value) !== sha([...DM_ROSTER])) missed.push(index);
    }
    expect(missed, 'the DM\'s world fact stands at its OWN declared record leaf on every census '
      + 'row. The base carried it on ONE, and that one was the row whose rolled roster happened '
      + 'to equal her word.').toEqual([]);
  }, 900_000);

  it('A2 — THE NO-EDIT PATH IS UNMOVED: a dormant re-derivation is byte-identical to the PRE-CHANGE step\'s own output', () => {
    // ⛔ AGAINST THE PRE-CHANGE STEP, CAPTURED BY COPY — never against a golden re-recorded from
    // this tree, which would be this arm asserting its own change is correct.
    const drift = [];
    for (const index of FIXED) {
      const { config, record } = worldFor(census[index]);
      const dormant = rederive(record, config, EMPTY_DM_LAYER, ENGINE, DECLARATIONS);
      if (sha(dormant.record) !== PRE_CHANGE[index].derived) drift.push(index);
      // The fresh generation is the same world at this base, which is what makes the digest above
      // a claim about the ENGINE rather than about the re-derivation wrapper alone.
      if (sha(record) !== PRE_CHANGE[index].derived) drift.push(`${index}:fresh`);
    }
    expect(drift, 'a config carrying NO world-fact roster resolves exactly as it did before this '
      + 'change: the mark is absent, the branch is not taken, and not one byte of the world moves')
      .toEqual([]);
  }, 600_000);

  it('A3 — THE REPORT NAMES THE ROW AS CARRIED: the regeneration delta shows the DM\'s value against the world\'s previous answer', () => {
    const leaf = declaredLeafOf('resources');
    const layer = layerOf([[ROOT_KEY, [...DM_ROSTER]]]);
    const rows = [];
    for (const index of FIXED) {
      const { config, record } = worldFor(census[index]);
      const control = rederive(record, config, EMPTY_DM_LAYER, ENGINE, DECLARATIONS);
      const moved = rederive(record, config, layer, ENGINE, DECLARATIONS);
      // `dmFieldsOf` reads the layer off the AFTER snapshot, so the layer is attached the way
      // EM-B2b's own A2 arm attaches it; `rederive` returns the engine's record and no layer.
      const delta = deriveRegenerationDelta(control.record, { ...moved.record, dmLayer: layer }, DECLARATIONS);
      rows.push({
        index,
        section: delta.dmFields.worldFacts,
        roots: delta.dmFields.roots,
        carried: sha(readAt(moved.record, leaf).value) === sha(delta.dmFields.worldFacts[0]?.dmValue),
      });
    }
    expect(rows.map((row) => row.section.map((entry) => entry.configKey)),
      'the twelfth key\'s world-fact section names the resources row by the ENGINE\'s own config key')
      .toEqual([['nearbyResources'], ['nearbyResources'], ['nearbyResources']]);
    expect(rows.map((row) => row.section[0].dmValue), 'and it reports the DM\'s own word')
      .toEqual([[...DM_ROSTER], [...DM_ROSTER], [...DM_ROSTER]]);
    expect(rows.map((row) => row.roots.length), 'a world fact is NOT reported as a root: the '
      + 'partition is by provenance and it is total').toEqual([0, 0, 0]);
    expect(rows.filter((row) => !row.carried).map((row) => row.index),
      'THE CARRIED FIGURE: the value the report names as the DM\'s is the value standing at the '
      + 'declared leaf, on 3 of 3 fixed rows').toEqual([]);
    // ⛔ AND THE ENGINE'S PREVIOUS ANSWER IS STILL REPORTED BESIDE IT, or the section would show
    // the DM her own word twice and call it a difference.
    const engineValues = rows.map((row) => row.section[0].engineValue);
    expect(engineValues.filter((value) => Array.isArray(value)).length,
      'the stored config\'s own roster is reported as the engine value on every row').toBe(FIXED.length);
    expect(engineValues.filter((value) => sha(value) === sha([...DM_ROSTER])),
      'and it DIFFERS from the DM\'s word on all three, which is what makes the section a '
      + 'difference rather than an echo').toEqual([]);
  }, 600_000);

  it('A4 — THE OPTION SET STILL REFUSES: a roster naming a value outside RESOURCE_DATA throws EM-B2b\'s own refusal, unchanged', () => {
    const { config, record } = worldFor(census[0]);
    const invented = 'orichalcum_seam';
    expect(OPTION_SETS.resources.includes(invented), 'the plant is outside the canonical set, or '
      + 'the refusal below proves nothing').toBe(false);
    const layer = layerOf([[ROOT_KEY, [DM_ROSTER[0], invented]]]);
    // An ARRAY value is validated MEMBER BY MEMBER, so a roster that is half real is still refused.
    expect(() => rederive(record, config, layer, ENGINE, DECLARATIONS)).toThrow(/value_not_in_option_set/);
    expect(() => rederive(record, config, layer, ENGINE, DECLARATIONS)).toThrow(/config\.nearbyResources/);
    // ⛔ AND NOTHING FELL BACK OR CLAMPED: the refusal is a throw, so no world was built from it.
    expect(sha(worldFor(census[0]).record), 'the record is byte-identical after the refusal')
      .toBe(sha(record));
  }, 300_000);

  it('A6 — THE MARK IS NOT THE ECHO: the step\'s own resolved write-back, handed back in as a generation input, resolves exactly as before', () => {
    // ⛔⛔ THE LOAD-BEARING NEGATIVE CONTROL OF THE WHOLE MECHANISM. `record.config` IS a live
    // generation input (`densityCreateBoundary.js`'s REPLAY, and the Library's saved-config fork),
    // and it carries an ARRAY at the roster key exactly as `config′` does. What tells them apart is
    // the `nearbyResourcesNative` SIDECAR, which this step writes back beside the roster on every
    // run and which no wizard config carries. If that clause ever weakens, a replay would freeze
    // its own roster and a custom resource would be counted as native.
    const drift = [];
    for (const index of FIXED) {
      const { seed, record } = worldFor(census[index]);
      expect(Array.isArray(record.config.nearbyResources), `row ${index}: the echo carries an array `
        + 'at the roster key, or this arm is not testing the ambiguity it exists to resolve').toBe(true);
      expect(Array.isArray(record.config.nearbyResourcesNative), `row ${index}: the echo carries the `
        + 'native sidecar, which is the mark\'s own discriminator').toBe(true);
      const replay = generateSettlementPipeline(record.config, null, { seed, customContent: {} });
      if (sha(replay) !== PRE_CHANGE[index].replay) drift.push(index);
    }
    expect(drift, 'a replay from the resolved config is byte-identical to the PRE-CHANGE step\'s '
      + 'own replay: the generator\'s answer is never mistaken for the DM\'s word').toEqual([]);
  }, 600_000);

  it('A5 — U39 STOPS ON ITS OWN ROW: no Tier-1 pair resolves to the monsterThreat leaf, so the narrowing has no shape at this base', () => {
    // U39 asked for `worldFact.monsterThreat`'s tier1 leaf to be narrowed from the WHOLE config to
    // the tier's own key. MEASURED here rather than assumed: the row's pair resolves to
    // `record.config`, and GENERATION_TIER1 carries no pair at all whose recordPath is the narrow
    // leaf. The `tier1` typedef is `{ step, key }` with no sub-path, so narrowing would need a new
    // key on a shape `src/domain/edit/types.js` owns and a new row on a SHARED register — neither
    // of which is this member's. ⛔ The row is therefore UNTOUCHED and the STOP is recorded here.
    // ⭐ WHEN a pair does resolve to the narrow leaf, this arm REDS and row 120 is narrowed then.
    const row = FIELD_DECLARATIONS.worldFact.find((each) => each.field === 'monsterThreat');
    expect(row.tier1, 'the row still names the pair U39 measured').toEqual({ step: 'resolveConfig', key: 'effectiveConfig' });
    expect(declaredLeafOf('monsterThreat'), 'and that pair still resolves to the WHOLE config')
      .toBe('record.config');
    expect(GENERATION_TIER1.length, 'the register is live, or the absence below is vacuous').toBeGreaterThan(0);
    const narrow = GENERATION_TIER1.filter((each) => each.recordPath === 'record.config.monsterThreat');
    expect(narrow.map((each) => `${each.step}.${each.key}`), 'no Tier-1 pair holds the narrow leaf, '
      + 'so U39\'s second row has no shape to land in at this base and is STOPPED, not silently '
      + 'widened. The sibling facts show the shape exists where a step provides the leaf: terrain '
      + 'and culture both resolve to their own key on record.config.').toEqual([]);
    // The anti-vacuity: the same register DOES hold the narrow leaf for the facts whose step
    // provides it, so the absence above is a fact about monsterThreat and not about the scan.
    expect(declaredLeafOf('terrain'), 'terrain resolves to its own narrow leaf').toBe('record.config.terrainType');
    expect(declaredLeafOf('resources'), 'and so does the fact this member cures').toBe('record.config.nearbyResources');
  });
});
