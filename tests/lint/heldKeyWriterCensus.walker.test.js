/**
 * tests/lint/heldKeyWriterCensus.walker.test.js — THE WRITER CENSUS OF EVERY HELD KEY (EM-R1,
 * the re-entry family's runner-clone member).
 *
 * WHAT IT HOLDS. A generated record carries SEVEN held keys, and the whole re-entry programme
 * rests on knowing exactly WHO WRITES EACH ONE — at the STEP level (which of the 22 registered
 * steps provides or mutates it) and at the FUNCTION level (which symbol inside the assembly
 * step's own call graph produces, mutates, enriches, replays, mints or MIRRORS it). EM-R2
 * through EM-R7 each place a consult against that roster; a roster that is written down once
 * and never checked against the tree rots silently — a new writer appears and is classed
 * nowhere, a retired one keeps its row, a symbol moves file and the roster still names the old
 * home. This walker holds the roster EQUAL IN BOTH DIRECTIONS against the LIVE registry and
 * the LIVE source, so every one of those REDS, by name.
 *
 * ⛔ FOUR CONSTRUCTION RULES (packet §6), each with its own instrument:
 *   0. THE ROOT IS DERIVED FROM `import.meta.url`, NEVER `process.cwd()` at module scope. This
 *      file READS SOURCE, so it needs a repository root, and
 *      `tests/lint/moduleScopeCwdRatchet.test.js` banks `tests/lint` EXACT IN BOTH DIRECTIONS
 *      on exactly the working-directory spelling. The cured root keeps that population unmoved
 *      and is the shape that ratchet's own cure names.
 *   1. `it`, `test` and `describe` are bound EXACTLY ONCE each — never re-bound, not even as a
 *      callback parameter. The sovereignty-lighting census resolves an opener only where the
 *      module binds the word once, and a stray arrow parameter parks the whole file.
 *   2. Every set an arm iterates is IMPORTED from its producer — the held keys from
 *      `recordRegister.js`, the step roster from `getStepMeta()`, the declaration resolver from
 *      `tests/helpers/generationForkCensus.js` — never a local literal copy of a table, which is
 *      the shape `tests/lint/contractTestAntiVacuity.walker.test.js` Rule 2 convicts.
 *   3. Every negative carries `// anchored:` on the line IMMEDIATELY above the `expect` itself,
 *      or is a both-directions set equality that cannot go vacuous.
 *
 * ⛔ IT READS SOURCE AND THE LIVE REGISTRY. It runs NO generation and reads no `dist`, so it
 * cannot skip and it costs the gate seconds rather than minutes.
 *
 * CANNOT-CATCH:
 * 1.  A WRITER REACHED WITHOUT A CALL. A held key mutated through an alias (`const f = mergeNPCLists`
 *     then `f(...)`), through a dynamic `import()`, or by a helper the assembly step's body does not
 *     name is invisible to A3's discovery set. The set is a FLOOR on the surface, never a proof that
 *     the surface is closed.
 * 2.  DEPTH ONE. A3 discovers the imported symbols called in the assembly step's OWN body. Roster
 *     rows 3 to 8 live one level down, inside `generateCoherence`, and are held by A3's RESOLUTION
 *     half (each `(module, symbol)` resolves) rather than by its discovery half. A seventh writer
 *     appearing two levels down reds nowhere here; EM-R7's corpus ratchet is the arm for that.
 * 3.  CLASS IS DECLARED, NOT DERIVED — except for MIRROR. A4 proves the class vocabulary is total
 *     and that every MIRROR row really consults no pin; it does NOT re-derive `enricher` versus
 *     `replay` from behaviour. A row mis-classed between those two stays green here.
 * 4.  THE STREAM RULE IS READ FROM SOURCE, NOT FROM A RUN. A5 reads the substream wrapper's literal
 *     around `enrichNpcCoherence`; a writer that entered a named child stream through a helper, or
 *     one whose wrapper is spelled differently, is unseen.
 * 5.  `powerIntent` IS OUT OF REACH BY CONSTRUCTION. `generatePower` declares it as a chooser, but it
 *     is absent from `RECORD_CLASSES`, so the IMPORTED denominator excludes it. That is deliberate:
 *     the `recordPath`-less chooser is EM-R1b's subject, and widening the denominator by hand here
 *     to reach it is a named STOP of this member's packet (§11 item 8).
 * 6.  THE FOUR HELD-BUT-SAVED-ONLY KEYS are asserted EXCLUDED, never observed. Generation writes
 *     none of `neighbourNetwork`, `interSettlementRelationships`, `crossSettlementConflicts` or
 *     `peaceOffers` (NOTE-14, which classed the fourth); the arm that watches them over a real
 *     save then load is EM-R7's.
 * 7.  A6 READS THE THREE `src/` FILES' TEXT. It proves WHERE the clone is spelled, not that the
 *     runtime took it; `tests/generators/pipelinePinnedMode.test.js`'s A7 and A8 are the executed
 *     halves and this arm is their source-level counterpart.
 * 8.  ⭐ A7'S SCANNER IS A LINE PREDICATE, NOT A PARSER, and two holes follow from that. They are
 *     named here rather than discovered later. A THIRD was closed at NOTE-14: a COMPUTED-key write
 *     (`{ …record, [KEY]: … }`, the shape `peaceTermsDrafting.js` uses for `peaceOffers`) carries
 *     no literal key on the line, so the scanner now resolves the CONSTANTS whose literal value IS
 *     a governed key out of RAW source and matches a bracket that OPENS a property — which is what
 *     keeps the ternary `settlement[PEACE_OFFER_KEY] : undefined` out of the write set. (i) The
 *     enclosing symbol is the nearest column-zero binding head at or above the line, the same
 *     backward scan `tests/lint/moduleScopeCwdRatchet.test.js` drives against live controls; a
 *     site inside a nested helper is attributed to its outermost declaration. (ii) A NON-WRITER
 *     row's site count is not pinned, only its presence, so a second `decrees:` line inside an
 *     already-declared display helper does not red. WRITER counts ARE pinned, which is the half
 *     that matters: the undo path's two rehydration branches cannot collapse into one unnoticed.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

import { describe, expect, it } from 'vitest';

import { RECORD_CLASSES, SAVED_KEY_WRITERS, SAVED_ONLY_KEYS } from '../../src/domain/edit/recordRegister.js';
import { getStepMeta, getStepOrder } from '../../src/generators/pipeline.js';
import { codeOnly } from '../helpers/codeOnlySource.js';
import { declaredSymbols } from '../helpers/generationForkCensus.js';

/** Construction rule 0: the cured root, never the working directory at module scope. */
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');

const ASSEMBLY_STEP = 'assembleSettlement';
const ASSEMBLY_FILE = 'src/generators/steps/assembleSettlement.js';
const RECONCILE_FILE = 'src/generators/power/economyReconciliation.js';
const NARRATIVE_FILE = 'src/generators/narrativeGenerator.js';
const RUNNER_FILE = 'src/generators/pipeline.js';
const INSTITUTION_STEP_FILE = 'src/generators/steps/assembleInstitutions.js';
const POWER_STEP_FILE = 'src/generators/steps/generatePower.js';

/**
 * EVERY COHERENCE SUBSTREAM LABEL THE NARRATIVE LEAF DECLARES, held exact in both directions, so a
 * SECOND named child stream around a held writer reds by name. Only the first is over a held
 * writer; the other four wrap presentation concerns and write no held record key.
 */
const SUBSTREAM_LABELS = Object.freeze(
  ['npc-enrichment', 'historical-character', 'prominent-relationship', 'coherence-notes', 'siege-capability'].sort(),
);
/** The one label that wraps a held writer: `enrichNpcCoherence`, the family's ONE lawful skip. */
const HELD_WRITER_STREAM = 'npc-enrichment';

/** The six classes, and they are the whole vocabulary. */
const CLASSES = Object.freeze(['producer', 'mutator', 'enricher', 'replay', 'mint', 'MIRROR']);
/** Where a writer's draws are taken: its own NAMED child stream, or the step's shared one. */
const NAMED_CHILD = 'named-child';
const SHARED = 'shared';

const source = (relative) => codeOnly(readFileSync(join(ROOT, relative), 'utf8'));
const rawSource = (relative) => readFileSync(join(ROOT, relative), 'utf8');

/**
 * THE FROZEN FUNCTION-LEVEL ROSTER — every writer of a held key inside the assembly step's call
 * graph, with its home, its class and its stream. `via` records WHERE the symbol is called, which
 * is what lets A3 hold the assembly body's discovery set exactly without pretending the rows one
 * level down are reachable from it.
 */
const ROSTER = Object.freeze([
  { symbol: 'generateSettlementName', file: 'src/generators/npcGenerator.js', cls: 'mint', stream: SHARED, via: ASSEMBLY_STEP },
  { symbol: 'generateCoherence', file: NARRATIVE_FILE, cls: 'enricher', stream: SHARED, via: ASSEMBLY_STEP },
  { symbol: 'enrichNpcCoherence', file: NARRATIVE_FILE, cls: 'enricher', stream: NAMED_CHILD, via: 'generateCoherence' },
  { symbol: 'buildPoliticalNarrative', file: NARRATIVE_FILE, cls: 'enricher', stream: NAMED_CHILD, via: 'generateCoherence' },
  { symbol: 'mergeNPCLists', file: 'src/generators/npcGenerator.js', cls: 'enricher', stream: NAMED_CHILD, via: 'generateCoherence' },
  // 2026-11-07 PEOPLE-1 CAST (R-P2/R-P3): `disperseNamedRoster` is RETIRED from birth — the cast is the roster's faces;
  // the powers' people are written by `assignCastPowers` in the same named child stream, through the same seam.
  // ALLEGIANCE-CAR1 (2026-11-08): `assignCastPowers` -> its two halves plus the allegiance's two writers, by measurement:
  // the seam now calls `landMemberships` (A1) -> `dealAllegiances` (A2, writes `allegiance` on the cards) -> `rankPowers`
  // (A3) -> `assignHandlers` (A4, writes `allegiance.handler`), all inside enrichNpcCoherence's one named child stream.
  { symbol: 'landMemberships', file: 'src/generators/people/castPowers.js', cls: 'enricher', stream: NAMED_CHILD, via: 'generateCoherence' },
  { symbol: 'rankPowers', file: 'src/generators/people/castPowers.js', cls: 'enricher', stream: NAMED_CHILD, via: 'generateCoherence' },
  { symbol: 'dealAllegiances', file: 'src/domain/people/allegiance.js', cls: 'enricher', stream: NAMED_CHILD, via: 'generateCoherence' },
  { symbol: 'assignHandlers', file: 'src/domain/people/allegiance.js', cls: 'enricher', stream: NAMED_CHILD, via: 'generateCoherence' },
  { symbol: 'enrichNPCsWithStructure', file: 'src/generators/npcStructure.js', cls: 'enricher', stream: NAMED_CHILD, via: 'generateCoherence' },
  // 2026-11-07 PEOPLE-LAND (M-2, the shim out): `relinkFactionMembers`, the one MIRROR, left with the NPC grouping.
  { symbol: 'ensureFactionStructuralNpcs', file: 'src/generators/factionRoles.js', cls: 'producer', stream: SHARED, via: ASSEMBLY_STEP },
  { symbol: 'reconcilePowerStructure', file: RECONCILE_FILE, cls: 'replay', stream: SHARED, via: ASSEMBLY_STEP },
  { symbol: 'resizePoliticalRoster', file: 'src/generators/density/applyDensityLaw.js', cls: 'replay', stream: SHARED, via: ASSEMBLY_STEP },
  // Rung 1 N1 (2026-11-04): conserves faction power at 100 after the coherence tail, on the
  // held-roster path too. No draw; gated off under a held powerStructure.
  { symbol: 'conserveSeatPower', file: 'src/generators/density/applyDensityLaw.js', cls: 'mutator', stream: SHARED, via: ASSEMBLY_STEP },
  // ⭐ 11 -> 13 AT THE GS-2 MERGE (lane G2, ODQ §934.101, one faction set; rows added by cure lane
  // T13). `factions` and `conflicts` left generatePopulation's choosers and are DERIVED in the
  // assembly body from the final roster: `generateFactions` projects the roster onto the power
  // factions (no draw, so the step's own stream), `generateConflicts` pairs the power factions a
  // rival or enemy tie crosses, drawing its count and issues on its OWN assembly child stream
  // 'faction-conflicts'. NEITHER consults a pin: no step declares either key any more, so the
  // pin bag can never carry them (see A2) and both re-derive on every run.
  // 2026-11-07 PEOPLE-LAND (M-2): `generateFactions` (power/factionGrouping.js) deleted with the grouping it built.
  { symbol: 'generateConflicts', file: 'src/generators/power/conflicts.js', cls: 'producer', stream: NAMED_CHILD, via: ASSEMBLY_STEP },
  // ⭐ 13 -> 14 (lane RUNG1-TRUTH unit A, 2026-11-04): `storeTrueHooksOnly` drops a stored hook its
  // own record contradicts, so it WRITES `plotHooks` inside `npcs` and `conflicts` (copy-on-write,
  // no draw). A MUTATOR: it changes no row's identity and adds none. The NPC half is gated in the
  // assembly body on `chooseOrPin(pins, 'npcs', …)`, the structural appender's own gate, so a held
  // roster is never re-written; the conflicts are re-derived on every run and never held.
  { symbol: 'storeTrueHooksOnly', file: 'src/domain/coherence/hookTruthRecord.js', cls: 'mutator', stream: SHARED, via: ASSEMBLY_STEP },
  // ⭐ 15 -> 18 AT THE POOL CENSUS'S MERGE (classed by LANDING-R2 seat E, 2026-11-07, each read
  // from its own body; none draws, so all three are SHARED-stream):
  // `fitFactionRoster` (census-4 R12, acd70a977) re-fitted a misfit NPC's `factionAffiliation`;
  // RETIRED at MERGE-CAR (the chair's SC-1 ruling: superseded by construction, memberships born by rank). `resolveFactionLabelsAtClose` (census-1i unit 1 R-AW,
  // ba7887862) renames a power faction whose declared label resolves late, through
  // applyFactionRenameToSettlement, gated on `chooseOrPin(pins, 'powerStructure', …)`.
  // `fishTradeTwinned` (F11 unit 3, 2aee16efe) re-words a fish-trade row's `desc` inside
  // `institutions` when the record holds no fish; it is called in the settlement literal and
  // consults NO pin, so it runs on a held roster too (stated, not ruled: EM-R7's subject).
  { symbol: 'resolveFactionLabelsAtClose', file: 'src/generators/power/factionLabelClose.js', cls: 'mutator', stream: SHARED, via: ASSEMBLY_STEP },
  { symbol: 'fishTradeTwinned', file: 'src/data/fishTradeTwinLines.js', cls: 'mutator', stream: SHARED, via: ASSEMBLY_STEP },
  // PEOPLE-LAND (2026-11-07), lane 3's row the merge never added (A3 red since MERGE-234): ONE TRUE HOOK PER CARD —
  // a card whose hook the check above refused takes the next true line of its own pool, draw-free, writing `plotHooks`
  // inside `npcs`; gated in the assembly body on the same `npcsHeld` as storeTrueHooksOnly. A MUTATOR.
  { symbol: 'truePersonHooks', file: 'src/generators/people/personHooks.js', cls: 'mutator', stream: SHARED, via: ASSEMBLY_STEP },
  // ⭐ 15 -> 16 (the people car, PEOPLE-4 TIES, 2026-11-07; R-P7): `relationships` left
  // generatePopulation's chooser (the step now provides `[]` under it) and is PRODUCED at function
  // level: ONE OUTGOING TIE PER CARD, `drawTies`, called by `generateCoherence` over the final cast
  // and by the assembly body for the cards the pre-law appender adds after it. It draws on its OWN
  // named family (`people-ties`, forked from the coherence stream; `people-ties-late`, an assembly
  // child), keyed per card, and BOTH call sites consult the `relationships` pin: the family's second
  // lawful SKIP, lawful for the reason the first is (a child never created moves no sibling).
  { symbol: 'drawTies', file: 'src/generators/people/ties.js', cls: 'producer', stream: NAMED_CHILD, via: ASSEMBLY_STEP },
  // ⭐ 20 -> 22 (COHERENCE-POWERS-3 F2, 28c93c9da; classed by COHERENCE-POWERS-4, 2026-11-12, each read from its own body):
  // every text that names a power reads the final roster. `settleStandingToRoster` re-words the standing sentences and
  // `settleNarrativesToRoster` the narratives inside `powerStructure` where the density law moved the roster; both return
  // a new powerStructure (copy-on-write), draw nothing, and are called in the assembly body under the same
  // `chooseOrPin(pins, 'powerStructure', …)` gate as conserveSeatPower, so a held roster is never re-written. MUTATORS.
  { symbol: 'settleStandingToRoster', file: 'src/generators/power/rosterText.js', cls: 'mutator', stream: SHARED, via: ASSEMBLY_STEP },
  { symbol: 'settleNarrativesToRoster', file: 'src/generators/power/rosterText.js', cls: 'mutator', stream: SHARED, via: ASSEMBLY_STEP },
  // FORTUNE U5a (the chair's ruling (A) of 2026-11-20 18:38 UTC): the merits of rule, the assembly step's TAIL. Under the
  // fortune law only it re-bands `powerStructure.publicLegitimacy` and re-runs the capture rows and the standing sentences
  // (copy-on-write, no draw), gated in the assembly body on `chooseOrPin(pins, 'powerStructure', …)`, so a held roster
  // is never re-merited. A MUTATOR.
  { symbol: 'settleMeritsOfRule', file: 'src/domain/fortune/fortuneMerits.js', cls: 'mutator', stream: SHARED, via: ASSEMBLY_STEP },
  // RANKS (2026-12-24): `settleStanding` puts everybody in their place over the ties and the conflicts and lets a tie follow the place it leans on.
  // In the assembly body it runs for the cards the pre-law appender adds, inside the same `chooseOrPin(pins, 'relationships', ...)` gate as their ties; no draw. A MUTATOR.
  { symbol: 'settleStanding', file: 'src/generators/people/settleStanding.js', cls: 'mutator', stream: SHARED, via: ASSEMBLY_STEP },
]);

/**
 * THE TWO ASSERT ROWS — the census's seventh column, EM-R3's subject. They read the held-key
 * surface and write nothing, so they are named here rather than classed.
 */
const ASSERTS = Object.freeze([
  { symbol: 'assertPowerEconomyFreshness', file: RECONCILE_FILE, via: ASSEMBLY_STEP },
  { symbol: 'assertStableGeneratedRoster', file: RECONCILE_FILE, via: 'reconcilePowerStructure' },
]);

/**
 * ⭐ THE DECLARED ASSERT EXEMPTION, WITH ITS WRITTEN REASON. The packet's §5.4 calls the two rows
 * above "complete"; MEASURED at this base, `src/generators/power/economyReconciliation.js`
 * declares a THIRD `assert*` and has since before this member was compiled, so the completeness
 * claim needs this exemption rather than a silent third row. A3's own mechanism carries it: a
 * symbol found in the surface that is not a roster row goes in a DECLARED table with a reason.
 */
const ASSERT_EXEMPT = Object.freeze([
  {
    symbol: 'assertIntent',
    reason: 'A VERSION GUARD ON THE INTENT ENVELOPE, not a held-key assert: it throws when the '
      + 'power-generation intent is absent or carries a stale POWER_INTENT_VERSION, and it reads no '
      + 'held record key and no pin. Module-private, never imported by the assembly step, and '
      + 'present in this file since before EM-R1 was compiled.',
  },
]);

/**
 * THE DECLARED EXEMPT TABLE for A3's discovery set: every symbol the assembly step imports AND
 * calls that writes no held key. Each entry carries a written reason, and the equality is held in
 * both directions, so a new import that IS a writer cannot hide here.
 */
const DISCOVERY_EXEMPT = Object.freeze([
  { symbol: 'registerStep', reason: 'the runner\'s registration door; it declares the step and writes nothing.' },
  { symbol: 'chooseOrPin', reason: 'the runner\'s pin primitive; it returns an own-present pin or calls the thunk and writes no held key itself.' },
  { symbol: 'renderStressSummary', reason: 're-renders a stress summary string; touches `stress`, a READING, never a held key.' },
  { symbol: 'generatePressureSentence', reason: 'presentation prose for the settlement header; writes no held key.' },
  { symbol: 'generateArrivalScene', reason: 'presentation prose for the arrival scene; writes no held key.' },
  { symbol: 'generateDefenseProfile', reason: 'builds `defenseProfile`, classed READING in the record register, not HELD.' },
  { symbol: 'normalizeSettlement', reason: 'the canonical-shape adapter: stamps version fields and defaults containers; it restructures no held collection.' },
  { symbol: 'promoteStressorsToConditions', reason: 'promotes live stressors into `activeConditions`, a WORLD key, never a held one.' },
  { symbol: 'reapplyEventConditions', reason: 'the same surface as the row above, for event-sourced conditions.' },
  { symbol: 'culturalNotesFor', reason: 'a pure lookup over the culture profile table; it writes nothing at all.' },
  // 2026-12-25: four symbols the assembly step came to call (42af2fc9e1, 7b38d8bb41, da5590a645), each body read
  { symbol: 'identityAtFinalFacts', reason: 'answers `culturalIdentity`, no held key: a culture\'s line that names a house the place never got gives way to one that is true.' },
  { symbol: 'conflictAtFinalPowers', reason: 'answers one sentence and is handed the powers to read alone; the step lays the sentence itself, as it does with resolveSibling\'s.' },
  { symbol: 'placesForChoice', reason: 'answers copies of the people, each with their place, for the choice of a conflict; the record and its people are not written.' },
  { symbol: 'schismOf', reason: 'answers the one story of a change of faith out of what the power step kept; it writes nothing at all.' },
  { symbol: 'buildGenerationCoherenceReceipt', reason: 'builds `generationCoherenceReceipt`, classed RECEIPT, not HELD.' },
  { symbol: 'refreshPowerGenerationTraces', reason: 're-stamps the power traces in `simulationTrace`, the sanctioned cross-cutting ledger, never `powerStructure` itself.' },
  // RUNG1B-F4 unit 4 (9fd39cf6d), added at the window compose, 2026-11-04.
  // PEOPLE-LAND (2026-11-07), lane 3's call the merge never listed: a pure resolver of the world law (portKind).
  { symbol: 'resolveGenerationWorldLaw', reason: 'a pure resolver of the generation world law from the context and config; it writes nothing.' },
  { symbol: 'settleCrimeLinesToSignal', reason: 'rewrites the safety profile crime-line descs inside economicState from the final crime signal; economicState is not a held key.' },
  // CENSUS-2c unit 1a (6dda5f72c), composed at the pool census's merge; classed by LANDING-R2 seat E.
  // ALLEGIANCE-CAR1 (2026-11-08): the allegiance receipts' two calls in the assembly body, measured.
  { symbol: 'recordTrace', reason: 'appends a receipt to `simulationTrace` through the run\'s deterministic clock, the sanctioned cross-cutting ledger, never a held key.' },
  { symbol: 'takeAllegianceReceipts', reason: 'takes (and forgets) the receipts the seam left in a module WeakMap keyed by the settlement; it writes no key on the record.' },
  { symbol: 'factsOf', reason: 'a pure READ of the record\'s declared facts, handed to renderStressSummary as its facts bag; it returns a new object and writes nothing at all.' },
  { symbol: 'resolveSibling', reason: 'W2-FIX-DATA-7: resolves a stress entry\'s stored catalogue hook and note through their declared sets (stressTypes.js :: STRESS_TYPE_SIBLINGS), draw-free; touches `stress`, a READING, never a held key.' },
  // URBAN-FIX C-1 (935c961fd), composed at STYLE-2-MERGE point 25: the food record's composed line, read for the stored foodways.
  { symbol: 'foodwaysLineOf', reason: 'a pure READ of economicState.foodSecurity.foodRecord.foodwaysLine (trimmed, or null); it writes nothing at all.' },
  // COHERENCE-UPKEEP (d7d7f7787, the keep home), named at the lane's whole-suite run 2026-11-12.
  { symbol: 'withGuardPaidFromDefence', reason: 'returns a copy of the economic state whose guard assessment (safetyProfile.guardEffectivenessDesc) says what the place can pay, read off the defence profile just written (economy/guardPaidFromDefence.js, moved there whole by QUILLS 2 with the three pure readers it calls); it writes no held key itself (COHERENCE-UPKEEP-6, ruling A).' },
  // BAR2-LABELS-2 LB4 (the chair's grant LB7, 2026-11-15): the validator's funding reasons read the military gate, late.
  { symbol: 'settleFundingReasons', reason: 'a pure function from the structural violations and the military gate (defenseProfile.economicGates.military) to the same rows, a funding reason twinned where the gate is 1; it writes nothing itself (the assembly stores structuralViolations, a READING).' },
  { symbol: 'keepOfRecord', reason: 'a pure READ of the standing prosperity label (economicState.prosperityStanding, else the label) into what the place can keep up ({ bought, funded }, domain/facts/keep.js), handed to generateDefenseProfile; it writes nothing at all (COHERENCE-UPKEEP-5, R3).' },
  // COHERENCE-POWERS-3 (F1, F2), classed by COHERENCE-POWERS-4 (2026-11-12), each read from its own body.
  { symbol: 'seatFacesFoldedByDualHat', reason: 'a pure READ over the record (0 or 1: the seat\'s face the dual hat folded), handed to the density law as part of the mass; it writes nothing at all.' },
  { symbol: 'seatedRulerOf', reason: 'a pure READ of the power structure (seat/seatOffice.js): the name of the power in the seat, or null, handed to the title and tie writers; it writes nothing at all.' },
  { symbol: 'standingRosterOf', reason: 'a pure READ: the roster the standing sentences were written on, copied before the resize; it returns a new array and writes nothing.' },
  { symbol: 'standingForceOf', reason: 'a pure READ of the institutions for the standing sentence\'s force word; it returns a new object and writes nothing.' },
  { symbol: 'settleTensionsToRoster', reason: 're-names a tension\'s parties inside `history` for the final roster (copy-on-write, no draw); `history` is not a held key.' },  // TAIL-HOUSES-5 (the chair's ruling H20): the late re-read of a house's description (`readHouseDescsLate`, the file's own
  // function, called only where the DM holds no `institutions`: the same pin gate) speaks a late twin in the tier noun.
  { symbol: 'speakTierNoun', reason: 'a pure map from a line and a tier noun to the line spoken in that noun (stateProseKernel.js); it writes nothing. The late re-read stores its result on `institutions[].desc` only where `institutions` is not held.' },
  { symbol: 'tierNounFor', reason: 'a pure READ of the tier word as the tier noun (weaveBlock.js), or null; it writes nothing.' },
]);

/** The held denominator, DERIVED from its producers and never re-typed. */
const HELD_KEYS = Object.freeze(
  Object.entries(RECORD_CLASSES)
    .filter(([, cls]) => cls === 'HELD')
    .map(([key]) => key)
    .filter((key) => ![...SAVED_ONLY_KEYS].includes(key))
    .sort(),
);

/** The step-level rows the LIVE registry produces: every (step, held key, how) triple, in order. */
function liveStepRows() {
  const rows = [];
  for (const step of getStepMeta()) {
    for (const key of step.provides) {
      if (HELD_KEYS.includes(key)) rows.push(`${step.name}|${key}|provides`);
    }
    for (const key of step.mutates) {
      if (HELD_KEYS.includes(key) && !step.provides.includes(key)) rows.push(`${step.name}|${key}|mutates`);
    }
  }
  return rows.sort();
}

/** THE FROZEN STEP-LEVEL ROSTER, in the same spelling the derivation above produces. */
// ⭐ 16 -> 13 AT THE GS-2 MERGE (lane G2, ODQ §934.101, one faction set; re-measured by cure lane
// T13). Three rows RETIRED with the ctx keys: `generatePopulation|factions|provides`,
// `generatePopulation|conflicts|provides` and `corruptionPass|factions|mutates`. Both keys are now
// written on the assembled `settlement` object inside assembleSettlement (whose declared ctx key is
// `settlement`), so the STEP registry names no writer of either; the writers are held at the
// FUNCTION level instead (ROSTER, `generateFactions` and `generateConflicts`), the shape `name`
// already had. The writer-step count is unmoved at 12: both retiring steps still write `npcs`.
// ALLEGIANCE-CAR1 (2026-11-08): 14 -> 13, `corruptionPass|npcs|mutates` RETIRED with the step (J-2): the allegiance
// is dealt at the coherence seam, inside assembleSettlement (whose row names `npcs` through generateCoherence), measured.
// DEBT-2 · D2 (2026-11-17): 13 -> 14, `assembleSettlement|npcs|mutates` (point 33: the step declares the write it already made; measured, the row's note).
// 2026-12-22: 15 -> 16, `powerEconomyReconcilePass|institutions|mutates` (the row's note).
// LASTCLOSE-DOORS (2026-11-19, the last close): 14 -> 15, `assembleSettlement|institutions|mutates` (FAULTS-ROWS, point 65, FR14: the step declares the late re-read's write; the row's note).
const STEP_ROSTER = Object.freeze([
  'assembleInstitutions|institutions|provides',
  'assembleSettlement|institutions|mutates', // 2026-11-19 LASTCLOSE-DOORS (FAULTS-ROWS, point 65, b6c14e8cb, the chair's FR14 declared it): the
  // late re-read (steps/assembleSettlement.js :: readHouseDescsLate) stores a refused description's twin on institutions[].desc in place.
  // A HELD ROSTER IS NEVER REWRITTEN, BY ITS OWN GATE: the call stands only under `chooseOrPin(pins, 'institutions', () => UNPINNED) ===
  // UNPINNED` (assembleSettlement.js:457, TAIL-HOUSES-5 H20, 5d906f6e4), so under held institutions the write never fires (read in the
  // source, not re-measured on the 526). Counts unmoved (11 writer steps: assembleSettlement already wrote; 22 steps).
  'assembleSettlement|npcs|mutates', // 2026-11-17 DEBT-2 · D2 (point 33, BIRTH-3 8b0506eae declared it): the seam's rankPowers yields a
  // card's temperament to its secret in place (data/npcData.js :: temperamentYieldsToSecret), already at the line's ed1d43529 undeclared
  // (strict probe, onStrictViolation: `assembleSettlement[npcs]` on 2 of 526 configs, the golden 525 + contract-metropolis-plains-crossroads).
  // UNDER A HELD ROSTER (pins npcs + relationships, rosterFinalUnderHeldRoster's form) the write fires on 0 of 526 and the held roster is
  // byte-identical in ctx and on the record on all 526, at ed1d43529 and at e0242a12a: no held roster is rewritten. Measured; counts unmoved
  // (11 writer steps: assembleSettlement already wrote; 22 steps).
  'assembleSettlement|powerStructure|mutates',
  'assembleSettlement|relationships|mutates', // 2026-11-07 PEOPLE-1 CAST: the coherence seam appends the `other` mints' ties (people/castPowers.js)
  'cascadePass|institutions|mutates',
  'coherenceRepairPass|institutions|mutates',
  'factionCorrelationPass|institutions|mutates',
  'generatePopulation|npcs|provides',
  'generatePopulation|relationships|provides',
  'generatePower|powerStructure|provides',
  'isolationPass|institutions|mutates',
  'neighbourFactions|powerStructure|mutates',
  'powerEconomyReconcilePass|institutions|mutates', // 2026-12-22 (GOVERNMENT TWO 8): under the grid's law (seat law 3) the house that fits the
  // government may take another's place. A HELD ROSTER IS NEVER REWRITTEN: the swap stands behind `chooseOrPin(pins, 'institutions', ...)`
  // in the step (added the same day; before it, held houses under a power structure not held were swapped, measured). 11 writer steps still.
  'powerEconomyReconcilePass|powerStructure|mutates',
  'subsumptionPass|institutions|mutates',
]);

/** The symbols the assembly step IMPORTS, read from its own raw source (specifiers survive there). */
function assemblyImports() {
  const raw = rawSource(ASSEMBLY_FILE);
  const names = [];
  for (const match of raw.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"][^'"]+['"]/g)) {
    for (const part of match[1].split(',')) {
      const name = part.trim().split(/\s+as\s+/).pop().trim();
      if (name) names.push(name);
    }
  }
  return names;
}

/** The body of the assembly step's registration, comments blanked. */
function assemblyBody() {
  const code = source(ASSEMBLY_FILE);
  const openers = [...code.matchAll(/registerStep\s*\(/g)];
  return openers.length === 1 ? code.slice(openers[0].index) : '';
}

/** The body of one declared symbol, comments blanked, to the next column-zero declaration. */
function bodyOf(relative, symbol) {
  const code = source(relative);
  const head = new RegExp(
    `(?:^|\\n)[ \\t]*(?:export[ \\t]+)?(?:async[ \\t]+)?function[ \\t]+${symbol}\\b`
    + `|(?:^|\\n)[ \\t]*(?:export[ \\t]+)?(?:const|let|var)[ \\t]+${symbol}[ \\t]*=`,
  );
  const at = code.search(head);
  if (at < 0) return '';
  const rest = code.slice(at + 1);
  const next = rest.search(/\n(?:export[ \t]+)?(?:async[ \t]+)?function[ \t]+|\n(?:export[ \t]+)?(?:const|let|var)[ \t]+[A-Za-z_$][\w$]*[ \t]*=/);
  return next < 0 ? rest : rest.slice(0, next);
}

const called = (body, symbol) => new RegExp(`\\b${symbol}\\s*\\(`).test(body);

/* ── A7's surface: the written saved-only keys and every site that names them ─────────────── */

/** One spelling of "sorted copy", so two arms of this file cannot order a set differently. */
const sorted = (values) => [...values].sort();

/** The keys `SAVED_KEY_WRITERS` governs, DERIVED from the roster itself, never re-typed. */
const WRITTEN_KEYS = Object.freeze([...new Set(SAVED_KEY_WRITERS.map((row) => row.key))].sort());

/** Every module under `src/`, so the scan has no hand-typed file surface to go stale. */
function srcFiles(dir = join(ROOT, 'src'), out = []) {
  for (const name of readdirSync(dir).sort()) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) srcFiles(full, out);
    else if (/\.(js|jsx|mjs)$/.test(name)) out.push(full);
  }
  return out;
}

/** A module-scope or nested binding head at column zero — the same backward scan the cwd ratchet drives. */
const DECL_HEAD = /^(?:export\s+)?(?:async\s+)?function\s+([A-Za-z0-9_$]+)|^(?:export\s+)?(?:const|let|var)\s+([A-Za-z0-9_$]+)\s*=/;

/**
 * EVERY `src/` MODULE READ ONCE — the raw text and the comment/literal-blanked strip. Three of
 * A7's derivations walk the same tree, and re-reading it per roster row is what made the first
 * cut of this arm time out at twenty seconds; the cache is the whole cure.
 * @type {{file: string, raw: string, lines: string[]}[]|null}
 */
let SRC_CACHE = null;
function srcModules() {
  if (SRC_CACHE === null) {
    SRC_CACHE = srcFiles().map((abs) => {
      const raw = readFileSync(abs, 'utf8');
      return { file: relative(ROOT, abs).split('\\').join('/'), raw, lines: codeOnly(raw).split('\n') };
    });
  }
  return SRC_CACHE;
}

/**
 * The module CONSTANTS whose literal value IS one of the governed keys, mapped to that key. Read
 * from RAW source because `codeOnly` blanks literal text by design — the very text this needs.
 * This is what lets the scanner see a COMPUTED-key write without being told the constant's name.
 */
function keyConstants() {
  /** @type {Map<string, string>} */
  const byName = new Map();
  for (const module of srcModules()) {
    for (const match of module.raw.matchAll(/(?:^|\n)[ \t]*(?:export[ \t]+)?const[ \t]+([A-Z][A-Z0-9_]*)[ \t]*=[ \t]*'([^']*)'[ \t]*;/g)) {
      if (WRITTEN_KEYS.includes(match[2])) byName.set(match[1], match[2]);
    }
  }
  return byName;
}

/** A bracket that OPENS a property: `{ [KEY]: …` or `, [KEY]: …`, never a ternary's `] : …`. */
const COMPUTED_WRITE = /(?:^|[{,])\s*\[\s*([A-Za-z_$][\w$]*)\s*\]\s*(?::|=[^=])/g;

/**
 * Every site in `src/` that names one of the governed keys, as `key|file|symbol|spelling` with its
 * site count. Read from CODE, never from prose: `codeOnly` blanks comments and literal text, so
 * this register's own documentation of its keys is not counted as a use of them.
 */
function savedKeySites() {
  /** @type {Map<string, number>} */
  const rows = new Map();
  const constants = keyConstants();
  for (const { file, lines } of srcModules()) {
    const symbolAt = (index) => {
      for (let back = index; back >= 0; back -= 1) {
        const head = lines[back].match(DECL_HEAD);
        if (head) return head[1] || head[2];
      }
      return '(module)';
    };
    lines.forEach((line, index) => {
      for (const key of WRITTEN_KEYS) {
        const assign = new RegExp(`\\.${key}\\s*=[^=]`).test(line);
        const literal = new RegExp(`(^|[{,(\\s])${key}\\s*:`).test(line);
        if (!assign && !literal) continue;
        const id = `${key}|${file}|${symbolAt(index)}|${assign ? 'assign' : 'literal'}`;
        rows.set(id, (rows.get(id) || 0) + 1);
      }
      for (const match of line.matchAll(COMPUTED_WRITE)) {
        const key = constants.get(match[1]);
        if (key === undefined) continue;
        const id = `${key}|${file}|${symbolAt(index)}|computed`;
        rows.set(id, (rows.get(id) || 0) + 1);
      }
    });
  }
  return rows;
}

/**
 * How many times each of the given symbols is CALLED anywhere in `src/`, its own declaration line
 * excluded — ONE pass over the cached tree for all of them, never one pass per symbol.
 * @param {readonly string[]} symbols @returns {Map<string, number>}
 */
function callCounts(symbols) {
  const probes = symbols.map((symbol) => ({
    symbol,
    call: new RegExp(`\\b${symbol}\\s*\\(`),
    declaration: new RegExp(`(?:^|[^\\w$])(?:export\\s+)?(?:async\\s+)?function\\s+${symbol}\\s*\\(`),
  }));
  const counts = new Map(symbols.map((symbol) => [symbol, 0]));
  for (const { lines } of srcModules()) {
    for (const line of lines) {
      for (const probe of probes) {
        if (probe.call.test(line) && !probe.declaration.test(line)) {
          counts.set(probe.symbol, counts.get(probe.symbol) + 1);
        }
      }
    }
  }
  return counts;
}

/**
 * THE DECLARED NON-WRITERS: every site the scanner finds that names an editor key and writes it
 * on NOTHING THAT IS A RECORD. Each carries a written reason, and the equality in A7 is held in
 * both directions, so a site that IS a record write cannot hide in here.
 */
const SAVED_KEY_NON_WRITERS = Object.freeze([
  {
    id: 'dmLayer|src/domain/edit/recordRegister.js|RECORD_CLASSES|literal',
    reason: 'the register CLASSING its own key. Pure frozen data that describes the record and '
      + 'writes none: the shared source strip exists for exactly this case, a registry convicted '
      + 'for describing the thing it classifies.',
  },
  {
    id: 'decrees|src/domain/edit/recordRegister.js|RECORD_CLASSES|literal',
    reason: 'the same row as the line above, for the second editor key; one source line carries '
      + 'both class declarations and neither is a write.',
  },
  {
    id: 'peaceOffers|src/domain/edit/recordRegister.js|RECORD_CLASSES|literal',
    reason: 'NOTE-14\'s class row, the third of the same kind. The register classes the key as '
      + 'HELD and writes it nowhere; its two real writers live in the world pulse and are '
      + 'declared in SAVED_KEY_WRITERS.',
  },
  {
    id: 'migrationReports|src/domain/edit/recordRegister.js|RECORD_CLASSES|literal',
    reason: 'PEOPLE-5B (M-7): the class row of the save migration\'s report, the fourth of the same kind. The '
      + 'register classes the key as HISTORY and writes it nowhere; its one writer, settlementMigrations.js :: '
      + 'migrateV1toV2, is declared in SAVED_KEY_WRITERS.',
  },
  {
    id: 'decrees|src/domain/ai/personaSlicer.js|buildPersonaSlice|literal',
    reason: 'a field of the PERSONA SLICE handed to the clerk, capped at six entries and read out '
      + 'of the home record. The slice is a projection built for one prompt and is never written '
      + 'back to any settlement.',
  },
  {
    id: 'decrees|src/domain/display/decreeTracker.js|describeCluster|literal',
    reason: 'a field of a DISPLAY read model row — the tracker\'s per-cluster section — built for '
      + 'the advance report. The read model is rebuilt from the record on every render and is '
      + 'never a record itself.',
  },
  {
    id: 'decrees|src/domain/display/decreeTracker.js|decreeHistory|literal',
    reason: 'the same display read model as the row above, at its per-advance entry shape; it '
      + 'carries a tick and a span label beside the section, which no record key does.',
  },
  {
    id: 'decrees|src/store/editSlice.js|stageAddDecreeIntent|literal',
    reason: 'the ACTION RESULT envelope the caller gets back — `{ ok, saveId, decreeId, op, '
      + 'decrees }`. The store\'s write already happened in `commitRegistry`; this is the report '
      + 'of it, and a UI reads it rather than saving it.',
  },
  {
    id: 'decrees|src/store/editSlice.js|stageFulfilOp|literal',
    reason: 'the same action-result envelope as the row above, returned by the fulfilment path; '
      + 'it names the registry the commit produced and writes nothing.',
  },
]);

describe('EM-R1 — the writer census of every held key', () => {
  it('A1 — the held denominator is IMPORTED from the record register, never re-typed', () => {
    const derived = Object.entries(RECORD_CLASSES)
      .filter(([, cls]) => cls === 'HELD')
      .map(([key]) => key)
      .filter((key) => ![...SAVED_ONLY_KEYS].includes(key))
      .sort();
    // ANTI-VACUITY FIRST: an empty denominator would make every equality below vacuous.
    expect(derived.length, 'the held denominator is empty: every arm below would be vacuous')
      .toBeGreaterThan(0);
    expect(HELD_KEYS).toEqual(derived);
    // PEOPLE-5B (M-7): `factions` (the NPC grouping) left the register's HELD set.
    expect(HELD_KEYS).toEqual(['conflicts', 'institutions', 'name', 'npcs', 'powerStructure', 'relationships']);

    // The three HELD-but-SAVED_ONLY keys are excluded BY NAME, by the producer's own table.
    const savedOnlyHeld = Object.entries(RECORD_CLASSES)
      .filter(([key, cls]) => cls === 'HELD' && [...SAVED_ONLY_KEYS].includes(key))
      .map(([key]) => key)
      .sort();
    // ⭐ FOUR, NOT THREE, SINCE NOTE-14: `peaceOffers` was a top-level saved key with no class in
    // the register at all. It is classed HELD with its three cross-settlement neighbours and for
    // their reason — a first-hand relational fact generation never re-derives.
    expect(savedOnlyHeld).toEqual([
      'crossSettlementConflicts', 'interSettlementRelationships', 'neighbourNetwork', 'peaceOffers',
    ]);
    // anchored: the line above proves all three are live HELD rows of the register, so this
    // disjointness is an exclusion the denominator made, not a table that drifted away.
    expect(savedOnlyHeld.filter((key) => HELD_KEYS.includes(key))).toEqual([]);
  });

  it('A2 — the STEP-LEVEL census is total against the live registry, in both directions', () => {
    const live = liveStepRows();
    // ANTI-VACUITY: the registry is populated and still carries the assembly step.
    expect(getStepOrder().length, 'the step registry is empty: this arm would be vacuous')
      .toBeGreaterThan(0);
    expect(getStepMeta().map((step) => step.name)).toContain(ASSEMBLY_STEP);

    expect(live, 'a held-key writer step appeared or retired').toEqual([...STEP_ROSTER]);
    const writerSteps = [...new Set(STEP_ROSTER.map((row) => row.split('|')[0]))];
    expect(writerSteps).toHaveLength(11); // ALLEGIANCE-CAR1 (2026-11-08): 12 -> 11, corruptionPass left the registry (J-2), measured
    expect(getStepMeta()).toHaveLength(22); // ALLEGIANCE-CAR1 (2026-11-08): 23 -> 22, corruptionPass retired (J-2), measured; 22 -> 23: resolveCrisisCast (lane CRISIS, 2026-11-03); its roster write is gated on chooseOrPin(pins, 'npcs')
  });

  it('A3 — the FUNCTION-LEVEL roster is live and exact, and its discovery set is closed', () => {
    // (a) RESOLUTION: every roster row and every ASSERT row resolves at its own path, count 1.
    const unresolved = [];
    const cache = new Map();
    for (const row of [...ROSTER, ...ASSERTS]) {
      if (!cache.has(row.file)) cache.set(row.file, declaredSymbols(rawSource(row.file)));
      if (cache.get(row.file).get(row.symbol) !== 1) unresolved.push(`${row.file} :: ${row.symbol}`);
    }
    expect(ROSTER).toHaveLength(24); // RANKS (2026-12-24): 23 -> 24, settleStanding; FORTUNE U5a (2026-11-20): 22 -> 23, settleMeritsOfRule (the assembly step's tail, measured at the assembly body); COHERENCE-POWERS-4 (2026-11-12): 20 -> 22, settleStandingToRoster and settleNarrativesToRoster (the third seat's F2, measured at the assembly body); ALLEGIANCE-CAR1 (2026-11-08): 17 -> 20, assignCastPowers -> landMemberships, rankPowers, dealAllegiances, assignHandlers (measured at the seam); 18 + 15 -> 17 (MERGE-CAR): the union of both sides less fitFactionRoster (CENSUS-4 R12, retired by the chair's SC-1 ruling): the car's 15 plus the rung-2 landing's resolveFactionLabelsAtClose and fishTradeTwinned; 16 -> 15 (PEOPLE-LAND): relinkFactionMembers and generateFactions left (M-2), truePersonHooks joined (lane 3's); with the grouping; 15 -> 16 (PEOPLE-4 TIES): drawTies; 11 -> 13 at the GS-2 merge (lane G2): generateFactions, generateConflicts; 13 -> 14 rung 1 N1 (2026-11-04): conserveSeatPower; 14 -> 15: storeTrueHooksOnly (lane RUNG1-TRUTH unit A; the union of both lanes' rows, composed on the window branch)
    expect(unresolved, 'a roster row names a symbol its file no longer declares exactly once').toEqual([]);

    // (b) DISCOVERY, both directions, over the assembly step's OWN body.
    const body = assemblyBody();
    // ANTI-VACUITY: the body was found and is not a stub.
    expect(body.length, 'the assembly step body was not found: the discovery set would be empty')
      .toBeGreaterThan(1000);
    const discovered = assemblyImports().filter((symbol) => called(body, symbol)).sort();
    const declared = [
      ...ROSTER.filter((row) => row.via === ASSEMBLY_STEP).map((row) => row.symbol),
      ...ASSERTS.filter((row) => row.via === ASSEMBLY_STEP).map((row) => row.symbol),
      ...DISCOVERY_EXEMPT.map((row) => row.symbol),
    ].sort();
    expect(discovered, 'the assembly step calls an imported symbol no roster or exempt row names')
      .toEqual(declared);
    expect(DISCOVERY_EXEMPT.every((row) => row.reason.length >= 40)).toBe(true);

    // (c) The rows one level down are called where the roster says they are.
    const coherence = bodyOf(NARRATIVE_FILE, 'generateCoherence');
    const misplaced = ROSTER
      .filter((row) => row.via === 'generateCoherence')
      .filter((row) => !called(coherence, row.symbol) && !called(bodyOf(NARRATIVE_FILE, 'enrichNpcCoherence'), row.symbol));
    expect(misplaced.map((row) => row.symbol), 'a roster row is not called where its `via` says').toEqual([]);

    // (d) THE ASSERT SURFACE, both directions: the two rows plus the declared exemption, and a
    // FOURTH assert appearing in that file reds by name.
    const assertsInFile = [...declaredSymbols(rawSource(RECONCILE_FILE)).keys()]
      .filter((symbol) => /^assert/.test(symbol)).sort();
    expect(assertsInFile, 'a new assert appeared in the reconciliation leaf, or one retired').toEqual(
      [...ASSERTS.map((row) => row.symbol), ...ASSERT_EXEMPT.map((row) => row.symbol)].sort(),
    );
    expect(ASSERT_EXEMPT.every((row) => row.reason.length >= 40)).toBe(true);
  });

  it('A4 — the six classes are total, and every MIRROR row is a measurement', () => {
    expect(CLASSES).toEqual(['producer', 'mutator', 'enricher', 'replay', 'mint', 'MIRROR']);
    const unclassed = ROSTER.filter((row) => !CLASSES.includes(row.cls));
    expect(unclassed.map((row) => row.symbol), 'a roster row carries a class outside the vocabulary').toEqual([]);

    // MIRROR is a MEASUREMENT, not prose: such a row's body consults no pin, so it always runs.
    const measuredMirrors = ROSTER
      .filter((row) => {
        const body = bodyOf(row.file, row.symbol);
        return body.length > 0 && !/\bchooseOrPin\b/.test(body) && !/__pins/.test(body);
      })
      .filter((row) => row.cls === 'MIRROR')
      .map((row) => row.symbol)
      .sort();
    const declaredMirrors = ROSTER.filter((row) => row.cls === 'MIRROR').map((row) => row.symbol).sort();
    // Re-keyed by identity (PEOPLE-LAND, M-2): the class's one row, `relinkFactionMembers`, left with the NPC
    // grouping, so the MIRROR class is EMPTY by measurement; the anti-vacuity half is that the measured roster below
    // still ran over every declared row (the MIRROR filter applied to a non-empty roster).
    expect(declaredMirrors).toEqual([]);
    expect(ROSTER.length).toBeGreaterThan(10);
    expect(measuredMirrors, 'a MIRROR row consults a pin, so it does not always run').toEqual(declaredMirrors);
  });

  it('A5 — the stream rule: exactly one function-level writer sits in its own named child stream', () => {
    const declaredNamed = ROSTER.filter((row) => row.stream === NAMED_CHILD).map((row) => row.symbol).sort();
    const narrative = source(NARRATIVE_FILE);

    // ⭐ THE GS-2 ROW (lane G2, ODQ §934.101; classed by cure lane T13): `generateConflicts` takes
    // its draws on its OWN assembly child stream, read here from source. It is NOT a second lawful
    // SKIP: it consults no pin, so it always draws, and the child exists so its variable draw count
    // moves nothing after it. The one-skip law below is about the writer a pin can skip, and stays
    // exactly `enrichNpcCoherence`.
    const factionConflicts = rawSource(ASSEMBLY_FILE).match(/'faction-conflicts'/g) || [];
    expect(factionConflicts, 'the faction-conflicts child stream label moved or multiplied').toHaveLength(1);
    expect(rawSource(ASSEMBLY_FILE), 'generateConflicts is no longer wrapped by its own assembly child stream')
      .toMatch(/inAssemblySubstream\(\s*rng,\s*'faction-conflicts',\s*\(\)\s*=>\s*generateConflicts\(/);
    expect(/\bchooseOrPin\b|__pins/.test(bodyOf('src/generators/power/conflicts.js', 'generateConflicts')),
      'generateConflicts consults a pin, so it is a skip and the one-skip law below must be re-ruled').toBe(false);

    // The ONE lawful skip, read from source: enrichNpcCoherence's own 'npc-enrichment' child.
    const enrichment = rawSource(NARRATIVE_FILE).match(/'npc-enrichment'/g) || [];
    expect(enrichment, 'the one named child stream label moved or multiplied').toHaveLength(1);
    const wrapper = /inCoherenceSubstream\(\s*coherenceRng,\s*\n?\s*'npc-enrichment'/.test(rawSource(NARRATIVE_FILE))
      || /inCoherenceSubstream\(\s*\n?\s*coherenceRng,\s*\n?\s*'npc-enrichment'/.test(rawSource(NARRATIVE_FILE));
    expect(wrapper, 'enrichNpcCoherence is no longer wrapped by its named child stream').toBe(true);
    expect(declaredNamed).toContain('enrichNpcCoherence');

    // ⭐ THE PEOPLE-4 TIES ROW (R-P7): `drawTies` forks its OWN family once (`people-ties`) and keys
    // it per card; at the coherence seam it is called under the `relationships` pin, in the assembly
    // body under the same pin inside its own child ('people-ties-late'). The family's SECOND lawful
    // skip: a held `relationships` key never creates the child, so no sibling moves.
    expect(rawSource('src/generators/people/ties.js'), 'drawTies no longer forks its own family once')
      .toMatch(/const family = rng\.fork\(TIES_FORK_LABEL\);/);
    expect(rawSource(NARRATIVE_FILE), 'the seam\'s tie draw is no longer gated on the relationships pin')
      // RANKS (2026-12-24): the ties are drawn between the first places and the final ones, so the draw has a name of its own (`tiesOf`),
      // called at two places of the seam, each under the pin
      .toMatch(/const tiesOf = \([\s\S]{0,120}\) => drawTies\([\s\S]*chooseOrPin\(pins, 'relationships', \(\) => \{ held = false; return tiesOf\(cast\); \}\)[\s\S]*chooseOrPin\(pins, 'relationships', \(\) => tiesOf\(mergedNpcs\)\)/);
    expect(rawSource(ASSEMBLY_FILE).match(/'people-ties-late'/g) || [], 'the late tie child stream moved or multiplied').toHaveLength(1);
    expect(rawSource(ASSEMBLY_FILE), 'the late tie draw is no longer gated on the relationships pin')
      .toMatch(/chooseOrPin\(pins, 'relationships', \(\) => UNPINNED\) === UNPINNED\) \{[\s\S]{0,400}inAssemblySubstream\(rng, 'people-ties-late'/);

    // Every OTHER held writer is SHARED-STREAM and therefore consumes and discards.
    const shared = ROSTER.filter((row) => row.stream === SHARED).map((row) => row.symbol).sort();
    expect(shared).toEqual([
      'conserveSeatPower', 'ensureFactionStructuralNpcs', 'fishTradeTwinned', 'generateCoherence', 'generateSettlementName',
      'reconcilePowerStructure', 'resizePoliticalRoster', 'resolveFactionLabelsAtClose', 'settleMeritsOfRule', 'settleNarrativesToRoster', 'settleStanding', 'settleStandingToRoster',
      'storeTrueHooksOnly', 'truePersonHooks',
    ]);
    // ⛔ generateSettlementName is the row this rule exists for: the mint draws on the assembly
    // step's own shared stream, so a held name is CONSUMED AND DISCARDED, never skipped.
    expect(ROSTER.find((row) => row.symbol === 'generateSettlementName').stream).toBe(SHARED);

    // THE OTHER NAMED-CHILD ROWS ARE INSIDE THAT ONE STREAM, not streams of their own: each is
    // called from `enrichNpcCoherence`'s own body, so they inherit its child stream.
    const inside = declaredNamed.filter((symbol) => symbol !== 'enrichNpcCoherence' && symbol !== 'generateConflicts' && symbol !== 'drawTies');
    const enrichmentBody = bodyOf(NARRATIVE_FILE, 'enrichNpcCoherence');
    expect(enrichmentBody.length, 'enrichNpcCoherence was not found: the claim below is vacuous').toBeGreaterThan(500);
    expect(inside.filter((symbol) => !called(enrichmentBody, symbol)),
      'a named-child row is not called from the one named child stream').toEqual([]);
    expect(inside).toEqual([
      // ALLEGIANCE-CAR1 (2026-11-08): assignCastPowers -> the four writers the seam now calls (measured).
      'assignHandlers', 'buildPoliticalNarrative', 'dealAllegiances', 'enrichNPCsWithStructure', 'landMemberships', 'mergeNPCLists', 'rankPowers',
    ]);

    // A SECOND named child stream around a held writer reds BY NAME: the substream label set is
    // held exact in both directions, and only `npc-enrichment` is declared over a held writer.
    const labels = [...rawSource(NARRATIVE_FILE)
      .matchAll(/inCoherenceSubstream\(\s*\n?\s*[A-Za-z_$][\w$]*,\s*\n?\s*'([^']+)'/g)]
      .map((match) => match[1]).sort();
    expect(labels, 'a coherence substream label appeared or retired').toEqual(SUBSTREAM_LABELS);
    expect(labels.filter((label) => label === HELD_WRITER_STREAM)).toHaveLength(1);

    // The STEP-level family is skippable through the runner's own fork-by-name, read from source.
    const runner = source(RUNNER_FILE);
    expect(runner, 'the runner no longer forks a named child stream per step').toMatch(/rng\.fork\(name\)/);
  });

  it('A6 — the clone is at the runner, once, and the two local clones are retired', () => {
    const runner = source(RUNNER_FILE);
    const institutions = source(INSTITUTION_STEP_FILE);
    const power = source(POWER_STEP_FILE);

    // POSITIVE CONTROL, FIRST: the runner really does carry the clone, on both channels and at
    // the merge, so the zeros below are a measurement and not an empty read.
    const runnerClones = runner.match(/structuredClone\(/g) || [];
    expect(runnerClones.length, 'the runner carries no clone at all: the zeros below prove nothing')
      .toBeGreaterThanOrEqual(2);
    expect(runner).toMatch(/\[_PINS_KEY\]:\s*pins/);
    expect(runner).toMatch(/\.\.\.structuredClone\(pins\)/);
    // THE NAMED REFUSAL is a string LITERAL, so it is read from RAW source: `codeOnly` blanks a
    // literal's contents by design, which is why the code claims above read the stripped text and
    // this one does not.
    expect(rawSource(RUNNER_FILE)).toMatch(/must be structured-cloneable/);

    // THE PRIMITIVE IS UNTOUCHED: `chooseOrPin` still clones nothing.
    const primitive = bodyOf(RUNNER_FILE, 'chooseOrPin');
    expect(primitive.length, 'chooseOrPin was not found, so the claim below is vacuous').toBeGreaterThan(0);
    // anchored: the line above proves the primitive resolves and is non-empty, so this zero is a
    // property of ITS body and not of a symbol that vanished.
    expect(primitive.match(/structuredClone\(/g)).toBeNull();

    // THE TWO STEP FILES CARRY ZERO. This is the counterforce arm: against the pre-member tree
    // these two files carry FIVE between them, so a member that unwrapped nothing reds here.
    // anchored: both files are read above and each is a live non-empty module (their own
    // registrations are asserted below), so an empty match is a retirement, not a lost file.
    expect(institutions.match(/structuredClone\(/g)).toBeNull();
    // anchored: as the line above, for the power step's two retired wrappers.
    expect(power.match(/structuredClone\(/g)).toBeNull();
    expect(institutions).toMatch(/registerStep\(/);
    expect(power).toMatch(/registerStep\(/);
  });

  it('A7 — the SAVED-ONLY keys with writers: every one RE-DERIVED from source, both directions (U62, NOTE-14)', () => {
    // THE DENOMINATOR IS REFUSED FIRST. An empty file walk or an empty key set would make every
    // equality below two empty sets, which is the way a census goes vacuously green.
    const modules = srcFiles();
    expect(modules.length, 'the src/ walk found no modules: every equality below would be vacuous')
      .toBeGreaterThan(500);
    // PEOPLE-5B (2026-11-07, M-7): + `migrationReports`, the first real save migration's report of what it
    // could not map (settlementMigrations.js :: migrateV1toV2).
    expect(WRITTEN_KEYS, 'the roster governs the editor\'s two keys, NOTE-14\'s third and M-7\'s report')
      .toEqual(['decrees', 'dmLayer', 'migrationReports', 'peaceOffers']);

    // THE ROSTER IS TIED TO THE REGISTER IT LIVES IN: every governed key is SAVED-ONLY and carries
    // a class, so a reclassification cannot leave this roster pointing at a key that moved out.
    const misfiled = WRITTEN_KEYS.filter((key) => !SAVED_ONLY_KEYS.includes(key) || !(key in RECORD_CLASSES));
    expect(misfiled, `a governed key left the saved-only class or lost its class row:\n${misfiled.join('\n')}`).toEqual([]);

    // ⛔ THE COMPUTED SCANNER'S POSITIVE CONTROL, BEFORE THE EQUALITY THAT DEPENDS ON IT. NOTE-14's
    // key is written only through a constant, so a scanner that resolved none would report those
    // two writers missing rather than report that it had gone blind.
    const constants = keyConstants();
    expect([...constants.entries()].sort(), 'the key constants the computed scanner resolves')
      .toEqual([['PEACE_OFFER_KEY', 'peaceOffers']]);

    // (a) BOTH DIRECTIONS over the SITES. Every site the scanner finds is a declared writer or a
    // declared non-writer, and every declared row resolves to a site that exists.
    const derived = savedKeySites();
    const declared = [
      ...SAVED_KEY_WRITERS.map((row) => `${row.key}|${row.file}|${row.symbol}|${row.spelling}`),
      ...SAVED_KEY_NON_WRITERS.map((row) => row.id),
    ].sort();
    expect(sorted(new Set(declared)), 'a declared id is spelled twice').toEqual(declared);
    expect(sorted(derived.keys()),
      'a site naming a governed key is declared by no writer and no non-writer row, or a declared'
      + ' row names a site the tree no longer carries. Add the writer to SAVED_KEY_WRITERS in the'
      + ' record register, or the non-writer here WITH ITS REASON — never widen the scan.')
      .toEqual(declared);

    // (b) THE WRITER COUNTS ARE THE CLAIM'S SECOND HALF. A symbol that gains or loses a write site
    // keeps its id, so without this the undo path's three branches could collapse into one.
    const countFaults = SAVED_KEY_WRITERS
      .filter((row) => derived.get(`${row.key}|${row.file}|${row.symbol}|${row.spelling}`) !== row.sites)
      .map((row) => `${row.file} :: ${row.symbol} writes ${row.key} at `
        + `${derived.get(`${row.key}|${row.file}|${row.symbol}|${row.spelling}`)} site(s), not the declared ${row.sites}`);
    expect(countFaults, `a declared writer's site count moved:\n${countFaults.join('\n')}`).toEqual([]);

    // (c) THE MEASUREMENT IS NOT ONE-SIDED. Both keys really are written, in more than one file,
    // which is the fact the cured claim exists to carry: the row it closes named ONE writer each.
    expect(SAVED_KEY_WRITERS.length, 'the roster is empty').toBeGreaterThan(0);
    const writerFiles = sorted(new Set(SAVED_KEY_WRITERS.map((row) => row.file)));
    expect(writerFiles, 'the governed keys are written from five homes, not one (PEOPLE-5B: + the save migration)').toEqual([
      'src/domain/settlementMigrations.js',
      'src/domain/worldPulse/decreeHook.js',
      'src/domain/worldPulse/peaceTermsDrafting.js',
      'src/store/campaignWorldPulseDeferred.js',
      'src/store/editSlice.js',
    ]);
    const totalSites = SAVED_KEY_WRITERS.reduce((sum, row) => sum + row.sites, 0);
    // RE-RECORDED AT THE TRAIN TIP (2026-09-23, the chair): 10 → 12 — EM-E4d unit 1 (97f18610b) added
    // `stageSealDecreeIntent` and EM-F3d (b5d5ca71f) added `scrubDeletedCounterparty`, two more `decrees`
    // writes in editSlice.js (the register's two new rows name them).
    // PEOPLE-5B (M-7): 12 -> 13, migrateV1toV2's one `migrationReports` write.
    // ALLEGIANCE-CAR1 (2026-11-08): 13 -> 14, migrateV2toV3's one `migrationReports` write (measured).
    expect(totalSites, 'the measured write sites of the governed keys').toBe(14);

    // (c2) ⭐ NOTE-14's SECOND MEASUREMENT: a DECLARED writer is not a LIVE one. `reachedFromSrc`
    // is re-derived from the call graph, so the register can never imply that `peaceOffers` is
    // live saved state while nothing in src/ calls the two functions that would write it.
    const counts = callCounts(SAVED_KEY_WRITERS.map((row) => row.symbol));
    const reachFaults = SAVED_KEY_WRITERS
      .filter((row) => (counts.get(row.symbol) > 0) !== row.reachedFromSrc)
      .map((row) => `${row.file} :: ${row.symbol} is called ${counts.get(row.symbol)} time(s) in src/,`
        + ` which contradicts reachedFromSrc: ${row.reachedFromSrc}`);
    expect(reachFaults, `a declared writer's reach moved:\n${reachFaults.join('\n')}`).toEqual([]);
    // anchored: the roster is asserted non-empty above, so this partition is over real rows — and
    // BOTH sides are non-empty, which is what makes the predicate a discriminating one.
    expect(SAVED_KEY_WRITERS.filter((row) => row.reachedFromSrc === false).map((row) => row.symbol).sort(),
      'NOTE-14\'s two writers are the whole of the unreached set').toEqual(['withPeaceOffer', 'withoutPeaceOffer']);
    expect(SAVED_KEY_WRITERS.filter((row) => row.reachedFromSrc === true).length,
      // RE-RECORDED AT THE TRAIN TIP (2026-09-23, the chair): 6 → 8 — E4d's stageSealDecreeIntent and
      // F3d's scrubDeletedCounterparty are both reached from src/ (the seal click; the delete).
      // PEOPLE-5B (M-7): 8 -> 9, migrateV1toV2 (reached through the v1 -> v2 step of the migration chain).
      // ALLEGIANCE-CAR1 (2026-11-08): 9 -> 10, migrateV2toV3 (the chain's v2 -> v3 step), measured.
      'every other writer is reached from src/').toBe(10);

    // (d) EVERY NON-WRITER CARRIES A WRITTEN REASON, so the exempt table cannot become a silent
    // allow-list. anchored: the table is asserted non-empty first, so this is not a vacuous every.
    expect(SAVED_KEY_NON_WRITERS.length, 'the non-writer table is empty').toBeGreaterThan(0);
    expect(SAVED_KEY_NON_WRITERS.every((row) => row.reason.length >= 40)).toBe(true);
  });
});
