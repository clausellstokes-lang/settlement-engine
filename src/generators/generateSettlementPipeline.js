import { withConflictRelations } from './factionDynamics.js'; import { powersAtTheEnd } from './power/tiesToday.js'; import { wordsAtFinalShares } from './density/applyDensityLaw.js'; import { settleInsurgencyToRecord } from './stressNarrative.js'; import { settleSeatWhyToRecord } from '../domain/seat/whyThisGovernment.js'; // P19; the powers' words after the last move of a share
import { settleArcaneToPractitioners, settleClergyToFinalRoster } from './power/claimStanding.js'; // TAIL-POWERS-B-4 P31 (1); TAIL-CONTENT-CLOSE-1
import { settleCardLinesToRecord, settleCardPlacesToRecord, settleConstraintsToRecord } from './npcStructure.js'; import { settleTroubleHooksToRecord } from './history/troubleHooksOf.js'; import { mintedLordsAtStanding } from './people/castPowers.js'; import { settleSeatHolderToRecord } from './power/factionStanding.js'; // SEAT-10 U6 (E65): the final-record pass
import { settleStandingToRoster, standingForceOf, standingRosterOf } from './power/rosterText.js'; import { settleCrisisMoves } from './power/crisisBonds.js';
import { seatPassingWares } from './computeActiveChains.js';
import { weighedProsperityOf, weighFinalRecord, withoutForcedToggles } from './weightPass.js'; // TOWN WEIGHT 2: the rule of weight on the final record
/**
 * generateSettlementPipeline.js — Pipeline-based settlement generation.
 *
 * Drop-in replacement for generateSettlement() that uses the pipeline runner.
 * Same signature, same output, but internally runs through registered steps
 * with seeded PRNG for deterministic generation.
 *
 * This is the sole settlement generation entry point.
 * Once validated, the old file can be deleted and this becomes the sole entry point.
 */

import { createPRNG, generateSeed } from '../kernel/prng.js';
import { setActiveRng, clearActiveRng, getActiveRng } from '../kernel/rngContext.js';
import { runPipeline } from './pipeline.js';
import { drawTies, tieRoleOf } from './people/ties.js'; // 127-35: tieRoleOf, a tie's stored copy of a role
import { generateRepresentatives, onStream } from './people/representatives.js';
import { dealGoals, refuseWantsBesideSecrets } from './people/goals.js'; // GOALS-2: the want refused beside the secret, a post-pass (twice)
import { dealRareSecrets } from './people/rareSecrets.js'; // SECRETS-1: the very rare secrets, beside the goals
import { generateConflicts, genRelNarrative } from './powerGenerator.js';
import { carryBornQuarrels, placesForChoice } from './power/conflicts.js';
import { generateHistory } from './historyGenerator.js';
import { enrichNpcCoherence, settlePressureToLegitimacy, withHallCapture } from './narrativeGenerator.js'; // MERGE-CAR: CENSUS-4 R12's fitFactionRoster retired (the chair's SC-1 ruling: superseded by construction — memberships born by rank)
import { enrichHistoryCoherence } from './narrative/historyCoherence.js';
import { withCustomContent } from '../lib/dependencyEngine.js';
// THE whole-word substitution, shared with the faction-rename convergence. The
// prose repair below rewrites a departed character's name out of the roster's
// prose, and a raw substring swap there corrupts a SURVIVOR whose name merely
// starts with the departed one — one rule, one place, Unicode-aware boundaries.
import { substituteWholeWord } from '../lib/narrativeMutations.js';
import { mergePreservedNpcs, keptDealingOf, keptNpcsOf, displacedSlotsOf } from '../domain/regenerationPreservation.js';
// The LOCKS leaf (importless but for clone.js), already in this chunk through
// regenerationPreservation — the full-generate carry reads the same id set the
// section reroll does, so the two paths can never disagree about what is locked.
import { lockedNpcIdSet } from '../domain/locksPreservation.js';
import { carryCampaignEvents, restoreAuthoredHistory } from '../domain/historyPreservation.js';
// Already in this chunk via npcGenerator; the reroll tail re-derives relationship
// prose from the same archetype table the generator used.
import { STRESS_ECONOMIC_EFFECTS } from '../data/npcData.js'; import { defenseFactsOf, forceWordsOf } from '../domain/defense/defenseFacts.js'; // F1: one line
import {
  resolveConfigWithUserContentTunables,
} from '../domain/content/userContentTunables.js';
import {
  buildSettlementContentProvenance,
} from '../domain/content/settlementContentProvenance.js';
import {
  livingContentRosterFor,
} from '../domain/content/livingContentSeam.js';
import { createGenerationContext } from './generationContext.js';
import { eventsTheSeatNames } from '../domain/seat/pastReasons.js'; import { withRecordSeatLaw } from '../domain/seat/seatLaw.js'; // UK-LEGACY: a regen pass hands down the RECORD's seat law, never the handed one
import { withRecordTroubleLaw } from '../domain/trouble/troubleLaw.js'; // K4-JOIN: the history regen hands down the RECORD's trouble law

// Side-effect: registers all pipeline steps
import './steps/index.js';
import { takeAllegianceReceipts } from '../domain/people/allegiance.js'; import { settleRulerPlace } from '../domain/factions/legitimacyPlace.js'; import { PLACE_SEAMS } from './power/placeSeams.js'; // POWER LAW (unit 3): the ruler's place cuts legitimacy once, after the last write of a share; the tail re-runs the draw-free word-writers where the word moved
import { boundReflexives } from '../data/people/personMention.js'; import { dealingLinesOfTown } from './people/dealingLinesOfTown.js'; // E8b (WORDS-1, G20) and E13b (G39): the regen's bound card lines and dealing lines

/**
 * Generate a complete settlement using the pipeline.
 *
 * @param {Object}  config          — Generation configuration (same as old generateSettlement)
 * @param {Object}  [importedNeighbour] - Previously generated settlement to link as neighbour
 * @param {Object}  [options]
 * @param {string}  [options.seed]  - Seed for deterministic generation. Auto-generated if omitted.
 * @param {Function} [options.onStep] - Callback after each step: (name, ctx, patch) => void
 * @param {{ people?: number, stores?: number }} [options.held] - A town worked again (townEdit/houseWorking.js): the number of people its record
 *   holds, never drawn anew, and the months in store of one whose famine already runs, never drawn on for a year again
 * @param {Function} [options.onComplete] - Callback after the full pipeline finishes,
 *   receives the final accumulated context. The store captures this as `lastCtx`
 *   (used for diagnostics / the pipeline rail). Existing callers that ignore this
 *   option get back exactly the settlement they always did.
 * @param {Object}  [options.customContent] - Custom-content snapshot to expose to the
 *   generator's dependencyEngine. If omitted, falls back to whatever the global
 *   source returns (the live store, when running in the app). Pass an explicit
 *   blob (or `{}`) to make this generation fully deterministic and headless —
 *   independent of any app state.
 * @param {Object} [options.contentTunables] - Registered defaults resolved from
 *   the active ContentEnvironmentRevision. Invalid or unknown values reject the
 *   run before the PRNG is touched.
 * @param {Object} [options.explicitConfigFields] - JSON-safe field-intent map.
 *   The store passes this separately because DEFAULT_CONFIG's materialized values
 *   are not evidence of a user choice. When omitted, registered keys present in
 *   `config` retain the conservative direct-caller meaning of explicit inputs.
 * @param {Object} [options.contentProvenance] - Exact reviewed environment and
 *   optional campaign-binding identity retained beside materialized definitions.
 * @param {string | ReadonlySet<string>} [options.passing] - What decides which open trades run (domain/facts/passingHere.js ::
 *   passingRootOf), handed in where a saved record is worked over; a forging draws them on its own seed.
 * @param {boolean} [options.prosperityAlone] - The rule of weight's second run (FORGE SPEED): it reads the
 *   prosperity and nothing else, so the run ends where that figure is final and answers it alone.
 * @returns {Object} Complete settlement data object (same shape as old generateSettlement)
 */
export function generateSettlementPipeline(config = {}, importedNeighbour = null, options = {}) {
  // Fail CLOSED on the options-in-the-neighbour-slot misuse: a caller that
  // writes generateSettlementPipeline(config, { seed, customContent }) has put
  // its options bag in the importedNeighbour parameter. The seed is then
  // silently discarded and generation falls through to generateSeed() —
  // non-reproducible output from a call site that believes it is seeded (the
  // exact failure mode rngContext.js fails closed against). A real imported
  // neighbour is a generated settlement: it carries `_seed`, never `seed` or
  // `customContent`.
  if (importedNeighbour && typeof importedNeighbour === 'object'
      && (
        'seed' in importedNeighbour
        || 'customContent' in importedNeighbour
        || 'contentTunables' in importedNeighbour
        || 'explicitConfigFields' in importedNeighbour
      )) {
    throw new Error(
      '[generateSettlementPipeline] the second argument is importedNeighbour, '
      + 'but it carries a recognized generation option. '
      + 'Pass options third: generateSettlementPipeline(config, null, { seed, ... }) '
      + '— otherwise the seed is silently ignored and the run is not reproducible.',
    );
  }
  // The SAME failure, one slot to the left: a caller that writes
  // generateSettlementPipeline({ seed, settType }) has put its seed in the
  // CONFIG bag. `seed` is not a config key — the seed is read from
  // `options.seed` or from a replayed settlement's `config._seed` — so it is
  // silently dropped and generation falls through to generateSeed(). The call
  // site believes it is seeded and is not: every run is a different world, and
  // any pin written over it is flaky by construction rather than by accident.
  //
  // This guard exists because that is exactly what happened. The spine's
  // real-generation pins ran unseeded for their whole life while asserting
  // seed-stable prose; nothing failed, because nothing could see the
  // difference between "this seed produces this world" and "some world
  // produced something acceptable". `config._seed` remains legitimate and is
  // deliberately NOT rejected: it is how a saved settlement replays itself.
  if (config && typeof config === 'object' && 'seed' in config) {
    throw new Error(
      '[generateSettlementPipeline] the first argument is the generation config, '
      + 'and it carries a `seed` key. The config bag has no `seed` — the seed is '
      + 'read from options.seed (or config._seed when replaying a saved settlement). '
      + 'Pass it third: generateSettlementPipeline(config, null, { seed, ... }) '
      + '— otherwise the seed is silently ignored and the run is not reproducible.',
    );
  }
  const effectiveConfig = resolveConfigWithUserContentTunables(config, options);
  const seed = options.seed || config._seed || generateSeed();
  const rng = createPRNG(seed);

  const initialContext = {
    config: effectiveConfig,
    importedNeighbour,
    _seed: seed,
    ...(options.passing ? { _passing: options.passing } : {}),
    // Deterministic trace timestamps: every recordTrace() call reads
    // and increments this monotonic counter instead of calling
    // Date.now(). Snapshots of `simulationTrace[].ts` stay stable
    // across runs of the same seed.
    _traceClock: 0,
  };

  const prosperityAlone = options.prosperityAlone === true;
  const run = () => runPipeline(initialContext, rng, { onStep: heldFigures(options), pins: /** @type {{ pins?: Record<string, unknown> }} */ (options).pins, ...(prosperityAlone ? { until: 'generateNarratives' } : {}) });

  const finalCtx = options.customContent !== undefined
    ? withCustomContent(options.customContent, run)
    : run();

  if (prosperityAlone) { // every step after `generateNarratives` leaves the prosperity and what the rule weighs it by (the houses, the road, the crises, the resources) as they stand; the rule is laid as on a final record
    return { economicState: { prosperity: weighedProsperityOf(finalCtx) } };
  }

  // Attach seed to settlement for replay
  if (finalCtx.settlement) {
    finalCtx.settlement._seed = seed;
    const contentProvenance = buildSettlementContentProvenance(
      finalCtx.settlement,
      options.customContent || {},
      options.contentProvenance || {},
    );
    if (contentProvenance) {
      finalCtx.settlement.customContentProvenance = contentProvenance;
    }
    // ── THE INERT LIVING-CONTENT ROSTER (ODQ §866) ───────────────────────────
    // GATED ON THE WORLD'S OWN CONFIG: `buildLivingContentRoster` returns null
    // unless this world's own config carries `_livingContentLawVersion: 2`, so a
    // v1 world takes the same branch a run with no pack takes and this block
    // writes not one byte. ⚠ "a v1 world, which is every world the product mints
    // today" is what this comment used to say, and the second half stopped being
    // true on 2026-09-08 when the dial was lit; a v1 world is now every world
    // born BEFORE that day, and there is no migration. ⭐ AND A LIT WORLD STILL
    // WRITES NO KEY unless the run's reviewed environment held a living-content
    // definition: the builder returns null when no bucket yields a row.
    //
    // It sits HERE, beside the provenance receipt, for the same reason that
    // receipt does: every RNG draw is finished by this line, so a roster can
    // never perturb a seeded roll. It is also why the roster is built from the
    // caller's `customContent` snapshot rather than from the settlement — it
    // records what was IN SCOPE for the run, and deriving it from generator
    // output would make it a second, weaker copy of the provenance receipt.
    //
    // ⛔ RECORDING, NOT ADOPTION. The roster never writes `settlement.factions`,
    // `stressors`, `traditions` or `config.primaryDeitySnapshot`; see
    // `livingContentRoster.js` for why that boundary is owner-gated.
    // ⛔ REACHED THROUGH THE SEAM, NEVER IMPORTED DIRECTLY. A static import of
    // `livingContentRoster.js` here is a GENERATOR→DOMAIN edge, and
    // vite.config.js's `computeEngineSharedDomain()` routes the transitive
    // closure of every such edge into the EAGER `engine-core` chunk — measured
    // at 3f9201e39, the direct import moved the first-paint static closure
    // 1,045,910 → 1,095,584 against a 1,047,000 ceiling by dragging the content
    // manifest closure eager with it. `livingContentSeam.js` is the sliver that
    // stays: it answers dormant-or-lit synchronously and loads the payload only
    // on the lit path.
    const livingContentRoster = livingContentRosterFor(
      options.customContent || {},
      finalCtx.settlement.config,
    );
    if (livingContentRoster) {
      finalCtx.settlement.customContentRoster = livingContentRoster;
    }
  }

  const standingsWrittenOn = standingRosterOf(finalCtx.settlement?.powerStructure?.factions);
  if (!Object.hasOwn(/** @type {{ pins?: Record<string, unknown> }} */ (options).pins ?? {}, 'powerStructure')) finalCtx.settlement = settleCrisisMoves(finalCtx.settlement); // the grid's law: the houses asked again, with their people's ties and the powers' quarrels
  if (/** @type {{ unweighed?: boolean }} */ (options).unweighed !== true) weighFinalRecord(finalCtx.settlement, () => generateSettlementPipeline(withoutForcedToggles(config), importedNeighbour, { seed, customContent: options.customContent, prosperityAlone: true, passing: options.passing, held: options.held }), /** @type {{ pins?: Record<string, unknown> }} */ (options).pins ?? null); // TOWN WEIGHT 2 (the chair's ruling (B) of 2026-12-19): the rule of weight; the second run only where a forced institution weighs; TOWN SECOND 1 (the chair's ruling of 05:25 UTC on 2026-12-20): not where the town editor's institution kinds ask with `unweighed`, whose seam lays the rule once
  if (finalCtx.settlement?.powerStructure?.seat && !Object.hasOwn(/** @type {{ pins?: Record<string, unknown> }} */ (options).pins ?? {}, 'powerStructure')) { // the grid's law: the standing sentences on the last figures (Organized Crime's is laid last)
    finalCtx.settlement.powerStructure = settleStandingToRoster(finalCtx.settlement.powerStructure, standingsWrittenOn, standingForceOf(finalCtx.settlement.institutions));
  }
  wordsAtFinalShares(finalCtx.settlement); settleInsurgencyToRecord(finalCtx.settlement); settleCastToFinalShares(finalCtx.settlement); // the insurgency's summary on those words; ENGINE-CURE 18, after the last move of a share: each power's word is the band of its share as stored (RECORD-MEASURE-2 G1: one Dominant)
  settleClergyToFinalRoster(finalCtx.settlement?.powerStructure?.factions); // TAIL-POWERS-B-4 (P31 (1)): the margins line reads the final roster
  settleArcaneToPractitioners(finalCtx.settlement?.powerStructure?.factions, finalCtx.settlement); // TAIL-CONTENT-CLOSE-1: practitioners named only where one works magic; every own line is laid on the finished figures at the end (powersAtTheEnd)
  if (!Object.hasOwn(/** @type {{ pins?: Record<string, unknown> }} */ (options).pins ?? {}, 'npcs')) { mintedLordsAtStanding(finalCtx.settlement); settleConstraintsToRecord(finalCtx.settlement); } // the grid's law: a minted lord at the settled standing; a held cast stays as held
  settleTroubleHooksToRecord(finalCtx.settlement); // a trouble's hooks on the final list of powers
  settleSeatHolderToRecord(finalCtx.settlement); // SEAT-10 U6 (E65): the holder known only on the final record (R2) holds the office in its rows; before withConflictRelations reads them
  if (finalCtx.settlement?.powerStructure) finalCtx.settlement = settleRulerPlace(finalCtx.settlement, PLACE_SEAMS); settleSeatWhyToRecord(finalCtx.settlement); // the seat's reason on the finished list; POWER LAW (unit 3; the chair's rulings of 15:14 and 15:34 UTC on 2026-12-20): after the last write of a share, before the relation rows are read; with its tail (point 4 (b))
  settlePressureToLegitimacy(finalCtx.settlement); // the pressure line on the legitimacy as it stands now
  // TAIL-POWERS-B-2 (P19): a pair the conflicts hold at HIGH, called symbiotic or dependent, names the quarrel (draw-free)
  const conflictBefore = finalCtx.settlement?.powerStructure?.recentConflict;
  if (finalCtx.settlement?.powerStructure) finalCtx.settlement.powerStructure = powersAtTheEnd(finalCtx.settlement, { held: Object.hasOwn(/** @type {{ pins?: Record<string, unknown> }} */ (options).pins ?? {}, 'powerStructure') }); // and the grid's law: every tie, the word for stability and the levy's sentence on the finished record (power/tiesToday.js)
  if (conflictBefore && finalCtx.settlement.pressureSentence === conflictBefore) finalCtx.settlement.pressureSentence = finalCtx.settlement.powerStructure.recentConflict; // a pressure line that is the recent conflict follows it
  settleCastsToRecord(finalCtx.settlement); if (!Object.hasOwn(/** @type {{ pins?: Record<string, unknown> }} */ (options).pins ?? {}, 'npcs')) { settleWantsToRecord(finalCtx.settlement); layCrisisWants(finalCtx.settlement); settleCardLinesToRecord(finalCtx.settlement); settleCardPlacesToRecord(finalCtx.settlement); } // who a crisis touches, and that crisis in what they want, on the finished record
  settlePriceLines(finalCtx.settlement); // the stored sentences that state a price, on the stored prices; after the prices are worked
  settleIncomesToRecord(finalCtx.settlement); // an income the finished lists do not bear out leaves; nothing below or above reads it again
  seatPassingWares(finalCtx.settlement?.economicState, finalCtx.settlement?.config, finalCtx.goodsToggles); settleStreetToExports(finalCtx.settlement); // what passes through, last of all: nothing counts it, and the maker can take it off; and the street beside that list
  if (finalCtx.settlement && !['npcs', 'relationships'].some((key) => Object.hasOwn(/** @type {{ pins?: Record<string, unknown> }} */ (options).pins ?? {}, key))) finalCtx.settlement = peopleLinesThatFit(finalCtx.settlement); // the lines of the people and their ties, true of them, on the finished record; a held cast stays as held
  if (typeof options.onComplete === 'function') {
    try { options.onComplete(finalCtx); } catch (e) { console.warn('[pipeline] onComplete threw:', e); }
  }

  return finalCtx.settlement;
}


/**
 * Refresh everything a relationship denormalizes about its two NPCs.
 *
 * An edge stores npc1Name/npc1Role beside its `from` id so readers can render it
 * without loading the roster, AND it stores `description`/`tension` — prose the
 * archetype closures build by interpolating both names. All of it is a snapshot
 * taken at generation time that nothing re-derives, so once a preserved
 * character inherits the id of the character it displaced, the edge describes
 * somebody who is no longer in the cast.
 *
 * Repairing the four structured fields alone is actively worse than repairing
 * none: generationReceiptJudgments checks EXACTLY those four, so a half repair
 * turns the certifier green over prose the reader can see is wrong. The prose is
 * re-derived from the same archetype the generator used, AT THE VARIANT THE
 * GENERATOR DREW: the tie stores it as `proseVariant` (GS-1, ODQ §934.101), because
 * the draw is without replacement across the whole town and re-hashing the new
 * name pair would re-open the repeats it closed. A legacy edge with no stored
 * variant falls back to `pairProse`'s FNV hash of the directed name pair. Neither
 * path draws an RNG value, so this cannot perturb a seeded run.
 *
 * Ids are never touched, so every edge still resolves.
 *
 * @param {Array<Record<string, unknown>>} relationships
 * @param {Array<{id?: string, name?: string, role?: string, gender?: string}>} npcs
 * @param {unknown} [institutions] the place's roster, for the tie lines' force words (F1)
 * @param {unknown} [powerStructure] the powers with their seat: the ruler goes by the official title (R90)
 * @returns {Array<Record<string, unknown>>}
 */
function refreshRelationshipProjections(relationships, npcs, institutions, powerStructure = null) {
  const force = forceWordsOf(defenseFactsOf({ institutions: Array.isArray(institutions) ? institutions : [] }));
  if (!Array.isArray(relationships)) return relationships;
  const byId = new Map(npcs.map(npc => [npc?.id, npc]));
  return relationships.map(rel => {
    // PEOPLE-4 TIES: a tie is directed — `from` is the first end, `to` the second (R-P7).
    // TODO(PEOPLE-5): a v1 save's `npc1Id`/`npc2Id` pair is read as `from`/`to` by the migration.
    const first  = byId.get(/** @type {string} */ (rel?.from));
    const second = byId.get(/** @type {string} */ (rel?.to));
    if (!first && !second) return rel;
    /** @type {Record<string, unknown>} */
    const next = {
      ...rel,
      npc1Name: first?.name  ?? rel.npc1Name,
      npc1Role: first?.role != null ? tieRoleOf(first) : rel.npc1Role, // COHERENCE-POWERS-8 (R2): the styled title, one home; 127-35 (people/ties.js :: tieRoleOf)
      npc2Name: second?.name ?? rel.npc2Name,
      npc2Role: second?.role != null ? tieRoleOf(second) : rel.npc2Role,
    };
    // Directed order matters: the generator built these as desc(npc1, npc2).
    // A legacy edge carrying no archetypeKey keeps the prose it shipped with.
    const archetype = STRESS_ECONOMIC_EFFECTS[/** @type {string} */ (rel?.archetypeKey)];
    if (archetype && first && second) {
      const variant = /** @type {number | undefined} */ (rel?.proseVariant);
      const [one, two] = [first, second].map((card) => personShownOf({ powerStructure, npcs }, card));
      next.description = archetype.desc(one, two, variant, force);
      next.tension = archetype.tension(one, two, variant, force);
    }
    return next;
  });
}

/**
 * Rewrite a departed character's name to the keeper who took their slot.
 *
 * WHOLE-WORD, never a raw substring swap. Full names collide by prefix inside a
 * single culture's draw window — east_asian 'Wei Li' / 'Wei Lin', south_asian
 * 'Bhat' / 'Bhatt' at every tier — so `text.split('Wei Li').join('Kara Voss')`
 * rewrites the SURVIVING 'Wei Lin' into 'Kara Vossn'. substituteWholeWord fires
 * only on a name flanked by non-word characters, and its boundaries are
 * Unicode-aware because `\b` is ASCII-only and cannot see 'Weiß' or 'Grün'. A
 * name that does not collide is rewritten exactly as the substring swap did.
 *
 * THE ONE substitution point: both prose lanes — the NPC secrets in
 * refreshRosterProse and the settlement-level carriers in NAME_CARRYING_PROSE —
 * run through here, so the two can never diverge on what counts as a match.
 *
 * @param {unknown} text
 * @param {Array<{from: string, to: string}>} swaps
 * @returns {{ value: unknown, touched: boolean }}
 */
function swapNames(text, swaps) {
  if (typeof text !== 'string') return { value: text, touched: false };
  let out = text;
  let touched = false;
  for (const { from, to } of swaps) {
    const next = substituteWholeWord(out, from, to);
    if (next !== out) { out = next; touched = true; }
  }
  return { value: out, touched };
}

/**
 * Rewrite a displaced character's name out of the roster's own prose.
 *
 * generateCrimeLevel bakes another roster member's NAME into secret.what and
 * secret.stakes, so a survivor whose secret was written about the character a
 * keeper displaced goes on naming someone who left the cast. A path census over
 * the post-regen settlement found these two the only NPC fields carrying an
 * interpolated roster name.
 *
 * The keeper now OCCUPIES that slot and inherited its id and its edges, so
 * inheriting the slot's name references is the consistent reading. Keepers
 * themselves are skipped — their prose may be user-authored, and the merge has
 * no business editing canon. A departed name that still belongs to someone in
 * the cast is skipped too, so a namesake substitution rewrites nothing. The
 * rewrite runs through swapNames, so this lane and the settlement-level one
 * cannot drift apart on what counts as a match.
 *
 * ⛔ EXPORTED FOR ITS PIN, AND THE REASON IS THE PADLOCK REMOVAL (2026-09-17). The
 * whole-word cure this lane carries used to be pinned end-to-end through
 * `carryLockedRosterThroughGenerate`, because a per-character LOCK was the only lever
 * that could seat an authored prefix pair in a roster a test controls. That carry is now
 * dormant for every stored map (the read chokepoint reads no lock), and the surviving
 * live caller is `regenNPCsPipeline`, which mints its own fresh roster internally — so no
 * caller lets a test choose the colliding pair. The estate was left with the cure live on
 * a shipping path and NOTHING failing if `swapNames` reverted to `out.split(from).join(to)`.
 * This export is that seam and only that: no `src/` module imports it, so the bundlers drop
 * it from every chunk, and the pin drives the real chain (refreshRosterProse → swapNames →
 * substituteWholeWord) rather than the leaf helper on its own.
 *
 * @param {Array<Record<string, any>>} npcs
 * @param {Array<{from: string, to: string}>} displacements
 * @param {Set<string>} keeperIds
 * @returns {Array<Record<string, any>>}
 */
export function refreshRosterProse(npcs, displacements, keeperIds) {
  const live = new Set(npcs.map(npc => String(npc?.name || '')).filter(Boolean));
  const swaps = displacements.filter(swap => swap.from && swap.to && !live.has(swap.from));
  if (swaps.length === 0) return npcs;

  return npcs.map(npc => {
    const secret = npc?.secret;
    if (!npc || keeperIds.has(npc.id) || !secret || typeof secret !== 'object') return npc;
    const what = swapNames(secret.what, swaps);
    const stakes = swapNames(secret.stakes, swaps);
    if (!what.touched && !stakes.touched) return npc;
    return { ...npc, secret: { ...secret, what: what.value, stakes: stakes.value } };
  });
}

/**
 * The SETTLEMENT-LEVEL prose that interpolates a roster member's name.
 *
 * A name census over the serialized full-pipeline output (5 seeds, 2026-07-27)
 * found interpolated roster names in exactly these places: the NPC objects
 * themselves and their `secret` prose (repaired by refreshRosterProse), the
 * relationship edges (re-derived by refreshRelationshipProjections), the social
 * factions' member objects (re-linked by relinkFactionMembers), and then these
 * two settlement-level carriers, which nothing else touches:
 *
 *   • `pressureSentence` — one string naming two roster members.
 *   • `prominentRelationship` — an object whose STRING fields (npc1, npc2,
 *     phrasing, full, tension) all name the pair. It is null on many seeds, which
 *     is why every string field is swept rather than a frozen key list: a field
 *     genRelNarrative adds later must not become a place a departed name hides.
 *     generationReceiptJudgments checks prominentRelationship.npc1/npc2 against
 *     the live roster, so leaving this unrepaired would fail the certifier.
 *
 * powerStructure, conflicts, history, arrivalScene and coherenceNotes had ZERO
 * hits across every seed — they are faction-name-keyed or nameless — and are
 * deliberately untouched.
 */
const NAME_CARRYING_PROSE = Object.freeze({
  scalar: Object.freeze(['pressureSentence']),
  objectOfStrings: Object.freeze(['prominentRelationship']),
});

/**
 * THE FULL-GENERATE ROSTER CARRY — locks engine Phase B.
 *
 * ⛔ DORMANT SINCE OWNER ORDERS 2026-09-17 ("remove the other padlocks"). Its gate
 * asks `lockedNpcIdSet`, which reads the honoured view of the lock map
 * (domain/locksPreservation.js normalizeLocks), and that view reads no lock. Every
 * call returns the fresh settlement by the same reference with no report. The tail
 * below is kept, unreached, so a veto of the orders is a revert of one read.
 *
 * A full generate mints an entirely new town, and until this existed the id
 * arrays in `state.locks` were simply dropped: the user could say "keep this
 * person" and a new roll would take them anyway. This is the tail that makes the
 * promise true, and it is the SAME tail regenNPCsPipeline already runs over a
 * section reroll — substitution, prose repair, projection refresh, faction
 * relink — lifted to run over finished pipeline output.
 *
 * ── WHY THIS CANNOT PERTURB A SEEDED ROLL (THE PROMISE) ─────────────────────
 *
 * Every draw is finished before this function is entered. mergePreservedNpcs is
 * pure post-hoc substitution; refreshRelationshipProjections re-derives prose
 * from the edge's own archetypeKey through an FNV hash of the name pair, not an
 * RNG draw; refreshRosterProse, relinkFactionMembers and the prose swap are
 * string and reference rewrites. Nothing here touches the active RNG.
 *
 * The DORMANCY GATE below returns the fresh settlement by the SAME REFERENCE
 * whenever the lock map names no NPC id — absent, `{}`, booleans-only, garbage,
 * or an array of ids nobody in the previous roster carries. That is the path
 * every existing world takes, and it is what makes "a seed is a world, forever"
 * hold for them byte-for-byte.
 *
 * ── ACCEPTED INCOHERENCES (documented, not bugs to re-find) ─────────────────
 *
 * The keeper's `factionAffiliation` and its derived standing (structuralRank,
 * structuralPosition, activeConstraint, settlementCondition) are frozen from the
 * world it was preserved from — the same deferral regenerationPreservation.js
 * records as its deferral 1, and for the same reason: re-enriching would rewrite
 * the authored `goal.short` the merge exists to protect.
 *
 * OVERFLOW — more locked ids than the fresh cast has slots — appends the surplus
 * keepers with a minted id, no relationships and no faction, and reports them.
 * Deliberately NOT cured with a `_minNpcCount` roll floor the way the section
 * reroll cures it: the floor would have to ride `fullConfig`, and fullConfig IS
 * PERSISTED as `settlement.config`. Either the key persists — leaking a
 * permanent roster floor into later unlocked section rerolls — or it is stripped,
 * which breaks seed+config replay under THE PROMISE because the roll depended on
 * an input the stored config no longer records. Post-hoc overflow is the honest
 * answer, and it needs more locked characters than the new town has people.
 *
 * @param {Record<string, any>|null|undefined} previousSettlement  the town being replaced
 * @param {Record<string, any>|null|undefined} freshSettlement     the town just generated
 * @param {Record<string, unknown>|null|undefined} locks           the settlement's lock map
 * @returns {{ settlement: any, _preservation?: { preserved: Array<{id: string, name: string, fromId: string}>, overflow: Array<{id: string, name: string}> } }}
 *   The report is OUT OF BAND on purpose: it is a trace, and if it ever entered
 *   the settlement blob it would persist, export and diff forever.
 */
export function carryLockedRosterThroughGenerate(previousSettlement, freshSettlement, locks) {
  const previousNpcs = previousSettlement?.npcs;
  if (
    !freshSettlement
    || !Array.isArray(previousNpcs) || previousNpcs.length === 0
    || lockedNpcIdSet(locks).size === 0
  ) {
    return { settlement: freshSettlement };
  }

  const { npcs: merged, preserved, displacements, overflow } = mergePreservedNpcs(
    previousNpcs,
    freshSettlement.npcs,
    { locks, lockedIdsOnly: true },
  );
  // Every locked id named somebody the previous roster does not hold. Nothing to
  // carry, so the fresh town goes back untouched — same reference, no report.
  if (preserved.length === 0) return { settlement: freshSettlement };

  const keeperIds = new Set(preserved.map(entry => entry.id));
  // Prose repair BEFORE the relink, so the factions bind to repaired objects
  // rather than ghosted ones — the ordering regenNPCsPipeline uses.
  const roster = displacements.length
    ? refreshRosterProse(merged, displacements, keeperIds)
    : merged;

  /** @type {Record<string, any>} */
  const next = {
    ...freshSettlement,
    npcs: roster,
    relationships: refreshRelationshipProjections(freshSettlement.relationships, roster, freshSettlement.institutions, freshSettlement.powerStructure),
  };

  // A departed name that still belongs to somebody in the final cast is not
  // departed at all — the same live-name filter refreshRosterProse applies, so a
  // namesake substitution rewrites nothing.
  const live = new Set(roster.map(npc => String(npc?.name || '')).filter(Boolean));
  const swaps = displacements.filter(swap => swap.from && swap.to && !live.has(swap.from));
  if (swaps.length > 0) {
    for (const key of NAME_CARRYING_PROSE.scalar) {
      const { value, touched } = swapNames(next[key], swaps);
      if (touched) next[key] = value;
    }
    for (const key of NAME_CARRYING_PROSE.objectOfStrings) {
      const source = next[key];
      if (!source || typeof source !== 'object') continue;
      /** @type {Record<string, any>} */
      const rewritten = { ...source };
      let touchedAny = false;
      for (const field of Object.keys(rewritten)) {
        const { value, touched } = swapNames(rewritten[field], swaps);
        if (touched) { rewritten[field] = value; touchedAny = true; }
      }
      if (touchedAny) next[key] = rewritten;
    }
  }

  return { settlement: next, _preservation: { preserved, overflow } };
}

/**
 * Re-generate NPCs for an existing settlement.
 * Uses the pipeline's generatePopulation step in isolation.
 *
 * Runs under a seeded PRNG: the underlying generators draw from the active RNG,
 * and that context FAILS CLOSED — an ambient draw with no RNG set THROWS rather
 * than falling back to Math.random() (src/kernel/rngContext.js), so this function
 * must establish the context before it calls them. `options.seed` lets a caller
 * reproduce a prior reroll; omitting it mints a fresh seed (a real reroll). The
 * seed used is returned on `_regenSeed` so the caller can persist it for replay.
 *
 * Characters the user has authored or locked survive the reroll (see the
 * preservation tail below). A settlement holding none is unaffected: it gets
 * the roster this seed has always produced.
 *
 * @param {Object} settlement
 * @param {Object} handedConfig  the config the caller holds; its seat key is replaced by the record's (`seatLaw.js :: withRecordSeatLaw`)
 * @param {{ seed?: string, mode?: string, locks?: Record<string, unknown>|null }} [options]
 *   `mode` selects the preservation policy (nudge / rebalance / reforge); it
 *   defaults to 'rebalance', which keeps user canon and locked entities.
 *   `locks` is the settlement's lock map (domain/locksPreservation.js); the ids it
 *   names survive on top of whatever the mode already carries. Absent or empty ⇒
 *   the dormant path, byte-identical to a call that never passed it.
 */
export function regenNPCsPipeline(settlement, handedConfig, options = {}) {
  // UK-LEGACY (the chair's rule): the seat law is read OFF THE RECORD, never off the config handed (for a save with no
  // `config` the store hands the FORM config, which holds whatever world was loaded last); every other key is the handed one.
  const config = withRecordSeatLaw(handedConfig, settlement);
  const seed = options.seed || generateSeed();
  // Save/restore: a regen called from inside an outer seeded run must restore
  // the outer RNG, not clear it to null (setActiveRng returns the prior RNG).
  const prevRng = setActiveRng(createPRNG(seed));
  try {
    const generationContext = createGenerationContext({
      config,
      tier: settlement.tier,
      tradeRoute:
        config.tradeRouteAccess
        || settlement.config?.tradeRouteAccess,
      terrainType:
        config.terrainType
        || settlement.config?.terrainType,
      cultureProfileId:
        config.cultureProfileKey
        || config.culture,
    });
    // THE PEOPLE CAR (PEOPLE-1 CAST, 2026-11-07): the cast is the roster's faces, one per house,
    // so there is no roll to floor at the preserved count any more (the `_minNpcCount` floor is
    // retired with the roll it floored) — a preserved person rides over the cast in the merge
    // below exactly as before. The cards draw on this regen's own stream (the ambient one set
    // above), each on its own keyed fork, so a regen of the same seed reproduces the same cast.
    const npcs = generateRepresentatives({
      tier: settlement.tier,
      institutions: settlement.institutions || [],
      powerStructure: settlement.powerStructure,
      economicState: settlement.economicState,
      // FIX-PUBLIC-VEIL (the second seat): the record's seed salts a veiled face's opaque id
      _seed: settlement._seed,
      _kept: keptNpcsOf(/** @type {{npcs?: Array<Record<string, unknown>>}} */ (settlement).npcs, { mode: options.mode, locks: options.locks }),
    }, config.culture || 'germanic', config, generationContext, null, keptDealingOf(/** @type {{npcs?: Array<Record<string, unknown>>}} */ (settlement).npcs, { mode: options.mode, locks: options.locks })); // 128-S12: a titled face's row deals around the kept people's lines (a reroll only; a birth holds none)
    // GS-2 (ODQ §934.101): the faction groups and the conflicts are derived from the FINAL
    // roster below, exactly as assembly derives them, because an NPC's power affiliation is
    // decided by the enrichment tail. The tier-1-only re-link that used to sit here (the
    // §759 weakness-5 divergence from generation) goes with the linker it diverged from.

    // domain-3: run the SAME NPC coherence-enrichment tail assembly runs, so a
    // rerolled roster carries factionAffiliation, the secrets overlay, and
    // structuralPosition — not the poorer raw generateNPCs shape. The enrichment
    // reads the live settlement state (legitimacy/capture/food/prosperity) plus the
    // freshly generated npcs; give it a settlement-shaped view with the new roster.
    // (the seam mints the `other` powers' faces; their ties to the seat are drawn by drawTies below —
    // MERGE-234, one tie writer — so the seam is handed no ties). MERGE-CAR: CENSUS-4 R12's roster fitter
    // is retired here (the chair's SC-1 ruling): a card's powers are its memberships, born by rank.
    const { townPlaces: _gone, ...stands } = /** @type {any} */ (settlement); // what the old ties were made as goes with them
    const view = { ...stands, npcs, config };
    /** @type {any[]} the people the user keeps through the reroll */
    let preserved = [];
    /** @type {any[]} */
    let overflow = [];
    /** @type {any[]} */
    let conflicts = [];
    /** @type {any[]} */
    let drawnQuarrels = [];
    /** @type {import('./narrativeGenerator.js').MadeBetween | null} */
    let made = null;
    // BETWEEN THE FIRST RANKS AND THE FINAL ONES (2026-12-24, people/settleStanding.js), as at a birth: the kept people seated, the
    // ties drawn over the final roster, the conflicts they make. So the final ranks are laid once, over the kept and the new alike.
    const between = (/** @type {any[]} */ enrichedNpcs) => {
      // The user's canon rides OVER the finished roll rather than through it. Every
      // draw above has already happened, so preservation cannot perturb a seeded
      // run, and a settlement carrying no authored or locked NPC gets back exactly
      // the roster it got before this tail existed.
      //
      // What an enrichment writes on a card is never written on a kept one: enrichNpcCoherence
      // rewrites goal.short for its top-ranked NPCs, and goal.short is itself a
      // user-editable field — enriching a preserved character would undo the very
      // edit being preserved (`kept`).
      const seated = mergePreservedNpcs(
        /** @type {{npcs?: Array<Record<string, unknown>>}} */ (settlement).npcs,
        enrichedNpcs,
        { mode: options.mode, locks: options.locks },
      );
      ({ preserved, overflow } = seated);

      // Write the displaced characters out of the prose BEFORE relinking, so the
      // factions bind to the repaired objects rather than the ghosted ones.
      const people = seated.displacements.length
        ? refreshRosterProse(seated.npcs, seated.displacements, new Set(preserved.map(p => p.id)))
        : seated.npcs;

      // THE PEOPLE CAR (PEOPLE-4 TIES, R-P7): one outgoing tie per card, drawn over the FINAL roster
      // (the memberships written, the user's canon merged in) on this regen's own keyed family — the
      // pair-saturation writer that drew here before the enrichment is retired. A fresh tie names the
      // cast as it stands, so no projection refresh.
      const tiesOf = (/** @type {any[]} */ cast, only = {}) => drawTies(cast, { config, institutions: settlement.institutions || [], tier: settlement.tier, government: settlement.powerStructure?.government ?? null, ruler: seatedRulerOf(settlement.powerStructure), seated: settlement.powerStructure }, getActiveRng(), only);
      const relationships = tiesOf(people);
      // BAR3-CLOSE-SWEEP-B (2026-11-16, letter c; the chair's RG1c): the born quarrels are kept, the regen's draws join only
      // for the pairs the born list does not name (conflicts.js :: carryBornQuarrels). Since BAR3-POWERS P3 (c0d013098) the
      // relation rows echo the quarrels at any intensity, so the born rows' echoes stay true, and the rows of the newly drawn
      // pairs take the generator's own twin below (withConflictRelations): every echo names a quarrel the record holds.
      ({ conflicts, drawn: drawnQuarrels } = carryBornQuarrels(
        settlement.conflicts,
        generateConflicts(settlement.powerStructure?.factions || [], relationships, config, settlement.institutions || [], people, null, null, settlement.powerStructure?.factionRelationships || [], placesForChoice(view, people, relationships)),
      ));
      made = { npcs: people, relationships, conflicts, kept: new Set(preserved.map((p) => String(p.id))), redraw: (cards, sources) => tiesOf(cards, { sources }) };
      return made;
    };
    const roster = enrichNpcCoherence(view, { between, heldDealing: keptDealingOf(/** @type {{npcs?: Array<Record<string, unknown>>}} */ (settlement).npcs, { mode: options.mode, locks: options.locks }), displaced: displacedSlotsOf(/** @type {{npcs?: Array<Record<string, unknown>>}} */ (settlement).npcs, npcs, { mode: options.mode, locks: options.locks }) }); // POINT 128 U4 (128-S7 F2; READER 128's finding 2): the guard is TOWN-scoped on this road too: the cards the DM keeps are seated AFTER this enrichment, so their "How they deal" lines are HELD first (read by the merge's own predicate) and the fresh cards deal around them; a kept card never changes; the trait lines are the town pass's below (`keep`). One line, so no cited line moves
    const finalRelationships = /** @type {any} */ (made)?.relationships ?? [];
    // ALLEGIANCE-CAR1 (2026-11-08; the chair's ruling on the trace partition, the LIFECYCLE condition): the seam dealt
    // the regenerated cast's hidden allegiances; their receipts replace the record's `people-allegiance` run.
    const allegianceReceipts = takeAllegianceReceipts(view);
    // ALLEGIANCE-CAR4 (A9, the design §2): the regenerated cast's goals, dealt over the FINAL roster and its ties on this
    // regen's own keyed family, as birth deals them (people/goals.js); a preserved keeper's goal is the user's and is kept.
    // SECRETS-1 (2026-11-17, ruling RS1): the very rare secrets beside the goals, on this regen's seed (no draw); a keeper keeps theirs
    // GOALS-2 (the chair's rulings of 12:05 and 12:37 UTC): the deal, the rare deal, then ONE post-pass by each card's final
    // secret (the want refused beside the card's own secret, no other card touched; people/goals.js)
    const dealtGoals = dealGoals({ ...settlement, config, conflicts }, roster, finalRelationships, getActiveRng(), { keep: new Set(preserved.map((p) => String(p.id))) });
    const goaledRoster = dealingLinesOfTown(refuseWantsBesideSecrets({ ...settlement, config, conflicts }, dealRareSecrets({ ...settlement, config, conflicts }, dealtGoals, finalRelationships, { seed, keep: new Set(preserved.map((p) => String(p.id))), worldLaw: generationContext }), finalRelationships, { keep: new Set(preserved.map((p) => String(p.id))), receiptsOf: dealtGoals }).map((c) => (new Set(preserved.map((p) => String(p.id))).has(String(c?.id)) ? c : boundReflexives(c))), seed, { keep: new Set(preserved.map((p) => String(p.id))) }); // E8b (G20), then E13b (G39): a keeper is the user's
    // FIX-SECTION-REGEN (2026-11-09; car 2's finding): the hall-capture state is DERIVED from the cast, so a new cast
    // re-derives it, and the record must hold it — the seam above derives it on this regen's private view, which is
    // dropped. It is re-derived here over the FINAL roster (the user's canon merged in) through the full generation's
    // own seam and ONE writer (narrativeGenerator.js :: withHallCapture → hallCapture.js :: writeHallCapture), from the
    // RECORD's power structure, re-reading the writer's own birth seed (`rederive`) — draw-free, so it moves no draw.
    const anew = { ...settlement, config, npcs: goaledRoster }; titleAsHeld(anew); const hallStructure = withHallCapture(anew, goaledRoster, { rederive: true });
    const united = hallStructure ? layUnity({ ...withoutUnity({ ...settlement, powerStructure: hallStructure }), npcs: goaledRoster, relationships: finalRelationships, ...(view.townPlaces ? { townPlaces: view.townPlaces } : {}) }) : null; if (united) wordsAtFinalShares(united); // the powers' figures by the unity of these people, not of those who are gone
    const powerStructure = united ? withConflictRelations(united.powerStructure, drawnQuarrels) : hallStructure;
    /* SAMPLE CURES S6: the prominent tie is dealt anew among the people who stand, on a child stream of its own as at a birth; a phrase the maker wrote stays theirs */ const dealtTie = onStream(getActiveRng().fork('prominent-relationship'), () => genRelNarrative({ ...settlement, config, npcs: goaledRoster, relationships: finalRelationships })) ?? null; const ownPhrase = /** @type {any} */ (settlement)._userEdits?.['prominentRelationship.phrasing']; const prominentRelationship = ownPhrase && 'value' in ownPhrase ? { ...dealtTie, phrasing: ownPhrase.value } : dealtTie;
    // the record's trace keeps every other step's run; the subject's run is the regeneration's (re-stamped on the
    // trace's own clock, ts = position). Dormant: a record with no allegiance before or after carries no new key.
    const priorTrace = Array.isArray(/** @type {any} */ (settlement).simulationTrace) ? /** @type {any} */ (settlement).simulationTrace : [];
    const traceParts = (allegianceReceipts.length || priorTrace.some((/** @type {any} */ t) => t?.step === 'people-allegiance'))
      ? { simulationTrace: [...priorTrace.filter((/** @type {any} */ t) => t?.step !== 'people-allegiance'), ...allegianceReceipts]
        .map((t, ts) => ({ causes: [], downstreamEffects: [], ...t, ts })) }
      : {};
    const wanting = { ...settlement, config, conflicts, npcs: goaledRoster, ...(powerStructure ? { powerStructure } : {}) };
    const kept = new Set(preserved.map((p) => String(p.id)));
    layCrisisWants(wanting, { may: (id) => !kept.has(id) }); // a crisis in what its people want, as at a birth
    return {
      npcs: wanting.npcs,
      relationships: finalRelationships, prominentRelationship,
      conflicts,
      ...((united ?? view).townPlaces || _gone ? { townPlaces: (united ?? view).townPlaces ?? {} } : {}),
      // the derived hall, returned so the record holds what a full generation of this cast holds (absent on a record
      // with no power structure, so its parts keep the key set they always had). FIX-SECTION-REGEN cause 2: the
      // conflicts are DUAL-WRITTEN as assembly writes them (steps/assembleSettlement.js, GS-2's seam fix), so the
      // record's `powerStructure.conflicts` — the address aiLayer, dailyLifeLogic and generate-narrative read — is the
      // regenerated list, not the born cast's.
      ...(powerStructure ? { powerStructure: { ...powerStructure, conflicts } } : {}),
      ...traceParts,
      _regenSeed: seed,
      // The preservation REPORT, out of band of the settlement parts. A keeper
      // inherits its slot's id, so a caller holding id-keyed state (the lock map)
      // must be told fromId -> id or its lock silently follows the stranger who
      // took the old slot. Omitted entirely when nothing was preserved, so the
      // dormant path returns the exact key set it always returned; the store
      // destructures it OFF before folding the parts into the settlement blob.
      ...(preserved.length ? { _preservation: { preserved, overflow } } : {}),
    };
  } finally {
    clearActiveRng(prevRng);
  }
}

/**
 * Re-generate history for an existing settlement. Seeded like regenNPCsPipeline.
 *
 * Three tails ride over the finished roll, in this order, each dormant when it
 * has nothing to do:
 *
 *  1. The campaign-era events worldPulse committed to `historicalEvents` are
 *    carried across. They are the table's record of what happened, not
 *    generation output, and a reroll used to delete them (domain/
 *    historyPreservation.js explains why no mode gates this).
 *  2. The coherence tail assembly runs. generateHistory mints NEITHER
 *    `siegeNarrative` NOR `legacyAnnotations` and ships a crude
 *    `historicalCharacter` stub that assembly overwrites, so a reroll used to
 *    trade a paragraph of prose for "stable and prosperous" and drop the other
 *    two fields entirely — the same defect regenNPCsPipeline had before
 *    enrichNpcCoherence. It runs over the FINAL events, campaign entries
 *    included, so the character sentence describes the array stored beside it.
 *  3. The settlement's authored `history.*` prose is restored last, because the
 *    tail above mints `historicalCharacter` and that field is itself editable.
 *
 * THE MINTED SEED IS RECORDED [generators-pipeline-5, closed 2026-07-30 under the
 * owner's blanket exhaustive-fix authorization; this note previously deferred it].
 * The return is settlement-ROOT PARTS — `{ history, _regenSeed }` — the same
 * contract regenNPCsPipeline returns, so the store folds the seed onto the
 * settlement root and it never lands inside `history` (a `history._regenSeed`
 * would read as a field OF the history, which it is not, and it would break the
 * "a rerolled history is shape-identical to a generated one" parity above).
 * Replay a persisted reroll with `{ seed: settlement._regenSeed }`.
 *
 * ROOT `_regenSeed` HOLDS THE LAST SECTION REROLL, whichever section it was: the
 * key has only ever carried one value (a second NPC reroll already overwrote the
 * first), and history now writes the same key rather than a sibling — a sibling
 * would ride straight through the DM-share gallery strip, which is a key list
 * (migration 121 / publicSafe.js) and would need a new migration to widen.
 *
 * STILL DEFERRED (documented, not a bug to re-find): authored ENTRIES inside
 * `historicalEvents[]` / `currentTensions[]` still reroll away; they have no
 * identity to be carried by (historyPreservation.js, deferral A).
 *
 * @param {Object} settlement
 * @param {Object} handedConfig  the config the caller holds; its seat and trouble keys are replaced by the record's (`withRecordSeatLaw`, `withRecordTroubleLaw`)
 * @param {{ seed?: string }} [options]
 * @returns {{ history: Object, _regenSeed: string }}
 */
export function regenHistoryPipeline(settlement, handedConfig, options = {}) {
  // UK-LEGACY (the chair's rule): the seat law is read OFF THE RECORD, never off the config handed (for a save with no
  // `config` the store hands the FORM config, which holds whatever world was loaded last); every other key is the handed one.
  // K4-JOIN: the trouble law likewise (this is the one regen road that reaches `buildHistoricalEvent`).
  const config = withRecordTroubleLaw(withRecordSeatLaw(handedConfig, settlement), settlement);
  const seed = options.seed || generateSeed();
  // Save/restore: same re-entrancy contract as regenNPCsPipeline.
  const prevRng = setActiveRng(createPRNG(seed));
  try {
    const generationContext = createGenerationContext({
      config,
      tier: settlement.tier,
      tradeRoute:
        config.tradeRouteAccess
        || settlement.config?.tradeRouteAccess,
      terrainType:
        config.terrainType
        || settlement.config?.terrainType,
      cultureProfileId:
        config.cultureProfileKey
        || config.culture,
    });
    const fresh = generateHistory(
      settlement.tier, { ...config, _seed: settlement._seed ?? seed }, settlement.institutions || [],
      settlement.economicViability, settlement.economicState, settlement.powerStructure,
      generationContext, { kept: eventsTheSeatNames(settlement) }, // the governments, TWO 4: an event the government's reason names stands
    );
    // Same-reference dormancy: a settlement whose world never advanced keeps the
    // exact array generateHistory returned, so its reroll is unchanged.
    const historicalEvents = carryCampaignEvents(settlement.history, fresh.historicalEvents);
    const carried = historicalEvents === fresh.historicalEvents
      ? fresh
      : { ...fresh, historicalEvents };
    const { historicalCharacter, siegeNarrative, legacyAnnotations } =
      enrichHistoryCoherence(carried, settlement);
    // Key order mirrors the assembly path's finished history exactly, and
    // legacyAnnotations is gated on non-empty the way the generateNarratives
    // step gates it, so a rerolled history is shape-identical to a generated one.
    const history = restoreAuthoredHistory(settlement, {
      ...carried,
      historicalCharacter,
      ...(legacyAnnotations.length > 0 ? { legacyAnnotations } : {}),
      siegeNarrative,
    });
    // Settlement-ROOT parts, mirroring regenNPCsPipeline: `history` is the section
    // the store assigns, `_regenSeed` the record that makes this reroll replayable.
    return { history, _regenSeed: seed };
  } finally {
    clearActiveRng(prevRng);
  }
}
import { seatedRulerOf } from '../domain/seat/seatOffice.js'; // GOVERNMENT ONE 7: whose first the seat's person is; at the end, so no cited line moves
import { personShownOf } from '../domain/seat/rulerTitleShown.js'; import { titleAsHeld } from '../domain/seat/titleAsHeld.js'; // R90: a sentence of a birth names the ruler by the official title, in the ruler's form
import { settleCastToFinalShares } from '../domain/crisis/castAtFinalShares.js'; import { settleCastsToRecord } from './people/crisisCastToday.js'; // the cast's words on a power's weight, and under the grid's law the cast read once more on the finished record; at the end, so no cited line moves
import { settleWantsToRecord } from './people/wantsStand.js'; import { layCrisisWants } from './people/crisisWants.js'; // what a crisis's people want because of it
import { settlePriceLines } from './settlePriceLines.js'; // the sentences that state a price; at the end, so no cited line moves
export const dealTroubleHooks = settleTroubleHooksToRecord; // a changed place deals a trouble's hooks again (domain/townEdit/houseWorking.js)
import { peopleLinesThatFit } from '../domain/people/linesThatFit.js'; // at the end of the file, so no cited line moves
import { layUnity, withoutUnity } from './people/unity.js'; // a power's figure by the unity of its people, laid again where the people are
import { settleStreetToExports } from './narrative/streetAtFinalExports.js'; import { settleIncomesToRecord } from './economy/settleIncomesToRecord.js'; // the incomes beside the finished lists; at the end, so no cited line moves

/**
 * The callback after each step, with what a town worked again holds laid over what its settings would give it (`options.held`).
 * @param {{ onStep?: Function, held?: { people?: number, stores?: number } }} options @returns {Function | undefined}
 */
function heldFigures({ onStep, held }) {
  if (!held) return onStep;
  return (/** @type {string} */ name, /** @type {Record<string, any>} */ ctx, /** @type {unknown} */ patch) => {
    if (name === 'resolveConfig') {
      if (Number.isFinite(held.people)) ctx.population = held.people;
      if (Number.isFinite(held.stores) && ctx.effectiveConfig) ctx.effectiveConfig._storesHeld = held.stores;
    }
    onStep?.(name, ctx, patch);
  };
}
