// src/domain/edit/recordRegister.js — PURE FROZEN DATA. No branch, no function, no import.
// Every row is a MEASUREMENT over the golden corpus and the save path, re-measured at promotion;
// the walker holds this file equal to the corpus in BOTH directions.
// ⛔ NO src/generators/** MODULE MAY IMPORT THIS FILE (§5.4).
// ⛔ PATH SPELLING: collapsed. `[]` means "at every index"; `npcs[].memberships` is the
//    collection, `npcs[].memberships[]` the entry. The merge's keyed arm passes exactly this
//    spelling to an entry node, which is how a PER-ENTRY group is matched with no new machinery.

export const RECORD_CLASS_NAMES = Object.freeze([
  'HELD', 'WORLD', 'CONSTANT', 'READING', 'MIRROR', 'RECEIPT', 'HISTORY', 'AUTHORED',
]);

/** Every top-level key a record can carry — generated, saved, or the editor's. */
export const RECORD_CLASSES = Object.freeze({
  // HELD (6) — the record's first-hand entity facts. Never re-derived.
  // PEOPLE-5B (2026-11-07, M-7): `factions` (the NPC grouping) LEFT — the powers
  // (`powerStructure.factions`) are the only faction roster of a v2 record.
  institutions: 'HELD', npcs: 'HELD', relationships: 'HELD',
  conflicts: 'HELD', powerStructure: 'HELD', name: 'HELD',
  // WORLD (3) — the input itself; the merge takes R1's.
  config: 'WORLD', _config: 'WORLD', _seed: 'WORLD',
  // CONSTANT (4)
  id: 'CONSTANT', generatorVersion: 'CONSTANT', schemaVersion: 'CONSTANT',
  simulationVersion: 'CONSTANT',
  // READING (26, `townPlaces` since 2026-12-24: what the ties were made as and what the unity of a power's people moved, RANKS) — everything the seam does not hold; merged three-way, never recomputed.
  activeConditions: 'READING', arrivalScene: 'READING', availableServices: 'READING',
  coherenceNotes: 'READING', culturalIdentity: 'READING', culturalNotes: 'READING',
  defenseProfile: 'READING', economicState: 'READING', economicViability: 'READING',
  generationCoherenceReceipt: 'READING', history: 'READING', isolationSupport: 'READING',
  neighborRelationship: 'READING', population: 'READING', pressureSentence: 'READING',
  prominentRelationship: 'READING', resourceAnalysis: 'READING', settlementReason: 'READING',
  simulationTrace: 'READING', spatialLayout: 'READING', stress: 'READING', stressors: 'READING', townPlaces: 'READING',
  structuralSuggestions: 'READING', structuralViolations: 'READING', tier: 'READING',
  // AUTHORED (2 live) — the DM's and the clerk's words, untouched BY CLASS.
  userCanon: 'AUTHORED', aiOverlays: 'AUTHORED',
  // SAVED-ONLY (7) — generation produces none of these; see SAVED_ONLY_KEYS.
  neighbourNetwork: 'HELD', interSettlementRelationships: 'HELD',
  crossSettlementConflicts: 'HELD', populationHistory: 'HISTORY',
  // ⭐ NOTE-14: EM-E4's standing peace offers, keyed by the counterparty that made each. HELD
  //    with its three cross-settlement neighbours above and for their reason: it is a
  //    first-hand relational fact the simulation states and generation never re-derives.
  peaceOffers: 'HELD',
  // PEOPLE-5B (2026-11-07, M-7): what the v1 -> v2 save migration could not map (a `secondaryAffiliation`
  // naming no power, a grouping entry naming no power) — written ONCE by settlementMigrations.js ::
  // migrateV1toV2 so nothing the save carried is dropped silently. Lived history: never re-derived.
  migrationReports: 'HISTORY',
  // THE EDITOR'S (2) — SAVED-ONLY since the editor landed its writers; see SAVED_ONLY_KEYS.
  dmLayer: 'AUTHORED', decrees: 'AUTHORED',
});

/** The 41 a generated record can carry (`townPlaces` only where a tie moved or a power's figure did). Arm A1 asserts this set exactly against the corpus.
 *  PEOPLE-5B (M-7): 41 -> 40, `factions` left (the grouping leaves the record). */
export const GENERATED_KEYS = Object.freeze([
  '_config', '_seed', 'activeConditions', 'aiOverlays', 'arrivalScene', 'availableServices',
  'coherenceNotes', 'conflicts', 'config', 'culturalIdentity', 'culturalNotes', 'defenseProfile',
  'economicState', 'economicViability', 'generationCoherenceReceipt',
  'generatorVersion', 'history', 'id', 'institutions', 'isolationSupport', 'name',
  'neighborRelationship', 'npcs', 'population', 'powerStructure', 'pressureSentence',
  'prominentRelationship', 'relationships', 'resourceAnalysis', 'schemaVersion',
  'settlementReason', 'simulationTrace', 'simulationVersion', 'spatialLayout', 'stress',
  'stressors', 'structuralSuggestions', 'structuralViolations', 'tier', 'townPlaces', 'userCanon',
]);
/** Written only by the save path, the campaign, the pulse or the EDITOR — never by generation.
 *  ⭐ THE EDITOR'S TWO JOINED THIS CLASS AT THE OBSERVED-SHAPE REGISTER'S SCHEMA-23 RUNG, which
 *  is where the claim is PROVED rather than merely asserted: that rung's gate 0 re-reads each
 *  named writer out of the scanned tree on every scan, so a key listed here whose writer is
 *  deleted or renamed reds the register instead of leaving a stale row. Their writers are no
 *  longer named in this sentence — they are DATA, in `SAVED_KEY_WRITERS` below, so that the
 *  claim is re-derived from source by an arm rather than believed from a comment (U62).
 *  The other four keep the writers they always had (the save path's neighbour back-link, the
 *  link/undo/import paths, and the campaign's population history). `peaceOffers` joined at
 *  NOTE-14 through the same door and carries its writers in that same table. */
export const SAVED_ONLY_KEYS = Object.freeze([
  'neighbourNetwork', 'interSettlementRelationships', 'crossSettlementConflicts', 'populationHistory',
  'dmLayer', 'decrees', 'peaceOffers', 'migrationReports',
]);

/**
 * ⭐ EVERY WRITER OF THE SAVED-ONLY KEYS THAT HAVE ONE, BY FILE AND BY SYMBOL — U62, and the row
 * it closes said this register "names ONE writer per save-time key" while the tree carried more.
 * A claim about who writes a key is exactly the kind that rots between landings: EM-E8 added a
 * whole-record write of `dmLayer` at the roster tick, EM-E1's rewind added three `decrees`
 * writes on the undo path, and EM-C1b's per-save resolution added a fourth in the pulse's own
 * hook — none of which a prose sentence naming two sites could notice.
 *
 * ⛔ THE ROW IS NOT THE PROOF; THE ARM IS. `tests/lint/heldKeyWriterCensus.walker.test.js`'s A7
 * RE-DERIVES this set out of `src/` on every run and holds it equal BOTH WAYS — a writer that
 * appears, moves symbol, moves file or retires reds by name, and a row here that resolves to no
 * site reds too. That is the promotion census's A3 idiom: a claim re-derived every run, never
 * believed. This table is therefore a MEASUREMENT of the tree, not an intention about it.
 *
 * `sites` is the number of write sites of that key inside that symbol, so the undo path's two
 * rehydration branches cannot silently collapse into one. `spelling` is the shape the arm's
 * scanner matches: `assign` is `<expr>.<key> = …`, `literal` is `<key>: …` inside an object
 * literal that rebuilds the record, and `computed` is `[<CONST>]: …` opening a property of one.
 *
 * ⚠ `reachedFromSrc` IS THE SECOND MEASUREMENT AND IT IS THE ONE THAT KEEPS THIS TABLE HONEST.
 * A declared writer is not a live one: NOTE-14's `peaceOffers` has two writers in `src/` and NO
 * `src/` caller reaches either, so no save carries the key today. `false` says exactly that, the
 * arm re-derives it from the call graph, and the day a caller lands the row reds until it is
 * told the truth. That is a different fact from `NOT_YET_WRITTEN_KEYS`, which is for a key with
 * no writer at all.
 */
export const SAVED_KEY_WRITERS = Object.freeze([
  // PEOPLE-5B (M-7): the first real save migration's report of what it could not map.
  Object.freeze({
    key: 'migrationReports', file: 'src/domain/settlementMigrations.js', symbol: 'migrateV1toV2',
    sites: 1, spelling: 'assign', reachedFromSrc: true,
  }),
  // ALLEGIANCE-CAR1 (2026-11-08): the v2 -> v3 migration (the allegiance's) reports what it could not move — its one
  // `migrationReports` write (settlementMigrations.js :: migrateV2toV3), reached through the chain's v2 -> v3 step.
  Object.freeze({
    key: 'migrationReports', file: 'src/domain/settlementMigrations.js', symbol: 'migrateV2toV3',
    sites: 1, spelling: 'assign', reachedFromSrc: true,
  }),
  Object.freeze({
    key: 'dmLayer', file: 'src/store/editSlice.js', symbol: 'applyCascadeEdit',
    sites: 1, spelling: 'assign', reachedFromSrc: true,
  }),
  Object.freeze({
    key: 'dmLayer', file: 'src/store/editSlice.js', symbol: 'applyPlainEditToDraft',
    sites: 1, spelling: 'assign', reachedFromSrc: true,
  }),
  // EM-E8's whole-record write: the roster tick re-derives the world and carries the layer onto
  // the fresh record, so the key is written on an object that is not `state.settlement` yet.
  Object.freeze({
    key: 'dmLayer', file: 'src/store/editSlice.js', symbol: 'applyRosterDecreesAtTick',
    sites: 1, spelling: 'assign', reachedFromSrc: true,
  }),
  Object.freeze({
    key: 'decrees', file: 'src/store/editSlice.js', symbol: 'commitRegistry',
    sites: 1, spelling: 'assign', reachedFromSrc: true,
  }),
  // EM-E4d unit 1 (97f18610b): a seal's click stages the act it names — the seal writer commits
  // its decree row through the registry, a second `decrees` write in editSlice.js beside
  // commitRegistry. Re-recorded at the train tip by the chair, 2026-09-23 (judgment 271's idiom).
  Object.freeze({
    key: 'decrees', file: 'src/store/editSlice.js', symbol: 'stageSealDecreeIntent',
    sites: 1, spelling: 'literal', reachedFromSrc: true,
  }),
  // EM-F3d (b5d5ca71f): the delete scrubs every edge that names the deleted save — the scrub
  // withdraws the pending rows naming the counterparty through the registry's typed verb, a
  // third `decrees` write in editSlice.js. Re-recorded at the train tip by the chair, 2026-09-23.
  Object.freeze({
    key: 'decrees', file: 'src/store/editSlice.js', symbol: 'scrubDeletedCounterparty',
    sites: 1, spelling: 'literal', reachedFromSrc: true,
  }),
  // EM-E1's rewind, three sites in one symbol: the library row, and the live view on EACH of the
  // two rehydration branches. The `sites: 3` is what keeps the pair of branches visible.
  Object.freeze({
    key: 'decrees', file: 'src/store/campaignWorldPulseDeferred.js', symbol: 'restorePulseSnapshotOnDraft',
    sites: 3, spelling: 'assign', reachedFromSrc: true,
  }),
  // EM-C1b's per-save resolution: the pulse's own hook rebuilds the save around a new registry.
  Object.freeze({
    key: 'decrees', file: 'src/domain/worldPulse/decreeHook.js', symbol: 'applyDecreesToSaves',
    sites: 1, spelling: 'literal', reachedFromSrc: true,
  }),
  // ⭐ NOTE-14's two, and they are the reason `reachedFromSrc` exists. Both stand or lift one
  // counterparty's offer by rebuilding the record around `PEACE_OFFER_KEY`, and BOTH ARE
  // UNREACHED: measured at this tip, nothing in `src/` calls either one, so the key is declared
  // and classed but no save carries it yet.
  Object.freeze({
    key: 'peaceOffers', file: 'src/domain/worldPulse/peaceTermsDrafting.js', symbol: 'withPeaceOffer',
    sites: 1, spelling: 'computed', reachedFromSrc: false,
  }),
  Object.freeze({
    key: 'peaceOffers', file: 'src/domain/worldPulse/peaceTermsDrafting.js', symbol: 'withoutPeaceOffer',
    sites: 1, spelling: 'computed', reachedFromSrc: false,
  }),
]);
/** Declared, classed SAVED-ONLY, and still written by NOTHING IN src/ — an OVERLAY on the list
 *  above rather than a class of its own, so arm A1 asserts both the partition and this subset.
 *  ⚠ `crossSettlementConflicts` is the whole of it because nothing in src/ writes the key: two
 *  readers merge it and the public allow-list names it (RelationshipsTab.jsx:59;
 *  relationshipsDeskRead.js:156), and the observed-shape register drove the identity
 *  `crossSettlementConflicts on settlement` to ZERO addresses at its schema-22 rung.
 *  ⛔ `dmLayer` and `decrees` LEFT THIS LIST AT THE SCHEMA-23 RUNG, and the distinction is the
 *  point: they are no longer declared-ahead, they are WRITTEN — by the store, one lifecycle step
 *  outside generation — which is exactly why their reads had to be admitted to that register
 *  rather than refused by it. */
export const NOT_YET_WRITTEN_KEYS = Object.freeze(['crossSettlementConflicts']);

/** Sub-paths whose class differs from their parent's. The WHOLE exception list. */
export const CLASS_EXCEPTIONS = Object.freeze({
  'powerStructure.economyInputFingerprint': 'RECEIPT',
  // PEOPLE-5B (M-7): `factions[].members[]` — the grouping's member copy, the ONLY MIRROR on an entity
  // path — LEFT with the grouping; `mergeConsequence.js :: recomputeMirrors` left with it.
  // ⭐ MEASURED, not named: the ONLY receipt sub-path that reads an input the record lacks.
  'generationCoherenceReceipt.repairs': 'HISTORY',
  // ⛔ ONE PATH, TWO DECLARATIONS, TWO DIFFERENT ACTS -- and it is in both tables on purpose.
  //    ATOMIC_COLLECTIONS governs THE MERGE: the evidence array has no sound key, so the tree
  //    merge takes it from R1 as ONE value, exactly as it always has.
  //    This MIRROR row governs THE POST-PASS: the two PROSE-COUNT rows the receipt carries
  //    (finalGraph's NPC and relationship counts, narrative's historical-event count) are a pure
  //    function of the MERGED record's own HELD rosters, RESTATED after the merge and never
  //    merged. Only the digits those two patterns capture move; no other character does.
  //    generationCoherenceReceipt.repairs stays HISTORY and is neither read nor written by it.
  'generationCoherenceReceipt.judgments[].evidence': 'MIRROR',
});

/** Collections merged BY a declared key (45). A string is one field; an array is a composite.
 *  PEOPLE-5B (M-7): 48 -> 45, the grouping's three rows left. */
export const KEYED_COLLECTIONS = Object.freeze({
  activeConditions: 'archetype',
  'availableServices.criminal': 'name',
  'availableServices.employment': 'name',
  'availableServices.entertainment': 'name',
  'availableServices.equipment': 'name',
  'availableServices.food': 'name',
  'availableServices.healing': 'name',
  'availableServices.information': 'name',
  'availableServices.legal': 'name',
  'availableServices.lodging': 'name',
  'availableServices.magic': 'name',
  'availableServices.transport': 'name',
  conflicts: Object.freeze(['parties', 'issue']),
  'defenseProfile.institutions.charter': 'name',
  'defenseProfile.institutions.garrison': 'name',
  'defenseProfile.institutions.magicDef': 'name',
  'defenseProfile.institutions.mercenary': 'name',
  'defenseProfile.institutions.militia': 'name',
  'defenseProfile.institutions.walls': 'name',
  'defenseProfile.institutions.watch': 'name',
  'economicState.activeChains': 'label',
  'economicState.institutionalServices': 'label',
  'economicState.safetyProfile.crimeTypes': 'type',
  'economicState.tradeDependencies': Object.freeze(['institution', 'resource']),
  'economicViability.dependencies': 'title',
  'economicViability.plotHooks': 'category',
  'economicViability.warnings': 'title',
  'generationCoherenceReceipt.checks': 'id',
  'generationCoherenceReceipt.judgments': 'id',
  'generationCoherenceReceipt.repairs': Object.freeze(['type', 'subject', 'action']),
  'history.currentTensions': 'type',
  'history.eventsTimeline': 'name',
  'history.historicalEvents': 'name',
  'history.legacyAnnotations': Object.freeze(['eventName', 'yearsAgo']),
  institutions: 'name',
  // the card is keyed by its id; its `institution` and its ranked `memberships` merge INSIDE the HELD card.
  // ALLEGIANCE-CAR1 (2026-11-08): so does its `allegiance` (the hidden allegiance, domain/people/allegiance.js) — ONE
  // record per card, a HELD card field the DM edits whole (the Impose / Expose events, the Power tab), never keyed.
  npcs: 'id',
  // 2026-11-07 PEOPLE-1 CAST (R-P3/R-P5): a card's powers, one entry per power its house backs, keyed by the power's name.
  'npcs[].memberships': 'power',
  'powerStructure.conflicts': Object.freeze(['parties', 'issue']),
  'powerStructure.factionRelationships': 'pair',
  // PEOPLE-4 TIES (2026-11-07; R-P7): the tie is DIRECTED, one outgoing per card, so its identity
  // is `from,to,type` (the undirected `npc1Id,npc2Id` pair is not written). Still HELD. PEOPLE-5B (M-7):
  // a v1 save's `npc1Id`/`npc2Id` pair is moved to `from`/`to` by settlementMigrations.js (v1 -> v2), never here.
  relationships: Object.freeze(['from', 'to', 'type']),
  'resourceAnalysis.exploitation.fullyExploited': 'chainKey',
  'resourceAnalysis.exploitation.partiallyExploited': 'chainKey',
  'resourceAnalysis.exploitation.unexploited': 'chainKey',
  'resourceAnalysis.exports': 'chain',
  'resourceAnalysis.resourceChains': 'chainKey',
  'resourceAnalysis.resourceConditions': 'key',
  'spatialLayout.quarters': 'name',
});

/** Collections merged AS ONE VALUE (34) — keyless, key-broken, or under a cross-entry total.
 *  2026-11-06, LANDING-7 A (re-measured over the 63-row stride at the rung-1 landing tip): NINE JOIN.
 *  ⭐ THE CRISIS CAST (rung-1 record 03, `crisis-derived-cast`) is born on BOTH `stress` and
 *  `stressors` as `cast.{roles, absent, levers, stakes}`. Each array carries a key that measured
 *  unique in every observed array (`roles`/`absent`: `role`; `levers`: `institution`; `stakes`:
 *  `factionId`), but the four are ONE JOINT ASSIGNMENT: a role is either cast in `roles` or named
 *  in `absent`, never both, so a keyed merge taking one entry from the re-derivation beside settled
 *  neighbours could cast a role and list it absent at once — the cross-entry reason, here across
 *  the four arrays. ATOMIC is also the merge's behaviour for an undeclared array (`mergeNode` takes
 *  it whole from R1), so the row names what the merge already does and moves no output.
 *  ⭐ `generationCoherenceReceipt.judgments[].findings` (the battery's findings, first observed
 *  non-empty at this tip; it was CANNOT-CATCH 2's empty path) is KEY-BROKEN: `path` repeats inside
 *  24 of 63 arrays and `evidence` inside one, so no field is a sound key — the same standing as its
 *  sibling `judgments[].evidence`.
 *  2026-12-23 (DIAL 7): TEN JOIN (24 -> 34). A place of the re-dealt corpus is born under two crises, so `stress` and
 *  `stressors` are seen as lists, each entry with its own cast. By the reason above: the casts are one joint
 *  assignment, and ATOMIC is what the merge does with an undeclared list, so no output moves. */
export const ATOMIC_COLLECTIONS = Object.freeze([
  'activeConditions[].causes',
  'config._isolationSupport.paths',
  'economicState.incomeSources',
  'economicViability.issues',
  'economicViability.suggestions',
  'generationCoherenceReceipt.authoredTensions',
  'generationCoherenceReceipt.judgments[].evidence',
  'generationCoherenceReceipt.judgments[].findings',
  'isolationSupport.paths',
  'powerStructure.factions',
  'resourceAnalysis.gaps',
  'simulationTrace',
  'simulationTrace[].causes',
  'simulationTrace[].downstreamEffects',
  'stress',
  'stress.cast.absent',
  'stress.cast.levers',
  'stress.cast.roles',
  'stress.cast.stakes',
  'stress[].cast.absent',
  'stress[].cast.levers',
  'stress[].cast.roles',
  'stress[].cast.stakes',
  'stressors',
  'stressors.cast.absent',
  'stressors.cast.levers',
  'stressors.cast.roles',
  'stressors.cast.stakes',
  'stressors[].cast.absent',
  'stressors[].cast.levers',
  'stressors[].cast.roles',
  'stressors[].cast.stakes',
  'structuralSuggestions',
  'structuralViolations',
  'townPlaces.ties', // what each tie that moved was made as (RANKS C, 2026-12-24): read with the ties it stands beside
  'townPlaces.unity', // parts of one hundred, laid together (RANKS D, 2026-12-24)
]);

/** ⭐ Why two of those fifteen are atomic DESPITE carrying a sound key (design §22.3 item 3):
 *  taking one changed entry from the re-derivation beside settled neighbours breaks the total.
 *  `mootUnder: 'HELD'` records that the merge cannot reach the second one today. */
export const CROSS_ENTRY_TOTALS = Object.freeze({
  'economicState.incomeSources': Object.freeze({ field: 'percentage', total: 100 }),
  'powerStructure.factions': Object.freeze({ field: 'power', total: 100, mootUnder: 'HELD' }),
});

/** ⚠ Rows whose longest observed array is ONE entry: the corpus cannot test uniqueness there,
 *  so the key is declared on its STABILITY and NAMED as unproven.
 *  2026-10-01, the urban band (ODQ §934.86): `generationCoherenceReceipt.repairs` JOINS (9 -> 10). Over the
 *  re-generated corpus no world carries more than one repair, so the corpus can no longer test that collection's key
 *  for uniqueness; the arm's own words are "a row that loses its multi-entry observations must JOIN it". The set is
 *  the one tests/lint/recordRegisterTotality.walker.test.js A4 measures and prints.
 *  2026-11-13, UPKEEP-CAPACITY C2 (the chair's G1): `defenseProfile.institutions.garrison` JOINS (10 -> 11). The
 *  professional city watch is the watch only, so no city of the corpus lists more than one garrison house.
 *  2026-12-23 (DIAL 7): `activeConditions` and `generationCoherenceReceipt.repairs` LEAVE: the re-dealt corpus shows
 *  lists of more than one entry of both, and their keys hold. Four lists of the casts of a place under two crises JOIN,
 *  seen at one entry alone (11 -> 13).
 *  2026-12-24 (RANKS): `townPlaces.ties` JOINS (13 -> 14), what a tie that moved was made as, seen at one entry alone. */
export const KEY_UNPROVEN_AT_LENGTH_ONE = Object.freeze([
  'activeConditions[].causes',
  'defenseProfile.institutions.charter',
  'defenseProfile.institutions.garrison',
  'defenseProfile.institutions.mercenary',
  'defenseProfile.institutions.militia',
  'defenseProfile.institutions.watch',
  'economicViability.warnings',
  'generationCoherenceReceipt.authoredTensions',
  'stress[].cast.absent',
  'stress[].cast.levers',
  'stressors[].cast.absent',
  'stressors[].cast.levers',
  'structuralSuggestions',
  'townPlaces.ties',
]);

/** ⛔ Collections a reclassification may NOT merge without first proving a key. */
export const UNMERGEABLE_COLLECTIONS = Object.freeze([
  'relationships', 'conflicts', 'powerStructure.conflicts',
]);

/** Object paths the generator derives together. `members: null` means the whole object.
 *  A root spelled `foo[]` is a PER-ENTRY group, matched at the entry node the keyed merge
 *  produces — by path equality, with no additional mechanism.
 *  ⛔ GROUPS NEVER NEST, and "nest" is measured over what a group COVERS — its root expanded
 *     by its member list, `members: null` covering the root itself — NEVER over root strings:
 *     `viability-counts` is rooted at `economicViability` and `food-balance` inside it, which
 *     is lawful precisely because the member list stops the first swallowing the second
 *     (design §22.3 item 2). Arm A6 asserts disjoint COVERED SETS. */
export const CONSISTENCY_GROUPS = Object.freeze([
  { id: 'food-security', root: 'economicState.foodSecurity', members: null },
  { id: 'food-balance', root: 'economicViability.metrics.foodBalance', members: null },
  { id: 'viability-counts', root: 'economicViability', members: Object.freeze([
    'summary', 'dependencies', 'warnings', 'plotHooks',
    'metrics.dependencyCount', 'metrics.warningCount']) },
  { id: 'isolation-support', root: 'isolationSupport', members: Object.freeze([
    'requiredCapacity', 'capacity', 'deficit', 'status']) },
  { id: 'condition-severity', root: 'activeConditions[]', members: Object.freeze([
    'severity', 'severityBand']) },
  { id: 'defense-readiness', root: 'defenseProfile.readiness', members: null },
  // ⭐ ONE FACT AT TWO PATHS (ODQ §934.47 addendum 38 ruling 1): history.age === history.founding.age
  //    in 63/63, and the merge splits it. The two-member list is required — `members: null` would
  //    swallow history's three ORDER-BEARING collections whenever the age moved.
  { id: 'history-age', root: 'history', members: Object.freeze(['age', 'founding.age']) },
  // PEOPLE-5B (2026-11-07, M-7; the chair's ruling on editCorpusRatchet A3, lane 1's hand-back): A CARD'S
  // STANDING IS ONE DERIVATION. people/castPowers.js writes a card's ranked `memberships` and its
  // `importance` band from the same rank draw (the band is read off the best rank), so a seat move that
  // re-draws one re-draws the other; merged apart they would state a rank-1 card with a minor band. The
  // shim's `factionAffiliation`/`secondaryAffiliation` are derived from `memberships` too, but they are
  // NOT members: a per-entry member must sit on every card (A6), the two are absent on a card of no
  // power, and both leave the record with the shim at the landing (M-2).
  { id: 'card-standing', root: 'npcs[]', members: Object.freeze(['memberships', 'importance']) },
]);
