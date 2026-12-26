/**
 * generationForkRegistry.js: GENERATION'S HELD AND CHOSEN FACTS, IN TWO TIERS, MEASURED.
 *
 * TIER 1 is the `(step, key)` CENSUS: every pair the pipeline's registry declares, with what
 * execution says about it. Whether the step drew for it, whether the key moved under the step's
 * perturbed stream, and whether what was produced reaches the settlement record. Every count is
 * expressed over `GENERATION_CENSUS_ROWS` rows of a declared corpus, so a verdict always
 * carries its denominator, and `GENERATION_BLIND_HALVES` says what those denominators miss.
 *
 * TIER 2 is the ten EDITABLE-ROOT FIELD rows EM-A1 joins on, keyed by `(cardShape, outputKey)`,
 * each naming the Tier-1 row that holds it and the module and symbol that writes it.
 *
 * ⛔ THIS MODULE IS PRODUCTION-UNREACHABLE AND MUST STAY SO. Nothing under `src/` imports it;
 * the only importers are the two test files that hold it equal to a fresh execution. It enters
 * no bundle closure, no worker, no edge-shared meta and no first-paint set, and acquiring a
 * production importer is a STOP, not a refactor.
 *
 * ⛔ EDITABILITY IS NOT CONDITIONED ON ENTROPY (design §14 as amended by §21.5.3). Five of the
 * ten Tier-2 rows are `computed` because the power structure consumes zero draws at generation,
 * and all ten stay editable. `origin` is recorded, never consulted as a gate, and there is no
 * `editable` field here at all: that is EM-A1's declaration to make, and a second home for it
 * would be a second truth.
 *
 * ⛔ IT IS A FROZEN LITERAL WITH NO LIFECYCLE. Nothing writes it at runtime. It is not
 * persisted, not migrated, not serialized into a save, not in the public veil, not in the
 * anonymous envelope, not forked and not in the gallery projection, so there is no undo path
 * and no regeneration path to trace. It holds no user data and no settlement data, only step
 * names, ctx key names, record paths, module paths and counts.
 *
 * ⭐ WHAT IT IS NOT. EM-R0a classes record PATHS by what the editor may do with them (HELD,
 * WORLD, CONSTANT, READING, MIRROR, RECEIPT, HISTORY, AUTHORED). This register classes
 * `(step, key)` pairs by HOW a value comes to be. The two vocabularies share no word and
 * answer different questions, so they cannot contradict each other; they meet at exactly one
 * field, `recordPath`, which is a POINTER INTO EM-R0a's domain and never a class of it. A
 * consumer that needs provenance reads this register; one that needs permission reads EM-R0a.
 */

/**
 * @typedef {object} GenerationTier1Row
 * @property {string} step a registered step name; the row key's first half
 * @property {string} key a ctx key the step provides or mutates; the row key's second half
 * @property {'provides' | 'mutates'} via how the step declares the key
 * @property {number} stepDraws corpus rows in which the STEP drew at all
 * @property {number} keyMoves corpus rows in which THIS key moved under the perturbed stream
 * @property {number} rows the denominator behind both counts; unanimous across the register
 * @property {'drawn' | 'pure' | 'label'} class DERIVED from stepDraws and keyMoves, never authored
 * @property {{ absent: number, same: number, transformed: number }} onRecord the key's FINAL value against the record
 * @property {'absent' | 'same' | 'transformed' | 'varies'} onRecordClass DERIVED from onRecord
 * @property {{ absent: number, same: number, transformed: number }} producedOnRecord the POST-STEP value against the record
 * @property {'absent' | 'same' | 'transformed' | 'varies'} producedOnRecordClass DERIVED from producedOnRecord
 * @property {string | null} recordPath where the FINAL value lands, or null exactly when onRecordClass is absent
 */

/** `Object.freeze` is shallow, so a row's two count triples are frozen by name or not at all. */
const freezeRow = (/** @type {GenerationTier1Row} */ row) => Object.freeze(Object.assign(row, { onRecord: Object.freeze(row.onRecord), producedOnRecord: Object.freeze(row.producedOnRecord) }));

// ── RE-MEASURED 2026-11-07, the people car (PEOPLE-4 TIES, R-P7): ONE row moved on the 63-row corpus —
// generatePopulation|relationships keyMoves 53 -> 0, class drawn -> pure, onRecord/producedOnRecord same -> transformed
// (63/63): the step provides `[]` under its chooser and the ties are drawn at the coherence seam on their own keyed
// family (`people-ties`, people/ties.js), so the step's key no longer moves under its stream and the record's
// ties are the seam's. The external fnv1a32 count 15 -> 16 (measured; the tie prose hashes once per tie drawn on
// the census's probe row, one tie per card). Both the arms' own printed figures.
// ── RE-MEASURED 2026-11-07, the people car (PEOPLE-1 CAST, ODQ §934.105): the cast is the roster's faces, one
// card per house on its own keyed fork, so three rows moved on the 63-row corpus — generatePopulation|relationships
// keyMoves 63 -> 53 (the ties are drawn over a cast whose names move on their own forks), corruptionPass|npcs
// stepDraws 38 -> 36 and keyMoves 19 -> 20 (the pass walks a cast of a different size). No key set changed; the
// literal is the arm's own printed output, pasted whole.
// ── RE-MEASURED 2026-10-01, the urban band (ODQ §934.86): the census literal below is the arm's own printed
// output, pasted whole. Thirteen rows moved because the institution registry rebuild changed what
// assembleInstitutions, the institution passes and the economy/population/corruption passes draw on the
// 63-row corpus; no row was added or removed and no key set changed. RE-MEASURED AGAIN at the druid rulings (2026-10-01, ODQ §934.86 addendum 2, J30–J33): one row,
// generatePopulation|conflicts keyMoves 60 -> 61, pasted from the arm's printed literal.
// RE-MEASURED AT ONE FACTION SET (GS-2, 2026-10-31, ODQ §934.101; docs/shift-records/2026-10-31-one-faction-set.json):
// three rows leave the register with the keys they declared. generatePopulation no longer provides `factions` or
// `conflicts` (assembleSettlement derives both from the FINAL roster, inside its own `settlement` row), and
// corruptionPass no longer mutates `factions` (the key is no longer in the context). 75 -> 72 pairs.
// RE-MEASURED AT THE RUNG-1 LANDING (LANDING-8, 2026-11-06, ODQ §934.105), cells pasted from the arm's printed literal,
// one cause per commit. The crisis cast writes copy-on-write (LANDING-7 lane D, 8befe5a0d): the record's `stress` is a
// copy of the entries the stress steps produced on the 54 corpus rows that cast a crisis, so the FINAL comparand of the
// four `stress` rows reads same 63 -> same 9 / transformed 54, class 'same' -> 'varies' (the produced triples unmoved).
// The food writer and its view derive the per cent from the pounds they publish (record 34: lane H's 66b1407bd,
// superseding lane D's floor bfd70d809, which alone read 41 -> 39): generateNarratives|economicViability, both triples,
// same 41 / transformed 22 -> same 42 / transformed 21.
// The pool census composed on rung 1 (LANDING-R2, 2026-11-07): generateNarratives|economicViability, both triples, same
// 42 / transformed 21 -> same 61 / transformed 2, measured by `classify()` per stage of the census lineage (from the merge
// base bf263a78d, 41 / 22): census-3g unit 5 167c95700 (the starving outlook set reworded and twinned; reached census-1b
// through the merge 3a7173151) 22 -> 9, and census-1h R-AU d035cf840 (the outlook-hook site drops a refused hook with no
// admitted twin) 9 -> 3; at the tip rung 1's record-34 row (-1) composes with them, 2. Classes unmoved ('varies' both).
/**
 * ⛔ TWO COMPARANDS, BECAUSE THEY ARE DIFFERENT CLAIMS (design §22; chair ruling Q-6).
 * `onRecord` answers whether the key's FINAL value lands on the record. `producedOnRecord`
 * answers whether the value THIS STEP produced lands on it, so a key a later producer or
 * mutator replaced reads differently in the second than in the first. Sixteen of these rows (eighteen before the urban band, 2026-10-01)
 * disagree, and the re-entry family needs the second to know, per writer, whether what that
 * step wrote is what the record holds. THERE IS NO `producedPath`, and that is a measurement:
 * over every corpus row and every register row, counting only rows where both comparands land,
 * the post-step value never lands at a different path than the final one, so one `recordPath`
 * serves both triples. `recordPath` is `null` exactly when `onRecordClass` is `'absent'`,
 * never `''`; where the landing path is not unanimous the row is `'varies'` and the census
 * arm asserts it, because a row that landed in two places while reading `'same'` would be a
 * register telling a caller a single truth it does not have.
 * @type {readonly GenerationTier1Row[]}
 */
// 2026-11-15, THE CLOSE OF THE TAIL ROUND (TAIL-CLOSE-DOORS-4; the owner's word, 2026-11-15 06:00 UTC, in the chair's chat;
// record docs/shift-records/2026-11-15-the-close-of-the-tail-round.json), RE-MEASURED, cells from the census arm's printed literal
// at the golden's tree 8c11f73ea (A3e and A4 print the same literal; it differs from this one in nine rows only: assembleInstitutions|institutions|provides, subsumptionPass|institutions|mutates, cascadePass|institutions|mutates, isolationPass|institutions|mutates, generateEconomy|economicState|provides, factionCorrelationPass|institutions|mutates, coherenceRepairPass|institutions|mutates, economyReconcilePass|economicState|provides, generateNarratives|economicViability|provides):
// factionCorrelationPass|institutions stepDraws 6 -> 7, keyMoves 2 -> 3, and the institutions and economicState landing triples
// (economicState onRecordClass same -> varies, coherenceRepairPass|institutions producedOnRecordClass same -> varies), by the round's
// declared moves (a face for every seat of power and the casts after it; the economy read off the town's own record).
// 2026-11-17, DEBT-2 · D1 (the supply rule's landing, point 33; BIRTH-3 8b0506eae), TWO ROWS JOIN, 74 -> 76 pairs, each
// pasted word for word from the census arm's printed literal at e0242a12a (A4's fresh literal): the steps DECLARED two writes
// that already happened at the line's ed1d43529. generateNarratives|economicState|mutates (the birth writes the words a house's
// story buys in onto economicState.primaryImports in place, resourceGenerator.js :: importsBroughtAtBirth) measures pure
// (keyMoves 0 of 63: the words are read, not drawn, off the step's stream), varies on both comparands (same 49 / transformed 14);
// assembleSettlement|npcs|mutates (the seam's rankPowers yields a card's temperament to its secret in place, data/npcData.js ::
// temperamentYieldsToSecret) measures pure (keyMoves 0 of 63), transformed on both comparands (63/63). No other row's
// stepDraws, keyMoves or class moved; the one other row the fresh literal differs in (economyReconcilePass|economicState's
// producedOnRecord, same 49 -> 35) is a stored landing count, the close's, and is not re-taken here.
// 2026-11-17, BAR8-FISH-ROWS (ruling BR24), ONE ROW JOINS, 76 -> 77 pairs, pasted word for word from the census arm's printed
// literal at the seat's tip (A4's fresh literal): generateNarratives|availableServices|mutates (where the birth's imports buy in
// the fish of a spent fishery, the catch rows are their pools' inland alternatives, in place: generateNarratives.js ::
// boughtFishRowsInPlace) measures pure (keyMoves 0 of 63: no draw), same on both comparands (63/63: what the step leaves is
// what the record stores; it rewrites 4 of the 63). The fresh literal differs in one other row, economyReconcilePass|availableServices's
// producedOnRecord (same 63 -> 59, transformed 0 -> 4, class same -> varies: the narratives step now rewrites four of its
// rows after it): a stored landing count, as DEBT-2 left economyReconcilePass|economicState's, the close's, not re-taken here.
// 2026-11-19, THE LAST CLOSE (LASTCLOSE-DOORS; the owner's word "Yes to both", 2026-11-18 about 19:07 UTC), ONE ROW JOINS, 77 -> 78
// pairs, pasted word for word from the census arm's printed literal at the base cc11c9504 (A4's fresh literal, which differs from
// this one in that row only): assembleSettlement|institutions|mutates (FAULTS-ROWS, point 65, ruling FR14: the late re-read,
// readHouseDescsLate, stores a refused description's correction on the institution rows in place) measures pure (keyMoves 0 of
// 63: no draw), same on both comparands (63/63). No other row's figure moved.
// R2-CODE-B-4 (ROUND THREE item 4, 2026-11-14), RE-MEASURED, cells from the arm's printed literal (the literal differs from
// this one in these two rows only): resolveCrisisCast|crisisCast and |settlement stepDraws 0 -> 2, keyMoves 0 -> 2, class
// pure -> drawn, on the 63-row corpus. An "Access to ..." row (the road to another place's house; record 375) is no longer a
// famine's lever, so where it was the only lever house the cast's own rule mints its one temporary person, named on the
// step's own fork (rng.fork('resolveCrisisCast')); no other step's row moved, so no other stream moved.
// JOIN 7 (2026-12-26), RE-MEASURED on the joined copy, whose births are frozen for the opening: every row is this file's own census's fresh literal (generationForkCensus.test.js, A3e).
export const GENERATION_TIER1 = Object.freeze(/** @type {GenerationTier1Row[]} */ ([
  { step: 'resolveConfig', key: 'tier', via: 'provides', stepDraws: 63, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 0, same: 63, transformed: 0 }, producedOnRecordClass: 'same', recordPath: 'record.tier' },
  { step: 'resolveConfig', key: 'population', via: 'provides', stepDraws: 63, keyMoves: 63, rows: 63, class: 'drawn', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 0, same: 63, transformed: 0 }, producedOnRecordClass: 'same', recordPath: 'record.population' },
  { step: 'resolveConfig', key: 'tradeRoute', via: 'provides', stepDraws: 63, keyMoves: 2, rows: 63, class: 'drawn', onRecord: { absent: 63, same: 0, transformed: 0 }, onRecordClass: 'absent', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: null },
  { step: 'resolveConfig', key: 'terrainType', via: 'provides', stepDraws: 63, keyMoves: 3, rows: 63, class: 'drawn', onRecord: { absent: 0, same: 0, transformed: 63 }, onRecordClass: 'transformed', producedOnRecord: { absent: 0, same: 0, transformed: 63 }, producedOnRecordClass: 'transformed', recordPath: 'record.config.terrainType' },
  { step: 'resolveConfig', key: 'resolvedTerrain', via: 'provides', stepDraws: 63, keyMoves: 3, rows: 63, class: 'drawn', onRecord: { absent: 63, same: 0, transformed: 0 }, onRecordClass: 'absent', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: null },
  { step: 'resolveConfig', key: 'culture', via: 'provides', stepDraws: 63, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 0, transformed: 63 }, onRecordClass: 'transformed', producedOnRecord: { absent: 0, same: 0, transformed: 63 }, producedOnRecordClass: 'transformed', recordPath: 'record.config.culture' },
  { step: 'resolveConfig', key: 'culturalIdentity', via: 'provides', stepDraws: 63, keyMoves: 63, rows: 63, class: 'drawn', onRecord: { absent: 0, same: 0, transformed: 63 }, onRecordClass: 'transformed', producedOnRecord: { absent: 0, same: 0, transformed: 63 }, producedOnRecordClass: 'transformed', recordPath: 'record.culturalIdentity' },
  { step: 'resolveConfig', key: 'generationContentProfile', via: 'provides', stepDraws: 63, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 63, same: 0, transformed: 0 }, onRecordClass: 'absent', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: null },
  { step: 'resolveConfig', key: 'magicLevel', via: 'provides', stepDraws: 63, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 0, transformed: 63 }, onRecordClass: 'transformed', producedOnRecord: { absent: 0, same: 0, transformed: 63 }, producedOnRecordClass: 'transformed', recordPath: 'record.config.magicLevel' },
  { step: 'resolveConfig', key: 'threat', via: 'provides', stepDraws: 63, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 63, same: 0, transformed: 0 }, onRecordClass: 'absent', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: null },
  { step: 'resolveConfig', key: 'priorityMagicEffective', via: 'provides', stepDraws: 63, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 63, same: 0, transformed: 0 }, onRecordClass: 'absent', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: null },
  { step: 'resolveConfig', key: 'noMagic', via: 'provides', stepDraws: 63, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 63, same: 0, transformed: 0 }, onRecordClass: 'absent', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: null },
  { step: 'resolveConfig', key: 'townPlus', via: 'provides', stepDraws: 63, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 63, same: 0, transformed: 0 }, onRecordClass: 'absent', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: null },
  { step: 'resolveConfig', key: 'effectiveConfig', via: 'provides', stepDraws: 63, keyMoves: 4, rows: 63, class: 'drawn', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: 'record.config' },
  { step: 'resolveConfig', key: 'institutionToggles', via: 'provides', stepDraws: 63, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 63, same: 0, transformed: 0 }, onRecordClass: 'absent', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: null },
  { step: 'resolveConfig', key: 'categoryToggles', via: 'provides', stepDraws: 63, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 63, same: 0, transformed: 0 }, onRecordClass: 'absent', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: null },
  { step: 'resolveConfig', key: 'goodsToggles', via: 'provides', stepDraws: 63, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 63, same: 0, transformed: 0 }, onRecordClass: 'absent', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: null },
  { step: 'resolveConfig', key: 'servicesToggles', via: 'provides', stepDraws: 63, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 63, same: 0, transformed: 0 }, onRecordClass: 'absent', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: null },
  { step: 'buildGenerationContext', key: 'generationContext', via: 'provides', stepDraws: 0, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 63, same: 0, transformed: 0 }, onRecordClass: 'absent', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: null },
  { step: 'resolveResources', key: 'nearbyResources', via: 'provides', stepDraws: 63, keyMoves: 62, rows: 63, class: 'drawn', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 0, same: 63, transformed: 0 }, producedOnRecordClass: 'same', recordPath: 'record.config.nearbyResources' },
  { step: 'resolveResources', key: 'nearbyResourcesNative', via: 'provides', stepDraws: 63, keyMoves: 62, rows: 63, class: 'drawn', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 0, same: 63, transformed: 0 }, producedOnRecordClass: 'same', recordPath: 'record.config.nearbyResources' },
  { step: 'resolveResources', key: 'nearbyResourcesDepleted', via: 'provides', stepDraws: 63, keyMoves: 47, rows: 63, class: 'drawn', onRecord: { absent: 0, same: 22, transformed: 41 }, onRecordClass: 'varies', producedOnRecord: { absent: 0, same: 22, transformed: 41 }, producedOnRecordClass: 'varies', recordPath: 'record.config.nearbyResourcesDepleted' },
  { step: 'resolveResources', key: 'nearbyResourcesNativeDepleted', via: 'provides', stepDraws: 63, keyMoves: 47, rows: 63, class: 'drawn', onRecord: { absent: 0, same: 22, transformed: 41 }, onRecordClass: 'varies', producedOnRecord: { absent: 0, same: 22, transformed: 41 }, producedOnRecordClass: 'varies', recordPath: 'record.config.nearbyResourcesNativeDepleted' },
  { step: 'resolveResources', key: 'nearbyResourcesCustom', via: 'provides', stepDraws: 63, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 0, transformed: 63 }, onRecordClass: 'transformed', producedOnRecord: { absent: 0, same: 0, transformed: 63 }, producedOnRecordClass: 'transformed', recordPath: 'record.config.nearbyResourcesCustom' },
  { step: 'resolveResources', key: 'nearbyResourceDefinitions', via: 'provides', stepDraws: 63, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 0, transformed: 63 }, onRecordClass: 'transformed', producedOnRecord: { absent: 0, same: 0, transformed: 63 }, producedOnRecordClass: 'transformed', recordPath: 'record.config.nearbyResourceDefinitions' },
  { step: 'resolveResources', key: 'nearbyResourceDefinitionsDepleted', via: 'provides', stepDraws: 63, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 0, transformed: 63 }, onRecordClass: 'transformed', producedOnRecord: { absent: 0, same: 0, transformed: 63 }, producedOnRecordClass: 'transformed', recordPath: 'record.config.nearbyResourceDefinitionsDepleted' },
  { step: 'resolveResources', key: 'effectiveConfig', via: 'mutates', stepDraws: 63, keyMoves: 63, rows: 63, class: 'drawn', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: 'record.config' },
  { step: 'resolveStress', key: 'stress', via: 'provides', stepDraws: 63, keyMoves: 57, rows: 63, class: 'drawn', onRecord: { absent: 0, same: 9, transformed: 54 }, onRecordClass: 'varies', producedOnRecord: { absent: 0, same: 9, transformed: 54 }, producedOnRecordClass: 'varies', recordPath: 'record.stress' },
  { step: 'resolveStress', key: 'stressTypes', via: 'provides', stepDraws: 63, keyMoves: 57, rows: 63, class: 'drawn', onRecord: { absent: 0, same: 54, transformed: 9 }, onRecordClass: 'varies', producedOnRecord: { absent: 0, same: 54, transformed: 9 }, producedOnRecordClass: 'varies', recordPath: 'record.config.stressTypes' },
  { step: 'resolveStress', key: 'effectiveConfig', via: 'mutates', stepDraws: 63, keyMoves: 57, rows: 63, class: 'drawn', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: 'record.config' },
  { step: 'resolveNeighbour', key: 'neighbourProfile', via: 'provides', stepDraws: 0, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 63, same: 0, transformed: 0 }, onRecordClass: 'absent', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: null },
  { step: 'resolveNeighbour', key: 'neighbourEconBias', via: 'provides', stepDraws: 0, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 63, same: 0, transformed: 0 }, onRecordClass: 'absent', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: null },
  { step: 'resolveNeighbour', key: 'neighbourFacBias', via: 'provides', stepDraws: 0, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 63, same: 0, transformed: 0 }, onRecordClass: 'absent', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: null },
  { step: 'resolveNeighbour', key: 'rawNeighbour', via: 'provides', stepDraws: 0, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 63, same: 0, transformed: 0 }, onRecordClass: 'absent', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: null },
  { step: 'resolveNeighbour', key: 'effectiveConfig', via: 'mutates', stepDraws: 0, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: 'record.config' },
  { step: 'assembleInstitutions', key: 'institutions', via: 'provides', stepDraws: 63, keyMoves: 63, rows: 63, class: 'drawn', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 0, same: 15, transformed: 48 }, producedOnRecordClass: 'varies', recordPath: 'record.institutions' },
  { step: 'assembleInstitutions', key: 'catalogForTier', via: 'provides', stepDraws: 63, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 63, same: 0, transformed: 0 }, onRecordClass: 'absent', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: null },
  { step: 'assembleInstitutions', key: 'generationRepairs', via: 'provides', stepDraws: 63, keyMoves: 2, rows: 63, class: 'drawn', onRecord: { absent: 39, same: 24, transformed: 0 }, onRecordClass: 'varies', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: 'record.generationCoherenceReceipt.repairs' },
  { step: 'subsumptionPass', key: 'institutions', via: 'mutates', stepDraws: 0, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 0, same: 15, transformed: 48 }, producedOnRecordClass: 'varies', recordPath: 'record.institutions' },
  { step: 'cascadePass', key: 'institutions', via: 'mutates', stepDraws: 56, keyMoves: 46, rows: 63, class: 'drawn', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 0, same: 30, transformed: 33 }, producedOnRecordClass: 'varies', recordPath: 'record.institutions' },
  { step: 'isolationPass', key: 'stress', via: 'provides', stepDraws: 2, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 9, transformed: 54 }, onRecordClass: 'varies', producedOnRecord: { absent: 0, same: 9, transformed: 54 }, producedOnRecordClass: 'varies', recordPath: 'record.stress' },
  { step: 'isolationPass', key: 'isolationSupport', via: 'provides', stepDraws: 2, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 0, same: 63, transformed: 0 }, producedOnRecordClass: 'same', recordPath: 'record.isolationSupport' },
  { step: 'isolationPass', key: 'institutions', via: 'mutates', stepDraws: 2, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 0, same: 32, transformed: 31 }, producedOnRecordClass: 'varies', recordPath: 'record.institutions' },
  { step: 'isolationPass', key: 'effectiveConfig', via: 'mutates', stepDraws: 2, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: 'record.config' },
  { step: 'stressConfirmPass', key: 'stress', via: 'provides', stepDraws: 0, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 9, transformed: 54 }, onRecordClass: 'varies', producedOnRecord: { absent: 0, same: 9, transformed: 54 }, producedOnRecordClass: 'varies', recordPath: 'record.stress' },
  { step: 'stressConfirmPass', key: 'stressTypes', via: 'provides', stepDraws: 0, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 54, transformed: 9 }, onRecordClass: 'varies', producedOnRecord: { absent: 0, same: 54, transformed: 9 }, producedOnRecordClass: 'varies', recordPath: 'record.config.stressTypes' },
  { step: 'stressConfirmPass', key: 'effectiveConfig', via: 'mutates', stepDraws: 0, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: 'record.config' },
  // BAR3-CLOSE-DOORS-1 (2026-11-15, the close of the round BAR3), MEASURED by A4 at the joined tree 98363cb84: onRecord (and the
  // reconcile pass's producedOnRecord) same/transformed 52/11 -> 49/14: lane BAR3-DEFECON-2's late re-read at the assembly (the
  // crime wave's twins) transforms three of the 63 configurations' economic state (its table of books: the fork register's tallies).
  { step: 'generateEconomy', key: 'economicState', via: 'provides', stepDraws: 63, keyMoves: 63, rows: 63, class: 'drawn', onRecord: { absent: 0, same: 36, transformed: 27 }, onRecordClass: 'varies', producedOnRecord: { absent: 0, same: 13, transformed: 50 }, producedOnRecordClass: 'varies', recordPath: 'record.economicState' },
  { step: 'generateEconomy', key: 'effectiveConfig', via: 'mutates', stepDraws: 63, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: 'record.config' },
  { step: 'generatePower', key: 'powerIntent', via: 'provides', stepDraws: 0, keyMoves: 63, rows: 63, class: 'label', onRecord: { absent: 63, same: 0, transformed: 0 }, onRecordClass: 'absent', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: null },
  { step: 'generatePower', key: 'powerStructure', via: 'provides', stepDraws: 0, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 0, transformed: 63 }, onRecordClass: 'transformed', producedOnRecord: { absent: 0, same: 0, transformed: 63 }, producedOnRecordClass: 'transformed', recordPath: 'record.powerStructure' },
  { step: 'neighbourFactions', key: 'powerStructure', via: 'mutates', stepDraws: 0, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 0, transformed: 63 }, onRecordClass: 'transformed', producedOnRecord: { absent: 0, same: 0, transformed: 63 }, producedOnRecordClass: 'transformed', recordPath: 'record.powerStructure' },
  { step: 'factionCorrelationPass', key: 'institutions', via: 'mutates', stepDraws: 3, keyMoves: 1, rows: 63, class: 'drawn', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 0, same: 33, transformed: 30 }, producedOnRecordClass: 'varies', recordPath: 'record.institutions' },
  { step: 'coherenceRepairPass', key: 'generationRepairs', via: 'provides', stepDraws: 0, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 39, same: 24, transformed: 0 }, onRecordClass: 'varies', producedOnRecord: { absent: 39, same: 24, transformed: 0 }, producedOnRecordClass: 'varies', recordPath: 'record.generationCoherenceReceipt.repairs' },
  { step: 'coherenceRepairPass', key: 'isolationSupport', via: 'provides', stepDraws: 0, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 0, same: 63, transformed: 0 }, producedOnRecordClass: 'same', recordPath: 'record.isolationSupport' },
  { step: 'coherenceRepairPass', key: 'effectiveConfig', via: 'mutates', stepDraws: 0, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 0, same: 63, transformed: 0 }, producedOnRecordClass: 'same', recordPath: 'record.config' },
  { step: 'coherenceRepairPass', key: 'institutions', via: 'mutates', stepDraws: 0, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 0, same: 53, transformed: 10 }, producedOnRecordClass: 'varies', recordPath: 'record.institutions' },
  // BAR3-CLOSE-DOORS-1 (2026-11-15, the close of the round BAR3), MEASURED by A4 at the joined tree 98363cb84: onRecord (and the
  // reconcile pass's producedOnRecord) same/transformed 52/11 -> 49/14: lane BAR3-DEFECON-2's late re-read at the assembly (the
  // crime wave's twins) transforms three of the 63 configurations' economic state (its table of books: the fork register's tallies).
  // CLOSE-DOORS-1B (2026-11-18, the close of 2026-11-18), MEASURED by A4 at the frozen tree 70e557d5b: producedOnRecord
  // same/transformed 49/14 -> 35/28 (onRecord unmoved). CORRECTED 2026-11-18 (the chair's word, citing CLOSE-DOORS-2's measure by
  // A4 itself): the cells move at JOIN-17 point 21, BIRTH-1 (edb5cae92; 49/14 at a44495b59, point 20's tree; 35/28 at edb5cae92 and
  // unchanged at points 22, 25, 31 and the tip): BIRTH-1 writes the import over what the reconcile pass produced (its declared
  // `primaryImports`). DEBT-2's hand-back (point 36) only named the two cells left for the close; it did not move them.
  { step: 'economyReconcilePass', key: 'economicState', via: 'provides', stepDraws: 25, keyMoves: 25, rows: 63, class: 'drawn', onRecord: { absent: 0, same: 36, transformed: 27 }, onRecordClass: 'varies', producedOnRecord: { absent: 0, same: 25, transformed: 38 }, producedOnRecordClass: 'varies', recordPath: 'record.economicState' },
  { step: 'economyReconcilePass', key: 'spatialLayout', via: 'provides', stepDraws: 25, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 0, same: 63, transformed: 0 }, producedOnRecordClass: 'same', recordPath: 'record.spatialLayout' },
  // CLOSE-DOORS-1B (2026-11-18), MEASURED by A4 at 70e557d5b: producedOnRecord same/transformed 63/0 -> 59/4, producedOnRecordClass
  // same -> varies: the narratives step rewrites four of the census's rows' services after the reconcile pass (BAR8-FISH-ROWS, the
  // sixth chair's point 53, 1006a1f26; its hand-back names these three cells red at its tip and not at its base, and this patch;
  // CLOSE-DOORS-2 measured them still 63/0 at point 31; not bisected further by this seat).
  { step: 'economyReconcilePass', key: 'availableServices', via: 'provides', stepDraws: 25, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 0, same: 59, transformed: 4 }, producedOnRecordClass: 'varies', recordPath: 'record.availableServices' },
  { step: 'powerEconomyReconcilePass', key: 'powerStructure', via: 'mutates', stepDraws: 0, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 0, transformed: 63 }, onRecordClass: 'transformed', producedOnRecord: { absent: 0, same: 0, transformed: 63 }, producedOnRecordClass: 'transformed', recordPath: 'record.powerStructure' },
  // 2026-12-22 (GOVERNMENT TWO 7 and 8), FOUR ROWS JOIN, 78 -> 82 pairs: under the grid's law (seat law 3) the pass writes the house that
  // fits and the economy over it. The corpus is born under the old laws, where the pass writes none of the four: nothing drawn, nothing moved.
  { step: 'powerEconomyReconcilePass', key: 'institutions', via: 'mutates', stepDraws: 0, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 0, same: 53, transformed: 10 }, producedOnRecordClass: 'varies', recordPath: 'record.institutions' },
  { step: 'powerEconomyReconcilePass', key: 'economicState', via: 'mutates', stepDraws: 0, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 36, transformed: 27 }, onRecordClass: 'varies', producedOnRecord: { absent: 0, same: 25, transformed: 38 }, producedOnRecordClass: 'varies', recordPath: 'record.economicState' },
  { step: 'powerEconomyReconcilePass', key: 'spatialLayout', via: 'mutates', stepDraws: 0, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 0, same: 63, transformed: 0 }, producedOnRecordClass: 'same', recordPath: 'record.spatialLayout' },
  { step: 'powerEconomyReconcilePass', key: 'availableServices', via: 'mutates', stepDraws: 0, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 0, same: 59, transformed: 4 }, producedOnRecordClass: 'varies', recordPath: 'record.availableServices' },
  // 2026-12-26 (JOIN 7), ONE ROW JOINS, 82 -> 83 pairs: the pass hands on what it meant by its last weighing (`powerIntent`); a carrier, on no record, nothing drawn.
  { step: 'powerEconomyReconcilePass', key: 'powerIntent', via: 'mutates', stepDraws: 0, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 63, same: 0, transformed: 0 }, onRecordClass: 'absent', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: null },
  { step: 'structuralValidationPass', key: 'structural', via: 'provides', stepDraws: 0, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 63, same: 0, transformed: 0 }, onRecordClass: 'absent', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: null },
  { step: 'generatePopulation', key: 'npcs', via: 'provides', stepDraws: 63, keyMoves: 63, rows: 63, class: 'drawn', onRecord: { absent: 0, same: 0, transformed: 63 }, onRecordClass: 'transformed', producedOnRecord: { absent: 0, same: 0, transformed: 63 }, producedOnRecordClass: 'transformed', recordPath: 'record.npcs' },
  { step: 'generatePopulation', key: 'relationships', via: 'provides', stepDraws: 63, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 0, transformed: 63 }, onRecordClass: 'transformed', producedOnRecord: { absent: 0, same: 0, transformed: 63 }, producedOnRecordClass: 'transformed', recordPath: 'record.relationships' },
  // ALLEGIANCE-CAR1 (2026-11-08, J-2): the corruptionPass|npcs row LEFT with the step (its roll is the coherence seam's,
  // `people-allegiance::<card id>` under assembleSettlement's `canonical-coherence` stream). 75 -> 74 pairs, MEASURED by A3e.
  { step: 'generateNarratives', key: 'settlementReason', via: 'provides', stepDraws: 63, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 0, same: 63, transformed: 0 }, producedOnRecordClass: 'same', recordPath: 'record.settlementReason' },
  { step: 'generateNarratives', key: 'resourceAnalysis', via: 'provides', stepDraws: 63, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 0, same: 63, transformed: 0 }, producedOnRecordClass: 'same', recordPath: 'record.resourceAnalysis' },
  { step: 'generateNarratives', key: 'economicViability', via: 'provides', stepDraws: 63, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 61, transformed: 2 }, onRecordClass: 'varies', producedOnRecord: { absent: 0, same: 61, transformed: 2 }, producedOnRecordClass: 'varies', recordPath: 'record.economicViability' },
  { step: 'generateNarratives', key: 'history', via: 'provides', stepDraws: 63, keyMoves: 63, rows: 63, class: 'drawn', onRecord: { absent: 0, same: 0, transformed: 63 }, onRecordClass: 'transformed', producedOnRecord: { absent: 0, same: 0, transformed: 63 }, producedOnRecordClass: 'transformed', recordPath: 'record.history' },
  { step: 'generateNarratives', key: 'economicState', via: 'mutates', stepDraws: 63, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 36, transformed: 27 }, onRecordClass: 'varies', producedOnRecord: { absent: 0, same: 36, transformed: 27 }, producedOnRecordClass: 'varies', recordPath: 'record.economicState' },
  { step: 'generateNarratives', key: 'availableServices', via: 'mutates', stepDraws: 63, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 0, same: 63, transformed: 0 }, producedOnRecordClass: 'same', recordPath: 'record.availableServices' },
  { step: 'assembleSettlement', key: 'settlement', via: 'provides', stepDraws: 63, keyMoves: 63, rows: 63, class: 'drawn', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 0, same: 63, transformed: 0 }, producedOnRecordClass: 'same', recordPath: 'record' },
  { step: 'assembleSettlement', key: 'powerStructure', via: 'mutates', stepDraws: 63, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 0, transformed: 63 }, onRecordClass: 'transformed', producedOnRecord: { absent: 0, same: 0, transformed: 63 }, producedOnRecordClass: 'transformed', recordPath: 'record.powerStructure' },
  { step: 'assembleSettlement', key: 'stress', via: 'mutates', stepDraws: 63, keyMoves: 54, rows: 63, class: 'drawn', onRecord: { absent: 0, same: 9, transformed: 54 }, onRecordClass: 'varies', producedOnRecord: { absent: 0, same: 9, transformed: 54 }, producedOnRecordClass: 'varies', recordPath: 'record.stress' },
  // MERGE-234 (one tie writer, the chair's ruling of 10:4x UTC): drawn/51/same -> pure/0/transformed, MEASURED by A3e/A4 at the
  // 1+2+3+4 tip — the `other` mints' `people-powers::mint::<slug>::tie` fork at the seam is retired (drawTies writes their tie).
  { step: 'assembleSettlement', key: 'relationships', via: 'mutates', stepDraws: 63, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 0, transformed: 63 }, onRecordClass: 'transformed', producedOnRecord: { absent: 0, same: 0, transformed: 63 }, producedOnRecordClass: 'transformed', recordPath: 'record.relationships' },
  { step: 'assembleSettlement', key: 'npcs', via: 'mutates', stepDraws: 63, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 0, transformed: 63 }, onRecordClass: 'transformed', producedOnRecord: { absent: 0, same: 0, transformed: 63 }, producedOnRecordClass: 'transformed', recordPath: 'record.npcs' },
  { step: 'assembleSettlement', key: 'institutions', via: 'mutates', stepDraws: 63, keyMoves: 0, rows: 63, class: 'pure', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 0, same: 63, transformed: 0 }, producedOnRecordClass: 'same', recordPath: 'record.institutions' },
  { step: 'resolveCrisisCast', key: 'crisisCast', via: 'provides', stepDraws: 2, keyMoves: 2, rows: 63, class: 'drawn', onRecord: { absent: 63, same: 0, transformed: 0 }, onRecordClass: 'absent', producedOnRecord: { absent: 63, same: 0, transformed: 0 }, producedOnRecordClass: 'absent', recordPath: null },
  { step: 'resolveCrisisCast', key: 'settlement', via: 'mutates', stepDraws: 2, keyMoves: 2, rows: 63, class: 'drawn', onRecord: { absent: 0, same: 63, transformed: 0 }, onRecordClass: 'same', producedOnRecord: { absent: 0, same: 63, transformed: 0 }, producedOnRecordClass: 'same', recordPath: 'record' },
]).map(freezeRow));

/**
 * The census corpus size every Tier-1 row's counts are expressed over, READ FROM THE ROWS
 * rather than restated beside them: a number spelled twice is a number that can disagree with
 * itself, and this one is a MEASURED denominator, never a dial anybody may turn. The rows'
 * unanimity is not assumed either -- the static arm asserts `rows === GENERATION_CENSUS_ROWS`
 * on every one of them, and the census arm asserts the live corpus builder returns exactly
 * this many rows, so the absolute is pinned by execution rather than by a literal.
 */
export const GENERATION_CENSUS_ROWS = GENERATION_TIER1[0].rows;

/**
 * @typedef {object} GenerationTier2Row
 * @property {'institution' | 'npc' | 'faction' | 'powerSeat'} cardShape the card the field is edited on
 * @property {string} outputKey THE RECORD PATH, spelled a.b[].c, relative to the settlement record
 * @property {string} forkId the step fork's name, which is the argument to rng.fork(name)
 * @property {string} step the HOLDING Tier-1 row's step
 * @property {string} key the HOLDING Tier-1 row's ctx key
 * @property {string} module the file that writes the field
 * @property {string} symbol a symbol that module declares exactly once
 * @property {'drawn' | 'computed'} origin measured, and never a gate on editability
 */

/** @type {readonly GenerationTier2Row[]} */
export const GENERATION_TIER2 = Object.freeze(/** @type {GenerationTier2Row[]} */ ([
  { cardShape: 'institution', outputKey: 'institutions[].name', forkId: 'assembleInstitutions', step: 'assembleInstitutions', key: 'institutions', module: 'src/generators/steps/assembleInstitutions.js', symbol: 'assembleInstitutions', origin: 'drawn' },
  { cardShape: 'institution', outputKey: 'institutions[].category', forkId: 'assembleInstitutions', step: 'assembleInstitutions', key: 'institutions', module: 'src/generators/steps/assembleInstitutions.js', symbol: 'assembleInstitutions', origin: 'drawn' },
  { cardShape: 'npc', outputKey: 'npcs[].name', forkId: 'generatePopulation', step: 'generatePopulation', key: 'npcs', module: 'src/generators/steps/generatePopulation.js', symbol: 'generatePopulation', origin: 'drawn' },
  // RE-KEYED 2026-11-07 (the people car, PEOPLE-1 CAST): a card's ROLE is its house's (people/poolMap.js, the
  // title → role map) and the v1 structural placeholder's STATUS is the appender's; neither moves under the
  // population step's perturbed stream any more (measured 0/42 on the probe grid), so both are `computed`.
  // The NAME still draws on the card's own keyed fork of this step's stream (42/42).
  // RE-KEYED 2026-11-08 (ALLEGIANCE-CAR2, the guild's push, A3), by identity with its cause: `npcs[].role` moves 7/42 on the
  // probe grid under the population step's perturbed stream again (measured by A8e at bbb1a4abc; 0/42 at its parent). The
  // flaws drawn on that stream decide the hidden agents (car 1), and the push now weights the agents in the rank deal, so the
  // ranks, the importance band and the cards the faction coupling appends after the seam move with them (PLAUSIBLE: the
  // chain argued from the code, the 7/42 measured). So it is `drawn`.
  { cardShape: 'npc', outputKey: 'npcs[].role', forkId: 'generatePopulation', step: 'generatePopulation', key: 'npcs', module: 'src/generators/steps/generatePopulation.js', symbol: 'generatePopulation', origin: 'drawn' },
  { cardShape: 'npc', outputKey: 'npcs[].status', forkId: 'generatePopulation', step: 'generatePopulation', key: 'npcs', module: 'src/generators/steps/generatePopulation.js', symbol: 'generatePopulation', origin: 'computed' },
  { cardShape: 'faction', outputKey: 'powerStructure.factions[].faction', forkId: 'generatePower', step: 'generatePower', key: 'powerStructure', module: 'src/generators/steps/generatePower.js', symbol: 'generatePower', origin: 'computed' },
  { cardShape: 'faction', outputKey: 'powerStructure.factions[].category', forkId: 'generatePower', step: 'generatePower', key: 'powerStructure', module: 'src/generators/steps/generatePower.js', symbol: 'generatePower', origin: 'computed' },
  { cardShape: 'faction', outputKey: 'powerStructure.factions[].power', forkId: 'generatePower', step: 'generatePower', key: 'powerStructure', module: 'src/generators/steps/generatePower.js', symbol: 'generatePower', origin: 'computed' },
  { cardShape: 'powerSeat', outputKey: 'powerStructure.governingName', forkId: 'generatePower', step: 'generatePower', key: 'powerStructure', module: 'src/generators/steps/generatePower.js', symbol: 'generatePower', origin: 'computed' },
  // 2026-12-22 (GOVERNMENT ONE 8, c259c72a86): the government's name, a field of its own beside the power's; the same step lays it, with no draw.
  { cardShape: 'powerSeat', outputKey: 'powerStructure.government', forkId: 'generatePower', step: 'generatePower', key: 'powerStructure', module: 'src/generators/steps/generatePower.js', symbol: 'generatePower', origin: 'computed' },
  { cardShape: 'powerSeat', outputKey: 'powerStructure.factions[].isGoverning', forkId: 'generatePower', step: 'generatePower', key: 'powerStructure', module: 'src/generators/steps/generatePower.js', symbol: 'generatePower', origin: 'computed' },
]).map((row) => Object.freeze(row)));

/**
 * WHAT THE CENSUS CANNOT CATCH, DECLARED. A register that states its denominators owes the
 * reader the questions those denominators do not reach, each with what would settle it.
 */
export const GENERATION_BLIND_HALVES = Object.freeze([
  Object.freeze({ id: 'field-rootness', statement: 'Tier 1 classes a (step, key) PAIR, never a field inside the key: a key classed drawn may hold fields no draw touched, and a key classed pure may hold a field a later writer drew for.', refutableBy: 'a per-field perturbation census inside a drawn key, which would show which fields of that key actually move' }),
  Object.freeze({ id: 'hash-channel', statement: 'pickVariant and the external callers of fnv1a32 are censused and are disjoint by construction, but whether those two together are the WHOLE zero-draw selection channel is not measured; the pairProse FNV pick described at src/generators/generateSettlementPipeline.js:216 is not separately attributed.', refutableBy: 'a third zero-draw chooser inside the generation closure that reaches neither wrapper' }),
  Object.freeze({ id: 'corpus-ceiling', statement: 'Every pure verdict is pure over GENERATION_CENSUS_ROWS rows of the declared corpus, not over every reachable config: five keys measured pure here (tier, townPlus, culture, magicLevel, priorityMagicEffective) are DRAWN under a wizard-reachable config.', refutableBy: 'a config switch outside settType random, culture random_culture and _randomizePriorities that moves a key this register calls pure' }),
  Object.freeze({ id: 'second-seedrandom-importer', statement: 'The mint census counts streams minted through src/kernel/prng.js and its fork, and measured zero seeds that are not prefixed by the run root; a module that minted entropy by another door would be invisible to it.', refutableBy: 'an importer of a second entropy source inside the generation closure' }),
]);

/**
 * The two censused side channels. ⚠ THE DISPLAY-NAME-KEYED CHOICE SITES ARE NAMED IN THE
 * CENSUS FILE, NOT HERE, and that is a measurement rather than a preference: spelling those
 * three module paths in `src/` convicts this leaf under two standing estate walkers at once
 * (the entropy-root census counts a quoted stream-mint call as a site even inside a string,
 * and the settlement-map
 * surface allowlist refuses map vocabulary anywhere under `src/`). They are EM-P1b's class
 * and observed data either way, so they live beside the arm that observes them.
 */
export const GENERATION_CHANNELS = Object.freeze({
  mints: Object.freeze({ instrument: 'src/kernel/prng.js#createPRNG', direct: 14 /* 2026-12-26 (JOIN 7), 4 -> 14: the trade that passes through and what the fields grow are asked again beside the finished lists, each time on the root seed, which forks to its own name before it draws; no root stream is drawn from (A5) */, rootSeedPrefixed: true }),
  // 2026-10-31, tension variety (GS-1, ODQ §934.101): 6 -> 15, the tie-prose draw's per-archetype offsets (measured).
  // 2026-11-04, window-end pin re-key (REGISTERS seat): 15 -> 16, FOOD-3 (food diversity) opens one more offset (measured).
  hash: Object.freeze({ instrument: 'src/kernel/proseHash.js#pickVariant', fnv1a32External: 400 /* JOIN 7 (2026-12-26), 187 -> 400, measured by A6. THE THREE LANES' MEASURED MOVES (2026-12-21): BIRTHS (d) A6, 54 -> 56. TIES 3, 54 -> 110. NAME FORMS BUILD 5, 54 -> 127. Composed on the words base, measured: 187, by A6 on the merged tree (tests/generators/generationForkCensus.test.js keeps each lane's account). */ /* THE CLOSE OF THE ROUNDS BAR5 TO BAR8 (2026-11-18, CLOSE-DOORS-2, the chair's ruling CL16): 23 -> 54, MEASURED by A6 at 70e557d5b and attributed caller by caller: the 23 strings of 0ac61b4b4 stand; the +31 are SECRETS-1's keyed rare-secret readings (people/rareSecrets.js :: dealRareSecrets, JOIN-17 point 30: three families for each of the probe row's ten named people and the outsiders' place; the census file gives each). Before it: JOIN-3 (2026-11-14), THE TRUE JOIN: 24 -> 23, MEASURED by A6 at the joined tree and attributed by identity: the defence lane's foodways 3 and upkeep rolls 6, the powers lane's re-dealt tie prose 7 -> 6 (the census file gives each string). Before it: UPKEEP-10 (2026-11-14), THE MERGE of the line at 976db5b19: 24, MEASURED by A6 at the merged tree: the line's 17 -> 16 (below) and the lane's 42 -> 24 -> 25 (44cddb372, 0c950f06c; the census file gives each caller). Before it: STYLE-2-MERGE point 46 (2026-11-13, the COHERENCE-POWERS merge, the chair's ruling on STOP 46b): 17 -> 16, MEASURED by A6 and CONFIRMED caller by caller (tests/generators/generationForkCensus.test.js, the RE-KEYED note of 2026-11-13). */ /* COHERENCE-QUARREL (2026-11-11): 15 -> 17, MEASURED by A6: the probe row's two quarrels each take one hash for their plot hook (power/conflicts.js :: buildConflictPlotHooks, the hook and the offer's wording from one fnv1a32 of the seed, the parties and the issue; no roll). ALLEGIANCE-CAR4: 14 -> 15, MEASURED by A6 and traced against the base f6209c0c5: the birth stream moved (the retired goal draw, 03ff59084, and item 15's title secrets, eabc93dfe, leave a face's fork before its power roll), so one probe-row tie draws a new archetype whose prose takes one more per-archetype offset; no caller in goals.js's graph. ALLEGIANCE-CAR1 (the veil merged over MERGE-CAR, 744c22d74): 16 -> 14, MEASURED by A6 at the merged tree, FIX-PUBLIC-VEIL's -2 (a veiled face's opaque id re-deals its keyed forks, so two of the probe row's ties take prose with no external hash) composed over MERGE-CAR's 16. MERGE-234: 18 (lane 1) / 16 (lane 4) -> 15, MEASURED by A6 at the 1+2+3+4 tip: the seam mint's `::tie` draw (the retired pair generator's tie prose) is retired, one tie writer. The rung-2 side's 15 -> 32 (census-4 R3 596cb8b1b +9, R12 acd70a977 +8) composed at MERGE-CAR: 15 -> 16, MEASURED by A6 at the merged tree — R12's fitter retired with its hashes (SC-1), R3's tie rule (resolveTieKey) now hashing at the one tie writer, people/ties.js; PLAUSIBLE, not bisected */ }),
});

/**
 * @param {string} step @param {string} key
 * @returns {GenerationTier1Row | null} the row, or null on a miss, never undefined
 */
export function tier1For(step, key) {
  return GENERATION_TIER1.find((row) => row.step === step && row.key === key) || null;
}

/**
 * @param {string} cardShape @param {string} outputKey
 * @returns {GenerationTier2Row[]} every matching row; one-to-many, and [] on a miss, never null
 */
export function tier2For(cardShape, outputKey) {
  return GENERATION_TIER2.filter((row) => row.cardShape === cardShape && row.outputKey === outputKey);
}
