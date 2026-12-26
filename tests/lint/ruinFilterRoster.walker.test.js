/**
 * ruinFilterRoster.walker.test.js — the RUIN-FILTER inventory ratchet
 * (structural-prevention Pattern 2; coherence audit R3, the ruin-filter lane).
 *
 * THE CLASS: a functional consumer that reads a settlement's `.institutions` roster
 * as a set of LIVE providers (martial force, faith backing, plague care, capacity, …)
 * must exclude calamity-ruined / abandoned / closed rows (`_worldPulseInactive` /
 * status ruined|removed|destroyed|remnant), or it credits a flattened building with
 * full function. The canonical filter is src/domain/institutions/institutionRoster.js
 * (`liveInstitutions` / `isLiveInstitution`).
 *
 * THE GUARD: this walker source-scans src/domain for every file that reads `.institutions`
 * and asserts each is EITHER
 *   (a) COMPLIANT — it imports the institutionRoster accessor OR carries a
 *       `_worldPulseInactive` ruin guard (a local standing predicate), OR
 *   (b) EXEMPT — listed in RUIN_AGNOSTIC_EXEMPT below with a reason category (a reader
 *       that touches the raw roster for a NON-crediting purpose: display, mutation,
 *       name-lookup, a boolean existence gate, a delegating call into a filtering
 *       helper, a precomputed facet scalar, a graph/catalog build, a penalty-side
 *       count, an owner-deferred spatial mechanic, or normalization).
 * A NEW file that reads `.institutions`, filters nothing, and is not exempted FAILS
 * here — forcing its author to route through the accessor or classify it consciously.
 *
 * ⛔⛔ THE TWO SCANS ASK DIFFERENT QUESTIONS AND THEREFORE READ DIFFERENT SOURCES.
 * This asymmetry is deliberate, it is the whole subject of OQ §38.3's non-code-token
 * class, and it is declared here so no later reader discovers it by reddening:
 *   - READER_RE asks "does this file EXECUTE a roster read?" — so it scans
 *     `codeOnly(src)`, which blanks comments AND string/template contents while
 *     preserving every byte offset. A `.institutions` spelled only in a comment or
 *     inside a quoted data-table path is not an execution and must not enrol.
 *   - COMPLIANT_RE asks "does this file IMPORT the accessor (or carry a local ruin
 *     guard)?" — so it stays on RAW bytes, and routing it through codeOnly would be a
 *     DEFECT rather than a symmetry. MEASURED at this file's base: for the large
 *     majority of the enrolled readers whose verdict would flip, the ONLY compliance
 *     evidence is the import specifier `from '…/institutionRoster.js'`, which is a
 *     STRING — the same blanker that cures the first misfire erases the second's
 *     evidence. The figures live in the member packet that measured them, never here.
 * ⇒ A mixed scan is the correct shape for a walker that asks both questions.
 *
 * ACCEPTED REGEX-GATE GAPS (hand-audited 2026-07-19; adversarial-verified):
 *   - Compliance is FILE-granular. A file that imports the accessor (or holds a ruin
 *     token) for ONE read passes even if it has a SECOND unfiltered roster read. Known
 *     live instance: capacityModel.js routes its six SUPPLY derivers through the
 *     accessor but its two DEMAND counts (deriveLabor / deriveAdministrative,
 *     `s.institutions.length`) stay raw ON PURPOSE — counting ruins there only
 *     over-states demand (over-pessimism), the opposite of the over-crediting class,
 *     and is deferred as out-of-class. The per-site guarantee rests on the probe tests
 *     (ruinFilter.probe.test.js) + review, not this file-granular walker.
 *   - Fully-routed files DROP OUT of the discovery set (the raw `.institutions` text is
 *     replaced by `liveInstitutions(...)`), so the fixed aggregators do not appear here.
 *   - `\.institutions\b` deliberately excludes `.institutionsById` / `.institutionsLost`
 *     (no word boundary before the trailing token). ⭐ CURED 2026-08-14, and the bullet
 *     is rewritten rather than deleted so the shrink stays legible in the file that owns
 *     it: this scan USED TO match config-path string literals like
 *     'headcounts.institutions', which were then frozen as exempt where they occurred.
 *     Routing discovery through codeOnly() excludes every comment and string-literal
 *     spelling, so those files stop being readers at all. Exactly two rows left the
 *     inventories with that cure — parityContract.js (exempt) and couplingRegistryWar.js
 *     (quarantine) — and both are noted at their former sites below.
 *
 * TO COMPLY (new violation): route the roster read through liveInstitutions()/
 * isLiveInstitution() (src/domain/institutions/institutionRoster.js). If the read is
 * genuinely ruin-agnostic (display, mutation, existence, …), add the file to
 * RUIN_AGNOSTIC_EXEMPT with a reason. Never delete this guard to pass.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';
import { describe, expect, test } from 'vitest';

import { codeOnly } from './engineGatedRuleKeys.walker.test.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const DOMAIN = join(ROOT, 'src', 'domain');

/** A raw settlement-roster read. `\b` excludes `.institutionsById` / `.institutionsLost`. */
const READER_RE = /\.institutions\b/;
/** The filtering signal: the shared accessor, or a local `_worldPulseInactive` standing guard. */
const COMPLIANT_RE = /institutionRoster|_worldPulseInactive/;

// Readers that touch the raw roster for a NON-crediting purpose. Frozen 2026-07-19 from a
// 3-batch consumer census (every read-site read in full). Each value is the reason category.
const RUIN_AGNOSTIC_EXEMPT = Object.freeze({
  // THE MAKER'S SIGNATURE (2026-12-26), moved here from src/lib/suggestionTally.js, which this scan does not reach
  'src/domain/editKit/wordsCompared.js': 'name-lookup: every name the settlement holds, a ruin\'s among them, made one sign before two texts are compared; no count, no provider read',
  // SURVEY S-A-2 (2026-11-28): a COPY of every house, ruins included, each carrying the description its page prints; aggregates nothing
  'src/domain/display/printRecord.js': 'display — the print copy of the roster (every house as stored, its description re-answered); no count, no provider read',
  // THE ACCOUNT OF GOODS (2026-12-24)
  'src/domain/seat/pricedHousesHere.js': 'withholding lookup (as playersFeedAtRest.js below): drops from a reader\'s copy the stored rows of the houses that copy does not list; it must see every house the copy lists, ruined or standing, as its twin on the server does (migration 264); it counts none and prices nothing; pinned by tests/domain/display/pricedHousesUnsaid.test.js (the ruined house)',
  'src/domain/display/playersFeedAtRest.js': 'withholding lookup (RULED EXEMPT BY THE CHAIR, 2026-12-05) — a file made for players is made from the same record as the players\' page at rest: a WITHHOLDING lookup must see every house the owner\'s record holds, ruined or standing, so that a ruined house\'s name is withheld as a standing one\'s is; pinned by tests/security/playerBookFeedAtRest.test.js (the ruined house)',
  'src/domain/display/institutionDescShown.js': 'name-lookup (RULED EXEMPT BY THE CHAIR, 2026-11-28, the category of impairedListShown.js and edit/pools.js) — S-A-5: finds the roster rows of the houses whose DM-edited description it reads (by catalogue id + name), so a copy of a house prints the DM\'s words; it sums nothing and credits no capacity; it counts a ruined house\'s identity too, which keeps the fail-closed rule (an identity two houses share, ruined or live, answers neither)',
  // ── CURES AFTER 20, R6 (the chair's ruling of 2026-12-20; the town merge's files) ──────────────────────────────────────────────
  'src/domain/townEdit/importFit.js': 'delegates — reads `w.institutions` from `goodFit.js :: exportWriterInputs`, which routes the roster through liveInstitutions (CURES AFTER 20, R6; the case tests/domain/townEdit/ruinedHouseDoesNotCount.test.js); the file reads no row of its own roster',
  'src/domain/townEdit/tradeGoodsHeld.js': 'delegates / explains what the record already holds — reads `w.institutions` from `goodFit.js :: exportWriterInputs` (the live roster) to say which house a held good comes from; it counts no provider of its own and draws nothing',
  'src/domain/townEdit/townWeight.js': 'delegates — weighs the houses of `weightWorking.js :: conditionsOf`, whose roster is routed through liveInstitutions (CURES AFTER 20, R6; the same case); the file reads no raw row',
  'src/domain/townEdit/institutionAbsorbs.js': 'explains what the record already holds — names the houses of the record\'s OWN roster that a ladder step would take in or be taken in by (a ruined house stands in the record and an add or a removal moves it too), so the maker is told what the change does to the record; it credits no capacity and counts no provider',
  'src/domain/townEdit/institutionChoices.js': 'name-lookup/affordance — the held names the maker\'s pick list leaves out (a house already in the record, ruined or standing, is not offered again); a SELECTION LIST, never a live-provider aggregation',
  // THE ONE GROUND (2026-12-22): each reader opened, its one roster read read in full; none counts a provider.
  'src/domain/addedSinceNarration.js': 'name-lookup: asks whether an institution the maker required stands on the record or on the narrated copy, by NAME, both sides alike; a page notice, no count',
  'src/domain/seat/foldSeat.js': 'mutation: an old record comes in folded: every house as stored, ruined or not, has its power\'s old name re-keyed to the new one; nothing is counted',
  'src/domain/seat/crisisMovesUnsaid.js': 'withholding lookup: every house of the record whose move must be kept back on the reader\'s face, ruined or standing, beside readerFace.js; nothing is counted',
  'src/domain/seat/readerFace.js': 'withholding lookup: every house of the record whose name must be kept back on the reader\'s face, ruined or standing; filtering here would keep back less',
  'src/domain/editKit/namesPrinted.js': 'name-lookup: the printed names of the dossier index\'s houses, for finding a name in a text; a ruined house keeps its name in the words too; nothing is counted',
  'src/domain/townEdit/goneWords.js': 'mutation: gives each house\'s description its line without the crisis taken off and writes the whole roster back; counts nothing',
  'src/domain/townEdit/placesAnew.js': 'explains what the record already holds: compares each institution\'s name and standing before and after a step to say whether the places are worked out again; counts nothing',
  'src/domain/townEdit/namesStanding.js': 'name-lookup: the longer names on the record, as shields, so that "Mill" removed is not found in "Water mill"; a ruined house keeps its name in the words too',
  // PLACE (the owner's orders 98 and 99 of 2026-12-24): the rows themselves stand through a change of place, ruined ones too
  'src/domain/townEdit/placeChange.js': 'mutation: keeps the record\'s own rows, ruined ones too, and lays on each the description a birth in the new place gives it; the working itself is workTown\'s; counts nothing',
  'src/domain/townEdit/placeWords.js': 'mutation: tells the sentences of each row at the new size and writes the whole roster back, ruined ones too; counts nothing',
  // THE ORDERS OF 2026-12-24 AND 2026-12-25, five files, each read opened
  'src/domain/townEdit/houseKept.js': 'name-lookup: which institution left or came back, and which names the kept words may still say; a ruined one keeps its name and its place in the list too; counts nothing',
  'src/domain/townEdit/houseLinesAnew.js': 'mutation: tells the description of each row again and writes the whole roster back, ruined ones too; counts nothing',
  'src/domain/townEdit/makersNames.js': 'name-lookup: whether a name on the record is taken (a power, a person, an institution, ruined ones too); counts nothing',
  'src/domain/townEdit/crisisCastsAnew.js': 'explains what the record already holds: compares the whole roster before and after a step to say whether a crisis\'s cast is worked out again; counts nothing',
  'src/domain/display/chainsOnPage.js': 'name-lookup: which printed institution a chain\'s own list names, so that two chains share one only where the roster gives both the same; the income was booked at the birth, ruined since or not; counts nothing',
  // ── delegates: routes the roster through a helper that already filters ──────────
  'src/domain/worldPulse/navalStrength.js': 'delegates — navalLayer.isStanding filters _worldPulseInactive/status',
  'src/domain/worldPulse/tradeWar.js': 'delegates — institutionTolerance.institutionConscience skips !isStandingInstitution',
  'src/domain/worldPulse/pestilenceKernel.js': 'delegates — classifyCareRoster (now ruin-filtered)',
  'src/domain/display/settlementPestilence.js': 'delegates/display — carePosture → classifyCareRoster (ruin-filtered)',
  'src/domain/worldPulse/corruptionWeb.js': 'delegates — hasClandestineFacet(.some); this lane fixed foreignEndpointLive→occupations',
  // ── guarded inline: filters `status !== active` before counting ─────────────────
  'src/domain/worldPulse/upswingKernel.js': 'guarded — inline `status !== active` before builder/culture counts',
  'src/domain/worldPulse/urbanFabricKernel.js': 'guarded — inline `status !== active` (a ruined deposit yields nothing)',
  // ── existence-gate (DEFERRED): ruin-blind boolean .some(); owner glance ──────────
  'src/domain/worldPulse/clandestineFacet.js': 'existence-gate (deferred) — .some() clandestine-facet presence',
  'src/domain/worldPulse/generosityKernel.js': 'existence-gate (deferred) — .some() charity presence',
  'src/domain/worldPulse/stressorGates.js': 'existence-gate — .some() magic-dependence → narrative strings',
  'src/domain/tableLedger.js': 'name/existence-lookup — exposureTargets offers corruption-marked NPCs/institutions/factions as DM exposure-picker options (selection list, not live-provider aggregation)',
  'src/domain/display/galleryVeil.js': 'mutation — THE GALLERY VEIL (X-21e) REMOVES criminal and clandestine houses from a visitor\'s projected copy; it credits no institution with capacity and sums nothing. A ruined criminal house is hidden exactly as a standing one (existence is the fact veiled), so routing the read through liveInstitutions() would LEAK the ruined ones, not filter them. RULED EXEMPT BY THE CHAIR at the W2-VEIL-A landing (2026-10-31).',
  'src/domain/settlementMigrations.js': 'name-lookup — PEOPLE-5B (2026-11-07, M-7): the v1 -> v2 save migration reads the roster\'s NAMES once, to recognise a v1 card\'s string `institution` (or an unmapped `secondaryAffiliation`) as a house on the roster. A ruined house is still the house that card was the face of: filtering ruins would turn a DM\'s ruined-temple priest into a face of no house and mis-report the value. It sums nothing and credits no institution with capacity.',
  'src/domain/display/publicSafe.js': 'name-lookup — THE LEDGER-LEAK CURE (LL-5): a served record\'s defence-profile copy of a house takes its words from the ONE house of that name in the served roster; it credits no house with capacity and sums nothing, and a ruined house\'s copy must carry the ruined house\'s own words, so routing through liveInstitutions() would orphan the copy, not filter it.',
  'src/domain/edit/pools.js': 'name-lookup/affordance — the `npc.role` pool offers a DM the roles the record\'s OWN institutions roster already carries, as a SELECTION LIST ("what may a human name for this field"), never a live-provider aggregation: it sums nothing and credits no institution with capacity. RULED EXEMPT BY THE CHAIR (judgment 138, EM-A2b version 7) on the same reason src/domain/events/targetRosters.js and src/domain/tableLedger.js already hold. Routing it through liveInstitutions() would DROP a ruined institution from a picker where it is a legitimate answer — the former warden of a burned keep is a role a DM may still name — and would add a THIRTEENTH import to a leaf whose own header forbids one.',
  'src/domain/mapProfile.js': 'existence-gate (deferred) — .some() walls → hasWalls; a ruined citadel still reads walled (owner glance)',
  'src/domain/contradictions.js': 'existence-gate — narrative QA detectors (.some presence)',
  'src/domain/townRename.js': 'name-lookup — POINT 124 K2 (RENAME-BUILD, the chair\'s ruling K2-2, 2026-11-28): the town\'s rename reads the roster\'s NAMES only, as shields, so an occurrence of the town\'s old name inside a house\'s name ("Ford Abbey") is not rewritten; it credits no provider. Ruin-agnostic by design: a ruined house\'s name in a stored sentence must stay masked too, so liveInstitutions would be wrong',
  'src/domain/people/cardVeil.js': 'name-lookup — FIX-PUBLIC-VEIL (2026-11-07): veiledOfInstitution finds a face\'s house row BY NAME only to apply the veil predicate (criminal, clandestine, an illegal brokerage) and stamp the card\'s bit. It credits no capacity and sums nothing; a ruined house is still the same class of house, so its face stays veiled or open with it.',
  'src/domain/people/cardDoor.js': 'name-lookup/display — PEOPLE-6 LINKS (2026-11-07): the NPC card\'s door back finds its house\'s roster row BY NAME only to compute the id the Institutions card focuses on. It credits no capacity and sums nothing; a ruined house still has its card and its face, so the link stands.',
  'src/domain/coherence/readerBattery.js': 'existence-gate/name-lookup — THE READER BATTERY (lane READER-INSTRUMENTS, 2026-11-04) is an INSTRUMENT, not a provider aggregation: the soak runs it over BIRTH records to ask whether rendered prose names a house the roster lacks — `houseNames` maps the roster to catalogue names for the [~strength-no-house] column and the [no-watch] sub-case, and `hasMarketInstitution(s?.institutions)` is the [no-market] existence gate. It credits no institution with capacity and sums nothing; its own header says it cures nothing. The same standing as contradictions.js above (narrative QA detectors). A ruin on a pulsed save would read present here, which is a false negative in an instrument, never an over-credit in the product.',
  // LANDING-R2 seat E (2026-11-07): the two raw readers the pool census merged in, each classified
  // by reading its one roster read (neither aggregates providers):
  'src/domain/facts/factsOf.js': 'delegates — birthFactsOf (census-1c unit 2, fbba809db) only HANDS `partial.institutions` on to factsOf, whose institution facts are answered by facts/institutions.js :: hasInstitution → liveInstitutionNames → liveInstitutions (the ruin filter). The file reads no row itself and credits nothing.',
  'src/domain/coherence/hookTruth.js': 'existence-gate — reads `defenseProfile.institutions` ONLY to know whether the record carries a defence roster at all (`defenseKnown`: an unknown roster licenses nothing). Every defence and hospital FACT comes from defenseFacts.js :: defenseFactsOf, which reads the live roster through liveInstitutions(). Lane WIRING-2 (2026-11-03, HOOKS request 6) moved the facts there; before it this file was COMPLIANT through its own isLiveInstitution hospital read.',
  'src/domain/traditions/politics.js': 'existence/candidate — tradition-owner candidate membership (deferred; owner glance)',
  // MF-UC0 (ODQ §311.1, §441, §445.2): the underground SHEET's existence gate reads the RAW
  // roster ON PURPOSE. §311.3 — "the HIGH-WATER LAW runs underground: dug is forever" — a
  // ruined church's crypt is a fossil (UC-4's recession vocabulary), never an absence; filtering
  // the roster here would erase every seed the doctrine says cannot recede. Not a provider sum.
  'src/domain/undercity/strataExistence.js': 'existence-gate — §311.1 sheet gate over the raw roster; §311.3 dug is forever (a ruined institution\'s seed is a fossil, not an absence)',
  // ── name-lookup / target-selection: resolves ONE institution, not a provider sum ─
  'src/domain/worldPulse/entrepotKernel.js': 'name-lookup + write — founds/looks up one institution',
  'src/domain/worldPulse/supplyKernel.js': 'name-lookup + mutation — resolves one consuming institution; stamps impairments',
  // THE DECOMPOSITION WAVE (war tranche, file 4) moved applyFactionPayloadEffect — the one
  // `.institutions` reader the apply pass owned — verbatim out of applyWorldPulse.js into
  // this leaf. Same read, same exemption; only the address changed.
  'src/domain/worldPulse/applyWorldPulseFactionRoster.js': 'name-lookup + mutation — finds one named institution to impair',
  'src/domain/npcProfile.js': 'name-lookup/display — NPC→institution links + category/power name lists',
  'src/domain/explanation.js': 'name-lookup/display — single-institution explain + entity catalog',
  'src/domain/dossier/entityLinks.js': 'name-lookup — name→id resolution + link-index build',
  'src/domain/entities/propagate.js': 'name-lookup + mutation — impairment propagation graph',
  'src/domain/regenerationMode.js': 'name-lookup — single institution by id for canon-tag preservation',
  'src/domain/districtProfile.js': 'display/list — name-overlap match to a quarter',
  // ── lock-map id-set: RETIRED 2026-08-11, THE READ ITSELF IS GONE ────────────────
  // locksPreservation.js used to hold the estate's one LOCK-KEY-sense reader of this
  // word — an id-set off the USER LOCK MAP rather than off any settlement roster, and
  // exempted here because a lock must OUTLIVE its subject being ruined. The owner
  // ruled that lock dead (no UI ever offered it, so it had no writer; and nothing
  // consumed the normalized field, so it had no reader either) and it was deleted, so
  // the file no longer matches this walker's scan at all. Its exempt row is deleted
  // with it — the honesty arm below REQUIRES that, and it is the arm that told us so:
  // "no longer reads .institutions (moved/renamed/cleaned) — delete its exempt row".
  // ⚠ Do NOT re-add the row "just in case": an exempt entry for a non-reader is
  // exactly the stale state that arm exists to forbid.
  // ── facet-scalar: reads a precomputed number, not the roster ─────────────────────
  'src/domain/worldPulse/attrition.js': 'facet-scalar — reads precomputed facets.institutions, not the roster',
  'src/domain/worldPulse/warDeployment.js': 'facet-scalar — reads precomputed facets.institutions (commandQuality)',
  // W-SEAT D10, car SEAT-7a/SEAT-78. The one `.institutions` the regex finds is
  // `facets.institutions` off `deriveMilitaryCapacity`'s return — the precomputed 0..100
  // institutional facet standing in for the loyal side's garrison, watch and walls in the
  // force ratio — and never `settlement.institutions`. NOT a fresh judgment: attrition.js
  // and warDeployment.js directly above are exempted for reading the SAME facet, so this is
  // the third instance of a settled shape. The leaf credits no institution with function
  // and cannot: it never sees a roster row, a name or an id.
  'src/domain/worldPulse/irregularForce.js': 'facet-scalar — reads precomputed facets.institutions off deriveMilitaryCapacity (the loyal side of the force ratio), not the roster',
  // W-K3 THE DISASTER BUFFER, model half. The single `.institutions` the regex finds is
  // `loss?.institutions` inside convertStrike — the StrikeLoss COUNT of how many buildings
  // one calamity strike would fell ("@property {number} institutions"), not a roster. The
  // file's own header states the invariant the exemption rests on: "it never sees a
  // settlement, a roster, a world, or a name." Routing it through liveInstitutions() is not
  // merely unnecessary, it is impossible — there is no row here to filter, only an integer.
  // The rows behind that integer were already chosen by the calamity producer
  // (selectStrikeTargets, spatial/calamity.js) and arrive as a name list through
  // magicBufferApply.resolveDisasterRelief, so target liveness is that producer's question
  // and is asked before this arithmetic ever runs. Credits nothing: the number is divided
  // by a mitigation fraction to decide how much damage CONVERTS, and a strike that felled
  // nothing prices at zero relief either way.
  'src/domain/worldPulse/magicBufferModel.js': 'loss-count scalar — `loss.institutions` is the StrikeLoss COUNT of buildings one calamity would fell (an integer supplied by the calamity producer via magicBufferApply), never a settlement roster; the leaf is pure arithmetic that sees no settlement, roster, world or name, so there is no row to ruin-filter and no provider capacity is credited',
  // ── penalty-side: counts impaired/criminal for a PENALTY, not live crediting ─────
  'src/domain/corruption.js': 'penalty-side — criminal/corruption-impairment classifier (drag, not credit)',
  // TAIL-TIES-10 (the chair's ruling T29 (3)): the crime fact's leaf. Its roster reads moved verbatim out of display/defenseDisplay.js
  // (T28), which this walker read as COMPLIANT file-granularly only because it imports liveInstitutions for its Legal row.
  'src/domain/facts/criminalStructureKey.js': 'penalty-side/name-lookup — criminalStructureKeyOf classifies the CRIMINAL structure by roster names (the thieves\' guild / syndicate / smuggling / fence ladder, THIEVES_GUILD_HOUSE) and hands the roster to crimeSignalOf / rivalRingsOf, and ringHousesOf (TAIL-CLOSE-SRC-5, SR5 (a): moved verbatim out of defenseDisplay.js :: ringWithoutSeat) names the same ladder\'s houses for the ring note; it credits no provider capacity. Moved verbatim (T28): it reads ruined rows exactly as the display did before the cut, so whether a ruined criminal house should key the structure is a behaviour question named for the owner, not this move\'s',
  'src/domain/display/tensionDescriptionShown.js': 'name-lookup: hands the roster to the leaf that puts a house\'s printed name where a check\'s sentence holds its stored one; a ruined house keeps its name in the words too; nothing is counted',
  'src/domain/display/criminalHouseNameShown.js': 'name-lookup: finds the house a listed criminal operation is, on the roster handed in, to print the house\'s own name (row 1452); a ruined house still listed is still that house. Credits no provider capacity',
  // ALLEGIANCE-CAR1 (2026-11-08): the retired corruptionPass's roster read moved here with the deal (J-2), measured.
  'src/domain/people/allegiance.js': 'penalty-side — the allegiance deal reads the roster\'s CRIMINAL houses (isCriminalInstitution) for the corruption climate and organized-crime pressure (drag, not credit), as the retired corruptionPass did through corruption.js, and looks a card\'s house up by name (the handler pool, the `via` mark); it credits no provider capacity',
  'src/domain/state/deriveSystemState.js': 'penalty-side — countByStatus impaired/critical risk penalty (status-aware)',
  // ── mutation / write / undo: rewrites the roster ─────────────────────────────────
  'src/domain/factionRename.js': 'mutation — a faction rename rewrites `institutions[].factionSource`, the exact-name marker recording WHICH faction raised an institution. A ruined institution keeps that provenance, so filtering the roster here would strand the ruin under the old faction name and split the join the rename exists to hold together. Credits nothing.',
  'src/domain/worldPulse/blockadeTransport.js': 'mutation — stamps airship impairments across the roster',
  'src/domain/events/mutateEntities.js': 'mutation — entity edit application',
  'src/domain/events/mutateHelpers.js': 'mutation — roster edit helpers',
  'src/domain/events/mutateWorld.js': 'mutation — event-effect application over the roster',
  'src/domain/events/undoEvent.js': 'undo — reverts created institutions',
  'src/domain/events/batch.js': 'name-set — indexes institution ids/names for batch ops',
  'src/domain/events/affordanceManifest.js': 'affordance — enumerates the roster for edit affordances',
  'src/domain/events/targetRosters.js': 'affordance — the Session Ledger half of affordanceManifest\'s target pickers, and deliberately ruin-blind for the SAME reason: these rosters answer "what may a human name for this event", not "what capacity does this settlement have". A ruined institution is a legitimate target (mending one is a real table moment, and RESTORE_INSTITUTION\'s own gate counts destroyed/removed as impairable). Filtering ruins here would also break the composer-parity pins in tests/domain/tableLedger.test.js, which are what stop the two desks from offering different worlds. Credits nothing.',
  'src/domain/settlementId.js': 'normalization — structural fingerprint reads the roster length (moved verbatim from normalizeSettlement.js by point 124c K6)',
  // ── graph/catalog build: builds an index/graph, not a live-provider sum ──────────
  'src/domain/inferSupplyChains.js': 'graph-build — supply-chain graph over a custom-content authoring bundle',
  'src/domain/canonStatus.js': 'graph/tally — canon-provenance tally by source/status',
  'src/domain/counterfactual.js': 'catalog — UI counterfactual target enumeration',
  'src/domain/intent/opVocabulary.js': 'catalog — protected-id enumeration for the consent barrier',
  'src/domain/coherence/checkDraftEdit.js': 'validation — structural-validity check for a draft edit',
  'src/domain/aiGrounding.js': 'ai-grounding — locked-entity enumeration',
  'src/domain/aiOverlayVerifier.js': 'ai-verify — before/after entity-array diff',
  'src/domain/townMap/townLayoutV2.js': 'display — town-map district placement',
  'src/domain/townMap/townMapModel.js': 'display — town-map district placement',
  'src/domain/content/contentSamplePreview.js': 'preview/display — reports which custom institutions materialized in a fresh unsaved sample; it does not credit their functional capacity',
  'src/domain/content/customContentUsage.js': 'provenance/read-model — name evidence must retain ruined historical references instead of treating them as live provider capacity',
  'src/domain/content/settlementContentProvenance.js': 'provenance/audit — stamps immutable identity for every materialized custom institution, including a later-ruined retained row',
  // ── owner-deferred: owner-designed spatial connectivity mechanic ─────────────────
  // spatialDigest feeds buildSeaLanes/buildTeleportEdges (the owner's PORT §4j /
  // TELEPORT §4e/§4f rules). Their explicit siege model is NODE-STARVATION, not
  // edge-severance ("a besieger cannot cut the EDGE, only STARVE the NODE"), so whether
  // a calamity-ruined port/circle should sever connectivity is an OWNER design call,
  // not a mechanical repair. Deferred to owner; NOT fixed in this lane.
  'src/domain/spatial/spatialDigest.js': 'owner-deferred — feeds seaLanes/teleportEdges (owner PORT/TELEPORT rules; siege=node-starvation not edge-severance)',
  // ── status-grader: MUST see non-live rows, and applies its own ruin guard ────────
  // W-K1's institution status system (docs/DESIGN_MAGIC_ECONOMY.md §3c) grades every
  // institution as operational | impaired | shell. A SHELL is an intact-but-unfunded
  // institution, which the estate marks `_worldPulseInactive: true` + status 'remnant'
  // at an economic close, so routing this reader through liveInstitutions() would drop
  // exactly the rows the slow half of the design exists to grade and silently delete
  // the shell verdict. It is not ruin-BLIND either: it carries its own ruin guard
  // (`if (isRuinedInstitution(institution)) continue`), which the file-granular regex
  // cannot see only because the predicate lives in the sibling model leaf
  // institutionStatusModel.js rather than inline. It credits nothing: the verdict it
  // derives reports capacity, never sums it into a provider total.
  'src/domain/worldPulse/institutionStatusLifecycle.js': 'status-grader — grades operational/impaired/shell, so it MUST see the non-live rows liveInstitutions() drops (a shell IS _worldPulseInactive); carries its own isRuinedInstitution guard via institutionStatusModel.js, and credits no provider capacity',
  // ── display: renders the roster (showing a ruin is correct) ──────────────────────
  // ⭐ defenseDisplay.js's exempt row is DELETED (W2-C-LEAVES-SIDE, 2026-11-13, the chair's #575): its Legal
  // Infrastructure row now reads the LIVE roster (`liveInstitutions`, a ruined courthouse tries no case), so this
  // walker reads the file as compliant and asked for the row ("now routes through the ruin filter"). Its other reads
  // of the defence buckets (`defenseProfile.institutions`) are unchanged and stay a display of what the town built.
  // ⭐ TAIL-CLOSE-SRC-5 (the chair's ruling SR5, 2026-11-15): the Legal row's read left for the defence home (SR1), and the
  // file is COMPLIANT again on its own reads, with no row: the bucket reads (`arcaneDefenseOf`, `deriveArmedForces`) are
  // counted and listed as what the town fields, so they DECIDE what stands, and they now drop an entry whose house stands
  // ruined on the current roster (`isLiveInstitution` / `liveInstitutions`); `ringWithoutSeat`'s house lookup moved
  // verbatim to facts/criminalStructureKey.js :: ringHousesOf (its exempt row above). The discovery count is unmoved.
  'src/domain/display/houseByName.js': 'name-lookup — finds the house a name names, for a link to its entry (a ruined house keeps its entry)',
  // ⭐ threatAssessment.js's exempt row is DELETED (lane DEFENSE, 2026-11-03): its rows now ask
  // `domain/defense/defenseFacts.js :: defenseFactsOf`, which reads the LIVE roster through
  // `standingDefenseForces` / `liveInstitutions`, so it names `.institutions` nowhere.
  // ⭐ THE DESK'S EXEMPT ROW IS DELETED, AND THE WIN IS BANKED (lane DESK-DEFENSE,
  // 2026-09-04). It was added hours earlier as "a fourth instance of a settled shape", and
  // the shape was settled — but the READ underneath it was not a display read at all. The
  // DS-DEF-2 perimeter/force rows are a CREDITING read: they tell a reader whether the town
  // can hold a wall. `src/domain/display/stateProse/defenseStateProse.js` no longer reads
  // `.institutions` in any form; it takes the typed `standingDefenseForces` projection from
  // src/domain/institutions/defenseInstitutionBuckets.js, which routes the roster through
  // liveInstitutions() — so it drops out of the discovery set entirely, which is the
  // documented shape of a fully-routed file, and the honesty arm below is what required
  // this row's deletion rather than its rewording.
  // ⚠ Do NOT re-add it: an exempt entry for a non-reader is the stale state that arm forbids.
  'src/domain/display/dossierViewModel.js': 'display — roster count for the dossier overview',
  'src/domain/dossier/seatHolder.js': 'name-lookup — seatHouseFaceOf (COHERENCE-POWERS cure (i)) names the seat\'s house on the roster (powerSupport.js :: seatHouseName) to find its face; it credits no house with function, and a ruined hall is faced as the card itself already stands',
  'src/domain/dossier/powerSupport.js': 'display/list — lists institutions aligned to each power for the Power-tab support web (a relationship/alignment display keyed on category + factionSource, NOT a live-provider capacity aggregate); each row is an InstitutionLink that surfaces the institution\'s actual state, so a ruin is shown, never credited with function',
  // ── canon-path string literal: RETIRED 2026-08-14, THE READ WAS NEVER A READ ────
  // parityContract.js was exempted for `'headcounts.institutions'` at :75 — a
  // canon-path STRING LITERAL inside a data table, never a roster read. Re-pointing
  // discovery through codeOnly() blanks string contents, so the file stops matching
  // this walker's scan at all and its exempt row is deleted with the same cure. The
  // exempt honesty arm below REQUIRES that: "no longer reads .institutions
  // (moved/renamed/cleaned) — delete its exempt row".
  // ⚠ Do NOT re-add the row "just in case" — an exempt entry for a non-reader is
  // exactly the stale state that arm exists to forbid.
  'src/domain/display/visibilityAudit.js': 'display/audit — covert-dossier impairment read',
  'src/domain/display/impairedListShown.js': 'name-lookup/display — BAR7-CARDS item 3 (2026-11-17; RULED EXEMPT BY THE CHAIR after the landing at a44495b59): impairedListMarked finds the roster row of each house the record\'s Outlook list NAMES, only to ask the mark leaf (crisisStoppedRow.js :: rowMarkText) for its mark; a ruined house takes no mark and falls out of the list. It sums nothing and credits no institution with capacity. Routing it through liveInstitutions() would KEEP a ruined house\'s name (a name the roster does not hold is kept), the opposite of a filter. The helper stood unscanned in ViabilityTab.jsx (a component file) before it moved to this leaf.',
  // JOIN CURES 2 (the nineteenth chair's N-96 (c), 2026-12-13; SIGNED with the pin 120 -> 121 below).
  'src/domain/supply/supplyTownInputs.js': 'birth seam only (RULED EXEMPT BY THE CHAIR, N-96 (c)): no product site imports it and no house is ruined at a birth\'s seam; on a lived town the ruin filter is owed before it is wired',
});

/**
 * ⛔ THE UNDISPOSITIONED QUARANTINE — SHRINK-ONLY, EXACT IDENTITY BOTH DIRECTIONS.
 *
 * These are NOT exemptions and they must never be moved into RUIN_AGNOSTIC_EXEMPT: an
 * exemption asserts "this reader is ruin-agnostic on purpose, here is the reason", and
 * nobody has made that judgement about these five. They are `.institutions` readers that
 * landed WITHOUT being dispositioned at all, and they are named here so the walker can
 * tell the debt it already knows about from a NEW undispositioned reader.
 *
 * WHY THEY ARE HERE RATHER THAN IN THE TEST CENSUS. Until 2026-08-07 the row
 * `tests/lint/ruinFilterRoster.walker.test.js :: every `.institutions` reader is
 * COMPLIANT or EXEMPT` sat in scripts/.test-ratchet-baseline.json. That row is a single
 * assertion over an OPEN, tree-derived population, so tolerating it tolerated the whole
 * population: a SEVENTH undispositioned reader would have produced the byte-identical
 * failing verdict and reddened nothing. A failing TEST is debt; a failing WALKER is a
 * DISABLED GUARD (CONTRIBUTING.md, "The gate"). The census row is gone; the debt is
 * INVENTORIED here, where a new violation reds again.
 *
 * MEASURED, NEVER TRANSCRIBED: this walker's own discoverReaders() run inside an
 * integrity-counted `git archive` of committed af8815e9 (6,196 tracked paths in, 6,196
 * out, `git status` clean) — never over the live shared tree, which holds an owner
 * session's uncommitted work (THE ARCHIVE-CENSUS LAW).
 *
 * TO SHRINK IT (the only permitted direction): route the file through
 * liveInstitutions()/isLiveInstitution(), or decide it is genuinely ruin-agnostic and
 * move it to RUIN_AGNOSTIC_EXEMPT WITH ITS REASON — then delete its row here. The
 * honesty arm below reds if you fix one without banking the win, so a silent shrink is
 * not available either.
 */
const UNDISPOSITIONED_RUIN_READERS = Object.freeze([
  // ── receiptField string: RETIRED 2026-08-14, THE READ WAS NEVER A READ ──────────
  // couplingRegistryWar.js entered this quarantine on ONE line — a `receiptField:`
  // canon path quoted inside a data table at :111. It never read a roster. Re-pointing
  // discovery through codeOnly() blanks string contents, so it stops matching the scan
  // and its quarantine row is deleted with the same cure, exactly as the honesty arm
  // below demands. ⚠ Do NOT re-add it "just in case".
  'src/domain/worldPulse/dispositionNews.js',
  'src/domain/worldPulse/envoyNegotiationPictureBuilder.js',
  'src/domain/worldPulse/razingExecution.js',
  'src/domain/worldPulse/warArmyRecord.js',
  'src/domain/worldPulse/warCosts.js',
]);

function walk(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.js$/.test(e) && !/\.test\./.test(e)) out.push(p);
  }
  return out;
}

/** @returns {Array<{ rel: string, compliant: boolean }>} every src/domain file that reads `.institutions`. */
function discoverReaders() {
  const readers = [];
  for (const abs of walk(DOMAIN)) {
    const rel = relative(ROOT, abs).split(/[\\/]/).join('/');
    const src = readFileSync(abs, 'utf8');
    // READER_RE reads CODE; COMPLIANT_RE reads RAW. The asymmetry is deliberate and its
    // reason is stated in the header block — do not "fix" it into a symmetry.
    const code = codeOnly(src);
    if (READER_RE.test(code)) readers.push({ rel, compliant: COMPLIANT_RE.test(src) });
  }
  return readers;
}

/**
 * ⛔ THE THIRD KIND, HANDS ON (CURES AFTER 20, STEP D2; the chair's ruling of 2026-12-20 04:52 UTC): an EDIT TRANSACTION of the town editor
 * (houseAdd, houseRemove, houseCrisis, houseGoods, houseWorking, weightSeam) hands the record's roster WHOLE to the functions that work the
 * town and writes the whole roster back; it counts nothing of it itself. THE KIND IS A CHECKED KIND AND NOT A LABEL: a row names (a) each
 * function the file hands the roster to, with that function's file, and (b) in one clause that the file writes the whole roster back and
 * counts nothing of it. `handsOnFailures` PROVES (a): the file is a reader that is neither COMPLIANT nor EXEMPT; each named function is called
 * in the file and exported by the named file; each named file inside src/domain is itself COMPLIANT or EXEMPT, or a HANDS ON row that itself
 * resolves (no cycle); a row that names none is red. A named file OUTSIDE src/domain (the simulator's pipeline, `src/generators`) is outside
 * this walker's table: it is checked for existence, export and call alone, and the row says so (SCOPE GAP, named to the chair).
 */
const RUIN_HANDS_ON = Object.freeze({
  'src/domain/townEdit/houseAdd.js': {
    to: [
      { fn: 'pairedWorking', file: 'src/domain/townEdit/houseWorking.js' },
      { fn: 'institutionAbsorbs', file: 'src/domain/townEdit/institutionAbsorbs.js' },
      { fn: 'seatCandidatesOf', file: 'src/domain/dossier/seatHolder.js' },
      { fn: 'removeUnweighed', file: 'src/domain/townEdit/houseRemove.js' },
      { fn: 'addDrawnPerson', file: 'src/domain/townEdit/addPerson.js' },
      { fn: 'weightSeam', file: 'src/domain/townEdit/weightSeam.js' },
    ],
    writes: 'writes the whole roster back (`settlement.institutions = secondRoster`, the stored roster with the seat added) and counts nothing of it itself; its two reads of a house are by NAME (is the name held, is the larger form held)',
  },
  'src/domain/townEdit/houseRemove.js': {
    to: [
      { fn: 'pairedWorking', file: 'src/domain/townEdit/houseWorking.js' },
      { fn: 'seatCandidatesOf', file: 'src/domain/dossier/seatHolder.js' },
      { fn: 'weightSeam', file: 'src/domain/townEdit/weightSeam.js' },
      { fn: 'removePersonKind', file: 'src/domain/townEdit/removePerson.js' },
      { fn: 'readShareVeil', file: 'src/domain/display/galleryVeil.js' },
      { fn: 'recordBatteryFindings', file: 'src/generators/recordBatteryFindings.js' },
    ],
    writes: 'writes the whole roster back (`settlement.institutions = rest`, the stored roster less the named house) and counts nothing of it itself; it finds the named house by NAME',
  },
  'src/domain/townEdit/houseCrisis.js': {
    to: [
      { fn: 'workTown', file: 'src/domain/townEdit/houseWorking.js' },
      { fn: 'seatCandidatesOf', file: 'src/domain/dossier/seatHolder.js' },
      { fn: 'houseOwnBacksOf', file: 'src/domain/dossier/powerSupport.js' },
      { fn: 'dealDoubledNiches', file: 'src/domain/dossier/powerSupport.js' },
      { fn: 'removePersonKind', file: 'src/domain/townEdit/removePerson.js' },
    ],
    writes: 'writes the whole roster back (`settlement.institutions = list(...).map(...)`, each house as stored with the description the working gives) and counts nothing of it itself; its one loop over the roster (the per-house table of the powers a house backs) keeps one entry for EVERY house, ruined or standing, and counts none',
  },
  'src/domain/townEdit/choiceWeighed.js': {
    to: [
      { fn: 'workTown', file: 'src/domain/townEdit/houseWorking.js' },
    ],
    writes: 'hands the roster as stored to the working twice and lays the powers it answers; the roster itself is not written, the whole roster stands as it was, and it counts nothing of it itself',
  },
  'src/domain/townEdit/crisisWeighed.js': {
    to: [
      { fn: 'workTown', file: 'src/domain/townEdit/houseWorking.js' },
    ],
    writes: 'hands the roster as stored to the working and lays the powers it answers; the roster itself is not written, the whole roster stands as it was, and it counts nothing of it itself',
  },
  'src/domain/townEdit/houseGoods.js': {
    to: [
      { fn: 'workTown', file: 'src/domain/townEdit/houseWorking.js' },
      { fn: 'goodsUniverse', file: 'src/domain/townEdit/goodFit.js' },
    ],
    writes: 'hands the roster as stored to the working twice and writes the goods settings, never the roster; it counts nothing of the roster itself',
  },
  'src/domain/townEdit/houseWorking.js': {
    to: [
      { fn: 'generateSettlementPipeline', file: 'src/generators/generateSettlementPipeline.js' },
    ],
    writes: 'hands the roster as given to the simulator\'s own run, sets the held roster back after each step that would set it again, and writes the whole roster back unchanged; it counts nothing of it itself (`lateInstitutions` reads each house\'s source field, a name list, never its standing)',
  },
  'src/domain/townEdit/weightSeam.js': {
    to: [
      { fn: 'workTown', file: 'src/domain/townEdit/houseWorking.js' },
      { fn: 'weighTown', file: 'src/domain/townEdit/townWeight.js' },
    ],
    writes: 'hands the roster as stored to the working and the rule of weight (whose roster is the live one) and lays the result onto the record; it counts nothing of the roster itself (it counts the rule\'s own rows, `weighTown`\'s) and takes the houses the rule names out of a copy by name',
  },
});

/**
 * @param {Record<string, { to: Array<{ fn: string, file: string }>, writes: string }>} rows
 * @param {Array<{ rel: string, compliant: boolean }>} readers
 * @returns {string[]} one line per fault, empty when every HANDS ON row resolves
 */
function handsOnFailures(rows, readers) {
  const readerBy = new Map(readers.map((r) => [r.rel, r]));
  const fails = [];
  const source = (/** @type {string} */ rel) => { try { return readFileSync(join(ROOT, rel), 'utf8'); } catch { return null; } };
  /** @param {string} rel @param {string[]} chain @returns {string | null} why not, or null */
  const resolves = (rel, chain) => {
    if (chain.includes(rel)) return `a cycle (${[...chain, rel].join(' > ')})`;
    const r = readerBy.get(rel);
    if (r && (r.compliant || rel in RUIN_AGNOSTIC_EXEMPT)) return null;
    if (rel in rows) {
      for (const to of rows[rel].to) { const why = resolves(to.file, [...chain, rel]); if (why && rel.startsWith('src/domain/')) return `${to.file}: ${why}`; }
      return null;
    }
    if (!rel.startsWith('src/domain/')) return source(rel) === null ? 'no such file' : null; // OUTSIDE the walker's table: existence, export and call are checked by the caller
    return r ? 'a reader that is neither COMPLIANT, EXEMPT nor HANDS ON' : 'not in the table (it is not a reader of .institutions that this walker disposes)';
  };
  for (const [rel, row] of Object.entries(rows)) {
    const me = readerBy.get(rel);
    if (!me) fails.push(`${rel}: a HANDS ON row for a file that is not a reader`);
    else if (me.compliant || rel in RUIN_AGNOSTIC_EXEMPT) fails.push(`${rel}: a HANDS ON row for a file that is already COMPLIANT or EXEMPT`);
    if (!row.to || !row.to.length) fails.push(`${rel}: a HANDS ON row that names no function the roster is handed to`);
    if (!/whole roster|roster/.test(row.writes || '') || !/counts? (nothing|none)/.test(row.writes || '')) fails.push(`${rel}: a HANDS ON row with no clause that the file writes the whole roster back and counts nothing of it`);
    const mine = source(rel) || '';
    for (const { fn, file } of row.to || []) {
      const theirs = source(file);
      if (theirs === null) { fails.push(`${rel} > ${fn}: ${file} does not exist`); continue; }
      if (!new RegExp(`\\b${fn}\\b`).test(mine)) fails.push(`${rel} > ${fn}: the file does not call ${fn}`);
      if (!new RegExp(`export\\s+(?:async\\s+)?(?:function|const|class)\\s+${fn}\\b|export\\s*\\{[^}]*\\b${fn}\\b|export\\s+default`).test(theirs)) fails.push(`${rel} > ${fn}: ${file} does not export ${fn}`);
      const why = resolves(file, [rel]);
      if (why) fails.push(`${rel} > ${fn}: ${file} is ${why}`);
    }
  }
  return fails;
}

describe('ruin-filter roster ratchet (structural-prevention Pattern 2)', () => {
  const readers = discoverReaders();

  test('the scan finds roster readers (non-vacuous)', () => {
    expect(readers.length).toBeGreaterThan(40);
  });

  const handsOnBad = handsOnFailures(RUIN_HANDS_ON, readers);

  test('every `.institutions` reader is COMPLIANT, EXEMPT or HANDS ON (a HANDS ON row only while its chain resolves)', () => {
    const violations = [];
    for (const { rel, compliant } of readers) {
      if (compliant) continue;
      if (rel in RUIN_AGNOSTIC_EXEMPT) continue;
      if (rel in RUIN_HANDS_ON && !handsOnBad.some((l) => l.startsWith(`${rel}`))) continue;
      if (UNDISPOSITIONED_RUIN_READERS.includes(rel)) continue;
      violations.push(
        `${rel}: reads the raw .institutions roster but neither routes through the ruin filter `
        + `nor is exempted.\n  If it aggregates institutions as LIVE providers, route it through `
        + `liveInstitutions()/isLiveInstitution() (src/domain/institutions/institutionRoster.js).\n`
        + `  If it is ruin-agnostic (display/mutation/name-lookup/existence/…), add it to `
        + `RUIN_AGNOSTIC_EXEMPT in this file with a reason. Never delete the guard to pass.`,
      );
    }
    expect(violations).toEqual([]);
  });

  test('every HANDS ON row resolves: each function it names is called, exported, and in a file that is COMPLIANT, EXEMPT or itself resolving', () => {
    expect(handsOnBad).toEqual([]);
  });

  test('⛔ the HANDS ON kind is checked, not a label: a plant turns each of its checks red', () => {
    const real = RUIN_HANDS_ON['src/domain/townEdit/houseGoods.js'];
    const plant = (/** @type {object} */ row) => handsOnFailures({ ...RUIN_HANDS_ON, 'src/domain/townEdit/houseGoods.js': { ...real, ...row } }, readers);
    // a row pointed at a file that is not in the table
    expect(plant({ to: [{ fn: 'nameOf', file: 'src/domain/rulingPower.js' }] }).join('\n')).toMatch(/not in the table/);
    // a row that names no function
    expect(plant({ to: [] }).join('\n')).toMatch(/names no function/);
    // a function the named file does not export
    expect(plant({ to: [{ fn: 'workTownTwo', file: 'src/domain/townEdit/houseWorking.js' }] }).join('\n')).toMatch(/does not (export|call)/);
    // a row without its clause
    expect(plant({ writes: 'nothing is said' }).join('\n')).toMatch(/no clause/);
    // a row for a file that is already disposed
    expect(handsOnFailures({ 'src/domain/townEdit/goodFit.js': real }, readers).join('\n')).toMatch(/already COMPLIANT or EXEMPT/);
  });

  test('⛔ quarantine honesty: the undispositioned list is EXACT — an un-banked shrink reds too', () => {
    // The quarantine is audited in BOTH directions, which is what stops it becoming a
    // second, softer allowlist:
    //   • a row that no longer reads .institutions, or now routes through the ruin
    //     filter, or has since been given a real exemption, is a WIN — and it reds here
    //     until it is banked, because a quarantine that silently keeps stale rows drifts
    //     upward in effect (its ceiling stops meaning anything) exactly like the census
    //     row this list replaced;
    //   • a NEW undispositioned reader never reaches this list at all — it reds in the
    //     COMPLIANT-or-EXEMPT arm above, which is the whole point of moving the debt here.
    const readerByRel = new Map(readers.map((r) => [r.rel, r]));
    const stale = [];
    for (const rel of UNDISPOSITIONED_RUIN_READERS) {
      const r = readerByRel.get(rel);
      if (!r) stale.push(`${rel}: no longer reads .institutions (moved/renamed/cleaned) — delete its quarantine row`);
      else if (r.compliant) stale.push(`${rel}: now routes through the ruin filter — delete its quarantine row (bank the win)`);
      else if (rel in RUIN_AGNOSTIC_EXEMPT) {
        stale.push(`${rel}: now carries a real exemption — delete its quarantine row (a file is one or the other, never both)`);
      }
    }
    expect(stale).toEqual([]);
    // anchored: the exactness assertion above proves the list was walked against the
    // live scan, so the non-emptiness pin below is a floor on a REAL population.
    expect(
      UNDISPOSITIONED_RUIN_READERS.length,
      'the quarantine emptied — if that is real, delete it and this arm together; if it is not, the walker stopped discovering readers',
    ).toBeGreaterThan(0);
  });

  test('the scan reads CODE — a `.institutions` in a comment or a quoted string never enrols', () => {
    // Synthetic half: the blanker's contract, stated on bytes this file owns. Without
    // this half the live half below could pass over a scan that simply broke.
    const prose = codeOnly('// settlement.institutions is discussed here\nconst x = 1;\n');
    const quoted = codeOnly("const t = { receiptField: 'a.institutions.b' };\n");
    expect(READER_RE.test(prose)).toBe(false);
    expect(READER_RE.test(quoted)).toBe(false);
    // Live half: the two real files this cure removed, proved absent from the live scan.
    const rels = readers.map((r) => r.rel);
    // The synthetic half above proves the blanker is what excludes these two, and the exact
    // population leg below proves the scan still discovered the whole corpus, so neither
    // absence can be the vacuous kind where the scan simply found nothing.
    // anchored: paired with the synthetic blanker proof above and the exact count below
    expect(rels).not.toContain('src/domain/certification/couplingRegistryWar.js');
    // anchored: same pairing — blanker proved live above, population proved exact below
    expect(rels).not.toContain('src/domain/display/parityContract.js');
    // …and the scan is still measuring the whole real population. This third leg is not
    // decorative: without it a scan that broke entirely would satisfy both absences above,
    // and a scan reverted to RAW bytes would satisfy neither but for the wrong reason.
    // ⛔ EXACT, and shrink-or-grow both mean re-measure: a new `.institutions` reader in
    // src/domain moves this figure, and the cure is to route it through the accessor or
    // disposition it — never to nudge this number.
    // RE-MEASURED 2026-08-23 BY MF-UC0: 89 → 90. ONE new reader, src/domain/undercity/
    // strataExistence.js, DISPOSITIONED above as an existence-gate exemption (§311.3); read
    // from this arm's own failure message ("expected 90 to be 89"), never computed.
    // RE-MEASURED 2026-08-23 BY MF-UC1: 90 → 91. ONE new reader, src/domain/undercity/
    // sewerDerivation.js, and it is COMPLIANT rather than exempt — it imports the accessor and
    // routes its CIVIC-CAPACITY count through `liveInstitutions` (a burnt-out hall is not civic
    // capacity this year, the crediting class this walker exists for). Its OTHER roster read is
    // deliberately ruin-BLIND and is not a new disposition: it delegates to MF-UC0's own
    // `sanitationRosterOf`, the read exempted two screens above, because §441.1's one-truth rule
    // forbids the ladder and the existence gate disagreeing about whether the sewer institution
    // exists, and §311.3's "dug is forever" makes a flattened works NEGLECTED drains, not un-dug
    // ones. Both dispositions are stated in the leaf's own header, so the file-granular
    // compliance this walker documents as an accepted gap is not being used to hide one.
    // Read from this arm's own failure message ("expected 91 to be 90"), never computed.
    // RE-MEASURED 2026-08-23 BY MF-UC2: 91 → 92. ONE new reader, src/domain/undercity/
    // monotoneComponents.js, and it is COMPLIANT rather than exempt — it imports
    // `isLiveInstitution` and consults it on EVERY institution-anchored row. Its disposition is
    // the third this train has taken and the only one of its kind: the ruin state is neither
    // filtered away nor ignored, it is READ AND TYPED, landing on the row as `abandoned`. A
    // MONOTONE component may not be erased by its institution's ruin (§311.3, "dug is forever":
    // a burnt-out church's crypt is a fossil, not an absence), so filtering would delete dug
    // space; but crediting a flattened building with a growing excavation would be this walker's
    // own defect class, so the row stops growing and says why. The disposition is stated in the
    // leaf's own header. Read from this arm's own failure message ("expected 92 to be 91").
    // RE-MEASURED 2026-09-04 BY LANE DESKCURE: 92 → 93. ONE new reader,
    // src/domain/display/stateProse/defenseStateProse.js, arriving with the DESK consist, and it
    // is EXEMPT rather than compliant because it reads `defenseProfile.institutions` — the
    // precomputed defense buckets — and never `settlement.institutions`. That is not a fresh
    // judgment: defenseDisplay.js, institutionProfile.js and threatAssessment.js are all
    // exempted above for reading the SAME facet, so this is the fourth instance of a settled
    // shape rather than a new exception.
    // RE-MEASURED 2026-09-04 BY LANE DESK-DEFENSE: 93 → 92, A SHRINK, and the paragraph above
    // is the reason it was possible. That lane went and measured the producer this walker
    // could not reach, and the answer was worse than "ruin-blind":
    //   • The desk's grader was `v === true || (typeof v === 'number' && v > 0)` while the
    //     producer writes ARRAYS, so a walled, garrisoned town and an empty field produced
    //     byte-identical prose. The read was DEAD, which is the only reason the ruin-blindness
    //     underneath it had never surfaced.
    //   • And the buckets could not have been filtered anyway. `generateDefenseProfile` has one
    //     caller (steps/assembleSettlement.js), so `defenseProfile.institutions` is a
    //     generation-time SNAPSHOT, and every ruin path REPLACES its roster row immutably
    //     (`{ ...inst, status: 'ruined', _worldPulseInactive: true }`) — the buckets keep the
    //     pre-ruin objects by reference and the stamp never reaches them.
    // ⇒ The cure was not a filter in the producer but a live re-derivation at the crediting
    // read: src/domain/institutions/defenseInstitutionBuckets.js now owns the ONE keyword
    // table (the generator delegates to it, byte-identical output) and exposes
    // `standingDefenseForces`, which partitions `liveInstitutions(settlement)`. The desk reads
    // that, drops out of this discovery set, and its exempt row is deleted above.
    // ⚠ The three OTHER bucket readers (defenseDisplay, institutionProfile, threatAssessment)
    // stay exempt AND stay on the stale snapshot. That is correct for a display of what the
    // town built, and it is a REPORTED gap rather than an absorbed one: none of them may be
    // used to answer "what can this town field today".
    // Read from this arm's own failure message ("expected 92 to be 93"), never computed.
    // ⚠ WHERE THE RUIN QUESTION ACTUALLY LIVES, written down rather than laundered into this
    // exemption: the buckets are built by `getDefenseInstitutions` in
    // src/generators/defenseGenerator.js, which partitions the roster by NAME KEYWORD ONLY and
    // consults no ruin status — so a flattened citadel still lands in the `walls` bucket. That
    // producer sits in src/generators/, OUTSIDE this walker's src/domain scan root, so no arm
    // here can reach it. Exempting the desk is the right layer; the producer is a separate act
    // and is reported, not silently absorbed.
    // ⭐ 93 → 94 with W-SEAT D10's `irregularForce.js`, exempted above on the facet-scalar
    // shape attrition.js and warDeployment.js already hold. The census GROWS because the
    // discovery set is every `.institutions` reader in src/domain, exempt ones included —
    // that is the arm's purpose (a reader that vanished from the set is as much a finding as
    // one that arrived), so this is a re-measurement and not a ceiling raise.
    // ⭐ COMPOSED AT §900 (Fable chair): DESK-DEFENSE's 93 → 92 (the desk left the discovery set) and
    // SEAT-78's 93 → 94 (+1 irregularForce.js, exempted above) meet here: 92 + 1 = 93, and the arm was RUN at the
    // composed tip to read the figure from its own failure message rather than trust the arithmetic.
    // ⭐ UNMOVED AT SEAM car 5b, and the reason is worth the line: `holderTable.js` asks the
    // roster whether an institution of this town keeps a record, and its FIRST cut read
    // `settlement.institutions` raw and enrolled here as a 94th non-compliant reader. It routes
    // through `liveInstitutions` now — for the roster AND for the service rows, because a
    // calamity-ruined records office keeps no record — so it never names `.institutions` at all
    // and the discovery set is the same 93. The gate found the defect before the census did.
    // ⭐ 93 → 94 WITH EM-A2b v7's `src/domain/edit/pools.js`, exempted above on the
    // name-lookup/affordance shape (the `npc.role` pool reads the record's own roster as a
    // DM selection list and credits nothing). Read from this arm's own failure message
    // ("expected 94 to be 93"), never computed: a re-measurement, not a ceiling raise.
    // ⭐ 94 → 95 WITH EM-C3's `src/domain/edit/guardRules.js`, and it takes NO exempt row: the
    // prerequisite rule judges a decree against the STANDING roster, so the leaf reads
    // `.institutions` through `liveInstitutions()` and enrols here COMPLIANT. A decree must not
    // rest on a ruin — a calamity-flattened wall cannot satisfy a citadel's gate — which is this
    // walker's own class arriving as a guard rather than as a defect. Read from this arm's own
    // failure message ("expected 95 to be 94"), never computed: a re-measurement, not a raise.
    // ⭐ 95 → 96 WITH BUILD-W2-SEARCH's `src/domain/dossier/dossierSearch.js`, COMPLIANT and with
    // no exempt row: the dossier search lists every house the Institutions tab lists (display),
    // and reads `isLiveInstitution` so a ruin ranks under every live house, shown but never
    // credited with function. Read from this arm's own failure message ("expected 96 to be 95").
    // RE-MEASURED 2026-10-31 BY THE CHAIR (W2-VEIL-A landing): 96 → 97. ONE new reader,
    // src/domain/display/galleryVeil.js, DISPOSITIONED above as a mutation exemption (X-21e);
    // read from this arm's own failure message ("expected 97 to be 96"), never computed.
    // RE-MEASURED 2026-11-03 BY LANE DEFENSE: 97 → 96, A SHRINK. threatAssessment.js left the
    // discovery set when its rows moved onto defenseFacts (the live roster); its exempt row is
    // deleted above. Read from this arm's own failure message ("expected 96 to be 97").
    // RE-MEASURED 2026-11-03 BY LANE WIRING-2: 96 → 97. ONE new reader,
    // src/domain/coherence/hookTruth.js (the HOOKS lane's truth leaf, composed after DEFENSE's
    // shrink; HOOKS measured it as 97 → 98 on its own base). Since WIRING-2 its facts come from
    // defenseFactsOf, so it is EXEMPT above as an existence gate rather than compliant. Read
    // from this arm's own failure message ("expected 97 to be 96"), never computed.
    // RE-MEASURED 2026-11-04 BY LANE CRISIS-3 (unit 1): 97 → 98. ONE new reader,
    // src/domain/crisis/crisisCast.js (the crisis car, CRISIS-1), and it is COMPLIANT: its lever
    // read (`deriveLevers`, which `leverCandidates` also reads) now takes `liveInstitutions()`, so
    // a closed granary is never a famine's lever; its defender house fallback (`defenderCandidates`,
    // unit 1b) reads the same door, so a closed garrison defends nothing. Its one OTHER roster
    // read stays raw on purpose and is stated, not laundered by the file-granular compliance
    // documented above: `effectiveCastOf` resolves a DM-named house by name (name-lookup).
    // Read from this arm's own failure message ("expected 98 to be 97"), never computed.
    // RE-MEASURED 2026-11-06 BY LANDING-7 A: 98 → 99. ONE new reader,
    // src/domain/coherence/readerBattery.js, born in lane READER-INSTRUMENTS (c84e9377f) and
    // composed at cf7c6956f; EXEMPT above as an existence-gate/name-lookup instrument. Read from
    // this arm's own failure message ("expected 99 to be 98"), never computed.
    // RE-MEASURED 2026-11-07 BY LANDING-R2 seat E: 99 → 103. FOUR new readers, the pool census's,
    // measured by this file's own scan at rung 1's final tree (1bff51c6d, 99) and at the R2 tip
    // (104654b43, 103): src/domain/facts/market.js (census-1 wave 0 fact 5, 1e37144fc) and
    // src/domain/display/stateProse/generalStateProse.js (census-1b unit A (d), 427f7b112), both
    // COMPLIANT (isLiveInstitution / the market fact); src/domain/facts/factsOf.js (census-1c unit 2,
    // fbba809db) and src/domain/display/validationOnPage.js (reader-r1 unit 2, d3b9280f6), both
    // EXEMPT above with their reasons. The arm's own failure message: "expected 103 to be 99".
    // PEOPLE-5B (2026-11-07, M-7): 99 -> 100, settlementMigrations.js :: migrateV1toV2's roster-name read (EXEMPT above).
    // PEOPLE-6 LINKS (2026-11-07): 100 -> 101, src/domain/people/cardDoor.js :: cardInstitutionDoorOf's roster-name read (EXEMPT above).
    // FIX-PUBLIC-VEIL (2026-11-07): 101 -> 102, src/domain/people/cardVeil.js :: veiledOfInstitution's roster-name read (EXEMPT above).
    // MERGE-CAR (2026-11-08): 99 + 4 (the pool census's readers, LANDING-R2 above) + 2 (PEOPLE-5B, PEOPLE-6 LINKS) = 105, measured
    // by this file's own scan at the merged tip; both sides' readers composed, no new one.
    // MERGE-WAVE at the FIX-PUBLIC-VEIL merge (2026-11-08): 105 + 1 (cardVeil.js :: veiledOfInstitution, above) + 1 (W1 ECO's
    // economyStateProse.js :: hiddenHouseRow, 725b62eb5, made compliant in the cause commit after this merge) = 107, measured.
    // MERGE-CAR (2026-11-08): 99 + 4 (the pool census's readers, LANDING-R2 above) + 2 (PEOPLE-5B, PEOPLE-6 LINKS) = 105, measured
    // by this file's own scan at the merged tip; both sides' readers composed, no new one.
    // FIX-PUBLIC-VEIL (2026-11-07): 101 -> 102, src/domain/people/cardVeil.js :: veiledOfInstitution's roster-name read (EXEMPT above).
    // ALLEGIANCE-CAR1 (2026-11-08, the veil merged over MERGE-CAR): 105 + 1 (cardVeil.js, EXEMPT) = 106, measured by this file's own scan.
    // ALLEGIANCE-CAR1 (2026-11-08): 106 -> 107, src/domain/people/allegiance.js (the deal's criminal-house read, EXEMPT above), measured by this file's own scan.
    // MERGE-TRAIN at the ALLEGIANCE-CAR1 merge (2026-11-09): the integration side's 107 (cardVeil.js + hiddenHouseRow) + car 1's
    // allegiance.js (EXEMPT; the lane's 107 counted cardVeil.js once with it) = 108, measured by this file's own scan at the merged tip.
    // STYLE-2-MERGE at the SW-B2 merge (2026-11-09): 108 -> 109, src/domain/summary/settlementQuickGuide.js :: scopeAgainstRecord's
    // roster read (SW-B2's 966709f9c, A·O2: the identity line reads the institutions), COMPLIANT (liveInstitutions), measured by this file's own scan.
    // COHERENCE-POWERS (2026-11-12): 109 -> 110, src/domain/dossier/seatHolder.js :: seatHouseFaceOf's roster-name read (EXEMPT above:
    // the seat's house where a house leads is faced by the dual-hat leader), measured by this file's own scan.
    // TAIL-TIES-10 (2026-11-15, T29 (3)): 110 -> 111, src/domain/facts/criminalStructureKey.js :: criminalStructureKeyOf's roster-name read
    // (EXEMPT above; moved verbatim out of defenseDisplay.js, which stays a reader), measured by this file's own scan.
    // BAR4-HOUSES (2026-11-16, the chair's ruling FW1): 111 -> 112, src/domain/foodways.js :: tilledOneFrame's roster read (the
    // one-source foodways frame against the subsistence holdings), COMPLIANT (liveInstitutions), measured by this file's own scan.
    // BAR5-FOOD (2026-11-16, L3.foodLineStopped): 112 -> 113, src/domain/facts/catchStopped.js :: catchStoppedBySiege's roster read (the
    // fish trade's houses the siege stops), COMPLIANT (liveInstitutions), measured by this file's own scan.
    // CLOSE-DOORS-1B (2026-11-18, the close of 2026-11-18): 113 -> 115, read from this arm's own failure message ("expected 115
    // to be 113") at the frozen tree 70e557d5b: src/domain/display/impairedListShown.js :: impairedListMarked's roster-name read
    // (BAR7-CARDS, JOIN-17 points 20 and 25; EXEMPT above, ruled by the chair after the landing at a44495b59) and
    // src/domain/facts/sovereign.js :: liveNamesOf's roster read (BAR6-HOUSES, JOIN-17 point 2), COMPLIANT (a local
    // `_worldPulseInactive` standing guard). The arm "every reader is COMPLIANT or EXEMPT" is green on both.
    // DAILY-2 B1b C3 (2026-11-20, LINES-1 § gathering_places): 115 -> 114, src/domain/dailyLife.js no longer reads
    // `.institutions` (its gathering lines name houses from `liveInstitutions`, the ruin filter); its EXEMPT row is deleted.
    // SURVEY S-A-2 (2026-11-28, lane/survey-final-wip-2026-11-28): 114 -> 115, src/domain/display/printRecord.js :: printRecordOf's roster
    // copy (EXEMPT above: the whole-document surfaces' record, every house kept), measured by this file's own scan.
    // SURVEY S-A-5 (2026-11-28, lane/survey-final-wip-2026-11-28): 115 -> 116, src/domain/display/institutionDescShown.js ::
    // editedDescsOf's identity count over the roster (EXEMPT above: a name lookup), read from this arm's own failure message.
    // SURVEY S-D-Y1 (2026-11-28): 116 -> 117, src/domain/display/verySafeLineShown.js, COMPLIANT (the owner's houses through
    // `liveInstitutions`, the reader's through the floor), read from this arm's own failure message.
    // SURVEY S-D-Y1-b (2026-11-28): 117 -> 116, verySafeLineShown.js no longer reads `.institutions` (the reader's sentence
    // reads no house; the owner's houses come through `liveInstitutions`), read from this arm's own failure message.
    // POINT 124 K2 (RENAME-BUILD, the chair's ruling K2-2, 2026-11-28): 114 -> 115, src/domain/townRename.js ::
    // otherNamesOf's roster-name read (the rename's name shields), EXEMPT above (name-lookup), measured by this file's own scan.
    // (At the join with SURVEY-FINAL's printRecord row, also 114 -> 115, the count is 116 with both rows: the chair's note.)
    // SURVEY JOIN (2026-11-29, the twelfth chair's word): the survey's rows and point 124's row composed, the count re-measured by
    // this file's own scan on the join.
    // THE CLOSE (2026-12-02, master's ledger-leak cure merged into the line): master's one new reader
    // (src/domain/display/publicSafe.js :: carryCanonicalWords, LL-5, EXEMPT above as a name-lookup; master
    // counted it 99 -> 100) joins the line's 117, measured by this file's own scan on the merged tree.
    // CLOSE 2's JOIN-1 (2026-12-05, the fifteenth chair's four cure branches merged): 118 -> 119, PDF-CURE AR-14b's
    // src/domain/display/chainHouses.js (a chain does not run through an abandoned house), COMPLIANT (liveInstitutions),
    // measured by this file's own scan on the joined tree (the 118 at 1c6a7ec6f plus that one, no other).
    // THE FOURTH JOIN's player-files merge (2026-12-06, 60f05058d1; lane JOIN-DEBTS, by the sixteenth chair's ruling): 119 -> 120,
    // src/domain/display/playersFeedAtRest.js :: playersFeedAtRest's roster read (housesOf: the owner's houses, ruined or standing,
    // for the withholding lookup), EXEMPT above (its row came with the lane at 4715add8d; the lane's base was already red on this
    // pin, so its own gate could not see the move). Read from this arm's own failure message ("expected 120 to be 119").
    // JOIN CURES 2 (2026-12-13, the nineteenth chair's N-96 (c), SIGNED): 120 -> 121, src/domain/supply/supplyTownInputs.js (the
    // supply account's adapter, through the trunk at the fifth join), EXEMPT above (birth seam only). Read from this arm's own
    // failure at the join's tip ("expected 121 to be 120").
    // PEOPLE VOICES 5, unit 4 (2026-12-14, N-96 (a), SIGNED BY THE SEAT): 121 -> 122, src/domain/rumors/townRumors.js (the town's
    // rumors, joined at merge 21), COMPLIANT (liveInstitutions for every house a rumor names; its limits read the whole roster);
    // src/domain/rumors/rumorWords.js no longer reads the raw roster. Read from this arm's own failure ("expected 122 to be 121").
    // CURES AFTER 20 (2026-12-20, SIGNED BY THE SEAT, N-96 (a); the chair reads): 122 -> 139, the seventeen files the town merge
    // (9ba59548ee64) brought under src/domain/townEdit (each a reader of the raw roster): addPerson, goodFit, houseAdd, houseCrisis,
    // houseGoods, houseRemove, houseWorking, importFit, institutionAbsorbs, institutionChoices, institutionFit, personAttribute,
    // removePerson, townWeight, tradeGoodsHeld, weightSeam, weightWorking. Read from this arm's own failure ("expected 139 to be 122").
    // TOWN SECOND 5, unit 4 (2026-12-20, N-96 (a), SIGNED BY THE SEAT): 139 -> 140, src/domain/townEdit/backsFeed.js (the feed),
    // COMPLIANT (isLiveInstitution for every house it weighs). Read from this arm's own failure ("expected 140 to be 139").
    // LINKS 2 (2026-12-22): institutionProfile.js left and its lookup by name stands in houseByName.js: 140 holds.
    // LOOKS (row 1452, 2026-12-22): 140 -> 141, src/domain/display/criminalHouseNameShown.js (EXEMPT, name-lookup).
    // THE ONE GROUND (2026-12-22): 141 -> 146, the five readers named under THE ONE GROUND above (addedSinceNarration, foldSeat,
    // readerFace, goneWords, namesStanding), EXEMPT; a sixth, townEdit/rulerChoose.js, was cured: it asks `liveInstitutions` now
    // which house a new ruler comes from. Read from this arm's own failure ("expected 146 to be 141").
    // DIAL 4 (2026-12-23): 146 -> 150, read from this arm's own failure ("expected 150 to be 146"): editKit/namesPrinted.js (bb5ba13db, EXEMPT above,
    // a name-lookup), townEdit/pushedPowers.js (81215189b, COMPLIANT), seat/crisisMovesUnsaid.js (b077d8c03, EXEMPT above) and institutions/houseBonds.js (81215189b), which reads the raw
    // roster and is neither: it is NOT exempted here, the arm above stays red on it until its read goes through the ruin filter.
    // DIAL 2 (2026-12-23, the chair's cure b): 150 -> 149, houseBonds.js reads no raw roster now, it asks liveInstitutions. Read from this arm's own failure ("expected 149 to be 150").
    // THE THIRD PASS OF THE WORDS (2026-12-24): 149 -> 150, src/domain/display/tensionDescriptionShown.js (EXEMPT above, a name-lookup).
    // PLACE (2026-12-24): 150 -> 152, townEdit/placeChange.js and townEdit/placeWords.js (EXEMPT above, mutations).
    // THE ACCOUNT OF GOODS (2026-12-24): 152 -> 153, seat/pricedHousesHere.js (EXEMPT above). supply/goodsTownInputs.js, supply/settlePrices.js and
    // supply/supplyMarks.js read no raw roster: each asks liveInstitutions. Read from this arm's own failure.
    // RANKS (2026-12-24): 153 -> 154, townEdit/placesAnew.js (EXEMPT above).
    // THE ORDERS OF 2026-12-24 AND 2026-12-25: 154 -> 161, seven readers: chainsOnPage, houseKept, houseLinesAnew, makersNames and crisisCastsAnew (EXEMPT
    // above), choiceWeighed and crisisWeighed (HANDS ON above). Read from this arm's own failure ("expected 161 to be 154").
    // ROUND 2, trade (2026-12-25): 161 -> 162, display/incomesToday.js, which reads its houses through the accessor and names the list as a part it is told from
    // THE MAKER'S SIGNATURE (2026-12-26): 162 -> 163, editKit/wordsCompared.js, which reads the houses' names
    expect(readers.length).toBe(163);
  });

  test('exempt honesty: every exempt entry still reads .institutions and is not already compliant', () => {
    const readerByRel = new Map(readers.map((r) => [r.rel, r]));
    const stale = [];
    for (const rel of Object.keys(RUIN_AGNOSTIC_EXEMPT)) {
      const r = readerByRel.get(rel);
      if (!r) stale.push(`${rel}: no longer reads .institutions (moved/renamed/cleaned) — delete its exempt row`);
      else if (r.compliant) stale.push(`${rel}: now routes through the ruin filter — delete its exempt row (the win is banked)`);
    }
    expect(stale).toEqual([]);
  });
});
