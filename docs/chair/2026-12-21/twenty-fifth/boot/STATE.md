# BOOT lane STATE (lane/boot-2026-12-21)

Seat: BOOT 2 (after BOOT 1; BOOT 2's base 7fc5855d by the chair's word). Base: lane/fifth-join-2026-12-13 at 9dfdb81e176e7555b9c8b749e53b877ba3c72d84 (join 27).
Written 13:52 UTC 2026-12-21. (a) to (d) DONE; (e) DONE AS FAR AS IT GOES WITHOUT A CHANGE OF BEHAVIOUR: three stops, each with its smallest answer.

## ORDER (the seating message, point 3)
- (a) reproduce on the base: build, smoke:boot, the cycle read whole.
- (b) first combined copy that is red: first-parent merges from join 23 on, each built and booted; a table.
- (c) cure by the smallest change that ends every chunk cycle; byte ratchet and first-paint figures old beside new.
- (d) a guard red while any chunk cycle stands or any built page throws at boot; red on base, green after; name what runs it.

## (a) REPRODUCED ON THE BASE (9dfdb81e)
- npm ci: exit 0. npm run build: exit 0 (57s; 151 prerendered documents).
- npm run smoke:boot: exit 1, 633 chunks, 163/633 initialised, 4 problems:
  - STAGE 1: a CYCLE of 12 chunks:
    - coherence-lazy -> engine-core, fortune-merits, data-lazy
    - custom-registry -> data-lazy, custom-schema, engine-core
    - custom-schema -> engine-core
    - data-lazy -> engine-core
    - engine -> data-lazy, custom-registry, engine-core, coherence-lazy, resource-chains, fortune-merits, town-weight, generator-helpers, engine-core-lazy, custom-schema, settlement-normalize
    - engine-core -> town-weight
    - engine-core-lazy -> data-lazy, engine-core, custom-schema
    - fortune-merits -> engine-core, data-lazy
    - generator-helpers -> engine-core, coherence-lazy, data-lazy
    - resource-chains -> data-lazy, engine-core, custom-registry, coherence-lazy
    - settlement-normalize -> engine-core
    - town-weight -> engine-core, engine
  - STAGE 3: the app shell does not mount: "Cannot access 'Kc' before initialization", origin coherence-lazy.
  - STAGE 2: the same throw in coherence-lazy; 469 chunks inherit it.
  - STAGE 2: blotLate chunk: "addEventListener is not defined" (1 chunk); a gap of the harness, see (d).
- THE CLOSING EDGES, read from the module graph (a scratch build config, not committed):
  - engine-core -> town-weight: src/domain/institutions/houseState.js imports src/domain/townEdit/weightWorking.js and townWeight.js (POWER LAW 1, 0b8f7b1d). houseState rode EAGER engine-core by the derivation (a generator imports it).
  - town-weight -> engine: src/domain/townEdit/weightWorking.js imports src/generators/economy/localSupplyEvidence.js (bd667604, before join 23); the only such edge.
  - engine -> town-weight (generators/weightPass.js) and engine -> engine-core: many.
  - So engine-core -> town-weight -> engine -> engine-core is the ring, and engine-core being eager pulled the whole engine into first paint.

## (b) THE TABLE: first-parent commits of lane/fifth-join-2026-12-13, join 23 to join 27, each built and booted
| sha | join | build | smoke:boot | cycle | initialised | shell mounts | blotLate throw |
|---|---|---|---|---|---|---|---|
| 3eefbb0b | 23 | 0 | 1 | 2 (engine, town-weight) | 632/633 | yes | yes |
| 08c9b4ee | 23 | 0 | 1 | 2 | 632/633 | yes | yes |
| ff5f629e | 23 (not a merge) | 0 | 1 | 2 | 632/633 | yes | yes |
| 87744f37 | 24 | 0 | 1 | 2 | 632/633 | yes | yes |
| fdf46b15 | 24 | 0 | 1 | 2 | 632/633 | yes | yes |
| 642ad7de | 24 | 0 | 1 | 2 | 632/633 | yes | yes |
| ec449e66 | 24 | 0 | 1 | 2 | 632/633 | yes | yes |
| f2792d20 | 24 (not a merge) | 0 | 1 | 2 | 632/633 | yes | yes |
| cb7d6f8b | 25 | 0 | 1 | 2 | 633/634 | yes | yes |
| 73330ca2 | 25 | 0 | 1 | 2 | 633/634 | yes | yes |
| 2b3afd0f | 26 | 0 | 1 | 2 | 633/634 | yes | yes |
| 35e9048c | 26 | 0 | 1 | 2 | 633/634 | yes | yes |
| 9c2ae9b7 | 26 | 0 | 1 | 2 | 633/634 | yes | yes |
| 8511621d | 26 | 0 | 1 | 2 | 632/633 | yes | yes |
| f154fae8 | 26 | 0 | 1 | 2 | 632/633 | yes | yes |
| 9bee5aa3 | 26 | 0 | 1 | 2 | 632/633 | yes | yes |
| b20888c2 | 27 (the powers and the economy) | 0 | 1 | 12 | 163/633 | NO | yes |
| 9dfdb81e | 27 (the base) | 0 | 1 | 12 | 163/633 | NO | yes |
- FIRST BLANK COPY: b20888c2 (join 27, the powers and the economy), which brought houseState.js's reads of the rule of weight.
- smoke:boot was ALREADY RED at join 23 (the 2-chunk cycle engine <-> town-weight, and the blotLate harness gap), with the shell mounting. Earlier joins NOT measured (outside the order).

## (c) THE CURE (vite.config.js, two pins in the chunk lists; no source module changed)
- src/generators/economy/localSupplyEvidence.js -> `town-weight` (with its one reader, weightWorking.js): ends town-weight -> engine.
- src/domain/institutions/houseState.js -> `town-weight` (with the rule it reads): ends engine-core -> town-weight. Its readers (generators/economy/incomeShares.js in engine; townEdit/backsFeed.js) are lazy.
- Measured, the first pin alone: the 12-ring falls to a 2-cycle engine-core <-> town-weight and the shell mounts; both pins: no cycle.
- After: smoke:boot stage 1 10215 edges, no cycle; stage 3 shell mounted (18995 B under #root); stage 2 633/633 initialised; PASS.
- FIGURES, old (base 9dfdb81e) beside new (the cure), by tests/build/vendorPdfLazy.test.js and tests/build/firstPaintNonJs.test.js:
  - first-paint static closure raw: 4,914,007 -> 3,840,526 (budget 1,175,492; RED both).
  - first-paint gzip: 1,442,827 -> 1,085,828 (budget 373,999; RED both).
  - first-paint Brotli: 1,173,136 -> 880,364 (budget 313,994; RED both).
  - closure chunks: 27 -> 12; engine, town-weight and the FIX-B2 chunks leave first paint.
  - engine chunk size: 962,258 -> 961,986 (ceiling 909,928; RED both).
  - dist/index.html: 9,731 -> 8,542 (budget 8,600; RED -> green).
  - render-blocking CSS: 22,963 -> 22,963 (budget 19,800; RED both).
- WHAT STILL HOLDS FIRST PAINT HIGH (not a cycle; not built, see NOT BUILT): the entry chunk statically imports coherence-lazy (store/settlementSlice.js -> domain/userEditLines.js; domain/spatial/index.js and spatialDigest.js -> spatialCost.js, seaLanes.js, waterBodies.js), and data-lazy (2,124,719 B) with it.

## (d) THE GUARD
- tests/build/bootSmoke.test.js runs scripts/boot-smoke.mjs against dist/ (stage 1 no chunk cycle, stage 2 every chunk initialises, stage 3 the shell mounts). It is THE guard.
- RED on the base dist (exit 1, 1 failed: the 12-cycle, the shell, 469 chunks); GREEN on the cure (exit 0, 9 passed, 2 skipped).
- WHAT RUNS IT: npm run check -> verify:dist (every tests/build file, VERIFY_DIST=1). The pre-push hook runs npm run check for every push that is not all lane/* refs, and CI's check job runs it. The pre-push hook on a lane/* push does NOT run it (typecheck:ratchet, typecheck:domain:strict, lint only). So: the hook (non-lane pushes) and a named test; no test added.
- THE HARNESS GAP CURED (scripts/boot-smoke.mjs): jsdom's window inherits addEventListener, removeEventListener and dispatchEvent, so the harness never put them on the global scope a browser gives; lib/blotReach.js calls addEventListener at its top level and the blotLate chunk "threw" in the harness only. Defined them bound to the window, as the file's own header asks ("fix the environment instead"). The new harness on the BASE dist still fails: the 12-cycle, the shell, 164/633 initialised (proved).

## (e) THE FIRST-PAINT BUDGETS, THE CSS AND THE ENGINE CHUNK (the chair, 13:53 UTC): no budget moves; one change a commit
- e1 (vite.config.js): domain/userEditLines.js pinned to engine-core (a zero-import leaf; the eager store reads it synchronously since SERVED 1 G5, 67e93327). The ONE static path from main.jsx to coherence-lazy was main.jsx -> store/index.js -> store/settlementSlice.js -> domain/userEditLines.js (measured on the module graph; the "index -> spatial" edges were a chunk-name clash with domain/spatial/index.js's own chunk).
  - closure raw 3,840,526 -> 1,363,223 (budget 1,175,492; RED); gzip 1,085,828 -> 427,008 (373,999; RED); Brotli 880,364 -> 357,021 (313,994; RED); chunks 12 -> 8.
  - engine chunk 961,986 -> 961,991 (909,928; RED). CSS 22,963 (19,800; RED).
  - turned green: engineChunkLazy (33/33), cultureProfilesLazy (5/5), vendorPdfLazy's two prose-leaf rows. smoke:boot PASS.

- e2 (vite.config.js): domain/institutions/houseState.js EXCISED from the derived eager list (it was pinned only), the house convention; the derivation no longer files data/economicData.js eager.
  - closure raw 1,363,223 -> 1,346,515; gzip 427,008 -> 422,904; Brotli 357,021 -> 354,285 (all RED). data chunk 273,090 -> 256,382.
  - turned green: vendorPdfLazy "every chains-half table stays out of the first-paint graph". smoke:boot PASS. engineChunkLazy 33/33.
  - vendorPdfLazy's goods roster wanted a row for src/domain/townEdit/weightWorking.js: added later (see roster below).

- e3 (vite.config.js): a derived engine-shared module that the TRUE first-paint source graph (main.jsx, lookups.js, kernel/**) does not reach rides a new lazy chunk `engine-shared-lazy` instead of EAGER engine-core (SOURCE_EAGER_MODULES; EAGER_MODULES and the eager data split unchanged). This is the rule the hand-kept excision lists approximate one rider at a time.
  - closure raw 1,346,515 -> 1,260,378; gzip 422,904 -> 395,292; Brotli 354,285 -> 331,471 (all RED: 84,886 / 21,293 / 17,477 over). engine-core 351,839 -> 265,707. engine chunk 961,991 -> 962,011.
  - smoke:boot PASS. Every tests/build file and the two architecture lazy tests run on e3 (86 files): 11 red, and each of the 11 is red on a fresh build of c97bd625 with the SAME failing cases (aiMediaProvenance, arrowHeaderAssets, brandDerivatives, domainGeneratorsBoundary, engineBundleReplay, engineServiceCore, engineServiceStoreParity, firstPaintNonJs, generationWorkerLazy, landingFixtureFreshness, vendorPdfLazy). No new red.
  - TRIED AND NOT KEPT: filing eager data from the true graph too: a data-lazy <-> engine-shared-lazy CYCLE, and only 25,393 raw saved.
- STOP 1, THE FIRST-PAINT BUDGETS (raw, gzip, Brotli): what remains over is in modules main.jsx reaches SYNCHRONOUSLY, e.g. main.jsx -> store/index.js -> store/settlementSlice.js -> domain/events/canonRelationshipLinkage.js -> domain/region/graph.js -> domain/region/deriveRegionalState.js -> domain/supply/listEntryGoods.js -> data/supplyGoods.js and (through supply/supplyLaws.js -> supplyAccount.js) data/supplyRecipes.js (105 kB before minifying; FIFTH JOIN 19 brought it), and settlementSlice -> domain/events/mutateEntities.js -> worldPulse/successorNpc.js, people/allegiance.js -> data tables. A lazy import there makes a store action wait on a download: a change of behaviour. PROPOSED SMALLEST ANSWERS: (i) behaviour-equal, a source split: give listEntryGoods.js the two names it reads (goodsOfListName, TRAILING_MARKS) from a leaf that does not import supplyAccount.js, so supplyRecipes.js leaves first paint (to be measured; likely not enough alone); (ii) the store's event lanes (domain/events/mutate*, canonRelationshipLinkage) loaded at action time like settlementGenerateAction.js: the chair's or the owner's ruling.
- STOP 2, THE RENDER-BLOCKING CSS (22,963 against 19,800): the one sheet is the five global sheets the eager graph imports (styles/a11y.css 20,458, index.css 15,862, styles/organic.css 8,446, styles/organicVars.css 3,443, styles/inkMark.css 2,629, before minifying). Under the budget only by deferring rules a first paint draws: a change of what a page shows at its first paint. PROPOSED: the owner names rules that may load late (a second, non-blocking sheet), or rules on the budget.
- STOP 3, THE ENGINE CHUNK (962,011 against 909,928): the engine is generation code; moving modules out only to shrink the measured chunk is the ledger move vite.config.js records as refused ("THE CURE IS THE PLACEMENT, NEVER THE CEILING"). PROPOSED: a measure of engine modules with consumers OUTSIDE the engine (the FIX-B2 method), each such leaf pinned out; if that cannot reach 909,928, the ruling is the chair's.

- s1i (STOP 1 (i), the chair's ruling of 14:44 UTC): new leaf src/domain/supply/listNameGoods.js holds TRAILING_MARKS and goodsOfListName letter for letter; supplyLaws.js re-exports both (every importer unchanged); listEntryGoods.js reads the leaf, so supplyLaws.js, supplyAccount.js and data/supplyRecipes.js leave first paint.
  - closure raw 1,260,378 -> 1,227,065; gzip 395,292 -> 389,113; Brotli 331,471 -> 326,402 (all RED: 51,573 / 15,114 / 12,408 over). data chunk 256,382 -> 223,069.
  - smoke:boot PASS. Green by name: supplyLaws, supplyPrintedNames, listEntryGoodsKeyed, believedMarketsTr3, priceListNames, importsReadKeyed, tradeLinks, supplyTablesLazy, engineChunkLazy. vendorPdfLazy: the same 5 cases red as at e3 (its goods-roster case stops at the missing weightWorking.js row, so the rows after it are not read by it).

- roster (the chair's item of 14:56 UTC, from FIX 1): AT THIS TIP data/economicData.js reaches first paint by NO road (vendorPdfLazy "every chains-half table stays out of the first-paint graph" green since e2; houseState.js excised and pinned to town-weight). weightWorking.js DID need its row: added to the roster in src/domain/goods.schema.js, "R | l | chains | direct | src/domain/townEdit/weightWorking.js" (a row added, none taken out). vendorPdfLazy's goods-roster case now green whole (missing, stale and wrong all empty), so the limit noted at s1i is closed. vendorPdfLazy: 4 red (engine size; raw, gzip, Brotli). tests/joins/goods.test.js and undercityStrataExistence.test.js green.

## BOOT 2 (seated 2026-12-21; order: (a) roster row, (b) STOP 2, (c) STOP 1 (ii), (d) STOP 3)
- (a) DONE by BOOT 1's 7fc5855d (the chair's word). Checked by name on 7fc5855d: build 0; smoke:boot PASS (634/634); vendorPdfLazy 4 red (engine size; raw, gzip, Brotli), the roster case green; firstPaintNonJs 1 red (render-blocking CSS 22,963).
- (b) STOP 2, piece 1, b4e8b3dd: organic.css's motion rules no eager module names (laydown, unfold, ruledraw, inkdarken, slipin, pageturn, impress, inkpulse, draftsettle, tallystrike, the arrival) move whole and in their order to src/styles/organicMotion.css; press, warm-dim and the reduced-motion block stay (eager users: Button.jsx, IconButton.jsx, theme.js). Imported first by each module that names a moved class: HomeHero, gallery/GalleryCard, GenerateWizard, map/AdvanceReport, primitives/Toast, map/WorldPulsePanel, organic/HouseColophon, map/PlacementsLayer.
  - render-blocking CSS 22,963 -> 19,968 (budget 19,800; RED, 168 over). smoke:boot PASS (634/634).
  - METHOD: a scratch build dumping each chunk's modules; eager = modules in the entry's static chunk closure (8 chunks); each rule of the five global sheets classed by a whole-token search of every class it names over src (js, jsx, ts, html): eager user, lazy users only, or none. NO rule of the five sheets is used by nothing in src (so none goes).
  - TIES CHECKED: a moved rule now loads after the global sheets; the only same-property rules on elements carrying a moved class are a11y.css's link-reach transition (higher specificity, wins as before) and dossierRail.css's .lk-dr animation (not a child the arrival selector reaches).
  - tests run by name, 91 files naming organic.css or a changed component: 12 files red, 39 cases, the SAME 39 red with the base sources (no new red). organicSamples' drift case red on the base and the same after.

- (b) STOP 2, piece 2, c13619e7: a11y.css's rules no eager module names (LINK REACH 1: .lk-verb[aria-pressed], .lk-db__choice .lk-verb[aria-pressed], .lk-sl-list a[aria-current]; CURES LOOK B 1 (18): the blotgold rule) move whole to src/styles/a11yLazy.css, imported by HomeLanding, edit/CardEditorDialog, edit/EditModeShell, home/LandingBelowFold, organic/Devices, organic/Manuscript, organic/SectionList, organic/samples/look/LookRail, settlement/EditVerb. DecreeRegistryPage and DossierBar pin their own import lists: they take the sheet through their importers (EditModeShell, its one importer; OutputContainer -> DossierRail -> SectionList, and LookRail).
  - render-blocking CSS 19,968 -> 19,684 (budget 19,800): GREEN. firstPaintNonJs 8/8. smoke:boot PASS. vendorPdfLazy the same 4 red.
  - tests run by name, 79 files naming a11y.css or a changed component: the red files and cases the same as with the base sources (decreeRegistryPage A10 green again once its own import was taken back).
  - (b) DONE.

- (c) STOP 1 (ii): STOPPED, nothing built. MEASURE (scratch build, the module graph from main.jsx, rendered bytes before minifying): the store's static edges into the event lanes (settlementSlice.js -> domain/events/*, -> canonEventCommandEntry.js; settlementLifecycleHelpers.js -> domain/events/*; canonEventCommandTransaction.js -> domain/events/*) hold 1,153,857 of the 3,885,084 rendered bytes main.jsx reaches. The campaign helpers' event edges add none (already off first paint).
  - THE RULING'S CONDITION ADMITS NO LANE: every action that reads a lane is synchronous and has a caller that uses it at once, unawaited. THE EAGER LIST (lane: action; a synchronous caller; rendered bytes that edge alone holds):
    - applyEvent.js (with eventPipeline, canonRelationshipLinkage, mutate.js, authoritativeCanonEventTypes, canonEventCommandEntry, lifecycle helpers' partyEventLinkage): applyEvent; EventComposer.jsx:408 "const entry = applyEvent(...)", settlementDeityHelpers.js (five returns), settlementPendingEditWriters.js:290, settlementSlice.js:1300; alone 3,321 (+2,893 entry, +1,184 types, +7,560 lifecycle).
    - previewEvent.js, stalenessKey.js: previewEvent; EventComposer.jsx:323 and 366 (not awaited; the preview is read from the store at the next render); 2,284 and 1,673.
    - batch.js: previewEventBatch, applyEventBatch; EventComposer.jsx:773, 778 (result read at once); 22,863.
    - undoEvent.js: undoLastEvent; Timeline.jsx:36 (result read at once); shared, 0 alone.
    - mutateEntities.js: destroySavedSettlement; DestroySettlementControl.jsx:91 (result read at once); shared, 0 alone.
    - If every lane but applyEvent went lazy, 195,782 rendered bytes would leave; all of them, 1,153,857.
  - FIGURES at 68f48c01 (unchanged by (c)): closure raw 1,227,156 (budget 1,175,492; RED, 51,664 over); gzip 389,163 (373,999; RED); Brotli 326,522 (313,994; RED). (Raw was 1,227,065 at BOOT 1's s1i: +91 from (b)'s sheet imports, the entry's list of lazy sheets.)
  - PROPOSED SMALLEST ANSWER (the chair's): the store's event actions become async with every caller awaiting (EventComposer, Timeline, DestroySettlementControl, the deity and pending-edit writers): a change of behaviour, so not built.

- (d) STOP 3, 26c8ae27 (vite.config.js): MEASURE (scratch build, the emitted graph at 7b549d09): 149 modules in the engine chunk; 31 have an importer in another chunk; 16 of those import nothing that lands in the engine (leaves), each pinned to `engine-leaf-<name>`: generators/economy/incomeLineSiblings, economy/finishedGoodsDemand, economy/nativeEconomicInputs, people/poolMap, people/dealingLinesOfTown, services/institutionServices, stressNarrative, generationContext, pipeline, demandProfile, recordBatteryFindings, institutionToggleReader, tradeCommodity, threatDefensePolicy; lib/proseSeams; domain/supply/depositWithholding. The 15 non-leaves (goals, npcStructure, narrativeGenerator, npcGenerator, castPowers, structuralValidator, generateSettlementPipeline, representatives, serviceClassifier, rareSecrets, ties, stressGenerator, factionLeaderSecret, weightPass, powerGenerator) import into the engine: not pinned.
  - engine chunk 962,011 -> 906,138 (ceiling 909,928): GREEN. Chunks that statically import the engine 51 -> 5 (GenerateWizard, TownAddingPage, composeInstantWorld, generationRequest, instantWorldBody): a real cut, not a ledger move. localPipeline keeps dynamic imports only.
  - smoke:boot PASS (650/650, no cycle). first paint raw 1,227,156 -> 1,226,988; gzip 389,163 -> 389,061; Brotli 326,522 -> 326,415 (all RED, see (c)).
  - tests run by name (VERIFY_DIST=1), every tests/build file and every test naming vite.config.js or manualChunks (110): 16 files red: BOOT 1's 11 at c97bd625 less firstPaintNonJs (green since (b)), and dossierStateProseProjection.contract, generationForkCensus, observedShapeReaders.walker, siteCoherenceRatchet, testRatchet, dmLayerGoldenIsolation, each red with the same cases on the base vite.config.js and none reading the build. vendorPdfLazy: 3 red (raw, gzip, Brotli); its engine case green.
  - (d) DONE.

- (c2) THE CHAIR'S RULING ON (c) (about 15:48 UTC, resent): NOT the async actions; ONE behaviour-equal unit, s1i's method: over the eager event-lane graph, each heavy module (the data tables first) whose eager importer reads only names a leaf can hold, split, one a commit, the budgets red first; if raw, gzip and Brotli do not all come under, stop and name the gap. MEASURE: the config's own source walk (main.jsx, lookups.js, kernel/**) and the eager data chunk's tables with their eager importers (rendered bytes before minifying).
  - BUILT 7d13a6ac: GOVERNMENT_FAMILY to data/governmentFamily.js (cultureOfficeTitles.js 21,406 rendered leaves first paint; reader institutions/backingBase.js). raw 1,226,988 -> 1,217,794; gzip 389,061 -> 386,729; Brotli 326,415 -> 324,392.
  - BUILT ebab30d1: brokerageLegalityOf with text, BROKERAGE_SERVICE_KEYS, BROKERAGE_TAG, brokerageServiceKeys, isInformationBrokerage to data/brokerageLegality.js (informationBrokerageTuning.js 9,698 rendered; reader people/cardVeil.js). raw -> 1,216,834; gzip -> 386,331; Brotli -> 324,187.
  - Each: smoke:boot PASS; tests naming the changed files run by name, the red files and cases the same as with the base sources (governmentNameClassifiers127: townRumors.js; dailyLifeDawn, tensionCause, npcConstraintPools, representatives, factLayers.walker).
  - NOT BUILT, with why (rendered bytes the importer edge holds):
    - region/graph.js 148,478 behind canonRelationshipLinkage's edgeIdFor: TRIED, measured 0: graph.js is also reached through region/index.js -> propagation.js (the applyEvent ripple); taken back uncommitted.
    - facts/drawDeclared.js 178,065 behind rulingPower's resolveSibling: resolveSibling needs resolveDeclared, the draw and the noting (factVocabulary): no leaf holds it.
    - people/allegiance.js's tables: institutionalCatalog.js 137,370 (eight eager importers read its rows and maps) and institutionBacking.js 21,806 (backingRowFor reads the whole ROWS table).
    - worldPulse/successorNpc.js's table: people/personMention.js 22,477: townRename.js also reads its printing functions (bareNameOf, laterMentionWords, qualifiedPossessiveOf); heldCardLine alone moves nothing.
    - region/deriveRegionalState.js's tables: supplyGoods.js 43,369 and goodBuckets.js 11,493 (listEntryGoods reads SUPPLY_GOODS and GOOD_BUCKETS whole; listNameGoods reads supplyGoodsOfName).
    - people/dmPowerLines.js 20,514 (hallCapture reads CAPTURE_LINES): the lines need the, agree, answerClause, namedAnswerClause, criminalsOf, powerPossessive; the leaf would carry most of the file.
    - bandLadders.js 8,045 (legitimacyPlace): the file declares itself the ladders' only address.
    - stressTypes.js 16,399 (STRESS_TYPE_MAP is the table) and finishedGoodsCategory.js 10,403 (finishedGoodsCategoryOf reads the whole index): no leaf.
  - STOPPED: THE THREE BUDGETS STAY RED, ON THE LIST TO FIX AFTERWARDS: raw 1,216,834 / 1,175,492 (41,342 over); gzip 386,331 / 373,999 (12,332 over); Brotli 324,187 / 313,994 (10,193 over). No budget moved; no async action.

## RED ON THE BASE (before any change), the tests run
- smoke:boot (above). tests/build/bootSmoke.test.js: 1 failed.
- tests/build/vendorPdfLazy.test.js: 10 failed (engine absent from closure; FIX-B2 chunks absent; engine size; raw, gzip, Brotli budgets; chains-half tables; goods roster; two prose-leaf rows). After: 8 failed, each also red on the base (engine-absent and FIX-B2-absent turn green).
- tests/build/engineChunkLazy.test.js: 5 failed. After: 2 failed (fortune-law and fortune-merits outside the entry closure), both also red on the base.
- tests/build/firstPaintNonJs.test.js: 2 failed. After: 1 failed (render-blocking CSS), also red on the base.
- the other 17 build and architecture tests that read vite.config.js or the harness, base beside cure (VERIFY_DIST=1): no case red on the cure that is green on the base. tests/architecture/engineCoreLazyEdge.test.js: 2 failed -> 0. Red on both, the same case: tests/build/cultureProfilesLazy.test.js (the corpus absent from the entry closure), tests/build/generationWorkerLazy.test.js (the worker's size ceiling). The other 14: green on both.

## BUILT, BY SHA
- 4d1cd25e: this STATE, (a).
- 69f61ece: (c) the two pins in vite.config.js and (d) the harness gap in scripts/boot-smoke.mjs.
- the commit that carries this line: the comparison in STATE.

## NOT FOUND
## NOT BUILT
- The entry chunk's static reach into coherence-lazy and data-lazy (first paint still 3,840,526 raw against 1,175,492): not a cycle, outside the order.
- The engine chunk's size ceiling, the render-blocking CSS budget, the fortune chunks' first-paint rows: red on the base, outside the order.
- houseState.js is pinned but NOT excised from the derived eager list (ENGINE_SHARED_DOMAIN_EXCISIONS), the house convention; the pin alone ends the cycle.
## FOR STRIKING
- scripts/boot-smoke.mjs: old, the harness's global scope lacked the window's EventTarget methods; new, they are defined bound to the window.
## SIGNED BY THE SEAT
- none.
## TESTS RE-AIMED
- BOOT 2, each a commit of its own (cause: STOP 2 moved the rules they read; the same checks, none loosened): tests/design/organicMotion.test.js 917660a4 (old: reads organic.css; new: organicMotion.css then organic.css); tests/design/deepCraftArrival.test.js 67d9acce (the same); tests/design/organicSamples.test.js 3e848ba9 (old: organic.css; new: the two sheets set back in their places, byte for byte the old sheet).

## RESUME PLAN
1. git fetch origin lane/boot-2026-12-21; check it out; npm ci; npm run build; npm run smoke:boot (expect PASS).
2. Order (seat BOOT 2): (a) done; (b) STOP 2 done (19,684 of 19,800).
3. (c) STOPPED (no lane qualifies; eager list above). (d) DONE (906,138 of 909,928). THE LIST IS DONE.
4. (c2) the chair's leaf unit: done and stopped (two leaves built). LEFT RED, the list to fix afterwards: raw 1,216,834 / 1,175,492 (41,342 over); gzip 386,331 / 373,999 (12,332); Brotli 324,187 / 313,994 (10,193). Nothing more is ordered.
5. Measure: VERIFY_DIST=1 tests/build/firstPaintNonJs.test.js, vendorPdfLazy.test.js; scratch chunk dump (a vite config spreading vite.config.js with a generateBundle plugin, never committed).
6. The one line to the chair is sent (list done, tip, figures). Nothing beyond the order is built.
