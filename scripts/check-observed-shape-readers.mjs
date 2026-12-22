#!/usr/bin/env node
/**
 * check-observed-shape-readers.mjs — THE READER-WITH-NO-WRITER RATCHET.
 *
 * THE CLASS. A reader asks a record for a key NO WRITER EVER PRODUCES. Because
 * the read is defensively guarded (`x?.id`, `String(x.foo || '')`,
 * `containers.find(r => Array.isArray(r.exports))`), it does not throw — it
 * degrades to a default, and the arm behind it is structurally dead forever.
 * Nothing reds. Three were found by accident in one week
 * (TCD-1 `.id` on a RulingFaction, TCD-2 `exports` on economicState/economy/
 * trade, TCD-3 `satellite.foundingTier`), plus the recorded
 * `faction-key-defect-class`. Nobody knew how many more there were. This is the
 * machinery that answers that question and keeps answering it.
 *
 * HOW IT DECIDES. Two halves, both derived, neither transcribed:
 *   scripts/lib/observed-shape-corpus.mjs  EXECUTES the real producers across a
 *     multi-seed corpus and histograms the keys each record shape ACTUALLY
 *     carries. Types are not consulted: they were wrong or silent on all three.
 *   scripts/lib/legacy-reader-shape-scan.mjs   THE GATE AUTHORITY (schema 4).
 *     The governed, byte-frozen heuristic detector: it grounds each receiver by
 *     a name prior over the observed shape set and reports reads whose key
 *     appears in NO run. Fast, total, and it terminates on every tree.
 *   scripts/lib/reader-shape-scan.mjs      THE TARGETED EXACT INSTRUMENT.
 *     Resolves each property read to the exact executed origin its receiver
 *     holds. Reachable only through `--scan-only --scan-mode=exact-origin`,
 *     because full-tree exact resolution walls (CR-OSR-FREEZE-1).
 *
 * ⚠ UNION, NEVER INTERSECTION. A key present in ANY seed is written. Only a key
 * present in NO seed is a finding. Situational keys (`modifier`, `isGoverning`,
 * `modifiers`, `legitimacyCrisis`) appear in some seeds only; treating absence
 * in one run as evidence would flood the report and get this turned off.
 *
 * SHRINK-ONLY, AND CONTENT-ADDRESSED. The estate has pre-existing violations
 * beyond the three, and fixing them is a separate wave. The frozen inventory is
 * a per-file, PER-FINDING-IDENTITY ceiling.
 *
 * ⚠⚠ WHY IDENTITIES AND NOT COUNTS. The first spelling froze one NUMBER per
 * file, and a number cannot tell a defect from its neighbour. A verifier drove
 * it live on `src/domain/rulingPower.js` (ceiling 10): remove one real finding,
 * add a different one, and the count is unchanged — so a FRESH reader-without-a-
 * writer lands GREEN behind a ratchet that reports nothing. A per-file count is
 * blind to IDENTITY SWAP by construction. The inventory therefore freezes the
 * finding IDENTITY — under the governed leaf schemas, `<key> on <shape>` with its multiplicity.
 * A NEW identity in an already-listed file has ceiling 0 and REDS even when the
 * file's TOTAL does not move, exactly as a new file does.
 *
 * ⚠ THE IDENTITY DELIBERATELY EXCLUDES THE LINE NUMBER. Lines churn on every
 * unrelated edit above them; a line-keyed baseline would red on whitespace and
 * be deleted within a week.
 *
 * A file over any ordinary ceiling fails, a file with no row has ceiling 0, and a
 * fixed site is banked by LOWERING or DELETING its identity row. Only the governed
 * reasoned write may raise a tagged explained-writer ceiling; never hand-raise one.
 *
 * USAGE
 *   node scripts/check-observed-shape-readers.mjs            gate (exit 1 on growth)
 *   node scripts/check-observed-shape-readers.mjs --report   list every finding
 *   node scripts/check-observed-shape-readers.mjs --write    re-freeze (deliberate)
 *   node scripts/check-observed-shape-readers.mjs --scan-only
 *     --scan-mode=legacy-leaf --json=<external-p>
 *                        write the governed HEURISTIC artifact (the live detector
 *                        leg; executes the corpus fresh)
 *   node scripts/check-observed-shape-readers.mjs --scan-only --json=<external-p>
 *                        write a TARGETED exact governed artifact
 *   node scripts/check-observed-shape-readers.mjs --scan-only
 *     --scan-mode=legacy-leaf --corpus-artifact=<exact-p> --json=<external-p>
 *                        pin both legs to ONE executed corpus (optional)
 *   node scripts/check-observed-shape-readers.mjs --scan-only --json=<external-p>
 *     --progress 2> <external-progress.jsonl>     emit durable JSONL read progress
 * Artifact outputs are always outside the repository and never overwrite.
 * OSR_SUBJECT_SHA/OSR_SCANNER_SHA are accepted only for immutable Git-less
 * historical archives; authoritative current scans bind directly to clean HEAD.
 */
import { execFileSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import {
  closeSync, constants, existsSync, fsyncSync, lstatSync, openSync, readFileSync,
  readdirSync, renameSync, statSync, unlinkSync, writeFileSync,
} from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join, relative, resolve } from 'node:path';
import { buildObservedCorpus } from './lib/observed-shape-corpus.mjs';
import {
  assertBaselineRow,
  BASELINE_SCHEMA,
  MIN_ROWS,
  ORIGIN_MIN_ROWS,
  RETIRED_BANKED_EXPLAINED_WRITER_BASELINE_SCHEMA,
  RETIRED_CORPUS_COVERAGE_BASELINE_SCHEMA,
  RETIRED_EPOCH_DARK_CORPUS_BASELINE_SCHEMA,
  RETIRED_PROSE_REGEN_BASELINE_SCHEMA,
  RETIRED_TREASURY_ADMISSION_BASELINE_SCHEMA,
  RETIRED_GENESIS_TIES_BASELINE_SCHEMA,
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
  RETIRED_FILTERED_LEAF_BASELINE_SCHEMA,
  RETIRED_SURFACE_FILTERED_LEAF_BASELINE_SCHEMA,
  RETIRED_UNFILTERED_LEAF_BASELINE_SCHEMA,
  validateSchema49Baseline,
} from './lib/observed-shape-baseline.mjs';
import {
  parseExactFlags,
  planExternalArtifactOutputs,
  publishJsonExclusive,
} from './lib/governed-artifact-io.mjs';
import {
  artifactBaselineSchemaOf,
  artifactIdentityOf,
  artifactInventoryOf,
  assertHealthyScanProvenance,
  canonicalJson,
  createScanArtifact,
  digestOf,
  fileManifestFromEntries,
  fileManifestOf,
  governedLegacyAlgorithmOf,
  scanSentinelOf,
  validateScanArtifact,
} from './lib/observed-shape-governance.mjs';
import { scanReaders as scanLegacyReaders } from './lib/legacy-reader-shape-scan.mjs';
import { scanReaders } from './lib/reader-shape-scan.mjs';
import { declaredBankOf, validateMigrationBundle } from './migrate-observed-shape-readers.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE = join(ROOT, 'scripts/.observed-shape-readers-baseline.json');

/**
 * 1 = one COUNT per file (retired: blind to identity swap).
 * 2 = per leaf-name identity, ungoverned envelope (the migration predecessor).
 * 3 = per path-qualified executed origin identity (RETIRED — see below).
 * 4 = per leaf-name identity in the GOVERNED envelope, RAW detector output (RETIRED).
 * 5 = the same identity narrowed by M6 + M8/M9 alone (RETIRED).
 * 6 = the same identity narrowed by M6, M11, M12 and clear-outright M8/M9 (retired).
 * 7 = schema 6's numeric set with M8/M9 rows re-admitted and tagged (RETIRED).
 * 8 = the same banked topology law after AO-0's opt-in scalar second consumer (RETIRED).
 * 9 = schema 8's topology and tag law re-governed to the landed post-EP-1 inputs,
 *     with the M8/M9 bank grown by the four declared eventLog identities (RETIRED).
 * 10 = schema 9's topology, tag law and eight-identity bank UNCHANGED, re-governed
 *     to two regenerated subject-but-unscanned prose leaves and one added
 *     package.json lint-staged binding (RETIRED).
 * 11 = schema 10's topology re-governed to a detector that genuinely changed, with the
 *     bank grown by the ninth identity (RETIRED).
 * 12-16 = verdict-only rungs: genesis ties, a dead dependency, the widened clause 4,
 *     the churn rule's stable-core guard, the door's companion gate. Each moves the
 *     instrument and NO row (RETIRED).
 * 17 = the stress-loaded corpus topology pass; the first rung since 8 to clear rows,
 *     twelve of them, by making a gated writer observable (RETIRED).
 * 18 = schema 17 re-governed so the receipt's SUBJECT COMMIT lies inside the lineage
 *     that carries the register. Moves no row (RETIRED).
 * 19 = schema 18's topology and tag law re-governed to a declared M8/M9 bank of EIGHT:
 *     `factions on locks` is RETIRED because the owner's 2026-09-17 order deleted its
 *     writer. Absorbs the six-row estate shrink the same deletion caused (RETIRED).
 * 20 = schema 19's topology and tag law UNCHANGED, re-governed to a `--write` that refuses
 *     to freeze a bank its hand-owned twins do not already state (`assertBankTwins`: the
 *     walker's literal module on every write, the rung's declared post-bank on a
 *     migration write). Moves no row (RETIRED).
 * 21 = schema 20's topology, tag law and declared roster UNCHANGED, re-governed to a
 *     register that ADMITS THE THREE ROWS of DS-REL-1's list assembler — the reads of
 *     `neighbourNetwork`, `interSettlementRelationships` and `crossSettlementConflicts`
 *     that light `relationships.network` in the paid PDF. Three NEW rows in one new file,
 *     one of them a DECLARED identity, so it is the first rung to GROW the bank
 *     (60/39 -> 61/40) and the fence's first real exercise (RETIRED).
 * 22 = schema 21's topology, tag law and declared roster UNCHANGED, re-governed to a
 *     register that FOLLOWS that same assembler DOWN A LAYER. ODQ §934.16: a domain-side
 *     reader of the relationship keys is a governed register migration, so the assembler
 *     moved to `src/domain/display/stateProse/` and its `neighbourNetwork` and
 *     `interSettlementRelationships` rows moved with it; ODQ §934.18 then made the printed
 *     Relationships block derive its engagements too, retiring the LAST read of
 *     `crossSettlementConflicts` in the estate. TWO rows move address, TWO are deleted, and
 *     NO row is added anywhere. The identity `crossSettlementConflicts on settlement`
 *     reaches ZERO addresses. The bank does not move (61/40): the declared identity changes
 *     address and not count (RETIRED).
 * 23 = schema 22's topology and tag law re-governed to a register that ADMITS THE EDIT MODE'S
 *     SAVE-TIME READERS. Four rows land at two identities the GENERATION corpus can never
 *     observe a writer for — `kind on settlement` (the phantom counterparty's discriminant,
 *     minted by `mintPhantom` onto the record that IS the save blob) and `decrees on
 *     settlement` (the decree registry, assigned by `commitRegistry` in the store) — and BOTH
 *     are DECLARED, which makes this the first rung since 11 to grow the roster and the first
 *     ever to grow it by two. Declaring by IDENTITY also tags the ONE ordinary
 *     `decrees on settlement` row the estate already carried at `src/domain/ai/personaSlicer.js`,
 *     so the bank goes 61/40 -> 69/45 across a roster of TEN (RETIRED).
 * 24 = schema 23's topology, tag law and ten-identity roster UNCHANGED, re-governed to a register
 *     that ADMITS THE URBAN BAND'S CORPUS RE-DEAL (ODQ §934.86 and its addendum 2). The same-seed
 *     shift re-dealt the AO-0 corpus's year, so the heuristic observes shapes it bound differently
 *     before — the institution-flags `inst`, the undercity's `facets`, a partial `originContext` —
 *     and 53 ordinary rows land against them (name collisions with same-named records, and keys
 *     written only on branches this year does not reach), each admitted under the review's note.
 *     One row shrinks; nothing is declared; the bank holds at 69/45 (RETIRED).
 * 25 = schema 24's topology, tag law, ten-identity roster and register ALL UNCHANGED, re-governed
 *     to THE 2026-10 ADVISORY LOCKFILE BUMP (the chair's ruling of 2026-10-23, under the schema-13
 *     precedent TE-MINT-1): `package-lock.json` moves dompurify 3.4.12 -> 3.4.17 and fflate
 *     0.8.2 -> 0.8.3 past the advisories that turned CI's `npm audit` red, and `package.json` stays
 *     byte-identical. Verdict-only like 13: it moves NO row (RETIRED).
 * 26 = schema 25's topology, tag law and ten-identity roster UNCHANGED, re-governed to THE FED
 *     WORLD (the chair's ruling (i) on lane OSR-RUNG's STOP, 2026-11-03, ODQ §934.104): the corpus
 *     builder gains a famine TOPOLOGY pass (configs 1–3, roots only) that brings the thinned
 *     `issues` shape back over MIN_ROWS, and the register ADMITS 22 ordinary rows in 17 files the
 *     self-feeding worlds of FOOD-1/FOOD-2 no longer resolve (tier drift, depletion,
 *     `resourceHistory`, the tier proposal's payload, a betrayal's former sponsor). Four rows go
 *     and two shrink; nothing is declared; the bank holds at 69/45 (RETIRED).
 * 27 = schema 26's topology and tag law, re-governed to THE RUNG-1 WINDOW (the chair's rulings
 *     on lane LANDING-2b's STOP, 2026-11-04): the shape-family theta 0.80 -> 0.76 (the crisis
 *     car's `cast` dropped `stressors` off its siblings at 0.7778), a corpus TOPOLOGY pass
 *     (famine + the forced Underground network, 40 roots) that brings the eroded `facets` and
 *     `issues` shapes back, THREE declarations (the crisis cast's temporary person: `temporary`,
 *     `temporaryKind`, `crisisIds on npcs`; the roster 10 -> 13), and the window's ordinary rows
 *     admitted with attribution (RETIRED).
 * 28 = schema 27's topology, tag law, thirteen-identity roster and register ALL UNCHANGED,
 *     re-governed to THE TIER-CHANGE COVERAGE PASS (the chair's corpus-coverage ruling of
 *     2026-11-06, the militia precedent): R-B1 (2168ffdba, the promotion window reads the stamp
 *     cut) left producer 2's pulse no tier candidate, so the corpus builder gains producer 2b
 *     (its own one-save pulse over `osr-tier-14`, a town generated over the city cut; a bounded
 *     view of its tier candidates, roots only) and the seven eroded identities are observed again.
 *     Verdict-only like 25: it moves NO row (RETIRED).
 * 29 = schema 28's topology, tag law, corpus and register, re-governed to THE MIGRATION-DIRECTION
 *     DECLARATION (the chair's ruling of 2026-11-07 03:55 UTC, ODQ §934.105, on lane WIRING-W0):
 *     ONE declaration of the fifth class, `migrationDirection on config` (writer
 *     generators/steps/stressConfirmPass.js; no corpus world draws a `mass_migration`, so the
 *     projection's writer never runs in the corpus); the roster 13 -> 14, the bank 76/50 -> 77/51,
 *     and the one new row (src/domain/migrationDirection.js x1) admitted TAGGED (RETIRED).
 * 30 = schema 29's topology, tag law, roster and corpus definition, re-governed to THE PEOPLE CAR'S
 *     CAST (the owner's charter, ODQ §934.105; lane PEOPLE-1 CAST, 2026-11-07): one face per
 *     face-bearing house, house-keyed ids, `institution`/`title`/`memberships`, a rank-placed
 *     `importance`; the corpus's year over the new cast admits 19 ordinary rows with
 *     attribution and 0 go; nothing declared, the bank 77/51 (RETIRED).
 * 31 = schema 30's topology, tag law, roster and corpus definition, re-governed to THE PEOPLE CAR'S
 *     LANDING (ODQ §934.105; the landing seat PEOPLE-LAND, 2026-11-07): the NPC grouping and the
 *     per-NPC faction fields leave the record at the v2 boundary (M-2, M-7). A NEW GENESIS from a
 *     restored consistent schema-30 predecessor (8dd30106b's bytes; MERGE-234's textual merge at
 *     c7d552370 fails the history walk). 90 new rows ADMITTED with attribution by lane cause, 9 go,
 *     2 decrease; the migration's v1 reads one review class; nothing declared, the bank 77/51
 *     (RETIRED).
 * 32 = schema 31's topology, tag law, roster and corpus definition, re-governed to MERGE-CAR: the
 *     people car merged into the integration branch over the rung-2 landing (the chair's brief,
 *     2026-11-08): the car's genesis at 31 STANDS and the integration side's schema-30 reads (R2's
 *     census readers) are admitted by cause. 15 new rows ADMITTED with attribution, 12 go; nothing
 *     declared, the bank 76/50 (RETIRED).
 * 33 = schema 32's topology, tag law, roster and corpus definition, re-governed to MERGE-WAVE at the
 *     W2 DEF merge (82a4e2856; the chair's ruling, 2026-11-08: one rung per cause): ONE new row
 *     ADMITTED with attribution — `direction on stress` at migrationDirection.js, grounded by the W2
 *     composition, its writer W0-1's draw; nothing goes, nothing declared, the bank 76/50 (RETIRED).
 * 34 = schema 33's topology, tag law, roster and corpus definition, re-governed to MERGE-WAVE at the
 *     FIX-FOOD-ISOLATION merge (one rung per cause): ONE new row ADMITTED with attribution —
 *     `nearbyResourcesState on config` at foodGenerator.js, its own existing read observed on the
 *     isolation receipt's call path; nothing goes, nothing declared, the bank 76/50 (RETIRED).
 * 35 = schema 34's topology, tag law and roster, re-governed to MERGE-WAVE at the FIX-PUBLIC-VEIL merge
 *     (the chair's option B: one rung, two causes, every row with one): the corpus gains producer 1b′
 *     (the infiltrated topology; no row moves), and the veiled re-deal admits 4 `covert on impairments`
 *     rows and retires 13; nothing declared, the bank 76/50 (RETIRED).
 * 36 = schema 35's topology, tag law, roster and corpus definition, re-governed to MERGE-TRAIN at the
 *     ALLEGIANCE-CAR1 merge (one rung, two causes, every row with one; the car's own 33 is the veil
 *     merge 35 already minted, not re-minted): the hidden allegiance admits 11 rows, retires 17 and
 *     raises 1; the J-19 re-deal admits 13; nothing declared, the bank 76/50 (RETIRED).
 * 37 = schema 36's topology, tag law, roster and corpus definition, re-governed to MERGE-TRAIN at the
 *     ALLEGIANCE-CAR2 merge (one rung, one cause): the guild's push (bbb1a4abc) re-deals the year and
 *     retires 13 rows; nothing new, nothing declared, the bank 76/50 (RETIRED).
 * 38 = schema 37's topology, tag law, roster and corpus definition, re-governed to MERGE-TRAIN at the
 *     ALLEGIANCE-CAR3 merge (one rung, two causes, every row with one): the dial e9070d614 re-deals the
 *     year, admitting 13 rows and retiring 5; the bought watch a63effa93 retires 1; nothing declared, the
 *     bank 76/50 (RETIRED).
 * 39 = schema 38's topology, tag law, roster and corpus definition, re-governed to MERGE-TRAIN at the
 *     ALLEGIANCE-CAR4 merge (one rung, two causes, every row with one and its class): the goals rebuilt
 *     (03ff59084) admit 7, repair 4 and lose 16 to UNCURED INSTRUMENT EROSION (recorded as such); the
 *     fingerprint re-based (0a18ff311) admits 1; nothing declared, the bank 76/50 (RETIRED).
 * 40 = schema 39's topology, tag law and corpus definition, re-governed to THE PUBLIC PROSE WRITER'S
 *     ADMISSION (lane SW-B7b PROJECTION, the chair's grant of 2026-11-09 13:5x): ONE declaration of the
 *     save-time-writer class, `publicProse on settlement` (writer lib/saves.js; the corpus never runs the
 *     save path); the roster 14 -> 15, the bank 76/50 -> 77/51, and the one new row
 *     (src/domain/display/publicProse.js x1) admitted TAGGED (RETIRED).
 * 41 = schema 40's topology, tag law and corpus definition, re-governed to THE PLAYED-WORLDS WRITER'S
 *     ADMISSION (STYLE-2-MERGE closing act 5, the chair's FINAL RULING of 2026-11-09 21:2x): a NEW writer
 *     class, `played-worlds-writer` (a writer that runs only in campaign time and is dormant in the birth
 *     corpus), and its first declaration, `outcome on outcome` (writer worldPulse/convergence.js, the minted
 *     proposal behind interventionActive); the roster 15 -> 16, the bank 77/51 -> 78/52, and the one row
 *     (src/domain/display/newsBody.js x1) TAGGED (RETIRED).
 * 42 = schema 41's topology, tag law, roster and bank (78/52), re-governed to THE AGREEMENT LANE'S TIER SEED
 *     (STYLE-2-MERGE point 47, the chair's ruling on STOP 47a): COHERENCE-AGREE moved osr-tier-14's town out
 *     of the overlap; producer 2b's seed re-searched by its own rule to osr-tier-19 (RETIRED).
 * 43 = schema 42's topology, tag law, roster and bank, re-governed to THE CLOSE OF THE ROUND OF 2026-11-14/15
 *     (the chair's ruling OR2 of 2026-11-15; the chair's record 456): one rung, the round's causes, every row
 *     with one and its class: the lawful shrinks retire with cause, the rows the detector lost while their reads
 *     still stand are recorded as UNCURED INSTRUMENT EROSION, the round's new reads are admitted by cause with
 *     class and lane; nothing declared, the bank 78/52 (RETIRED).
 * 44 = schema 43's topology, tag law, roster and bank, re-governed to THE CLOSE'S FINAL PASS (the chair's ruling OR2 of 2026-11-15, its law carried to the FINAL PASS at f76fe38fd): the quick
 *     guide's culture fallback retires as a lawful shrink (WR2, d8b08402f); the liveness predicate's
 *     `_worldPulseInactive` read is recorded as UNCURED INSTRUMENT EROSION (SR5, 9cade66ce); the bank 78/52 (RETIRED).
 * 45 = schema 44's topology, tag law, roster and bank, re-governed to THE LAST CLOSE (the chair's ruling CL26 of 2026-11-18, carried from the first close; the owner's word "Yes to both", 2026-11-18 about 19:07 UTC): the
 *     rounds' eleven new reads since the last freeze (e56e112e2) are admitted by cause with class and landing (the W
 *     and C identities of CL20's table and FAULTS-PEOPLE's `name on factions`); nothing declared, nothing gone; the
 *     bank 78/52 (RETIRED).
 * 46 = schema 45's topology, tag law and corpus definition, re-governed to THE FORTUNE MERITS WRITER'S
 *     ADMISSION (the chair's ruling of 22:18 UTC 2026-11-20 on the fortune lane; FORTUNE U5a-CURE item 2, route B): ONE declaration
 *     of the conditional-generator-branch class, `merits on breakdown` (writer fortune/fortuneMerits.js, which
 *     writes the key only under the fortune law, `_fortuneLawVersion: 2`, which the corpus's CONFIGS never
 *     carry); the roster 16 -> 17, the bank 78/52 -> 79/53, and the one new row
 *     (src/domain/fortune/fortuneMerits.js x1) admitted TAGGED (RETIRED).
 * 47 = schema 46's topology, tag law and corpus definition, re-governed to THE RENAME TAIL's TWO SAVE-TIME WRITERS (point
 *     124c; the twelfth chair's rulings of 21:28 and 21:33 UTC on 2026-11-29): TWO declarations of the save-time-writer
 *     class, `nameSetByOwner on settlement` (writer townRename.js :: renameTownInRecord, the owner's rename mark) and
 *     `type on eventLog` (writer store/settlementRenameHelpers.js, the canon chronicle's flavor rows); the roster 17 -> 19,
 *     the bank 79/53 -> 85/58: the two new rows (src/domain/townRename.js x1 each) and the identity's three ordinary rows
 *     admitted TAGGED (RETIRED).
 * 48 = schema 47's topology, tag law, roster and bank, re-governed to THE CLOSE (2026-12-02): the `ws` advisory lockfile bump
 *     and the two rows master's ledger-leak cure moved in galleryVeil.js (RETIRED).
 * 49 = schema 48's topology, tag law and roster, re-governed to THE TEXT CLEANER'S LOCKFILE BUMP (DIAL 1, 2026-12-22):
 *     dompurify 3.4.17 -> 3.5.1 in `package-lock.json` alone. Nothing declared; eight rows that landed since the last re-freeze
 *     wear identities already declared, so the bank goes 85/58 -> 95/66. THE LIVE AUTHORITY.
 * ⚠ THIS LIST WENT STALE FOR EIGHT RUNGS — it marked 10 as "THE LIVE AUTHORITY" while
 *   the number stood at 18 — so it is filled in here rather than extended by one. Each
 *   rung's full rationale lives beside its own target constant in
 *   `migrate-observed-shape-readers.mjs`; this is an index, not a second home.
 */
export {
  BASELINE_SCHEMA, MIN_ROWS, ORIGIN_MIN_ROWS,
  RETIRED_BANKED_EXPLAINED_WRITER_BASELINE_SCHEMA,
  RETIRED_CORPUS_COVERAGE_BASELINE_SCHEMA,
  RETIRED_EPOCH_DARK_CORPUS_BASELINE_SCHEMA,
  RETIRED_PROSE_REGEN_BASELINE_SCHEMA,
  RETIRED_TREASURY_ADMISSION_BASELINE_SCHEMA,
  RETIRED_GENESIS_TIES_BASELINE_SCHEMA,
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
  RETIRED_EXACT_BASELINE_SCHEMA, RETIRED_FILTERED_LEAF_BASELINE_SCHEMA,
  RETIRED_SURFACE_FILTERED_LEAF_BASELINE_SCHEMA,
  RETIRED_UNFILTERED_LEAF_BASELINE_SCHEMA,
};

/**
 * ⭐⭐ CR-OSR-FREEZE-1/2/3-R1 — THE GATE AUTHORITY IS THE HEURISTIC LEG.
 *
 * After four measured walls (the original never-terminating read, prototypes P1
 * and P2, and the `src/data/constants.js:56` growth wall at 16,385 > 16,384),
 * full-tree EXACT resolution is retired as an ambition. The exact instrument
 * survives for TARGETED per-read/per-file probes — reachable only through
 * `--scan-only --scan-mode=exact-origin`, where it is proven — and the governed
 * heuristic (`legacy-leaf`) detector becomes the standing full-tree authority
 * that the gate, `--report` and `--write` all drive.
 *
 * ⚠ CONSEQUENCE, STATED SO IT IS NEVER READ AS AN ACCIDENT: the heuristic leg is
 * handed the UNFILTERED file census and carries NO scope exclusion, so
 * `src/components/` — excluded from EXACT resolution by CR-OSR-SCOPE-1 — is now
 * under direct gate enforcement. CR-OSR-SCOPE-1's exclusion binds the EXACT
 * instrument ONLY. That is CR-OSR-FREEZE-7's intended answer to the freeze
 * docket's open question, and it RAISES coverage rather than reducing it.
 */
export const BASELINE_SCAN_MODE = 'legacy-leaf';

/**
 * A shape seen fewer times than this is too thin to judge a read against.
 * MEASURED, not guessed (at eca65c8a, the pre-fix sha where all three ground
 * truths still exist): 8 → 4,969 findings; 40 → 3,221; 120 → 3,084; 400 →
 * 2,604 but TCD-3 ESCAPES, because the SatelliteRecord shape carries 222 rows
 * and a threshold above that blinds the walker to the defect that motivated it.
 * 40 keeps a 5.5× margin under the thinnest ground truth while dropping a third
 * of the noise — the trade this number exists to make.
 */
export const SCAN_CONFIG = Object.freeze({
  corpusGraphSchema: 2,
  minRows: MIN_ROWS,
  originMinRows: ORIGIN_MIN_ROWS,
});

/** Scanner contents are separate provenance from the source tree under test. */
export function scannerToolFiles(root = ROOT) {
  return [
    'package.json',
    'package-lock.json',
    'scripts/check-observed-shape-readers.mjs',
    'scripts/lib/governed-artifact-io.mjs',
    'scripts/lib/legacy-reader-shape-scan.mjs',
    'scripts/lib/observed-shape-baseline.mjs',
    'scripts/lib/observed-shape-corpus.mjs',
    'scripts/lib/observed-shape-governance.mjs',
    'scripts/lib/reader-shape-scan.mjs',
    'scripts/migrate-observed-shape-readers.mjs',
    'tests/fixtures/spatialPackFixtures.js',
  ].map((file) => join(root, file));
}

/** Every `.js`/`.jsx` under `src/` — the whole app, not just `src/domain`: the
 *  recorded SP-D repair proved a law scoped to one subtree leaves the UI layer,
 *  where a defect actually reaches a player, entirely unscanned. */
export const isObservedShapeScanPath = (path) => (
  /\.(js|jsx)$/.test(path) && !path.endsWith('.generated.js')
);

export const isObservedShapeSubjectPath = (path) => /\.(js|jsx|json)$/.test(path);

/**
 * ⭐⭐ CR-OSR-SCOPE-1 (Fable chair, 2026-08-09, vetoable) — THE DECLARED UI-LAYER
 * EXCLUSION FROM **EXACT** RESOLUTION. Verbatim from the ruling:
 *
 *   "The exact scanner's mission is guarding domain generation shapes; UI
 *    components (src/components/**) are downstream projections of those shapes,
 *    still covered by the heuristic leg. After three measured walls (the
 *    original never-terminating read, P1/P2 both rejected, and now a
 *    genuine-growth budget failure at a UI read), the marginal value of exact
 *    resolution inside the UI layer does not justify a fourth analyzer round.
 *    The exclusion must be DECLARED MACHINERY, never silent."
 *
 * The third wall is `src/components/SettlementsPanel.jsx:359`
 * (`updatedSaves.filter(...).map(s => s.id)` through the 959-line
 * `factionRename.js`): a BOUNDED verdict in ~145 s that fails the 16,384
 * abstract-state growth budget. `budgetFailure` THROWS, and nothing catches it
 * in the scan loop, so that one UI read aborts the WHOLE full-tree exact scan.
 *
 * WHY THIS IS MACHINERY AND NOT A COMMENT:
 *   · SCOPE PREFIX, never a per-file list — a per-file list rots the moment a
 *     component is renamed and then silently excludes nothing (or something
 *     else). One prefix cannot rot.
 *   · EXACT IDENTITY + SHRINK-ONLY — the frozen ceiling for this list is pinned
 *     in tests/lint/readerShapeResolver.test.js as a SUBSET check, so ADDING any
 *     entry reds. Shrinking (returning a scope to exact resolution) is legal.
 *   · UI-ONLY, ASSERTED AT DECLARATION — `assertExactScanExcludedScope` runs at
 *     module load, so a `src/domain/**` entry cannot be quietly added: it throws
 *     before any scan, gate, or write can begin. The predicate is TOTAL
 *     (every entry must start with an allowed UI root), never an enumeration of
 *     forbidden roots, which would fail open on the root nobody listed.
 *   · REPOSITORY-RELATIVE — never matched against an absolute path, because an
 *     absolute prefix test matches the CHECKOUT'S OWN directory name.
 *   · READ SITES ONLY — excluded files still enter the program index, so domain
 *     reads whose provenance passes through a component resolve unchanged.
 *   · RECORDED IN EVERY SCAN — `stats.excludedReadScopes` / `excludedReadFiles`
 *     travel into every artifact, and `--progress` emits them on `scan-start`.
 *
 * ⚠ THE HEURISTIC LEG IS THE OTHER HALF OF THIS RULING. `scanLegacyReaders` is
 * handed the UNFILTERED `before.files` below and MUST STAY UNFILTERED; it is
 * the coverage this exclusion leans on, and under schema 4 it is no longer a
 * fallback but the gate authority itself (see `BASELINE_SCAN_MODE`).
 *
 * ⚠⚠ THE FIGURE THAT USED TO SIT HERE WAS THE WRONG ARTIFACT'S. "88 files / 250
 * identities" is the SCHEMA-2 predecessor's `src/components/` slice, produced by
 * the EXACT detector at `ec525a59` and leaf-spelled. The schema-4 genesis
 * inventory is produced by the HEURISTIC detector and measures 53 files / 162
 * identities / 260 counts. Nothing here restates either number: `cohortOf()`
 * DERIVES it from whichever inventory it is handed, so the figure cannot rot.
 */
export const EXACT_SCAN_EXCLUDED_SCOPE = Object.freeze(['src/components/']);

/** The UI roots an exclusion may name. TOTAL positive predicate: an entry that
 *  is not under one of these is refused, so no unlisted root fails open. */
const EXACT_SCAN_EXCLUDABLE_UI_ROOTS = Object.freeze(['src/components/']);

/** Fail-closed at declaration: a DOMAIN scope cannot be quietly added. */
export function assertExactScanExcludedScope(scopes = EXACT_SCAN_EXCLUDED_SCOPE) {
  if (!Array.isArray(scopes)) {
    throw new Error('observed-shape EXACT_SCAN_EXCLUDED_SCOPE must be an array of scope prefixes');
  }
  for (const scope of scopes) {
    if (typeof scope !== 'string' || !scope.endsWith('/') || scope.startsWith('/')) {
      throw new Error(`observed-shape excluded scope must be a repository-relative directory prefix ending in "/"; received ${JSON.stringify(scope)}`);
    }
    if (!EXACT_SCAN_EXCLUDABLE_UI_ROOTS.some((root) => scope.startsWith(root))) {
      throw new Error(`observed-shape excluded scope ${JSON.stringify(scope)} is outside the UI layer.`
        + ` CR-OSR-SCOPE-1 excludes ONLY downstream UI projections (${EXACT_SCAN_EXCLUDABLE_UI_ROOTS.join(', ')});`
        + ' a domain scope would remove exact coverage from the shapes this instrument exists to guard.');
    }
  }
  return scopes;
}
assertExactScanExcludedScope();

/** True when a REPOSITORY-RELATIVE forward-slash path is excluded from exact
 *  resolution. Never pass an absolute path: see the note above. */
export const isExactScanExcludedReadPath = (relativePath) => (
  EXACT_SCAN_EXCLUDED_SCOPE.some((scope) => String(relativePath).startsWith(scope))
);

/**
 * ⭐⭐ CR-OSR-FREEZE-6 (Fable chair, 2026-08-10) / CR-OSR-FREEZE-6-R1 — THE
 * SHAPE-FAMILY POST-FILTER, "M6". Sibling machinery to the exclusion above, and
 * declared the same way: in source, measured, and controlled.
 *
 * THE DEFECT IT REMOVES — SIBLING-SLICE POVERTY. In the leaf-name view this leg
 * consumes, a shape's NAME is the container key it was walked under
 * (`shapeNameOf`), so one pipeline record observed at several stages under
 * several sibling keys becomes several SEPARATE shapes, each holding only the
 * keys its own stage exposed. The resolver then binds a reader to whichever of
 * those names its evidence path happens to spell — for `outcome` reads, the
 * grounded property-access rule firing on `proposal.outcome`, whose only walked
 * home is the proposal's stored clone (`applyWorldPulse.js`, `outcome:
 * clone(outcome)`) and never the enriched applied record. The detector convicts
 * every read of a key only the fatter siblings happened to carry, while reads of
 * keys NO sibling carries still red — which is why this filter is per-KEY and
 * not per-binding.
 * ⚠ NOT POLYMORPHIC MIS-BINDING, AND THE READING HAS NOW BEEN PROPOSED TWICE.
 * `scanReaders` refuses to emit a finding unless the receiver resolves to
 * EXACTLY ONE shape (`legacy-reader-shape-scan.mjs`, the `objects.length === 1`
 * guard), so a receiver that genuinely bound to several shapes produces no
 * finding at all and no such row ever reaches this filter. The executed
 * corroboration is in the committed inventory: from the SAME `outcome` parameter
 * of the SAME function, `deityReembed`, `foodStockpileDeltas`, `lifecyclePatch`,
 * `powerTransfer` and `resourceMembership` survive while `populationDeltas`,
 * `tierChange` and `resourcePatch` clear. Identical binding, identical receiver,
 * identical function; the split is purely per-KEY, which a binding-level defect
 * cannot produce.
 * Measured at HEAD (857e3a1a), the two shapes this reaches:
 *   outcome    48 keys / 756 rows, family {selected 121k, candidates 101k,
 *              autoApplied 111k}                       → union 141 keys
 *   stressors  33 keys / 162 rows, family {selected, candidates, autoApplied,
 *              resolvedStressors 27k, stressor 27k}    → union 146 keys
 * `src/domain/worldPulse/applyWorldPulse.js` reading `outcome.populationDeltas`,
 * `outcome.tierChange`, `outcome.resourcePatch` is the shape of every row this
 * clears: real code reading a real field of its own record.
 *
 * THE RULE. A shape T joins S's family when T covers at least THETA of S's OWN
 * keys; S is then judged against keys(S) UNION keys(family(S)). ⚠ UNION, NEVER
 * INTERSECTION — the standing law for this instrument; an intersection would
 * narrow the accepted key set and INVENT findings.
 *
 * WHY A POST-FILTER AND NOT A DETECTOR CHANGE. `legacy-reader-shape-scan.mjs` is
 * BYTE-FROZEN to blob 0310fa9f (mutant-proven: appending one comment is refused
 * by `assertGovernedLegacyDetectorSource`). So this cannot be, and is not, an
 * edit to the detector: it consumes the detector's returned findings array and
 * returns a SUBSET. `scan.stats` is passed through by identity, so the
 * anti-vacuity sentinel still measures the DETECTOR's reach and this filter
 * cannot mask a detector that stopped observing.
 *
 * WHY THESE NUMBERS. Measured at HEAD over the committed schema-4 baseline's
 * 2,164 findings — theta 1.00 clears 36, 0.90 clears 50, 0.80 clears 122
 * (5.6%), 0.70 clears the same 122. 0.80 is where the `stressors` family
 * appears and below it nothing further is gained. The >=8-key guard keeps thin
 * shapes out of the relation entirely: a 2-key shape is covered by almost
 * anything, so without the guard containment is noise (theta 1.00 with no guard
 * clears rows on 10 shapes instead of 2).
 *
 * ⭐ RE-MEASURED AT THE SCHEMA-27 RUNG — 0.80 → 0.76 (the chair's ruling 1 on lane
 * LANDING-2b's STOP, 2026-11-04). The CRISIS car (docs/DESIGN_CRISIS_TAB.md) put a derived
 * `cast` on every stress entry (generators/steps/resolveCrisisCast.js), so the `stressors`
 * shape grew 35 → 36 own keys while its three siblings `autoApplied`, `candidates` and
 * `selected` — the proposal clones that carry no cast — still cover 28 of them. MEASURED at
 * 5dd0f323a: 28/35 = 0.8000 without `cast` (exactly on the old theta, so the family held),
 * 28/36 = 0.7778 with it (below it, so the WHOLE family fell out and 72 reads on `stressors`
 * surfaced as 23 "new" rows — keys the siblings carry, i.e. the very sibling-slice poverty
 * this filter exists to remove). `resolvedStressors` and `stressor` cover 27: 27/35 = 0.7714
 * before the car and 27/36 = 0.7500 now, so they were never in the family.
 * WHY 0.76: it is the lowest two-decimal value in (0.7500, 0.7778] — it restores exactly the
 * pre-car family {autoApplied, candidates, selected} and keeps `resolvedStressors` and
 * `stressor` OUT. 0.75 (the first quarter-step) was measured and refused: it admits both at
 * exactly 0.7500 and widens the family past what it was before the car.
 * ⭐ AND THE VERDICT MOVES ON `stressors` ALONE, MEASURED rather than argued: between 0.80 and
 * 0.76 some 25 other shapes gain family members (`outcome`, `selectedOutcomes`, `traditions`,
 * the `osr*` settlement and npc-slot shapes, …), but every additional cleared read — 72 of
 * them — sits on `stressors`; no other shape's findings move. The class-(a) control below
 * still holds (the four `stressors` class-(a) identities are not among the cleared).
 *
 * ⭐ THE ADOPTION BASIS IS ZERO ERASURE, AND IT IS MACHINERY BELOW, NOT A
 * MEASUREMENT THAT HAPPENED ONCE. See `CLASS_A_PROTECTED_IDENTITIES`.
 */
export const SHAPE_FAMILY_FILTER = Object.freeze({
  theta: 0.76,
  minKeys: 8,
});

/**
 * ⭐⭐ THE CR-OSR-FREEZE-6 CONTROL. Every identity the chair's CR-OSR-FREEZE-3-R2
 * triage classed **(a) — TRUE POSITIVE, banked pending repair**. The filter may
 * never clear one; `assertShapeFamilyDebtPreserved` throws if it does.
 *
 * PROVENANCE, so this is auditable rather than asserted: the ledger's 2,326
 * decisions are keyed by an opaque `osr-predecessor-row-v1:<digest>` whose
 * pre-image is {address, predecessorCount, legacyCount, delta, reconciliation}.
 * The addresses were recovered by REPRODUCING the row set from the schema-2
 * predecessor inventory and joining on rowId — a join proven total, 2,326 of
 * 2,326, because a partial join would silently drop protected rows. Selecting
 * the STRUCTURED tag `[CR-OSR-FREEZE-3-R2 triage a]` yields exactly 23
 * addresses over 21 distinct identities. ⚠ The structured tag is the debt
 * surface, never the prose phrase, which matches only 12 of 23 (CR-OSR-FREEZE-5).
 *
 * WHY IDENTITIES AND NOT ADDRESSES. The filter's decision is a pure function of
 * (shape, key) — it clears an IDENTITY everywhere or nowhere, so the identity is
 * exactly its decision granularity. Keying the guard on file paths would also
 * import the hand-keyed-address rot this program has already been bitten by;
 * a `<key> on <shape>` identity survives any file move.
 *
 * ⚠ 8 of these were still live at the schema-5 genesis; the others were REPAIRED
 * between the genesis and then (the baseline shrank 2,196 → 2,171 → 2,164). They
 * stay listed: the guard is against the FILTER, not a claim about what is
 * currently outstanding, and a regressed repair must not become silently
 * clearable.
 * ⭐ The guard is not vacuous — `coalitionEvidence on outcome` is live and sits
 * on `outcome`, whose union grows 48 → 141 keys under this very filter.
 *
 * ⚠⚠ ONE ROW HAS BEEN RE-TRIAGED OUT, AND THIS IS THE ONLY DIRECTION THAT
 * REDUCES ENFORCEMENT, SO IT CARRIES ITS REASON — AND ITS SEQUEL. The row is
 * `factions on locks`, and it has now moved twice. Both moves stay recorded,
 * because the second is only legible against the first.
 *
 * MOVE 1 (CR-OSR-SCHEMA-6) — OUT OF CLASS (a), ON CORRECTED EVIDENCE. It was
 * banked class-(a) on the evidence that no `setLock` call names `factions`. That
 * evidence was a GREP ARTIFACT: the writer was the DYNAMIC key row at
 * `src/components/dossier/LockControls.jsx` — a `WORLD_LOCKS` entry spelling
 * `key: 'factions'` and a `setLock(key, …)` call that resolved it at run time —
 * and it had existed since `73f00920`. The refusal to touch the row was right;
 * its stated reason was wrong. The chair therefore re-triaged it and it moved to
 * `EXPLAINED_WRITER_EXEMPTIONS` as an M8 admission-list entry, which is the
 * remedy the error message below already named: *"a row banked as a real defect
 * cannot be exempted as explained; re-triage it instead."* The two acts were one
 * commit BY NECESSITY — `assertExplainedWriterExemptions` throws at module load
 * if a class-(a) identity is exempted, so the removal and the entry could not be
 * separated.
 *
 * MOVE 2 (2026-09-17) — THE EXEMPTION IS RETIRED, NOT RE-TRIAGED AGAIN, BECAUSE
 * ITS WRITER NO LONGER EXISTS. The owner ordered every lock control removed from
 * the dossier ("I approve and remove the other padlocks and fix the remaining
 * contradictions as well"), and `src/components/dossier/LockControls.jsx` was
 * DELETED with them. That file was the entire basis of move 1: it held the only
 * `WORLD_LOCKS` declaration and the only `setLock` writer of the key. With it
 * gone the exemption's own gate 0 refuses — `assertExplainedWriterEvidence`
 * cannot even read the named writer — and gate 0's message states the remedy
 * exactly: *"the key genuinely lost its writer, in which case the reads are real
 * findings again and the exemption must be DELETED, not repaired."* So the entry
 * is deleted from `EXPLAINED_WRITER_EXEMPTIONS` rather than re-pointed at some
 * other file: there is no other writer to point it at.
 *
 * ⚠ AND THE IDENTITY DOES **NOT** RETURN TO THIS LIST. Retiring an exemption is
 * not a re-triage back into class (a). This roster is the frozen record of the
 * CR-OSR-FREEZE-3-R2 triage — the set the M6 family filter may never clear — and
 * its membership is that historical decision, not a live worklist of whatever is
 * currently unexplained. The reads simply become ordinary ratchet rows again,
 * enforced by their own inventory ceilings like every other row. Re-admitting an
 * identity here is a separate chair act with its own evidence, and the removal
 * above is deliberately NOT that act.
 */
export const CLASS_A_PROTECTED_IDENTITIES = Object.freeze([
  '__adjudicationPending on stressors',
  '__forecast on stressors',
  '__resolution on stressors',
  'authored on institutions',
  'coalitionEvidence on outcome',
  'decreed on stressors',
  'description on prominentRelationship',
  'dots on npcs',
  'evidenceId on outcome',
  'flavor on prominentRelationship',
  'flavour on prominentRelationship',
  'hooks on settlement',
  'institutions on locks',
  'notability on npcs',
  'otherSettlement on prominentRelationship',
  'plotHooks on settlement',
  'relationshipType on prominentRelationship',
  'summary on prominentRelationship',
  'supplyChains on settlement',
  'title on currentTensions',
]);

/** Key sets once per scan; the containment test is O(shapes) per bound shape. */
function shapeKeySetsOf(shapes) {
  const sets = new Map();
  for (const [name, shape] of Object.entries(shapes || {})) {
    sets.set(name, new Set(Array.isArray(shape?.keys) ? shape.keys : []));
  }
  return sets;
}

/**
 * keys(S) UNION keys(T) for every T covering >= theta of S's own keys.
 *
 * FAIL-SAFE IN BOTH DIRECTIONS OF IGNORANCE: a shape absent from the corpus, or
 * one below the size guard, yields only its own keys (possibly none) — so an
 * unknown shape clears NOTHING and the finding survives. The filter can only
 * ever remove findings it can affirmatively justify.
 */
export function shapeFamilyUnionOf(shapeName, shapes, keySets = shapeKeySetsOf(shapes)) {
  const own = keySets.get(shapeName);
  if (!own || own.size < SHAPE_FAMILY_FILTER.minKeys) return new Set(own || []);
  const union = new Set(own);
  for (const [name, keys] of keySets) {
    if (name === shapeName || keys.size === 0) continue;
    let covered = 0;
    for (const key of own) if (keys.has(key)) covered += 1;
    if (covered / own.size >= SHAPE_FAMILY_FILTER.theta) for (const key of keys) union.add(key);
  }
  return union;
}

/**
 * ⭐⭐ THE ONE HOME OF THE CLASS-(a) EROSION LAW, shared by every post-filter.
 *
 * ⚠ WHY THIS IS ONE FUNCTION AND NOT ONE PER FILTER (CR-OSR-FREEZE-8's shape).
 * Four declared filters now narrow this instrument, and every one of them is
 * adopted on the same measured property: it erases zero rows the chair banked as
 * TRUE POSITIVES. Four copies of that check would be one live law with four
 * homes, and the copy nobody tested would drift. The set intersection and the
 * refusal live here exactly once; only the PROSE differs per filter, because a
 * message that cannot say which instrument fired costs the next lane the time it
 * exists to save.
 */
function assertClassADebtPreserved(clearedIdentities, { instrument, remedy }) {
  const guarded = new Set(CLASS_A_PROTECTED_IDENTITIES);
  const erased = [...clearedIdentities].filter((identity) => guarded.has(identity));
  if (erased.length) {
    throw new Error(`${instrument} cleared ${erased.length} CR-OSR-FREEZE-3-R2 class-(a)`
      + ` TRUE-POSITIVE row(s): ${erased.join('; ')}.${remedy}`);
  }
  return erased;
}

/**
 * ⭐⭐ THE CONTROL CR-OSR-FREEZE-6 REQUIRES. Zero true-positive erasure is the
 * WHOLE basis on which the filter was adopted, so it is enforced on every scan
 * rather than remembered from the adoption measurement.
 */
export function assertShapeFamilyDebtPreserved(clearedIdentities) {
  return assertClassADebtPreserved(clearedIdentities, {
    instrument: `observed-shape shape-family filter (CR-OSR-FREEZE-6, theta=${SHAPE_FAMILY_FILTER.theta},`
      + ` >=${SHAPE_FAMILY_FILTER.minKeys} keys)`,
    remedy: ' The filter was adopted ONLY on the measured property that it erases zero true positives, so this'
      + ' is not a threshold to retune: the scan is refused until the chair re-triages the row(s).',
  });
}

/**
 * Post-scan, PRE-INVENTORY. Everything downstream — the artifact, `compare`, the
 * cohort notice and the frozen inventory — consumes the returned findings, and
 * `stats` is the SAME OBJECT the detector returned, so no arrangement of this
 * code can let the filter move the anti-vacuity floor.
 *
 * ⚠ HEURISTIC LEG ONLY. The family relation is defined over the leaf-name shape
 * vocabulary; exact-origin findings are addressed by executed origin, where
 * "the same record under another name" is not expressible. Targeted exact
 * probes therefore keep the detector's raw output.
 */
export function applyShapeFamilyFilter({ scanMode, corpus, scan }) {
  if (scanMode !== BASELINE_SCAN_MODE) {
    return { ...scan, familyFilter: { applied: false, cleared: 0, clearedIdentities: [] } };
  }
  const shapes = corpus?.shapes || {};
  const keySets = shapeKeySetsOf(shapes);
  const unions = new Map();
  const unionFor = (name) => {
    if (!unions.has(name)) unions.set(name, shapeFamilyUnionOf(name, shapes, keySets));
    return unions.get(name);
  };
  const cleared = new Set();
  const findings = scan.findings.filter((finding) => {
    if (!unionFor(finding.shapes.join('|')).has(finding.key)) return true;
    cleared.add(identityOf(finding));
    return false;
  });
  const clearedIdentities = [...cleared].sort();
  assertShapeFamilyDebtPreserved(clearedIdentities);
  return {
    findings,
    stats: scan.stats,
    familyFilter: {
      applied: true,
      cleared: scan.findings.length - findings.length,
      clearedIdentities,
    },
  };
}

/** Recorded on every scan, the way the excluded scope is — a narrowing nobody
 *  has to read the source to discover. */
export function shapeFamilyNotice(familyFilter) {
  if (!familyFilter?.applied) {
    return 'CR-OSR-FREEZE-6 shape-family filter: NOT APPLIED (exact-origin probe keeps the raw detector output).';
  }
  return `CR-OSR-FREEZE-6 shape-family filter (theta=${SHAPE_FAMILY_FILTER.theta},`
    + ` >=${SHAPE_FAMILY_FILTER.minKeys} keys): cleared ${familyFilter.cleared} read(s)`
    + ` across ${familyFilter.clearedIdentities.length} identit(ies) whose key is carried by a sibling`
    + ' shape in the same family. Zero CR-OSR-FREEZE-3-R2 class-(a) rows may be cleared; the scan refuses if one is.';
}

/**
 * ⭐⭐ CR-OSR-SCHEMA-6 / M11 — THE DOM-GLOBAL RECEIVER EXCLUSION.
 *
 * THE DEFECT IT REMOVES. The ROOT NAME PRIOR in the byte-frozen detector is
 * deliberately narrow, and its own comment names the reason: widening it "binds
 * `window`, `raw`, `plan` and `outcome` to unrelated shapes". So a bare `window`
 * grounds to NOTHING. But the next hop does not stop there: in
 * `window.history.replaceState`, the receiver `window.history` resolves empty,
 * which drops into the UNGROUNDED SINGLE-HOME rule — a name with exactly one
 * home in the corpus binds. `history` has exactly one home, the settlement
 * history container, so `window.history` binds to it and every member read on
 * the browser History API becomes a finding against a domain record it has
 * nothing to do with. MEASURED at HEAD: 11 reads across 3 identities and 3
 * files, every one of them literally `window.history.*`.
 *
 * ⚠⚠ IT KEYS ON THE RECEIVER TEXT, NEVER ON THE KEY NAME, AND THAT IS THE WHOLE
 * DESIGN. A key-name exclusion listing `state`, `replaceState`, `pushState`
 * would suppress those keys on EVERY shape forever, and `state` is an entirely
 * plausible domain key. The finding record already carries what is needed:
 * `text`, the read expression as written. A finding clears only when its
 * expression BEGINS with a declared host-global receiver, which is total,
 * narrow, and structurally incapable of failing open on a domain key.
 *
 * ⚠ OPTIONAL CHAINING IS MATCHED TOO (`window?.history`), because a codebase
 * that adopts it must not silently lose the exclusion — and a receiver root is
 * the one position where `?.` changes nothing about what is being read.
 *
 * ⭐ WHY A POST-FILTER: the same reason M6 is one. `BUILTIN_MEMBERS` and the
 * root prior both live inside `legacy-reader-shape-scan.mjs`, byte-frozen to
 * blob 0310fa9f, so this consumes the detector's findings array and returns a
 * SUBSET; `stats` passes through by identity and the anti-vacuity floor keeps
 * measuring the DETECTOR.
 */
export const DOM_GLOBAL_RECEIVER_ROOTS = Object.freeze([
  'document', 'globalThis', 'window',
]);

/**
 * The host-global names an exclusion MAY name. TOTAL positive predicate, the
 * same shape as `EXACT_SCAN_EXCLUDABLE_UI_ROOTS`: a root that is not one of
 * these is refused, so no unlisted name fails open.
 *
 * ⚠ `self` IS ADMISSIBLE AND DELIBERATELY NOT DECLARED. It is a genuine host
 * global, which is why it belongs in the vocabulary — and it is also an
 * entirely plausible domain identifier (`const self = …`), which is why adding
 * it to the live set would be a real risk and must be a deliberate act rather
 * than a token nobody notices. Recorded here so the omission is not read as an
 * oversight and re-"fixed".
 */
const DOM_GLOBAL_RECEIVER_VOCABULARY = Object.freeze([
  'document', 'globalThis', 'self', 'window',
]);

/** A read expression's receiver root, or null. `?.` is accepted at the root. */
const RECEIVER_ROOT = /^([A-Za-z_$][\w$]*)\??\./;

/** Fail-closed at declaration: a DOMAIN receiver cannot be quietly added. */
export function assertDomGlobalReceiverRoots(roots = DOM_GLOBAL_RECEIVER_ROOTS) {
  if (!Array.isArray(roots) || !roots.length) {
    throw new Error('observed-shape DOM_GLOBAL_RECEIVER_ROOTS must be a nonempty array of host-global receiver names');
  }
  for (const root of roots) {
    if (typeof root !== 'string' || !/^[A-Za-z_$][\w$]*$/.test(root)) {
      throw new Error(`observed-shape DOM-global receiver root must be a bare identifier; received ${JSON.stringify(root)}`);
    }
    if (!DOM_GLOBAL_RECEIVER_VOCABULARY.includes(root)) {
      throw new Error(`observed-shape DOM-global receiver root ${JSON.stringify(root)} is not a declared host global`
        + ` (${DOM_GLOBAL_RECEIVER_VOCABULARY.join(', ')}). M11 excludes reads whose RECEIVER is browser/runtime`
        + ' surface; a domain receiver here would clear every read of a real record and blind the instrument.');
    }
  }
  return roots;
}
assertDomGlobalReceiverRoots();

/** The declared host-global receiver a finding's expression opens with, or null. */
export function domGlobalReceiverOf(text, roots = DOM_GLOBAL_RECEIVER_ROOTS) {
  const match = RECEIVER_ROOT.exec(String(text ?? ''));
  return match && roots.includes(match[1]) ? match[1] : null;
}

/**
 * ⭐⭐ THE CORPUS-DERIVED HALF OF THE GUARD, and it is the one that cannot rot.
 * The vocabulary above is a literal and a literal can be widened; this is not.
 * A declared root may never be one of the corpus's own WALK ROOTS — the exact
 * names the detector's root prior grounds (`settlement`, `save`, `campaign`,
 * `worldState`, …) — because clearing every read whose expression opens with one
 * of those would retire most of the instrument in a single token.
 *
 * ⚠ IT IS DELIBERATELY *NOT* "the root must not be an observed shape". MEASURED
 * at HEAD: `window` IS an observed corpus shape name, while being nothing the
 * root prior can ground. That check would therefore have thrown on the very
 * exclusion this filter exists to make — a guard written from reasoning instead
 * of from a measurement.
 */
export function assertDomGlobalRootsAreNotCorpusRoots(roots, corpus) {
  const walkRoots = new Set(corpus?.rootShapes || []);
  const collisions = roots.filter((root) => walkRoots.has(root));
  if (collisions.length) {
    throw new Error(`observed-shape DOM-global receiver root(s) ${collisions.join(', ')} name a CORPUS WALK ROOT.`
      + ' The detector grounds those names through its root prior, so excluding them would clear reads of real'
      + ' records rather than of browser surface. The scan is refused.');
  }
  return roots;
}

/**
 * Post-scan, PRE-INVENTORY, and downstream of the shape-family filter. Same
 * contract as every filter here: a SUBSET, `stats` by identity, heuristic leg
 * only — the exact leg addresses findings by executed origin, where a receiver
 * root is not part of the address.
 */
export function applyDomGlobalReceiverFilter({
  scanMode, corpus, scan, roots = DOM_GLOBAL_RECEIVER_ROOTS,
}) {
  if (scanMode !== BASELINE_SCAN_MODE) {
    return { ...scan, domGlobals: { applied: false, cleared: 0, clearedIdentities: [] } };
  }
  assertDomGlobalReceiverRoots(roots);
  assertDomGlobalRootsAreNotCorpusRoots(roots, corpus);
  const cleared = new Set();
  const receivers = new Set();
  const findings = scan.findings.filter((finding) => {
    const receiver = domGlobalReceiverOf(finding.text, roots);
    if (!receiver) return true;
    receivers.add(receiver);
    cleared.add(identityOf(finding));
    return false;
  });
  const clearedIdentities = [...cleared].sort();
  assertClassADebtPreserved(clearedIdentities, {
    instrument: `observed-shape DOM-global receiver filter (CR-OSR-SCHEMA-6 / M11, roots ${roots.join(', ')})`,
    remedy: ' A row the chair banked as a REAL defect cannot be dismissed as browser surface: either the'
      + ' triage was wrong and the chair must re-triage it, or this filter is reaching further than its'
      + ' declared receivers. The scan is refused until one of those is settled.',
  });
  return {
    ...scan,
    findings,
    stats: scan.stats,
    domGlobals: {
      applied: true,
      cleared: scan.findings.length - findings.length,
      clearedIdentities,
      receivers: [...receivers].sort(),
    },
  };
}

/** Recorded on every human-facing run, the way the scope exclusion is. */
export function domGlobalReceiverNotice(domGlobals, roots = DOM_GLOBAL_RECEIVER_ROOTS) {
  if (!domGlobals?.applied) {
    return 'CR-OSR-SCHEMA-6 M11 DOM-global receiver filter: NOT APPLIED (exact-origin probe keeps the raw detector output).';
  }
  return `CR-OSR-SCHEMA-6 M11 DOM-global receiver filter (${roots.join(', ')}): cleared`
    + ` ${domGlobals.cleared} read(s) across ${domGlobals.clearedIdentities.length} identit(ies) whose read`
    + ' EXPRESSION begins with a host global, so the shape the ungrounded single-home rule bound them to is not'
    + ' the record being read. Keyed on the RECEIVER, never on the key name. No class-(a) TRUE POSITIVE may be cleared.';
}

/**
 * ⭐⭐ CR-OSR-SCHEMA-6 / M12 — THE LANGUAGE-SURFACE RESIDUAL.
 *
 * THE DEFECT IT REMOVES. The frozen detector skips language surface through its
 * own `BUILTIN_MEMBERS` set, and its header states the premise that set rests
 * on: "a domain key that collides with it would be skipped. Nothing in the
 * measured corpus collides." The set is a hand-written enumeration inside a
 * BYTE-FROZEN module, so any member it omits is a permanent hole — and it omits
 * `toLocaleString`, which `Object.prototype` has carried since ES1. MEASURED at
 * HEAD: `popFirst.toLocaleString()` and `popLast.toLocaleString()` on population
 * NUMBERS drawn out of a history array, reported as reads of a key the history
 * container never writes. 2 reads, 1 identity, 1 file, and a pure artefact.
 *
 * ⚠ THIS IS AN EXACT FROZEN KEY SET, NEVER A PATTERN, AND THE MEASUREMENT SAYS
 * WHY. A tempting `/^to[A-Z]/` rule would also have cleared `toType on history`
 * (`src/domain/worldPulse/stressorDynamics.js`), which is a genuine domain key
 * on a genuine record. One character of pattern would have silently deleted a
 * real finding; an enumerated set cannot.
 *
 * ⚠ `test on test` (`src/domain/hookEscalation.js`, `rule.test.test(text)` where
 * `rule.test` is a RegExp) is language surface by the same argument and is
 * DELIBERATELY LEFT IN THE INVENTORY — deliberately deferred, documented, not a
 * bug to re-find. Two independent reasons: `test` is far more plausible as a
 * domain key than `toLocaleString` is, and the corpus MEASURABLY carries `test`
 * as a real key on a real shape, which the declaration guard below refuses
 * outright. Clearing one read is not worth a permanent blind spot.
 */
export const LANGUAGE_SURFACE_RESIDUAL_KEYS = Object.freeze(['toLocaleString']);

/**
 * The prototypes a declared residual key must actually live on. EXECUTED, not
 * enumerated: `'toLocaleString' in Object.prototype` is asked of the running
 * engine, so this predicate cannot rot and cannot be satisfied by a domain key.
 *
 * ⚠ `RegExp.prototype` and `Function.prototype` are ABSENT ON PURPOSE. They
 * would admit `source`, `flags`, `lastIndex`, `test` and `name` — and `source`
 * is already an observed domain key on 12 shapes in the topology corpus
 * (`causes`, `changes`, `charter`, `evidence`, `garrison`, `incomeSources`,
 * `institutions`, `magicDef`, `mercenary`, `site`, `walls`, `watch`), while
 * `name` is the most common domain key there is. A
 * vocabulary that admits them is a door, not a guard.
 */
const LANGUAGE_SURFACE_PROTOTYPES = Object.freeze([
  Object.prototype, Array.prototype, String.prototype,
  Number.prototype, Boolean.prototype, Date.prototype,
]);

/** Fail-closed at declaration: a key that is not on a builtin prototype is refused. */
export function assertLanguageSurfaceResidualKeys(keys = LANGUAGE_SURFACE_RESIDUAL_KEYS) {
  if (!Array.isArray(keys) || !keys.length) {
    throw new Error('observed-shape LANGUAGE_SURFACE_RESIDUAL_KEYS must be a nonempty array of builtin member names');
  }
  for (const key of keys) {
    if (typeof key !== 'string' || !/^[A-Za-z_$][\w$]*$/.test(key)) {
      throw new Error(`observed-shape language-surface residual key must be a bare identifier; received ${JSON.stringify(key)}`);
    }
    if (!LANGUAGE_SURFACE_PROTOTYPES.some((proto) => key in proto)) {
      throw new Error(`observed-shape language-surface residual key ${JSON.stringify(key)} is not a member of any`
        + ' declared builtin prototype (Object, Array, String, Number, Boolean, Date). M12 exists only to finish the'
        + ' frozen detector\'s BUILTIN_MEMBERS list; a key that is not language surface is a DOMAIN key and clearing'
        + ' it would delete a real finding.');
    }
  }
  return keys;
}
assertLanguageSurfaceResidualKeys();

/**
 * ⭐⭐ THE CORPUS-DERIVED HALF, and the reason `test` cannot be smuggled in.
 * The frozen detector's own header rests on "nothing in the measured corpus
 * collides" — so this ASKS the corpus instead of trusting the sentence. A
 * declared residual key that any observed shape genuinely carries is refused,
 * because on that shape the read is real and clearing it would be a deletion.
 * MEASURED at HEAD: `toLocaleString` is carried by ZERO shapes; `test` is
 * carried by one.
 */
export function assertLanguageSurfaceKeysAreNotObserved(keys, corpus) {
  const collisions = [];
  for (const [name, shape] of Object.entries(corpus?.shapes || {})) {
    for (const key of keys) {
      if (Array.isArray(shape?.keys) && shape.keys.includes(key)) collisions.push(`${key} on ${name}`);
    }
  }
  if (collisions.length) {
    throw new Error(`observed-shape language-surface residual key(s) are OBSERVED DOMAIN KEYS: ${collisions.sort().join('; ')}.`
      + ' A key a producer actually writes is not language surface, and clearing it would delete real findings.'
      + ' The scan is refused.');
  }
  return keys;
}

/**
 * Post-scan, PRE-INVENTORY. Same contract as its three siblings: a SUBSET,
 * `stats` by identity, heuristic leg only.
 *
 * ⚠ SHAPE-BLIND ON PURPOSE, and this is the ONE filter here that is. M6, M11 and
 * M8/M9 are all qualified — by family, by receiver, by identity. Language
 * surface is the one thing that genuinely IS on every object, so qualifying by
 * shape would mean re-declaring the same key for each shape it appears on and
 * getting a permanent hole on the shape nobody listed. The declaration guards
 * above are what make shape-blindness safe: the key must be on a builtin
 * prototype AND absent from every observed shape.
 */
export function applyLanguageSurfaceFilter({
  scanMode, corpus, scan, keys = LANGUAGE_SURFACE_RESIDUAL_KEYS,
}) {
  if (scanMode !== BASELINE_SCAN_MODE) {
    return { ...scan, languageSurface: { applied: false, cleared: 0, clearedIdentities: [] } };
  }
  assertLanguageSurfaceResidualKeys(keys);
  assertLanguageSurfaceKeysAreNotObserved(keys, corpus);
  const residual = new Set(keys);
  const cleared = new Set();
  const findings = scan.findings.filter((finding) => {
    if (!residual.has(finding.key)) return true;
    cleared.add(identityOf(finding));
    return false;
  });
  const clearedIdentities = [...cleared].sort();
  assertClassADebtPreserved(clearedIdentities, {
    instrument: `observed-shape language-surface filter (CR-OSR-SCHEMA-6 / M12, keys ${keys.join(', ')})`,
    remedy: ' A row the chair banked as a REAL defect cannot be dismissed as language surface. The scan is'
      + ' refused until the chair re-triages the row or the declared key set is narrowed.',
  });
  return {
    ...scan,
    findings,
    stats: scan.stats,
    languageSurface: {
      applied: true,
      cleared: scan.findings.length - findings.length,
      clearedIdentities,
    },
  };
}

/** Recorded on every human-facing run, the way the scope exclusion is. */
export function languageSurfaceNotice(languageSurface, keys = LANGUAGE_SURFACE_RESIDUAL_KEYS) {
  if (!languageSurface?.applied) {
    return 'CR-OSR-SCHEMA-6 M12 language-surface filter: NOT APPLIED (exact-origin probe keeps the raw detector output).';
  }
  return `CR-OSR-SCHEMA-6 M12 language-surface filter (${keys.join(', ')}): cleared`
    + ` ${languageSurface.cleared} read(s) across ${languageSurface.clearedIdentities.length} identit(ies) of a`
    + ' builtin prototype member the byte-frozen detector\'s BUILTIN_MEMBERS list predates. Each declared key must'
    + ' live on a builtin prototype AND be absent from every observed shape, or the scan refuses.';
}

/**
 * ⭐⭐ THE WRITE-SHAPE PROBE — four spellings, because two of them were MEASURED
 * defeating the quoted-string scan that was this discipline's best manual check.
 *
 * A triage lane asking "does anything write this key?" grepped `<key>:` and
 * `'<key>'`. The M8 re-audit (2026-08-11) found two write shapes that BOTH
 * return zero hits for either query and are nonetheless real writes:
 *
 *   SHORTHAND INSIDE A CONDITIONAL SPREAD
 *     `src/generators/historyGenerator.js:888` — `...(ancientRuin ? { ancientRuin } : {})`.
 *     Neither `ancientRuin:` nor `'ancientRuin'` exists anywhere in the estate.
 *   BARE TOKEN INSIDE A SPACE-JOINED STRING LITERAL
 *     `src/store/configSlice.js:82` — `latentPantheon` sits inside a
 *     `('… latentPantheon …').split(' ')` key list. The quoted scan returns ZERO.
 *
 * ⚠ THE CONCEPT ALREADY EXISTED AND WAS PER-ROW: `src/domain/fieldManifest.js`
 * carries a hand-written `writeProbe` regex on exactly one row
 * (`resilienceScore`) because its author hit the shorthand case once. This
 * GENERALISES that — one probe builder, four spellings, derived from the key —
 * so the next lane does not have to notice the blindness for itself. A per-row
 * hand-written regex is a fix; a probe that knows the shapes is machinery.
 *
 * ⚠⚠ HONEST LIMIT, STATED SO NOBODY READS THIS AS A WRITER ORACLE. This is a
 * TEXTUAL probe: it proves a spelling is PRESENT, never that the write reaches
 * the shape under test, and it cannot see a computed key (`obj[name] = …`) at
 * all. It is used here for exactly one job — refusing an exemption entry whose
 * named writer no longer mentions the key — which is the direction where a false
 * NEGATIVE reds (safe) and a false positive merely fails to red an entry a human
 * already argued for.
 */
export const WRITE_SHAPE_SPELLINGS = Object.freeze([
  'property', 'quoted', 'shorthand', 'token-in-string-literal',
]);

const escapeForRegExp = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The four probes for one key, in `WRITE_SHAPE_SPELLINGS` order. */
export function writeShapeProbesOf(key) {
  if (typeof key !== 'string' || !key || /\s/.test(key)) {
    throw new Error(`observed-shape write-shape probe requires a whitespace-free key; received ${JSON.stringify(key)}`);
  }
  const k = escapeForRegExp(key);
  return [
    // `key: value` — the ordinary property write, never a member read (`x.key:`)
    // and never a longer identifier ending in the key.
    { spelling: 'property', pattern: new RegExp(`(?<![.\\w$])${k}\\s*:`) },
    // `'key'` / `"key"` / backtick — the quoted spelling a computed field list uses.
    { spelling: 'quoted', pattern: new RegExp(`['"\`]${k}['"\`]`) },
    // `{ key }` and `{ key, }` — shorthand, INCLUDING inside a conditional
    // spread, which is the case that defeated the quoted scan.
    { spelling: 'shorthand', pattern: new RegExp(`(?<![.\\w$])${k}\\s*(?:,|\\})`) },
    // A bare token inside a string literal that is later SPLIT ON WHITESPACE.
    // ⚠ The whitespace adjacency is load-bearing, not decoration: without it
    // this probe also matches a plain `'key'`, and the two spellings stop being
    // distinguishable — which would make the report say "token in a joined list"
    // about an ordinary quoted key and hide the blindness this exists to name.
    {
      spelling: 'token-in-string-literal',
      pattern: new RegExp(`['"\`][^'"\`\\n]*(?:\\s${k}(?![\\w$])|(?<![\\w$])${k}\\s)[^'"\`\\n]*['"\`]`),
    },
  ];
}

/** Every spelling of `key` present in `source`, in declaration order. */
export function writeShapesIn(source, key) {
  const text = String(source ?? '');
  return writeShapeProbesOf(key)
    .filter(({ pattern }) => pattern.test(text))
    .map(({ spelling }) => spelling);
}

/**
 * ⭐⭐ THE SAME FOUR SPELLINGS, BUT ONLY INSIDE THE OBJECT LITERAL THAT BUILDS `shape`.
 *
 * ⛔ THE HOLE THIS CLOSES, AND IT WAS FOUND BY A LANE TRYING TO ENROL AN HONEST ROW.
 * `writeShapesIn` asks "does this file write this key ANYWHERE", and the fourth door's
 * clause 1 asked exactly that — while its identities are `"<key> on <shape>"`, naming a
 * shape the clause then ignored. Measured on `envoyChanceMeetingStage.js`, which only ever
 * READS a grievance:
 *
 *     fromSid      -> "shorthand"  from `edgeForPair(regionalGraph, fromSid, toSid)`
 *                                  an ARGUMENT LIST, not an object literal
 *     incidentType -> "property"   from `metadata: { incidentType: text(...) }`
 *                                  a RE-EMISSION of the value it had just read
 *     toSid        -> none
 *
 * So a row naming the reader as its writer PASSED clause 1 for two of three keys, on the
 * strength of its own read site. That is the citation law in the write direction: a token
 * in an argument list is not a write, and a key re-emitted onto a DIFFERENT shape is not a
 * write of THIS one. A door that convicts for the wrong reason is worse than one that
 * refuses, because it blesses the next case silently.
 *
 * ⭐ THE FIX USES THE IDENTITY THE ROW ALREADY DECLARES. Spans are located on the EXECUTED
 * source, so a comment or a receipt string can never mint one, and offsets are preserved —
 * then each span's RAW bytes are probed, which keeps the documented clause-1 asymmetry
 * intact (`token-in-string-literal` must see real quotes). Brace matching runs on the
 * blanked text, so a `}` inside a string cannot unbalance it.
 *
 * ⚠ THE LOOKBEHIND ADMITS A DOT ON PURPOSE. A shape is most often built by member
 * assignment (`receipt.grievance = {`) or as a nested property (`economicState: {`), so
 * `(?<![.\w$])` — the guard the property probe correctly uses for KEYS — would reject the
 * commonest real writer. `(?<![\w$])` still rejects a longer identifier that merely ends
 * in the shape name.
 *
 * A shape this cannot locate yields NO spellings, so the row REFUSES rather than passes.
 * That direction is deliberate: an unverifiable row is a lie, not an exemption.
 *
 * @param {string} source @param {string} key @param {string} shape
 * @returns {string[]} the spellings found inside a `shape` literal, in declaration order
 */
export function writeShapesOnShapeIn(source, key, shape) {
  if (typeof shape !== 'string' || !shape || /\s/.test(shape)) {
    throw new Error(`observed-shape shape-scoped write probe requires a whitespace-free shape; received ${JSON.stringify(shape)}`);
  }
  const raw = String(source ?? '');
  const executed = executedSourceOf(raw);
  const opener = new RegExp(`(?<![\\w$])${escapeForRegExp(shape)}\\s*[:=]\\s*\\{`, 'g');
  /** @type {Set<string>} */
  const found = new Set();
  for (const match of executed.matchAll(opener)) {
    const open = /** @type {number} */ (match.index) + match[0].length - 1;
    let depth = 0;
    let close = -1;
    for (let i = open; i < executed.length; i += 1) {
      const ch = executed[i];
      if (ch === '{') depth += 1;
      else if (ch === '}') {
        depth -= 1;
        if (depth === 0) { close = i; break; }
      }
    }
    if (close < 0) continue;
    for (const spelling of writeShapesIn(raw.slice(open, close + 1), key)) found.add(spelling);
  }
  return WRITE_SHAPE_SPELLINGS.filter((spelling) => found.has(spelling));
}

/**
 * ⭐⭐⭐ M8 / M9 — THE EXPLAINED-WRITER BANK. THE STRUCTURAL POINT OF THIS
 * MINT, and the reason the previous four items were worth carrying with it.
 *
 * THE DISTINCTION IT GOVERNS. `observed-shape-corpus.mjs` executes GENERATION and
 * only generation. So "no writer in the corpus" and "no writer" are different
 * claims, and the gap between them is precisely the surface a person or a
 * lifecycle path outside generation fills in. Two writers live in that gap:
 *
 *   M8 — THE USER writes it (authored input, importer admission lists).
 *   M9 — THE SAVE PATH writes it (a key minted when a world is persisted,
 *        linked, or re-hydrated, which the generation corpus never runs).
 *
 * They are ONE CLASS with two writers, and the question that separates a real
 * finding from either of them is always the same: **"who writes this, and does
 * the corpus RUN that writer?"**
 *
 * THE MEASURED INSTANCE THAT FORCED IT. `neighbourNetwork on settlement` — 23
 * files already bank it in the schema-4 inventory, `src/lib/saves.js` writes it
 * (`withNeighbourNetworkFromRelationship`, and the link/undo/import paths beside
 * it), and the corpus runs none of them.
 * ⚠ THAT FUNCTION NAME WAS WRONG UNTIL CR-OSR-SCHEMA-6 and the correction is
 * worth recording: this line used to say `deriveOwnNeighbourEntry`, a function
 * that has never existed anywhere in the estate — a single grep returned exactly
 * one hit, this comment itself. The invented name almost certainly came from the
 * real function's own docstring verb ("Derive the settlement's own
 * neighbourNetwork entry…"). Prose inside a governed file is not machine-checked
 * the way `entry.writer` below is, which is precisely why it could rot unnoticed. A display repair then moved
 * `src/components/townMap/edgeAnnotations.js` off the genuinely-dead
 * `settlement.neighbors` onto the real `settlement.neighbourNetwork`, and the
 * instrument correctly refused the maintenance write: an identity SWAP is
 * GROWTH, not a shrink, so only a migration can express it. That refusal is the
 * instrument working. Banking that one row BY HAND would have left the next
 * save-time read to red the gate all over again — so the row is banked BY RULE.
 *
 * ── THE ADMISSION LAW (the M8 five-gate router, as machinery) ────────────────
 * An entry may be admitted on exactly these grounds, and `mechanism` names which:
 *   gate 0  the WIDENED write-shape probe above finds the key in the named
 *           writer. MACHINE-CHECKED on every scan by
 *           `assertExplainedWriterEvidence` — a stale entry REDS.
 *   gate 1  `git log --all -S"<key>:" -- src/` returning ZERO means an
 *           authored-input explanation is IMPOSSIBLE. This is a REFUSAL gate: it
 *           can only close the M8 hypothesis, never open it, so it is a
 *           triage-lane obligation (`assertAuthoredInputHistoryPossible` below
 *           runs it on demand) and deliberately NOT a per-run gate check —
 *           `git log --all` is a HISTORY query, and history is the one input in
 *           this instrument that no manifest content-addresses.
 *   gate 2  a CLOSED ingest shape (the save envelope is closed on both doors:
 *           `saves.js` and `accountImport.js` each enumerate their keys), so
 *           what the door admits is decidable.
 *   gate 3  the key is named by a CLOSED admission list — `isAllowedConfigKey`,
 *           `FIELD_ALIASES` values, `EDITABLE_FIELDS` paths, importer lists —
 *           SHAPE-QUALIFIED, and excluding `*_not_imported` exclusion rows.
 *   gate 4  ⛔ REFUSED AS A BASIS. An OPEN-SPREAD shape (`{ ...settlement }`)
 *           tolerates ANY key generically, so admitting on it would retire every
 *           settlement-root row and mean nothing. Evidence must come from a
 *           CLOSED list that NAMES the key.
 *
 * ⚠ EXACT AND FROZEN, pinned in tests/lint/observedShapeSentinel.test.js. A
 * declaration membership or ruling change alters tag authenticity and requires
 * a governed instrument migration; it is not ordinary maintenance. No entry may
 * name a CR-OSR-FREEZE-3-R2 class-(a) identity — the same guard M6 is held to.
 *
 * ⚠⚠ H26 — GATE 0 PROBES THE CONTAINER KEY, NOT THE SUB-KEY, AND THE CHAIR HAS
 * ACCEPTED THAT BLIND SPOT WITH A WRITTEN REASON. `worldPulse on campaignState`
 * is the second live instance and states the shape plainly: the writer emits
 * `{lastTick, lastInterval, updatedAt}`, both readers ask for `.events`, and
 * gate 0 — a textual probe for the key `worldPulse` — passes on the container
 * while saying nothing about the sub-key. An exemption here would have made a
 * genuinely broken read invisible, so the exemption was gated on the repair
 * landing first: `src/store/aiChronicleContext.js` now sources the AI
 * Chronicle's world lane from the campaign's `worldState.pulseHistory`
 * (CR-S6-6, landed `da31d170`), and the surviving `campaignState.worldPulse`
 * read is the deliberate legacy per-save FALLBACK the sibling dossier surface
 * also kept. ⭐ The standing cure the chair has ruled for the class is
 * BANK-BY-RULE — an explained row stays visible in the inventory as a ceiling
 * instead of vanishing. The schema-6 genesis was a pure shrink; H26 is the
 * separately governed set-growing mint that re-admits those rows.
 */
export const EXPLAINED_WRITER_EXEMPTIONS = Object.freeze([
  Object.freeze({
    identity: 'isCriminal on incomeSources',
    mechanism: 'conditional-generator-branch',
    writer: 'src/generators/economy/economicState.js',
    ruling: 'ODQ 771.2 — the fifth class, granted on W-COIN-1b measurement',
    why: 'SUPERSEDED BY MEASUREMENT AT THE SCHEMA-17 RUNG, and the correction is the point.'
      + ' This entry used to record "the corpus observed 3,068 incomeSources rows and NOT ONE'
      + ' carried isCriminal … dead on generated worlds by construction". The first half was'
      + ' true and the second was the corpus speaking for the code: the generator writes the'
      + ' flag down the black-market push at the foot of buildIncomeSources, gated on'
      + ' safetyProfile.blackMarketCapture > 10, and stressShadowBonus is exactly zero with no'
      + ' stress flag — so no config in the matrix could ever take that branch. Schema 17 added'
      + ' a stress-loaded TOPOLOGY pass and the corpus now observes 3,107 rows WITH the key'
      + ' (desc, isCriminal, percentage, priorityNote, source, weight), which cleared all three'
      + ' readers as true shrinks; the 39-row difference is that pass exactly. This declaration'
      + ' therefore banks NOTHING today and is KEPT rather than retired: W-COIN taxation must'
      + ' read the flag — the design rules the racket is never a tax base, and dropping the read'
      + ' would tax a custom row that marks itself criminal — and the entry is the standing'
      + ' permission if the corpus ever loses that reach again. Retiring it changes the declared'
      + ' roster and is a chair act, not a lane one.',
  }),
  Object.freeze({
    identity: 'neighbourNetwork on settlement',
    mechanism: 'save-time-writer',
    writer: 'src/lib/saves.js',
    ruling: 'CR-OSR-FREEZE-6-R2 / M9',
    why: 'The persisted neighbour graph is minted when a world is SAVED, LINKED or'
      + ' IMPORTED — never during generation, which is the only thing the corpus executes.'
      + ' saves.js derives the settlement\'s own entry and the link/undo/import paths rewrite'
      + ' it; 23 files banked the identity under schema 4 for exactly this reason.',
  }),
  Object.freeze({
    identity: 'stresses on settlement',
    mechanism: 'admission-list',
    writer: 'src/domain/settlement.schema.js',
    ruling: 'CR-OSR-SCHEMA-6 / M8 — registered alias',
    why: 'A DECLARED historical alias in FIELD_ALIASES. normalizeSettlement reads from any'
      + ' alias and writes ONLY the canonical key, so nothing emits `stresses` BY DESIGN;'
      + ' the reads are inbound compatibility for saves authored before the rename. Gate 3'
      + ' admits FIELD_ALIASES values by name, and the entry names the DECLARATION rather'
      + ' than the adapter because the declaration IS the admission list.',
  }),
  Object.freeze({
    identity: 'worldPulse on campaignState',
    mechanism: 'save-time-writer',
    writer: 'src/store/campaignPulseHelpers.js',
    ruling: 'CR-OSR-SCHEMA-6 / M9',
    why: 'campaignStateForWorldPulse installs the key onto a real campaignState when a pulse'
      + ' is PERSISTED. The corpus executes generation plus the DOMAIN pulse and seeds'
      + ' campaignState itself, so the STORE-layer writer is never run — one lifecycle step'
      + ' further out than saves.js and the same class.',
  }),
  // ⭐⭐ CR-OSR-SCHEMA-9 / M9 — THE FOUR eventLog IDENTITIES, AND ONLY FOUR.
  //
  // ⚠⚠ TWO UNRELATED RECORDS SHARE THE LEAF NAME `eventLog`, AND THAT IS THE
  // WHOLE FINDING. The corpus's `eventLog` is the WORLD-STATE log —
  // `{changes, id, impactIds, recordedAt, sourceEvent, sourceSettlementId,
  // sourceSettlementName}`. Every read banked below is of the CAMPAIGN log,
  // `{event, deltas, narrativeSummary, ...}`, minted by `applyEvent` at :52-66
  // when a player COMMITS an event through the store/command layer. The two
  // records share almost no keys, which is the same fact as the measured 2/7
  // best sibling coverage that keeps M6 from ever bridging them: no family
  // relation can, and no threshold retune should be asked to.
  //
  // ⚠ THE SET IS EXACTLY WHAT GATE 0 ADMITS, AND THE INSTRUMENT DREW THE LINE
  // ITSELF. Probing `applyEvent.js` for all 26 flagged eventLog keys admits
  // these four and REFUSES the other 22 — including `type` and `targetId`,
  // which are reads of the INNER Event object (a different, correct home) and
  // are therefore NOT banked here. Banking them would have been the dishonest
  // half of the split, and the machinery refuses it rather than the prose.
  //
  // ⚠ TAGGING IS PER-IDENTITY, EVERYWHERE THE IDENTITY APPEARS — the declared
  // granularity of this filter. Three of the banked addresses sit in
  // `chronicleFeed.js`, whose OTHER eventLog identities are cross-source
  // compatibility arms of a different class and stay untagged. That is the
  // ruling's arithmetic, not a widening.
  Object.freeze({
    identity: 'appliedAt on eventLog',
    mechanism: 'save-time-writer',
    writer: 'src/domain/events/applyEvent.js',
    ruling: 'CR-OSR-SCHEMA-9 / M9 — ODQ §346.1 Ruling-B eventLog precedent',
    why: 'The commit timestamp of a campaign EventLogEntry, written by applyEvent as it'
      + ' persists the entry. Only the STORE/COMMAND layer calls applyEvent, and the'
      + ' generation corpus executes generation plus the domain pulse and never commits an'
      + ' event, so no run of it can ever produce this key.',
  }),
  Object.freeze({
    identity: 'deltas on eventLog',
    mechanism: 'save-time-writer',
    writer: 'src/domain/events/applyEvent.js',
    ruling: 'CR-OSR-SCHEMA-9 / M9 — ODQ §346.1 Ruling-B eventLog precedent',
    why: 'The system-state delta applyEvent records onto the campaign EventLogEntry it mints'
      + ' at commit time. The corpus never runs the store/command layer that calls it, so the'
      + ' key is absent from every generated world by construction — one lifecycle step out'
      + ' from campaignPulseHelpers, the same class.',
  }),
  Object.freeze({
    identity: 'event on eventLog',
    mechanism: 'save-time-writer',
    writer: 'src/domain/events/applyEvent.js',
    ruling: 'CR-OSR-SCHEMA-9 / M9 — ODQ §346.1 Ruling-B eventLog precedent',
    why: 'The committed Event carried inside its campaign EventLogEntry, written by applyEvent'
      + ' when the store commits. The corpus builds worlds without ever committing an event,'
      + ' so its own eventLog is the WORLD-STATE log, which has no such key — a shared leaf'
      + ' name over two unrelated records.',
  }),
  Object.freeze({
    identity: 'narrativeSummary on eventLog',
    mechanism: 'save-time-writer',
    writer: 'src/domain/events/applyEvent.js',
    ruling: 'CR-OSR-SCHEMA-9 / M9 — ODQ §346.1 Ruling-B eventLog precedent',
    why: 'The prose the event pipeline produced, persisted onto the campaign EventLogEntry by'
      + ' applyEvent at commit time. Generation never reaches that writer — the corpus runs no'
      + ' store or command layer — so the summary exists only on saved campaigns and never on'
      + ' a freshly generated world.',
  }),
  // ⭐⭐ THE SCHEMA-23 RUNG / M9 — THE EDIT MODE'S TWO SAVE-TIME KEYS, AND THE FIRST
  // TIME THIS ROSTER GROWS BY TWO (EM-C4b / EM-E1 / EM-F1, judgment 273, ODQ §934.16).
  //
  // ⛔ THE OWNER'S RULING IS THE AUTHORITY, AND IT IS THE SAME ONE RUNG 22 SPENT: "a
  // domain-side reader … is bought with a governed register migration, not refused by
  // one." The edit mode landed four readers of two keys the GENERATION corpus can never
  // observe a writer for, and the answer the register owes them is ADMISSION.
  //
  // ⚠ DECLARING IS KEYED BY IDENTITY, NOT BY ADDRESS, AND THAT IS PRICED RATHER THAN
  // DISCOVERED. `decrees on settlement` already had ONE ordinary row in the estate —
  // `src/domain/ai/personaSlicer.js` ×1, frozen since before the editor existed — and
  // declaring the identity moves that row into the enforced bank with the four new ones.
  // Rungs 21 and 22 REFUSED exactly that for `interSettlementRelationships on settlement`
  // as "a change of enforcement posture over rows this rung did not cause", and the
  // distinction is real rather than a reversal: there the seven ordinary rows were of a
  // key whose writers had nothing to do with the rung, while here the single ordinary row
  // reads the SAME registry `commitRegistry` writes, by the SAME lifecycle argument. The
  // posture it moves into is the posture the rung is buying.
  //
  // ⚠ AND THE ALTERNATIVE WAS MEASURED, NOT ASSUMED: an entry alone does not carry its
  // rows. `assertExplainedWriterRowTags` throws `explained-writer inventory address lacks
  // its row tag: src/domain/ai/personaSlicer.js / decrees on settlement` on a declaration
  // whose estate address is untagged, so "declare the identity and leave that row
  // ordinary" is not expressible. The bank therefore goes 61/40 -> 69/45.
  Object.freeze({
    identity: 'decrees on settlement',
    mechanism: 'save-time-writer',
    writer: 'src/store/editSlice.js',
    ruling: 'EM-C4b / EM-E1 / EM-F1 — judgment 273, ODQ §934.16',
    why: 'The decree REGISTRY is minted when a DM stages, reorders, withdraws, reopens, marks'
      + ' or reverts a decree against an ACTIVE SAVE: commitRegistry is the registry\'s one'
      + ' store write site and it assigns settlement.decrees there. The corpus executes'
      + ' generation plus the DOMAIN pulse and never runs the store, so no generated world can'
      + ' carry the key — one lifecycle step out from saves.js and the same class as'
      + ' worldPulse on campaignState.',
  }),
  Object.freeze({
    identity: 'kind on settlement',
    mechanism: 'save-time-writer',
    writer: 'src/domain/edit/phantoms.js',
    ruling: 'EM-C4b / EM-E1 / EM-F1 — judgment 273, ODQ §934.16',
    why: 'A phantom counterparty is a MINIMAL SAVE whose BLOB is the record mintPhantom writes,'
      + ' and `kind: PHANTOM_KIND` is that record\'s discriminant — minted when a DM founds a'
      + ' counterparty the world does not contain, never during generation, which is all the'
      + ' corpus executes. The blob rides the data column WHOLE, so the save path stamps no key'
      + ' of its own and the mint is the only writer gate 0 can name.',
  }),
  // ⭐⭐ THE SCHEMA-27 RUNG'S THREE DECLARATIONS — the CRISIS car's temporary person (crisis
  // unit 1 2c47674a5, unit 2 aaa4ba493; docs/DESIGN_CRISIS_TAB.md), under the chair's ruling 2
  // on lane LANDING-2b's STOP (2026-11-04). One writer, one branch, three keys of the same
  // record literal, so the three stand or fall together. The class is the FIFTH
  // (`conditional-generator-branch`, the `isCriminal` precedent): the corpus RUNS the step and
  // still never sees the key, because `mintTemporary` fires only when a crisis's natural lever
  // (grain, healer, warden) has NEITHER a house NOR an office-holder in the town. MEASURED: over
  // all 72 corpus settlements (56 of them under famine, the only one of the three lever crises
  // the corpus stimulates) not one npc carries any of the three keys, so no world takes it.
  // ⚠ THE CRISIS CAR'S FOURTH MEASURED IDENTITY, `_userEdits on stress`, IS NOT DECLARED, and
  // that is priced: its only writer spelling is the member assignment `entity._userEdits = {}`
  // in src/domain/userEdits.js, which gate 0's four write shapes do not see; the one probe hit
  // in that file is a JSDoc type cast, and banking on a type annotation is the clause-1
  // laundering the companion-gate rung refused. It is admitted as ORDINARY debt beside its
  // sibling `_userEdits on settlement`, which the register has always carried ordinary.
  Object.freeze({
    identity: 'temporary on npcs',
    mechanism: 'conditional-generator-branch',
    writer: 'src/generators/steps/resolveCrisisCast.js',
    ruling: 'LANDING-2b — the chair\'s ruling 2 of 2026-11-04 (the crisis set as measured)',
    why: 'The crisis cast step mints a TEMPORARY person (temporary: true) only when a natural'
      + ' lever has neither a house nor an office-holder; measured over all 72 corpus worlds, none'
      + ' takes the branch, though the corpus runs the step. Read by crisisCast.js,'
      + ' crisisLifecycle.js and coherence/crisisCastFindings.js.',
  }),
  Object.freeze({
    identity: 'temporaryKind on npcs',
    mechanism: 'conditional-generator-branch',
    writer: 'src/generators/steps/resolveCrisisCast.js',
    ruling: 'LANDING-2b — the chair\'s ruling 2 of 2026-11-04 (the crisis set as measured)',
    why: 'Written in the SAME record literal as temporary on npcs (temporaryKind: kind), on the'
      + ' same vacant-lever branch the corpus never takes; read twice by crisis/crisisCast.js to'
      + ' re-bind a minted person to its lever.',
  }),
  Object.freeze({
    identity: 'crisisIds on npcs',
    mechanism: 'conditional-generator-branch',
    writer: 'src/generators/steps/resolveCrisisCast.js',
    ruling: 'LANDING-2b — the chair\'s ruling 2 of 2026-11-04 (the crisis set as measured)',
    why: 'Written in the SAME record literal (crisisIds: [crisisId]) and re-assigned to every'
      + ' crisis the temporary person serves, on the vacant-lever branch the corpus never'
      + ' takes; read twice by crisisLifecycle.js, which drops the person when its crises end.',
  }),
  // ⭐⭐ THE SCHEMA-29 RUNG'S ONE DECLARATION — the migration direction's config projection (lane
  // WIRING-W0, R-W7 (e); docs/WIRING_W0_2026-11-07.md), under the chair's ruling of 2026-11-07
  // 03:55 UTC (ODQ §934.105). The FIFTH class, the `isCriminal` and crisis-cast precedent: the
  // corpus RUNS stressConfirmPass and still never sees the key, because the projection is stamped
  // only when a `mass_migration` entry survives the confirm pass, and MEASURED at 4f7ac80a9 no
  // corpus world draws one — the read has no observed writer by construction, not by defect.
  // ⚠ GATE 0 WAS BLIND TO THE WRITER AS FIRST SPELLED (`effectiveConfig.migrationDirection = …`,
  // the member assignment that kept `_userEdits on stress` ordinary at schema 27), so the writer
  // was re-spelled, behaviour-identical, as `Object.assign(effectiveConfig, { migrationDirection })`
  // and the probe now sees the real write (shorthand). Gate 1 is a triage obligation only: one
  // commit (343bd4eec) touches `migrationDirection:` in src/ — narrativeGenerator.js's context
  // literal, the same lane's — so an authored-input story is not refuted, and none is claimed.
  Object.freeze({
    identity: 'migrationDirection on config',
    mechanism: 'conditional-generator-branch',
    writer: 'src/generators/steps/stressConfirmPass.js',
    ruling: 'WIRING-W0 — the chair\'s ruling of 2026-11-07 03:55 UTC (ODQ §934.105)',
    why: 'The confirm pass stamps the config projection (from stress[].direction, written at the'
      + ' draw) only when a mass_migration entry survives; no corpus world draws a mass_migration,'
      + ' so the writer never runs in the corpus and the read has no observed writer by'
      + ' construction, not by defect. Read once by src/domain/migrationDirection.js.',
  }),
  // ⭐⭐ THE SCHEMA-40 RUNG'S ONE DECLARATION — the public prose projection (lane SW-B7b PROJECTION,
  // STYLE-RULINGS-2 B10(a); docs/chair/2026-11-09/STYLE-2-PROJECTION-2026-11-09.md §6.4 STOP 2 and §7),
  // under the chair's grant of 2026-11-09 13:5x. The save-time-writer class, the `decrees on settlement`
  // precedent: the cloud row builder stamps `data.publicProse` (the owner's player-view desk text,
  // composed owner-side) on every save, and the corpus executes generation alone, so no generated world
  // can carry the key. Gate 0 reads the write in saves.js :: withPublicProse, an object-literal key.
  Object.freeze({
    identity: 'publicProse on settlement',
    mechanism: 'save-time-writer',
    writer: 'src/lib/saves.js',
    ruling: 'SW-B7b PROJECTION — the chair\'s grant of 2026-11-09 13:5x (STYLE-RULINGS-2 B10(a))',
    why: 'The cloud row builder stamps the public prose projection onto the record at every save'
      + ' (withPublicProse, inside mutationRow and supabaseSave), so the shared page can print the'
      + ' owner\'s drawn desk text without the seed; the corpus runs generation and never the save'
      + ' path, so the read has no observed writer by construction. Read once by'
      + ' src/domain/display/publicProse.js :: publicProseOf.',
  }),
  // ⭐⭐ THE SCHEMA-41 RUNG'S ONE DECLARATION, AND THE FIRST OF A NEW CLASS — the played-worlds writer
  // (STYLE-2-MERGE closing act 5; docs/INTEGRATION_STYLE_2_2026-11-09.md §3, the OSR table, and §2d act 5),
  // under the chair's FINAL RULING of 2026-11-09 21:2x: "a TRUE schema change, admitted by the ONE rung at
  // the final tip." SW-11's src/domain/display/newsBody.js :: itemSettlementIds reads
  // `item.outcome?.affectedSettlementIds` (969077590, point 12); its writer is convergence.js's minted
  // proposal record, which carries the outcome it was minted from (`mintedProposals.push({ … outcome, … })`)
  // and is minted only behind interventionActive, in campaign time. The ruled remedies before it were
  // measured and closed: the detector cure (20:5x) does not apply to a byte-frozen reader scanner, and the
  // virtual-dormant door (21:0x) is shape-scoped (an `outcome = {` / `outcome: {` literal), which a push
  // literal is not. Gate-0 evidence: the shorthand spelling probe (`outcome,` in the push literal).
  Object.freeze({
    identity: 'outcome on outcome',
    mechanism: 'played-worlds-writer',
    writer: 'src/domain/worldPulse/convergence.js',
    ruling: 'STYLE-2-MERGE closing act 5 — the chair\'s FINAL RULING of 2026-11-09 21:2x (a TRUE schema change, admitted by the ONE rung at the final tip)',
    why: 'A reader bound to the walked outcome shape; the writer a proposal record minted behind'
      + ' interventionActive; chair ruling 21:2x. convergence.js mints the proposal, carrying its outcome,'
      + ' only in campaign time, so the birth corpus never observes the write. Read once by'
      + ' src/domain/display/newsBody.js :: itemSettlementIds (item.outcome?.affectedSettlementIds).',
  }),
  // ⭐⭐ THE SCHEMA-46 RUNG'S ONE DECLARATION — the fortune merits (FORTUNE U5a-CURE item 2, route B), under
  // the chair's ruling of 22:18 UTC 2026-11-20 on the fortune lane (route B confirmed at 22:21 UTC). The FIFTH class (`conditional-generator-branch`, the `isCriminal` and
  // `migrationDirection` precedent): the corpus RUNS the assembly step whose tail calls settleMeritsOfRule, and still
  // never sees the key, because fortuneMerits.js :: meritedLegitimacy writes `breakdown.merits` only under the fortune
  // law (`_fortuneLawVersion: 2`), and the corpus builder's Producer 1 births CONFIGS that carry no marker, so law 1,
  // which writes no byte (FS5). The read is fortuneMerits.js's own `breakdown?.merits` (baseScoreOf). Route (A), a
  // corpus writer, is impossible while the law is dark. Gate 0 reads the write as the object-literal key
  // `merits: added`. ⭐ THE ROW IS TEMPORARY BY RULING: once the laws are lit by default, the corpus should observe
  // lit births (one governed migration adding lit configs to the corpus's matrix) and this row is retired.
  Object.freeze({
    identity: 'merits on breakdown',
    mechanism: 'conditional-generator-branch',
    writer: 'src/domain/fortune/fortuneMerits.js',
    ruling: 'the chair\'s ruling of 22:18 UTC 2026-11-20 on the fortune lane',
    why: 'Every corpus birth is law 1 (CONFIGS carry no _fortuneLawVersion), so the law-2 write never runs.'
      + ' Once the laws are lit by default, the corpus should observe lit births (one governed migration adding lit'
      + ' configs) and this row is retired.',
  }),
  // ⭐⭐ THE SCHEMA-47 RUNG'S TWO DECLARATIONS — the rename tail's two save-time writers (point 124c, lane
  // stack-124c-rename-tail; READER 124c's findings (A) and (C)), under the twelfth chair's rulings of 21:28 and 21:33 UTC on
  // 2026-11-29. The save-time-writer class, the `decrees on settlement` precedent: both keys are written by a DM's act on a
  // SAVED town (a rename; a canon chronicle line), and the corpus executes generation and the domain pulse alone, never the
  // store, so no generated world can carry either.
  // ⚠ `type on eventLog` ALREADY STOOD AS ORDINARY DEBT in three files (NarrativeArchivePanel.jsx x1, dossier/chronicleFeed.js
  // x2, events/mutate.js x1). Declaring an identity tags every row of it (`assertExplainedWriterRowTags`), so those four
  // reads move into the bank with the new one. Priced, not discovered (the chair, 22:3x): they read the SAME rows' `type`,
  // written by the same file (renameSettlementImpl's RENAME_SETTLEMENT, recordCanonFlavorEntryImpl's flavor types), the
  // schema-23 posture rather than rungs 21/22's refusal.
  Object.freeze({
    identity: 'nameSetByOwner on settlement',
    mechanism: 'save-time-writer',
    writer: 'src/domain/townRename.js',
    ruling: 'point 124c (C) — the twelfth chair\'s rulings of 21:20 and 21:28 UTC on 2026-11-29',
    why: 'The owner\'s rename mark, written by renameTownInRecord (the object-literal key) on every town rename a DM makes'
      + ' (the saved row, the open record, the unsaved draft, the Library\'s detail copy) and on nothing else: no birth and no'
      + ' tick writes it. The corpus executes generation and never a rename, so the read has no observed writer by'
      + ' construction. Read once by townRename.js :: ownerSetNameOf.',
  }),
  Object.freeze({
    identity: 'type on eventLog',
    mechanism: 'save-time-writer',
    writer: 'src/store/settlementRenameHelpers.js',
    // the eventLog bank names ONE ruling (the sentinel's pin): the M9 eventLog precedent this row is admitted under; the
    // rung's own authority, the twelfth chair's ruling of 21:33 UTC on 2026-11-29 (point 124c (A)), is named in `why`
    ruling: 'CR-OSR-SCHEMA-9 / M9 — ODQ §346.1 Ruling-B eventLog precedent',
    why: 'Point 124c (A), the twelfth chair\'s ruling of 21:33 UTC on 2026-11-29. The kind of a FLAT canon chronicle row.'
      + ' THE COMPLETE WRITER SET (grep, 2026-11-29): this file\'s renameSettlementImpl (type: RENAME_SETTLEMENT) and'
      + ' recordCanonFlavorEntryImpl (its type), and store/settlementSlice.js :: destroySavedSettlement (type:'
      + ' DESTROY_SETTLEMENT, spread into the row); applyEvent\'s, the drain\'s and the regional graph\'s rows nest it'
      + ' (event.type, sourceEvent.type). All are a DM\'s act on a saved canon town; the corpus runs no store, so its'
      + ' eventLog is the world-state log, which has no such key. Read by townRename.js :: renameTownInEventLog (every'
      + ' rename record keeps its words), chronicleFeed.js, mutate.js and NarrativeArchivePanel.jsx.',
  }),
]);

/** The mechanisms an entry may claim. TOTAL positive predicate: an unlisted
 *  mechanism is refused, so a new one cannot fail open on the value nobody
 *  thought to forbid. `open-spread` is absent BY RULING (gate 4). */
const EXPLAINED_WRITER_MECHANISMS = Object.freeze([
  'save-time-writer', 'closed-ingest', 'admission-list',
  // ⭐ THE FIFTH CLASS (ODQ §771.2, granted to TE-OSHAPE-1's follow-on). Every mechanism
  // above explains a writer the generation corpus never RUNS — a user action, a save-time
  // writer, a declared alias. This one explains a writer the corpus DOES run and whose key
  // it still never sees: a generator branch gated on conditions the corpus's seed × config
  // matrix does not satisfy. The distinction matters because the remedy differs — there is
  // nothing to move to a later lifecycle step and no admission list to point at; the key is
  // simply rarer than the sample. An entry here must name the generator file that writes
  // it, and gate 0 proves the write is still there on every scan.
  // ⚠ WHETHER THIS CLASS DESERVES ITS OWN TYPED DOOR (as virtual-dormant writers got) or
  // stays a one-off admission is TE-GUARDS-1's question, ruled explicitly NOT this lane's.
  'conditional-generator-branch',
  // ⭐ THE SIXTH CLASS (the chair's FINAL RULING of 2026-11-09 21:2x, admitted by the schema-41 rung at the
  // style wave's final tip). "played-worlds writer: a writer that runs only in campaign time and is dormant
  // in the birth corpus." Distinct from the save-time writer (a store or save path the corpus never runs)
  // and the conditional generator branch (a generator step the corpus runs without taking the branch): the
  // writer is DOMAIN code the corpus executes, behind a gate the birth corpus does not light. An entry here
  // must name the domain file that writes the key, and gate 0 proves the write is still there on every scan.
  'played-worlds-writer',
]);

export function assertExplainedWriterReason(reason, label = 'reason') {
  if (typeof reason !== 'string' || reason !== reason.trim()
    || reason.length < 1 || reason.length > 240
    || [...reason].some((character) => {
      const code = character.charCodeAt(0);
      return code <= 31 || code === 127;
    })) {
    throw new Error(`observed-shape explained-writer ${label} must be a 1-240 character trimmed single-line string`);
  }
  return reason;
}

/** Fail-closed at declaration: shape, grammar, and the class-(a) overlap. */
export function assertExplainedWriterExemptions(entries = EXPLAINED_WRITER_EXEMPTIONS) {
  if (!Array.isArray(entries)) {
    throw new Error('observed-shape EXPLAINED_WRITER_EXEMPTIONS must be an array of declared entries');
  }
  const guarded = new Set(CLASS_A_PROTECTED_IDENTITIES);
  const seen = new Set();
  for (const entry of entries) {
    const fields = Object.keys(entry || {}).sort().join(',');
    if (fields !== 'identity,mechanism,ruling,why,writer') {
      throw new Error(`observed-shape explained-writer exemption has noncanonical fields: ${JSON.stringify(entry)}`);
    }
    if (!/^\S+ on \S+$/.test(entry.identity)) {
      throw new Error(`observed-shape explained-writer exemption identity must be "<key> on <shape>"; received ${JSON.stringify(entry.identity)}`);
    }
    if (seen.has(entry.identity)) {
      throw new Error(`observed-shape explained-writer exemption repeats ${JSON.stringify(entry.identity)}`);
    }
    seen.add(entry.identity);
    if (!EXPLAINED_WRITER_MECHANISMS.includes(entry.mechanism)) {
      throw new Error(`observed-shape explained-writer exemption ${JSON.stringify(entry.identity)} claims an undeclared mechanism`
        + ` ${JSON.stringify(entry.mechanism)}; the admitted grounds are ${EXPLAINED_WRITER_MECHANISMS.join(', ')}.`
        + ' An OPEN-SPREAD tolerance is REFUSED as a basis (gate 4): it admits every key generically and so names none.');
    }
    if (!/^src\//.test(entry.writer) || !/\.(js|jsx)$/.test(entry.writer)) {
      throw new Error(`observed-shape explained-writer exemption ${JSON.stringify(entry.identity)} must name a repository-relative src/ writer; received ${JSON.stringify(entry.writer)}`);
    }
    if (typeof entry.why !== 'string' || entry.why.trim().length < 40) {
      throw new Error(`observed-shape explained-writer exemption ${JSON.stringify(entry.identity)} lacks a ruling and a substantive reason`);
    }
    assertExplainedWriterReason(entry.ruling, `ruling for ${JSON.stringify(entry.identity)}`);
    if (guarded.has(entry.identity)) {
      throw new Error(`observed-shape explained-writer exemption ${JSON.stringify(entry.identity)} is a CR-OSR-FREEZE-3-R2 class-(a)`
        + ' TRUE POSITIVE. A row banked as a real defect cannot be exempted as explained; re-triage it instead.');
    }
  }
  return entries;
}
assertExplainedWriterExemptions();

/**
 * ⭐⭐ GATE 0, EXECUTED. The declaration above is an ARGUMENT; this is the part
 * that cannot rot. Every entry's key must still be written, in one of the four
 * measured spellings, by the file it names — so a writer that is deleted,
 * renamed, or refactored away turns the exemption RED instead of leaving a
 * silent hole in the enforcement surface.
 *
 * ⚠ This reads the writer from the SCANNED TREE, which is content-addressed by
 * `scanTree`, so the evidence is bound to the same commit as the findings.
 */
export function assertExplainedWriterEvidence(
  entries = EXPLAINED_WRITER_EXEMPTIONS,
  { root = ROOT, readSource = (path) => readFileSync(join(root, path), 'utf8') } = {},
) {
  const evidence = [];
  for (const entry of entries) {
    const key = entry.identity.slice(0, entry.identity.indexOf(' on '));
    let source;
    try {
      source = readSource(entry.writer);
    } catch (error) {
      throw new Error(`observed-shape explained-writer exemption ${JSON.stringify(entry.identity)} names a writer that cannot be read: ${entry.writer}`, { cause: error });
    }
    const spellings = writeShapesIn(source, key);
    if (!spellings.length) {
      throw new Error(`observed-shape explained-writer exemption ${JSON.stringify(entry.identity)} is STALE:`
        + ` ${entry.writer} no longer writes ${JSON.stringify(key)} in any of the ${WRITE_SHAPE_SPELLINGS.length} measured`
        + ` write shapes (${WRITE_SHAPE_SPELLINGS.join(', ')}).`
        + ' Either the writer moved — re-point the entry — or the key genuinely lost its writer, in which'
        + ' case the reads are real findings again and the exemption must be DELETED, not repaired.');
    }
    evidence.push({ identity: entry.identity, key, writer: entry.writer, spellings });
  }
  return evidence;
}

/** Prove that the live schema's sparse tag map is exactly the declared explained-writer
 *  address set present in the numeric inventory. Envelope validation proves tag
 *  grammar; this helper binds those tags to the governed declarations. */
export function assertExplainedWriterRowTags(
  baseline,
  entries = EXPLAINED_WRITER_EXEMPTIONS,
) {
  validateSchema49Baseline(baseline);
  assertExplainedWriterExemptions(entries);
  const declarations = new Map(entries.map((entry) => [entry.identity, entry]));
  const genesis = baseline.frozenAtSha === baseline.migrationReview.subjectSha;
  for (const [file, row] of Object.entries(baseline.inventory)) {
    for (const identity of Object.keys(row)) {
      const declaration = declarations.get(identity);
      const tag = baseline.rowTags[file]?.[identity];
      if (declaration && !tag) {
        throw new Error(`observed-shape explained-writer inventory address lacks its row tag: ${file} / ${identity}`);
      }
      if (!declaration && tag) {
        throw new Error(`observed-shape undeclared inventory address carries a forged explained-writer row tag: ${file} / ${identity}`);
      }
      if (tag && genesis && tag.reason !== declaration.ruling) {
        throw new Error(`observed-shape schema-${BASELINE_SCHEMA} migration-genesis tag reason disagrees with its declaration: ${file} / ${identity}`);
      }
    }
  }
  for (const [file, row] of Object.entries(baseline.rowTags)) {
    for (const identity of Object.keys(row)) {
      if (!Object.hasOwn(baseline.inventory[file] || {}, identity)) {
        throw new Error(`observed-shape explained-writer row tag is orphaned: ${file} / ${identity}`);
      }
      if (!declarations.has(identity)) {
        throw new Error(`observed-shape explained-writer row tag names an undeclared identity: ${file} / ${identity}`);
      }
    }
  }
  return baseline;
}

/** A tag reason is append-only unless its exact numeric address grows. Same
 * count, shrink, and disappearance may preserve or prune metadata but cannot
 * rewrite the surviving reason. */
export function assertExplainedWriterTagTransition(previous, next) {
  assertExplainedWriterRowTags(previous);
  assertExplainedWriterRowTags(next);
  for (const [file, row] of Object.entries(next.rowTags)) {
    for (const [identity, tag] of Object.entries(row)) {
      const prior = previous.rowTags?.[file]?.[identity];
      if (!prior) continue;
      const priorCount = previous.inventory[file][identity];
      const nextCount = next.inventory[file][identity];
      if (nextCount <= priorCount && tag.reason !== prior.reason) {
        throw new Error(`observed-shape explained-writer tag reason changed without numeric growth: ${file} / ${identity}`);
      }
    }
  }
  return next;
}

/**
 * GATE 1, on demand. Zero commits touching `<key>:` anywhere in history means no
 * human ever could have supplied the field, so an authored-input (M8) story is
 * IMPOSSIBLE and the row must be triaged some other way. Exported for triage
 * lanes and pinned by a test; deliberately NOT wired into `run()` — see the
 * admission law above.
 */
export function authoredInputHistoryCommits(key, { root = ROOT } = {}) {
  if (typeof key !== 'string' || !key || /\s/.test(key)) {
    throw new Error(`observed-shape authored-input history probe requires a whitespace-free key; received ${JSON.stringify(key)}`);
  }
  return execFileSync('git', ['log', '--all', '--format=%H', `-S${key}:`, '--', 'src'], {
    cwd: root, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024,
  }).trim().split('\n').filter(Boolean);
}

/**
 * Post-scan, PRE-INVENTORY, and LAST in the declared chain — downstream of M6,
 * M11 and M12. Same contract as all three: `stats` passes through BY IDENTITY,
 * so the anti-vacuity floor keeps measuring the DETECTOR's reach and no
 * exemption can be added to hide a corpus that stopped observing.
 *
 * ⚠ HEURISTIC LEG ONLY, for the same reason the family filter is: the exemption
 * is keyed on the leaf-name identity, which the exact leg does not speak.
 */
export function applyExplainedWriterFilter({
  scanMode, scan, entries = EXPLAINED_WRITER_EXEMPTIONS, evidence,
}) {
  assertExplainedWriterExemptions(entries);
  if (scanMode !== BASELINE_SCAN_MODE) {
    return {
      ...scan,
      findings: scan.findings,
      stats: scan.stats,
      explainedWriters: {
        applied: false, banked: 0, bankedIdentities: [], evidence: evidence || [],
      },
    };
  }
  const exempt = new Map(entries.map((entry) => [entry.identity, entry]));
  // ⚠ THE KEY PRE-FILTER IS NOT A SECOND SPELLING OF THE IDENTITY — the decision
  // still goes through `identityOf`, the one home for that spelling. It exists so
  // the canonical minter is invoked ONLY on findings that could possibly be
  // banked, exactly as the shape-family filter does. That matters beyond speed:
  // `identityOf` asserts a canonical repository-relative path, so minting one for
  // EVERY finding would throw on a planted probe living outside the tree — which
  // is a legitimate thing for a mutant harness to scan and not something a filter
  // should get an opinion about.
  const exemptKeys = new Set([...exempt.keys()].map((identity) => identity.slice(0, identity.indexOf(' on '))));
  const banked = new Set();
  let bankedCount = 0;
  for (const finding of scan.findings) {
    if (!exemptKeys.has(finding.key)) continue;
    const identity = identityOf(finding);
    if (exempt.has(identity)) {
      banked.add(identity);
      bankedCount += 1;
    }
  }
  return {
    ...scan,
    findings: scan.findings,
    stats: scan.stats,
    explainedWriters: {
      applied: true,
      banked: bankedCount,
      bankedIdentities: [...banked].sort(),
      evidence: evidence || [],
    },
  };
}

/** Said out loud on every human-facing run, the way the scope exclusion is. */
export function explainedWriterNotice(explainedWriters, entries = EXPLAINED_WRITER_EXEMPTIONS) {
  if (!explainedWriters?.applied) {
    return 'M8/M9 explained-writer bank: NOT APPLIED (exact-origin probe keeps the raw detector output).';
  }
  return `M8/M9 explained-writer bank (H26 / CR-OSR-FREEZE-6-R2): ${entries.length} declared identit(ies)`
    + ` whose writer the GENERATION corpus never runs; banked and enforced ${explainedWriters.banked} read(s)`
    + ` across ${explainedWriters.bankedIdentities.length} of them on this scan.`
    + ' Each entry names its writer and its key must still be written there, in one of the four measured'
    + ' write shapes, or the scan refuses. No class-(a) TRUE POSITIVE may be exempted.';
}

/**
 * ⭐⭐ THE BANK FENCE (schema 20) — THE WRITE REFUSES TO STRAND THE BANK'S HAND-OWNED TWINS.
 *
 * ── THE DEFECT, THREE TIMES ──────────────────────────────────────────────────
 * The walker keeps HAND-OWNED twins of register figures, and a twin went stale three
 * separate times, each landing the suite red at a commit whose diff explained nothing:
 * TE-INSTR-1 (the triple `reads`/`identities`/`files`, literal beside a register that
 * held the same three), the WAR landing `18df1bb3d` (the triple moved beneath a train in
 * flight), and `1637f85d1` on 2026-09-18 — the schema-19 re-freeze `fe021a487` moved the
 * register's bank 62/41 -> 60/39 touching exactly ONE file, the walker's literal stayed at
 * 62/41, and the walker was RED AT THE TIP ITSELF, blocking every later lane's gate until
 * three lanes had independently reproduced it against a pristine archive.
 *
 * The triple was cured by reading it from the register (TE-INSTR-1 repair 2). The BANK
 * could not be: it is the one figure a derived re-freeze may never RAISE, so it keeps a
 * hand-written literal by ruling, and a red on that literal is the governed event
 * announcing itself. The ruling is sound and is NOT undone here — deriving the bank from
 * the register would make the walker's arm a self-comparison and silence the next move.
 *
 * ── WHY THE TWIN STRANDS, STRUCTURALLY ───────────────────────────────────────
 * The act that moves the register is THIS SCRIPT'S `--write`, a tool run, landed in a
 * commit of its own; the reasoning that knows the new figure is a rung docblock, prose;
 * and the twin lives in a test file the tool never read. Three homes, no edge between
 * them. Nothing short of the write itself reading the twin fires at the moment of the
 * act: a pre-commit hook resolves to the MAIN checkout's `.husky/pre-commit` in every
 * worktree (husky's shim reads `$(dirname "$(dirname "$0")")`), and a test-time assertion
 * fires at the next tip — which is the failure, not the fence.
 *
 * ── THE FENCE: THREE INDEPENDENT PRODUCTIONS, PAIRWISE COMPARED ─────────────
 *   1. THE LITERAL — `tests/lint/observedShapeBank.literal.js`, hand-owned, the whole
 *      register-side bank declaration: the total pair AND the per-identity map (the
 *      walker held BOTH by hand, and a fence on the total alone would have let the map
 *      strand at the very next move). The walker pins that file to be a BARE literal —
 *      no import, no call — so it can never quietly become a derivation.
 *   2. THE REGISTER — derived by this write from one scan (`bankOf`).
 *   3. THE DECLARATION — at a rung, the migration script's `declaredBankOf(target)`: the
 *      post-bank the rung author MEASURED and wrote down as data, where it used to be a
 *      sentence in the docblock.
 * Every `--write` (plain shrink, `--raise-explained-writer`, `--migrate-schema`) refuses
 * unless LITERAL equals REGISTER; a migration write additionally refuses unless the
 * DECLARATION equals REGISTER. The walker keeps asserting REGISTER equals LITERAL at the
 * gate. Nothing is derived from the register on the literal's side; a lane that moves
 * the bank moves the literal IN THE SAME COMMIT, or the register does not move at all.
 *
 * ⚠ THE LITERAL MODULE IS NOT A GOVERNED INPUT, ON PURPOSE. `dirtyInputsFor` watches
 * `src/`, the register and the eleven tool files; `tests/lint/` is none of those, so a
 * lane edits the literal FIRST, then runs the write on what is still a clean chain, and
 * commits both together. Making the module a detector input would cost a rung per bank
 * shrink, which is a heavier law than the one it replaces.
 */
export const BANK_LITERAL_MODULE = 'tests/lint/observedShapeBank.literal.js';

/**
 * The bank of a register: banked reads across tagged addresses, and the same pair per
 * DECLARED identity in roster order — a declaration that banks nothing reads 0/0 rather
 * than vanishing, because "declared and unexercised" and "retired" are different facts.
 * `rowTags` decides which addresses are banked; `inventory` supplies their multiplicity.
 */
export function bankOf(inventory, rowTags, entries = EXPLAINED_WRITER_EXEMPTIONS) {
  const addresses = Object.entries(rowTags || {}).flatMap(([file, row]) => (
    Object.keys(row).map((identity) => ({ file, identity, count: inventory[file][identity] }))
  ));
  const byIdentity = {};
  for (const { identity } of entries) {
    const matches = addresses.filter((address) => address.identity === identity);
    byIdentity[identity] = {
      reads: matches.reduce((sum, address) => sum + address.count, 0),
      addresses: matches.length,
    };
  }
  return {
    reads: addresses.reduce((sum, address) => sum + address.count, 0),
    addresses: addresses.length,
    byIdentity,
  };
}

const bankPhrase = ({ reads, addresses }) => (
  `${reads} banked read(s) across ${addresses} tagged address(es)`
);

/** The default `readBankLiteral`: the hand-owned module, imported fresh at write time. */
async function readBankLiteralModule() {
  const module = await import(pathToFileURL(join(ROOT, BANK_LITERAL_MODULE)).href);
  return module.OBSERVED_SHAPE_BANK_LITERAL;
}

/**
 * The fence itself, run against the baseline a `--write` is ABOUT to freeze and before a
 * byte is written. Pure over its arguments so the sentinel can drive every refusal.
 * Returns the derived bank so the write can say what it froze.
 */
export function assertBankTwins({
  next, literal, declared, migration, targetSchema = BASELINE_SCHEMA,
}) {
  const derived = bankOf(next.inventory, next.rowTags);
  if (!literal || typeof literal !== 'object') {
    throw new Error(`observed-shape bank fence: ${BANK_LITERAL_MODULE} did not yield the hand-owned bank literal;`
      + ' the write cannot prove the walker\'s twins agree with the register it would freeze.');
  }
  if (canonicalJson(literal) !== canonicalJson(derived)) {
    const drift = Object.keys(derived.byIdentity)
      .filter((identity) => (
        canonicalJson(derived.byIdentity[identity]) !== canonicalJson(literal.byIdentity?.[identity])
      ))
      .map((identity) => `    ${identity}: register ${JSON.stringify(derived.byIdentity[identity])},`
        + ` literal ${JSON.stringify(literal.byIdentity?.[identity] ?? null)}`);
    throw new Error(`observed-shape bank fence: this write would freeze a register banking ${bankPhrase(derived)},`
      + ` but ${BANK_LITERAL_MODULE} declares ${bankPhrase({ reads: literal.reads, addresses: literal.addresses })}.\n`
      + (drift.length ? `  per-identity disagreement:\n${drift.join('\n')}\n` : '')
      + '  The hand-owned literal MUST move in the same commit as the register: edit that module to the register\'s\n'
      + '  figures above (a shrink is lawful by hand; a growth only ever arrives through --raise-explained-writer or\n'
      + '  a governed rung, and this write IS that landing), then re-run this write. tests/lint is not a governed\n'
      + '  input, so the chain stays clean. Never derive the literal from the register — that silences the next move.');
  }
  if (migration) {
    if (!declared || !Number.isSafeInteger(declared.bankedReads) || !Number.isSafeInteger(declared.taggedRows)) {
      throw new Error(`observed-shape bank fence: the schema-${targetSchema} rung declares no post-move bank;`
        + ' every rung from 19 onward states its bank as data (`declaredBankOf` in migrate-observed-shape-readers.mjs).');
    }
    if (declared.bankedReads !== derived.reads || declared.taggedRows !== derived.addresses) {
      throw new Error(`observed-shape bank fence: the schema-${targetSchema} rung declares a post-move bank of`
        + ` ${declared.bankedReads} banked read(s) across ${declared.taggedRows} tagged address(es), but this re-freeze`
        + ` measured ${bankPhrase(derived)}. A rung's bank is MEASURED, never predicted from the delta: re-measure,`
        + ' correct the declaration, and re-cut the rung before its write.');
    }
  }
  return derived;
}

export function sourceFiles(root = ROOT) {
  const out = [];
  (function walk(d) {
    for (const e of readdirSync(d)) {
      const p = join(d, e);
      if (statSync(p).isDirectory()) walk(p);
      else if (isObservedShapeScanPath(p)) out.push(p);
    }
  }(join(root, 'src')));
  return out.sort();
}

/** Complete JavaScript subject inputs. The scan omits generated JS and cannot
 * parse JSON, while executed producers may consume both; all are still bound. */
export function subjectFiles(root = ROOT) {
  const out = [];
  (function walk(d) {
    for (const entry of readdirSync(d)) {
      const path = join(d, entry);
      if (statSync(path).isDirectory()) walk(path);
      else if (isObservedShapeSubjectPath(path)) out.push(path);
    }
  }(join(root, 'src')));
  return out.sort();
}

export function executionInputFiles(root = ROOT) {
  return [...new Set([...subjectFiles(root), ...scannerToolFiles(root)])].sort();
}

/** The stable identity of a finding under the BASELINE AUTHORITY: WHICH key, on
 * WHICH observed shape. Never the line — see the header note on why line numbers
 * are excluded. Targeted exact probes address findings through
 * `artifactIdentityOf('exact-origin', …)` instead; that spelling is the RETIRED
 * schema-3 definition and cannot enter a schema-4 inventory. */
export function identityOf(finding) {
  return artifactIdentityOf(BASELINE_SCAN_MODE, finding);
}

/** Per-file, per-identity counts, forward-slash normalized so the ratchet reads
 *  the same on every platform. Both levels are sorted so a re-freeze produces a
 *  reviewable diff rather than a reshuffle. */
export function inventoryOf(findings) {
  return artifactInventoryOf(BASELINE_SCAN_MODE, findings);
}

/**
 * Normalize one baseline row to `{identity: multiplicity}`. A BARE NUMBER is the
 * retired count-only form and is REFUSED rather than accepted: silently reading
 * `10` as "any ten findings you like" is precisely the identity-swap hole this
 * ratchet was rebuilt to close, so a hand-edit back to it must fail loudly.
 *
 * ⭐ CR-OSR-FREEZE-8: this used to carry its OWN copy of the row law, untested,
 * beside the copy inside the envelope validator. It now delegates to the single
 * home in `observed-shape-baseline.mjs` so the two cannot drift.
 */
export function rowOf(row, file = '') {
  return assertBaselineRow(row, file);
}

/**
 * ⭐⭐ CR-OSR-FREEZE-7 — THE UNREVIEWED-UI COHORT, BANKED AS MACHINERY.
 *
 * Making the heuristic leg the gate authority pulls `src/components/` into
 * direct enforcement. Those rows enter the genesis REVIEWED-AS-A-COHORT rather
 * than individually triaged, and the ruling is explicit that they must stay
 * QUERYABLE and never be silently absorbed. So the cohort is a derivation over
 * whatever inventory it is handed — never a transcribed number that can rot
 * away from the artifact it describes — and it is printed on every human-facing
 * run beside the scope notice.
 */
export const UNREVIEWED_UI_COHORT = Object.freeze({
  tag: 'UNREVIEWED-UI',
  ruling: 'CR-OSR-FREEZE-7',
  scopes: EXACT_SCAN_EXCLUDED_SCOPE,
});

/** Files / identities / counts of one inventory restricted to `scopes`. */
export function cohortOf(inventory, scopes = UNREVIEWED_UI_COHORT.scopes) {
  const files = Object.keys(inventory || {})
    .filter((file) => scopes.some((scope) => file.startsWith(scope)))
    .sort();
  let identities = 0;
  let counts = 0;
  for (const file of files) {
    for (const count of Object.values(inventory[file])) {
      identities += 1;
      counts += count;
    }
  }
  return { files: files.length, identities, counts, paths: files };
}

/** Say the cohort out loud wherever the scope notice is said. */
export function cohortNotice(inventory, cohort = UNREVIEWED_UI_COHORT) {
  const { files, identities, counts } = cohortOf(inventory, cohort.scopes);
  return `${cohort.ruling} ${cohort.tag} cohort (${cohort.scopes.join(', ')}):`
    + ` ${files} file(s) / ${identities} identit(ies) / ${counts} read(s), banked in the`
    + ' frozen inventory and PER-ROW TRIAGED under CR-OSR-FREEZE-7 (the dispositions live in the'
    + ' chair\'s record, not here). These are ENFORCED, not excluded:'
    + ' CR-OSR-SCOPE-1 removes them from EXACT resolution only.';
}

/** The failure message IS the documentation — see "ratchet kindness". */
export function ratchetMessage(file, rows) {
  const detail = rows.map(({ identity, count, ceiling }) => (ceiling === 0
    ? `    NEW      ${identity} — ${count} read(s); this file has no frozen row for it (ceiling 0)`
    : `    OVER     ${identity} — ${count} read(s); frozen ceiling is ${ceiling}`)).join('\n');
  return `${file}: read(s) of a key no writer produces, outside the frozen inventory:\n${detail}\n`
    + '  A guarded read of a key the real generator never writes cannot throw — it\n'
    + '  degrades to a default, and the arm behind it is dead on every generated world.\n'
    + '  A NEW row means a fresh one landed even if this file\'s TOTAL did not move: the\n'
    + '  inventory is addressed by finding IDENTITY, not by count, so a swap cannot hide.\n'
    + '  TO COMPLY: read a key the producer actually writes, or delete the dead arm.\n'
    + '    The authority is a real run, not a typedef: `node scripts/check-observed-shape-readers.mjs --report`\n'
    + '    prints the shape and the keys it was observed carrying.\n'
    + '  TO SHRINK: fixed a site? From a clean committed tree, run the governed\n'
    + '    `node scripts/check-observed-shape-readers.mjs --write` re-freeze. It re-derives\n'
    + '    every row and may only lower or delete ordinary debt; never hand-edit this baseline.\n'
    + '    Never raise a number, never add a file, never add an identity.';
}

/** Say the scope reduction out loud on every human-facing run. A silent
 *  exclusion is the failure mode CR-OSR-SCOPE-1 exists to prevent. */
export function excludedScopeNotice(scopes, stats) {
  if (!scopes?.length) return 'scan scope: the WHOLE scanned tree (no declared exclusion).';
  return `⚠ DECLARED SCOPE EXCLUSION (CR-OSR-SCOPE-1): read sites under ${scopes.join(', ')}`
    + ` were NOT exactly resolved — ${stats?.excludedReadFiles ?? 0} of ${stats?.files ?? 0} indexed`
    + ' file(s). They remain in the program index and are covered by the heuristic'
    + ' (legacy-leaf) detector, which is handed the unfiltered file list.';
}

/**
 * The measurement that makes every green here mean something.
 *
 * ⚠ THE MODE IS EXPLICIT AND DEFAULTS TO THE EXACT INSTRUMENT, not to the gate
 * authority. The two sentinels are different RECORDS — `exact-origin` carries
 * thirteen fields including the origin and traversal-loss counters,
 * `legacy-leaf` carries three — so a caller comparing one against a baseline
 * frozen from the other silently compares nothing. Callers that mean the
 * baseline authority pass `BASELINE_SCAN_MODE` and say so.
 */
export function sentinelOf(corpus, stats, scanMode = 'exact-origin') {
  return scanSentinelOf(scanMode, corpus, stats, SCAN_CONFIG);
}

/**
 * ANTI-VACUITY. This walker's real failure mode is not a false finding — it is a
 * corpus that quietly stops observing. A renamed simulation flag, a producer
 * that throws and is swallowed, a shape that stops being reached: every one of
 * them EMPTIES the observed key sets, and an empty corpus makes the ratchet
 * green while proving nothing. So the frozen figures are floored at 90%, the
 * `fullTypecheckRatchet` scope-sentinel idiom one layer up.
 */
export function sentinelFailures(sentinel, frozen) {
  if (!frozen) return [];
  const out = [];
  for (const [k, floorPct] of [
    ['usableShapes', 0.9], ['totalKeys', 0.9], ['usableOrigins', 0.9],
    ['originKeys', 0.9], ['transitions', 0.9], ['resolvedReads', 0.9],
    ['resolvedOrigins', 0.9],
  ]) {
    const floor = Math.floor((frozen[k] || 0) * floorPct);
    if (frozen[k] && sentinel[k] < floor) {
      out.push(`${k}: ${sentinel[k]} < ${floor} (90% of the frozen ${frozen[k]}) — the corpus or the resolver`
        + ' collapsed, so a pass here would be VACUOUS. Fix the producer/scan before touching the inventory.');
    }
  }
  if ((sentinel.depthTruncations || 0) !== 0) {
    out.push(`depthTruncations: ${sentinel.depthTruncations} — the corpus walker or resolver silently abandoned a provenance path; remove the depth cause rather than baseline it.`);
  }
  if ((sentinel.cycleCuts || 0) !== 0) {
    out.push(`cycleCuts: ${sentinel.cycleCuts} — a corpus identity cycle or resolver recursion was cut; repair the producer/resolver rather than baseline the provenance loss.`);
  }
  return out;
}

/** Compare a fresh scan against the frozen inventory. */
/**
 * ⭐⭐ THE FOURTH DOOR — `VIRTUAL_DORMANT_WRITERS` (TE-OSHAPE-1, chair ruling ODQ §768.3).
 *
 * ── THE CLASS THIS DOOR EXISTS FOR ──────────────────────────────────────────
 * The three doors above admit reads whose writer the GENERATION corpus never RUNS: a
 * user action, a save-time writer, a store-layer writer, a declared alias. This door
 * admits a fourth, structurally different case that none of them fit and that the
 * instrument previously had no honest answer for at all:
 *
 *   A key written ONLY by a pulse writer standing behind a VIRTUAL simulation-rules
 *   flag — a flag that appears in neither DEFAULT_SIMULATION_RULES nor any preset
 *   spread, and which the corpus therefore never lights.
 *
 * The writer is real, it is in the scanned tree, and it writes the key on every lit
 * tick. But no corpus run can observe it, because lighting the flag is a PRODUCT
 * decision the chair has ruled on separately, so the read reads as "a key no writer
 * produces" forever. That verdict is FALSE, and this door is what proves it false —
 * live, on every scan, rather than by argument.
 *
 * ── WHY THIS DOOR DROPS RATHER THAN BANKS ───────────────────────────────────
 * M8/M9 BANKS its rows: they stay in the inventory as a ceiling. That cure is
 * unavailable here and the reason is mechanical, not stylistic — `--write` "may only
 * lower or delete ordinary debt; never raise a number, never add a file, never add an
 * identity", so a NEW virtual-dormant row can never acquire the ceiling that banking
 * requires. The explained-writer rows got theirs through governed schema migrations;
 * a door that needed a schema migration per subsystem would not be a door.
 * So a VERIFIED row's findings are CLEARED, exactly as M11 and M12 clear a read whose
 * verdict is provably wrong. The registry is the proof, and it is re-executed every run.
 *
 * ── AN UNVERIFIABLE ROW IS A LIE, NOT AN EXEMPTION ──────────────────────────
 * `assertVirtualDormantWriterEvidence` CONVICTS. It is not a warning and it does not
 * degrade to "admit nothing": a row whose writer no longer writes the key, whose flag
 * gate is gone or was never spelled by name, or whose flag has quietly stopped being
 * virtual (it now sits in the defaults or a preset, so the corpus DOES light it and
 * the read should be judged normally) makes the whole scan throw. The failure mode this
 * refuses is the one every exemption list eventually grows: a row that stopped being
 * true, still silently admitting a read nobody re-checked.
 *
 * @type {ReadonlyArray<{ identity: string, writer: string, key: string, flag: string,
 *   lighting: string, charter: string }>}
 */
export const VIRTUAL_DORMANT_WRITERS = Object.freeze([
  Object.freeze({
    identity: 'treasury on economicState',
    writer: 'src/domain/worldPulse/treasury.js',
    key: 'treasury',
    flag: 'treasuryEnabled',
    lighting: 'A1.21 as answered by Q10 (ODQ 763.2): lighting belongs to the PRESET TABLE, and'
      + ' the key ships lit in dramatic_campaign / living_realm / full_simulation ONLY AFTER'
      + " W-COIN-2's band chip lands, so a lit world is never glance-blind about a stock it"
      + ' cannot see. Until that tip the flag is dark on every owner-presented surface, which is'
      + ' precisely why no corpus run can observe the record: the treasury opens at the first LIT'
      + ' tick and a dark world carries no key at all (a key is a byte). The writer is'
      + ' advanceTreasury, the ONE pulse writer, and it reads the flag through treasuryActive'
      + ' before it reads anything else.',
    charter: 'ODQ 768.3 (TE-OSHAPE-1) enrolling the row; ODQ 763.2-Q10 ruling the lighting',
  }),
  Object.freeze({
    identity: 'fromSid on grievance',
    writer: 'src/domain/worldPulse/envoyChanceMeeting.js',
    companion: 'src/domain/worldPulse/envoyChanceMeetingStage.js',
    key: 'fromSid',
    flag: 'chanceEncountersEnabled',
    lighting: "ENC-3 (DESIGN_ENCOUNTERS §5.5, ruled §893.3). `chanceEncountersEnabled` is VIRTUAL: measured absent from DEFAULT_SIMULATION_RULES and from all SEVEN preset spreads, so it is false everywhere by ABSENCE and no corpus run can light it. The write is real and was EXECUTED to prove it: 360 lit runs (3 postures x 120 seeds) produced 5 `exposed` outcomes, each writing this grievance with exactly {fromSid, toSid, incidentType} -- the same three names the stage reads. ⚠ THE ARM WAS GENUINELY DEAD UNTIL §893: the stage's traveller projection omitted `band`, so no meeting could occur at all and the observed-shape corpus recorded a world in which this really was unreachable. That corpus reading was TRUE about the corpus and FALSE as an inference about the code; curing `band` is what let the write be observed. The gate is not in the writer BY DESIGN -- the leaf is PURE and the stage owns the ONE gate read, which that subsystem's own polarity census pins at exactly one site.",
    charter: 'ODQ 768.3 (TE-OSHAPE-1) enrolling the row; §893.3 ruling the clause-2 companion widening and the clause-1 shape-scoping that had to land with it',
  }),
  Object.freeze({
    identity: 'toSid on grievance',
    writer: 'src/domain/worldPulse/envoyChanceMeeting.js',
    companion: 'src/domain/worldPulse/envoyChanceMeetingStage.js',
    key: 'toSid',
    flag: 'chanceEncountersEnabled',
    lighting: "ENC-3 (DESIGN_ENCOUNTERS §5.5, ruled §893.3). `chanceEncountersEnabled` is VIRTUAL: measured absent from DEFAULT_SIMULATION_RULES and from all SEVEN preset spreads, so it is false everywhere by ABSENCE and no corpus run can light it. The write is real and was EXECUTED to prove it: 360 lit runs (3 postures x 120 seeds) produced 5 `exposed` outcomes, each writing this grievance with exactly {fromSid, toSid, incidentType} -- the same three names the stage reads. ⚠ THE ARM WAS GENUINELY DEAD UNTIL §893: the stage's traveller projection omitted `band`, so no meeting could occur at all and the observed-shape corpus recorded a world in which this really was unreachable. That corpus reading was TRUE about the corpus and FALSE as an inference about the code; curing `band` is what let the write be observed. The gate is not in the writer BY DESIGN -- the leaf is PURE and the stage owns the ONE gate read, which that subsystem's own polarity census pins at exactly one site.",
    charter: 'ODQ 768.3 (TE-OSHAPE-1) enrolling the row; §893.3 ruling the clause-2 companion widening and the clause-1 shape-scoping that had to land with it',
  }),
  Object.freeze({
    identity: 'incidentType on grievance',
    writer: 'src/domain/worldPulse/envoyChanceMeeting.js',
    companion: 'src/domain/worldPulse/envoyChanceMeetingStage.js',
    key: 'incidentType',
    flag: 'chanceEncountersEnabled',
    lighting: "ENC-3 (DESIGN_ENCOUNTERS §5.5, ruled §893.3). `chanceEncountersEnabled` is VIRTUAL: measured absent from DEFAULT_SIMULATION_RULES and from all SEVEN preset spreads, so it is false everywhere by ABSENCE and no corpus run can light it. The write is real and was EXECUTED to prove it: 360 lit runs (3 postures x 120 seeds) produced 5 `exposed` outcomes, each writing this grievance with exactly {fromSid, toSid, incidentType} -- the same three names the stage reads. ⚠ THE ARM WAS GENUINELY DEAD UNTIL §893: the stage's traveller projection omitted `band`, so no meeting could occur at all and the observed-shape corpus recorded a world in which this really was unreachable. That corpus reading was TRUE about the corpus and FALSE as an inference about the code; curing `band` is what let the write be observed. The gate is not in the writer BY DESIGN -- the leaf is PURE and the stage owns the ONE gate read, which that subsystem's own polarity census pins at exactly one site.",
    charter: 'ODQ 768.3 (TE-OSHAPE-1) enrolling the row; §893.3 ruling the clause-2 companion widening and the clause-1 shape-scoping that had to land with it',
  }),
]);

/** Structural law for the fourth door's registry. Runs at module load. */
export function assertVirtualDormantWriters(entries = VIRTUAL_DORMANT_WRITERS) {
  if (!Array.isArray(entries)) {
    throw new Error('observed-shape VIRTUAL_DORMANT_WRITERS must be an array of declared entries');
  }
  const guarded = new Set(CLASS_A_PROTECTED_IDENTITIES);
  const explained = new Set(EXPLAINED_WRITER_EXEMPTIONS.map(({ identity }) => identity));
  const seen = new Set();
  for (const entry of entries) {
    const fields = Object.keys(entry || {}).sort().join(',');
    if (fields !== 'charter,flag,identity,key,lighting,writer'
      && fields !== 'charter,companion,flag,identity,key,lighting,writer') {
      throw new Error(`observed-shape virtual-dormant writer has noncanonical fields: ${JSON.stringify(entry)}`);
    }
    if (!/^\S+ on \S+$/.test(entry.identity)) {
      throw new Error(`observed-shape virtual-dormant writer identity must be "<key> on <shape>"; received ${JSON.stringify(entry.identity)}`);
    }
    if (seen.has(entry.identity)) {
      throw new Error(`observed-shape virtual-dormant writer repeats ${JSON.stringify(entry.identity)}`);
    }
    seen.add(entry.identity);
    // TWO DOORS ON ONE IDENTITY is how a deleted door hides behind a surviving one —
    // the estate's own law, and it applies between doors as much as within one.
    if (explained.has(entry.identity)) {
      throw new Error(`observed-shape virtual-dormant writer ${JSON.stringify(entry.identity)} is ALSO an explained-writer`
        + ' exemption. One identity, one door: a second door would let a deleted first pass unnoticed.');
    }
    if (entry.identity.slice(0, entry.identity.indexOf(' on ')) !== entry.key) {
      throw new Error(`observed-shape virtual-dormant writer ${JSON.stringify(entry.identity)} does not name key ${JSON.stringify(entry.key)}`);
    }
    if (!/^src\//.test(entry.writer) || !/\.(js|jsx)$/.test(entry.writer)) {
      throw new Error(`observed-shape virtual-dormant writer ${JSON.stringify(entry.identity)} must name a repository-relative src/ writer; received ${JSON.stringify(entry.writer)}`);
    }
    if (!/^[a-z][A-Za-z0-9]*Enabled$/.test(entry.flag)) {
      throw new Error(`observed-shape virtual-dormant writer ${JSON.stringify(entry.identity)} must name a "<x>Enabled" simulation-rules flag; received ${JSON.stringify(entry.flag)}`);
    }
    // ⭐ THE COMPANION IS OPTIONAL BUT NEVER IMPLICIT. A row may declare that the gate
    // lives in a DIFFERENT file from the write — see clause 2 — but it must NAME that
    // file, so an unexplained split still convicts. Same src/ shape law as the writer,
    // and it may not be the writer itself, which would be a row explaining nothing.
    if (entry.companion !== undefined) {
      if (!/^src\//.test(entry.companion) || !/\.(js|jsx)$/.test(entry.companion)) {
        throw new Error(`observed-shape virtual-dormant writer ${JSON.stringify(entry.identity)} must name a repository-relative src/ companion; received ${JSON.stringify(entry.companion)}`);
      }
      if (entry.companion === entry.writer) {
        throw new Error(`observed-shape virtual-dormant writer ${JSON.stringify(entry.identity)} names its own writer as its companion, which declares nothing; drop the field or name the gate's real home.`);
      }
    }
    if (typeof entry.lighting !== 'string' || entry.lighting.trim().length < 80) {
      throw new Error(`observed-shape virtual-dormant writer ${JSON.stringify(entry.identity)} lacks a substantive LIGHTING CONDITION —`
        + ' the row must say who lights the flag and when, because that is the whole reason the corpus cannot observe the write');
    }
    if (typeof entry.charter !== 'string' || !/\d/.test(entry.charter)) {
      throw new Error(`observed-shape virtual-dormant writer ${JSON.stringify(entry.identity)} must cite the minting charter by number`);
    }
    if (guarded.has(entry.identity)) {
      throw new Error(`observed-shape virtual-dormant writer ${JSON.stringify(entry.identity)} is a CR-OSR-FREEZE-3-R2 class-(a)`
        + ' TRUE POSITIVE. A row banked as a real defect cannot be admitted as a dormant writer; re-triage it instead.');
    }
  }
  return entries;
}
assertVirtualDormantWriters();

/**
 * The manifest text that decides whether a flag is VIRTUAL. Read as SOURCE rather than
 * imported: this script must not pull a domain module's import graph in to answer a
 * text question, and the estate's own flag census is itself a source scan.
 */
export const VIRTUAL_FLAG_MANIFEST = 'src/domain/worldPulse/simulationRules.js';

/**
 * Blank comment bodies and string/template CONTENTS while preserving every byte offset
 * and every newline, so a regex asks "is this EXECUTED?" rather than "is this written
 * down anywhere?".
 *
 * ⚠ IT IS USED FOR THE GATE CLAUSES ONLY, DELIBERATELY. The clause-1 write probe stays
 * on RAW bytes because one of its four measured spellings is `token-in-string-literal` —
 * routing that through a blanker would erase the very evidence it looks for. The
 * asymmetry is the ruinFilterRoster walker's, for the same reason it gives: the two
 * questions are different questions.
 */
function executedSourceOf(source) {
  return String(source)
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/\/\/[^\n]*/g, (m) => ' '.repeat(m.length))
    .replace(/(['"`])(?:\\.|(?!\1)[^\\])*\1/g, (m) => m[0] + m.slice(1, -1).replace(/[^\n]/g, ' ') + m[0]);
}

/**
 * ⭐⭐ THE CONVICTION ARM, EXECUTED. The declaration above is an ARGUMENT; this is the
 * part that cannot rot. Four things must hold for every row, and each is the negation
 * of a way the row could quietly become a lie:
 *   1. the named writer still WRITES the key (the M8 gate-0 probe, four spellings);
 *   2. the named writer still GATES on the flag, BY NAME, with the strict `=== true`
 *      idiom — a computed `.every()` conjunction attributes to no key and would leave
 *      the row claiming a gate no reader can find;
 *   3. the flag is still declared in ENGINE_GATED_VIRTUAL_RULE_KEYS — the estate's own
 *      manifest of keys that are gated but appear in NO defaults and NO preset;
 *   4. the flag is still UNLIT — absent from DEFAULT_SIMULATION_RULES (4a) and lit
 *      `true` nowhere else in the manifest (4b, the preset override spreads). The
 *      moment either holds, the corpus WILL observe the write and the read must be
 *      judged normally: the row has to die then, not outlive its own premise.
 * Any failure THROWS, naming the row and the clause. An unverifiable row is a lie.
 *
 * ⚠ 4b EXISTS BECAUSE 4a's WINDOW WAS THE WHOLE OF CLAUSE 4 AND COULD NOT SEE THE
 * NORMAL LIGHTING PATH (E-T2-7, cured by lane T9). 4a slices the manifest between the
 * `DEFAULT_SIMULATION_RULES` and `ENGINE_GATED_VIRTUAL_RULE_KEYS` declarations, and the
 * ENTIRE preset table sits beyond that slice — measured on this manifest, 41 of the 52
 * `<x>Enabled: true` lights in the file are outside the window and only 11 inside it.
 * Since a preset override spread is how every virtual flag in this estate is actually
 * lit (WAVES, ONE_REGEN, the eight war sub-flags), the clause could not fire for the
 * path it was written to watch. 4b therefore reads the WHOLE executed manifest rather
 * than a window: there is no boundary left to drift, and moving the preset table cannot
 * re-open the hole.
 */
export function assertVirtualDormantWriterEvidence(
  entries = VIRTUAL_DORMANT_WRITERS,
  { root = ROOT, readSource = (path) => readFileSync(join(root, path), 'utf8') } = {},
) {
  const evidence = [];
  for (const entry of entries) {
    let writerSource;
    try {
      writerSource = readSource(entry.writer);
    } catch {
      throw new Error(`observed-shape virtual-dormant writer ${JSON.stringify(entry.identity)} names a writer that cannot be read: ${entry.writer}`);
    }
    // ⛔ CLAUSE 1 IS SHAPE-SCOPED, and it was not always: it used to ask whether the key
    // appeared in ANY write shape anywhere in the file, which let a row name a pure READER
    // as its writer and pass on its own read site (an argument list read as `shorthand`, a
    // re-emission onto another shape read as `property`). The identity already names the
    // shape; the clause now uses it. See `writeShapesOnShapeIn`.
    const shape = entry.identity.slice(entry.identity.indexOf(' on ') + 4);
    const spellings = writeShapesOnShapeIn(writerSource, entry.key, shape);
    if (!spellings.length) {
      throw new Error(`observed-shape virtual-dormant writer ${JSON.stringify(entry.identity)} is UNVERIFIABLE (clause 1):`
        + ` ${entry.writer} writes no ${JSON.stringify(entry.key)} INSIDE a ${JSON.stringify(shape)} literal, in any of the`
        + ` ${WRITE_SHAPE_SPELLINGS.length} measured write shapes (${WRITE_SHAPE_SPELLINGS.join(', ')}).`
        + ' A key written onto some other shape, or merely passed as an argument, is not a write of THIS'
        + ' identity. An unverifiable row is a lie, not an exemption.');
    }
    // ⭐⭐ CLAUSE 2 ACCEPTS A GATE IN A NAMED COMPANION, BECAUSE A PURE LEAF SHOULD NOT
    // CARRY A FLAG. The clause once required the gate in the writer itself, which assumed
    // one file both writes the key and reads the flag. A better-built subsystem splits
    // them: ENCOUNTERS has a PURE leaf that computes receipts and a STAGE that owns the
    // one gate read. Under the old clause the only way to enrol such a row was to spell
    // the flag inside the pure leaf — degrading the product to satisfy the tool, and
    // reddening `characterDrift`-style closures plus that subsystem's own polarity census,
    // which pins the gate at EXACTLY ONE site. Two instruments in tension means one has
    // the narrower premise; this was the narrower one.
    //
    // ⚠ THE COMPANION MUST BE NAMED BY THE ROW. The gate is searched in the writer FIRST
    // and in the companion only if the row declared one, so a split nobody wrote down
    // still convicts exactly as before.
    const gateRe = new RegExp(
      `\\b(?:rules|simulationRules)\\s*\\)?\\s*\\??\\.\\s*${escapeForRegExp(entry.flag)}\\s*===\\s*true`,
    );
    let gateHome = gateRe.test(executedSourceOf(writerSource)) ? entry.writer : '';
    if (!gateHome && entry.companion) {
      let companionSource;
      try {
        companionSource = readSource(entry.companion);
      } catch {
        throw new Error(`observed-shape virtual-dormant writer ${JSON.stringify(entry.identity)} names a companion that cannot be read: ${entry.companion}`);
      }
      if (gateRe.test(executedSourceOf(companionSource))) gateHome = entry.companion;
    }
    if (!gateHome) {
      throw new Error(`observed-shape virtual-dormant writer ${JSON.stringify(entry.identity)} is UNVERIFIABLE (clause 2):`
        + ` neither ${entry.writer}${entry.companion ? ` nor its declared companion ${entry.companion}` : ''}`
        + ` carries a by-name strict \`${entry.flag} === true\` gate. A row may not claim a`
        + ' gate no reader can find; spell it by name, name the companion that holds it, or retire the row.');
    }
    let manifestSource;
    try {
      manifestSource = readSource(VIRTUAL_FLAG_MANIFEST);
    } catch {
      throw new Error(`observed-shape virtual-dormant writer verification cannot read ${VIRTUAL_FLAG_MANIFEST}`);
    }
    const manifestBody = manifestSource.slice(manifestSource.indexOf('ENGINE_GATED_VIRTUAL_RULE_KEYS = Object.freeze(['));
    const declaredVirtual = manifestSource.includes('ENGINE_GATED_VIRTUAL_RULE_KEYS = Object.freeze([')
      && new RegExp(`'${escapeForRegExp(entry.flag)}'`).test(manifestBody.slice(0, manifestBody.indexOf('\n]);') + 4));
    if (!declaredVirtual) {
      throw new Error(`observed-shape virtual-dormant writer ${JSON.stringify(entry.identity)} is UNVERIFIABLE (clause 3):`
        + ` ${entry.flag} is not declared in ENGINE_GATED_VIRTUAL_RULE_KEYS. Only a key the estate itself`
        + ' calls engine-gated-and-virtual can claim that the corpus never lights it.');
    }
    const defaults = manifestSource.slice(
      manifestSource.indexOf('DEFAULT_SIMULATION_RULES'),
      manifestSource.indexOf('ENGINE_GATED_VIRTUAL_RULE_KEYS'),
    );
    if (new RegExp(`(?<![.\\w])${escapeForRegExp(entry.flag)}\\s*:`).test(executedSourceOf(defaults))) {
      throw new Error(`observed-shape virtual-dormant writer ${JSON.stringify(entry.identity)} is UNVERIFIABLE (clause 4):`
        + ` [4a, the defaults] ${entry.flag} is now declared in DEFAULT_SIMULATION_RULES, so the corpus DOES light it`
        + ' and this read must be judged normally. Retire the row rather than outliving its own premise.');
    }
    // 4b — THE PRESET LIGHT, read over the WHOLE executed manifest rather than a window,
    // because the window above cannot see the preset table at all (see the header). 4a
    // has already thrown for anything in the defaults, so in practice this clause reports
    // exactly what its message says: a light somewhere outside them.
    //
    // WHY `: true` AND NOT ANY DECLARATION. The corpus lights on `<x>Enabled: true`, so a
    // preset that declares the flag FALSE leaves the write unobservable and this row's
    // premise intact — convicting it here would be this instrument answering a question
    // that is not its own. That case is NOT unguarded: a preset declaration of either
    // polarity ends the key's VIRTUALITY, tests/lint/engineGatedRuleKeys.walker.test.js
    // convicts it by name ("declared in DEFAULT_SIMULATION_RULES or a preset spread, so it
    // is no longer VIRTUAL"), and the key's consequent removal from
    // ENGINE_GATED_VIRTUAL_RULE_KEYS trips clause 3 above. Clause 4 owns the LIGHTING
    // question; clause 3 owns the VIRTUALITY question, and the two meet at that removal.
    if (new RegExp(`(?<![.\\w])${escapeForRegExp(entry.flag)}\\s*:\\s*true`).test(executedSourceOf(manifestSource))) {
      throw new Error(`observed-shape virtual-dormant writer ${JSON.stringify(entry.identity)} is UNVERIFIABLE (clause 4):`
        + ` [4b, a preset light] ${entry.flag} is now lit \`true\` in ${VIRTUAL_FLAG_MANIFEST} outside the defaults —`
        + ' a preset override spread, which is how every virtual flag in this estate is actually lit. The corpus DOES'
        + ' observe the write from that moment and this read must be judged normally. Retire the row rather than'
        + ' outliving its own premise.');
    }
    evidence.push({ identity: entry.identity, writer: entry.writer, flag: entry.flag, spellings, gateHome });
  }
  return evidence;
}

/**
 * M13 — clear the reads a VERIFIED virtual-dormant writer explains. Runs LAST, after
 * the explained-writer bank, and only in the baseline scan mode. The evidence assert
 * runs FIRST at every call site: a stale row must red the scan, never quietly clear
 * nothing (which would read as a green while the door silently stopped working).
 */
export function applyVirtualDormantWriterFilter({
  scanMode, scan, entries = VIRTUAL_DORMANT_WRITERS,
}) {
  if (scanMode !== BASELINE_SCAN_MODE) {
    return { ...scan, virtualDormantWriters: { applied: false, cleared: 0, clearedIdentities: [] } };
  }
  assertVirtualDormantWriters(entries);
  const admitted = new Map(entries.map((entry) => [entry.identity, entry]));
  const admittedKeys = new Set(entries.map((entry) => entry.key));
  const cleared = new Set();
  let clearedCount = 0;
  const findings = scan.findings.filter((finding) => {
    if (!admittedKeys.has(finding.key)) return true;
    const identity = identityOf(finding);
    if (!admitted.has(identity)) return true;
    cleared.add(identity);
    clearedCount += 1;
    return false;
  });
  const clearedIdentities = [...cleared].sort();
  assertClassADebtPreserved(clearedIdentities, {
    instrument: 'observed-shape virtual-dormant writer door (TE-OSHAPE-1 / M13)',
    remedy: ' A row the chair banked as a REAL defect cannot be dismissed as a dormant writer.'
      + ' The scan is refused until the chair re-triages the row or the registry is narrowed.',
  });
  return {
    ...scan,
    findings,
    stats: scan.stats,
    virtualDormantWriters: {
      applied: true, cleared: clearedCount, clearedIdentities,
    },
  };
}

/** One line for the console, in the explained-writer notice's voice. */
export function virtualDormantWriterNotice(virtualDormantWriters, entries = VIRTUAL_DORMANT_WRITERS) {
  if (!virtualDormantWriters?.applied) {
    return `observed-shape virtual-dormant writer door: NOT APPLIED (${entries.length} declared row(s)).`;
  }
  return `observed-shape virtual-dormant writer door: ${entries.length} declared row(s) whose pulse writer stands`
    + ` behind a VIRTUAL flag the corpus never lights; cleared ${virtualDormantWriters.cleared} read(s)`
    + ` across ${virtualDormantWriters.clearedIdentities.length} of them on this scan.`;
}

export function compare(findings, baseline) {
  const inv = inventoryOf(findings);
  const violations = [];
  const growth = [];
  const explainedIdentities = new Set(EXPLAINED_WRITER_EXEMPTIONS.map(({ identity }) => identity));
  const explainedGrowth = [];
  for (const [file, ids] of Object.entries(inv)) {
    const frozen = file in baseline.inventory ? rowOf(baseline.inventory[file], file) : {};
    const over = [];
    for (const [identity, count] of Object.entries(ids)) {
      const ceiling = frozen[identity] ?? 0;
      if (count > ceiling) {
        const entry = { file, identity, count, ceiling };
        over.push(entry);
        growth.push(entry);
        if (explainedIdentities.has(identity)) explainedGrowth.push(entry);
      }
    }
    if (over.length) violations.push(ratchetMessage(file, over));
  }
  // The live generated inventory records exact current counts, not dormant
  // headroom. A vanished file or lower multiplicity is stale and must be folded
  // through the governed --write re-freeze on a clean committed tree; never
  // hand-edit a row or let a later identity swap spend an abandoned count.
  const stale = [];
  for (const [file, row] of Object.entries(baseline.inventory)) {
    if (!existsSync(join(ROOT, file))) {
      stale.push(`${file}: deleted or moved — run the governed --write re-freeze on a clean committed tree; it will remove the derived row. Never hand-edit the baseline.`);
      continue;
    }
    const now = inv[file] || {};
    for (const [identity, ceiling] of Object.entries(rowOf(row, file))) {
      const count = now[identity] || 0;
      if (count === 0 && ceiling !== 0) {
        stale.push(`${file}: "${identity}" is GONE against a frozen count of ${ceiling} — run the governed --write re-freeze on a clean committed tree; it will delete the derived row. Never hand-edit the baseline; schema ${BASELINE_SCHEMA} permits no dormant headroom.`);
      } else if (count < ceiling) {
        stale.push(`${file}: "${identity}" is ${count} against a frozen count of ${ceiling} — run the governed --write re-freeze on a clean committed tree; it will lower the derived row. Never hand-edit the baseline; schema ${BASELINE_SCHEMA} permits no dormant headroom.`);
      }
    }
  }
  return { inventory: inv, violations, stale, growth, explainedGrowth };
}

export function corpusPayloadOf(parsed) {
  if (parsed?.kind !== 'observed-shape-reader-scan') return parsed;
  validateScanArtifact(parsed);
  return parsed.corpus;
}

async function corpusFor() {
  if (process.env.OSR_CORPUS) {
    throw new Error('OSR_CORPUS is retired for authoritative scans; execute producers fresh or use the reviewed bundle corpus during migration freeze');
  }
  return buildObservedCorpus();
}

function headShaFor() {
  return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();
}

function repositoryHeadFor() {
  try {
    return headShaFor();
  } catch {
    return null;
  }
}

function gitShaFor(envName) {
  const supplied = envName ? process.env[envName]?.trim() : null;
  if (supplied) return supplied;
  return headShaFor();
}

function dirtyInputsFor() {
  if (!repositoryHeadFor()) return null;
  // A bounded pathspec avoids macOS ARG_MAX on the ~2k scanned source files.
  // Requiring all of src/ clean is slightly stricter than the scan exclusion for
  // generated files, and intentionally easier to audit than parsing full status.
  const paths = [
    'src',
    'scripts/.observed-shape-readers-baseline.json',
    ...scannerToolFiles().map((file) => relative(ROOT, file).split('\\').join('/')),
  ];
  return execFileSync(
    'git',
    ['status', '--short', '--untracked-files=all', '--', ...paths],
    { cwd: ROOT, encoding: 'utf8' },
  ).trim();
}

function gitBlobBytesByOid(objectIds) {
  const uniqueIds = [...new Set(objectIds)];
  const output = execFileSync('git', ['cat-file', '--batch'], {
    cwd: ROOT,
    input: `${uniqueIds.join('\n')}\n`,
    maxBuffer: 256 * 1024 * 1024,
  });
  const blobs = new Map();
  let offset = 0;
  for (const expectedOid of uniqueIds) {
    const headerEnd = output.indexOf(0x0a, offset);
    if (headerEnd < 0) throw new Error('git cat-file returned a truncated observed-shape blob header');
    const header = output.subarray(offset, headerEnd).toString('utf8');
    const match = /^([0-9a-f]{40}) blob (\d+)$/.exec(header);
    if (!match || match[1] !== expectedOid) {
      throw new Error(`git cat-file returned unexpected observed-shape blob provenance: ${header}`);
    }
    const size = Number(match[2]);
    const contentStart = headerEnd + 1;
    const contentEnd = contentStart + size;
    if (!Number.isSafeInteger(size) || size < 0 || contentEnd >= output.length
      || output[contentEnd] !== 0x0a) {
      throw new Error(`git cat-file returned a truncated observed-shape blob: ${expectedOid}`);
    }
    blobs.set(expectedOid, output.subarray(contentStart, contentEnd));
    offset = contentEnd + 1;
  }
  if (offset !== output.length) {
    throw new Error('git cat-file returned trailing observed-shape blob data');
  }
  return blobs;
}

/** Reconstruct the exact manifests from a commit, including ignored-file and
 * executable-bit authority that `git status` alone cannot prove. */
function committedInputManifestsFor(subjectSha) {
  const detectorPaths = scannerToolFiles()
    .map((file) => relative(ROOT, file).split('\\').join('/'));
  const listing = execFileSync('git', [
    'ls-tree', '-r', '-z', '-l', '--full-tree', subjectSha, '--', 'src', ...detectorPaths,
  ], {
    cwd: ROOT,
    maxBuffer: 32 * 1024 * 1024,
  });
  const rows = listing.toString('utf8').split('\0').filter(Boolean).map((row) => {
    const match = /^([0-7]{6}) blob ([0-9a-f]{40})\s+(\d+)\t([^\0]+)$/s.exec(row);
    if (!match || !['100644', '100755'].includes(match[1])) {
      throw new Error(`observed-shape committed input is not a regular file: ${JSON.stringify(row)}`);
    }
    return {
      mode: match[1], oid: match[2], declaredSize: Number(match[3]), path: match[4],
    };
  });
  const byPath = new Map(rows.map((row) => [row.path, row]));
  if (byPath.size !== rows.length) {
    throw new Error('observed-shape committed input tree repeats a path');
  }
  const missingDetector = detectorPaths.filter((path) => !byPath.has(path));
  if (missingDetector.length) {
    throw new Error(`observed-shape subject commit omits governed detector input(s): ${missingDetector.join(', ')}`);
  }
  const blobs = gitBlobBytesByOid(rows.map((row) => row.oid));
  const entries = rows.map(({ mode, oid, declaredSize, path }) => {
    const content = blobs.get(oid);
    if (!content || content.length !== declaredSize) {
      throw new Error(`observed-shape committed blob size mismatch: ${path}`);
    }
    return {
      path,
      type: 'file',
      mode,
      size: content.length,
      sha256: createHash('sha256').update(content).digest('hex'),
    };
  });
  const sourceEntries = entries.filter((entry) => (
    entry.path.startsWith('src/') && isObservedShapeSubjectPath(entry.path)
  ));
  const detectorSet = new Set(detectorPaths);
  const detectorEntries = entries.filter((entry) => detectorSet.has(entry.path));
  const scanEntries = sourceEntries.filter((entry) => isObservedShapeScanPath(entry.path));
  if (!sourceEntries.length || !scanEntries.length
    || detectorEntries.length !== detectorPaths.length) {
    throw new Error('observed-shape subject commit has an incomplete source or detector tree');
  }
  return {
    scanTree: fileManifestFromEntries(scanEntries),
    sourceTree: fileManifestFromEntries(sourceEntries),
    detectorTree: fileManifestFromEntries(detectorEntries),
    executionTree: fileManifestFromEntries([...sourceEntries, ...detectorEntries]),
  };
}

function validateBaselineHistory(baseline) {
  const subjectSha = baseline.migrationReview.subjectSha;
  try {
    execFileSync('git', ['cat-file', '-e', `${subjectSha}^{commit}`], { cwd: ROOT });
    execFileSync('git', ['merge-base', '--is-ancestor', subjectSha, 'HEAD'], { cwd: ROOT });
  } catch (error) {
    throw new Error('observed-shape migration genesis is not a committed ancestor of current HEAD', { cause: error });
  }
  const baselinePath = relative(ROOT, BASELINE).split('\\').join('/');
  let predecessorText;
  try {
    predecessorText = execFileSync('git', ['show', `${subjectSha}:${baselinePath}`], {
      cwd: ROOT,
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    });
  } catch (error) {
    throw new Error('observed-shape migration genesis commit lacks its predecessor baseline', { cause: error });
  }
  let predecessor;
  try {
    predecessor = JSON.parse(predecessorText);
  } catch (error) {
    throw new Error('observed-shape committed predecessor baseline is not valid JSON', { cause: error });
  }
  if (sha256Text(predecessorText) !== baseline.migrationReview.predecessorBaselineTextSha256
    || digestOf(predecessor) !== baseline.migrationReview.predecessorBaselineDigest
    || digestOf(predecessor.inventory) !== baseline.migrationReview.predecessorInventoryDigest) {
    throw new Error('observed-shape migration receipt does not match the predecessor baseline committed at its genesis SHA');
  }
  const genesis = committedInputManifestsFor(subjectSha);
  for (const [manifestName, receiptName] of [
    ['scanTree', 'scanTreeDigest'],
    ['sourceTree', 'sourceTreeDigest'],
    ['detectorTree', 'detectorTreeDigest'],
    ['executionTree', 'executionTreeDigest'],
  ]) {
    if (genesis[manifestName].digest !== baseline.migrationReview[receiptName]) {
      throw new Error(`observed-shape migration receipt ${receiptName} does not reconstruct from its genesis commit`);
    }
  }
  const receiptCommits = execFileSync('git', [
    'rev-list', '--reverse', '--ancestry-path', `${subjectSha}..HEAD`, '--', baselinePath,
  ], { cwd: ROOT, encoding: 'utf8' }).trim().split('\n').filter(Boolean);
  let committedGenesisReceipt = null;
  let previousSchema7 = null;
  for (const commit of receiptCommits) {
    let candidate;
    try {
      candidate = JSON.parse(execFileSync('git', ['show', `${commit}:${baselinePath}`], {
        cwd: ROOT,
        encoding: 'utf8',
        maxBuffer: 16 * 1024 * 1024,
      }));
    } catch {
      continue;
    }
    if (candidate?.schema !== BASELINE_SCHEMA) continue;
    if (candidate.migrationReview?.subjectSha !== subjectSha) {
      throw new Error(`observed-shape first schema-${BASELINE_SCHEMA} baseline has a different migration genesis`);
    }
    assertExplainedWriterRowTags(candidate);
    if (previousSchema7) assertExplainedWriterTagTransition(previousSchema7, candidate);
    previousSchema7 = candidate;
    committedGenesisReceipt ||= candidate.migrationReview;
  }
  if (!committedGenesisReceipt) {
    throw new Error(`observed-shape migration receipt has no committed schema-${BASELINE_SCHEMA} genesis descendant`);
  }
  if (canonicalJson(committedGenesisReceipt) !== canonicalJson(baseline.migrationReview)) {
    throw new Error(`observed-shape migration receipt changed after its committed schema-${BASELINE_SCHEMA} genesis`);
  }
  if (previousSchema7 && canonicalJson(previousSchema7) !== canonicalJson(baseline)) {
    assertExplainedWriterTagTransition(previousSchema7, baseline);
  }
  return baseline;
}

function inputSnapshot(runtime) {
  const files = runtime.sourceFiles();
  const subject = runtime.subjectFiles();
  const detector = runtime.scannerToolFiles();
  const execution = runtime.executionInputFiles();
  return {
    files,
    subject,
    detector,
    execution,
    headSha: runtime.repositoryHeadFor(),
    dirty: runtime.dirtyInputsFor(),
    baselineTextSha256: runtime.baselineExists()
      ? sha256Text(runtime.readBaselineText())
      : null,
    scanTree: runtime.fileManifestOf(ROOT, files),
    sourceTree: runtime.fileManifestOf(ROOT, subject),
    detectorTree: runtime.fileManifestOf(ROOT, detector),
    executionTree: runtime.fileManifestOf(ROOT, execution),
  };
}

function assertStableSnapshot(before, after, { requireClean = false } = {}) {
  const stableView = (snapshot) => ({
    files: snapshot.files.map((file) => resolve(file)),
    subject: snapshot.subject.map((file) => resolve(file)),
    detector: snapshot.detector.map((file) => resolve(file)),
    execution: snapshot.execution.map((file) => resolve(file)),
    headSha: snapshot.headSha,
    baselineTextSha256: snapshot.baselineTextSha256,
    scanTree: snapshot.scanTree,
    sourceTree: snapshot.sourceTree,
    detectorTree: snapshot.detectorTree,
    executionTree: snapshot.executionTree,
  });
  if (canonicalJson(stableView(before)) !== canonicalJson(stableView(after))) {
    throw new Error('observed-shape inputs or HEAD changed while the scan was running; discard the evidence and retry');
  }
  if (before.dirty !== after.dirty) {
    throw new Error('observed-shape input dirtiness changed while the scan was running; discard the evidence and retry');
  }
  if (requireClean && (before.dirty || after.dirty)) {
    throw new Error(`observed-shape evidence requires clean committed inputs:\n${after.dirty || before.dirty}`);
  }
  return after;
}

function assertAuthoritativeSnapshot(snapshot, runtime) {
  const subjectSha = runtime.subjectShaFor();
  const scannerSha = runtime.scannerShaFor();
  if (snapshot.headSha) {
    if (subjectSha !== snapshot.headSha || scannerSha !== snapshot.headSha) {
      throw new Error('observed-shape current evidence must bind subject and scanner to clean current HEAD');
    }
    const committed = runtime.committedInputManifestsFor(snapshot.headSha);
    for (const name of ['scanTree', 'sourceTree', 'detectorTree', 'executionTree']) {
      if (canonicalJson(snapshot[name]) !== canonicalJson(committed[name])) {
        throw new Error(`observed-shape current ${name} is not the exact committed HEAD input tree`);
      }
    }
  } else if (!process.env.OSR_SUBJECT_SHA || !process.env.OSR_SCANNER_SHA) {
    throw new Error('Git-less observed-shape evidence requires explicit OSR_SUBJECT_SHA and OSR_SCANNER_SHA');
  }
  if (snapshot.dirty) {
    throw new Error(`observed-shape evidence requires clean committed inputs:\n${snapshot.dirty}`);
  }
  return { subjectSha, scannerSha };
}

function artifactArguments({
  scanMode, snapshot, subjectSha, scannerSha, corpus, findings, stats, sentinel,
}) {
  return {
    scanMode,
    baselineSchema: artifactBaselineSchemaOf(scanMode),
    subjectSha,
    scannerSha,
    scanTree: snapshot.scanTree,
    sourceTree: snapshot.sourceTree,
    detectorTree: snapshot.detectorTree,
    executionTree: snapshot.executionTree,
    scanConfig: SCAN_CONFIG,
    ...(scanMode === 'legacy-leaf'
      ? { legacyAlgorithm: governedLegacyAlgorithmOf(snapshot.detectorTree) }
      : {}),
    corpus,
    findings,
    stats,
    sentinel,
    inventory: artifactInventoryOf(scanMode, findings),
  };
}

function assertArtifactMatchesSnapshot(artifact, snapshot, { subjectSha, scannerSha } = {}) {
  validateScanArtifact(artifact);
  const expected = {
    scanTree: snapshot.scanTree,
    sourceTree: snapshot.sourceTree,
    detectorTree: snapshot.detectorTree,
    executionTree: snapshot.executionTree,
  };
  for (const [name, manifest] of Object.entries(expected)) {
    if (canonicalJson(artifact[name]) !== canonicalJson(manifest)) {
      throw new Error(`observed-shape artifact ${name} does not match the live immutable inputs`);
    }
  }
  if ((subjectSha && artifact.provenance.subjectSha !== subjectSha)
    || (scannerSha && artifact.provenance.scannerSha !== scannerSha)) {
    throw new Error('observed-shape artifact SHA provenance does not match the live immutable inputs');
  }
  return artifact;
}

function assertFindingSourceEvidence(findings, snapshot) {
  const fileByPath = new Map(snapshot.files.map((file) => [
    relative(ROOT, file).split('\\').join('/'), file,
  ]));
  const contents = new Map();
  for (const finding of findings) {
    const path = fileByPath.get(finding.file);
    if (!path) throw new Error(`observed-shape finding is outside the live scan tree: ${finding.file}`);
    let source = contents.get(path);
    if (source === undefined) {
      source = readFileSync(path, 'utf8');
      contents.set(path, source);
    }
    if (!Number.isSafeInteger(finding.pos) || finding.pos < 0 || finding.pos >= source.length) {
      throw new Error(`observed-shape finding position is outside its bound source: ${finding.file}:${finding.pos}`);
    }
    const line = source.slice(0, finding.pos).split('\n').length;
    if (finding.line !== line) {
      throw new Error(`observed-shape finding line does not match its exact source position: ${finding.file}:${finding.pos}`);
    }
    const normalizedWindow = source
      .slice(Math.max(0, finding.pos - 240), Math.min(source.length, finding.pos + 480))
      .replace(/\s+/g, ' ')
      .trim();
    if (!normalizedWindow.includes(finding.text)) {
      throw new Error(`observed-shape finding text is not present around its exact source position: ${finding.file}:${finding.pos}`);
    }
    const kind = finding.site?.match(/\|kind=(dot|element)\|/)?.[1];
    if (kind === 'dot' && source.slice(finding.pos, finding.pos + finding.key.length) !== finding.key) {
      throw new Error(`observed-shape dot finding position does not name its key: ${finding.file}:${finding.pos}`);
    }
  }
  return findings;
}

function unscannedInputDigestOf(snapshot) {
  const scanned = new Set(snapshot.scanTree.entries.map((entry) => entry.path));
  return digestOf(snapshot.sourceTree.entries.filter((entry) => !scanned.has(entry.path)));
}

/**
 * ⭐⭐ THE PROVENANCE DRIFT CLASSIFIER (TE-OSHAPE-1, chair ruling ODQ §768.3).
 *
 * ── THE DEFECT THIS CURES, AND WHY IT IS THE SECOND SIGHTING ────────────────
 * The provenance gate below used to refuse a `--write` re-freeze whenever EITHER the
 * detector digest or the unscanned-execution-input digest moved. Both digests cover
 * files that change for reasons having NOTHING to do with how the detector decides:
 *
 *   • `unscannedInputDigest` is, BY CONSTRUCTION, the subject set minus the scan set —
 *     and since `isObservedShapeScanPath` excludes `.generated.js` while
 *     `isObservedShapeSubjectPath` admits `.js|.jsx|.json`, that difference is almost
 *     exactly "every GENERATED artifact and every data JSON under src/". That is the one
 *     class in the repository guaranteed to change routinely and lawfully.
 *   • `detectorTree` carries one TEST FIXTURE (`tests/fixtures/spatialPackFixtures.js`)
 *     among ten genuine tool sources. A fixture is an INPUT the corpus reads, not a rule
 *     the detector decides by.
 *
 * So any lane that regenerated the compendium, re-minted the dossier prose, or touched
 * the fixture PERMANENTLY BRICKED `--write` until somebody performed a governed schema
 * migration. That is not hypothetical: the schema 8→9 migration's own header records it
 * — "the unscanned input digest MOVED — recorded for review by named path instead of
 * refused, because refusing it would leave the instrument permanently dark." It was
 * handled once, by hand, and the HABITAT WAS LEFT STANDING, so the instrument went dark
 * again at schema 10 (four generated files and the fixture, measured at a pristine base).
 * This is the habitat removal.
 *
 * ── WHAT IS PRESERVED, EXACTLY ──────────────────────────────────────────────
 * A change to a DETECTOR SOURCE still refuses `--write` and still demands a governed
 * migration. That is the guarantee worth having: if the detector decides differently,
 * frozen numbers mean something different, and an ordinary re-freeze would launder a
 * detector change into a data change. `package.json` and `package-lock.json` stay on the
 * detector side deliberately — a dependency bump can move the parser, and the estate
 * already treats any package.json byte as a mint trigger.
 *
 * A change to an INPUT is absorbed by `--write`, which re-derives inventory, total and
 * identities together from ONE scan and REFUSES anything that is not a shrink. Those
 * laws are untouched, and they are what make absorption safe: a moved generated artifact
 * can move the numbers, but it cannot add an identity, raise a ceiling, or add a file.
 *
 * @returns {{ detectorSources: string[], inputs: string[] }} moved paths, classified
 */
export function provenanceDriftOf(baseline, snapshot) {
  const recorded = (name) => new Map(
    (baseline?.manifests?.[name]?.entries || []).map((entry) => [entry.path, entry.sha256]),
  );
  const detectorRecorded = recorded('detectorTree');
  const sourceRecorded = recorded('sourceTree');
  const scannedNow = new Set(snapshot.scanTree.entries.map((entry) => entry.path));
  const scannedThen = new Set((baseline?.manifests?.scanTree?.entries || []).map((entry) => entry.path));
  const detectorSources = [];
  const inputs = [];
  const note = (path) => (isDetectorSourcePath(path) ? detectorSources : inputs).push(path);
  for (const entry of snapshot.detectorTree.entries) {
    if (detectorRecorded.get(entry.path) !== entry.sha256) note(entry.path);
  }
  for (const path of detectorRecorded.keys()) {
    if (!snapshot.detectorTree.entries.some((entry) => entry.path === path)) note(path);
  }
  // The unscanned half of the subject tree: present in `sourceTree`, absent from `scanTree`.
  for (const entry of snapshot.sourceTree.entries) {
    if (scannedNow.has(entry.path)) continue;
    if (sourceRecorded.get(entry.path) !== entry.sha256) inputs.push(entry.path);
  }
  for (const [path] of sourceRecorded) {
    if (scannedThen.has(path)) continue;
    if (!snapshot.sourceTree.entries.some((entry) => entry.path === path)) inputs.push(path);
  }
  return {
    detectorSources: [...new Set(detectorSources)].sort(),
    inputs: [...new Set(inputs)].sort(),
  };
}

/**
 * A detector SOURCE decides how the scan reads the tree; an INPUT is merely something it
 * reads. Everything in `scannerToolFiles` is a source EXCEPT the corpus fixture, which is
 * data. Stated as a TOTAL positive predicate over the declared tool list so a file that
 * is neither cannot fail open into the absorbable half.
 */
export const DETECTOR_INPUT_PATHS = Object.freeze(['tests/fixtures/spatialPackFixtures.js']);

export function isDetectorSourcePath(path) {
  const rel = String(path).split('\\').join('/');
  if (DETECTOR_INPUT_PATHS.includes(rel)) return false;
  return scannerToolFiles().some((file) => relative(ROOT, file).split('\\').join('/') === rel);
}

/**
 * ⚠⚠ THE GENESIS CONDITION IS "THE PREDECESSOR IS NOT THIS SCHEMA", NOT A NAMED
 * PREDECESSOR NUMBER — and the difference is the difference between a mint that
 * can add a declaration and one that cannot.
 *
 * It used to name the schema-6 predecessor specifically. Under any LATER mint
 * that adds an entry to `EXPLAINED_WRITER_EXEMPTIONS`, a newly declared identity
 * has `priorCount === 0`, so it takes the `count > priorCount` arm and is handed
 * `raiseReason` — which is ALWAYS `null` during a migration, because
 * `--raise-explained-writer` is illegal with `--migrate-schema`. A null reason
 * then reds TWICE: the tag grammar demands a 1-240 character string, and the
 * genesis check demands `tag.reason === declaration.ruling`. A declaration-adding
 * mint was therefore not expressible, and nothing said so.
 *
 * The condition below is behavior-preserving for every committed baseline — at
 * each governed mint the predecessor's schema is by construction the retired one,
 * and every committed genesis already carries `reason === ruling` (which is what
 * the A5 genesis pin enforces) — and correct for every future mint that adds a
 * declaration. Ordinary maintenance is unaffected: there the predecessor IS this
 * schema, so prior reasons are preserved and growth still needs `raiseReason`.
 */
function rowTagsOf(inventory, predecessorBaseline, raiseReason) {
  const declarations = new Map(EXPLAINED_WRITER_EXEMPTIONS
    .map((entry) => [entry.identity, entry]));
  const genesis = predecessorBaseline?.schema !== BASELINE_SCHEMA;
  const rowTags = {};
  for (const [file, row] of Object.entries(inventory)) {
    for (const [identity, count] of Object.entries(row)) {
      const declaration = declarations.get(identity);
      if (!declaration) continue;
      const priorCount = predecessorBaseline?.inventory?.[file]?.[identity] || 0;
      const priorReason = predecessorBaseline?.rowTags?.[file]?.[identity]?.reason;
      const reason = genesis
        ? declaration.ruling
        : (count > priorCount ? raiseReason : priorReason);
      if (!rowTags[file]) rowTags[file] = {};
      rowTags[file][identity] = { reason, rule: 'explained-writer' };
    }
  }
  return rowTags;
}

export function baselineOf({
  snapshot, headSha, corpus, stats, sentinel, findings, migrationReview,
  predecessorBaseline, raiseReason = null,
}) {
  const inventory = inventoryOf(findings);
  const rowTags = rowTagsOf(inventory, predecessorBaseline, raiseReason);
  const manifests = {
    scanTree: snapshot.scanTree,
    sourceTree: snapshot.sourceTree,
    detectorTree: snapshot.detectorTree,
    executionTree: snapshot.executionTree,
  };
  const baseline = {
    _doc: [
      'READER-WITH-NO-WRITER INVENTORY — per-file HEURISTIC-LEAF identities and governed ceilings.',
      'A row is "<key> on <shape>": multiplicity, produced by the governed legacy-leaf detector.',
      'Content-addressed per identity: dormant headroom and identity swaps are refused, so a NEW',
      'identity in an already-listed file reds exactly as a new file does, even at constant count.',
      'The line number is excluded so unrelated line churn does not rewrite the governed identity.',
      'Ordinary shrink maintenance is a governed --write re-freeze on a clean committed tree; never hand-edit rows.',
      'That derived re-freeze may only lower or delete rows; the governed reasoned path may raise tagged rows only.',
      'Detector changes require a new governed instrument migration.',
      'The RETIRED schema-3 exact "<key> on <shape> @ <origin> # <site>" spelling cannot enter this file.',
      'SCHEMA 20 (RETIRED) held the BANK FENCE: the write REFUSES to freeze a bank its',
      'hand-owned twins do not already state — tests/lint/observedShapeBank.literal.js on',
      'EVERY write, and the rung\'s own declared post-bank (`declaredBankOf`) on a migration',
      'write — because the walker keeps the bank as a LITERAL by ruling and that literal',
      'stranded at the schema-19 re-freeze (62/41 -> 60/39 in a one-file commit, red at its',
      'own tip). The fence stands; 20 itself moved no row.',
      'SCHEMA 21 (RETIRED) ADMITTED THREE ROWS: ODQ §934.9 lit the paid PDF\'s',
      '`relationships.network` position, which had been mounted and starved, and its two',
      'lists came from a list assembler under src/components/new/ reading `neighbourNetwork`,',
      '`interSettlementRelationships` and `crossSettlementConflicts` — keys written when a',
      'world is SAVED, LINKED or IMPORTED and never by the generation pipeline this instrument',
      'executes. One was the DECLARED identity `neighbourNetwork on settlement`, so the bank',
      'grew 60/39 -> 61/40, the fence\'s first real exercise.',
      'SCHEMA 22 (RETIRED) held schema 21\'s topology, tag law and eight-identity declared roster, all',
      'UNCHANGED, re-governed to a register that FOLLOWS THAT ASSEMBLER DOWN A LAYER. Rung 21',
      'admitted its rows where they landed; the owner then ruled the arrangement itself (ODQ',
      '§934.16): "if a future car wants a domain-side reader of the relationship keys, it is a',
      'governed register migration". A `src/domain` print builder was importing a',
      '`src/components` module on the paid export path, and the register was what held that',
      'inversion in place. So the assembler is now',
      'src/domain/display/stateProse/relationshipsDeskRead.js and its two reads move with it,',
      'ADDRESS ONLY — one read each, the same spelling, the same identities. ODQ §934.18 then',
      'cured the other half: the printed Relationships block fed its cards from the PERSISTED',
      '`crossSettlementConflicts`, which NO WRITER IN src/ PRODUCES, so a linked world printed',
      'nothing where the screen drew engagements and a legacy record printed a fossil. Both',
      'surfaces now derive from the one assembler, and that read is gone from',
      'src/pdf/lib/viewModel.js.',
      'THE NET IS A SHRINK AND NOTHING ELSE: two rows change file, two are DELETED, and no row',
      'is added to any file that did not already carry it. The identity',
      '`crossSettlementConflicts on settlement` reaches ZERO addresses in the estate and',
      'leaves the register entirely — the strongest outcome available to a reader-with-no-',
      'writer ratchet, since the class it names is now unreachable rather than merely banked.',
      '⛔ AND THE ROSTER DOES NOT MOVE. `interSettlementRelationships on settlement` COULD be',
      'declared — it has a real in-src property writer at',
      'domain/relationships/neighbourBackLink.js — but the roster is keyed by IDENTITY, not by',
      'address, so declaring it would auto-tag the SEVEN ordinary rows the estate has carried',
      'since schema 4 and move them into the enforced bank: a change of enforcement posture',
      'over rows this rung did not cause. Schema 21 refused that and the refusal STANDS; the',
      'moved row is ORDINARY, exactly like its seven siblings. The bank is therefore unmoved at',
      '61 reads across 40 tagged addresses — `neighbourNetwork on settlement` changes address',
      'and not count — which is the fence proving a MOVE is not a growth.',
      'SCHEMA 23 (RETIRED) held schema 22\'s topology and tag law re-governed to a register that ADMITS THE',
      'EDIT MODE\'S SAVE-TIME READERS (EM-C4b / EM-E1 / EM-F1, judgment 273, under the SAME',
      'owner ruling rung 22 spent, ODQ §934.16: a domain-side reader of a save-time key is',
      'bought with a governed register migration, not refused by one). FOUR ROWS LAND, at two',
      'identities the GENERATION corpus can never observe a writer for:',
      '`kind on settlement` — the phantom counterparty\'s discriminant. A phantom is a MINIMAL',
      'SAVE whose blob is the record `mintPhantom` writes (src/domain/edit/phantoms.js), and the',
      'blob rides the data column WHOLE, so the save path stamps no key of its own. Read at the',
      'mint\'s own shelf predicate and at src/lib/saveAccess.js, which excludes a hidden phantom',
      'from the quota count — one read each.',
      '`decrees on settlement` — the decree registry, assigned by `commitRegistry` in',
      'src/store/editSlice.js when a DM stages, reorders, withdraws, reopens, marks or reverts a',
      'decree against an active save. Read four times by the pulse\'s decree hook and once by the',
      'pulse kernel.',
      '⭐ BOTH ARE DECLARED, AND THE ROSTER GROWS BY TWO — the first growth since schema 11 and',
      'the first ever of two. ⚠ DECLARING IS KEYED BY IDENTITY, NOT BY ADDRESS, so the ONE',
      'ordinary `decrees on settlement` row the estate already carried —',
      'src/domain/ai/personaSlicer.js ×1 — is tagged with them: an entry whose estate address is',
      'untagged is refused outright ("explained-writer inventory address lacks its row tag"), so',
      '"declare the identity and leave that row ordinary" is not expressible. The bank therefore',
      'goes 61 reads across 40 tagged addresses -> 69 across 45, MEASURED off the live scan at',
      'the subject and declared as data before the write.',
      'SCHEMA 24 (RETIRED) held schema 23\'s topology, tag law and ten-identity roster, all UNCHANGED,',
      're-governed to a register that ADMITS THE URBAN BAND\'S CORPUS RE-DEAL (ODQ §934.86 and its',
      'addendum 2). The same-seed shift re-dealt the AO-0 corpus\'s year: the institution registry',
      'rebuilt every roster and the druid rulings moved the lodge towns, so the year\'s pulse no',
      'longer reaches a web war, an insurgency birth or a government challenge, and the heuristic',
      'now observes shapes it bound differently before. 53 ORDINARY rows land (72 reads) and each',
      'is admitted under its own review note, in two classes: NAME COLLISIONS, where a read of one',
      'record binds to a same-named record the corpus does observe (`inst` is the institution',
      'flags while assembleInstitutions reads catalog rows; `facets` is the undercity\'s while the',
      'war code reads capacity and alignment facets; `stressors` while the panel reads outcomes),',
      'and RARE-BRANCH WRITERS, keys a real producer writes on a branch this year does not take',
      '(a partial `originContext`, `proposalPayload`, `outcome`, `tierChange`). Nothing is declared,',
      'so the roster stays TEN and the bank stays 69/45. ONE ROW SHRINKS, `magicExists on config`',
      'in defenseGenerator 2 -> 1 (the defence generator reads the world law once). ⛔ THE ONE',
      'GENUINE READER-WITH-NO-WRITER THE RE-DEAL EXPOSED WAS CURED, NOT ADMITTED: the world-pulse',
      'panel\'s coalition branch read `primaryInstigatorId` and `supporterIds`, which no producer',
      'ever wrote, and was removed in its own commit before this rung.',
      'SCHEMA 25 (RETIRED) held schema 24\'s topology, tag law, ten-identity roster and register, ALL UNCHANGED,',
      're-governed to THE 2026-10 ADVISORY LOCKFILE BUMP (the chair\'s ruling of 2026-10-23, under',
      'the schema-13 precedent TE-MINT-1, ODQ §783.3/§821/§825). `npm audit --audit-level=high',
      '--omit=dev` turned CI\'s Gate / validation red on advisories published after master\'s last',
      'green run: dompurify <= 3.4.16 (critical, GHSA-55q2-fjhq-7xh7 and four related) and fflate',
      '0.8.0-0.8.2 (moderate, GHSA-px8p-9vwx-vf98). package-lock.json moves dompurify 3.4.12 -> 3.4.17',
      'and fflate 0.8.2 -> 0.8.3 (version, resolved, integrity; nothing else) and package.json stays',
      'BYTE-IDENTICAL. The lockfile is a DELIBERATE detector source ("a dependency bump can move the',
      'parser"), so only a migration binds its new bytes. Verdict-only like 13: the reconciliation',
      'is EMPTY, so no row, ceiling, identity or bank figure moves.',
      'SCHEMA 26 = schema 25\'s topology, tag law and ten-identity roster, UNCHANGED, re-governed to',
      'THE FED WORLD (the chair\'s ruling (i) on lane OSR-RUNG\'s STOP, 2026-11-03, ODQ §934.104).',
      'FOOD-1 (b2aa5f5fa) and FOOD-2 (a7f13fef4) made the corpus\'s sample worlds feed themselves.',
      'The `issues` shape thinned from 186 rows to 30, under MIN_ROWS, so the corpus builder gains a',
      'famine TOPOLOGY pass (configs 1-3 x the four seeds, roots only; the pulse untouched) that brings',
      'it back to 49 rows and creates nothing new. The main pulse no longer reaches tier drift,',
      'depletion or `resourceHistory`, so 22 reads in 17 files lost the shapes that resolved them;',
      'every writer still exists in source, and every stimulus that reaches them re-deals 13-197 rows',
      'and still misses `outcome.tierChange`, so the rows are ADMITTED as ordinary debt under the',
      'review\'s notes for an engine lane to cure. Four rows go and two shrink; nothing is declared.',
      'SCHEMA 27 (RETIRED) held schema 26\'s topology and tag law, re-governed to THE RUNG-1 WINDOW (the chair\'s',
      'rulings on lane LANDING-2b\'s STOP, 2026-11-04): the window the landing lands (the crisis car and',
      'the rung-1 fix lanes). The CRISIS car\'s `cast` on every stress entry dropped `stressors` off its',
      'three proposal-clone siblings (28/35 = 0.8000 -> 28/36 = 0.7778), so the shape-family theta goes',
      '0.80 -> 0.76, the narrowest value that restores exactly that family. The window\'s generation',
      'lanes left the corpus no Underground network (the one carrier of `facets`) and no short pulse',
      'settlement (half of `issues`), so a TOPOLOGY pass (famine and the forced row, 40 roots, the pulse',
      'untouched) brings both shapes back and creates nothing new. The crisis cast\'s temporary person',
      'is DECLARED (`temporary`, `temporaryKind`, `crisisIds on npcs`; the fifth class), and the',
      'window\'s other new and grown rows are ADMITTED as ordinary debt under attributed review notes.',
      'SCHEMA 28 (RETIRED) held schema 27\'s topology, tag law, thirteen-identity roster and register, ALL UNCHANGED,',
      're-governed to THE TIER-CHANGE COVERAGE PASS (the chair\'s corpus-coverage ruling of 2026-11-06,',
      'the militia precedent). LANDING-7 lane B\'s R-B1 (2168ffdba) made the promotion window read the',
      'next tier\'s stamp cut; producer 2\'s populations never move within twelve intervals, so its pulse',
      'stopped minting the town -> city candidate that was the corpus\'s only observation of `tierChange`',
      'and of `fromTier`/`toTier`/`direction` on `proposalPayload`, and seven reader identities read as',
      'findings while every reader stands. The corpus builder (a detector source) gains producer 2b: its',
      'own one-save pulse over `osr-tier-14`, a town generated over the city cut that the stamp law',
      'promotes at interval 5, entering roots only as a bounded view of its tier candidates. The live',
      'scan reproduces the schema-27 register: the reconciliation is EMPTY, so no row moves.',
      'SCHEMA 29 (RETIRED) held schema 28\'s topology, tag law, corpus and register, re-governed to THE MIGRATION-',
      'DIRECTION DECLARATION (the chair\'s ruling of 2026-11-07 03:55 UTC, ODQ §934.105, lane WIRING-W0).',
      'R-W7 (e) declared a mass migration\'s direction once, on `stress[].direction`, and projects it onto',
      'the resolved config in steps/stressConfirmPass.js for the readers that hold only the config; the',
      'one guarded read of that projection (src/domain/migrationDirection.js) has no observed writer,',
      'because no corpus world draws a `mass_migration`. The fifth class explains it: ONE declaration,',
      '`migrationDirection on config`, the roster 13 -> 14; the one new row is admitted TAGGED.',
      'SCHEMA 30 (RETIRED) held schema 29\'s topology, tag law, roster and corpus definition, re-governed to THE PEOPLE',
      'CAR\'S CAST (the owner\'s charter, ODQ §934.105; lane PEOPLE-1 CAST, 2026-11-07): one face per',
      'face-bearing house, house-keyed ids, `institution`, `title`, `memberships`, a rank-placed `importance`;',
      'the named roster and the rung stamps retired from birth. The corpus\'s year over the new cast fires',
      'different simulation branches, so 19 ordinary rows are ADMITTED with attribution (the schema-24',
      'posture) and 0 go; nothing is declared and the bank holds at 77/51 (RETIRED).',
      'SCHEMA 31 (RETIRED) held schema 30\'s topology, tag law, roster and corpus definition, re-governed to THE PEOPLE',
      'CAR\'S LANDING (ODQ §934.105; the landing seat PEOPLE-LAND, 2026-11-07): the NPC grouping and the',
      'per-NPC faction fields leave the record at the v2 boundary (M-2, M-7). A NEW GENESIS from a restored',
      'consistent schema-30 predecessor; every new row ADMITTED with attribution by lane cause, the',
      'migration\'s v1 reads one review class (v1-migration-reads); nothing is declared and the bank holds at 77/51 (RETIRED).',
      'SCHEMA 32 (RETIRED) held schema 31\'s topology, tag law, roster and corpus definition, re-governed to MERGE-CAR: the',
      'people car merged into the integration branch over the rung-2 landing. The car\'s genesis at 31 STANDS;',
      'the integration side\'s schema-30 reads (R2\'s census readers) are ADMITTED at this rung by cause, the',
      'rows they retired go with cause; nothing is declared and the bank is 76/50 (RETIRED).',
      'SCHEMA 33 (RETIRED) held schema 32\'s topology, tag law, roster and corpus definition, re-governed to MERGE-WAVE at the',
      'W2 DEF merge (one rung per cause): ONE row ADMITTED by cause, `direction on stress` at migrationDirection.js,',
      'grounded to the `stress` shape by the W2 composition, its writer W0-1\'s draw (343bd4eec), which no corpus',
      'seed reaches; nothing goes, nothing is declared and the bank is 76/50 (RETIRED).',
      'SCHEMA 34 (RETIRED) held schema 33\'s topology, tag law, roster and corpus definition, re-governed to MERGE-WAVE at the',
      'FIX-FOOD-ISOLATION merge (one rung per cause): ONE row ADMITTED by cause, `nearbyResourcesState on config` at',
      'foodGenerator.js, its own existing read observed on the isolation receipt\'s call path; nothing goes,',
      'nothing is declared and the bank is 76/50 (RETIRED).',
      'SCHEMA 35 (RETIRED) held schema 34\'s topology, tag law and roster, re-governed to MERGE-WAVE at the FIX-PUBLIC-VEIL merge',
      '(one rung, two causes, every row with one): the corpus gains producer 1b\u2032 (the infiltrated topology; no',
      'row moves) and the veiled re-deal ADMITS 4 `covert on impairments` rows and retires 13; nothing is declared',
      'and the bank is 76/50 (RETIRED).',
      'SCHEMA 36 (RETIRED) held schema 35\'s topology, tag law, roster and corpus definition, re-governed to MERGE-TRAIN at the',
      'ALLEGIANCE-CAR1 merge (one rung, two causes, every row with one; the car\'s own 33, the veil merge, is not',
      're-minted): the hidden allegiance (5902f1a4a) ADMITS 11 rows, retires 17 and raises 1; the J-19 re-deal',
      '(d131ab158) ADMITS 13; nothing is declared and the bank is 76/50 (RETIRED).',
      'SCHEMA 37 (RETIRED) held schema 36\'s topology, tag law, roster and corpus definition, re-governed to MERGE-TRAIN at the',
      'ALLEGIANCE-CAR2 merge (one rung, one cause): the guild\'s push (bbb1a4abc) re-deals the year and retires 13',
      'rows (nearbyResourcesState on config, resourceHistory on settlement); nothing is new, nothing is declared',
      'and the bank is 76/50 (RETIRED).',
      'SCHEMA 38 (RETIRED) held schema 37\'s topology, tag law, roster and corpus definition, re-governed to MERGE-TRAIN at the',
      'ALLEGIANCE-CAR3 merge (one rung, two causes, every row with one): the dial e9070d614 (organizedCrime',
      '0.10 -> 0.05) re-deals the year, ADMITTING 13 rows and retiring 5; the bought watch (a63effa93) retires',
      '`ousted on npcs` at corruption.js; nothing is declared and the bank is 76/50 (RETIRED).',
      'SCHEMA 39 (RETIRED) held schema 38\'s topology, tag law, roster and corpus definition, re-governed to MERGE-TRAIN at the',
      'ALLEGIANCE-CAR4 merge (one rung, two causes, every row with one and its class): the goals rebuilt (03ff59084)',
      'ADMIT 7 `on intent` rows, retire 4 by repair and lose 16 to UNCURED INSTRUMENT EROSION (recorded as such, not',
      'a cure); the fingerprint re-based (0a18ff311) ADMITS 1; nothing is declared and the bank is 76/50 (RETIRED).',
      'SCHEMA 40 (RETIRED) held schema 39\'s topology, tag law and corpus definition, re-governed to THE PUBLIC PROSE WRITER\'S',
      'ADMISSION (lane SW-B7b PROJECTION, the chair\'s grant of 2026-11-09 13:5x): the cloud row builder',
      '(src/lib/saves.js) stamps `publicProse` on the record at every save, and its one guarded read',
      '(src/domain/display/publicProse.js) has no observed writer because the corpus never runs the save path.',
      'The save-time-writer class explains it: ONE declaration, `publicProse on settlement`, the roster 14 -> 15;',
      'the one new row is admitted TAGGED and nothing else moves (RETIRED).',
      'SCHEMA 41 (RETIRED) held schema 40\'s topology, tag law and corpus definition, re-governed to THE PLAYED-WORLDS WRITER\'S',
      'ADMISSION (STYLE-2-MERGE closing act 5, the chair\'s FINAL RULING of 2026-11-09 21:2x): a NEW writer class,',
      'played-worlds-writer (a writer that runs only in campaign time and is dormant in the birth corpus), and its',
      'first declaration, `outcome on outcome` (src/domain/worldPulse/convergence.js, the proposal record minted',
      'behind interventionActive), the writer behind src/domain/display/newsBody.js :: itemSettlementIds; the',
      'roster 15 -> 16; the one row, admitted ordinary at 40, is TAGGED and nothing else moves (RETIRED).',
      'SCHEMA 42 (RETIRED) held schema 41\'s topology, tag law, roster and bank, re-governed to THE AGREEMENT LANE\'S TIER SEED',
      '(STYLE-2-MERGE point 47, COHERENCE-AGREE; the chair\'s ruling on STOP 47a): the lane\'s generation moved',
      'osr-tier-14\'s town out of the town/city overlap; producer 2b\'s seed re-searched by its own rule to osr-tier-19.',
      'The reconciliation, every moved row with its class, is recorded in the re-freeze commit (act 2) (RETIRED).',
      'SCHEMA 43 = schema 42\'s topology, tag law, roster and bank, re-governed to THE CLOSE OF THE ROUND OF',
      '2026-11-14/15 (the chair\'s ruling OR2 of 2026-11-15; the chair\'s record 456): the lawful shrinks retire with',
      'cause; the rows the detector lost while their reads still stand are recorded as UNCURED INSTRUMENT EROSION, never',
      'as a repair; the round\'s new reads are admitted by cause with class and lane; nothing declared. Every moved row,',
      'with its cause, is recorded in the rung\'s review (docs/chair/2026-11-15/) (RETIRED).',
      'SCHEMA 44 = schema 43\'s topology, tag law, roster and bank, re-governed to THE CLOSE\'S FINAL PASS (OR2\'s law at',
      'f76fe38fd): `culture on settlement` retires as a lawful shrink (WR2, d8b08402f); `_worldPulseInactive on institutions`',
      'is recorded as UNCURED INSTRUMENT EROSION (SR5, 9cade66ce), never as a repair; nothing declared (RETIRED).',
      'SCHEMA 45 = schema 44\'s topology, tag law, roster and bank, re-governed to THE LAST CLOSE (the chair\'s ruling CL26):',
      'the rounds\' eleven new reads since the last freeze (e56e112e2) are admitted by cause with class and landing; nothing',
      'declared, nothing gone. Every moved row, with its cause, is recorded in the rung\'s review (docs/chair/2026-11-18/lastclose/) (RETIRED).',
      'SCHEMA 46 = schema 45\'s topology, tag law and corpus definition, re-governed to THE FORTUNE MERITS WRITER\'S',
      'ADMISSION (the chair\'s ruling of 22:18 UTC 2026-11-20 on the fortune lane; FORTUNE U5a-CURE item 2, route B):',
      'fortuneMerits.js',
      'writes `breakdown.merits` only under the fortune law (`_fortuneLawVersion: 2`), which the corpus\'s CONFIGS never',
      'carry, and its one guarded read has no observed writer by construction. The conditional-generator-branch class',
      'explains it: ONE declaration, `merits on breakdown`, the roster 16 -> 17; the one new row is admitted TAGGED and',
      'nothing else moves (RETIRED).',
      'SCHEMA 47 = schema 46\'s topology, tag law and corpus definition, re-governed to THE RENAME TAIL\'S TWO SAVE-TIME',
      'WRITERS (point 124c; the twelfth chair\'s rulings of 21:28 and 21:33 UTC on 2026-11-29): townRename.js writes the',
      'owner\'s rename mark `nameSetByOwner` and settlementRenameHelpers.js writes the canon chronicle\'s flavor rows\' `type`,',
      'both on a DM\'s act on a saved town, which the corpus never runs. The save-time-writer class explains them: TWO',
      'declarations, the roster 17 -> 19; the two new rows and the identity\'s three ordinary rows are admitted TAGGED and',
      'nothing else moves (RETIRED).',
      'SCHEMA 48 = schema 47\'s topology, tag law, roster and bank, re-governed to THE CLOSE (the fourteenth chair, 2026-12-02:',
      'master 8faa616da merged into the working line): the `ws` advisory lockfile bump (ws 8.21.0 -> 8.23.1, GHSA-37g9-w4hg-h9qr;',
      'package-lock.json, a deliberate detector source; package.json byte-identical) and the two rows master\'s ledger-leak',
      'cure moved in galleryVeil.js, admitted by cause: `fields on institution` 1 -> 2 (LL-7, a second read of the card kind\'s',
      'own descriptor) and `idOf on institution` 10 -> 9 (6g, a lawful shrink). Nothing declared; nothing else moves (RETIRED).',
      'SCHEMA 49 = schema 48\'s topology, tag law and roster, re-governed to THE TEXT CLEANER\'S LOCKFILE BUMP (DIAL 1, 2026-12-22):',
      'package-lock.json moves dompurify 3.4.17 -> 3.5.1 (381a4a9d95), package.json byte-identical. Nothing declared. The reads',
      'that landed since the last re-freeze (96a8664b8b, 2026-12-05) are each decided in the migration review.',
      'Of the nineteen declared bank entries EIGHTEEN bank reads today; `isCriminal on incomeSources`',
      'has banked nothing since schema 17 made its writer observable, and banked is always a',
      `subset of declared. This envelope banks ${bankPhrase(bankOf(inventory, rowTags))}.`,
      'The byte-frozen detector is unchanged; its output is narrowed by THREE clearing filters —',
      'CR-OSR-FREEZE-6 shape-family union (M6), the M11 DOM-global receiver exclusion, the M12',
      'language-surface residual — while M8/M9 findings stay present under sparse rowTags. All are inside',
      'the detectorTree digest this envelope binds, so retuning any reds the gate and needs a new mint.',
      'An untagged row means: a guarded read, of a real record rather than browser or language surface,',
      'of a key no writer the corpus runs produces and no declared out-of-corpus writer explains.',
      'A tagged row stays visible as governed explained-writer debt under its numeric ceiling and reason.',
      'Schemas 4–48 are the RETIRED numeric predecessors.',
    ],
    schema: BASELINE_SCHEMA,
    frozen: new Date().toISOString().slice(0, 10),
    frozenAtSha: headSha,
    minRows: MIN_ROWS,
    originMinRows: ORIGIN_MIN_ROWS,
    corpusMeta: corpus.meta,
    scanStats: stats,
    sentinel,
    total: findings.length,
    identities: Object.values(inventory).reduce((sum, row) => sum + Object.keys(row).length, 0),
    inventory,
    rowTags,
    migrationReview,
    manifests,
    scannerProvenance: {
      scanTreeDigest: manifests.scanTree.digest,
      sourceTreeDigest: manifests.sourceTree.digest,
      detectorDigest: manifests.detectorTree.digest,
      executionTreeDigest: manifests.executionTree.digest,
      unscannedInputDigest: unscannedInputDigestOf(manifests),
    },
    digests: {
      corpusMeta: digestOf(corpus.meta),
      scanStats: digestOf(stats),
      sentinel: digestOf(sentinel),
      inventory: digestOf(inventory),
      rowTags: digestOf(rowTags),
      manifests: digestOf(manifests),
      migrationReview: digestOf(migrationReview),
    },
  };
  assertExplainedWriterRowTags(baseline);
  return baseline;
}

const sha256Text = (text) => createHash('sha256').update(text).digest('hex');

function writeBaselineAtomically(value, expectedText) {
  const targetStat = lstatSync(BASELINE);
  if (!targetStat.isFile() || targetStat.isSymbolicLink()) {
    throw new Error('observed-shape baseline target must remain a regular non-symlink file');
  }
  const lock = `${BASELINE}.write-lock`;
  const temporary = `${BASELINE}.tmp-${process.pid}-${randomBytes(10).toString('hex')}`;
  let lockFd;
  let temporaryFd;
  try {
    lockFd = openSync(lock, constants.O_WRONLY | constants.O_CREAT | constants.O_EXCL, 0o600);
    if (readFileSync(BASELINE, 'utf8') !== expectedText) {
      throw new Error('observed-shape predecessor baseline changed after validation; refusing replacement');
    }
    temporaryFd = openSync(
      temporary,
      constants.O_WRONLY | constants.O_CREAT | constants.O_EXCL,
      0o644,
    );
    writeFileSync(temporaryFd, `${canonicalJson(value, 1)}\n`, 'utf8');
    fsyncSync(temporaryFd);
    closeSync(temporaryFd);
    temporaryFd = undefined;
    renameSync(temporary, BASELINE);
    const directoryFd = openSync(dirname(BASELINE), constants.O_RDONLY);
    try {
      fsyncSync(directoryFd);
    } finally {
      closeSync(directoryFd);
    }
  } finally {
    if (temporaryFd !== undefined) closeSync(temporaryFd);
    if (lockFd !== undefined) closeSync(lockFd);
    if (existsSync(temporary)) unlinkSync(temporary);
    if (existsSync(lock)) unlinkSync(lock);
  }
}

export function frozenDetectorDigestOf(baseline) {
  const topLevel = baseline?.scannerProvenance?.detectorDigest || null;
  const migration = baseline?.migrationReview?.currentDetectorDigest || null;
  if (topLevel && migration && topLevel !== migration) {
    throw new Error('observed-shape baseline scanner provenance disagrees with its migration receipt');
  }
  return topLevel || migration;
}

/** Parse the bounded scan-only mode before executing its expensive inputs. */
export function commandOf(argv = []) {
  const parsed = parseExactFlags(argv, {
    '--scan-only': { kind: 'flag', name: 'scanOnly' },
    '--scan-mode': { kind: 'value', name: 'scanMode' },
    '--corpus-artifact': { kind: 'value', name: 'corpusArtifactPath' },
    '--json': { kind: 'value', name: 'jsonPath' },
    '--report': { kind: 'flag', name: 'report' },
    '--progress': { kind: 'flag', name: 'progress' },
    '--write': { kind: 'flag', name: 'write' },
    '--raise-explained-writer': { kind: 'value', name: 'raiseReason' },
    [`--migrate-schema=${BASELINE_SCHEMA}`]: { kind: 'flag', name: 'migrationFlag' },
    '--migration-review': { kind: 'value', name: 'migrationReviewPath' },
  });
  // ⚠⚠ THE GATE'S MODE IS NOT A DEFAULT — IT IS THE BASELINE AUTHORITY.
  // `--scan-mode` remains a `--scan-only` affordance for targeted EXACT probes;
  // every baseline-bearing mode (gate, --report, --write, --migrate-schema)
  // drives `BASELINE_SCAN_MODE`, because the frozen inventory is spelled in that
  // mode's identities and a gate running the other detector would compare two
  // different alphabets and report the whole tree as new.
  const scanMode = parsed.scanOnly ? (parsed.scanMode || 'exact-origin') : BASELINE_SCAN_MODE;
  if (!['exact-origin', 'legacy-leaf'].includes(scanMode)) {
    throw new Error(`observed-shape --scan-mode is unsupported: ${JSON.stringify(scanMode)}`);
  }
  if (parsed.scanOnly && !parsed.jsonPath) {
    throw new Error('observed-shape --scan-only requires a nonempty --json=<artifact-path>');
  }
  if (!parsed.scanOnly && (parsed.jsonPath || parsed.scanMode || parsed.corpusArtifactPath)) {
    throw new Error('observed-shape --json, --scan-mode, and --corpus-artifact are only valid with --scan-only');
  }
  if (parsed.scanOnly && (parsed.write || parsed.report
    || parsed.migrationFlag || parsed.migrationReviewPath || parsed.raiseReason)) {
    throw new Error('observed-shape --scan-only cannot be combined with baseline/report modes');
  }
  // ⚠⚠ THE LEGACY LEG CAN EXECUTE ITS OWN CORPUS. It used to REQUIRE
  // `--corpus-artifact=<validated exact-origin artifact>`, which made the
  // heuristic leg unrunnable the moment the exact leg stopped being able to
  // finish a full-tree scan: the only artifact it would accept was one that can
  // no longer be produced. `--corpus-artifact` stays supported — pinning both
  // legs to ONE executed corpus is exactly what the migration reconciliation
  // needs — but it is now an OPTION, not a precondition. Without it the legacy
  // leg executes the producers fresh, the same way the exact leg always has.
  if (scanMode === 'exact-origin' && parsed.corpusArtifactPath) {
    throw new Error('observed-shape exact-origin scan executes the corpus fresh and forbids --corpus-artifact');
  }
  if (parsed.migrationFlag && (!parsed.write || !parsed.migrationReviewPath)) {
    throw new Error(`observed-shape --migrate-schema=${BASELINE_SCHEMA} requires --write and a nonempty --migration-review=<bundle.json>`);
  }
  if (parsed.migrationReviewPath && (!parsed.write || !parsed.migrationFlag)) {
    throw new Error('observed-shape --migration-review is only valid for an explicit schema migration write');
  }
  if (parsed.write && parsed.report) throw new Error('observed-shape --write and --report are conflicting modes');
  if (parsed.raiseReason !== null) {
    assertExplainedWriterReason(parsed.raiseReason, '--raise-explained-writer reason');
    if (!parsed.write || parsed.scanOnly || parsed.report
      || parsed.migrationFlag || parsed.migrationReviewPath) {
      throw new Error('observed-shape --raise-explained-writer is legal only with ordinary --write');
    }
  }
  return {
    ...parsed,
    mode: parsed.scanOnly ? 'scan-only' : 'gate',
    scanMode,
  };
}

export async function run(argv = [], overrides = {}) {
  const command = commandOf(argv);
  const runtime = {
    corpusFor,
    sourceFiles,
    subjectFiles,
    executionInputFiles,
    scanReaders,
    scanLegacyReaders,
    fileManifestOf,
    scannerToolFiles,
    subjectShaFor: () => gitShaFor('OSR_SUBJECT_SHA'),
    scannerShaFor: () => gitShaFor('OSR_SCANNER_SHA'),
    headShaFor,
    repositoryHeadFor,
    dirtyInputsFor,
    assertHealthyScanProvenance,
    assertExplainedWriterEvidence: () => assertExplainedWriterEvidence(),
    assertVirtualDormantWriterEvidence: () => assertVirtualDormantWriterEvidence(),
    createScanArtifact,
    validateScanArtifact,
    assertFindingSourceEvidence,
    validateBaseline: validateSchema49Baseline,
    // ⭐ THE BANK FENCE'S TWO HAND-OWNED SIDES, overridable so the sentinel can drive
    // every refusal: the literal module and the migration script's declared post-bank.
    readBankLiteral: readBankLiteralModule,
    declaredBankFor: declaredBankOf,
    assertExplainedWriterRowTags,
    validateBaselineHistory,
    committedInputManifestsFor,
    validateMigrationBundle,
    planArtifactOutput: (path, inputs, protectedPaths) => planExternalArtifactOutputs({
      root: ROOT, outputs: [path], inputs, protectedPaths,
    })[0],
    writeArtifact: (plan, artifact) => publishJsonExclusive(plan, artifact, {
      stringify: (value) => canonicalJson(value, 2),
    }),
    readJson: (path) => JSON.parse(readFileSync(path, 'utf8')),
    writeProgress: (event) => process.stderr.write(`${JSON.stringify(event)}\n`),
    baselineExists: () => existsSync(BASELINE),
    readBaseline: () => JSON.parse(readFileSync(BASELINE, 'utf8')),
    readBaselineText: () => readFileSync(BASELINE, 'utf8'),
    writeBaseline: writeBaselineAtomically,
    ...overrides,
  };
  const emitProgress = command.progress
    ? (event) => runtime.writeProgress({ at: new Date().toISOString(), ...event })
    : null;
  const readBaselineEnvelope = () => {
    if (overrides.readBaseline && !overrides.readBaselineText) {
      const value = runtime.readBaseline();
      return { value, text: `${canonicalJson(value, 1)}\n` };
    }
    const text = runtime.readBaselineText();
    return { value: JSON.parse(text), text };
  };

  let baseline = null;
  let baselineText = null;
  let bundle = null;
  let migrationReceipt = null;
  if (command.mode === 'gate') {
    if (!runtime.baselineExists()) throw new Error('observed-shape baseline is missing');
    ({ value: baseline, text: baselineText } = readBaselineEnvelope());
    if (command.migrationFlag) {
      if (baseline.schema === BASELINE_SCHEMA) {
        throw new Error(`observed-shape baseline is already schema ${BASELINE_SCHEMA}; a migration review cannot authorize ordinary maintenance.`);
      }
      bundle = runtime.readJson(command.migrationReviewPath);
      migrationReceipt = runtime.validateMigrationBundle(bundle);
      if (digestOf(baseline) !== migrationReceipt.predecessorBaselineDigest
        || canonicalJson(baseline) !== canonicalJson(bundle.predecessorBaseline)
        || sha256Text(baselineText) !== migrationReceipt.predecessorBaselineTextSha256) {
        throw new Error('observed-shape migration bundle is not bound to the exact predecessor baseline bytes and content');
      }
    } else if (baseline.schema !== BASELINE_SCHEMA) {
      if (command.write) {
        throw new Error(`observed-shape baseline schema ${JSON.stringify(baseline.schema)} cannot be overwritten by schema ${BASELINE_SCHEMA}. Run the governed migration report and pass --migrate-schema=${BASELINE_SCHEMA} explicitly.`);
      }
      console.error(`observed-shape baseline: schema ${JSON.stringify(baseline.schema)} — expected ${BASELINE_SCHEMA}.`
        + ' Build and review the governed migration bundle, then explicitly re-freeze with'
        + ` --write --migrate-schema=${BASELINE_SCHEMA} --migration-review=<bundle.json>.`);
      return 1;
    } else {
      runtime.validateBaseline(baseline);
      runtime.assertExplainedWriterRowTags(baseline);
      runtime.validateBaselineHistory(baseline);
    }
  }

  const before = inputSnapshot(runtime);
  if (baselineText != null && sha256Text(baselineText) !== before.baselineTextSha256) {
    throw new Error('observed-shape baseline changed between admission and input snapshot; retry from one immutable predecessor');
  }
  let authority = null;
  if (command.mode === 'scan-only' || command.write) {
    authority = assertAuthoritativeSnapshot(before, runtime);
  }
  if (baseline?.schema === BASELINE_SCHEMA
    && (baseline.scannerProvenance.detectorDigest !== before.detectorTree.digest
      || baseline.scannerProvenance.unscannedInputDigest !== unscannedInputDigestOf(before))) {
    // TE-OSHAPE-1 — CLASSIFY THE DRIFT BEFORE REFUSING IT. See `provenanceDriftOf`: a
    // moved DETECTOR SOURCE still demands a governed migration, because frozen numbers
    // taken under one detector do not mean the same thing under another. A moved INPUT —
    // a regenerated artifact, a data JSON, the corpus fixture — is exactly what the
    // shrink-only `--write` re-freeze exists to absorb, and refusing it is what darkened
    // this instrument twice.
    const drift = provenanceDriftOf(baseline, before);
    // ⛔ FAIL CLOSED ON AN UNEXPLAINED DRIFT. The absorbable case is not "no detector
    // source moved" — it is "the classifier ACCOUNTED for the movement, and everything it
    // named was an input". A digest that moved while no path explains it is a drift this
    // classifier does not understand, and "I cannot explain this" is not a licence to
    // re-freeze; it takes the same governed migration a detector change does. The first
    // cut of this branch fell open there, and the sentinel's growth case caught it.
    const explainedPaths = drift.detectorSources.length + drift.inputs.length;
    if (drift.detectorSources.length || explainedPaths === 0) {
      const message = drift.detectorSources.length
        ? `observed-shape DETECTOR SOURCE changed since the schema-${BASELINE_SCHEMA} instrument was governed`
          + ` (${drift.detectorSources.join(', ')}); an ordinary gate/write cannot migrate the instrument.`
          + ' Build and review the governed migration bundle instead.'
        : `observed-shape provenance digests moved since the schema-${BASELINE_SCHEMA} instrument was governed`
          + ' but NO detector or input path accounts for the movement; an ordinary gate/write cannot'
          + ' migrate an instrument whose drift it cannot explain.';
      if (command.write) throw new Error(message);
      console.error(message);
      return 1;
    }
    // Inputs only. The gate REPORTS by named path (never silently), and `--write` is
    // permitted to re-derive and re-record. Every other law still binds: one scan,
    // shrink-only, no added identity, no raised ceiling, no added file.
    console.error(`observed-shape execution INPUT changed since the last re-freeze`
      + ` (${drift.inputs.length} path(s): ${drift.inputs.slice(0, 8).join(', ')}${drift.inputs.length > 8 ? ', …' : ''}).`
      + ' These are generated/data inputs, not detector sources, so the shrink-only'
      + ' --write re-freeze may absorb them; the instrument is NOT darkened by them.');
    if (!command.write) return 1;
  }

  let outputPlan = null;
  if (command.mode === 'scan-only') {
    outputPlan = runtime.planArtifactOutput(
      command.jsonPath,
      command.corpusArtifactPath ? [command.corpusArtifactPath] : [],
      [BASELINE, ...before.execution],
    );
  }

  let corpus;
  emitProgress?.({ phase: 'corpus-start', scanMode: command.scanMode });
  if (command.corpusArtifactPath) {
    const inputCorpusArtifact = runtime.readJson(command.corpusArtifactPath);
    runtime.validateScanArtifact(inputCorpusArtifact);
    if (inputCorpusArtifact.scanMode !== 'exact-origin') {
      throw new Error('observed-shape legacy detector requires a validated exact-origin corpus artifact');
    }
    assertArtifactMatchesSnapshot(inputCorpusArtifact, before, authority);
    corpus = inputCorpusArtifact.corpus;
  } else if (command.migrationFlag) {
    assertArtifactMatchesSnapshot(bundle.currentArtifact, before, authority);
    assertArtifactMatchesSnapshot(bundle.legacyArtifact, before, authority);
    corpus = bundle.currentArtifact.corpus;
  } else {
    corpus = await runtime.corpusFor();
  }
  emitProgress?.({
    phase: 'corpus-complete',
    scanMode: command.scanMode,
    origins: Object.keys(corpus.graph?.origins || {}).length,
  });

  // The heuristic (legacy-leaf) leg is deliberately handed the UNFILTERED file
  // list: it is the coverage CR-OSR-SCOPE-1's UI exclusion leans on.
  const excludedReadScopes = command.scanMode === 'legacy-leaf'
    ? []
    : assertExactScanExcludedScope();
  emitProgress?.({
    phase: 'scan-start',
    scanMode: command.scanMode,
    files: before.files.length,
    excludedReadScopes,
  });
  const rawScan = command.scanMode === 'legacy-leaf'
    ? runtime.scanLegacyReaders({
      files: before.files,
      shapes: corpus.shapes,
      arrayShapes: corpus.arrayShapes,
      singleHome: corpus.singleHome,
      rootShapes: corpus.rootShapes,
      minRows: MIN_ROWS,
      root: ROOT,
    })
    : runtime.scanReaders({
      files: before.files,
      graph: corpus.graph,
      minRows: ORIGIN_MIN_ROWS,
      root: ROOT,
      excludedReadScopes,
      onReadStart: emitProgress
        ? (read) => emitProgress({ phase: 'read-start', ...read })
        : null,
    });
  emitProgress?.({
    phase: 'scan-complete',
    scanMode: command.scanMode,
    findings: rawScan.findings.length,
    reads: rawScan.stats.reads,
    excludedReadFiles: rawScan.stats.excludedReadFiles ?? 0,
  });
  // ⚠ EVIDENCE AND VACUITY ARE MEASURED ON THE DETECTOR'S WHOLE OUTPUT, BEFORE
  // THE FILTER EXISTS IN THIS DATA FLOW. Source evidence is proven for every row
  // the detector emitted (a filtered row cannot escape the check by being
  // dropped), and the sentinel is built from the detector's own `stats` — so the
  // anti-vacuity floor keeps measuring the DETECTOR's reach and no shape-family
  // threshold can ever be tuned into hiding a corpus that stopped observing.
  runtime.assertFindingSourceEvidence(rawScan.findings, before);
  const sentinel = scanSentinelOf(command.scanMode, corpus, rawScan.stats, SCAN_CONFIG);
  runtime.assertHealthyScanProvenance({
    scanMode: command.scanMode,
    corpus,
    stats: rawScan.stats,
    sentinel,
    scanConfig: SCAN_CONFIG,
  });
  // ⭐⭐ THE DECLARED POST-SCAN CHAIN — pre-inventory, and the ONE place its order
  // is fixed. Three filters narrow the byte-frozen detector; M8/M9 then banks
  // matching rows without clearing them. The stages run in declaration order
  // (M6, M11, M12, M8/M9),
  // which the walker's own composition must match or it measures a different
  // instrument than the gate. ⚠ ORDER IS IMMATERIAL TO THE RESULT AND THAT IS
  // MEASURED, NOT ASSUMED: the four stage claims are DISJOINT on the live estate —
  // no read is claimed by two — so no permutation moves a figure. The order is fixed anyway,
  // because "whatever order it happens to run in" is not a specification.
  // CR-OSR-FREEZE-6 — the shape-family union.
  const familyScan = applyShapeFamilyFilter({ scanMode: command.scanMode, corpus, scan: rawScan });
  emitProgress?.({
    phase: 'family-filter-complete',
    scanMode: command.scanMode,
    findings: familyScan.findings.length,
    cleared: familyScan.familyFilter.cleared,
  });
  // ⭐ M11 — reads whose RECEIVER is a host global, never the record they bound to.
  const domGlobalScan = applyDomGlobalReceiverFilter({
    scanMode: command.scanMode, corpus, scan: familyScan,
  });
  emitProgress?.({
    phase: 'dom-global-filter-complete',
    scanMode: command.scanMode,
    findings: domGlobalScan.findings.length,
    cleared: domGlobalScan.domGlobals.cleared,
  });
  // ⭐ M12 — the builtin prototype members the frozen BUILTIN_MEMBERS list predates.
  const languageScan = applyLanguageSurfaceFilter({
    scanMode: command.scanMode, corpus, scan: domGlobalScan,
  });
  emitProgress?.({
    phase: 'language-surface-filter-complete',
    scanMode: command.scanMode,
    findings: languageScan.findings.length,
    cleared: languageScan.languageSurface.cleared,
  });
  // ⭐ M8/M9 — the explained-writer bank, last and upstream of every inventory.
  // It reports matching rows but preserves the findings by reference.
  // `assertExplainedWriterEvidence` runs FIRST: a stale entry must red the scan,
  // never quietly exempt nothing.
  const explainedWriterEvidence = runtime.assertExplainedWriterEvidence();
  const explainedScan = applyExplainedWriterFilter({
    scanMode: command.scanMode, scan: languageScan, evidence: explainedWriterEvidence,
  });
  emitProgress?.({
    phase: 'explained-writer-filter-complete',
    scanMode: command.scanMode,
    findings: explainedScan.findings.length,
    banked: explainedScan.explainedWriters.banked,
  });
  // ⭐ M13 (TE-OSHAPE-1) — the VIRTUAL-DORMANT WRITER door, last of the chain because it
  // is the narrowest: it clears only reads whose writer is proven, live, to stand behind
  // a flag the corpus never lights. `assertVirtualDormantWriterEvidence` runs FIRST and
  // CONVICTS — an unverifiable row throws the scan rather than quietly clearing nothing.
  runtime.assertVirtualDormantWriterEvidence();
  const scan = applyVirtualDormantWriterFilter({
    scanMode: command.scanMode, scan: explainedScan,
  });
  emitProgress?.({
    phase: 'virtual-dormant-writer-filter-complete',
    scanMode: command.scanMode,
    findings: scan.findings.length,
    cleared: scan.virtualDormantWriters.cleared,
  });
  const after = inputSnapshot(runtime);
  assertStableSnapshot(before, after, { requireClean: command.mode === 'scan-only' || command.write });

  if (command.mode === 'scan-only') {
    const artifact = runtime.createScanArtifact(artifactArguments({
      scanMode: command.scanMode,
      snapshot: after,
      ...authority,
      corpus,
      findings: scan.findings,
      stats: scan.stats,
      sentinel,
    }));
    runtime.writeArtifact(outputPlan, artifact);
    console.log(`observed-shape ${command.scanMode} artifact: ${scan.findings.length} finding(s) written to ${command.jsonPath}`);
    console.log(excludedScopeNotice(excludedReadScopes, scan.stats));
    console.log(shapeFamilyNotice(scan.familyFilter));
    console.log(domGlobalReceiverNotice(scan.domGlobals));
    console.log(languageSurfaceNotice(scan.languageSurface));
    console.log(explainedWriterNotice(scan.explainedWriters));
    return 0;
  }

  if (command.write) {
    if (command.migrationFlag) {
      // ⭐⭐ ONE DETECTOR, RE-EXECUTED. The schema-2 -> schema-3 freeze ran BOTH
      // detectors here and required each to reproduce its own bundled artifact.
      // Schema 4's authority IS the governed heuristic detector, so there is no
      // second artifact to reproduce — and demanding one would require a
      // full-tree EXACT scan, which cannot complete (the measured
      // `src/data/constants.js:56` growth wall). The bundle still carries both
      // `legacyArtifact` and `currentArtifact` so nothing downstream changes
      // shape; under schema 4 they are the SAME artifact, and this is the pin
      // that refuses a bundle where they are not.
      const heuristicArtifact = runtime.createScanArtifact(artifactArguments({
        scanMode: BASELINE_SCAN_MODE, snapshot: after, ...authority, corpus,
        findings: scan.findings, stats: scan.stats, sentinel,
      }));
      const heuristicDigest = digestOf(heuristicArtifact);
      const heuristicText = canonicalJson(heuristicArtifact);
      if (heuristicDigest !== migrationReceipt.legacyArtifactDigest
        || heuristicDigest !== migrationReceipt.currentArtifactDigest
        || heuristicText !== canonicalJson(bundle.legacyArtifact)
        || heuristicText !== canonicalJson(bundle.currentArtifact)) {
        throw new Error('observed-shape migration artifacts do not exactly match the fresh governed heuristic detector');
      }
    } else {
      const maintenance = compare(scan.findings, baseline);
      if (command.raiseReason !== null) {
        if (!maintenance.growth.length) {
          throw new Error('observed-shape --raise-explained-writer requires at least one actual new or increased tagged row');
        }
        if (maintenance.explainedGrowth.length !== maintenance.growth.length) {
          const refused = maintenance.growth
            .filter((row) => !maintenance.explainedGrowth.some((candidate) => (
              candidate.file === row.file && candidate.identity === row.identity
            )))
            .map(({ file, identity, count, ceiling }) => (
              `${file} / ${identity}: ${count} > ${ceiling}`
            ));
          throw new Error('observed-shape reasoned maintenance refused ordinary growth; only tagged explained-writer rows may use this path:\n'
            + refused.join('\n'));
        }
      } else if (maintenance.violations.length) {
        throw new Error(`observed-shape schema-${BASELINE_SCHEMA} maintenance is shrink-only; growth or an identity swap cannot be re-frozen:\n`
          + maintenance.violations.join('\n'));
      }
      const maintenanceVacuity = sentinelFailures(sentinel, baseline.sentinel);
      if (maintenanceVacuity.length) {
        throw new Error(`observed-shape schema-${BASELINE_SCHEMA} maintenance scan is vacuous:\n${maintenanceVacuity.join('\n')}`);
      }
      migrationReceipt = baseline.migrationReview;
    }
    const finalSnapshot = inputSnapshot(runtime);
    assertStableSnapshot(after, finalSnapshot, { requireClean: true });
    const next = baselineOf({
      snapshot: finalSnapshot,
      headSha: authority.subjectSha,
      corpus,
      stats: scan.stats,
      sentinel,
      findings: scan.findings,
      migrationReview: migrationReceipt,
      predecessorBaseline: baseline,
      raiseReason: command.raiseReason,
    });
    // ⭐⭐ THE BANK FENCE — the last law before the bytes move, and the reason the walker's
    // twins can no longer strand behind a one-file re-freeze. See `assertBankTwins`.
    const bank = assertBankTwins({
      next,
      literal: await runtime.readBankLiteral(),
      declared: command.migrationFlag ? runtime.declaredBankFor(BASELINE_SCHEMA) : null,
      migration: Boolean(command.migrationFlag),
    });
    runtime.writeBaseline(next, baselineText);
    console.log(`froze ${scan.findings.length} finding(s) / ${next.identities} identit(ies) across ${Object.keys(next.inventory).length} file(s);`
      + ` bank ${bankPhrase(bank)}, and ${BANK_LITERAL_MODULE} agrees`);
    return 0;
  }

  const { violations, stale } = compare(scan.findings, baseline);
  const vacuity = sentinelFailures(sentinel, baseline.sentinel);
  if (command.report) {
    for (const finding of scan.findings) {
      console.log(`${finding.file}:${finding.line}  ${finding.key}  on ${finding.shapes.join('|')}   ${finding.text}`);
    }
    console.log(`\n${scan.findings.length} finding(s); scan reached ${scan.stats.resolved}/${scan.stats.reads} reads across ${scan.stats.files} files`);
    console.log(excludedScopeNotice(excludedReadScopes, scan.stats));
    console.log(shapeFamilyNotice(scan.familyFilter));
    console.log(domGlobalReceiverNotice(scan.domGlobals));
    console.log(languageSurfaceNotice(scan.languageSurface));
    console.log(explainedWriterNotice(scan.explainedWriters));
    console.log(cohortNotice(inventoryOf(scan.findings)));
  }
  if (!violations.length && !stale.length && !vacuity.length) {
    console.log(`observed-shape readers: ${scan.findings.length} finding(s), exactly matching the frozen inventory.`);
    console.log(shapeFamilyNotice(scan.familyFilter));
    console.log(domGlobalReceiverNotice(scan.domGlobals));
    console.log(languageSurfaceNotice(scan.languageSurface));
    console.log(explainedWriterNotice(scan.explainedWriters));
    console.log(cohortNotice(baseline.inventory));
    return 0;
  }
  for (const violation of vacuity) console.error(`ANTI-VACUITY — ${violation}`);
  for (const violation of violations) console.error(violation);
  for (const staleRow of stale) console.error(`STALE ROW — ${staleRow}`);
  return 1;
}

const invokedDirectly = process.argv[1] && relative(process.argv[1], fileURLToPath(import.meta.url)) === '';
if (invokedDirectly) process.exit(await run(process.argv.slice(2)));
