/**
 * composeStateProse.test.js — ARCH-COMPOSED-PROSE car 3a: THE SEAM, PROVEN UNREACHABLE.
 *
 * WHAT THIS SUITE HAS TO ESTABLISH, and why the order of the arms is the order of the risk:
 *
 *   1. THE SEAM COMPOSES TO THE KERNEL. With an EMPTY candidate list and no turn, the
 *      composer's text IS `readStateProse`'s and its `pieces` ARE the composed-prose
 *      manifest's base-side synthesis. Cars 3b–3g route six desks through this code on the
 *      strength of that equality, and they are accepted on a manifest that cannot move — so
 *      if the equality is only approximately true, six cars land a silent rewrite.
 *      Driven twice: over the whole shipped corpus (708 pools, both audiences, six seeds)
 *      against the kernel, and over EVERY CELL of the DRIFT corpus against car 1's recorder.
 *
 *   2. EVERY LIMB IT SHIPS IS EXECUTED. The composed model's own laws — the comparator, the
 *      fact budget, the seats, the position budget, the audience-first candidate stage, the
 *      drop-and-continue — have no content to run on today, so they are driven by FIXTURE.
 *      A law that ships with no arm is a paragraph, and this estate has paid for those.
 *
 *   3. THE STATEMENTS ABOUT THE SHIPPED CORPUS ARE MEASURED, NOT ASSERTED. "No clause can
 *      seat today" and "no turn can seat today" are consequences of two empty leaves and an
 *      absent `poolMeta`, and both are read off the tree here rather than believed.
 *
 * ⛔ WHAT THIS SUITE CANNOT DO, said here rather than discovered at car 3b. The recorder
 * cannot see a desk's SLOT BAG — it lives inside the desk call, which is why the manifest
 * identifies a cell's variant from the rendered sentence rather than by recomputing the draw
 * (a recomputation over the audible pool disagrees on thousands of cells). So no arm here can
 * compose a RECORDED CELL end to end: what is pinned per cell is the composer's own
 * COORDINATE RULE, driven on the live pool through the exported `composedPieceOf`, and what
 * is pinned end to end is the composer against the kernel over the whole corpus. The
 * remaining half — the desk's own bag flowing through the composer — is exactly what cars
 * 3b–3g prove, one desk at a time, on a manifest that must not move.
 *
 * @enforced-by npx vitest run tests/domain/composeStateProse.test.js
 */
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

import {
  CAR_4_LEAF_SPECIFIERS,
  CLAUSE_SEAT,
  COMPOSITION_BOUNDS,
  CONNECTIVES,
  PROSE_NORMS,
  PROSE_RELATIONS,
  RELATIONS,
  SENTENCE_SEAT,
  composeStateProse,
  composeStateProseMount,
  composedPieceOf,
} from '../../src/domain/display/stateProse/composeStateProse.js';
import {
  STATE_MARK_DIMENSIONS, poolDimensions, readStateProse,
} from '../../src/domain/display/stateProse/stateProseKernel.js';
import { DOSSIER_CONNECTIVES } from '../../src/data/dossierConnectives.generated.js';
import { drawnAtMount } from '../../src/domain/display/stateProse/dossierMounts.js';
import { defenseStateProseCandidates } from '../../src/domain/display/stateProse/defenseStateProseCandidates.js';
import { economyStateProseCandidates } from '../../src/domain/display/stateProse/economyStateProseCandidates.js';
import { generalStateProseCandidates } from '../../src/domain/display/stateProse/generalStateProseCandidates.js';
import { powerStateProseCandidates } from '../../src/domain/display/stateProse/powerStateProseCandidates.js';
import { stressorsStateProseCandidates } from '../../src/domain/display/stateProse/stressorsStateProseCandidates.js';
import { warFaithStateProseCandidates } from '../../src/domain/display/stateProse/warFaithStateProseCandidates.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { driftRun } from '../helpers/dossierManifest.js';
import { ROOT } from '../helpers/dossierCorpus.js';
import { CALM_FACTS_ADMIT_ALL } from '../helpers/calmFactsDouble.js';

/**
 * THE SHIPPED CORPUS, all six state leaves merged on block id — which is the shape a desk
 * hands the composer, and which is only legal because a block lives in exactly one leaf. The
 * merge asserts that rather than assuming it.
 * @type {Record<string, {pools: Record<string, Array<object>>}>}
 */
const CORPUS = {};
/** @type {string[]} */
const BLOCK_COLLISIONS = [];
const LEAF_DIR = join(ROOT, 'src/data/dossierStateProse');
for (const file of readdirSync(LEAF_DIR).filter((f) => f.endsWith('.generated.js')).sort()) {
  const mod = await import(/* @vite-ignore */ `file://${join(LEAF_DIR, file)}`);
  const table = /** @type {Record<string, any>} */ (Object.values(mod)[0]);
  for (const [blockId, block] of Object.entries(table)) {
    if (CORPUS[blockId]) BLOCK_COLLISIONS.push(blockId);
    CORPUS[blockId] = block;
  }
}

/** Every (block, pool) of the shipped corpus, flat. */
const SHIPPED_POOLS = Object.entries(CORPUS).flatMap(([blockId, block]) => Object
  .entries(block.pools || {}).map(([poolKey, pool]) => ({ blockId, poolKey, pool })));

/** ONE RUN for the whole suite — the golden master's 525 configurations at both faces. */
const run = await driftRun();

/** The seeds the corpus sweep reads. The empty string is the imported town's. */
const SWEEP_SEEDS = ['', 'a', 'seed-1', 'Thornwall::1', 'town-42', 'zz'];

/** A bag filling every slot any variant of the pool names, so a fill never fails. */
function bagFor(pool) {
  /** @type {Record<string, string>} */
  const slots = {};
  for (const variant of pool) for (const slot of variant.slots || []) slots[slot] = 'Thornwall';
  return slots;
}

/**
 * THE POOL'S OWN BRACE GROUP, the way the composer reads it (`composeStateProse.js :: poolReadOf`,
 * CENSUS-1b wave 1): `poolMeta.declares` -> `poolDeclares`, `poolMeta.crisisScoped` -> `crisisScoped`.
 * The composer draws a pool under the desk's read PLUS this brace; `readStateProse` takes it only
 * from its caller. So the kernel side of an equality sweep is handed the same brace, and both sides
 * the calm admit-all facts double (the 80d676864 idiom), or the sweep compares a gated read with an
 * ungated one. Measured: the sweeps below drift 0 at db3ed88c1^ and first drift at db3ed88c1
 * (census-2b item 2), whose brace groups put pool-level atoms on pools whose lines declare none.
 * @param {string} blockId @param {string} poolKey
 * @returns {{poolDeclares?: ReadonlyArray<string>, crisisScoped?: true, facts: object}}
 */
function poolBraceFor(blockId, poolKey) {
  const meta = /** @type {{declares?: string[], crisisScoped?: boolean}} */ (CORPUS[blockId]?.poolMeta?.[poolKey] || {});
  return {
    facts: CALM_FACTS_ADMIT_ALL,
    ...(Array.isArray(meta.declares) && meta.declares.length ? { poolDeclares: meta.declares } : {}),
    ...(meta.crisisScoped === true ? { crisisScoped: true } : {}),
  };
}

/** An answer for every dimension the pool partitions itself by (law 5). */
function dimensionsFor(pool) {
  /** @type {Record<string, string>} */
  const answers = {};
  for (const name of poolDimensions(pool)) answers[name] = STATE_MARK_DIMENSIONS[name][0];
  return answers;
}

// ── THE FIXTURE BLOCK ────────────────────────────────────────────────────────────────
// Every law below runs on content the corpus does not carry yet, so the fixtures are the
// only way any of it is EXECUTED at this car. They are deliberately small and named.

const FIX = 'DS-FIX-1';
const SPINE = 'spine: walled';

/** @param {{pools?: object, poolMeta?: object}} parts */
function fixtureCorpus(parts = {}) {
  return {
    [FIX]: {
      title: 'fixture',
      slots: [],
      pools: {
        [SPINE]: [{ angle: 'ledger', text: 'The walls stand.' }],
        ...(parts.pools || {}),
      },
      poolMeta: { ...(parts.poolMeta || {}) },
    },
  };
}

/** A modifier pool's metadata, with `attach` on the fixture spine by default. */
function modifierMeta(over = {}) {
  return {
    role: 'modifier', relation: 'addition', form: 'sentence', attach: [SPINE], ...over,
  };
}

/** Compose the fixture with these candidates. */
function composeFixture(corpus, options = {}) {
  return composeStateProse(corpus, FIX, {
    spineKey: SPINE, candidates: [], turns: [], slots: {}, seed: 'fx-1', audience: 'dm', ...options,
  });
}

describe('the composer — the corpus loads, and the merge is legal', () => {
  it('every block lives in exactly one leaf, and the sweep found the whole corpus', () => {
    expect(BLOCK_COLLISIONS, 'a block id emitted by two leaves').toEqual([]);
    // WIRING W3 (2026-11-07), C1-C6 said in DS-POW-5/-6 (+8 pools, +19 variants): 709 -> 717.
    expect(Object.keys(CORPUS).length, 'blocks').toBe(69); // W2 DEF C3–C5 (DS-DEF-12, 2026-11-07): 68 -> 69 // MERGE-WAVE at the W2 DEF merge: both lanes' deltas composed (68 -> 69) // MERGE-WAVE at the W3 POW merge: both lanes' deltas composed (68 -> 69) // MERGE-WAVE at the W4 PEOPLE merge: both lanes' deltas composed (68 -> 69) // MERGE-WAVE at the W5 HIS merge: both lanes' deltas composed (68 -> 69)
    expect(SHIPPED_POOLS.length, 'pools').toBe(861); // CLOSE-DOORS-1A (2026-11-18, the close of 2026-11-18): 859 -> 861, re-measured at the frozen tree (70e557d5b): BAR6-ECON's two new pools (JOIN-17 point 7, 528c5dece), DS-ECO-11 EXPLOITATION: partiallyExploited, nothing exported and DS-SUP-3 A CATEGORY PRESENT BUT ITS HOUSE STOPPED. // BAR4-HISTORY 155c7e1af (2026-11-16, re-keyed by BAR4-CLOSE-SWEEP): DS-GEN-16's three `-MARKED` pools, DECLARED in its hand-back (856 + 3 -> 859). // STYLE-2 FIRST-IMPRESSIONS (B·#28, 2026-11-09): DS-GEN-11's zero pool leaves (857 -> 856). // W1 ECO construction (2026-11-07): 26 new pools (14 generation facts said; DS-SUP-2 mounted). // W2 DEF C7 (DS-DEF-4 FIXTURE pools, 2026-11-07): 711 -> 715 // W2 DEF C9 (DS-DEF-5 FIXTURE pools, 2026-11-07): 715 -> 718 // W2 DEF C8/C10 (DS-DEF-5 ARCANE pools, 2026-11-07): 718 -> 724 // W2 DEF C3–C5 (DS-DEF-12, 2026-11-07): 724 -> 729 // W2 DEF C6 (DS-DEF-2 CHAIN clauses, 2026-11-07): 729 -> 733 // W2 DEF stress-type keys (DS-DEF-3/-8, 2026-11-07): 733 -> 766 // MERGE-WAVE at the W2 DEF merge: both lanes' deltas composed (709 -> 792) // MERGE-WAVE at the W3 POW merge: both lanes' deltas composed (709 -> 800) // W4 PEOPLE 2026-11-07: +7 pools/+18 variants, the faith and great-house construction; W4 PEOPLE second seat 2026-11-07: re-measured, DS-CND-1 the stress type in the pool key (+45 pools/+128 variants) // MERGE-WAVE at the W4 PEOPLE merge: both lanes' deltas composed (709 -> 852) // MERGE-WAVE at the W5 HIS merge: both lanes' deltas composed (709 -> 857)
    // 2310 -> 2342, by cause (each measured on the six leaves, parent -> commit, 709 pools throughout):
    // F12 unit 2 (e19e3e4cf) 2310 -> 2323; census-2b item 5 (70d05b25b) +4; census-5 unit 2
    // (06b59812f) +1; census-3c unit 4 DS-ECO (e3295d168) +10; census-5b unit 3 (c00b30eb6) +4.
    // 2342 -> 2343 at LANDING-R2 helper G (the chair's §934.105 ruling (1): DS-GEN-17 PROVISIONED v3, the hospital-only line) +1.
    // 2343 -> 2344 at LANDING-R2 helper G2 (the chair's 06:5x DS-CND-1 boom line (ODQ §934.105, ruling (2)): ARCHETYPE: boom v4 `[street · crisis: any]`) +1.
    // WIRING W3 (2026-11-07), C1-C6 said in DS-POW-5/-6 (+8 pools, +19 variants): 2344 -> 2363.
    // WIRING W3 second seat (2026-11-07), the owner's style law over DS-POW-1 (the #23 tier twins, Endorsed v5 and Legitimacy Crisis v5, +2 variants): 2363 -> 2365.
    // W3 POW fourth seat (2026-11-08): DS-POW-1 governanceFractured `[newcomer]` v5 (STYLE-AUDIT §2a #24), +1: 2365 -> 2366.
    // BAR4 (2026-11-16, re-keyed by BAR4-CLOSE-SWEEP at the joined line f19c3b28b), every move DECLARED in its seat's hand-back: BAR4-CORPUS-DEF
    // 6f8081add +4 (DS-DEF-2 WEAK, DS-DEF-9 magicDependency false, DS-DEF-11 WALLED-QUIET +2), BAR4-CORPUS-ECO 7354471e5 +7 (DS-ECO-9's two FOOD
    // SOURCES pools, +4 and +3), BAR4-HISTORY 155c7e1af +6 (DS-GEN-16's three `-MARKED` pools): 2959 + 4 + 7 + 6 -> 2976.
    // BAR4-SCENES 187c46f61 (2026-11-16, at the merge of the ninth branch, re-keyed by BAR4-CLOSE-SWEEP): DS-GEN-13 `COMMERCE: a market, no guild` v6, the siege twin: 2976 + 1 -> 2977.
    expect(SHIPPED_POOLS.reduce((n, row) => n + row.pool.length, 0), 'variants').toBe(3192); // THE SURVEY'S JOIN (the twelfth chair's ruling of 2026-11-30, 00:00 UTC; red on FINAL 6c277c089 alone, 3184 against 3183): +1 line, DS-DEF-3 `Very Safe` v8 (SURVEY-FINAL's S-D-Y2-b, 034b34f99, the line beside a crime wave), the one cause; 3191 -> 3192, measured on the join, not merged (a third count-pin mis-merge: TABLE's 3191 rode the merge while FINAL's own pin, 3183, stood behind its 3184): count pins are re-measured after every merge, never merged; earlier: S-D U2 (the chair's rulings of 13:45 and 15:01 UTC): +2 lines, DS-ECO-8 WEALTHY v4 v5 (the WEALTHY tile's two fill lines, the chair's words); 3189 -> 3191; SURVEY S-B2 (the chair's message of 2026-11-28 06:05 UTC): +6 lines, DS-ECO-1 C3 v4 v5, DS-ECO-8 MODERATE v5, COMFORTABLE v5 v6, DS-DEF-2 STRONG v14, the one cause; 3183 -> 3189; earlier: C4-SECOND-LINE (G49 (5); CLOSE-11): 3182 -> 3183, DS-ECO-1 `COMBINATION C4` gains v8, the one cause; earlier: DISAGREE (PROSE-6, 2026-11-23; the chair's rulings of 03:45 and 03:55 UTC): 3176 -> 3182, DS-DEF-2 CHAIN: food trades failing +6 (F1-F6, v7-v12); W1-W3 withdrawn; WEAK v1 and v2 re-worded in place (no line added) // BUILD-1-FINISH + BUILD-1-CURE (2026-11-20, the chairs' rulings of 18:46 and 21:39 UTC, measured on lane/prose-3-2026-11-20-build1-cure against the base 87f03395b): 3054 -> 3176, BUILD-1's 140 new lines on 35 existing pools (3054 -> 3194, not re-keyed here by BUILD-1) less the 18 dm-only lines BUILD-1-CURE ADDENDUM 1 (c) parked (3194 -> 3176) // LASTCLOSE-DOORS (2026-11-19, the last close's whole check, C1 (a)): 3033 -> 3054, re-measured at f1d139667: 21 lines on 12 existing pools, additions only at the next vid of their pools (measured per pool and by vid against 0dee69e17), each pool laid to its landing in docs/content/prose-shift-register.json's variant-count note: DESKS-ECO/-DEF/-2 (points 51, 52, 59) +9, FAULTS-NEED (point 61) +1, FAULTS-DESKS (point 64) +1, LAST-VARIETY (point 70) +10 // CLOSE-DOORS-1A (2026-11-18, the close of 2026-11-18): 2977 -> 3033, re-measured at the frozen tree (70e557d5b): +8 BAR6-ECON's two new pools of four (JOIN-17 point 7); +48 lines and twins on 32 pools, each pool laid to its landings in docs/content/prose-shift-register.json's variant-count note (JOIN-16 points 2, 4, 5; JOIN-17 points 4, 7, 10, 11, 13, 18, 27, 31; the sixth chair's point 37) // TAIL-CLOSE-DOORS-3 (2026-11-15, the close of the tail round): 2956 -> 2959, the COMPOSED figure re-measured at the line's final tree (f76fe38fd; the corpus seats' variants joined, JOIN-9 point 3's kept side composed), under the owner's word of 06:00 UTC // TAIL-CORPUS-DEF-4 U2 (2026-11-15): DS-DEF-2 Beasts settled, defenses beyond the need v6, the occupied twin (defensePerimeterCalm): 2955 -> 2956 // TAIL-CORPUS-DEF-4 batch 6 (2026-11-15): DS-DEF-3 Safe v4 and Very Safe v5, the twins of the lines declared `guardPresence`: 2953 -> 2955 // TAIL-CORPUS-DEF-2 batch 2 (2026-11-15): DS-DEF-12 CAPACITY: ample v4 and DS-POW-5 autocrat v5, the twins of the two declared pools: 2951 -> 2953 // W2-WRITE-SIDE-14 (2026-11-14): 2950 -> 2951, DS-GEN-13 WAREHOUSES v5 (the siege twin: v2 takes `no crisis: under_siege`) // STYLE-2 FIRST-IMPRESSIONS (B·#28, 2026-11-09): DS-GEN-11's zero pool and its three lines leave (2764 -> 2761). // W1 ECO construction (2026-11-07): 26 new pools (14 generation facts said; DS-SUP-2 mounted). // W2 DEF C7 (DS-DEF-4 FIXTURE pools, 2026-11-07): 2348 -> 2356 // W2 DEF C9 (DS-DEF-5 FIXTURE pools, 2026-11-07): 2356 -> 2362 // W2 DEF C8/C10 (DS-DEF-5 ARCANE pools, 2026-11-07): 2362 -> 2374 // W2 DEF (FIXTURE: gates v3-v4, the referee's frame cure, 2026-11-07): 2374 -> 2376 // W2 DEF C3–C5 (DS-DEF-12, 2026-11-07): 2376 -> 2391 // W2 DEF C6 (DS-DEF-2 CHAIN clauses, 2026-11-07): 2391 -> 2405 // W2 DEF stress-type keys (DS-DEF-3/-8, 2026-11-07): 2405 -> 2504 // W2 DEF stress-type keys (DS-DEF-3/-8, 2026-11-07): 2504 -> 2505 // MERGE-WAVE at the W2 DEF merge: both lanes' deltas composed (2344 -> 2582) // MERGE-WAVE at the W3 POW merge: both lanes' deltas composed (2344 -> 2604) // W4 PEOPLE 2026-11-07: re-measured, the faith and great-house construction; W4 PEOPLE second seat 2026-11-07: re-measured, DS-CND-1 the stress type in the pool key (+45 pools/+128 variants); W4 PEOPLE second seat 2026-11-07: re-measured, DS-STR-1 the style law (+4 departures lines) // MERGE-WAVE at the W4 PEOPLE merge: both lanes' deltas composed (2344 -> 2754) // MERGE-WAVE at the W5 HIS merge: both lanes' deltas composed (2344 -> 2764) // STYLE-2-MERGE at the SW-B5 merge (2026-11-09): SW-B5 FRAMES' vantage variants composed over SW-B2's zero-pool exit (the lane re-keyed this pin from its own base): 2761 -> 2779 // W2-WRITE GEN-9 history events (2026-11-13): 2779 -> 2803 // W2-WRITE GEN-5/GEN-6 the river route on a coast (2026-11-13): 2803 -> 2812 // W2-WRITE GEN-3 readiness and the military score (2026-11-13): 2812 -> 2818 // W2-WRITE FTH-4 heresy without a church (2026-11-13): 2818 -> 2824 // W2-WRITE POW-6 the armed power without a garrison (2026-11-13): 2824 -> 2827 // W2-WRITE ECO-6 off-book trade with no guild (2026-11-13): 2827 -> 2830 // W2-WRITE DEF-3 districts in small places (2026-11-13): 2830 -> 2834 // W2-WRITE POW-5 no law where a watch stands (2026-11-13): 2834 -> 2835 // W2-WRITE ECO-12 faith's weight without a house (2026-11-13): 2835 -> 2838 // W2-WRITE the key-implied words declared (2026-11-13): 2838 -> 2841 // W2-WRITE round 1, the cold list's corpus variants (2026-11-13): 2841 -> 2887 // W2-WRITE stage 2, the first seat's lines read town by town (2026-11-13): 2887 -> 2888 // W2-WRITE stage 3, three lines for every case (layer 2) (2026-11-13): 2888 -> 2908 // W2-WRITE the walls-word mute: a no-walls line (2026-11-13): 2908 -> 2909 // W2-WRITE W2-WRITE-3 DEF-2 STRONG debt (2026-11-13): 2909 -> 2912 // W2-WRITE W2-WRITE-3 stage 3 crisis cases (2026-11-13): 2912 -> 2928 // W2-WRITE W2-WRITE-3 M3 no line and no force beside a watch (2026-11-13): 2928 -> 2932 // W2-WRITE W2-WRITE-3 M1 strong posture under a siege or a war (2026-11-13): 2932 -> 2936 // W2-WRITE W2-WRITE-3 R1 the streets held (2026-11-13): 2936 -> 2942 // W2-WRITE W2-WRITE-3 the leaves lane's empty RECOVERING case (2026-11-13): 2942 -> 2943 // W2-WRITE W2-WRITE-3 the round's three high lines (2026-11-13): 2943 -> 2948 // W2-WRITE W2-WRITE-3 the round's touched lines still false (2026-11-13): 2948 -> 2952 // W2-WRITE NO-MARKET under siege (2026-11-13): 2952 -> 2955 // W2-WRITE SECURE off a year of stores (2026-11-13): 2955 -> 2957 // W2-WRITE walls with NO force beside a hired company (2026-11-13): 2957 -> 2960 // W2-WRITE food trades working under a siege with famine (2026-11-13): 2960 -> 2962 // W2-WRITE Economic Survival STRONG speaks of the purse (2026-11-13): 2962 -> 2963 // W2-WRITE MARKET-OPEN under a plague (2026-11-13): 2963 -> 2964 // W2-WRITE item 0 (the chair's ruling: walls with NO force v8-v10 struck) (2026-11-13): 2964 -> 2961 // W2-WRITE A H2 (the read's H2 and H5: DS-DEF-2 neither walls nor force's threat twins under an arrived threat) (2026-11-13): 2961 -> 2959 // W2-WRITE A H2 (the read's H2 and H5: DS-DEF-2 neither walls nor force's threat twins under an arrived threat) (2026-11-13): 2959 -> 2960 // W2-WRITE A H5 (the read's H5 and M2: DS-DEF-5 garrison PRESENT v4, a pay line under every crisis, struck) (2026-11-13): 2960 -> 2959 // W2-WRITE A M6 (the read's M6 and M4 #451: DS-GEN-18 STALLED says what the chain model holds) (2026-11-13): 2959 -> 2961 // W2-WRITE W2-WRITE-6 B: five last rows the read proposed for strike, struck (2026-11-13): 2961 -> 2956 // W2-WRITE W2-WRITE-7 B: DS-DEF-11 WALLED-STRAINED v8 struck (last row); v6, v7 said without the {defwork} slot and off an occupation (2026-11-14): 2956 -> 2955 // W2-WRITE MERGE of lane/w2-write-side-rest-2026-11-13 at ddb7453e9 (W2-WRITE split): the sides' corpus deltas composed (2026-11-13): 2955 -> 2954 // W2-WRITE MERGE of lane/w2-write-side-eco-2026-11-13 at 4134b0882 (W2-WRITE split): the sides' corpus deltas composed (2026-11-13): 2954 -> 2948 // W2-WRITE W2-WRITE-12 BAR-0 #200: DS-POW-6 capture ADVANCING v3 v5 v9 off an occupation, v11 its twin (2026-11-13): 2948 -> 2949 // W2-WRITE W2-WRITE-12 BAR-0 #205: DS-DEF-2 Economic Survival STRONG v3 v9 v12 off an occupation, v9 off Struggling, v13 its twin (2026-11-13): 2949 -> 2950
  });
});

describe('⭐ THE SEAM COMPOSES TO THE KERNEL — an empty candidate list moves nothing', () => {
  it('is byte-identical to `readStateProse` on all 708 pools, both faces, six seeds', () => {
    // THE EQUALITY CARS 3b–3g REST ON. Not a sample: every pool of the shipped corpus, at
    // both audiences, at six seeds including the seedless one, with a bag that fills every
    // slot and an answer for every demoted dimension — so eligibility turns on the LAW here
    // rather than on a gap in the fixture.
    /** @type {string[]} */
    const drift = [];
    let checks = 0;
    let composed = 0;
    for (const { blockId, poolKey, pool } of SHIPPED_POOLS) {
      const slots = bagFor(pool);
      const dimensions = dimensionsFor(pool);
      for (const audience of ['dm', 'player']) {
        for (const key of SWEEP_SEEDS) {
          checks += 1;
          const read = { slots, seed: key, audience, dimensions, facts: CALM_FACTS_ADMIT_ALL };
          const base = readStateProse(CORPUS, blockId, poolKey, { ...read, ...poolBraceFor(blockId, poolKey) });
          const unit = composeStateProse(CORPUS, blockId, {
            ...read, spineKey: poolKey, candidates: [], turns: [],
          });
          const at = `${blockId} :: ${poolKey} :: ${audience} :: "${key}"`;
          if (base === null || unit === null) {
            if (base !== unit) drift.push(`NULLNESS ${at}`);
            continue;
          }
          composed += 1;
          if (unit.text !== base.text) drift.push(`TEXT ${at}`);
          if (unit.angle !== base.angle) drift.push(`ANGLE ${at}`);
          if (unit.poolKey !== base.poolKey || unit.blockId !== base.blockId) drift.push(`ID ${at}`);
          if (unit.pieces.length !== 1) drift.push(`PIECES ${at}`);
          else if (unit.pieces[0].role !== 'spine' || unit.pieces[0].key !== poolKey
            || unit.pieces[0].face !== 0) drift.push(`SPINE ${at}`);
        }
      }
    }
    process.stdout.write(`\n[compose] ${checks} reads over ${SHIPPED_POOLS.length} pools x 2`
      + ` audiences x ${SWEEP_SEEDS.length} seeds · ${composed} composed a unit · drift`
      + ` ${drift.length}\n`);
    expect(drift.slice(0, 10), 'a pool where the composer and the kernel disagree').toEqual([]);
    expect(drift.length).toBe(0);
    // ANTI-VACUITY: an equality over an empty sweep is free.
    // 709 -> 717 at WIRING W3 (2026-11-07), C1-C6 said in DS-POW-5/-6 (+8 pools): owed from the construction commit.
    expect(checks).toBe(861 * 2 * SWEEP_SEEDS.length); // CLOSE-DOORS-1A (2026-11-18, the close of 2026-11-18): 859 -> 861 pools, re-measured at the frozen tree (70e557d5b): BAR6-ECON's two new pools (JOIN-17 point 7, 528c5dece), DS-ECO-11 EXPLOITATION: partiallyExploited, nothing exported and DS-SUP-3 A CATEGORY PRESENT BUT ITS HOUSE STOPPED. // BAR4-HISTORY 155c7e1af (2026-11-16, re-keyed by BAR4-CLOSE-SWEEP): DS-GEN-16's three `-MARKED` pools, DECLARED in its hand-back (856 + 3 -> 859). // STYLE-2 FIRST-IMPRESSIONS (B·#28, 2026-11-09): DS-GEN-11's zero pool leaves (857 -> 856). // W1 ECO construction (2026-11-07): 26 new pools. // W2 DEF C7 (DS-DEF-4 FIXTURE pools, 2026-11-07): 711 -> 715 // W2 DEF C9 (DS-DEF-5 FIXTURE pools, 2026-11-07): 715 -> 718 // W2 DEF C8/C10 (DS-DEF-5 ARCANE pools, 2026-11-07): 718 -> 724 // W2 DEF C3–C5 (DS-DEF-12, 2026-11-07): 724 -> 729 // W2 DEF C6 (DS-DEF-2 CHAIN clauses, 2026-11-07): 729 -> 733 // W2 DEF stress-type keys (DS-DEF-3/-8, 2026-11-07): 733 -> 766 // MERGE-WAVE at the W2 DEF merge: both lanes' deltas composed (709 -> 792) // MERGE-WAVE at the W3 POW merge: both lanes' deltas composed (709 -> 800) // W4 PEOPLE 2026-11-07: +7 pools/+18 variants, the faith and great-house construction; W4 PEOPLE second seat 2026-11-07: re-measured, DS-CND-1 the stress type in the pool key (+45 pools/+128 variants) // MERGE-WAVE at the W4 PEOPLE merge: both lanes' deltas composed (709 -> 852) // MERGE-WAVE at the W5 HIS merge: both lanes' deltas composed (709 -> 857)
    expect(composed, 'and most of the sweep really did compose a unit').toBeGreaterThan(6000);
  });

  it('the unit is FROZEN, and so is its piece list', () => {
    const unit = composeFixture(fixtureCorpus());
    expect(Object.isFrozen(unit), 'the unit').toBe(true);
    expect(Object.isFrozen(unit.pieces), 'the pieces array').toBe(true);
    expect(Object.isFrozen(unit.pieces[0]), 'and each piece').toBe(true);
  });

  it('a null spine key is silence, and so is an absent block or pool (R-DST-K)', () => {
    const corpus = fixtureCorpus();
    expect(composeStateProse(corpus, FIX, { spineKey: null }), 'no key').toBe(null);
    expect(composeStateProse(corpus, FIX, { spineKey: '' }), 'the empty key').toBe(null);
    expect(composeStateProse(corpus, FIX, {}), 'no key at all').toBe(null);
    expect(composeStateProse(corpus, 'DS-NOPE', { spineKey: SPINE }), 'no block').toBe(null);
    expect(composeStateProse(corpus, FIX, { spineKey: 'no such pool' }), 'no pool').toBe(null);
    expect(composeStateProse(null, FIX, { spineKey: SPINE }), 'no corpus').toBe(null);
    // The paired positive, or every line above passes on a composer that returns null always.
    expect(composeFixture(corpus).text, 'and the fixture does compose').toBe('The walls stand.');
  });
});

describe('⭐ THE BASE-SIDE SYNTHESIS — every recorded cell, against the composer\'s own rule', () => {
  it('reproduces car 1\'s `pieces[0]` on every cell of the DRIFT corpus', () => {
    // M-F6, and the fold's P8: the recorder synthesises `pieces` and `face` because neither
    // exists in the shipped shape, and car 3a is where the composer is pinned against that
    // table. The COMPOSER'S OWN function is driven — not a second spelling of it — so a
    // change to the coordinate rule reds here rather than passing against a copy of itself.
    /** @type {string[]} */
    const mismatch = [];
    let checked = 0;
    for (const cell of run.cells) {
      const block = CORPUS[cell.block];
      const pool = block && block.pools ? block.pools[cell.pool] : undefined;
      if (!Array.isArray(pool)) { mismatch.push(`NOPOOL ${cell.cell}`); continue; }
      const variant = pool[cell.vid];
      const audience = cell.cell.split('::')[1];
      const piece = composedPieceOf(pool, variant, cell.pool, { role: 'spine', face: 0, audience });
      checked += 1;
      if (JSON.stringify(piece) !== JSON.stringify(cell.pieces[0])) {
        mismatch.push(`${cell.cell} :: composer ${JSON.stringify(piece)}`
          + ` :: recorder ${JSON.stringify(cell.pieces[0])}`);
      }
    }
    process.stdout.write(`[compose] base-side synthesis checked on ${checked} cells of`
      + ` ${run.rows.size} rows · mismatches ${mismatch.length}\n`);
    expect(mismatch.slice(0, 5), 'a cell the composer would coordinate differently').toEqual([]);
    expect(mismatch.length).toBe(0);
    expect(checked, 'the whole recorded table').toBe(run.cells.length);
    expect(run.rows.size, 'and the table is the full DRIFT corpus').toBe(1218); // 2026-12-22: 1,050 and 168 for the 84 configurations of the two new cultures
  }, 300_000);

  it('⭐ THE CELL ARM CAN NOW TELL `vid` FROM `index`: the blind spot closed at car 8a-1', () => {
    // ⛔ A LIMIT OF THE ARM ABOVE, FOUND BY EXECUTING IT AND REPORTED RATHER THAN PAPERED
    // OVER. `vid` is the position AS AUTHORED and `index` the position in the
    // AUDIENCE-FILTERED pool, and the two can only differ when a `dm-only` variant sits
    // BEFORE the drawn one on the player face. Until REWRITE car 8a-1 that never happened on
    // this corpus: ZERO recorded cells had vid != index, so the per-cell equality above would
    // also have passed for a composer that confused the two coordinates. The arm was written
    // with the sentence "the day a car makes a player face draw past a covert variant it reds
    // here", and this is the receipt for that day.
    //
    // ⭐ WHAT CLOSED IT, EXACTLY. The index-stable draw (kernel law 6) is an argmax over each
    // variant's stable id rather than `hash % length`, so it re-drew every pool once. On
    // `DS-POW-1 :: governanceFractured true` — four variants of which the THIRD is `dm-only` —
    // the player's draw moved to the fourth authored variant, which sits at audible index 2
    // and authored index 3. That is 36 cells of the DRIFT run whose two coordinates now
    // disagree, and the per-cell equality arm above is sensitive to the confusion for the
    // first time.
    //
    // The corpus ships twelve MIXED pools and the DRIFT run still reaches only a few of them,
    // so the figure remains small and is PINNED IN BOTH DIRECTIONS rather than floored.
    const apart = run.cells.filter((cell) => cell.vid !== cell.index);
    /** @type {Map<string, {n: number, covert: number[]}>} */
    const mixedPools = new Map();
    for (const { blockId, poolKey, pool } of SHIPPED_POOLS) {
      const covert = pool
        .map((v, i) => ((v.marks || []).includes('dm-only') ? i : -1)).filter((i) => i >= 0);
      if (covert.length > 0 && covert.length < pool.length) {
        mixedPools.set(`${blockId} :: ${poolKey}`, { n: pool.length, covert });
      }
    }
    const reached = [...new Set(run.cells.map((cell) => `${cell.block} :: ${cell.pool}`))]
      .filter((at) => mixedPools.has(at)).sort();
    process.stdout.write(`[compose] recorded cells whose authored vid and audible index differ:`
      + ` ${apart.length} of ${run.cells.length} · mixed pools in the corpus ${mixedPools.size}`
      + ` · reached by the DRIFT run ${reached.length} (${reached.join(' | ') || 'none'})\n`);
    expect(mixedPools.size, 'the corpus really does hold mixed pools').toBe(13); // W2 DEF stress-type keys (DS-DEF-3/-8, 2026-11-07): 12 -> 13
    // PINNED IN BOTH DIRECTIONS, and no longer at zero. A fall back to 0 means the estate
    // lost the discrimination again and the arm above went blind; a rise means another pool's
    // player face started drawing past a covert variant, which is a draw movement somebody
    // owes a declared row for.
    //
    // ⭐ THE DECLARED ROWS — one per mixed pool whose player face the DRIFT run draws past a
    // covert variant in, with its cell count and its coordinate pair. A pool absent here that
    // starts to tell the two coordinates apart reds below until somebody declares its row with
    // the cause; a declared pool whose count moves reds too.
    //   • DS-POW-1 :: governanceFractured true — car 8a-1, the index-stable draw (above), 36
    //     cells. Re-declared 36 -> 72 on 2026-11-06 (LANDING-7 lane E, ruling R-E5). MEASURED:
    //     the DRAW did not move — every player cell is still vid 3 / index 2 — the REACH did:
    //     the run now lands on this pool in 72 rows per face instead of 36. `git bisect run`
    //     over a07ee4e0a..8e60cb2a5 (a probe counting the pool's player cells) moved it twice,
    //     both in X-46 car 3, the institution budget: 47829c070 (U3, the density factor,
    //     36 -> 60) and b16a5032c (U5, E calibrated to what is drawn, 60 -> 72). Fewer optional
    //     houses fracture more governance.
    //   • DS-ECO-6 :: TIER: minor shadow activity (≥3) is NEWLY REACHED by the run (the report
    //     line above names it) but declares NO row: its player cells all draw vid 0, before the
    //     covert variant (measured 208 player cells at vid 0 / index 0), so they cannot tell the
    //     coordinates apart. The chair's ruling named this pool as the cause; the measurement
    //     moved the row to DS-POW-1, and the record says so.
    const DECLARED_APART = {
      // W3 POW fourth seat (2026-11-08, STYLE-AUDIT §2a #24): the pool gained its player face's fourth vantage,
      // `[newcomer]` v5 (vid 4); the same 72 player cells now draw it, at vid 4 / index 3 (was vid 3 / index 2).
      // GREEN-TIP (2026-11-10, re-declared BY IDENTITY): 72 -> 60. MEASURED by an untracked probe of this arm at 8308f13f8
      // and every first-parent stage of 8308f13f8..bf14617ca touching src/, the helpers or scripts: W3 POW's merge
      // 1a160d599 moved the coordinate (vid 3 / index 2 -> vid 4 / index 3, the row above), and FIX-FOOD-ISOLATION's merge
      // c6e8a4ad6 alone moved the count, 72 -> 60 (2482faa60 reads 72; the mover is bf718398e — reverting it alone on the
      // merge restores 72, reverting 46459cb16 alone does not). The DRAW did not move; the REACH did: the food change lands
      // the run on governanceFractured worlds less often. DS-DEF-8 and DS-ECO-6 are reached with 0 cells apart.
      // THE FORGE STANDS (2026-12-23, c603fdb687; the owner's signing of 2026-12-20, 19:28:49 UTC), re-declared BY IDENTITY: 60 -> 85. MEASURED by
      // this arm: the same coordinate; 12 of the 25 are the two African-inspired cultures' cells (six a culture); the other 13 are one cell more in
      // each of eleven older cultures and two in the Germanic, where the forge deals the government fractured once more.
      // 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a), re-declared BY IDENTITY: 85 -> 66, MEASURED by this arm: the same coordinate; the run's towns are
      // governed otherwise (3d544685b9) and stand better with their people (d2c40b09df), so fewer read a government fractured.
      'DS-POW-1 :: governanceFractured true': { cells: 66, coordinates: ['vid 4 / index 3'] },
      // W2-WRITE round 1, the cold list's corpus variants (2026-11-13), declared BY IDENTITY: the pool's player face, which
      // was one canonical line, gains two lines for a town with organised crime (v4, v5 `organised crime`, appended
      // after the three dm-only lines), so the cells where the run reaches such a town and draws v4 read vid 4 at
      // player index 1. MEASURED by this arm's own measuredApart at the lane's tip: 171 cells, one coordinate.
      // W2-WRITE-SIDE-ECO-2 D #1378 (2026-11-14), re-declared BY IDENTITY: the canonical v0 is declared off organised crime,
      // a famine and a siege, so one more recorded cell reads vid 4 at player index 1 (the same coordinate). MEASURED by this arm: 171 -> 172.
      // Carried into the main seat's MERGE of lane/w2-write-side-eco-2026-11-13 at 4134b0882 (W2-WRITE-9) from that side, by identity.
      // CLOSE-DOORS-1A (2026-11-18, the close of 2026-11-18), re-declared BY IDENTITY: BAR6-ECON (JOIN-17 point 7, 528c5dece;
      // its hand-back's row 9a.hands) declares v4 `crime: ≥ organized` where it read `organised crime`, so where a recorded
      // cell's town has organised crime below that band v4 is refused and the draw reaches v5 (`[street · organised crime]`)
      // at player index 2. The same 172 cells, one coordinate more. MEASURED by this arm at the frozen tree (70e557d5b).
      // THE FORGE STANDS (2026-12-23), re-declared BY IDENTITY: 172 -> 200, the same two coordinates. MEASURED by this arm: the 28 more are the two
      // African-inspired cultures' own cells (14 a culture); no other culture's count moves.
      // 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a), re-declared BY IDENTITY: 200 -> 283, the same two coordinates, MEASURED by this arm: more of the run's towns
      // read a minor shadow activity since the houses and the safety moved (3d53e4737e, d2c40b09df).
      'DS-ECO-6 :: TIER: minor shadow activity (≥3)': { cells: 283, coordinates: ['vid 4 / index 1', 'vid 5 / index 2'] },
    };
    /** @type {Record<string, { cells: number, coordinates: string[] }>} */
    const measuredApart = {};
    for (const cell of apart) {
      const at = `${cell.block} :: ${cell.pool}`;
      const row = measuredApart[at] || (measuredApart[at] = { cells: 0, coordinates: [] });
      row.cells += 1;
      const coord = `vid ${cell.vid} / index ${cell.index}`;
      if (!row.coordinates.includes(coord)) row.coordinates.push(coord);
    }
    for (const row of Object.values(measuredApart)) row.coordinates.sort();
    expect(apart.length, 'cells that would tell the two coordinates apart')
      .toBe(Object.values(DECLARED_APART).reduce((n, row) => n + row.cells, 0));
    // And the cells are exactly the declared pools, named rather than counted.
    expect(measuredApart).toEqual(DECLARED_APART);
    // SO THE DISCRIMINATION IS DRIVEN SYNTHETICALLY, on the shape the corpus cannot supply.
    // Without this, nothing in the estate would refuse a composer that recorded `index` as
    // the authored position.
    const mixed = [
      { text: 'covert', marks: ['dm-only'] },
      { text: 'open one' },
      { text: 'open two' },
    ];
    const player = composedPieceOf(mixed, mixed[2], 'p', { role: 'spine', face: 0, audience: 'player' });
    const dm = composedPieceOf(mixed, mixed[2], 'p', { role: 'spine', face: 0, audience: 'dm' });
    expect(player.vid, 'the authored position is the same on both faces').toBe(dm.vid);
    expect(player.vid).toBe(2);
    expect(dm.index, 'the DM sees all three').toBe(2);
    expect(player.index, 'the player list is shorter, so the coordinate moves').toBe(1);
    // AND the third coordinate the recorder can differ on: an ELIGIBLE-list position. A
    // composer that indexed its own eligible list would answer 0 here, not 1.
    expect(player.index, 'index is the AUDIBLE position, never the eligible one').not.toBe(0);
  });

  it('the seedless corpus reads canonical-at-zero the way the gallery import does', () => {
    // SITTING §P.4 item 1. `galleryImportSettlement.js:76` sets `_seed: undefined`, so the
    // desks reach the composer with no seed at all. All three spellings of absence must
    // compose the SAME unit as the kernel's canonical read, on every pool of the corpus.
    /** @type {string[]} */
    const drift = [];
    let pools = 0;
    for (const { blockId, poolKey, pool } of SHIPPED_POOLS) {
      const read = {
        slots: bagFor(pool), audience: 'dm', dimensions: dimensionsFor(pool), facts: CALM_FACTS_ADMIT_ALL,
      };
      const base = readStateProse(CORPUS, blockId, poolKey, { ...read, ...poolBraceFor(blockId, poolKey), seed: '' });
      const spellings = [undefined, null, ''].map((given) => composeStateProse(CORPUS, blockId, {
        ...read, seed: given, spineKey: poolKey, candidates: [], turns: [],
      }));
      pools += 1;
      const texts = new Set(spellings.map((unit) => (unit === null ? null : unit.text)));
      if (texts.size !== 1) drift.push(`SPELLINGS ${blockId} :: ${poolKey}`);
      if ((base === null) !== (spellings[0] === null)) drift.push(`NULLNESS ${blockId} :: ${poolKey}`);
      else if (base !== null && spellings[0] !== null && spellings[0].text !== base.text) {
        drift.push(`TEXT ${blockId} :: ${poolKey}`);
      }
    }
    expect(drift.slice(0, 5), 'a pool where an unseeded read is not the canonical one').toEqual([]);
    // WIRING W3 (2026-11-07), C1-C6 said in DS-POW-5/-6 (+8 pools, +19 variants): 709 -> 717.
    expect(pools).toBe(861); // CLOSE-DOORS-1A (2026-11-18, the close of 2026-11-18): 859 -> 861, re-measured at the frozen tree (70e557d5b): BAR6-ECON's two new pools (JOIN-17 point 7, 528c5dece), DS-ECO-11 EXPLOITATION: partiallyExploited, nothing exported and DS-SUP-3 A CATEGORY PRESENT BUT ITS HOUSE STOPPED. // BAR4-HISTORY 155c7e1af (2026-11-16, re-keyed by BAR4-CLOSE-SWEEP): DS-GEN-16's three `-MARKED` pools, DECLARED in its hand-back (856 + 3 -> 859). // STYLE-2 FIRST-IMPRESSIONS (B·#28, 2026-11-09): DS-GEN-11's zero pool leaves (857 -> 856). // W1 ECO construction (2026-11-07): 26 new pools (14 generation facts said; DS-SUP-2 mounted). // W2 DEF C7 (DS-DEF-4 FIXTURE pools, 2026-11-07): 711 -> 715 // W2 DEF C9 (DS-DEF-5 FIXTURE pools, 2026-11-07): 715 -> 718 // W2 DEF C8/C10 (DS-DEF-5 ARCANE pools, 2026-11-07): 718 -> 724 // W2 DEF C3–C5 (DS-DEF-12, 2026-11-07): 724 -> 729 // W2 DEF C6 (DS-DEF-2 CHAIN clauses, 2026-11-07): 729 -> 733 // W2 DEF stress-type keys (DS-DEF-3/-8, 2026-11-07): 733 -> 766 // MERGE-WAVE at the W2 DEF merge: both lanes' deltas composed (709 -> 792) // MERGE-WAVE at the W3 POW merge: both lanes' deltas composed (709 -> 800) // W4 PEOPLE 2026-11-07: +7 pools/+18 variants, the faith and great-house construction; W4 PEOPLE second seat 2026-11-07: re-measured, DS-CND-1 the stress type in the pool key (+45 pools/+128 variants) // MERGE-WAVE at the W4 PEOPLE merge: both lanes' deltas composed (709 -> 852) // MERGE-WAVE at the W5 HIS merge: both lanes' deltas composed (709 -> 857)
  });
});

describe('the composer — salience, and the comparator law (ARCH §4.3)', () => {
  /** Three modifier pools, so a ranking has something to rank. */
  function rankingCorpus(metaOver = {}) {
    return fixtureCorpus({
      pools: {
        alpha: [{ angle: 'plain', text: 'Alpha holds.' }],
        beta: [{ angle: 'plain', text: 'Beta holds.' }],
        gamma: [{ angle: 'plain', text: 'Gamma holds.' }],
      },
      poolMeta: {
        [SPINE]: { role: 'spine', readsCount: 2 },
        alpha: modifierMeta(metaOver.alpha),
        beta: modifierMeta(metaOver.beta),
        gamma: modifierMeta(metaOver.gamma),
      },
    });
  }

  /** Which modifier key seated, given a candidate list and a seed. */
  function seatedKey(corpus, candidates, seed, leaves) {
    const unit = composeFixture(corpus, { candidates, seed, leaves });
    const seat = unit.pieces.find((piece) => piece.role === 'modifier');
    return seat ? seat.key : null;
  }

  it('⭐⭐ KINSHIP OUTRANKS THE BAND — a subject shift is forced last, whatever it scores', () => {
    // SITTING §T.4 adopting agenda C″: "the modifier sharing the spine's subject noun sits
    // nearest the spine, and a subject shift is forced last REGARDLESS of band". `kin` is the
    // projector's frozen answer to that question (`kinSpines`), and the comparator reads it
    // ahead of the band. THE PLANT IS THE HARD CASE ON PURPOSE: the two pools that turn
    // outward carry BOTH of the other signals and would win the band outright.
    const threaded = rankingCorpus({
      alpha: { kin: [], relation: 'contrast' },
      beta: { kin: [], relation: 'contrast' },
      gamma: { kin: [SPINE] },
    });
    const candidates = [{ key: 'alpha', change: 1 }, { key: 'beta', change: 1 }, { key: 'gamma' }];
    /** @type {Set<string|null>} */
    const seated = new Set();
    for (let i = 0; i < 40; i += 1) seated.add(seatedKey(threaded, candidates, `kin-${i}`));
    expect([...seated], 'the pool that threads seats, though the other two outscore it 2-0')
      .toEqual(['gamma']);
    // ⛔ THE CONTROL, AND IT IS THE ONE THAT MATTERS: the SAME corpus with the kinship lists
    // removed hands the seat back to the band, so the arm above is kinship biting and not the
    // fixture's key order. Without it a comparator that ignored `kin` entirely would pass.
    const blind = rankingCorpus({
      alpha: { relation: 'contrast' }, beta: { relation: 'contrast' }, gamma: {},
    });
    /** @type {Set<string|null>} */
    const byBand = new Set();
    for (let i = 0; i < 40; i += 1) byBand.add(seatedKey(blind, candidates, `kin-${i}`));
    expect([...byBand].sort(), 'with no kinship declared the band decides, and gamma never seats')
      .toEqual(['alpha', 'beta']);
  });

  it('⛔ AN ABSENT `kin` LIST IS KIN — the corpus that never carried the signal orders as before', () => {
    // FAIL-OPEN, and it is why this car moves no cell of the shipped manifest: every one of
    // the 708 pools is a spine with no `kin` key, so `kinOf` answers 1 for all of them and the
    // comparator falls straight through to the band. An implementation that read a missing
    // list as "not kin" would read the WHOLE estate as a subject shift.
    const plain = rankingCorpus();
    const candidates = [{ key: 'alpha' }, { key: 'beta' }, { key: 'gamma' }];
    /** @type {Set<string|null>} */
    const level = new Set();
    for (let i = 0; i < 40; i += 1) level.add(seatedKey(plain, candidates, `absent-${i}`));
    expect([...level].sort(), 'no pool declares `kin`, so the seeded permutation still reaches all three')
      .toEqual(['alpha', 'beta', 'gamma']);
    // AND AN EMPTY LIST IS NOT AN ABSENT ONE: `kin: []` says the projector ASKED and found no
    // thread, which is the opposite answer and must not read the same.
    const declaredNone = rankingCorpus({
      alpha: { kin: [] }, beta: { kin: [] }, gamma: { kin: [SPINE] },
    });
    /** @type {Set<string|null>} */
    const withEmpty = new Set();
    for (let i = 0; i < 40; i += 1) withEmpty.add(seatedKey(declaredNone, candidates, `absent-${i}`));
    expect([...withEmpty], 'an empty list is a measured NO and loses to a measured YES').toEqual(['gamma']);
  });

  it('⛔ `kin` IS PER SPINE — a thread with SOME OTHER spine buys nothing here', () => {
    // The list names the attach spines this pool threads with, so a pool that threads with a
    // spine the reader is not reading is a subject shift at THIS one. A membership test that
    // asked "is the list non-empty" instead of "does it contain this spine" would pass every
    // other arm in this file and fail exactly here.
    const elsewhere = rankingCorpus({
      alpha: { kin: ['spine: some other'] },
      beta: { kin: ['spine: some other'] },
      gamma: { kin: [SPINE] },
    });
    const candidates = [{ key: 'alpha' }, { key: 'beta' }, { key: 'gamma' }];
    /** @type {Set<string|null>} */
    const seated = new Set();
    for (let i = 0; i < 40; i += 1) seated.add(seatedKey(elsewhere, candidates, `other-${i}`));
    expect([...seated], 'only a thread with the spine being read counts').toEqual(['gamma']);
  });

  it('the BAND wins before the seed does — three signals, each an integer', () => {
    // DEPARTURE off the norm leaf, TENSION off the pool's own relation, CHANGE off the
    // desk's typed flag. A candidate carrying any of them outranks one carrying none,
    // whatever the seeded permutation would have said.
    const plain = rankingCorpus();
    const tense = rankingCorpus({ gamma: { relation: 'contrast' } });
    /** @type {Set<string|null>} */
    const withTension = new Set();
    /** @type {Set<string|null>} */
    const withChange = new Set();
    /** @type {Set<string|null>} */
    const withDeparture = new Set();
    const candidates = [{ key: 'alpha' }, { key: 'beta' }, { key: 'gamma' }];
    const departed = { norms: { [`${FIX}::gamma`]: { departure: 1 } } };
    for (let i = 0; i < 40; i += 1) {
      withTension.add(seatedKey(tense, candidates, `probe-${i}`));
      withChange.add(seatedKey(plain, [{ key: 'alpha' }, { key: 'beta' }, { key: 'gamma', change: 1 }], `probe-${i}`));
      withDeparture.add(seatedKey(plain, candidates, `probe-${i}`, departed));
    }
    expect([...withTension], 'TENSION: the contrasting pool always seats').toEqual(['gamma']);
    expect([...withChange], 'CHANGE: the changed pool always seats').toEqual(['gamma']);
    expect([...withDeparture], 'DEPARTURE: the uncommon pool always seats').toEqual(['gamma']);
    // THE CONTROL: without a signal the three really do share a band, so the sets above are
    // the band biting rather than an accident of the key order.
    /** @type {Set<string|null>} */
    const level = new Set();
    for (let i = 0; i < 40; i += 1) level.add(seatedKey(plain, candidates, `probe-${i}`));
    expect([...level].sort(), 'a level band is decided by the seed, and reaches all three')
      .toEqual(['alpha', 'beta', 'gamma']);
  });

  it('the INPUT ORDER is never consulted — a shuffled call order composes the same unit', () => {
    // The desk's call order is a fact about the desk's source file, not about the town.
    const corpus = rankingCorpus();
    const orders = [
      [{ key: 'alpha' }, { key: 'beta' }, { key: 'gamma' }],
      [{ key: 'gamma' }, { key: 'alpha' }, { key: 'beta' }],
      [{ key: 'beta' }, { key: 'gamma' }, { key: 'alpha' }],
    ];
    /** @type {Set<string>} */
    const texts = new Set();
    for (const order of orders) texts.add(composeFixture(corpus, { candidates: order }).text);
    expect(texts.size, 'three call orders, one unit').toBe(1);
  });

  it('a TIE is broken by code-unit comparison, never by a locale collation', () => {
    // Two keys whose salience digests are equal is the case the tie-break exists for, and it
    // is not reachable by fixture at this size. So the comparator's tie limb is driven
    // directly, on the keys a locale collation and a code-unit comparison ORDER DIFFERENTLY:
    // in en-US, 'a' sorts before 'B'; by code unit, 'B' (0x42) sorts before 'a' (0x61).
    const byCodeUnit = ['a', 'B'].sort((x, y) => (x === y ? 0 : (x < y ? -1 : 1)));
    expect(byCodeUnit, 'the comparator this module uses').toEqual(['B', 'a']);
    // The unseeded composer takes the tie-break outright (every digest is 0), so the law is
    // observable end to end: with no seed, the code-unit-first key seats.
    const corpus = fixtureCorpus({
      pools: {
        B: [{ angle: 'plain', text: 'Bee holds.' }],
        a: [{ angle: 'plain', text: 'Ay holds.' }],
      },
      poolMeta: { [SPINE]: { role: 'spine', readsCount: 2 }, B: modifierMeta(), a: modifierMeta() },
    });
    const unit = composeFixture(corpus, { candidates: [{ key: 'a' }, { key: 'B' }], seed: '' });
    expect(unit.pieces[1].key, 'seedless, the code-unit-first key seats').toBe('B');
  });

  it('is a pure function of its inputs: same call, same unit, and no clock or RNG touched', () => {
    const corpus = rankingCorpus();
    const candidates = [{ key: 'alpha' }, { key: 'beta' }, { key: 'gamma' }];
    const random = vi.spyOn(Math, 'random');
    const now = vi.spyOn(Date, 'now');
    try {
      const first = composeFixture(corpus, { candidates });
      const second = composeFixture(corpus, { candidates });
      expect(second).toEqual(first);
      expect(random.mock.calls.length, 'no RNG').toBe(0);
      expect(now.mock.calls.length, 'no clock').toBe(0);
    } finally {
      random.mockRestore();
      now.mockRestore();
    }
  });
});

describe('the composer — the candidate stage is AUDIENCE-FIRST (ARCH §4.2 step 2, P-F3)', () => {
  /** A covert modifier beside an ordinary one. */
  const corpus = fixtureCorpus({
    pools: {
      covert: [{ angle: 'plain', text: 'The seam is bought.', marks: ['dm-only'] }],
      open: [{ angle: 'plain', text: 'The granary is thin.' }],
    },
    poolMeta: {
      [SPINE]: { role: 'spine' },
      covert: modifierMeta(),
      open: modifierMeta(),
    },
  });

  it('⛔ NOTHING A COVERT PIECE DOES IS OBSERVABLE ON THE PLAYER FACE, INCLUDING WHAT IT PREVENTED', () => {
    // The law, in its executable form. A covert pool filtered LATE would already have taken
    // the seat, and the player would read a unit shortened by a fact they may not know
    // exists. So the player face composed WITH the covert candidate offered must be
    // byte-identical to the player face composed without it having been offered at all.
    const withCovert = composeFixture(corpus, {
      audience: 'player', candidates: [{ key: 'covert' }, { key: 'open' }],
    });
    const without = composeFixture(corpus, {
      audience: 'player', candidates: [{ key: 'open' }],
    });
    expect(withCovert).toEqual(without);
    expect(withCovert.pieces.map((piece) => piece.key), 'the open modifier took the seat')
      .toEqual([SPINE, 'open']);
    // THE PAIRED POSITIVE: on the DM face the covert pool IS a candidate, so the suppression
    // above is a filter doing work rather than a pool nobody offered.
    const dm = composeFixture(corpus, {
      audience: 'dm', candidates: [{ key: 'covert' }, { key: 'open' }], seed: 'fx-covert',
    });
    expect(dm.pieces.some((piece) => piece.key === 'covert'), 'the DM face can seat it')
      .toBe(true);
  });

  it('a pool that partitions itself by an UNANSWERED dimension is silent BY ITSELF', () => {
    // Law 5, at the candidate grain. The demoted dimension is per POOL, so a block holding a
    // partitioned modifier beside an unpartitioned one loses only the first.
    const partitioned = fixtureCorpus({
      pools: {
        graded: [
          { angle: 'plain', text: 'A minor wave.', marks: ['minor'] },
          { angle: 'plain', text: 'A major wave.', marks: ['major'] },
        ],
        plain: [{ angle: 'plain', text: 'The road is open.' }],
      },
      poolMeta: {
        [SPINE]: { role: 'spine' },
        graded: modifierMeta(),
        plain: modifierMeta(),
      },
    });
    const unanswered = composeFixture(partitioned, { candidates: [{ key: 'graded' }] });
    expect(unanswered.pieces.length, 'unanswered: the pool cannot speak').toBe(1);
    const answered = composeFixture(partitioned, {
      candidates: [{ key: 'graded' }], dimensions: { severity: 'major' },
    });
    // ⚠ THE OPENER IS DRAWN FROM THE LEAF, which is why this string carries one: REWRITE car
    // 8a-11 wired `CONNECTIVES` to `src/data/dossierConnectives.generated.js`, whose
    // `addition.sentence` list has stood at its floor of three since 8a-9. The subject of this
    // arm is the DIMENSION, and the opener is the composer working; the list's LENGTH is the
    // SHIFT REGISTER's `connective-list-length` mechanism and the twelve joints are the
    // owner's copy, signed at the walk (§13 row 27), so a copy act moves this line with it.
    expect(answered.text, 'answered: it speaks the value it names')
      .toBe('The walls stand. Also, a major wave.');
  });

  it('refuses a candidate that is not a modifier, not attached, or not in the block', () => {
    const corpus2 = fixtureCorpus({
      pools: {
        elsewhere: [{ angle: 'plain', text: 'Elsewhere.' }],
        unroled: [{ angle: 'plain', text: 'Unroled.' }],
        detached: [{ angle: 'plain', text: 'Detached.' }],
        good: [{ angle: 'plain', text: 'Good.' }],
      },
      poolMeta: {
        [SPINE]: { role: 'spine' },
        elsewhere: modifierMeta({ attach: ['some other spine'] }),
        unroled: { role: 'spine' },
        detached: modifierMeta({ attach: [] }),
        good: modifierMeta(),
      },
    });
    const refused = ['elsewhere', 'unroled', 'detached', 'absent'].map((key) => composeFixture(
      corpus2, { candidates: [{ key }] },
    ).pieces.length);
    expect(refused, 'each refused candidate leaves a bare spine').toEqual([1, 1, 1, 1]);
    // AND THE CONTROL: an attached modifier pool with a modifier role DOES seat, so the four
    // refusals above are four different filters rather than one composer that never seats.
    expect(composeFixture(corpus2, { candidates: [{ key: 'good' }] }).pieces.length).toBe(2);
    // The spine itself is never its own modifier, and a key offered twice seats once.
    expect(composeFixture(corpus2, { candidates: [{ key: SPINE }] }).pieces.length).toBe(1);
    expect(composeFixture(corpus2, {
      candidates: [{ key: 'good' }, { key: 'good' }],
    }).pieces.length, 'a key offered twice').toBe(2);
  });

  it('DROPS a candidate whose slot has no fill and walks on down the rank', () => {
    // ARCH §4.2 step 5. A drop changes no modulus of any pool already drawn, which is what
    // makes it safe to do at render time at all.
    const corpus3 = fixtureCorpus({
      pools: {
        anchored: [{ angle: 'plain', text: 'The {counterpart} presses.', slots: ['counterpart'] }],
        free: [{ angle: 'plain', text: 'The road is open.' }],
      },
      poolMeta: {
        [SPINE]: { role: 'spine' },
        // The anchored pool is given a departure bit so it OUTRANKS the free one and the
        // drop is genuinely the thing being tested rather than the ranking.
        anchored: modifierMeta(),
        free: modifierMeta(),
      },
    });
    const leaves = { norms: { [`${FIX}::anchored`]: { departure: 1 } } };
    const unfilled = composeFixture(corpus3, {
      candidates: [{ key: 'anchored' }, { key: 'free' }], leaves,
    });
    // The drawn `addition` opener rides in front of the seated candidate; see the dimension
    // arm above for why this string carries one since REWRITE car 8a-11.
    expect(unfilled.text, 'the top-ranked candidate dropped, the next one seated')
      .toBe('The walls stand. Also, the road is open.');
    const filled = composeFixture(corpus3, {
      candidates: [{ key: 'anchored' }, { key: 'free' }],
      slots: { counterpart: 'Highfen' },
      leaves,
    });
    expect(filled.text, 'and with the anchor present it is the one that seats')
      .toBe('The walls stand. The {counterpart} presses.'.replace('{counterpart}', 'Highfen'));
  });
});

describe('the composer — the bound: facts, seats, capacity (ARCH §4.4)', () => {
  /** A block whose spine's SELECTING BRANCH reads this many fields. */
  function boundedCorpus(readsCount, extra = {}) {
    return fixtureCorpus({
      pools: {
        one: [{ angle: 'plain', text: 'One holds.' }],
        two: [{ angle: 'plain', text: 'Two holds.' }],
        ...(extra.pools || {}),
      },
      poolMeta: {
        [SPINE]: { role: 'spine', ...(readsCount === null ? {} : { readsCount }) },
        one: modifierMeta(extra.one),
        two: modifierMeta(extra.two),
      },
    });
  }

  const BOTH = [{ key: 'one' }, { key: 'two' }];
  /** The connective leaf a clause joint needs; the SEAT itself is frozen on the pool. */
  const CLAUSE_LEAVES = {
    connectives: { ...CONNECTIVES, consequence: { clause: [', so'] } },
  };
  const CLAUSE_TWO = { two: { relation: 'consequence', seat: CLAUSE_SEAT } };

  it('THE FACT BUDGET is `3 - readsCount`, and a three-fact spine takes none', () => {
    const clause = { ...CLAUSE_LEAVES };
    expect(composeFixture(boundedCorpus(1, CLAUSE_TWO), { candidates: BOTH, leaves: clause }).pieces.length,
      'a one-fact spine takes two modifiers').toBe(3);
    expect(composeFixture(boundedCorpus(2, CLAUSE_TWO), { candidates: BOTH, leaves: clause }).pieces.length,
      'a two-fact spine takes one').toBe(2);
    expect(composeFixture(boundedCorpus(3, CLAUSE_TWO), { candidates: BOTH, leaves: clause }).pieces.length,
      'a three-fact spine takes none').toBe(1);
    expect(composeFixture(boundedCorpus(5, CLAUSE_TWO), { candidates: BOTH, leaves: clause }).pieces.length,
      'and the eleven five-fact spines the census found take none either').toBe(1);
    expect(COMPOSITION_BOUNDS.facts, 'the ceiling the budget is spent against').toBe(3);
  });

  it('AN ABSENT COUNT IS ONE FACT — the 368 pools the census recovered nothing for', () => {
    // ABSENT, NOT ZERO (the norm leaf's own rule, applied here): a pool the census could not
    // resolve has no measurable reading, and reading it as ZERO would hand a three-modifier
    // budget to the very pools nobody has wired.
    expect(composeFixture(boundedCorpus(null, CLAUSE_TWO), { candidates: BOTH, leaves: { ...CLAUSE_LEAVES } })
      .pieces.length, 'absent reads as one fact, so the budget is two').toBe(3);
  });

  it('⛔ THE PLANT: the budget spends `readsCount` and NEVER a `reads` array (car 4d)', () => {
    // `PoolMeta` has no `reads` key — the authoring half never ships (ARCH §16) — so a
    // composer that reads one is naming a field its own input cannot carry. This fixture
    // carries BOTH: a three-entry `reads` that would answer a budget of ZERO, and the
    // census's own `readsCount: 1` that answers TWO. A composer reading the array seats
    // nothing; the shipped one seats both modifiers.
    const planted = fixtureCorpus({
      pools: {
        one: [{ angle: 'plain', text: 'One holds.' }],
        two: [{ angle: 'plain', text: 'Two holds.' }],
      },
      poolMeta: {
        [SPINE]: { role: 'spine', readsCount: 1, reads: ['walls', 'gate', 'muster'] },
        one: modifierMeta(),
        two: modifierMeta({ relation: 'consequence', seat: CLAUSE_SEAT }),
      },
    });
    expect(composeFixture(planted, { candidates: BOTH, leaves: { ...CLAUSE_LEAVES } }).pieces.length,
      'the projected integer wins over the phantom array').toBe(3);
    // AND THE CONTROL, so the arm is not simply blind to `readsCount`: move the integer to
    // three and the same fixture seats nothing.
    const bound = fixtureCorpus({
      pools: {
        one: [{ angle: 'plain', text: 'One holds.' }],
        two: [{ angle: 'plain', text: 'Two holds.' }],
      },
      poolMeta: {
        [SPINE]: { role: 'spine', readsCount: 3, reads: [] },
        one: modifierMeta(),
        two: modifierMeta({ relation: 'consequence', seat: CLAUSE_SEAT }),
      },
    });
    expect(composeFixture(bound, { candidates: BOTH, leaves: { ...CLAUSE_LEAVES } }).pieces.length,
      'and a three-fact count closes the budget whatever the array says').toBe(1);
  });

  it('DEPTH IS NEVER FOUR: two seats exist and no third is reachable', () => {
    const clause = { ...CLAUSE_LEAVES };
    const corpus = fixtureCorpus({
      pools: {
        one: [{ angle: 'plain', text: 'One holds.' }],
        two: [{ angle: 'plain', text: 'Two holds.' }],
        three: [{ angle: 'plain', text: 'Three holds.' }],
        four: [{ angle: 'plain', text: 'Four holds.' }],
      },
      poolMeta: {
        [SPINE]: { role: 'spine' },
        one: modifierMeta(),
        two: modifierMeta({ relation: 'consequence', seat: CLAUSE_SEAT }),
        three: modifierMeta(),
        four: modifierMeta({ relation: 'consequence', seat: CLAUSE_SEAT }),
      },
    });
    const unit = composeFixture(corpus, {
      candidates: [{ key: 'one' }, { key: 'two' }, { key: 'three' }, { key: 'four' }],
      leaves: clause,
    });
    expect(unit.pieces.length, 'spine plus at most two pieces').toBeLessThanOrEqual(3);
    expect(unit.pieces.filter((piece) => piece.seat === CLAUSE_SEAT).length, 'one joint at most')
      .toBeLessThanOrEqual(1);
    expect(unit.pieces.filter((piece) => piece.seat === SENTENCE_SEAT).length, 'one sentence seat')
      .toBeLessThanOrEqual(1);
  });

  it('THE SENTENCE SEAT is closed by a spine that already states two sentences', () => {
    const corpus = fixtureCorpus({
      pools: {
        [SPINE]: [{ angle: 'ledger', text: 'The walls stand. The gate is watched.' }],
        one: [{ angle: 'plain', text: 'One holds.' }],
      },
      poolMeta: { [SPINE]: { role: 'spine' }, one: modifierMeta() },
    });
    expect(composeFixture(corpus, { candidates: [{ key: 'one' }] }).pieces.length,
      'a two-sentence spine seats nothing at the sentence').toBe(1);
    // The control: the same modifier seats behind a one-sentence spine.
    expect(composeFixture(fixtureCorpus({
      pools: { one: [{ angle: 'plain', text: 'One holds.' }] },
      poolMeta: { [SPINE]: { role: 'spine' }, one: modifierMeta() },
    }), { candidates: [{ key: 'one' }] }).pieces.length).toBe(2);
  });

  it('THE CLAUSE SEAT is closed by a final sentence that already ranks two clauses', () => {
    const ranked = fixtureCorpus({
      pools: {
        [SPINE]: [{ angle: 'ledger', text: 'The walls stand; the gate is watched.' }],
        two: [{ angle: 'plain', text: 'the muster is thin' }],
      },
      poolMeta: {
        [SPINE]: { role: 'spine' },
        two: modifierMeta({ relation: 'consequence', form: 'fragment', seat: CLAUSE_SEAT }),
      },
    });
    expect(composeFixture(ranked, { candidates: [{ key: 'two' }], leaves: CLAUSE_LEAVES })
      .pieces.length, 'a semicolon in the final sentence closes the joint').toBe(1);
    const clean = fixtureCorpus({
      pools: { two: [{ angle: 'plain', text: 'the muster is thin' }] },
      poolMeta: {
        [SPINE]: { role: 'spine' },
        two: modifierMeta({ relation: 'consequence', form: 'fragment', seat: CLAUSE_SEAT }),
      },
    });
    expect(composeFixture(clean, { candidates: [{ key: 'two' }], leaves: CLAUSE_LEAVES }).text,
      'and with a clean final sentence the joint lands').toBe('The walls stand, so the muster is thin.');
  });
});

describe('the composer — relations, seats and connectives (ARCH §4.5)', () => {
  /** The fixture modifier, seated however the projector resolved it. */
  const withSeat = (over) => fixtureCorpus({
    pools: { m: [{ angle: 'plain', text: 'the muster is thin' }] },
    poolMeta: {
      [SPINE]: { role: 'spine' },
      m: modifierMeta({ relation: 'consequence', form: 'fragment', ...over }),
    },
  });
  const corpus = withSeat({});
  const CLAUSE_LIST = { ...CONNECTIVES, consequence: { clause: [', so'] } };
  /** A relation table that WOULD license every joint in the fixture, if anything read it. */
  const LICENSING = {
    'walls|muster': [{ relation: 'consequence', source: 'd', direction: 'a→b' }],
    'muster|walls': [{ relation: 'consequence', source: 'd', direction: 'b→a' }],
  };

  it('⛔ NO CLAUSE CAN SEAT ON THE SHIPPED CORPUS, because the relation table is empty', () => {
    // ARCH §16 item 9 / car 0's F1: none of the engine's 165 relation rows joins a desk read
    // root, and source (d) is empty. So every joint on the shipped corpus stands at the
    // `addition` floor. Read off the leaf rather than believed.
    expect(Object.keys(PROSE_RELATIONS).length, 'relation rows that ship today').toBe(0);
    expect(Object.keys(PROSE_NORMS).length, 'norm bits that ship today').toBe(0);
    const unit = composeFixture(corpus, { candidates: [{ key: 'm' }] });
    expect(unit.pieces.filter((piece) => piece.seat === CLAUSE_SEAT), 'no joint seats')
      .toEqual([]);
    // A `consequence` the projector could not license is not refused — it seats as an
    // ADDITION at the sentence, which is where a cause belongs (§4.5), AND ITS RELATION
    // CHANGES WITH ITS SEAT: `consequence` has one list and it is the clause list, so a
    // fallback that kept the declared relation would find no list and fail to seat at all.
    expect(unit.pieces[1].seat, 'it falls to the sentence seat').toBe(SENTENCE_SEAT);
    expect(unit.pieces[1].relation, 'and it seats AS an addition').toBe('addition');
    // ⚠ THE FIXTURE'S TEXT IS A FRAGMENT, which is why the unit reads oddly here: the annex
    // refuses `FORM: fragment` under a sentence seat (§2.5's FORM row), so this row could
    // not ship. What is being driven is the SEAT decision, not a shippable sentence.
    expect(unit.text).toBe('The walls stand. Beside that, the muster is thin');
  });

  it('⭐ THE SEAT IS READ OFF THE POOL, and an explicit `sentence` is the same as none', () => {
    const seated = (over) => {
      const piece = composeFixture(withSeat(over), {
        candidates: [{ key: 'm' }], leaves: { connectives: CLAUSE_LIST },
      }).pieces[1];
      return `${piece.seat}/${piece.relation}`;
    };
    expect(seated({ seat: CLAUSE_SEAT }), 'a licensed pool takes the clause')
      .toBe(`${CLAUSE_SEAT}/consequence`);
    expect(seated({ seat: SENTENCE_SEAT, seatReason: 'no-row' }), 'an unlicensed one is an addition')
      .toBe(`${SENTENCE_SEAT}/addition`);
    expect(seated({}), 'and an ABSENT seat reads exactly as the sentence')
      .toBe(`${SENTENCE_SEAT}/addition`);
  });

  it('⛔⛔ THE PLANT (car 4d): the composer NEVER re-asks the licence from a `reads` field', () => {
    // ARCH §5.2 fixes the licence on the spine's PRIMARY field — the first entry of `reads` —
    // and `reads` never ships (ARCH §16). Until car 4d `seatFor` read `spineMeta.reads[0]`
    // anyway. This fixture hands the composer EVERYTHING that reader wanted: a spine whose
    // `reads` names `walls`, a modifier whose `reads` names `muster`, a relation table with
    // the licensing row in both spellings, and the clause list to draw from — and NO
    // projected `seat`. A composer that re-asks seats the clause; the shipped one seats the
    // sentence, because the licence is not its question.
    const planted = fixtureCorpus({
      pools: { m: [{ angle: 'plain', text: 'the muster is thin' }] },
      poolMeta: {
        [SPINE]: { role: 'spine', reads: ['walls'] },
        m: modifierMeta({ relation: 'consequence', form: 'fragment', reads: ['muster'] }),
      },
    });
    const piece = composeFixture(planted, {
      candidates: [{ key: 'm' }],
      leaves: { relations: LICENSING, connectives: CLAUSE_LIST },
    }).pieces[1];
    expect(`${piece.seat}/${piece.relation}`, 'the phantom field licenses nothing')
      .toBe(`${SENTENCE_SEAT}/addition`);
    // AND THE CONTROL: the same fixture with the SEAT frozen on it does take the clause, so
    // the arm is not a composer that has simply stopped seating clauses.
    const licensed = composeFixture(withSeat({ seat: CLAUSE_SEAT }), {
      candidates: [{ key: 'm' }], leaves: { connectives: CLAUSE_LIST },
    }).pieces[1];
    expect(`${licensed.seat}/${licensed.relation}`).toBe(`${CLAUSE_SEAT}/consequence`);
  });

  it('⛔ AN EMPTY `consequence.clause` LIST WITHHOLDS A LICENSED CLAUSE — and the shipped list is no longer empty', () => {
    // The two halves of a joint are INDEPENDENT, and this arm drives that independence from
    // BOTH sides.
    //
    // ⚠ THE PREMISE MOVED, AND SAYING SO IS THE POINT (REWRITE car 8a-11, SITTING §U c-5).
    // This arm used to read `CONNECTIVES.consequence.clause` as `[]` and call it "empty and
    // OWED". That was true of the composer's own FLOOR CONSTANT and it stopped being true of
    // the LEAF at car 8a-9, which authored all four lists to their floor of three; the two
    // homes then disagreed for a whole car with nothing saying so. The composer now READS the
    // leaf, so the shipped clause list stands at three and the withheld path has to be driven
    // on an INJECTED empty list rather than on the shipped one.
    expect(CONNECTIVES.consequence.clause, 'the shipped clause list, at its floor since 8a-9')
      .toEqual([', so', ', and so', ', leaving']);
    const licensed = withSeat({ seat: CLAUSE_SEAT });
    // (i) THE WITHHELD PATH, on an injected empty list: `drawConnective` answers null and the
    // candidate is DROPPED, which is a withholding and not a silent empty joint.
    const starved = composeFixture(licensed, {
      candidates: [{ key: 'm' }],
      leaves: { connectives: { ...CONNECTIVES, consequence: { clause: [] } } },
    });
    expect(starved.pieces.length, 'licensed, and withheld for want of a joint').toBe(1);
    // (ii) THE CONTROL, on ONE authored joint: the same licensed pool seats at the clause.
    const unit = composeFixture(licensed, {
      candidates: [{ key: 'm' }], leaves: { connectives: CLAUSE_LIST },
    });
    expect(unit.pieces.length).toBe(2);
    expect(unit.text).toBe('The walls stand, so the muster is thin.');
    // (iii) AND ON THE SHIPPED LEAF the licensed pool seats too, drawing one of the three.
    const shipped = composeFixture(licensed, { candidates: [{ key: 'm' }] });
    expect(shipped.pieces.length, 'the shipped list seats it').toBe(2);
    expect(CONNECTIVES.consequence.clause.map((j) => `The walls stand${j} the muster is thin.`),
      'and the joint it drew is one of the leaf\'s own three').toContain(shipped.text);
  });

  it('⭐ THE RELATION LEAF IS NOT READ AT RENDER — every unit is identical with and without it', () => {
    // ARCH §4.1 gives the composer three leaves and car 4d leaves it reading two: the licence
    // moved to projection, where the census makes the spine's primary field visible at all.
    // The roster stays at three because it is the architecture's (the chair's row on the
    // receipt), so the independence is ASSERTED here rather than left as a paragraph in the
    // module header — a re-added read reds on this arm over the whole seed sweep.
    const cases = [
      { what: 'unlicensed', corpus: withSeat({}) },
      { what: 'clause-seated', corpus: withSeat({ seat: CLAUSE_SEAT }) },
      { what: 'addition', corpus: withSeat({ relation: 'addition', form: 'sentence' }) },
    ];
    const cells = cases.flatMap((row) => SWEEP_SEEDS.map((seed) => ({ ...row, seed })));
    const failures = collectSeedFailures(cells, (cell) => {
      const bare = composeFixture(cell.corpus, {
        candidates: [{ key: 'm' }], seed: cell.seed, leaves: { connectives: CLAUSE_LIST },
      });
      const withTable = composeFixture(cell.corpus, {
        candidates: [{ key: 'm' }],
        seed: cell.seed,
        leaves: { connectives: CLAUSE_LIST, relations: LICENSING },
      });
      expect(withTable, `${cell.what} at seed ${cell.seed || 'seedless'}`).toEqual(bare);
    });
    expectNoSeedFailures(failures, 'the relation table changes no composed unit');
    expect(cells, 'the sweep really ran').toHaveLength(cases.length * SWEEP_SEEDS.length);
  });

  it('⭐⭐ ONE HOME: the composer\'s connective lists ARE the leaf, not a copy of it', () => {
    // ⛔ THE TWO-HOMES DEFECT THIS CLOSES (REWRITE car 8a-11, SITTING §U c-5). Car 3a landed
    // ahead of car 4, so the composer carried the four lists as its own FLOOR CONSTANTS. Car
    // 8a-9 authored the leaf to its floors of three and the constant stayed at 1/1/0/0, so for
    // one whole car the estate held the connectives in two places that DISAGREED, with nothing
    // able to say so — and `scripts/prose-shape-report.mjs` printed a refusal naming "the
    // connectives leaf" for a condition that was true only of the constant, 408 times on the
    // taste corpus, in the report the sitting reads when it rules on shape 3.
    //
    // IDENTITY, NOT DEEP EQUALITY. Two objects that happen to match today are two homes that
    // will disagree tomorrow; `toBe` is what makes a second copy impossible rather than merely
    // currently absent.
    expect(CONNECTIVES, 'the composer reads the leaf itself').toBe(DOSSIER_CONNECTIVES);
    // The four reachable (relation, seat) pairs, and the floors the SHIFT REGISTER pins.
    expect(Object.keys(CONNECTIVES).sort()).toEqual([...RELATIONS].sort());
    expect({
      'consequence.clause': CONNECTIVES.consequence.clause.length,
      'tension.sentence': CONNECTIVES.tension.sentence.length,
      'contrast.sentence': CONNECTIVES.contrast.sentence.length,
      'addition.sentence': CONNECTIVES.addition.sentence.length,
    }, 'the `connective-list-length` mechanism, unmoved by this cure').toEqual({
      'consequence.clause': 3,
      'tension.sentence': 3,
      'contrast.sentence': 3,
      'addition.sentence': 3,
    });
    // ⛔ AND THE FENCE THE READ DOES NOT BREACH: the leaf is one of ARCH §4.1's OWN three, so
    // this widened the composer's import list by a licensed name and by nothing else.
    expect(CAR_4_LEAF_SPECIFIERS[0]).toBe('../../../data/dossierConnectives.generated.js');
  });

  it('a relation whose list is EMPTY cannot seat, and says so by not seating', () => {
    // Borrowing another relation's opener would put a claim in the joint that the edge does
    // not license, so an empty list withholds rather than falling back.
    //
    // ⚠ AS ABOVE, THE SHIPPED LIST IS NO LONGER THE EMPTY ONE: `tension.sentence` stood empty
    // in the composer's floor constant and has stood at three in the leaf since car 8a-9, and
    // REWRITE car 8a-11 made the composer read the leaf. What still stops a `tension` modifier
    // seating on any town is that no shipped pool declares one, which is a different fact and
    // is asserted where it belongs (the projection contract's `role: modifier` count of 0).
    const tense = fixtureCorpus({
      pools: { t: [{ angle: 'plain', text: 'The road is closed.' }] },
      poolMeta: { [SPINE]: { role: 'spine' }, t: modifierMeta({ relation: 'tension' }) },
    });
    expect(CONNECTIVES.tension.sentence, 'the shipped tension list, at its floor since 8a-9')
      .toEqual(['Against that,', 'Even so,', 'At the same time,']);
    // THE WITHHELD PATH, driven on an injected empty list.
    expect(composeFixture(tense, {
      candidates: [{ key: 't' }],
      leaves: { connectives: { ...CONNECTIVES, tension: { sentence: [] } } },
    }).pieces.length, 'an empty list withholds rather than borrowing').toBe(1);
    // The control: give the leaf one opener and the same pool seats.
    const seated = composeFixture(tense, {
      candidates: [{ key: 't' }],
      leaves: { connectives: { ...CONNECTIVES, tension: { sentence: ['even so,'] } } },
    });
    expect(seated.text).toBe('The walls stand. Even so, the road is closed.');
  });

  it('a ONE-PHRASE list takes NO HASH, and a longer one draws on key 4', () => {
    const one = fixtureCorpus({
      pools: { m2: [{ angle: 'plain', text: 'The road is open.' }] },
      poolMeta: { [SPINE]: { role: 'spine' }, m2: modifierMeta() },
    });
    const spy = vi.spyOn(Math, 'imul');
    try {
      composeFixture(one, { candidates: [{ key: 'm2' }], seed: '' });
      expect(spy.mock.calls.length, 'seedless, one phrase, one face: no fold at all').toBe(0);
    } finally {
      spy.mockRestore();
    }
    // A longer list is a real draw: over many seeds it reaches every phrase.
    const many = { connectives: { ...CONNECTIVES, addition: { sentence: ['', 'and yet,', 'meanwhile,'] } } };
    /** @type {Set<string>} */
    const reached = new Set();
    for (let i = 0; i < 60; i += 1) {
      reached.add(composeFixture(one, { candidates: [{ key: 'm2' }], seed: `j-${i}`, leaves: many }).text);
    }
    expect(reached.size, 'three phrases, three units').toBe(3);
    // And seedless takes the first phrase, like every other draw here.
    expect(composeFixture(one, { candidates: [{ key: 'm2' }], seed: '', leaves: many }).text)
      .toBe('The walls stand. The road is open.');
  });

  it('the four relations are the only four', () => {
    expect([...RELATIONS].sort()).toEqual(['addition', 'consequence', 'contrast', 'tension']);
    expect(Object.keys(CONNECTIVES).sort(), 'and the leaf carries a list for each')
      .toEqual([...RELATIONS].sort());
    const seats = Object.entries(CONNECTIVES).map(([relation, bySeat]) => `${relation}.${Object.keys(bySeat).join()}`);
    expect(seats.sort(), 'four reachable (relation, seat) pairs and no fifth')
      .toEqual(['addition.sentence', 'consequence.clause', 'contrast.sentence', 'tension.sentence']);
  });
});

describe('the composer — the arrangement (ARCH §4.2 step 8)', () => {
  function opener(phrase, text, over = {}) {
    const corpus = fixtureCorpus({
      pools: { m: [{ angle: 'plain', text, ...over }] },
      poolMeta: { [SPINE]: { role: 'spine' }, m: modifierMeta() },
    });
    return composeFixture(corpus, {
      candidates: [{ key: 'm' }],
      slots: { settlement: 'Thornwall' },
      leaves: { connectives: { ...CONNECTIVES, addition: { sentence: [phrase] } } },
    }).text;
  }

  it('the EMPTY opener is adjacency and nothing else', () => {
    expect(opener('', 'The granary is thin.')).toBe('The walls stand. The granary is thin.');
  });

  it('a non-empty opener is CAPITALISED and the modifier\'s first token down-cased', () => {
    expect(opener('and yet,', 'The granary is thin.'))
      .toBe('The walls stand. And yet, the granary is thin.');
  });

  it('⛔ a PROPER-typed opening slot is never down-cased — wall 10 across the join', () => {
    // T-F8. By the time the text is filled, a proper noun and a common one look the same, so
    // the rule reads the RAW text: a face that opens on `{settlement}` keeps its capital.
    expect(opener('and yet,', '{settlement} holds the road.', { slots: ['settlement'] }))
      .toBe('The walls stand. And yet, Thornwall holds the road.');
  });

  it('the CLAUSE seat strips the spine\'s stop and closes on the standing cost', () => {
    const corpus = fixtureCorpus({
      pools: { m: [{ angle: 'plain', text: 'the muster is thin' }] },
      poolMeta: {
        [SPINE]: { role: 'spine' },
        m: modifierMeta({ relation: 'consequence', form: 'fragment', seat: CLAUSE_SEAT }),
      },
    });
    const leaves = { connectives: { ...CONNECTIVES, consequence: { clause: [', so'] } } };
    const unit = composeFixture(corpus, { candidates: [{ key: 'm' }], leaves });
    expect(unit.text).toBe('The walls stand, so the muster is thin.');
    expect(unit.pieces[1].seat).toBe(CLAUSE_SEAT);
    expect(unit.pieces[1].relation).toBe('consequence');
  });
});

describe('the composer — turns (ARCH §4.2 step 1, §5.3)', () => {
  const corpus = fixtureCorpus({
    pools: {
      turn: [{ angle: 'ledger', text: 'The walls stand because the levy paid for them.' }],
      covered: [{ angle: 'plain', text: 'The levy is heavy.' }],
      other: [{ angle: 'plain', text: 'The road is open.' }],
      covertTurn: [{ angle: 'ledger', text: 'The seam is bought.', marks: ['dm-only'] }],
    },
    poolMeta: {
      [SPINE]: { role: 'spine' },
      turn: {
        role: 'turn', explains: 'levy-paid-walls', spines: [SPINE], covers: ['covered'],
      },
      covertTurn: { role: 'turn', explains: 'covert', spines: [SPINE], covers: [] },
      covered: modifierMeta(),
      other: modifierMeta(),
    },
  });

  it('a turn REPLACES the spine and the modifiers it covers', () => {
    const unit = composeFixture(corpus, {
      turns: [{ key: 'turn' }], candidates: [{ key: 'covered' }, { key: 'other' }],
    });
    expect(unit.pieces[0].role, 'the head is the turn').toBe('turn');
    expect(unit.pieces[0].key).toBe('turn');
    expect(unit.pieces.map((piece) => piece.key), 'the covered modifier is gone; the other is not')
      .toEqual(['turn', 'other']);
    expect(unit.poolKey, 'the unit still reports the SPINE key it replaced').toBe(SPINE);
    expect(unit.text.startsWith('The walls stand because the levy paid for them.')).toBe(true);
  });

  it('a COVERT turn is never a candidate on the player face', () => {
    const player = composeFixture(corpus, { turns: [{ key: 'covertTurn' }], audience: 'player' });
    expect(player.pieces[0].role, 'the composition falls back to spine plus modifiers')
      .toBe('spine');
    const dm = composeFixture(corpus, { turns: [{ key: 'covertTurn' }], audience: 'dm' });
    expect(dm.pieces[0].role, 'and the DM face does seat it').toBe('turn');
  });

  it('a turn whose `spines` does not list this spine cannot replace it', () => {
    const unit = composeFixture(corpus, { spineKey: SPINE, turns: [{ key: 'turn' }] });
    expect(unit.pieces[0].role).toBe('turn');
    const elsewhere = fixtureCorpus({
      pools: { turn: [{ angle: 'ledger', text: 'Elsewhere.' }] },
      poolMeta: { turn: { role: 'turn', spines: ['some other spine'], covers: [] } },
    });
    expect(composeFixture(elsewhere, { turns: [{ key: 'turn' }] }).pieces[0].role).toBe('spine');
  });

  it('⛔ NO TURN CAN SEAT ON THE SHIPPED CORPUS, because every pool is a SPINE', () => {
    // ⚠ AMENDED BY SEAM CAR 4, AND THE AMENDMENT IS THE POINT. This arm read "because no
    // block carries `poolMeta`" — true until car 4 landed the RENDER half, and a claim that
    // would have gone on being asserted about a corpus that had moved under it. The property
    // cars 3b–3g rest on is not the ABSENCE of metadata; it is that every shipped pool
    // declares `role: 'spine'`, which is what makes every candidate and every turn offered
    // against the corpus read as a spine and be refused. So the arm now asserts the metadata
    // is THERE and says spine, which is a stronger claim than the absence it replaced: the
    // day a pool is authored `modifier` or `turn`, this reds instead of going quietly true.
    const roles = new Set(Object.values(CORPUS)
      .flatMap((block) => Object.values(block.poolMeta || {})).map((meta) => meta.role));
    expect([...roles], 'a shipped pool declares a role other than spine').toEqual(['spine']);
    const withoutMeta = Object.entries(CORPUS).filter(([, block]) => !block.poolMeta);
    expect(withoutMeta.map(([blockId]) => blockId), 'a shipped block carrying NO pool metadata')
      .toEqual([]);
    // So every candidate and every turn offered against the shipped corpus reads as a spine
    // and is refused, which is what makes cars 3b–3g byte-identical whatever a desk offers.
    const block = SHIPPED_POOLS[0];
    const unit = composeStateProse(CORPUS, block.blockId, {
      spineKey: block.poolKey,
      candidates: SHIPPED_POOLS.filter((row) => row.blockId === block.blockId
        && row.poolKey !== block.poolKey).map((row) => ({ key: row.poolKey })),
      turns: SHIPPED_POOLS.filter((row) => row.blockId === block.blockId
        && row.poolKey !== block.poolKey).map((row) => ({ key: row.poolKey })),
      slots: bagFor(block.pool),
      seed: 'shipped-probe',
      audience: 'dm',
      dimensions: dimensionsFor(block.pool),
      // CENSUS-5: the first shipped pool (DS-DEF-1 readiness STRONG) declares fact atoms and opts
      // into the crisis dimension, so the read carries facts, as every desk's does.
      facts: CALM_FACTS_ADMIT_ALL,
    });
    expect(unit.pieces.length, 'every sibling pool offered, and none of them seats').toBe(1);
  });
});

describe('the composer — the POSITION BUDGET (ARCH §4.4)', () => {
  /** Ten rungs, each with a modifier that would seat if the mount let it. */
  const corpus = fixtureCorpus({
    pools: Object.fromEntries([
      ...Array.from({ length: 10 }, (_, i) => [`s${i}`, [{ angle: 'ledger', text: `Spine ${i}.` }]]),
      ...Array.from({ length: 10 }, (_, i) => [`m${i}`, [{ angle: 'plain', text: `Mod ${i}.` }]]),
    ]),
    poolMeta: Object.fromEntries([
      ...Array.from({ length: 10 }, (_, i) => [`s${i}`, { role: 'spine' }]),
      ...Array.from({ length: 10 }, (_, i) => [`m${i}`, modifierMeta({ attach: [`s${i}`] })]),
    ]),
  });
  const rungs = Array.from({ length: 10 }, (_, i) => ({
    spineKey: `s${i}`, candidates: [{ key: `m${i}` }], turns: [],
  }));

  it('at most TWO rungs of a mount carry modifiers, and the rest are bare spines', () => {
    const units = composeStateProseMount(corpus, FIX, rungs, { seed: 'mount-1', audience: 'dm' });
    expect(units.length, 'one unit per rung, in the rungs\' own order').toBe(10);
    expect(units.map((unit) => unit.poolKey), 'and the order really is the desk\'s')
      .toEqual(rungs.map((rung) => rung.spineKey));
    const bearing = units.filter((unit) => unit.pieces.length > 1);
    expect(bearing.length, 'the position budget')
      .toBe(COMPOSITION_BOUNDS.modifierBearingRungs);
    expect(COMPOSITION_BOUNDS.modifierBearingRungs).toBe(2);
    // The control: composed one at a time, all ten would carry a modifier. The budget is
    // therefore doing work rather than describing a mount that could not seat anyway.
    const alone = rungs.map((rung) => composeStateProse(corpus, FIX, {
      ...rung, seed: 'mount-1', audience: 'dm',
    }));
    expect(alone.filter((unit) => unit.pieces.length > 1).length, 'ten rungs, ten modifiers')
      .toBe(10);
  });

  it('the two that keep their modifiers are chosen by BAND first, then by the seed', () => {
    const leaves = { norms: { [`${FIX}::m7`]: { departure: 1 }, [`${FIX}::m3`]: { departure: 1 } } };
    /** @type {Set<string>} */
    const winners = new Set();
    for (let i = 0; i < 25; i += 1) {
      const units = composeStateProseMount(corpus, FIX, rungs, { seed: `p-${i}`, audience: 'dm', leaves });
      winners.add(units.filter((unit) => unit.pieces.length > 1)
        .map((unit) => unit.poolKey).sort().join('|'));
    }
    expect([...winners], 'the two banded rungs win every seed').toEqual(['s3|s7']);
  });

  it('a pool seated at one rung is WITHDRAWN from the others at that mount', () => {
    // One modifier pool attached to every spine: the mount may seat it once, not twice.
    const shared = fixtureCorpus({
      pools: {
        ...Object.fromEntries(Array.from({ length: 4 }, (_, i) => [`s${i}`, [{ angle: 'ledger', text: `Spine ${i}.` }]])),
        shared: [{ angle: 'plain', text: 'The levy is heavy.' }],
      },
      poolMeta: {
        ...Object.fromEntries(Array.from({ length: 4 }, (_, i) => [`s${i}`, { role: 'spine' }])),
        shared: modifierMeta({ attach: ['s0', 's1', 's2', 's3'] }),
      },
    });
    const units = composeStateProseMount(shared, FIX, Array.from({ length: 4 }, (_, i) => ({
      spineKey: `s${i}`, candidates: [{ key: 'shared' }], turns: [],
    })), { seed: 'w-1', audience: 'dm' });
    const seated = units.filter((unit) => unit.pieces.some((piece) => piece.key === 'shared'));
    expect(seated.length, 'one fact speaks once per mount').toBe(1);
  });

  it('a mount with no candidates composes every rung as a bare spine, in order', () => {
    const bare = composeStateProseMount(corpus, FIX, rungs.map((rung) => ({
      spineKey: rung.spineKey, candidates: [], turns: [],
    })), { seed: 'mount-1', audience: 'dm' });
    expect(bare.map((unit) => unit.text), 'ten spines and nothing else')
      .toEqual(Array.from({ length: 10 }, (_, i) => `Spine ${i}.`));
    expect(composeStateProseMount(corpus, 'DS-NOPE', rungs, {}), 'an absent block is ten silences')
      .toEqual(rungs.map(() => null));
  });
});

describe('the composer — what it must NOT do', () => {
  it('⛔ COHERENCE IS NOT THE DRAW\'S: a restating modifier still seats', () => {
    // CLERK-LAWS §2.5 / R-DA-20. A runtime refusal would change `eligible.length` and move
    // every later index, so a restatement is refused at the FREEZE (a projector error on
    // ATTACH) and convicted at the GATE, never filtered here. This arm exists so a later
    // lane cannot "improve" the composer into a filter without a red.
    const corpus = fixtureCorpus({
      pools: { echo: [{ angle: 'plain', text: 'The walls stand.' }] },
      poolMeta: { [SPINE]: { role: 'spine' }, echo: modifierMeta() },
    });
    const unit = composeFixture(corpus, { candidates: [{ key: 'echo' }] });
    // The restatement is stated twice WITH the drawn opener in front of it, which is if
    // anything the sharper reading of the same point: the composer joins whatever it is handed.
    expect(unit.text, 'the composer states it twice, and the gate is what refuses that')
      .toBe('The walls stand. Beside that, the walls stand.');
    expect(unit.pieces.length).toBe(2);
  });

  it('⛔ `provenance.pieces` rides inside the object a GLANCE mount strips', () => {
    // ARCH §4.1: the composed unit goes into a rung's `provenance`, and `drawnAtMount` blanks
    // `provenance` outright on a glance row — so a glance surface cannot leak a piece list.
    const unit = composeFixture(fixtureCorpus());
    const rung = { glance: 'Walled', sentence: unit.text, detail: [], provenance: unit };
    const glance = drawnAtMount('overview.snapshotTiles', rung);
    expect(glance === null || glance.provenance === null, 'a glance row carries no provenance')
      .toBe(true);
    // The paired positive: a SENTENCE mount keeps it, so the strip above is a rung class
    // rather than a function that blanks everything.
    // (`overview.market`, not `overview.systemsHealth` nor `overview.ground`: those rows GLANCE since
    // owner order 2026-09-17 and OWNER-WORDS-DOSSIER item 2, 2026-11-09, so neither can serve as the
    // sentence-mount control.)
    const kept = drawnAtMount('overview.market', rung);
    expect(kept.provenance.pieces.length, 'a sentence mount keeps the pieces').toBe(1);
  });
});

describe('the six candidates leaves (ARCH §4.1, M-F7)', () => {
  const LEAVES = [
    ['defense', defenseStateProseCandidates], ['economy', economyStateProseCandidates],
    ['general', generalStateProseCandidates], ['power', powerStateProseCandidates],
    ['stressors', stressorsStateProseCandidates], ['warFaith', warFaithStateProseCandidates],
  ];

  it('all six exist, answer a FROZEN ordered array, and are EMPTY at this car', () => {
    const answers = LEAVES.map(([desk, fn]) => {
      const out = fn('DS-GEN-3', { anything: true });
      return `${desk}:${Array.isArray(out)}:${Object.isFrozen(out)}:${out.length}`;
    });
    expect(answers).toEqual([
      'defense:true:true:0', 'economy:true:true:0', 'general:true:true:0',
      'power:true:true:0', 'stressors:true:true:0', 'warFaith:true:true:0',
    ]);
  });

  it('each one FAILS CLOSED on a caller with no block or no readings', () => {
    const bad = LEAVES.flatMap(([desk, fn]) => [
      `${desk}:${fn('', {}).length}`, `${desk}:${fn('DS-GEN-3', null).length}`,
      `${desk}:${fn('DS-GEN-3', 'not an object').length}`,
    ]);
    expect(bad.every((row) => row.endsWith(':0')), 'silence, never a guess').toBe(true);
    expect(bad.length, 'and every leaf was asked').toBe(18);
  });

  it('an EMPTY candidate list is what the whole car rests on', () => {
    // The desks call these leaves from car 3b onward. While they answer `[]`, routing a desk
    // through the composer cannot move a byte — which is the acceptance of cars 3b–3g.
    const block = SHIPPED_POOLS.find((row) => row.blockId === 'DS-GEN-3') || SHIPPED_POOLS[0];
    const candidates = generalStateProseCandidates(block.blockId, { any: 1 });
    const unit = composeStateProse(CORPUS, block.blockId, {
      spineKey: block.poolKey, candidates, turns: [], slots: bagFor(block.pool),
      seed: 'leaf-probe', audience: 'dm', dimensions: dimensionsFor(block.pool),
      // db3ed88c1 (census-2b item 2): DS-GEN-3's first pool (scores.military: STRONG) is
      // crisis-scoped, so the read carries facts, as every desk's does; the kernel the brace.
      facts: CALM_FACTS_ADMIT_ALL,
    });
    const base = readStateProse(CORPUS, block.blockId, block.poolKey, {
      slots: bagFor(block.pool), seed: 'leaf-probe', audience: 'dm',
      dimensions: dimensionsFor(block.pool), ...poolBraceFor(block.blockId, block.poolKey),
    });
    expect(unit, 'the probe composed nothing; the equality below would be vacuous').not.toBeNull();
    expect(unit.text).toBe(base.text);
    expect(unit.pieces.length).toBe(1);
  });
});

describe('the car-4 leaf roster', () => {
  it('names exactly three specifiers, and is what the fence allowlist joins to', () => {
    expect([...CAR_4_LEAF_SPECIFIERS]).toEqual([
      '../../../data/dossierConnectives.generated.js',
      '../../../data/proseNorms.generated.js',
      '../../../data/dossierRelations.generated.js',
    ]);
    expect(Object.isFrozen(CAR_4_LEAF_SPECIFIERS)).toBe(true);
  });
});
