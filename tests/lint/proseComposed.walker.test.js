/**
 * proseComposed.walker.test.js — THE NEW ARMS ON THE LANDED INSTRUMENTS (ARCH §8.4, SEAM car 5).
 *
 * ── WHAT THIS FILE IS ──────────────────────────────────────────────────────────────
 * ARCH §8.4 is a table: one row per property the composed model must hold, naming the
 * instrument that gates it today and the arm that is NEW. This file is the executable half of
 * the "new or extended" column. Every arm here CONVICTS A PLANTED CONTROL and PASSES A CLEAN
 * ONE, and every arm whose INPUT is absent at this tip declares itself NOT-EXECUTABLE and says
 * which column it wanted — never `[]`, and never a silent pass (the §908 law).
 *
 * ── WHAT IS NOT-EXECUTABLE AT THIS TIP, AND WHY THAT IS THE HONEST ANSWER ─────────
 * The composed model has no composed content yet. No shipped pool declares `role: modifier`
 * (car 4d's tally: 708 sentence / 0 clause, every one `not-a-modifier`), every shipped variant
 * carries ONE face, and the relation table joins nothing a desk reads (car 0's F1). So the
 * arms that judge a modifier, a face or a joint have nothing shipped to judge, and they say
 * so out loud on the shipped corpus while being fully driven on fixtures. An arm that answered
 * "no findings" on that corpus would be reporting the absence of content as the absence of
 * defects, which is the false green this estate has already paid for twice.
 *
 * ── THE ONE READING OVER THE SHIPPED CORPUS THAT IS REAL, AND IT IS HELD SHRINK-ONLY ─
 * A0b judges a SPINE against the census, so it runs today: 55 over-claims, 1,282 under-claims
 * and 13 implicit negations over 2,266 variants. That is the AUTHORING debt the rewrite wave
 * inherits, measured before a byte of it moves, and it is held as a ceiling that may not GROW
 * rather than as an exact integer, because a heuristic pinned exactly becomes a re-record every
 * car pays and nobody reads.
 *
 * ── OWED (LANDING-7 R-F5, the byte ceiling's idiom, rule 38): the under-claim ceiling is
 * 1,282 + 26 = 1,308, and the 26 are OWED, not forgiven. 26 under-claims owed by the pools
 * whose declared reads exceed what their lines say; bought back by the census wave that narrows
 * per-line reads for the economics, axis, score and war surfaces (DESIGN_POOL_CENSUS §4.2 steps
 * 4–5). Cause: F10's WALLS-WORD twins (`4a49ae5bb`) inherit their pools' per-line debt — each
 * fails on the same ordinary fields (`eco.*`, `axis`, `score`, `war.status.*`) that three to
 * five unmarked sibling lines of its pool also fail on (+25), with +3 / +1 / +1 positive reads
 * beside them, less R-F4's one silence and R-F6's one reword. The arm prints the owed figure
 * beside the ceiling on every run; the buy-back lowers OWED, never the base.
 *
 * ── A DECLARED ABSENCE IS CLAIMED BY SILENCE (LANDING-7 R-F4) ──────────────────────
 * A0b's under-claim limb reads "the text claims every declared field", which is right for a
 * POSITIVE declaration and wrong for a NEGATIVE one: a line declaring a fact ABSENT is claimed
 * by not naming it. `composedWalker.js` states the two typed shapes in its header (an
 * absence-named field the predicate holds truthy; an authored `no <fact>` mark on the variant).
 * Such a field is answered on the REPORT channel as `claimed by silence`, counted and printed
 * below, never filtered; plants convict both shapes' positive twins. Measured at R-F4's landing
 * it answers ONE row (DS-DEF-9's `availability absent` pool); the WALLS-WORD twins' under-claims
 * are all POSITIVE reads of their pools, so the `no walls` shape answers none of them. R-F6
 * then reworded that one row's line (vid 2) to name the dependency it reads, so on the shipped
 * corpus the rule answers NONE today; plants 4 and 5 hold it.
 *
 * @enforced-by scripts/mutation-sweep.sh (plant 97)
 */
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  armA0b, armA1, armA11, armA13, armA3, armA5, armA6, armA9, armAmbiguity, armAspect, armC7,
  armRestatement, armTail, armThread,
  claimTokensOf, claimsField, composedEntryOf, composedOrderOf, composedVerdictOf,
  COMPOSED_ARMS, provenanceCount, reWalkBlock, sampleOf, siblingDistance, walkComposed,
} from '../../src/domain/prose/composedWalker.js';
import { armA2 } from '../../src/domain/prose/composedWalker.js';
import { composedOrderIdOf, LEVEL1_ORDERS, LEVEL2_ORDERS, MOVES } from '../../src/domain/prose/moveGrammar.js';
import { estateGround, withEntryContext } from '../../src/domain/prose/entryGround.js';
import { composeStateProse, composeStateProseMount } from '../../src/domain/display/stateProse/composeStateProse.js';
import { assertPoolDeclaration, TURN_KEY_REGISTRY, turnKeyStanding } from '../../scripts/lib/dossier-annex-grammar.mjs';
import { bandSiblingsOf, pairArms } from '../../scripts/check-pair.mjs';
import { loadStateLeaves } from '../helpers/dossierCorpus.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { DOSSIER_RELATIONS } from '../../src/data/dossierRelations.generated.js';
import { capturedRulingStructure, HOLDER_RECORDS, sourceOfForTown } from '../../src/domain/prose/holderTable.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { INSTITUTION_SERVICES } from '../../src/data/institutionServices.js';
import { FACTION_ROLES } from '../../src/generators/factionRoles.js';
import * as ROLE_CATALOG from '../../src/generators/npc/factionRoleCatalog.js';
import { POWER_ROLES_BY_CATEGORY } from '../../src/data/historyData.js';
import { ROLE_CATEGORY_KEYWORDS } from '../../src/generators/roleCategory.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const census = JSON.parse(readFileSync(join(ROOT, 'docs/content/wiring-census.json'), 'utf8'));
const censusByPool = new Map(census.rows.map((r) => [`${r.block} :: ${r.pool}`, r]));
const corpus = await loadStateLeaves();

/**
 * The office roster, DERIVED from the role catalogues exactly as
 * `proseEntryContradiction.walker.test.js` derives it and never transcribed.
 *
 * ⛔ IT MATTERS TO EVERY PRINTED FIGURE BELOW. A first cut handed the ground seven hand-written
 * roles, and the block re-walk then read 12 FAIL of 12 on DS-DEF-11 and 164 of 200 on the
 * sample — every one of them C2 reporting an office the roster did not hold, which is a
 * property of the fixture and not of the corpus. A walker printing a number it manufactured is
 * the false green this whole file exists to refuse.
 * @returns {string[]}
 */
function deriveOfficeRoster() {
  /** @type {Set<string>} */
  const roles = new Set();
  for (const list of Object.values(FACTION_ROLES)) for (const entry of list) if (entry.role) roles.add(entry.role);
  for (const value of Object.values(ROLE_CATALOG)) {
    if (!Array.isArray(value)) continue;
    for (const entry of value) {
      if (entry?.role) roles.add(entry.role);
      if (entry?.title) roles.add(entry.title);
    }
  }
  for (const rows of Object.values(POWER_ROLES_BY_CATEGORY)) {
    if (!Array.isArray(rows)) continue;
    for (const entry of rows) {
      if (entry?.role) roles.add(entry.role);
      if (entry?.title) roles.add(entry.title);
    }
  }
  for (const list of Object.values(ROLE_CATEGORY_KEYWORDS)) for (const keyword of list) roles.add(keyword);
  return [...roles].sort();
}

/** The estate ground every walk below runs against. */
const GROUND = estateGround({ officeRoster: deriveOfficeRoster() });

/** The three `proper`-typed slots of the brief's own slot census. */
const PROPER_SLOTS = Object.freeze(['settlement', 'faction', 'institution']);

/** A fixture corpus with one block, one spine and one modifier, wired for the composer. */
function fixtureCorpus(options = {}) {
  const spine = options.spine || 'The tithe is taken at the bridge.';
  const modifier = options.modifier || 'the fisherfolk are spared';
  return {
    'DS-FIX-1': {
      title: 'Fixture',
      slots: [],
      pools: {
        'toll: taken': [{ angle: 'ledger', slots: [], text: spine }],
        'exemption: granted': [{ angle: 'ledger', slots: [], text: modifier }],
      },
      poolMeta: {
        'toll: taken': { role: 'spine', readsCount: 1 },
        'exemption: granted': {
          role: 'modifier',
          relation: options.relation || 'consequence',
          seat: options.seat || 'clause',
          form: 'fragment',
          attach: ['toll: taken'],
        },
      },
    },
  };
}

/** The connective leaves a fixture composes with; the shipped floors carry no clause joint. */
const FIXTURE_LEAVES = Object.freeze({
  connectives: Object.freeze({
    addition: Object.freeze({ sentence: Object.freeze(['']) }),
    contrast: Object.freeze({ sentence: Object.freeze(['']) }),
    tension: Object.freeze({ sentence: Object.freeze(['']) }),
    consequence: Object.freeze({ clause: Object.freeze([' where']) }),
  }),
  norms: Object.freeze({}),
  relations: Object.freeze({}),
});

/**
 * One shipped variant as the one-piece composed unit it composes to today.
 *
 * ⛔ THE DECLARED SLOTS AND MARKS TRAVEL WITH THE PIECE, and that is not tidiness. A first cut
 * dropped them, so `composedEntryOf` built an entry declaring NO slots over a text naming
 * `{settlement}`, and arm D reported "a slot the variant does not declare" on 18 of DS-DEF-11's
 * rows: 12 FAIL of 12 units, every one manufactured by the driver. A composed walk that loses
 * the licence half of a piece measures its own harness.
 * @param {{block: string, pool: string, id: string, text: string,
 *   slots: ReadonlyArray<string>, marks: ReadonlyArray<string>}} entry
 */
function unitOfEntry(entry) {
  return {
    blockId: entry.block,
    poolKey: entry.pool,
    id: entry.id,
    text: entry.text,
    pieces: [{
      role: 'spine', key: entry.pool, text: entry.text, slots: entry.slots, marks: entry.marks,
    }],
  };
}

/** One composed unit row from a composer result plus the piece texts the walker needs. */
function unitRowOf(unit, texts) {
  return {
    blockId: unit.blockId,
    poolKey: unit.poolKey,
    text: unit.text,
    pieces: unit.pieces.map((piece) => ({
      role: piece.role,
      key: piece.key,
      text: texts[piece.key],
      relation: piece.relation,
      declaredRelation: piece.relation,
      seat: piece.seat,
    })),
  };
}

describe('GUARD THE GUARD — the inputs this file judges are the real ones', () => {
  it('the corpus, the census and the relation leaf are the shipped ones, not empty stubs', () => {
    // 2310 -> 2342 (each measured on the six leaves, parent -> commit): F12 unit 2 e19e3e4cf +13,
    // census-2b item 5 70d05b25b +4, census-5 unit 2 06b59812f +1, census-3c unit 4 e3295d168 +10,
    // census-5b unit 3 c00b30eb6 +4. 2342 -> 2343 at LANDING-R2 helper G (the chair's §934.105 ruling (1): DS-GEN-17 PROVISIONED v3, the hospital-only line) +1.
    // 2343 -> 2344 at LANDING-R2 helper G2 (the chair's 06:5x DS-CND-1 boom line (ODQ §934.105, ruling (2)): ARCHETYPE: boom v4 `[street · crisis: any]`) +1.
    // WIRING W3 (2026-11-07), C1-C6 said in DS-POW-5/-6 (+8 pools, +19 variants): 2344 -> 2363.
    // WIRING W3 second seat (2026-11-07), the owner's style law over DS-POW-1 (the #23 tier twins, Endorsed v5 and Legitimacy Crisis v5, +2 variants): 2363 -> 2365.
    // W3 POW fourth seat (2026-11-08): DS-POW-1 governanceFractured `[newcomer]` v5 (STYLE-AUDIT §2a #24), +1: 2365 -> 2366.
    // WIRING W3 (2026-11-07), C1-C6 said in DS-POW-5/-6 (+8 pools, +19 variants): 709 -> 717.
    // 2344 -> 2354 / 709 -> 714 at W5 HIS construction (2026-11-07, ODQ §934.105): DS-GEN-16 gains five two-variant pools.
    expect(corpus.length, 'the shipped state corpus').toBe(3192); // SURVEY JOIN (2026-11-29, the twelfth chair's word): TABLE's and FINAL's deltas composed, the figure re-measured by this walker on the join; FINAL's side: SURVEY S-D-Y2-b (2026-11-29, the chair's rulings of 23:15 and 00:03 UTC): 3183 -> 3184, DS-DEF-3 `Very Safe` gains v8, the chair's line beside a crime wave, the one cause; TABLE's side: S-D U2 (the chair's rulings of 13:45 and 15:01 UTC): +2 lines, DS-ECO-8 WEALTHY v4 v5 (the WEALTHY tile's two fill lines, the chair's words); 3189 -> 3191; SURVEY S-B2 (the chair's message of 2026-11-28 06:05 UTC): +6 lines, DS-ECO-1 C3 v4 v5, DS-ECO-8 MODERATE v5, COMFORTABLE v5 v6, DS-DEF-2 STRONG v14, the one cause; 3183 -> 3189; earlier: C4-SECOND-LINE (G49 (5); CLOSE-11): 3182 -> 3183, DS-ECO-1 `COMBINATION C4` gains v8, the one cause; earlier: DISAGREE (PROSE-6, 2026-11-23; the chair's rulings of 03:45 and 03:55 UTC): 3176 -> 3182, F1-F6, six lines appended to DS-DEF-2 `CHAIN: food trades failing` (v7-v12); W1-W3 withdrawn, WEAK v1 and v2 re-worded in place (no count moved by them) // BUILD-1-CURE ADDENDUM 1 (c) (2026-11-20, the chair's ruling of 21:39 UTC): 3194 -> 3176, BUILD-1's 18 dm-only lines parked out of four pools (DS-ECO-6 minor shadow 12 -> 6, DS-POW-6 duty evasion 7 -> 3, DS-DEF-4 structure null 7 -> 3, DS-DEF-4 FIXTURE: black market 6 -> 2). // BUILD-1-FINISH (2026-11-20, the chair's ruling of 18:46 UTC, measured at lane/prose-2-2026-11-20-build1 against the base 87f03395b): 3054 -> 3194, BUILD-1's 140 lines (PROSE-LINES-1 and -2 as the chair ruled at 17:28 and 17:38), additions only, each the next vid of one of 35 existing pools // LASTCLOSE-DOORS (2026-11-19, the last close): 3033 -> 3054, re-measured at the base cc11c9504: 21 lines, additions only at the next vid of their pools, each pool laid to its landing in docs/content/prose-shift-register.json's variant-count note (DESKS-ECO/-DEF/-2 points 51, 52, 59 +9; FAULTS-NEED point 61 +1; FAULTS-DESKS point 64 +1; LAST-VARIETY point 70 +10) // CLOSE-DOORS-1A (2026-11-18, the close of 2026-11-18): 2977 -> 3033, re-measured at the frozen tree (70e557d5b): +8 BAR6-ECON's two new pools of four (JOIN-17 point 7); +48 lines and twins on 32 pools, each pool laid to its landings in docs/content/prose-shift-register.json's variant-count note (JOIN-16 points 2, 4, 5; JOIN-17 points 4, 7, 10, 11, 13, 18, 27, 31; the sixth chair's point 37) // BAR4-SCENES 187c46f61 (2026-11-16, at the merge of the ninth branch, re-keyed by BAR4-CLOSE-SWEEP): DS-GEN-13 `COMMERCE: a market, no guild` v6, the siege twin: 2976 + 1 -> 2977 // BAR4 (2026-11-16, re-keyed by BAR4-CLOSE-SWEEP at f19c3b28b): the round's 17 DECLARED variants, BAR4-CORPUS-DEF 6f8081add +4, BAR4-CORPUS-ECO 7354471e5 +7, BAR4-HISTORY 155c7e1af +6: 2959 + 17 -> 2976 // TAIL-CLOSE-DOORS-3 (2026-11-15, the close of the tail round): 2951 -> 2959, the COMPOSED figure re-measured at the line's final tree (f76fe38fd; the corpus seats' variants joined, JOIN-9 point 3's kept side composed), under the owner's word of 06:00 UTC // W2-WRITE-SIDE-14 (2026-11-14): 2950 -> 2951, DS-GEN-13 WAREHOUSES v5 (the siege twin: v2 takes `no crisis: under_siege`) // STYLE-2-MERGE at the SW-B2 merge (2026-11-09): DS-GEN-11's vouching zero pool leaves (3e9de356e, B·#28): 2764 -> 2761 // W2 DEF C7 (DS-DEF-4 FIXTURE pools, 2026-11-07): 2348 -> 2356 // W2 DEF C9 (DS-DEF-5 FIXTURE pools, 2026-11-07): 2356 -> 2362 // W2 DEF C8/C10 (DS-DEF-5 ARCANE pools, 2026-11-07): 2362 -> 2374 // W2 DEF (FIXTURE: gates v3-v4, the referee's frame cure, 2026-11-07): 2374 -> 2376 // W2 DEF C3–C5 (DS-DEF-12, 2026-11-07): 2376 -> 2391 // W2 DEF C6 (DS-DEF-2 CHAIN clauses, 2026-11-07): 2391 -> 2405 // W2 DEF stress-type keys (DS-DEF-3/-8, 2026-11-07): 2405 -> 2504 // W2 DEF stress-type keys (DS-DEF-3/-8, 2026-11-07): 2504 -> 2505 // MERGE-WAVE at the W2 DEF merge (2026-11-08): W1 ECO's +77 variants / +26 pools composed with W2 DEF's (measured at the merged tip) // MERGE-WAVE at the W3 POW merge: both lanes' deltas composed (2344 -> 2604) // W4 PEOPLE 2026-11-07: +7 pools/+18 variants, the faith and great-house construction; W4 PEOPLE second seat 2026-11-07: re-measured, DS-CND-1 the stress type in the pool key (+45 pools/+128 variants); W4 PEOPLE second seat 2026-11-07: re-measured, DS-STR-1 the style law (+4 departures lines) // MERGE-WAVE at the W4 PEOPLE merge: both lanes' deltas composed (2344 -> 2754) // MERGE-WAVE at the W5 HIS merge: both lanes' deltas composed (2344 -> 2764) // STYLE-2-MERGE at the SW-B5 merge (2026-11-09): SW-B5 FRAMES' vantage variants composed over SW-B2's zero-pool exit (the lane re-keyed this pin from its own base): 2761 -> 2779 // W2-WRITE GEN-9 history events (2026-11-13): 2779 -> 2803 // W2-WRITE GEN-5/GEN-6 the river route on a coast (2026-11-13): 2803 -> 2812 // W2-WRITE GEN-3 readiness and the military score (2026-11-13): 2812 -> 2818 // W2-WRITE FTH-4 heresy without a church (2026-11-13): 2818 -> 2824 // W2-WRITE POW-6 the armed power without a garrison (2026-11-13): 2824 -> 2827 // W2-WRITE ECO-6 off-book trade with no guild (2026-11-13): 2827 -> 2830 // W2-WRITE DEF-3 districts in small places (2026-11-13): 2830 -> 2834 // W2-WRITE POW-5 no law where a watch stands (2026-11-13): 2834 -> 2835 // W2-WRITE ECO-12 faith's weight without a house (2026-11-13): 2835 -> 2838 // W2-WRITE the key-implied words declared (2026-11-13): 2838 -> 2841 // W2-WRITE round 1, the cold list's corpus variants (2026-11-13): 2841 -> 2887 // W2-WRITE stage 2, the first seat's lines read town by town (2026-11-13): 2887 -> 2888 // W2-WRITE stage 3, three lines for every case (layer 2) (2026-11-13): 2888 -> 2908 // W2-WRITE the walls-word mute: a no-walls line (2026-11-13): 2908 -> 2909 // W2-WRITE W2-WRITE-3 DEF-2 STRONG debt (2026-11-13): 2909 -> 2912 // W2-WRITE W2-WRITE-3 stage 3 crisis cases (2026-11-13): 2912 -> 2928 // W2-WRITE W2-WRITE-3 M3 no line and no force beside a watch (2026-11-13): 2928 -> 2932 // W2-WRITE W2-WRITE-3 M1 strong posture under a siege or a war (2026-11-13): 2932 -> 2936 // W2-WRITE W2-WRITE-3 R1 the streets held (2026-11-13): 2936 -> 2942 // W2-WRITE W2-WRITE-3 the leaves lane's empty RECOVERING case (2026-11-13): 2942 -> 2943 // W2-WRITE W2-WRITE-3 the round's three high lines (2026-11-13): 2943 -> 2948 // W2-WRITE W2-WRITE-3 the round's touched lines still false (2026-11-13): 2948 -> 2952 // W2-WRITE NO-MARKET under siege (2026-11-13): 2952 -> 2955 // W2-WRITE SECURE off a year of stores (2026-11-13): 2955 -> 2957 // W2-WRITE walls with NO force beside a hired company (2026-11-13): 2957 -> 2960 // W2-WRITE food trades working under a siege with famine (2026-11-13): 2960 -> 2962 // W2-WRITE Economic Survival STRONG speaks of the purse (2026-11-13): 2962 -> 2963 // W2-WRITE MARKET-OPEN under a plague (2026-11-13): 2963 -> 2964 // W2-WRITE item 0 (the chair's ruling: walls with NO force v8-v10 struck) (2026-11-13): 2964 -> 2961 // W2-WRITE A H2 (the read's H2 and H5: DS-DEF-2 neither walls nor force's threat twins under an arrived threat) (2026-11-13): 2961 -> 2959 // W2-WRITE A H2 (the read's H2 and H5: DS-DEF-2 neither walls nor force's threat twins under an arrived threat) (2026-11-13): 2959 -> 2960 // W2-WRITE A H5 (the read's H5 and M2: DS-DEF-5 garrison PRESENT v4, a pay line under every crisis, struck) (2026-11-13): 2960 -> 2959 // W2-WRITE A M6 (the read's M6 and M4 #451: DS-GEN-18 STALLED says what the chain model holds) (2026-11-13): 2959 -> 2961 // W2-WRITE W2-WRITE-6 B: five last rows the read proposed for strike, struck (2026-11-13): 2961 -> 2956 // W2-WRITE W2-WRITE-7 B: DS-DEF-11 WALLED-STRAINED v8 struck (last row); v6, v7 said without the {defwork} slot and off an occupation (2026-11-14): 2956 -> 2955 // W2-WRITE MERGE of lane/w2-write-side-rest-2026-11-13 at ddb7453e9 (W2-WRITE split): the sides' corpus deltas composed (2026-11-13): 2955 -> 2954 // W2-WRITE MERGE of lane/w2-write-side-eco-2026-11-13 at 4134b0882 (W2-WRITE split): the sides' corpus deltas composed (2026-11-13): 2954 -> 2948 // W2-WRITE W2-WRITE-12 BAR-0 #200: DS-POW-6 capture ADVANCING v3 v5 v9 off an occupation, v11 its twin (2026-11-13): 2948 -> 2949 // W2-WRITE W2-WRITE-12 BAR-0 #205: DS-DEF-2 Economic Survival STRONG v3 v9 v12 off an occupation, v9 off Struggling, v13 its twin (2026-11-13): 2949 -> 2950
    expect(census.rows.length, 'the committed wiring census').toBe(861); // CLOSE-DOORS-1A (2026-11-18, the close of 2026-11-18): 859 -> 861, the census this seat re-took at its door (A1) carries BAR6-ECON's two new pools (JOIN-17 point 7, 528c5dece) // BAR4-CLOSE-DOORS-1 (2026-11-16, the close of the round BAR4, after THE ONE MERGE of 600b7683a): 856 -> 859, the committed wiring census re-taken at its door (17da07bb2): BAR4-HISTORY batch 2's three DS-GEN-16 -MARKED pools (155c7e1af); the census JSON was stale at 856 when this file's corpus figure was re-keyed // W2 DEF C7 (DS-DEF-4 FIXTURE pools, 2026-11-07): 711 -> 715 // W2 DEF C9 (DS-DEF-5 FIXTURE pools, 2026-11-07): 715 -> 718 // W2 DEF C8/C10 (DS-DEF-5 ARCANE pools, 2026-11-07): 718 -> 724 // W2 DEF C3–C5 (DS-DEF-12, 2026-11-07): 724 -> 729 // W2 DEF C6 (DS-DEF-2 CHAIN clauses, 2026-11-07): 729 -> 733 // W2 DEF stress-type keys (DS-DEF-3/-8, 2026-11-07): 733 -> 766 // MERGE-WAVE at the W2 DEF merge (2026-11-08): W1 ECO's +77 variants / +26 pools composed with W2 DEF's (measured at the merged tip) // MERGE-WAVE at the W3 POW merge: both lanes' deltas composed (709 -> 800) // W4 PEOPLE 2026-11-07: re-measured, the faith and great-house construction; W4 PEOPLE second seat 2026-11-07: re-measured, DS-CND-1 the stress type in the pool key (+45 pools/+128 variants) // MERGE-WAVE at the W4 PEOPLE merge: both lanes' deltas composed (709 -> 852) // MERGE-WAVE at the W5 HIS merge: both lanes' deltas composed (709 -> 857) // STYLE-2-MERGE at the SW-B2 merge (2026-11-09): DS-GEN-11's vouching zero pool leaves (3e9de356e, B·#28): 857 -> 856
    expect(Object.keys(DOSSIER_RELATIONS).length, 'the committed relation leaf').toBe(169); // JOIN-2 (the true join, 2026-11-14): 165 -> 169, the defence lane's fundedGate and upkeep relations in src/generators/defenseGenerator.js re-projected by the generator at the joined tree (a80825e8c); measured, re-keyed by identity
    // Every arm this module owns is exercised below; a roster that quietly shrank would make
    // a whole describe disappear with nothing red.
    expect([...COMPOSED_ARMS].sort()).toEqual([
      'A0b', 'A1', 'A11', 'A13', 'A2', 'A3', 'A5', 'A6', 'A9', 'Ambiguity', 'Aspect', 'C7',
      'Restatement', 'Tail', 'Thread',
    ]);
  });

  it('THE SHIPPED STATE the not-executable arms rest on, asserted rather than assumed', () => {
    const withMeta = corpus.filter((entry) => {
      const row = censusByPool.get(`${entry.block} :: ${entry.pool}`);
      return row && row.status === 'RESOLVED';
    });
    expect(withMeta.length, 'the census resolved this many variant readings').toBeGreaterThan(0);
    const faces = corpus.filter((entry) => Array.isArray(entry.wordings) && entry.wordings.length);
    expect(faces, 'no shipped variant carries a wording set, so A5 and A6 are fixture-driven').toEqual([]);
    const modifiers = census.rows.filter((row) => row.attach.length > 0);
    expect(modifiers, 'no shipped pool declares an attach set, so A2, A9 and A11 are fixture-driven').toEqual([]);
  });
});

describe('THE COMPOSED UNIT AS THE WALKED ENTRY (S17)', () => {
  it('the entry takes the UNION of the pieces\' marks and slots, not the spine\'s', () => {
    const entry = composedEntryOf({
      blockId: 'DS-FIX-1',
      poolKey: 'a',
      text: 'The wall stands. The muster is thin.',
      pieces: [
        { role: 'spine', key: 'a', text: 'The wall stands.', slots: ['settlement'], marks: [] },
        { role: 'modifier', key: 'b', text: 'The muster is thin.', slots: ['institution'], marks: ['dm-only'] },
      ],
    });
    expect(entry.slots).toEqual(['settlement', 'institution']);
    expect(entry.marks).toEqual(['dm-only']);
    expect(entry.text).toBe('The wall stands. The muster is thin.');
  });

  it('⛔ THE COMPOSED ANTI-VACUITY CONTROL: two innocent pieces manufacture a C2 pair', () => {
    // The point of walking the JOIN. Each half is clean; the composition puts a duty word and
    // an ambiguous exemption lemma in ONE clause, and C2's clause-local licensing then fires
    // against a `whoIsExempt` column that is null on every settlement the product generates.
    const texts = { 'toll: taken': 'The tithe is taken at the bridge.', 'exemption: granted': 'the fisherfolk are spared' };
    for (const [name, text] of Object.entries(texts)) {
      const half = walkComposed({
        blockId: 'DS-FIX-1', poolKey: name, text, pieces: [{ role: 'spine', key: name, text }],
      }, withEntryContext(GROUND, { siblings: [{ id: 'sib', text: 'The bridge is kept.' }] }));
      expect(half.entry.fails.map((f) => f.klass), `the ${name} half alone is clean`).toEqual([]);
    }
    const unit = composeStateProse(fixtureCorpus(), 'DS-FIX-1', {
      spineKey: 'toll: taken',
      candidates: [{ key: 'exemption: granted' }],
      seed: 'seed-1',
      leaves: FIXTURE_LEAVES,
    });
    expect(unit.text).toBe('The tithe is taken at the bridge where the fisherfolk are spared.');
    const walked = walkComposed(
      unitRowOf(unit, texts),
      withEntryContext(GROUND, { siblings: [{ id: 'sib', text: 'The bridge is kept.' }] }),
    );
    expect(walked.entry.fails.map((f) => `${f.klass}/${f.arm}`))
      .toEqual(['C2/exemption on a null column']);
    expect(composedVerdictOf(walked)).toBe('FAIL');
  });

  it('a verdict of PASS means no FAIL and never "nothing was found"', () => {
    const clean = walkComposed({
      blockId: 'DS-FIX-1', poolKey: 'a', text: 'The bridge is kept in repair.',
      pieces: [{ role: 'spine', key: 'a', text: 'The bridge is kept in repair.' }],
    }, withEntryContext(GROUND, { siblings: [{ id: 'sib', text: 'The bridge is down.' }] }));
    expect(composedVerdictOf(clean)).toBe('PASS');
    const withheld = { entry: { fails: [], withheld: [{}], notes: [], notExecutable: [] }, composed: { fails: [], withheld: [], reports: [], notExecutable: [] } };
    expect(composedVerdictOf(/** @type {any} */ (withheld))).toBe('WITHHELD');
  });
});

describe('A0a — the projector refuses a READS the census does not list (set containment)', () => {
  const base = {
    blockId: 'DS-FIX-1',
    poolKey: 'toll: taken',
    variants: [{
      angle: 'ledger', marks: [], text: 'The tithe is taken.', slots: [], index: 1,
    }],
    isCovert: () => false,
    edgesFrom: () => [],
    blockPoolKeys: new Set(['toll: taken']),
    declaredRoleByPool: { 'toll: taken': 'spine' },
    censusOf: () => ({
      tests: ['tolls.taken', 'tolls.rate'], reads: ['tolls.taken'], objectClass: null, sites: [],
    }),
  };

  it('the CLEAN control passes: a READS inside the census tests', () => {
    expect(() => assertPoolDeclaration({ ...base, declared: { role: 'spine', reads: ['tolls.taken'] } })).not.toThrow();
  });

  it('⛔ THE PLANT: a READS outside the tests is refused by name', () => {
    expect(() => assertPoolDeclaration({ ...base, declared: { role: 'spine', reads: ['tolls.exemptions'] } }))
      .toThrow(/READS `tolls.exemptions`, which the wiring census does not list/);
  });
});

describe('A0b — the text claims every declared field and no other', () => {
  const universe = ['walls', 'garrison', 'militia'];

  it('claimTokensOf splits a dotted, camel-cased path into the words prose would spell', () => {
    // Longest first, so a plural is tried before the singular it contains.
    expect(claimTokensOf('defenseProfile.economicGates.military')).toEqual(['militarys', 'military']);
    expect(claimTokensOf('walls')).toEqual(['walls', 'wall']);
    expect(claimsField('The walls stand and the militia turns out.', 'walls')).toBe('walls');
    // FAULTS-TOOLS (CL25): a slot naming the field's leaf claims it outright; the NAME SLOT `{settlement}` (the town's
    // proper name) claims no field, and the bare word still does. Re-keyed from the pin that `{settlement}` claimed `settlement`.
    expect(claimsField('The {granary} stands full.', 'readings.inst.granary')).toBe('{granary}');
    expect(claimsField('{settlement} keeps its own rolls.', 'settlement')).toBe('');
    expect(claimsField('The settlement keeps its own rolls.', 'settlement')).toBe('settlement');
    expect(claimsField('The bridge is kept.', 'garrison')).toBe('');
  });

  it('the CLEAN control passes: the text claims exactly what the pool reads', () => {
    const out = armA0b({
      id: 'clean',
      text: 'The walls stand and a citizen militia turns out behind them, with no garrison in the town.',
      reads: universe,
      universe,
      predicate: [],
    });
    expect(out.fails).toEqual([]);
  });

  it('⛔ PLANT 1 — OVER-CLAIM: the text names a field the pool does not read', () => {
    const out = armA0b({
      id: 'over',
      text: 'The walls stand and a professional garrison holds them.',
      reads: ['walls'],
      universe,
      predicate: [],
    });
    expect(out.fails.map((f) => f.subject)).toContain('over-claim');
    expect(out.fails.find((f) => f.subject === 'over-claim').value).toMatch(/^garrison/);
  });

  it('⛔ PLANT 2 — UNDER-CLAIM: a declared field the text never claims', () => {
    const out = armA0b({
      id: 'under',
      text: 'The walls stand.',
      reads: ['walls', 'militia'],
      universe,
      predicate: [{ field: 'militia', op: 'truthy', value: '(no literal)' }],
    });
    expect(out.fails.map((f) => `${f.subject}:${f.value}`)).toEqual(['under-claim:militia']);
  });

  it('⛔ PLANT 3 — IMPLICIT NEGATION: the branch reaches the key only when the field is FALSE', () => {
    // ARCH §4.4's own case: `invasionRowPoolKey`'s `walls with citizen militia` is reached only
    // when `garrison` is false (`defenseStateProse.js:412-425`, the branch SEAM car 3h tabled).
    const out = armA0b({
      id: 'invasion',
      text: 'Walls at {settlement} with townspeople behind them, credible against raiders.',
      reads: universe,
      universe,
      predicate: [
        { field: 'walls', op: 'truthy', value: '(no literal)' },
        { field: 'garrison', op: 'falsy', value: '(no literal)' },
        { field: 'militia', op: 'truthy', value: '(no literal)' },
      ],
    });
    const negation = out.fails.filter((f) => f.subject === 'implicit-negation');
    expect(negation.map((f) => f.value)).toEqual(['garrison']);
    expect(negation[0].description).toMatch(/discriminates on a fact it does not state/);
  });

  it('⛔ PLANT 4 — AN ABSENCE IS CLAIMED BY SILENCE, and only an absence (R-F4)', () => {
    // A line reached only where magic is ABSENT says nothing of magic, and that is its whole
    // point: the field is answered on the REPORT channel, never as an under-claim.
    const absent = armA0b({
      id: 'absent',
      text: 'Nobody here works wards for a living.',
      reads: ['magicAbsent'],
      universe: ['magicAbsent'],
      predicate: [{ field: 'magicAbsent', op: 'truthy', value: '(no literal)' }],
    });
    expect(absent.fails).toEqual([]);
    expect(absent.reports.map((f) => `${f.subject}:${f.value}`))
      .toEqual(['claimed by silence:magicAbsent (magicAbsent held truthy)']);
    // ⛔ THE POSITIVE TWIN: the SAME field with no predicate holding it truthy declares nothing
    // absent, so its silence is an under-claim exactly as before.
    const unheld = armA0b({ id: 'unheld', text: 'Nobody here works wards for a living.', reads: ['magicAbsent'], predicate: [] });
    expect(unheld.fails.map((f) => `${f.subject}:${f.value}`)).toEqual(['under-claim:magicAbsent']);
    // ⛔ A POSITIVE FIELD HELD TRUTHY IS NOT AN ABSENCE, whatever the predicate says.
    const positive = armA0b({
      id: 'positive', text: 'The town is quiet.', reads: ['walls'],
      predicate: [{ field: 'walls', op: 'truthy', value: '(no literal)' }],
    });
    expect(positive.fails.map((f) => f.subject)).toEqual(['under-claim']);
  });

  it('⛔ PLANT 5 — the authored `no <fact>` twin excludes its fact, and nothing else', () => {
    const twin = (marks) => armA0b({
      id: 'twin', text: 'The stores are sealed off.', reads: ['forces.walls.present', 'eco.stockpile'], marks,
    });
    // The wall-free twin is silent on walls by construction: claimed by silence.
    expect(twin(['no walls']).reports.map((f) => f.value)).toEqual(['forces.walls.present (mark `no walls`)']);
    // ...but a POSITIVE read of its pool the text never makes is still the twin's under-claim.
    expect(twin(['no walls']).fails.map((f) => `${f.subject}:${f.value}`)).toEqual(['under-claim:eco.stockpile']);
    // ⛔ AND THE SIBLING MARKED `walls` CLAIMS NOTHING BY SILENCE.
    expect(twin(['walls']).reports).toEqual([]);
    expect(twin(['walls']).fails.map((f) => f.value)).toEqual(['forces.walls.present', 'eco.stockpile']);
  });

  it('⛔ AN ABSENCE THE PREDICATE HOLDS FALSE STAYS AN IMPLICIT NEGATION — the limb is read first', () => {
    const out = armA0b({
      id: 'neg', text: 'The town is quiet.', reads: ['walls'], marks: ['no walls'],
      predicate: [{ field: 'walls', op: 'falsy', value: '(no literal)' }],
    });
    expect(out.fails.map((f) => f.subject)).toEqual(['implicit-negation']);
    expect(out.reports).toEqual([]);
  });

  it('NOT-EXECUTABLE twice over, each naming its own column', () => {
    const noReading = armA0b({ id: 'none', text: 'The walls stand.', reads: [] });
    expect(noReading.fails).toEqual([]);
    expect(noReading.notExecutable.map((f) => f.value)).toEqual(['not recovered']);
    // ⚠ THE SECOND ONE IS NOT HYPOTHETICAL. SEAM car 3h tabled DS-DEF-2's four key functions,
    // so the block ARCH works its fact-budget example on now reads ONE synthetic table label
    // per row and this arm can ask nothing of it. Named rather than counted as a pass.
    const shipped = censusByPool.get('DS-DEF-2 :: Invasion & War: walls with citizen militia');
    expect(shipped.reads).toHaveLength(1);
    const synthetic = armA0b({ id: 'DS-DEF-2', text: 'Walls at {settlement}.', reads: shipped.reads });
    expect(synthetic.fails).toEqual([]);
    expect(synthetic.notExecutable[0].description).toMatch(/synthetic table label/);
  });

  it('⭐ THE SHIPPED CORPUS READING, printed and held SHRINK-ONLY', () => {
    // ⛔ THE UNDER-CLAIM CEILING IS RE-KEYED WITH ITS CAUSE, NEVER SILENTLY RAISED (LANDING-7
    // R-F5). 1,282 is the debt as it stood before the window; the 26 above it are F10's
    // WALLS-WORD twins inheriting their pools' per-line debt (the twins fail on the same
    // `eco.*` / `axis` / `score` / `war.status.*` fields as their unmarked siblings), and they
    // are OWED to the census wave that narrows per-line reads (DESIGN_POOL_CENSUS §4.2 steps
    // 4–5). The ceiling is the base plus the owed figure, both printed; a buy-back lowers OWED.
    const UNDER_CLAIM_BASE = 1282;
    // 26 -> 60 OWED: +34 from the pool census's appended lines, each inheriting its pool's
    // per-line debt as F10's twins did (A0b under-claims counted per variant against the census
    // of each commit, parent -> commit, on the census lineage): F12 unit 2 e19e3e4cf +4 (DS-DEF-11
    // calm twins), census-1 unit 0 92ccf936f +1 (re-take), census-2b item 5 70d05b25b +3
    // (DS-CND-1 flourishing v4, DS-GEN-13 NO-MARKET v3), census-3c unit 4 e3295d168 +23 (DS-ECO-2's
    // seven hunger-safe/no-granary lines), census-5b unit 3 c00b30eb6 +4 (DS-FTH-3 uncontested v4)
    // = +35 over that lineage's base, +34 net over the rung's 1,308 at the merged tip (one finding
    // stood on both sides). Bought back by the same census wave that owes the 26.
    // 60 -> 61 OWED at LANDING-R2 helper G (the chair's §934.105 ruling (1): DS-GEN-17 PROVISIONED v3, the hospital-only line): the
    // line inherits its pool's per-line debt as every PROVISIONED line does (`readings.inst`, the
    // pool's one declared read, unclaimed; 1342 -> 1343 measured, the one new under-claim is
    // DS-GEN-17 :: PROVISIONED v3).
    // 61 -> 62 OWED at LANDING-R2 helper G2 (the chair's 06:5x DS-CND-1 boom line (ODQ §934.105, ruling (2)): ARCHETYPE: boom v4 `[street · crisis: any]`): the line inherits its pool's per-line debt
    // as boom v1-3 do (`condition.archetype`, the pool's one declared read, unclaimed; 1343 -> 1344
    // measured, the one new under-claim is DS-CND-1 :: ARCHETYPE: boom v4).
    // 62 -> 70 OWED at W2 DEF C1/C2 (2026-11-07, ODQ §934.105, WIRING-RULINGS R-W1/R-W9): DS-DEF-9's two FLAG pools
    // (magic fills the void; magic militarized), two lines each, inherit their pools' declared reads unclaimed
    // (`safetyProfile.flags` and the flag itself, which no sentence names as a word): 1344 -> 1352 measured, the eight new
    // under-claims are FLAG: magicFillsVoid v1 and v2 (2 each) and FLAG: magicMilitarized v1 (1) and v2 (3: the flags, the
    // flag, and the key function's first test `magicFillsVoid`, which the militarized branch also evaluates).
    // 70 -> 87 OWED at W2 DEF C7 (2026-11-07, ODQ §934.105, WIRING-RULINGS R-W1/R-W3): DS-DEF-4's four FIXTURE pools
    // (black market, thieves' guild, smuggling, gangs), two lines each, inherit their pools' declared reads unclaimed:
    // the container `economicState.compound.inst` (8, one per line, no sentence names it as a word) and the key
    // function's earlier tests, false on the branch that reaches the pool (black market 0; guild 2; smuggling 3; gangs 4):
    // 1352 -> 1369 measured, the seventeen new under-claims all on the eight FIXTURE lines; no existing line moved.
    // 87 -> 97 OWED at W2 DEF C9 (2026-11-07, ODQ §934.105, WIRING-RULINGS R-W1/R-W3): DS-DEF-5's three FIXTURE pools
    // (gates, charter hall, free company), two lines each, inherit their declared reads unclaimed: the container
    // `economicState.compound.inst` (6, one per line) and, for the gates and the charter hall, the group's
    // `forces.*.present` guard, which every DS-DEF-5 line already leaves unclaimed (4): 1369 -> 1379 measured, the ten
    // new under-claims all on the six FIXTURE lines.
    // 97 -> 176 OWED at W2 DEF C8/C10 (2026-11-07, ODQ §934.105, WIRING-RULINGS R-W1/R-W9): DS-DEF-5's six ARCANE pools
    // (wizard's tower, mages' guild, alchemists, divine, druidic, practitioners), two lines each, inherit their declared
    // reads unclaimed: the two containers and the magicDef guard on every line, and on each later pool the key
    // function's earlier tests, false on the branch that reaches it (no sentence names a flag as a word): 1379 -> 1458
    // measured, the seventy-nine new under-claims all on the twelve ARCANE lines.
    // 176 -> 180 OWED at W2 DEF (2026-11-07), the referee's frame cure: FIXTURE: gates gains v3 and v4 (its v1 entered the
    // twenty most-repeated story frames at 309 of 1,000 towns), each inheriting the pool's two unclaimed reads: 1458 -> 1462.
    // 180 -> 183 OWED at W2 DEF (2026-11-07), the owner's reading (WAVE-RULINGS item 16: the ledger vantage names the
    // record and its cost): FIXTURE: gangs v2's old wording ("{settlement} has organised gangs") claimed the key's three
    // earlier flags only through the token "has"; the rewrite names the tax lists instead and the three inherited
    // reads fall due as on every other FIXTURE line: 1462 -> 1465 measured, no other line moved.
    // 183 -> 249 OWED at W2 DEF C3–C5 (2026-11-07, the third seat, ODQ §934.105, WIRING-RULINGS R-W1): DS-DEF-12's five
    // pools (MAGIC-DEPENDENT and the four CAPACITY steps), three lines each, inherit their declared reads unclaimed — no
    // sentence names `isolationSupport`, `applicable`, `capacity`, `requiredCapacity` or `magicDependent` as a word
    // (the twelve CAPACITY lines 5 each; the three MAGIC-DEPENDENT lines 2 each, `magicDependent` claimed by "magic"):
    // 1465 -> 1531 measured line by line against the parent, all sixty-six on the fifteen DS-DEF-12 lines; no other line moved.
    // 249 -> 271 OWED at W2 DEF C6 (2026-11-07, the third seat, ODQ §934.105, WIRING-RULINGS R-W1/R-W9): DS-DEF-2's four
    // CHAIN clause pools inherit their declared reads unclaimed — the `chainModifiers` container, and the military pools'
    // `force` guard (the eight military lines 2 each, the six food lines 1 each): 1531 -> 1553 measured line by line
    // against the parent, all twenty-two on the fourteen CHAIN lines; no other line moved.
    // 271 -> 289 OWED at W2 DEF's stress-type keys (2026-11-07, the third seat; STYLE-RULINGS §1a): DS-DEF-3's
    // seventeen COMPOUND condition pools and DS-DEF-8's sixteen override pools; the table-keyed pools claim nothing
    // new (their one read is the table label), and the four MIGRATION pools inherit their direction reads unclaimed
    // (DS-DEF-3 arrivals/departures 2 each x 3 lines, DS-DEF-8 1 each x 3): 1553 -> 1571 measured line by line
    // against the parent, all eighteen on those twelve lines; no other line moved.
    // 289 -> 431 OWED at MERGE-WAVE's W2 DEF merge point (2026-11-08, the chair's ruling: W1 ECO's A0b debt, unrecorded on its
    // lane, attributed to its new and rewritten pools by block, W2 DEF's idiom; the census wave buys them back): measured by
    // armA0b over the shipped corpus, the composed tip against W2 DEF's tip 091b23bb3, so the delta is W1 ECO's — DS-ECO-9 53
    // (its eight food-lens pools), DS-GEN-13 34 (five), DS-ECO-6 21 (four), DS-ECO-12 16 (four), DS-ECO-11 13 (two), DS-ECO-8 9
    // (three), DS-SUP-2 1 (the mounted pool), DS-ECO-2 -3 (a style rewrite claims three reads it left): +144 gross; W2 DEF's tip sat
    // 2 under its own ceiling, so 1571 -> 1713 measured is +142 on the ceiling. Red at W1 ECO's own tip b7e54f1b4 (1,488 / 1,344).
    // 62 -> 114 OWED at WIRING W3 C1-C6 (2026-11-07, ODQ §934.105, WIRING-RULINGS R-W1; the W2 DEF DS-DEF-9 precedent of
    // the same day): the six DS-POW-5 FLAG pools and DS-POW-6's commander advisory inherit their pools' declared reads
    // unclaimed — `safetyProfile.flags`, the flag itself, and the flags `structureFlagPoolKey` tests BEFORE the drawn
    // one in its gravity order (crimeIsGovt > stateCrime > merchantArmy > merchantCriminalBlur > secularBrutalism),
    // which no sentence can name: 1344 -> 1396 measured at the second seat, the 52 new under-claims are FLAG:
    // crimeIsGovt 6, stateCrime 9, stateCrime heavy 9, merchantArmy 6, merchantCriminalBlur 8, secularBrutalism 12,
    // GM ADVISORY: the commander 2 (`power.factionRelationships`). The four over-claims the same pools first carried
    // ("criminal"/"merchant" read as merchantCriminalBlur) were CURED in the lines, not owed: 71 -> 67.
    // 114 -> 116 OWED at W3 POW's fourth seat (2026-11-08, STYLE-AUDIT §2a #24): DS-POW-1 governanceFractured's
    // `[newcomer]` v5 inherits its pool's per-line debt as v1-v4 do (the pool's declared reads `legitimacy` and
    // `legitimacy.governanceFractured`, unclaimed by name; 1396 -> 1398 measured, both new under-claims on that line).
    // 62 -> 67 OWED at W4 PEOPLE second seat 2026-11-07 (the owner's style law of 2026-11-07, DS-CND-1, STYLE-RULINGS
    // §1a): the style law strikes the machinery word "condition" from the block's plain pools, and that word was the
    // token this arm read as the claim of the pools' declared `condition` read. 1344 -> 1349 measured, the five new
    // under-claims are DIRECTION: worsening v3, DIRECTION: easing v3, DURATION v1, PROVENANCE traced v1, PROVENANCE
    // untraced v1 (`condition` unclaimed); the same five lines' over-claims leave (66 -> 61 below, bought back), so the
    // debt moves between the two limbs and the sum of the two ceilings falls by one. The forty-five crisis-keyed pools
    // add none: their one read is the crisis kind, which every line names.
    // 490 -> 493 OWED at MERGE-WAVE's W5 HIS merge point (2026-11-08), W2 DEF's idiom: W5 HIS's DS-REL-2 rewrite +4 (its
    // pools inherit their declared reads unclaimed), DS-GEN-13 -1; measured by armA0b pool by pool against the W4 merge point
    // (the lane's own slack hid it there). The census wave buys them back.
    // 493 -> 515 OWED at SW-B5 FRAMES (2026-11-09, STYLE-RULINGS-2 B5, the owner's style law §7–§8): the eighteen vantage
    // variants appended to five frame pools each inherit their pool's per-line debt exactly as their siblings carry it,
    // measured line by line by armA0b against the parent (1775 -> 1797): DS-GEN-18 BOUGHT-IN v4-v6 5 each (15, as v1-v3),
    // DS-GEN-14 FOUNDED-OLD v4-v7 1 each (4, as v1-v3), DS-ECO-10 POSTURE: established v4-v6 1 each (3, as v1-v3); the
    // DS-ECO-8 STRUGGLING and DS-POW-2 unclassified lines add none; no existing line moved. The census wave buys them back.
    // (Composed by STYLE-2-MERGE at the SW-B5 merge, the lane's own row; the line reads 1793 under it after SW-B2's exit.)
    // FAULTS-TOOLS (2026-11-18): OWED stays 815; the matcher's cure moves ONE under-claim in (2102 -> 2103 at 4288049ba): DS-GEN-13 ::
    // WAREHOUSES v5 `readings.inst.hasWarehouse` ("…nothing new has come in to be stored at {settlement}…"), which only the bare verb
    // "has" had claimed; the line names no warehouse. The tally was already over its ceiling at the base (2102 > 2097: the close's).
    // 821 -> 1044 OWED (the twenty-sixth chair, 2026-12-23, under the owner's signing of 2026-12-20 for a figure moved by an ordered change;
    // measured by armA0b: the parent of 0f86cd1e46 reads 2103 exactly, the finished forge b077d8c031 2326). The 223 are lines written since,
    // from PROSE-LINES-1 and -2 (0f86cd1e46) on, each stating less than its pool reads and nothing false: DS-ECO-12 +68, DS-DEF-5 +56,
    // DS-GEN-18 +20, DS-ECO-2 +17, DS-GEN-13 +16, the rest in pools of fewer. On the list after the opening.
    const UNDER_CLAIM_OWED = 1044; // was 821: LASTCLOSE-DOORS (2026-11-19, the last close; the chair's ruling on its hand-back's §3 (2), in CL14's form; vetoable; measured by armA0b line by line over the shipped corpus at 0dee69e17, 2097, and at the base cc11c9504, 2103; UNDER_CLAIM_BASE 1282 untouched): 815 -> 821, ONE OWED row, the tally 2097 -> 2103 = 6 new under-claims - 0 gone, each a line that states less than its pool reads (it claims nothing false): DS-POW-5 FLAG: merchantArmy v3 +3 and DS-ECO-12 CRITICAL IMPORT: a house needs what the land lacks v4 +2 (new lines of DESKS-ECO/-DEF/-2, points 51/52/59, ae4f90835); DS-GEN-13 WAREHOUSES v5 +1 (an old line: FAULTS-TOOLS's matcher, point 60, d489df0a8, no longer credits the {settlement} name slot). No line reworded before the deploy (no new text); the six are on the post-deploy list. // CLOSE-DOORS-1A (2026-11-18, the close of 2026-11-18, the chair's ruling CL14 carrying PC1 and A0B1; vetoable; measured by armA0b over the shipped corpus at the last close's own tip 6483322cc 2016 and at the frozen tree 70e557d5b 2097; the over-claims 43 and 54): 734 -> 815, the tally 2016 -> 2097 = 96 new under-claims - 15 gone, each a line that states less than its pool reads (it claims nothing false): BAR7-DESKS 52 (JOIN-17 point 27: 1627c330a 42 over DS-DEF-12 CAPACITY: ample's five new lines, DS-ECO-2 FOOD: surplus's two, DS-POW-3 shallow ladder, DS-POW-5 secularBrutalism and autocrat; c51e7e449 5 and 7a9e8e2ad 5, DS-DEF-12 ample); BAR6-DEFDESK 13 (point 4: be3585040 9, DS-DEF-11 UNWALLED-SMALL, DS-DEF-12 enough, DS-DEF-2 CHAIN food trades failing and Internal Security; 0218a4df8 4, DS-DEF-4 FIXTURE: gangs); LEFT-LINES 7 (point 37, 094a6b8f6: DS-ECO-2 GRANARY well stocked, DS-GEN-13 ENTREPOT, DS-GEN-17 ADMINISTERED); BAR6-ECON 7 (point 7, 528c5dece: DS-ECO-6 the two FACET houses, DS-SUP-3 SEVERAL MISSING); BAR6-POWERS 6 (point 11, 5843c7f74: DS-POW-5 FLAG: stateCrime and stateCrime, heavy); SEAM-CULTURE 6 (point 13, 1d72767c8: DS-GEN-13 ENTREPOT); SEAM-DESKS 3 (point 18, 7a2d9a895: DS-POW-5 stateCrime, heavy); BAR6-CULTURE 1 (point 10, d9857d7ce: DS-GEN-17 ADMINISTERED); BAR5-FOOD 1 (JOIN-16 point 5, cff83eb2e: DS-ECO-9 FOOD SOURCES: several); gone 15, the old texts of reworded lines (DS-DEF-4 gangs 4, DS-ECO-6 FACET 5, DS-POW-5 stateCrime 6). Bought back by the census wave that narrows per-line reads: these lines carry their OWN declarations, which the census does not read yet // BAR4 (2026-11-16, re-keyed with its cause by BAR4-CLOSE-SWEEP under the chair's PC1, measured by armA0b over the shipped corpus at c4ac1ef84a 2004, f19c3b28b 2014 and the merge of the ninth branch 2016; the over-claims 43 at all three): 730 -> 734, the A0b tally 2004 -> 2016 (the ceiling 2012 had 8 of slack). Each new under-claim, a line that does not state a read its pool declares: DS-DEF-11 WALLED-QUIET v6 ("…with news of danger on the way…") and v7 ("…not the kind they keep out."), each `forces.walls.present` and `settlement.defenseProfile.economicGates.military` (+4; BAR4-CORPUS-DEF 6f8081add; its v3, reworded, carries the same two as before); DS-ECO-9 `FOOD SOURCES: one source` v4, v5, v6, v7 and `several, the largest named` v6, v7, v8, each `eco.foodSecurity.foodRecord.foodSources.length` (+7; BAR4-CORPUS-ECO 7354471e5); DS-ECO-12 `INCOME MIX: one source carries the town` v3, reworded ("one source of income"), now states `eco.incomeSources` (-1; 7354471e5); DS-GEN-13 `COMMERCE: a market, no guild` v6 ("Since the siege shut the market…"), `readings.inst` and `readings.inst.hasBank` (+2; BAR4-SCENES 187c46f61). OWED TO THE POOLS' PROGRAM // W2-WRITE GEN-5/GEN-6 the river route on a coast (2026-11-13): 515 -> 529, the new lines' own per-line debt (A0b tally 1797 -> 1811) // W2-WRITE GEN-3 readiness and the military score (2026-11-13): 529 -> 535, the new lines' own per-line debt (A0b tally 1811 -> 1817) // W2-WRITE FTH-4 heresy without a church (2026-11-13): 535 -> 546, the new lines' own per-line debt (A0b tally 1817 -> 1828) // W2-WRITE ECO-6 off-book trade with no guild (2026-11-13): 546 -> 549, the new lines' own per-line debt (A0b tally 1828 -> 1831) // W2-WRITE POW-5 no law where a watch stands (2026-11-13): 549 -> 551, the new lines' own per-line debt (A0b tally 1831 -> 1833) // W2-WRITE ECO-12 faith's weight without a house (2026-11-13): 551 -> 557, the new lines' own per-line debt (A0b tally 1833 -> 1839) // W2-WRITE the key-implied words declared (2026-11-13): 557 -> 560, the new lines' own per-line debt (A0b tally 1839 -> 1842) // W2-WRITE round 1, the cold list's corpus variants (2026-11-13): 560 -> 629, the new lines' own per-line debt (A0b tally 1842 -> 1911) // W2-WRITE round 1, the cold list's corpus variants (2026-11-13): 629 -> 639, the new lines' own per-line debt (A0b tally 1911 -> 1921) // W2-WRITE stage 3, three lines for every case (layer 2) (2026-11-13): 639 -> 648, the new lines' own per-line debt (A0b tally 1921 -> 1930) // W2-WRITE W2-WRITE-3 stage 3 crisis cases (2026-11-13): 648 -> 667, the new lines' own per-line debt (A0b tally 1930 -> 1949) // W2-WRITE W2-WRITE-3 R1 the streets held (2026-11-13): 667 -> 691, the new lines' own per-line debt (A0b tally 1949 -> 1973) // W2-WRITE W2-WRITE-3 the leaves lane's empty RECOVERING case (2026-11-13): 691 -> 694, the new lines' own per-line debt (A0b tally 1973 -> 1976) // W2-WRITE W2-WRITE-3 the round's three high lines (2026-11-13): 694 -> 699, the new lines' own per-line debt (A0b tally 1976 -> 1981) // W2-WRITE W2-WRITE-3 the round's touched lines still false (2026-11-13): 699 -> 707, the new lines' own per-line debt (A0b tally 1981 -> 1989) // W2-WRITE NO-MARKET under siege (2026-11-13): 707 -> 715, the new lines' own per-line debt (A0b tally 1989 -> 1997) // W2-WRITE defence lines that claim past the record (2026-11-13): 715 -> 716, the new lines' own per-line debt (A0b tally 1997 -> 1998) // W2-WRITE food trades working under a siege with famine (2026-11-13): 716 -> 718, the new lines' own per-line debt (A0b tally 1998 -> 2000) // W2-WRITE MARKET-OPEN under a plague (2026-11-13): 718 -> 721, the new lines' own per-line debt (A0b tally 2000 -> 2003) // W2-WRITE A H1 (the review's H1, #990: the house slot out of DS-ECO-12's house-needs v2, v3) (2026-11-13): 721 -> 723, the new lines' own per-line debt (A0b tally 2003 -> 2005) // W2-WRITE A M6 (the read's M6 and M4 #451: DS-GEN-18 STALLED says what the chain model holds) (2026-11-13): 723 -> 730, the new lines' own per-line debt (A0b tally 2005 -> 2012)
    const UNDER_CLAIM_CEILING = UNDER_CLAIM_BASE + UNDER_CLAIM_OWED;
    // ⛔ THE OVER-CLAIM CEILING, RE-KEYED THE SAME WAY (census-1b unit A (d), 427f7b112). From that
    // commit the wiring census records `settlement` among DS-GEN-17's fieldsRead (the roster key
    // reads the record's live hospital, CENSUS-1b unit A (b)), so each of the pool's 11 lines,
    // which fill the `{settlement}` name slot, reads as claiming a field the branch evaluates and
    // the pool does not read. Measured: the census row's fieldsRead gains `settlement` at
    // 427f7b112 (false at its parent); at the tip the 66 over-claims are the 55 of the base plus
    // exactly those 11 (DS-GEN-17 ADMINISTERED v1-3, GARRISONED v1-2, LETTERED v1-2,
    // PROVISIONED v1-2, BARE v1-2). OWED to whichever lands first: the census naming the slot
    // fill as the pool's own read, or the walker telling a name slot from a record claim.
    // 11 -> 12 OWED at LANDING-R2 helper G (the chair's §934.105 ruling (1): DS-GEN-17 PROVISIONED v3, the hospital-only line): the pool's twelfth line fills
    // the same `{settlement}` name slot and inherits the same finding (66 -> 67 measured, the one
    // new over-claim is DS-GEN-17 :: PROVISIONED v3); the same buy-back pays it.
    // 45 -> 18 SHRUNK at the last close (LASTCLOSE-DOORS, 2026-11-19; base cc11c9504): FAULTS-TOOLS item 1 (point 60, d489df0a8;
    // the chair's ruling CL25) taught the matcher the name slot and the bare verb, and the shipped corpus reads 19 over-claims
    // = 18 + the 1 OWED below (measured by this arm at the base, 3054 variants); the ceiling follows the debt down.
    const OVER_CLAIM_BASE = 18;
    // 12 -> 6 OWED at W4 PEOPLE second seat 2026-11-07 (DS-CND-1, the same cause as UNDER_CLAIM_OWED's 67): 66 -> 61
    // measured, the five lines that said "The condition …" (SEVERITY low v1, medium v3, high v3, critical v3;
    // PROVENANCE traced v2) no longer claim `condition` beside a read they do not hold; the ceiling is lowered to the
    // measurement (55 + 6), a buy-back.
    // 6 -> 0 OWED and BASE 55 -> 45 at MERGE-WAVE's W5 HIS merge point (2026-11-08), a buy-back banked: W5 HIS's rewrites cure
    // SIXTEEN over-claims, measured by armA0b pool by pool against the W4 merge point — DS-GEN-17 ADMINISTERED 11 -> 4 and
    // PROVISIONED 12 -> 5 (the `{settlement}` name-slot debt this OWED was opened for), DS-GEN-6 port 1 -> 0, DS-GEN-8 steading
    // charterPending 2 -> 1. The ceiling is lowered to the measurement LESS W1 ECO's held seven (DS-GEN-13 COMMERCE: a bank 4,
    // a merchant guild, no bank 4, DS-ECO-1 C4 +1, DS-ECO-10 -1; the chair's ruling: cured at source by the W1-A0b writer, never
    // attributed): 61 - 16 = 45. The arm reads 52 > 45, RED by exactly W1's seven until W1-A0b merges.
    // 0 -> 1 OWED at the close of the tail round (2026-11-15, TAIL-CLOSE-PROSE-1, the chair's ruling A0B1; BASE stays 45):
    // measured by armA0b over the shipped corpus at 9d3d177a0 (45 over-claims, 2,954 variants) and at 8c11f73ea (46, 2,959).
    // The one new over-claim is DS-ECO-1 :: COMBINATION C1's fourth line, the indebted twin (`[ledger · crisis: indebted]`:
    // "Trade on {settlement}'s {access} is steady and the town earns well, but much of what it earns goes to the outside
    // power it owes."), added by TAIL-CORPUS-ECO-4 batch 7 under the chair's ruling C19 (4467cd7d62). It fills the pool's
    // `{access}` slot as its three siblings do: all four lines of the pool carry the same finding (the pool's census row
    // reads `rank` while its branch evaluates `access`); DS-ECO-1 C4's re-worded line is one for one. The same buy-back
    // pays it: the census naming the slot fill as the pool's own read, or the walker telling a slot fill from a record claim.
    // CLOSE-DOORS-1A (2026-11-18, the close of 2026-11-18, the chair's ruling CL14 carrying PC1 and A0B1; vetoable; BASE stays 45): measured by
    // armA0b at the last close's own tip 6483322cc (43 over-claims) and at the frozen tree 70e557d5b (54): eleven new over-claims, all on
    // DS-GEN-17 :: ADMINISTERED, and ONLY those the line's own declaration covers are OWED (the declaration licenses the claim where the line prints):
    //   v4 "{settlement} keeps a gaol of its own, though no court sits here to try anyone." (BAR6-CULTURE d9857d7ce, JOIN-17 point 10; marks
    //   `no court sits`, `prison`): `readings.inst.hasCourtSystem` (as "court") OWED, declared by `no court sits`;
    //   v5 "{settlement} has no court sitting and no gaol in use." (LEFT-LINES 094a6b8f6, the sixth chair's point 37; marks `no court sits`,
    //   `no prison`): `readings.inst.hasCourtSystem` (as "court") OWED by `no court sits`; `readings.inst.hasPrison` (as "has") OWED by `no prison`.
    // NOT OWED, CLASS (c), listed for the chair (no declaration of the line covers the field): v4 `settlement` (as "{settlement}"); v5
    // `settlement` (as "{settlement}") and `readings.inst.hasGranary`, `.hasHospital`, `.hasMagicInst`, `.hasMilitaryInst`, `.hasNavy`, `.hasWatch`
    // (each as "has"): 8. So OWED = 54 - 8 - 45 = 1, unchanged (the three owed take the slack the ceiling held at 6483322cc, 46 over 43), and
    // the arm reads RED by exactly those eight until they are cured or ruled. Bought back as the two OWED above, and by the census wave that
    // narrows per-line reads (these lines carry their own declarations, which the census does not read yet).
    // CLOSE-DOORS-1A (2026-11-18, the chair's ruling CL25 under the owner's deferral of judgement to the chair; vetoable; BASE stays 45):
    // 1 -> 9. The eight over-claims CL14's condition left red are NOT claims of the line about the town: they are the matcher's own
    // artifacts, so a line's declaration has nothing to cover. By name, all on DS-GEN-17 :: ADMINISTERED:
    //   v4 "{settlement} keeps a gaol of its own, though no court sits here to try anyone." (BAR6-CULTURE d9857d7ce): `settlement`
    //   (as "{settlement}"): the NAME SLOT; a line may always say the town's name.
    //   v5 "{settlement} has no court sitting and no gaol in use." (LEFT-LINES 094a6b8f6): `settlement` (as "{settlement}"), the name
    //   slot; and `readings.inst.hasGranary`, `.hasHospital`, `.hasMagicInst`, `.hasMilitaryInst`, `.hasNavy`, `.hasWatch` (each as "has"):
    //   the bare VERB "has" matched against six fields whose names begin `has`; the sentence says nothing of a granary, a hospital, a
    //   magic house, a military house, a navy or a watch.
    // Measured by armA0b over the shipped corpus: 43 at the last close's own tip 6483322cc, 54 at 70e557d5b (the 11 new: these 8 and
    // CL14's 3 the lines declare). BOUGHT BACK by the matcher learning the name slot and the bare verb (a builder's item after the
    // deploy); when it lands, the base falls with it.
    // FAULTS-TOOLS (2026-11-18, BRIEF-FAULTS item 1; the buy-back CL25 named; the chair's ruling of 06:57 UTC): OWED 9 -> 1. THE MATCHER IS CURED
    // AT ITS CAUSE (`entryWalker.js`): a NAME SLOT (`{settlement}`, filled by `properFill(settlement.name)`) claims no field, and
    // the head verb of a predicate field's name (`has` of `hasGranary`) is not a claim word. Measured by armA0b over the shipped
    // corpus at 4288049ba: 54 -> 19 (3042 variants); every row that left is one of the two artifacts, none a word of the line:
    //   CL25's EIGHT (OWED 9 -> 1): DS-GEN-17 ADMINISTERED v4 `settlement` (as "{settlement}"); v5 `settlement` (as "{settlement}")
    //   and `readings.inst.hasGranary`, `.hasHospital`, `.hasMagicInst`, `.hasMilitaryInst`, `.hasNavy`, `.hasWatch` (each as "has").
    //   THE BASE'S SHARE, 27 rows, LEFT BY THE SAME CURE (CL25: "when it lands, the base falls with it"; BASE 45 -> 18 is the close's to
    //   take, not this seat's: the seat lowers OWED only, so the ceiling holds 27 of slack until then): DS-GEN-17 `settlement` (as "{settlement}")
    //   on ADMINISTERED v1-3, GARRISONED v1-2, LETTERED v1-2, PROVISIONED v1-3, BARE v1-2 (12); DS-GEN-17 LETTERED v2 ("the town has
    //   decided") `readings.inst.hasCourtSystem`, `.hasGranary`, `.hasHospital`, `.hasMagicInst`, `.hasMilitaryInst`, `.hasNavy`,
    //   `.hasPrison`, `.hasWatch` (each as "has", 8); DS-WAR-2 `readings.settlementId` (as "{settlement}") on the treaty-runs-out v1, v3,
    //   LOSER v1, v3, VICTOR v1, v2 (6); and ONE OF CL14's THREE, v5 `readings.inst.hasPrison` (as "has": the matcher found
    //   the verb, never "gaol"; it sat in the slack) (1). THE ONE OWED THAT STAYS is A0B1's (DS-ECO-1, the `{access}` slot: a reading, not a name).
    //   The 19 that stand: DS-GEN-17 ADMINISTERED v1, v4, v5 `hasCourtSystem` (as "court", CL14's two declared and v1), PROVISIONED v1-2
    //   `hasGranary` (as "granary"), DS-ECO-1 C3 v3 and C4 v1, v3, v6 `access`, DS-ECO-3 ADEQUATE v0, v3, DS-ECO-10 none/limited/vulnerable,
    //   DS-GEN-5 river v7, DS-GEN-8 charterPending v1, DS-POW-7 DORMANT v1, DS-CND-1 PROVENANCE v2, DS-DEF-11 UNWALLED-SMALL v6.
    const OVER_CLAIM_OWED = 1;
    const OVER_CLAIM_CEILING = OVER_CLAIM_BASE + OVER_CLAIM_OWED;
    const tally = {
      'over-claim': 0, 'under-claim': 0, 'implicit-negation': 0,
    };
    let notExecutable = 0;
    let silent = 0;
    /** @type {Set<string>} */
    const pools = new Set();
    for (const entry of corpus) {
      const row = censusByPool.get(`${entry.block} :: ${entry.pool}`);
      const out = armA0b({
        id: `${entry.block} :: ${entry.pool}`,
        text: entry.text,
        reads: row ? row.reads : [],
        universe: row ? row.fieldsRead : [],
        predicate: row ? row.predicate : [],
        // R-F4: the variant's own marks, so an authored `no <fact>` twin is read as one.
        marks: entry.marks,
      });
      for (const finding of out.fails) {
        tally[finding.subject] += 1;
        pools.add(finding.id);
      }
      silent += out.reports.filter((finding) => finding.subject === 'claimed by silence').length;
      notExecutable += out.notExecutable.length;
    }
    console.log(`\nA0b · the AUTHORING debt on the shipped corpus, before a byte of the rewrite moves`
      + `\n  variants walked      ${corpus.length}`
      + `\n  over-claims          ${tally['over-claim']}   ceiling ${OVER_CLAIM_CEILING}`
      + ` = ${OVER_CLAIM_BASE} + ${OVER_CLAIM_OWED} OWED (2026-11-15: DS-ECO-1 C1's fourth line, the {access} slot; the name slot and the bare verb cured at the matcher, FAULTS-TOOLS)`
      + `\n  under-claims         ${tally['under-claim']}   ceiling ${UNDER_CLAIM_CEILING}`
      + ` = ${UNDER_CLAIM_BASE} + ${UNDER_CLAIM_OWED} OWED (R-F5 26 + the pool census 34 + DS-GEN-17 PROVISIONED v3 1 + DS-CND-1 boom v4 1 + W2 DEF DS-DEF-9 FLAG pools 8 + W2 DEF DS-DEF-4 FIXTURE pools 17 + W2 DEF DS-DEF-5 FIXTURE pools 10 + W2 DEF DS-DEF-5 ARCANE pools 79 + FIXTURE: gates v3-v4 4 + the ledger rewrite of FIXTURE: gangs v2 3 + W2 DEF DS-DEF-12 isolation support 66 + W2 DEF DS-DEF-2 CHAIN clauses 22 + W2 DEF stress-type migration pools 18 + W1 ECO's pools 142 (MERGE-WAVE) + W3 POW DS-POW-5/-6 FLAG and advisory pools 52 + W3 POW DS-POW-1 newcomer v5 2 + W4 DS-CND-1 style law 5 + W5 HIS DS-REL-2 net 3 (MERGE-WAVE) + BAR4 net 12 over the ceiling's slack of 8 (DS-DEF-11 +4, DS-ECO-9 +7, DS-ECO-12 -1, DS-GEN-13 +2; PC1) + the last close 6 (DS-POW-5 merchantArmy v3, DS-ECO-12 CRITICAL IMPORT v4, DS-GEN-13 WAREHOUSES v5): the census wave buys them back)`
      + `\n  implicit negations   ${tally['implicit-negation']}`
      + `\n  absences claimed by silence (R-F4, REPORT) ${silent}`
      + `\n  NOT-EXECUTABLE reads ${notExecutable}   pools carrying a finding ${pools.size}\n`);
    // NON-VACUITY FIRST: an arm reporting nothing on 2,266 variants has stopped reading.
    expect(tally['under-claim']).toBeGreaterThan(0);
    expect(tally['implicit-negation']).toBeGreaterThan(0);
    // SHRINK-ONLY, and NOT an exact pin. The rewrite wave pays this debt down; a car that
    // ADDS a claim the census does not license reds here on the day it lands.
    expect(tally['over-claim']).toBeLessThanOrEqual(OVER_CLAIM_CEILING);
    expect(tally['under-claim']).toBeLessThanOrEqual(UNDER_CLAIM_CEILING);
    expect(tally['implicit-negation']).toBeLessThanOrEqual(13);
    // 240 -> 242 at W2 DEF C1/C2 (2026-11-07): the two DS-DEF-9 FLAG pools carry the under-claim debt above.
    // 242 -> 246 at W2 DEF C7 (2026-11-07): the four DS-DEF-4 FIXTURE pools carry the under-claim debt above.
    // 246 -> 249 at W2 DEF C9 (2026-11-07): the three DS-DEF-5 FIXTURE pools carry the under-claim debt above.
    // 249 -> 255 at W2 DEF C8/C10 (2026-11-07): the six DS-DEF-5 ARCANE pools carry the under-claim debt above.
    // 255 -> 260 at W2 DEF C3–C5 (2026-11-07, the third seat): the five DS-DEF-12 pools carry the under-claim debt above.
    // 260 -> 264 at W2 DEF C6 (2026-11-07, the third seat): the four DS-DEF-2 CHAIN pools carry the under-claim debt above.
    // 264 -> 268 at W2 DEF's stress-type keys (2026-11-07): the four migration pools carry the under-claim debt above.
    // 268 -> 295 at MERGE-WAVE's W2 DEF merge point (2026-11-08, the chair's ruling): W1 ECO's twenty-seven new pools carrying
    // the under-claim debt above (DS-ECO-9 8, DS-GEN-13 5, DS-ECO-12 4, DS-ECO-6 4, DS-ECO-8 3, DS-ECO-11 2, DS-SUP-2 1).
    // 240 -> 247 at WIRING W3 C1-C6 (2026-11-07): the seven pools above carry the under-claim debt they owe.
    // 305 -> 306 (the twenty-sixth chair, 2026-12-23): one pool more carries the debt named at UNDER_CLAIM_OWED above, by the same lines.
    expect(pools.size).toBeLessThanOrEqual(306); // was 305: MERGE-WAVE at the W3 POW merge: both lanes' deltas composed (240 -> 302) // W2-WRITE FTH-4 heresy without a church (2026-11-13): 302 -> 303, a pool whose new lines owe the census's under-claim debt (the line names less than the pool reads) // W2-WRITE round 1, the cold list's corpus variants (2026-11-13): 303 -> 304, a pool whose new lines owe the census's under-claim debt (the line names less than the pool reads) // TAIL-CORPUS-ECO-4 · C23 (2026-11-15, 7ab28d3ef7; the chair's ruling A0B2 at the close): 304 -> 305, DS-GEN-16 :: LEGACY-SHIFTED: its re-worded line (the age claim joined to the calamity it dates) owes the census's under-claim debt (the line names less than the pool reads: `hist.legacyAnnotations`); measured by armA0b at 9d3d177a0 (304) and at 8c11f73ea (305)
  });
});

describe('A1 — a modifier neither restates nor negates its spine', () => {
  const unitOf = (spineText, modifierText) => ({
    blockId: 'DS-FIX-1',
    poolKey: 'spine',
    text: `${spineText} ${modifierText}`,
    pieces: [
      { role: 'spine', key: 'spine', text: spineText },
      { role: 'modifier', key: 'modifier', text: modifierText },
    ],
  });

  it('the CLEAN control passes: two pieces band two different nouns', () => {
    expect(armA1(unitOf('A few households keep the wall.', 'Dozens of carts cross the bridge.')).fails).toEqual([]);
  });

  it('⛔ THE RESTATEMENT PLANT: two pieces band ONE noun the same way', () => {
    const out = armA1(unitOf('A few households remain.', 'A handful of households keep the mill.'));
    expect(out.fails.map((f) => f.subject)).toEqual(['restatement']);
    expect(out.fails[0].value).toMatch(/^households/);
  });

  it('⛔ THE CONFLICT PLANT: two pieces band ONE noun into disjoint classes', () => {
    const out = armA1(unitOf('A few households remain.', 'Many hundreds of households remain.'));
    expect(out.fails.map((f) => f.subject)).toEqual(['conflict']);
  });

  it('NOT-EXECUTABLE on a bare spine, which is every shipped unit at this tip', () => {
    const bare = armA1({
      blockId: 'DS-FIX-1', poolKey: 'spine', text: 'The wall stands.',
      pieces: [{ role: 'spine', key: 'spine', text: 'The wall stands.' }],
    });
    expect(bare.fails).toEqual([]);
    expect(bare.notExecutable.map((f) => f.arm)).toEqual(['A1']);
  });
});

describe('A2 — the joint is licensed by the relation table, in the right direction', () => {
  const joint = (declaredRelation) => ({
    blockId: 'DS-FIX-1',
    poolKey: 'spine',
    text: 'The stores are short, and the muster is thin.',
    pieces: [
      { role: 'spine', key: 'spine', text: 'The stores are short.' },
      {
        role: 'modifier', key: 'modifier', text: 'the muster is thin', declaredRelation, relation: declaredRelation, seat: 'clause',
      },
    ],
  });
  const options = (relations) => ({
    relations,
    primaryOf: () => 'condition:plague',
    fieldOf: () => 'system:food_security',
  });

  it('the CLEAN control passes: the pair carries a forward row of the declared relation', () => {
    const out = armA2(joint('consequence'), options({ 'condition:plague|system:food_security': [{ relation: 'consequence', direction: 'a→b' }] }));
    expect(out.fails).toEqual([]);
    expect(out.withheld).toEqual([]);
  });

  it('⛔ THE PLANT: both endpoints are in the table\'s vocabulary and no row joins them', () => {
    const out = armA2(joint('consequence'), options({
      'condition:plague|system:law_order': [{ relation: 'consequence', direction: 'a→b' }],
      'system:food_security|system:trade': [{ relation: 'consequence', direction: 'a→b' }],
    }));
    expect(out.fails.map((f) => f.subject)).toEqual(['no row']);
  });

  it('a row that runs modifier to spine is a CAUSE and is WITHHELD, not failed', () => {
    const out = armA2(joint('consequence'), options({ 'condition:plague|system:food_security': [{ relation: 'consequence', direction: 'b→a' }] }));
    expect(out.fails).toEqual([]);
    expect(out.withheld.map((f) => f.subject)).toEqual(['direction unread']);
  });

  it('⭐ THE SHIPPED STATE: every joint over the committed leaf is WITHHELD, not failed', () => {
    // Car 0's F1: none of the 165 engine rows joins a desk read root, so no endpoint a desk
    // could name is a member of the table's vocabulary. That is an UNESTABLISHED join and not
    // a negative answer, and calling it a FAIL would blame authors for an unratified table.
    const out = armA2(joint('consequence'), {
      relations: DOSSIER_RELATIONS,
      primaryOf: () => 'walls',
      fieldOf: () => 'defenseProfile.economicGates.military',
    });
    expect(out.fails).toEqual([]);
    expect(out.withheld.map((f) => f.subject)).toEqual(['unestablished join']);
    // NON-VACUITY: the leaf really does carry rows, so the WITHHELD is about the JOIN and not
    // about an empty table.
    expect(Object.keys(DOSSIER_RELATIONS).length).toBeGreaterThan(100);
  });

  it('NOT-EXECUTABLE with no joint, with no table, and with no primary field', () => {
    const bare = armA2({
      blockId: 'b', poolKey: 'p', text: 'x', pieces: [{ role: 'spine', key: 'p', text: 'x' }],
    }, {});
    expect(bare.notExecutable.map((f) => f.subject)).toEqual(['(joints)']);
    expect(armA2(joint('consequence'), {}).notExecutable.map((f) => f.subject)).toEqual(['(relation leaf)']);
    expect(armA2(joint('consequence'), { relations: DOSSIER_RELATIONS }).notExecutable.map((f) => f.subject))
      .toEqual(['(primary field)']);
  });
});

describe('A3 — wall 5: a contrast needs a sibling that names the rejected alternative', () => {
  const contrast = {
    blockId: 'DS-FIX-1',
    poolKey: 'readiness: thin',
    text: 'The town turns out its own people rather than paying a garrison.',
    pieces: [{ role: 'spine', key: 'readiness: thin', text: 'The town turns out its own people rather than paying a garrison.' }],
  };

  it('the CLEAN control passes: no contrast shape, nothing for wall 5 to license', () => {
    const out = armA3({
      blockId: 'DS-FIX-1', poolKey: 'p', text: 'The town keeps a garrison.', pieces: [],
    }, { siblingKeys: ['readiness: strong'] });
    expect(out.fails).toEqual([]);
    expect(out.notExecutable.map((f) => f.subject)).toEqual(['(contrast shape)']);
  });

  it('a contrast licensed by a sibling KEY is a REPORT, naming the word that licensed it', () => {
    const out = armA3(contrast, { siblingKeys: ['readiness: paid garrison'] });
    expect(out.fails).toEqual([]);
    expect(out.reports.map((f) => f.subject)).toEqual(['licensed by a sibling key']);
    expect(out.reports[0].value).toMatch(/garrison/);
  });

  it('⛔ THE PLANT: a contrast in a block with NO sibling at all', () => {
    const out = armA3(contrast, { siblingKeys: [] });
    expect(out.fails.map((f) => f.subject)).toEqual(['no sibling names the alternative']);
  });

  it('the band half is WITHHELD to the refuter, never a silent mechanical pass', () => {
    const out = armA3(contrast, { siblingKeys: ['readiness: unmanned posts'] });
    expect(out.fails).toEqual([]);
    expect(out.withheld.map((f) => f.subject)).toEqual(['the band half is the refuter\'s']);
  });
});

describe('A4 — the composition is deterministic, and the composer holds no locale API', () => {
  it('repeat calls are byte-identical, and the desk\'s call ORDER is never consulted', () => {
    const corpusFixture = fixtureCorpus();
    corpusFixture['DS-FIX-1'].pools['muster: short'] = [{ angle: 'ledger', slots: [], text: 'the muster is short' }];
    corpusFixture['DS-FIX-1'].poolMeta['muster: short'] = {
      role: 'modifier', relation: 'addition', attach: ['toll: taken'],
    };
    const forward = [{ key: 'exemption: granted' }, { key: 'muster: short' }];
    const reversed = [...forward].reverse();
    const failures = collectSeedFailures(['', 'seed-1', 'seed-2', 'seed-3', 'prose-0', 'prose-7'], (seed) => {
      const once = composeStateProse(corpusFixture, 'DS-FIX-1', {
        spineKey: 'toll: taken', candidates: forward, seed, leaves: FIXTURE_LEAVES,
      });
      const twice = composeStateProse(corpusFixture, 'DS-FIX-1', {
        spineKey: 'toll: taken', candidates: forward, seed, leaves: FIXTURE_LEAVES,
      });
      const shuffled = composeStateProse(corpusFixture, 'DS-FIX-1', {
        spineKey: 'toll: taken', candidates: reversed, seed, leaves: FIXTURE_LEAVES,
      });
      expect(JSON.stringify(twice)).toBe(JSON.stringify(once));
      expect(JSON.stringify(shuffled)).toBe(JSON.stringify(once));
      expect(once.pieces.length).toBeGreaterThan(1);
    });
    expectNoSeedFailures(failures, 'the composer is a function of the seed and the frozen data alone');
  });

  it('⛔ THE LOCALE BAN, driven through the SAME scanner the plant reds', () => {
    const banned = /\.localeCompare\s*\(|\bIntl\b|\.toLocale[A-Z]\w*\s*\(/g;
    const scan = (source) => [...String(source).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').matchAll(banned)].map((hit) => hit[0]);
    const composer = readFileSync(join(ROOT, 'src/domain/display/stateProse/composeStateProse.js'), 'utf8');
    expect(scan(composer), 'the composer names no locale API outside its own documentation').toEqual([]);
    // A LIVE CONTROL, so an empty result cannot mean the scanner stopped reading.
    expect(scan('  return a.key.localeCompare(b.key);')).toEqual(['.localeCompare(']);
    expect(scan('  const c = new Intl.Collator();')).toEqual(['Intl']);
    expect(scan('  return name.toLocaleUpperCase();')).toEqual(['.toLocaleUpperCase(']);
    expect(scan('  // a comment naming localeCompare and Intl does not count')).toEqual([]);
  });
});

describe('A5 — the four faces are not four synonym swaps', () => {
  it('the ruler reads the opener, the sentence count and the content overlap', () => {
    const same = siblingDistance('The wall stands whole.', 'The wall stands entire.');
    expect(same.sameOpener).toBe(true);
    expect(same.sameSegments).toBe(true);
    expect(same.overlapBp).toBeGreaterThan(3000);
    const apart = siblingDistance('The wall stands whole.', 'Nobody has kept the circuit since the fire came.');
    expect(apart.sameOpener).toBe(false);
    expect(apart.overlapBp).toBe(0);
  });

  it('⛔ THE PLANT: a fixture family of four that is one wording said four times', () => {
    const out = armA5({
      id: 'swap',
      faces: [
        'The wall stands whole around the town.',
        'The wall stands whole around the town.',
        'The wall stands whole around the town.',
        'The wall stands whole around the town.',
      ],
    });
    expect(out.reports.map((f) => f.subject)).toEqual(['a synonym swap', 'a synonym swap', 'a synonym swap', 'a synonym swap', 'a synonym swap', 'a synonym swap']);
    expect(out.fails, 'the channel is REPORT until the sitting sets the floor').toEqual([]);
  });

  it('the CLEAN control passes: a family of four that moves opener, length and words', () => {
    const out = armA5({
      id: 'clean',
      faces: [
        'The wall stands whole around the town.',
        'Nobody has had to breach the circuit since the fire.',
        'A stranger sees the circuit before anything else, and it is kept.',
        'Masons still draw wages here.',
      ],
    });
    expect(out.reports).toEqual([]);
  });

  it('NOT-EXECUTABLE on a one-face variant, which is every shipped variant', () => {
    const out = armA5({ id: 'shipped', faces: ['The wall stands.'] });
    expect(out.notExecutable.map((f) => f.subject)).toEqual(['(wording set)']);
  });

  it('⭐ THE FLOOR\'S PROXY POPULATION, measured on the shipped pools and printed', () => {
    /** @type {Map<string, string[]>} */
    const pools = new Map();
    for (const entry of corpus) {
      const rows = pools.get(entry.poolId) || [];
      rows.push(entry.text);
      pools.set(entry.poolId, rows);
    }
    let pairs = 0;
    let sameOpener = 0;
    let sameSegments = 0;
    const buckets = [0, 0, 0, 0, 0];
    for (const texts of pools.values()) {
      for (let a = 0; a < texts.length; a += 1) {
        for (let b = a + 1; b < texts.length; b += 1) {
          const measured = siblingDistance(texts[a], texts[b]);
          pairs += 1;
          if (measured.sameOpener) sameOpener += 1;
          if (measured.sameSegments) sameSegments += 1;
          buckets[Math.min(4, Math.floor(measured.overlapBp / 1000))] += 1;
        }
      }
    }
    console.log(`\nA5 · the SIBLING-distance distribution the wording-set floor will be cut from`
      + `\n  sibling pairs ${pairs} over ${pools.size} pools`
      + `\n  same opener ${sameOpener}   same sentence count ${sameSegments}`
      + `\n  content overlap in basis points, 0-999 / 1000-1999 / 2000-2999 / 3000-3999 / 4000+:`
      + `\n    ${buckets.join(' / ')}\n`);
    expect(pairs).toBeGreaterThan(1000);
    // The floor is an ARGUMENT and this test does not settle it; what it pins is that a
    // sibling pair of the shipped corpus is NOT already at the conservative floor of 10000,
    // so the arm's default cannot be passing for want of a population.
    expect(buckets[4]).toBeLessThan(pairs);
  });
});

describe('A6 — a face is claim-equal to its parent, with the LONGER arm SUPPRESSED', () => {
  const located = { context: null, pool: null, siblingTexts: [] };

  it('⛔ THE LONGER ARM IS THE SWITCH, and both settings are driven', () => {
    const pair = { id: 'face', before: 'The wall stands.', after: 'The wall stands whole around the town.' };
    expect(pairArms(pair, located, { longer: true }).fails.filter((line) => line.startsWith('LONGER')))
      .toHaveLength(1);
    expect(pairArms(pair, located, { longer: false }).fails.filter((line) => line.startsWith('LONGER')))
      .toEqual([]);
  });

  it('the CLAIM arms still fire with LONGER suppressed, so the suppression is not a mute', () => {
    const digits = pairArms({ id: 'd', before: 'The wall stands.', after: 'The wall stands, all 3 spans of it.' }, located, { longer: false });
    expect(digits.fails).toContain('DIGIT in AFTER');
    const counts = pairArms({ id: 'c', before: 'The wall stands.', after: 'The wall stands, and a few souls keep it.' }, located, { longer: false });
    expect(counts.fails.some((line) => line.startsWith('COUNT words ADDED'))).toBe(true);
  });

  it('the BYTE-EQUALITY half: a face names its parent\'s slots and carries its parent\'s marks', () => {
    const parent = { text: 'The walls at {settlement} are kept.', marks: ['dm-only'] };
    expect(armA6({ id: 'clean', parent, face: 'Masons still draw wages at {settlement}.', faceMarks: ['dm-only'] }).fails)
      .toEqual([]);
    const slots = armA6({ id: 'slots', parent, face: 'The walls at {faction} are kept.', faceMarks: ['dm-only'] });
    expect(slots.fails.map((f) => f.subject)).toEqual(['slot set']);
    const marks = armA6({ id: 'marks', parent, face: 'Masons still draw wages at {settlement}.', faceMarks: [] });
    expect(marks.fails.map((f) => f.subject)).toEqual(['mark set']);
  });

  it('check-pair\'s own axis reader is the one A6 rides, and it still reads the key grammar', () => {
    expect(bandSiblingsOf({ pool: 'readiness STRONG', siblings: ['readiness WEAK', 'terrain FAVOURABLE'] }))
      .toEqual(['readiness WEAK']);
    expect(bandSiblingsOf({ pool: 'Very Safe', siblings: ['SUBSISTENCE'] })).toEqual(['SUBSISTENCE']);
  });
});

describe('A8 — a turn is keyed on the frozen registry, and an EXPLAINS outside it throws', () => {
  it('the registry is a FROZEN list carrying both refused tier-2 forms by name', () => {
    expect(Object.isFrozen(TURN_KEY_REGISTRY)).toBe(true);
    expect(TURN_KEY_REGISTRY.map((row) => row.tier)).toEqual(['1a', '1b', '1c', '2', '2']);
    expect(turnKeyStanding('condition:plague:severe')).toEqual({ ok: true });
    expect(turnKeyStanding('cause:famine').why).toMatch(/tier 2, REFUSED/);
  });

  it('⛔ THE PLANT: a turn whose EXPLAINS is outside the registry is refused at projection', () => {
    const base = {
      blockId: 'DS-FIX-1',
      poolKey: 'turn: plague',
      variants: [{ angle: 'ledger', marks: [], text: 'x', slots: [], index: 1 }],
      isCovert: () => false,
      edgesFrom: () => [],
      blockPoolKeys: new Set(['turn: plague']),
      declaredRoleByPool: {},
      censusOf: () => null,
    };
    expect(() => assertPoolDeclaration({ ...base, declared: { role: 'turn', explains: 'condition:plague' } }))
      .not.toThrow();
    expect(() => assertPoolDeclaration({ ...base, declared: { role: 'turn', explains: 'weather:rain' } }))
      .toThrow(/outside TURN_KEY_REGISTRY/);
    expect(() => assertPoolDeclaration({ ...base, declared: { role: 'turn' } }))
      .toThrow(/a turn with no registry id explains nothing/);
  });
});

describe('A9 — the fragment and sentence forms, and the seam contract', () => {
  const openers = ['and', 'so', 'but', 'where'];

  it('the CLEAN controls pass, one per form', () => {
    expect(armA9({
      id: 'frag', text: 'the muster behind it is thinner than the wage roll says', form: 'fragment', clauseOpeners: openers,
    }).fails).toEqual([]);
    expect(armA9({
      id: 'sent', text: 'The muster behind it is thinner than the wage roll says.', form: 'sentence', clauseOpeners: openers, properSlots: PROPER_SLOTS,
    }).fails).toEqual([]);
  });

  it('⛔ THE FRAGMENT PLANTS: a comma, a clause-list word, a capital, a terminal stop', () => {
    const shape = (text) => armA9({ id: 'f', text, form: 'fragment', clauseOpeners: openers }).fails.map((f) => f.subject);
    expect(shape(', and the muster is thin')).toEqual(['opens on a comma', 'opens on a clause-list word']);
    expect(shape('so the muster is thin')).toEqual(['opens on a clause-list word']);
    expect(shape('The muster is thin')).toEqual(['opens on a capital']);
    expect(shape('the muster is thin.')).toEqual(['carries a terminal stop']);
  });

  it('⛔ THE SENTENCE PLANTS: a proper-typed opener, a lower-case opener, no stop', () => {
    const shape = (text) => armA9({
      id: 's', text, form: 'sentence', clauseOpeners: openers, properSlots: PROPER_SLOTS,
    }).fails.map((f) => f.subject);
    expect(shape('{settlement} keeps its own muster.')).toEqual(['opens on a proper-typed slot']);
    expect(shape('{good} is carried out by cart.')).toEqual([]);
    expect(shape('the muster is thin.')).toEqual(['does not open on a capital']);
    expect(shape('The muster is thin')).toEqual(['carries no terminal stop']);
  });

  it('NOT-EXECUTABLE with no FORM, which is every shipped pool', () => {
    expect(armA9({ id: 'shipped', text: 'The muster is thin.' }).notExecutable.map((f) => f.subject))
      .toEqual(['(FORM)']);
  });
});

describe('A11 — one fact backs a modifier at one mount per page-set, and never where it spines', () => {
  it('the CLEAN control passes: one fact, one modifier mount, spining elsewhere on another fact', () => {
    const out = armA11([
      { fact: 'walls', key: 'wall: kept', role: 'spine', mount: 'defense.posture' },
      { fact: 'muster', key: 'muster: short', role: 'modifier', mount: 'defense.posture' },
      { fact: 'stores', key: 'stores: short', role: 'modifier', mount: 'economics.supply' },
    ]);
    expect(out.fails).toEqual([]);
  });

  it('⛔ THE ECHO PLANT: one fact backs a modifier at two mounts', () => {
    const out = armA11([
      { fact: 'muster', key: 'muster: short', role: 'modifier', mount: 'defense.posture' },
      { fact: 'muster', key: 'muster: short', role: 'modifier', mount: 'overview.systemsHealth' },
    ]);
    expect(out.fails.map((f) => f.subject)).toEqual(['the fact echoes']);
  });

  it('⛔ THE SPINE PLANT: a modifier states a fact that spines at the same mount', () => {
    const out = armA11([
      { fact: 'muster', key: 'muster: strong', role: 'spine', mount: 'defense.posture' },
      { fact: 'muster', key: 'muster: short', role: 'modifier', mount: 'defense.posture' },
    ]);
    expect(out.fails.map((f) => f.subject)).toEqual(['the fact already spines']);
  });

  it('NOT-EXECUTABLE over the shipped census, because no pool declares role modifier', () => {
    const rows = census.rows.flatMap((row) => (row.sites || []).map((mount) => ({
      fact: (row.reads || [])[0] || '(none)', key: row.pool, role: row.attach.length ? 'modifier' : 'spine', mount,
    })));
    expect(rows.length).toBeGreaterThan(500);
    const out = armA11(rows);
    expect(out.fails).toEqual([]);
    expect(out.notExecutable.map((f) => f.subject)).toEqual(['(modifier rows)']);
  });
});

describe('⭐⭐ Thread — adjacent sentences of a composed unit must connect (SITTING §T.4, C″)', () => {
  const SPINE = 'The wall is kept up out of the town\'s own purse.';
  /** @param {string[]} sentences @returns {any} a unit whose TEXT is the reader's own */
  const unitOf = (...sentences) => ({
    id: 'DS-DEF-11 :: WALLED-STRAINED', blockId: 'DS-DEF-11', poolKey: 'WALLED-STRAINED',
    text: sentences.join(' '), pieces: [],
  });
  /** @param {any} out @returns {string[]} */
  const subjects = (out) => out.reports.map((f) => f.subject);

  it('CONTROL 1 — a CARRIED noun passes, and the carried word is named', () => {
    const out = armThread(unitOf(SPINE, 'The purse is thin because the muster was paid twice.'));
    expect(out.fails, 'the arm is REPORT-only until 8b\'s first batch').toEqual([]);
    expect(subjects(out)).toEqual(['carried at sentence 2']);
    expect(out.reports[0].value, 'and it prints WHAT was carried, not only that something was')
      .toContain('purse');
  });

  it('CONTROL 2 — a LAST-POSITION turn outward passes: the one turn the rule licenses', () => {
    const out = armThread(unitOf(SPINE, 'Beyond the gate the country is pressed.'));
    expect(out.fails).toEqual([]);
    expect(subjects(out)).toEqual(['turn-outward at sentence 2']);
  });

  it('⛔ PLANT 1 — a MID-PASSAGE shift that hands nothing back is BROKEN', () => {
    // The refuters' own finding at the taste: a tail that hands nothing back. The third
    // sentence carries the thread again, so the break is unambiguously the SECOND one's.
    const out = armThread(unitOf(SPINE, 'Beyond the gate the country is pressed.',
      'The country sends nothing back.'));
    expect(subjects(out)).toEqual(['broken at sentence 2', 'carried at sentence 3']);
    expect(out.reports[0].description, 'and the reason names the position, not only the noun')
      .toContain('MID-PASSAGE');
  });

  it('⛔ PLANT 2 — a SECOND turn outward is BROKEN even in the last position', () => {
    // "the one turn outward" is ONE. A unit that turns twice has stopped twice, and the
    // last-position licence has already been spent.
    //
    // ⚠ A MEASURED PROPERTY OF THE RULE, recorded here because the plant is what shows it:
    // the second-turn branch is NEVER REACHABLE ON ITS OWN. A turn is licensed only in the
    // LAST position, so a first turn anywhere else is already a mid-passage break — which
    // makes this plant necessarily carry BOTH failures, and makes "broken, broken" the
    // honest expectation rather than "licensed, then broken". The two are told apart by the
    // reason, which is why the reason is asserted and not only the count.
    const out = armThread(unitOf(SPINE, 'Beyond the gate the country is pressed.',
      'Harvest ships upriver by autumn.'));
    expect(subjects(out)).toEqual(['broken at sentence 2', 'broken at sentence 3']);
    expect(out.reports[0].description, 'the first is the mid-passage shift').toContain('MID-PASSAGE');
    expect(out.reports[1].description, 'and the second has spent the one licence')
      .toContain('SECOND turn outward');
  });

  it('CONTROL 3 — carry, then the turn LAST: the three-sentence shape the rule licenses', () => {
    // The paired positive for PLANT 2, on a unit of the same length: the same three positions,
    // one word carried at the first join, and the turn moved to the end.
    const out = armThread(unitOf(SPINE, 'The purse was emptied by the muster.',
      'Beyond the gate the country is pressed.'));
    expect(subjects(out)).toEqual(['carried at sentence 2', 'turn-outward at sentence 3']);
    expect(out.fails, 'and none of it gates, at this car').toEqual([]);
  });

  it('NOT-EXECUTABLE on a bare spine, which is every unit the estate composes today', () => {
    const out = armThread(unitOf(SPINE));
    expect(out.reports, 'a one-sentence unit reports no thread verdict at all').toEqual([]);
    expect(out.notExecutable.map((f) => f.subject)).toEqual(['(adjacent pairs)']);
    expect(out.notExecutable[0].value, 'and it says how many sentences it found').toBe('1');
  });

  it('⛔ THE SPLIT IS THE ESTATE\'S OWN, so a filled slot cannot manufacture a break', () => {
    // `entryWalker.sentencesOf` neutralises `{slot}` markers before it splits, which is why a
    // pool key or a filled abbreviation cannot be read as a sentence end. Driven rather than
    // trusted: the same two sentences with a slot in the first still read as ONE pair.
    const out = armThread(unitOf('The wall of {settlement} is kept up out of the purse.',
      'The purse is thin.'));
    expect(subjects(out)).toEqual(['carried at sentence 2']);
  });

  it('⛔⛔ A11 COUNTS FACTS AND Thread COUNTS NOUNS — the deliberate echo is not a violation', () => {
    // The owner's note on C″, made executable: "the echo bound counts FACTS, not nouns; a
    // deliberate noun echo for the thread is not an echo violation". The plant is the exact
    // pair the thread rule ASKS for — two sentences sharing the noun `muster` — and A11 must
    // read it as clean because the two rows carry DIFFERENT facts.
    const threaded = unitOf(SPINE, 'The muster is short, and the purse is why.');
    expect(subjects(armThread(threaded)), 'Thread rewards the shared noun')
      .toEqual(['carried at sentence 2']);
    const echo = armA11([
      { fact: 'walls', key: 'wall: kept', role: 'spine', mount: 'defense.posture' },
      { fact: 'muster', key: 'muster: short', role: 'modifier', mount: 'defense.posture' },
    ]);
    expect(echo.fails, 'and A11 says nothing, because the two rows are two FACTS').toEqual([]);
    // THE PAIRED POSITIVE, so the line above is A11 keying on `fact` and not A11 asleep: the
    // SAME two rows with one fact between them fail at once.
    const same = armA11([
      { fact: 'muster', key: 'wall: kept', role: 'spine', mount: 'defense.posture' },
      { fact: 'muster', key: 'muster: short', role: 'modifier', mount: 'defense.posture' },
    ]);
    expect(same.fails.map((f) => f.subject)).toEqual(['the fact already spines']);
  });
});

describe('⭐⭐ THE REFUTERS\' GROUNDS, AS REPORTED ARMS (SITTING §T.5)', () => {
  /** @param {string} text @returns {any} */
  const unitOf = (text) => ({
    id: 'DS-DEF-11 :: WALLED-STRAINED', blockId: 'DS-DEF-11', poolKey: 'WALLED-STRAINED',
    text, pieces: [],
  });
  /** @param {any} out @returns {string[]} */
  const subjects = (out) => [...out.reports, ...out.withheld].map((f) => f.subject);

  it('THE GROUND: the gate read 0 owned findings while the refuters failed 26 of 42', () => {
    // SITTING §T.5's measurement, made executable rather than remembered: the four arms below
    // are the classes the blind refuters convicted on and no owned arm carried. They are on
    // the ROSTER, which is what stops one of them being dropped without a red.
    for (const arm of ['Tail', 'Aspect', 'Restatement', 'Ambiguity']) {
      expect(COMPOSED_ARMS, `${arm} must be on the roster`).toContain(arm);
    }
  });

  it('⛔ TAIL — a qualification hung on the end, and a real second clause that is not', () => {
    expect(subjects(armTail(unitOf('The watch is paid out of the purse, at least for now.'))))
      .toEqual(['a qualification hung as a tail']);
    expect(armTail(unitOf('The watch is paid out of the purse, and the purse is thin.')).reports,
      'a comma clause that states a fact is not a tail').toEqual([]);
  });

  it('⛔ ASPECT — a forecast and a perfect aspect on a standing fact', () => {
    expect(subjects(armAspect(unitOf('The gate will never shut before dusk.'))))
      .toEqual(['a forecast on a standing fact']);
    expect(subjects(armAspect(unitOf('The watch has been paid out of the purse.'))))
      .toEqual(['a perfect aspect on a standing fact']);
    expect(armAspect(unitOf('The gate is shut at dusk by whoever is nearest.')).reports,
      'a present-tense standing fact is what the register is for').toEqual([]);
  });

  it('⛔ RESTATEMENT — one sentence whose two halves carry the same content words', () => {
    const out = armRestatement(unitOf('The muster roll is short, and the roll of the muster is short.'));
    expect(subjects(out)).toEqual(['a fact restated inside one sentence']);
    expect(out.reports[0].value, 'and it prints the overlap it measured').toContain('bp overlap');
    expect(armRestatement(unitOf('The muster roll is short, and the purse is why.')).reports,
      'a second clause that adds a fact is the thread, not a restatement').toEqual([]);
    // ⛔ AND IT IS NOT THE THREAD RULE INVERTED: the SAME pair across two SENTENCES is exactly
    // what Thread rewards, so the two arms must not be reading each other's evidence.
    expect(armRestatement(unitOf('The muster roll is short. The purse is why.')).reports).toEqual([]);
  });

  it('⛔ AMBIGUITY — WITHHELD, because the channel IS the ruling', () => {
    const out = armAmbiguity(unitOf('The north quarter stands without cover.'));
    expect(out.reports, 'this is not a REPORT: it is a question a refuter owes').toEqual([]);
    expect(out.withheld.map((f) => f.subject)).toEqual(['a reading that depends on the spine']);
    expect(armAmbiguity(unitOf('The north quarter stands behind a low wall.')).withheld).toEqual([]);
  });

  it('⛔ NONE OF THE FOUR GATES: every finding is REPORT or WITHHELD, never FAIL', () => {
    // Refuters default to FAIL when uncertain, so SITTING §T.5 recorded that "the count
    // overstates; the classes are real". An arm cut from an overstating count and gated on the
    // first day would refuse lawful prose, and a refused lawful face is a TRIM.
    const plants = [
      'The watch is paid out of the purse, at least for now.',
      'The gate will never shut before dusk.',
      'The muster roll is short, and the roll of the muster is short.',
      'The north quarter stands without cover.',
    ];
    for (const text of plants) {
      for (const arm of [armTail, armAspect, armRestatement, armAmbiguity]) {
        expect(arm(unitOf(text)).fails, `${text} must not FAIL`).toEqual([]);
      }
    }
  });

  it('THE RATE ON THE SHIPPED CORPUS, printed — the authoring debt the REWRITE inherits', () => {
    // The arms are landed to be run on wording sets that do not exist yet, so their rate on
    // TODAY's prose is the only reading available and it is a REPORT. It is asserted as a
    // BOUND rather than an exact figure: an arm firing on most of the corpus would be a
    // detector too loose to be worth having, and one firing on none would be untested.
    const tally = {
      Tail: 0, Aspect: 0, Restatement: 0, Ambiguity: 0,
    };
    for (const entry of corpus) {
      const unit = unitOf(entry.text);
      if (armTail(unit).reports.length) tally.Tail += 1;
      if (armAspect(unit).reports.length) tally.Aspect += 1;
      if (armRestatement(unit).reports.length) tally.Restatement += 1;
      if (armAmbiguity(unit).withheld.length) tally.Ambiguity += 1;
    }
    console.log(`\nSITTING §T.5's four arms on the shipped corpus (${corpus.length} variants)`
      + `\n  Tail ${tally.Tail} · Aspect ${tally.Aspect} · Restatement ${tally.Restatement}`
      + ` · Ambiguity ${tally.Ambiguity}\n`);
    for (const [arm, n] of Object.entries(tally)) {
      expect(n, `${arm} fires on more than half the corpus, which is a detector too loose to keep`)
        .toBeLessThan(corpus.length / 2);
    }
    // AND THE ONE THAT DOES FIRE IS NAMED, so a future cure that silenced it reds here.
    expect(tally.Aspect, 'the perfect aspect and the forecast are real in today\'s prose')
      .toBeGreaterThan(0);
  });
});

describe('A12 — the POSITION BUDGET, as a desk test', () => {
  /** Four rungs at one mount, each offering its own modifier. */
  function mountCorpus() {
    /** @type {Record<string, any>} */
    const pools = {};
    /** @type {Record<string, any>} */
    const poolMeta = {};
    for (let at = 0; at < 4; at += 1) {
      pools[`rung ${at}`] = [{ angle: 'ledger', slots: [], text: `Rung ${at} stands.` }];
      poolMeta[`rung ${at}`] = { role: 'spine', readsCount: 1 };
      pools[`mod ${at}`] = [{ angle: 'ledger', slots: [], text: `Modifier ${at} follows.` }];
      poolMeta[`mod ${at}`] = { role: 'modifier', relation: 'addition', attach: [`rung ${at}`] };
    }
    return { 'DS-FIX-2': { title: 'Mount', slots: [], pools, poolMeta } };
  }
  const rungs = [0, 1, 2, 3].map((at) => ({ spineKey: `rung ${at}`, candidates: [{ key: `mod ${at}` }] }));

  it('at most TWO rungs of one mount carry a modifier, and the rest render as bare spines', () => {
    const units = composeStateProseMount(mountCorpus(), 'DS-FIX-2', rungs, { seed: 'seed-1', leaves: FIXTURE_LEAVES });
    const bearing = units.filter((unit) => unit.pieces.some((piece) => piece.role === 'modifier'));
    expect(units).toHaveLength(4);
    expect(bearing).toHaveLength(2);
    expect(units.every((unit) => unit !== null)).toBe(true);
  });

  it('⛔ THE PLANT: raise the limit and four rungs bear, so the two is the BUDGET and not the data', () => {
    const units = composeStateProseMount(mountCorpus(), 'DS-FIX-2', rungs, {
      seed: 'seed-1', leaves: FIXTURE_LEAVES, limit: 4,
    });
    expect(units.filter((unit) => unit.pieces.some((piece) => piece.role === 'modifier'))).toHaveLength(4);
  });

  it('a pool seated at one rung is WITHDRAWN from the others at the same mount', () => {
    const shared = mountCorpus();
    shared['DS-FIX-2'].poolMeta['mod 0'].attach = ['rung 0', 'rung 1'];
    const units = composeStateProseMount(shared, 'DS-FIX-2', [
      { spineKey: 'rung 0', candidates: [{ key: 'mod 0' }] },
      { spineKey: 'rung 1', candidates: [{ key: 'mod 0' }] },
    ], { seed: 'seed-1', leaves: FIXTURE_LEAVES, limit: 4 });
    const seated = units.flatMap((unit) => unit.pieces.filter((piece) => piece.role === 'modifier').map((piece) => piece.key));
    expect(seated).toEqual(['mod 0']);
  });
});

describe('A13 — the PROVENANCE move, EXECUTABLE since the holder census landed (SEAM car 5b)', () => {
  const cited = {
    blockId: 'DS-FIX-1',
    poolKey: 'muster: long',
    text: 'The muster roll at {settlement} is long and current.',
    pieces: [{ role: 'spine', key: 'muster: long', text: 'The muster roll at {settlement} is long and current.' }],
  };

  it('PROVENANCE is a move of the grammar, classified by the shared classifier', () => {
    expect(Object.keys(MOVES)).toContain('PROVENANCE');
    expect(provenanceCount('The muster roll at {settlement} is long and current.')).toBe(1);
    expect(provenanceCount('The wall stands whole around the town.')).toBe(0);
  });

  it('a citation is COUNTED on the REPORT channel, per pool and per register', () => {
    const out = armA13(cited, { register: 'R1' });
    expect(out.reports.map((f) => f.subject)).toEqual(['citations in R1']);
    expect(out.reports[0].value).toBe('1');
  });

  it('⭐ THE COLUMN LANDED: every census row carries a `source`, and the arm is NOT-EXECUTABLE only without a reader', () => {
    // ⛔ THE ARM THIS REPLACES ASSERTED THE COLUMN'S ABSENCE, and SEAM car 5b falsified it.
    // Car 4c's precedent: an arm whose claim a later car falsifies is AMENDED at cause, never
    // left red and never deleted — the property that replaces it is stronger, because the
    // column is now asserted present on EVERY row rather than absent from all of them.
    const columns = new Set(census.rows.flatMap((row) => Object.keys(row)));
    expect([...columns].sort(), 'the census row carries the holder census\'s column').toContain('source');
    expect(census.rows.every((row) => typeof row.source === 'object' && row.source !== null),
      'and every one of the 708 rows carries it').toBe(true);
    expect(new Set(census.rows.map((r) => r.source.standing)),
      'from the register\'s own closed standing vocabulary')
      .toEqual(new Set(['LICENSED', 'OFFICE', 'SOURCE-UNRESOLVED']));
    // AND THE NOT-EXECUTABLE LIMB SURVIVES, because a CALLER may still bring no reader: the
    // arm refuses to license anything it cannot look up rather than passing by default.
    const out = armA13(cited, {});
    expect(out.fails).toEqual([]);
    expect(out.notExecutable.map((f) => f.subject)).toEqual(['(census source column)']);
  });

  it('the CLEAN control passes once a holder is licensed, and the two refusals are WITHHELD', () => {
    const licensed = armA13(cited, { sourceOf: () => ({ kind: 'muster', holder: 'the watch', standing: 'LICENSED' }) });
    expect(licensed.fails).toEqual([]);
    expect(licensed.withheld).toEqual([]);
    for (const standing of ['SOURCE-UNRESOLVED', 'OFFICE']) {
      const out = armA13(cited, { sourceOf: () => ({ kind: 'muster', holder: 'the watch', standing }) });
      expect(out.withheld.map((f) => f.subject)).toEqual(['a cited holder the census does not license']);
    }
    const noRow = armA13(cited, { sourceOf: () => null });
    expect(noRow.withheld.map((f) => f.subject)).toEqual(['a cited holder the census does not license']);
    const noInstitution = armA13(cited, { sourceOf: () => ({ kind: 'muster', holder: null, standing: 'INTERESTED' }) });
    expect(noInstitution.withheld.map((f) => f.subject)).toEqual(['a holder with no institution']);
  });

  it('⛔ THE INTERESTED-FACT PLANT: a citing face with no dm-only mark is a FAIL', () => {
    const source = () => ({ kind: 'treasury', holder: 'the counting hall', standing: 'INTERESTED' });
    expect(armA13(cited, { sourceOf: source }).fails.map((f) => f.subject))
      .toEqual(['an interested holder on the player face']);
    const marked = {
      ...cited,
      pieces: [{ ...cited.pieces[0], marks: ['dm-only'] }],
    };
    expect(armA13(marked, { sourceOf: source }).fails).toEqual([]);
    // ⛔ NO NEW MARK IS MINTED: `dm-only` is the mark the projector already emits and the
    // kernel already filters on, so the mark vocabulary gains nothing at this car.
    expect(corpus.some((entry) => entry.marks.includes('dm-only'))).toBe(true);
  });

  it('⭐ THE CITATION HABIT ON THE SHIPPED CORPUS, printed for the sitting\'s budget', () => {
    /** @type {Map<string, number>} */
    const byBlock = new Map();
    let citing = 0;
    for (const entry of corpus) {
      const count = provenanceCount(entry.text);
      if (count === 0) continue;
      citing += 1;
      byBlock.set(entry.block, (byBlock.get(entry.block) || 0) + count);
    }
    // ⭐⭐ THE EXECUTABLE VERDICTS, now that the `source` column exists (SEAM car 5b). Every
    // citing variant is walked as a one-piece composed unit through the SAME arm, with a
    // `sourceOf` built from the committed census.
    //
    // ⚠ THE HOLDER IS THE SHIPPED ROSTER'S KEEPER AND NOT THIS TOWN'S, AND THAT IS STATED
    // RATHER THAN GLOSSED. The corpus walk has no settlement, so `holderOf(kind, settlement)`
    // has nothing to resolve against; the register's own `holder` is null by construction. So
    // the reader names the institution the SHIPPED CATALOG offers for the kind, which is a real
    // institution of the game rather than a placeholder, and the town-resolved verdict is the
    // taste's (car 6). Without this, every licensed pool would read WITHHELD for want of a
    // holder and the tally would measure the walk's own blindness.
    const keeperOf = (kind) => Object.entries(INSTITUTION_SERVICES).find(([, services]) => Object
      .keys(services).some((name) => (HOLDER_RECORDS.find((r) => r.kind === kind)?.services || []).includes(name)))?.[0] ?? null;
    const sourceOf = (key) => {
      const row = censusByPool.get(key);
      if (!row?.source) return null;
      const { kind, kinds, standing } = row.source;
      return { kind, holder: kinds.length ? keeperOf(kinds[0]) : null, standing };
    };
    /** @type {Map<string, number>} */
    const verdicts = new Map();
    /** @type {Map<string, number>} */
    const byStanding = new Map();
    for (const entry of corpus) {
      if (provenanceCount(entry.text) === 0) continue;
      const key = `${entry.block} :: ${entry.pool}`;
      const unit = {
        blockId: entry.block,
        poolKey: entry.pool,
        text: entry.text,
        pieces: [{
          role: 'spine', key, text: entry.text, marks: entry.marks || [], slots: entry.slots || [],
        }],
      };
      const out = armA13(unit, { register: 'R1', sourceOf });
      const verdict = out.fails.length ? 'FAIL' : (out.withheld.length ? 'WITHHELD' : 'LICENSED');
      verdicts.set(verdict, (verdicts.get(verdict) || 0) + 1);
      const standing = sourceOf(key)?.standing ?? '(no census row)';
      byStanding.set(`${verdict} <- ${standing}`, (byStanding.get(`${verdict} <- ${standing}`) || 0) + 1);
    }
    console.log(`\nA13 · the CITATION habit before any budget is set`
      + `\n  variants naming a record holder: ${citing} of ${corpus.length}`
      + `\n  by block: ${[...byBlock.entries()].sort().map(([block, n]) => `${block} ${n}`).join(' · ')}`
      + `\n  EXECUTABLE VERDICTS (SEAM car 5b): `
      + `${[...verdicts].sort().map(([v, n]) => `${v} ${n}`).join(' · ')}`
      + `\n  by the pool's register standing: `
      + `${[...byStanding].sort().map(([k, n]) => `${k} ${n}`).join(' · ')}\n`);
    expect(citing).toBeGreaterThan(0);
    // ⛔ NON-VACUITY: the walk answered for every citing variant, and the arm is executable now
    // (no NOT-EXECUTABLE row can be reached with a reader in hand).
    expect([...verdicts.values()].reduce((a, b) => a + b, 0), 'every citing variant got a verdict').toBe(citing);
    expect(armA13({ ...cited, pieces: cited.pieces }, { sourceOf }).notExecutable,
      'and with a reader in hand the arm is executable').toEqual([]);
    // SHRINK-ONLY, AND THE CEILING FOLLOWED THE COUNT DOWN AT CAR 5c. It stood at 18 while
    // the PROVENANCE detector carried a generic reporting-verb limb; SITTING §R c-16 narrowed
    // the vocabulary to the twelve holder kinds and 11 of those 18 proved to name no holder at
    // all. A shrink-only ratchet left at 18 would silently re-admit them. The wave may cite
    // less; it may not quietly cite more before the sitting sets the budget the owner's
    // directive asks the bands for.
    expect(citing).toBeLessThanOrEqual(7);
  });

  // ── A13's FAIL LIMB, ON A REAL TOWN (SITTING §R c-22; the seam fold's P8) ────────────
  //
  // The fold found A13's FAIL limb structurally unreachable: the gate asserts the REGISTER's
  // standing vocabulary is the closed set {LICENSED, OFFICE, SOURCE-UNRESOLVED}, every one of
  // which `continue`s before FAIL, and the only plant supplying `INTERESTED` was a synthetic.
  // The register's vocabulary is still closed and still correct — a register knows no town.
  // What changed at car 5c is that the TOWN path can now mint INTERESTED from a typed birth
  // fact, so the limb is reachable on real input and this arm reaches it with one.
  //
  // ⚠ THE TOWN AND THE VARIANT ARE BOTH NAMED, AND BOTH ARE SHIPPED. The town is a rateGrid
  // spec quoted with its seed; the variant is a real citing variant of the real corpus whose
  // census row resolves to the TREASURY — a state organ. 17 of the 768 RATE towns put this
  // exact row into INTERESTED, so the arm sits on a measured population and not on a
  // coincidence.
  const CAPTURED_TREASURY_TOWN = Object.freeze({
    config: {
      settType: 'town',
      tradeRouteAccess: 'isolated',
      monsterThreat: 'random_threat',
      culture: 'latin',
      terrainOverride: 'hills',
    },
    // rate-9-2 -> rate-11-9 on 2026-09-30, with tests/fixtures/tasteTowns.js INTERESTED_TOWNS: the
    // same-seed shift left rate-9-2's Town hall without a tax service (urban band, ODQ §934.86).
    // rate-11-9 -> rate-93-0 on 2026-11-06 (LANDING-7 lane G), with INTERESTED_TOWNS again and by
    // identity with its cause: the X-46 train's compose 1264a8152 moved rate-11-9 out of capture
    // (criminalCaptureState 'none'). Scanned at the landing tip in rateGrid's own order, taken with
    // the grid's own config: 2 of the 128 town cells hold every captured precondition (rate-93-0 at
    // index 372, rate-135-1); rate-93-0 is the first. The assertions are unchanged.
    // rate-93-0 / soak1k-9 -> rate-69-0 on 2026-11-07 (REVIEW-INTAKE-LAND), by identity with its
    // cause: the two 2026-11-06 re-keys (this arm to soak1k-9 by "a proxy is not a provider", and
    // to rate-93-0 by the X-46 compose) met at the merge onto rung 1's tip; the same scan in
    // rateGrid's order at the merged tip names rate-69-0 (index 276) first of three (rate-93-0,
    // rate-135-1). The arm returns to the grid shape. The assertions are unchanged.
    // rate-69-0 -> rate-105-2 on 2026-11-08 (ALLEGIANCE-CAR2), with INTERESTED_TOWNS and by identity with its cause: the
    // capture state is derived from the ruling three's agents (J-13), and rate-69-0's strengths-only hall reads
    // 'equilibrium'. The same scan at the car's tip names rate-105-2 (index 422) first of two (rate-165-1). The assertions
    // are unchanged.
    // rate-105-2 -> rate-33-1 on 2026-11-13 (STYLE-2-MERGE point 46, the COHERENCE-POWERS merge 6aeaa4154; the chair's ruling on
    // STOP 46c), with INTERESTED_TOWNS and by identity with its cause: under the dual hat rate-105-2's seat is held by Supriya
    // Prasad, the senior guild master (Merchant guilds (3-8)), no agent, so its hall reads 'equilibrium' (at 3575cf061: Bhavana
    // Khanna, the mayor, a Thieves' Guild agent via the office). The rule: the first rateGrid town cell captured at birth, in the
    // grid's own order: rate-33-1 (index 133). k of n: 2 of 3 (rate-69-0 too; rate-135-2 reads the treasury LICENSED). The
    // assertions are unchanged.
    seed: 'rate-33-1',
  });

  it('⭐⭐ THE FAIL LIMB IS REACHABLE ON REAL INPUT: a citing variant whose holder this town has captured', () => {
    const town = generateSettlementPipeline(
      CAPTURED_TREASURY_TOWN.config, null, { seed: CAPTURED_TREASURY_TOWN.seed, customContent: {} },
    );
    expect(capturedRulingStructure(town).criminal, 'the named town\'s ruling structure is corrupted').toBe('corrupted');
    // A REAL SHIPPED CITING VARIANT, found in the corpus rather than written here.
    const entry = corpus.find((row) => row.block === 'DS-GEN-11'
      && row.pool === 'viable: true: the arithmetic closes'
      && provenanceCount(row.text) > 0);
    expect(entry, 'the shipped corpus must still carry this citing variant').toBeTruthy();
    const key = `${entry.block} :: ${entry.pool}`;
    const censusRow = censusByPool.get(key);
    expect(censusRow.source.kinds, 'and its holder is the treasury').toEqual(['treasury']);
    expect(censusRow.source.stateOrgan, 'which is one of the state\'s own organs').toBe(true);
    const resolved = sourceOfForTown(censusRow, town);
    expect(resolved.standing, 'so on THIS town the holder is an interested party').toBe('INTERESTED');
    expect(resolved.holder).toBe('Town hall');
    expect(resolved.marks.join(' | ')).toMatch(/captured-at-birth/);
    const sourceOf = () => resolved;
    const unitOf = (marks) => ({
      blockId: entry.block,
      poolKey: entry.pool,
      text: entry.text,
      pieces: [{
        role: 'spine', key, text: entry.text, marks, slots: entry.slots || [],
      }],
    });
    // ⛔ THE FAIL, on real input and with no synthetic standing anywhere in the call.
    const player = armA13(unitOf(entry.marks || []), { register: 'R1', sourceOf });
    expect(player.fails.map((f) => f.subject)).toEqual(['an interested holder on the player face']);
    // AND THE DM FACE, which is the licensed way to state the same fact (SITTING §Q.3).
    const dm = armA13(unitOf([...(entry.marks || []), 'dm-only']), { register: 'R1', sourceOf });
    expect(dm.fails).toEqual([]);
    // ⛔ NON-VACUITY: the SAME variant and the SAME arm on a town whose ruling structure is
    // NOT captured does not fail, so the FAIL is the town's fact and not the arm's habit.
    const clean = generateSettlementPipeline(
      { settType: 'town', tradeRouteAccess: 'random_trade', monsterThreat: 'random_threat', culture: 'arabic', terrainOverride: 'riverside' },
      null, { seed: 'rate-3-0', customContent: {} },
    );
    expect(capturedRulingStructure(clean).captured).toBe(false);
    const cleanSource = sourceOfForTown(censusRow, clean);
    expect(cleanSource.standing).not.toBe('INTERESTED');
    expect(armA13(unitOf(entry.marks || []), { register: 'R1', sourceOf: () => cleanSource }).fails).toEqual([]);
  });
});

describe('C7 — cross-block sibling agreement on a page-set', () => {
  const pageSet = (a, b) => [
    { blockId: 'DS-DEF-1', poolKey: 'p', text: a, pieces: [] },
    { blockId: 'DS-ECO-1', poolKey: 'q', text: b, pieces: [] },
  ];

  it('⛔ PLANT 1 — a true cross-block band conflict is convicted', () => {
    const out = armC7(pageSet('A few households remain in the lower town.', 'Many hundreds of households pay the toll.'));
    expect(out.reports.map((f) => f.subject)).toEqual(['two blocks band one noun differently']);
    expect(out.reports[0].value).toMatch(/^households/);
  });

  it('⛔ PLANT 2 — an innocent cross-block pair passes', () => {
    const out = armC7(pageSet('A few households remain in the lower town.', 'Dozens of carts cross the bridge each week.'));
    expect(out.reports).toEqual([]);
    expect(out.fails, 'the channel is REPORT before FAIL').toEqual([]);
  });

  it('two units of ONE block are C5\'s and the position budget\'s, not this arm\'s', () => {
    const out = armC7([
      { blockId: 'DS-DEF-1', poolKey: 'p', text: 'A few households remain.', pieces: [] },
      { blockId: 'DS-DEF-1', poolKey: 'q', text: 'Many hundreds of households remain.', pieces: [] },
    ]);
    expect(out.reports).toEqual([]);
    expect(out.notExecutable.map((f) => f.subject)).toEqual(['(blocks)']);
  });
});

describe('composedOrderIdOf — LEVEL1 union LEVEL2, and the share outside both', () => {
  it('LEVEL1 answers first, LEVEL2 second, and neither is the third answer', () => {
    expect(composedOrderIdOf(['PRESENT'])).toEqual({ id: 'V1', level: 1 });
    expect(composedOrderIdOf(['PRESENT', 'CONSEQUENCE'])).toEqual({ id: 'V2', level: 1 });
    expect(composedOrderIdOf(['PRESENT', 'ABSENCE'])).toEqual({ id: 'V3|V8', level: 1 });
    expect(composedOrderIdOf(['GEOGRAPHY', 'CONSEQUENCE', 'TRADITION'])).toEqual({ id: 'E3', level: 2 });
    expect(composedOrderIdOf(['PRESENT', 'PROVENANCE'])).toEqual({ id: '', level: 0 });
    // ⛔ THE OVERLAP IS NAMED: E5 is INSTITUTION -> PRESENT, which is V5 exactly, and a single
    // composed unit realising it is a LEVEL-1 grammar rather than a tab order.
    expect(LEVEL2_ORDERS.E5.join()).toBe(LEVEL1_ORDERS.V5.order.join());
    expect(composedOrderIdOf(['INSTITUTION', 'PRESENT'])).toEqual({ id: 'V5', level: 1 });
  });

  it('the composed order is derived from the PIECES and not from the arranged string', () => {
    const unit = {
      blockId: 'DS-FIX-1',
      poolKey: 'a',
      text: 'The stores are short, and the bill falls on the households.',
      pieces: [
        { role: 'spine', key: 'a', text: 'The stores are short.' },
        { role: 'modifier', key: 'b', text: 'the bill falls on the households' },
      ],
    };
    expect(composedOrderOf(unit)).toEqual({ moves: ['PRESENT', 'CONSEQUENCE'], id: 'V2', level: 1 });
  });

  it('⭐ THE SHARE OUTSIDE BOTH SETS, printed at the shipped corpus as car 6\'s baseline', () => {
    let outside = 0;
    /** @type {Map<string, number>} */
    const byId = new Map();
    for (const entry of corpus) {
      const read = composedOrderOf({
        blockId: entry.block, poolKey: entry.pool, text: entry.text, pieces: [{ role: 'spine', key: entry.pool, text: entry.text }],
      });
      if (read.level === 0) outside += 1;
      byId.set(read.id || '(outside)', (byId.get(read.id || '(outside)') || 0) + 1);
    }
    const shareBp = Math.round((outside * 10000) / corpus.length);
    console.log(`\ncomposedOrderIdOf · ${corpus.length} shipped variants as one-piece composed units`
      + `\n  outside LEVEL1 union LEVEL2: ${outside} (${shareBp} basis points)`
      + `\n  ${[...byId.entries()].sort((a, b) => b[1] - a[1]).map(([id, n]) => `${id} ${n}`).join(' · ')}\n`);
    expect(outside).toBeGreaterThan(0);
    expect(outside).toBeLessThan(corpus.length);
  });
});

describe('THE COMPOSED WALK — the exhaustive block re-walk, and the sampled walk with its sha', () => {
  const ground = withEntryContext(GROUND, { siblings: [{ id: 'sib', text: 'The bridge is down.' }] });

  it('⛔ A MODIFIER LANDING RE-WALKS ITS BLOCK EXHAUSTIVELY, never a sample', () => {
    const units = corpus.filter((entry) => entry.block === 'DS-DEF-11').map(unitOfEntry);
    expect(units.length, 'DS-DEF-11 is the block ARCH works its walls example on').toBeGreaterThan(10);
    const walked = reWalkBlock(units, ground, { landing: 'walls: kept' });
    expect(walked.walked).toBe(units.length);
    expect(walked.verdicts.FAIL + walked.verdicts.WITHHELD + walked.verdicts.PASS).toBe(units.length);
    console.log(`\nTHE BLOCK RE-WALK · DS-DEF-11 at a modifier landing`
      + `\n  units walked ${walked.walked}   FAIL ${walked.verdicts.FAIL}`
      + `  WITHHELD ${walked.verdicts.WITHHELD}   PASS ${walked.verdicts.PASS}\n`);
    // NOT-EXECUTABLE rather than a green on an empty block: an empty re-walk may never read
    // as "the landing broke nothing".
    const empty = reWalkBlock([], ground, { landing: 'walls: kept' });
    expect(empty.walked).toBe(0);
    expect(empty.findings.notExecutable.map((f) => f.arm)).toEqual(['block-re-walk']);
  });

  // ⛔ THE DRIVER'S OWN OPTIONS REACH THE ARMS (the seam fold's 4b; SITTING §R cure 2). Until
  // car 5c `reWalkBlock` called `walkComposed(unit, ground)` with no third argument, so A3
  // read `options.siblingKeys` as `[]` and FAILED 'no sibling names the alternative' on every
  // contrast-carrying unit of a re-walked block — findings manufactured by the harness, not
  // by the corpus. DS-DEF-11 carries no contrast shape, which is the only reason it was
  // latent; this fixture carries one on purpose, so the defect cannot go latent again.
  const CONTRAST_BLOCK = Object.freeze([
    {
      blockId: 'DS-FIX-9',
      poolKey: 'readiness: thin',
      text: 'The town turns out its own people rather than paying a garrison.',
      pieces: [{ role: 'spine', key: 'readiness: thin', text: 'The town turns out its own people rather than paying a garrison.' }],
    },
    {
      blockId: 'DS-FIX-9',
      poolKey: 'readiness: paid garrison',
      text: 'The gate is held by a paid garrison the town does not muster itself.',
      pieces: [{ role: 'spine', key: 'readiness: paid garrison', text: 'The gate is held by a paid garrison the town does not muster itself.' }],
    },
  ]);

  it('⭐ a block carrying a CONTRAST re-walks WITHOUT a manufactured A3 fail, because the options reach the arm', () => {
    const walked = reWalkBlock(CONTRAST_BLOCK, ground, {
      landing: 'garrison: paid',
      siblingKeys: ['readiness: paid garrison', 'readiness: thin'],
    });
    const a3 = (list) => list.filter((f) => f.arm === 'A3');
    expect(walked.walked).toBe(2);
    // THE LINE THE PLANT REDS. Remove the `options` third argument from `reWalkBlock`'s call
    // to `walkComposed` and A3 sees no sibling set at all: this REPORT becomes a
    // NOT-EXECUTABLE row and the next assertion's empty FAIL list is the only survivor.
    expect(a3(walked.findings.reports).map((f) => f.subject)).toEqual(['licensed by a sibling key']);
    expect(a3(walked.findings.fails), 'no A3 fail may be manufactured by the driver').toEqual([]);
    // The second unit carries no contrast shape at all, so its A3 row is the arm's OTHER
    // not-executable limb. What must NOT appear here is '(sibling keys)': the set was supplied.
    expect(a3(walked.findings.notExecutable).map((f) => f.subject)).toEqual(['(contrast shape)']);
  });

  it('⛔ AND A CALLER THAT BRINGS NO SIBLING SET GETS NOT-EXECUTABLE, never a FAIL', () => {
    // An ABSENT sibling set is an input nobody supplied; an EMPTY one is a fact about the
    // block. A3 answers differently to each, which is what stops the honest FAIL below from
    // ever being reachable by accident.
    const blind = reWalkBlock(CONTRAST_BLOCK, ground, { landing: 'garrison: paid' });
    const a3Blind = blind.findings.notExecutable.filter((f) => f.arm === 'A3');
    expect(a3Blind.map((f) => f.subject).sort()).toEqual(['(contrast shape)', '(sibling keys)']);
    expect(blind.findings.fails.filter((f) => f.arm === 'A3')).toEqual([]);
    // THE HONEST FAIL SURVIVES, and it is reached only by supplying the empty set on purpose.
    const declared = reWalkBlock(CONTRAST_BLOCK, ground, { landing: 'garrison: paid', siblingKeys: [] });
    expect(declared.findings.fails.filter((f) => f.arm === 'A3').map((f) => f.subject))
      .toEqual(['no sibling names the alternative']);
  });

  it('the SAMPLE is a deterministic stride over the sorted addresses, reproducible from N alone', () => {
    const units = corpus.map((entry) => ({
      blockId: entry.block, poolKey: entry.pool, id: entry.id, text: entry.text, pieces: [],
    }));
    const once = sampleOf(units, 120);
    const twice = sampleOf([...units].reverse(), 120);
    expect(once.addresses).toEqual(twice.addresses);
    expect(once.n).toBe(120);
    expect(once.total).toBe(corpus.length);
    expect(sampleOf(units, 0).addresses).toEqual([]);
    expect(sampleOf(units, corpus.length * 2).n).toBe(corpus.length);
  });

  it('⭐ THE SAMPLED COMPOSED WALK at a PLACEHOLDER N, with its cost and its sha printed', () => {
    // N IS SET AT CAR 6 from the measured per-entry cost, so this run prints the cost at a
    // placeholder rather than pinning a number the taste has not yet earned.
    const placeholderN = 200;
    const units = corpus.map(unitOfEntry);
    const sample = sampleOf(units, placeholderN);
    const sha = createHash('sha256').update(sample.addresses.join('\n')).digest('hex');
    const started = Date.now();
    /** @type {Record<string, number>} */
    const verdicts = { FAIL: 0, WITHHELD: 0, PASS: 0 };
    for (const unit of sample.picked) verdicts[composedVerdictOf(walkComposed(unit, ground))] += 1;
    const elapsed = Date.now() - started;
    const perUnitMicros = Math.round((elapsed * 1000) / Math.max(1, sample.n));
    console.log(`\nTHE SAMPLED COMPOSED WALK · N is a PLACEHOLDER until car 6 sets it`
      + `\n  N ${sample.n} of ${sample.total}   sample sha ${sha}`
      + `\n  FAIL ${verdicts.FAIL}   WITHHELD ${verdicts.WITHHELD}   PASS ${verdicts.PASS}`
      + `\n  cost ${elapsed} ms for the sample, about ${perUnitMicros} microseconds per unit;`
      + ` the whole corpus at this rate is about ${Math.round((perUnitMicros * corpus.length) / 1000)} ms\n`);
    expect(sample.n).toBe(placeholderN);
    expect(sha).toHaveLength(64);
    expect(verdicts.FAIL + verdicts.WITHHELD + verdicts.PASS).toBe(placeholderN);
  });
});
