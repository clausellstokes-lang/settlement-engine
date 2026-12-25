# Red tests to settle: lists

105 red cases in 55 files, as the full run over the joined copy of 2026-12-25 (bc09b96a62) printed them. "Old" was red the day before too.

## tests/architecture/powerKindNameReads.test.js

- (old) a power's kind is read off its name only in the leaf, or where listed with its reason (POINT 124b K3, A4) every file that reads a power's name by a regex or a name table is listed, at its count
  `AssertionError: expected [ ...(8) ] to deeply equal []`
- (old) a power's kind is read off its name only in the leaf, or where listed with its reason (POINT 124b K3, A4) the list shrinks with the code: no row outlives its reads, none counts more than the file holds
  `AssertionError: expected [ Array(1) ] to deeply equal []`

## tests/architecture/printedTradeListsRoute.test.js

- (old) MS-1 ROUTES: no printing surface reads the raw trade lists past their one home every allowance still names a live read (the list only shrinks by an edit that says so)
  `AssertionError: expected [ ...(2) ] to deeply equal []`
- (old) MS-1 ROUTES: no printing surface reads the raw trade lists past their one home every raw read on a printing surface is a named allowance
  `AssertionError: expected [ ...(2) ] to deeply equal []`

## tests/copy/voiceMechanics.test.js

- (NEW) E2 voiceMechanics  -  src/data + src/domain string-literal ratchet (shrink-only) per-file debt exactly matches the baseline (grew  rewrite; fell  bank the win)
  `AssertionError: src/data/townOffers.js: baseline em:0 bang:0  current em:4 bang:0 : expected [ Array(1) ] to deeply equal []`

## tests/design/organicHousesTowns.test.jsx

- (old) CONDITION 7: each town's stored players' state is what the faces' projection hands a players' page today field by field, for every field the stored players' state keeps
  `AssertionError: expected [ ...(13) ] to deeply equal []`
- (old) the houses sample pages' towns: frozen records the roll renders from each tab and twin prints from each frozen state what it prints from a fresh birth of the same seed
  `AssertionError: expected [ ...(24) ] to deeply equal []`

## tests/design/organicPeopleTowns.test.jsx

- (old) each town's stored players' state is what a players' host hands its page today field by field, for every field the stored players' state keeps
  `AssertionError: expected [ ...(11) ] to deeply equal []`
- (old) the people sample pages' towns: frozen records the roll renders from, the ties held each tab and twin prints from each frozen state what it prints from a fresh birth of the same seed
  `AssertionError: expected [ ...(8) ] to deeply equal []`

## tests/design/organicSamples.test.js

- (old) organic craft  -  the phase-2 sample set each committed fixture is byte-identical to a fresh SSR render (drift guard)
  `AssertionError: look-overview-city.html is stale  -  regen with UPDATE_ORGANIC_SAMPLES=1: expected '<!doctype html>\n<html lang="en">\n<h...' to be '<!doctype html>\n<html lang="en">\n<h...' // Object.is equality`

## tests/docs/brandAndStyle.test.js

- (NEW) docs/BRAND_AND_STYLE.md says what the code holds quotes rules that stand in the files it names, with the numbers they hold
  `AssertionError: expected [ ...(15) ] to deeply equal []`

## tests/joins/supplyGoods.test.js

- (old) supplyGoods (h): read by nothing under src but the recipes' table, the account (unit T) and the rumours no file under src imports the table but src/data/supplyRecipes.js, src/domain/rumors/townRumors.js and files under src/domain/supply/
  `AssertionError: expected [ 'src/data/townOffers.js', ...(3) ] to deeply equal []`

## tests/lint/appVoice.walker.test.js

- (old) the app does not speak of itself: the walker every line of the reach that breaks a rule is a row of the register (else: cure the line)
  `AssertionError: a line breaks the rule and no ruling keeps it: rewrite it: expected [ ...(7) ] to deeply equal []`

## tests/lint/arcaneClassifierCensus.walker.test.js

- (old) the arcane-spelling census (MG-3h / R-BLD-5) no alternation mixes arcane tokens with ambiguous ones outside the recorded set
  `AssertionError: A NEW arcane classifier is mixing unambiguous tokens with ambiguous ones. That is the W-K2 shape and the L10-L12 class regrowing: a tower is masonry, a college is scholars, and an alternation that treats them as sp`

## tests/lint/barePopulationComparison.walker.test.js

- (old) X-46 3b, second arm (R-B4): a roll-band minimum is read only as a current tier's own band every roll-band reader in src is in the register, and every register row is a live site
  `AssertionError: a next-tier threshold reads TIER_STAMP_CUTS, not a roll-band minimum: expected [ ...(2) ] to deeply equal []`

## tests/lint/clampPrimitiveBaseline.test.js

- (old) clamp primitive baseline ratchet (code-quality-4) baseline exactly matches the files that still define a local clamp/clamp01
  `AssertionError: expected [ ...(69) ] to deeply equal [ ...(70) ]`

## tests/lint/contractTestAntiVacuity.walker.test.js

- (old) contract-test anti-vacuity walker Rule 2  -  no exhaustive claim is backed by a local literal in a non-deriving file
  `AssertionError: literal-union vacuity: tests/security/crisisMovesReaders.pglite.test.js::with nothing closed every move stands on every road; the houses that hold back, and what the settlement remembers of its seats, are on none, `

## tests/lint/deepCloneHotPath.test.js

- (old) deep-clone hot path (no bare JSON.parse(JSON.stringify) in store/domain) no bare JSON.parse(JSON.stringify) in src/store or src/domain (except clone.js)
  `AssertionError: expected [ ...(2) ] to deeply equal []`

## tests/lint/defenceFactReaders.walker.test.js

- (old) the court, the gate and a hired company by its other names have one reader (shrink-only) every file reads exactly its banked count, and no file reads outside the register
  `AssertionError: expected { ...(13) } to deeply equal { ...(12) }`
- (old) the defence facts have one reader (shrink-only) every file reads exactly its banked count, and no file reads outside the register
  `AssertionError: expected { ...(28) } to deeply equal { ...(28) }`

## tests/lint/economyReadModelCoverage.walker.test.js

- (old) economy read-model census  -  fail closed on an unclassified reader EXACT SET: every economy reader is classified, and no classification is stale
  `AssertionError: NEW economy read-model reader(s) with no classification. A surface that renders economicState / prosperity / activeChains / availableServices (or the quick guide, whose "How it lives" truth folds them) must be plac`

## tests/lint/editDeclarations.walker.test.js

- (old) EM-A1  -  the declaration walker: pools, the pencil, the root join and the writers A8: EM-B2b  -  every world fact's inputKey is READ by the step its own tier1 names, the three superseded spellings are refused, and the lookahead is load-bearing
  `AssertionError: a bare substring join scores the refused spelling as a PASS: expected 8 to be 5 // Object.is equality`

## tests/lint/entropyRootCensus.walker.test.js

- (old) EP-0  the closure record, re-run rather than transcribed `createPRNG(` sites: 49 in src/domain, 67 whole-src; `generateSeed()` 11 hits / 8 call sites
  `AssertionError: expected 52 to be 49 // Object.is equality`

## tests/lint/factLayers.walker.test.js

- (old) nothing reads at or above its own layer (shrink-only) LEAVES: the tree reads exactly the register
  `AssertionError: expected { warState: [ 'economicState' ], ...(8) } to deeply equal { warState: [ 'economicState' ], ...(7) }`
- (old) nothing reads at or above its own layer (shrink-only) READERS: every file reads exactly its banked LINES (by content, each with its reason), and no file reads outside the register
  `AssertionError: expected { ...(136) } to deeply equal { ...(128) }`
- (old) the layer table covers every leaf and every pool every leaf declares exactly the strata it touches, and every stored field it reads is placed
  `AssertionError: expected [ { id: 'ironAtHand', ...(3) }, ...(2) ] to deeply equal []`

## tests/lint/generationForkRegistry.contract.test.js

- (old) EM-P2  -  the generation fork register: totality, derivation, and Tier 2 against source A2  -  totality by construction: the register's pair set is the live registry's, in both directions and in its order
  `AssertionError: the register declares one row per live pair: expected 82 to be 83 // Object.is equality`

## tests/lint/governmentNeverAPower.walker.test.js

- (old) (d) the lists that may only get shorter the readers of the marked row's name
  `AssertionError: a government is printed by governmentNameOf; the power in the seat is seatPowerOf. No file is added here: expected [ ...(2) ] to deeply equal []`
- (old) (e) the guard bites (d) red with one reader more, in a file of the list and in a new one
  `AssertionError: expected [ ...(3) ] to have a length of 1 but got 3`

## tests/lint/heldKeyWriterCensus.walker.test.js

- (old) EM-R1  -  the writer census of every held key A3  -  the FUNCTION-LEVEL roster is live and exact, and its discovery set is closed
  `AssertionError: the assembly step calls an imported symbol no roster or exempt row names: expected [ Array(50) ] to deeply equal [ Array(46) ]`

## tests/lint/houseDescReader.walker.test.js

- (old) S-A-4: one reader for a house's description ARM 2: every .desc read in the print layers is in the inventory, at its count
  `AssertionError: a house's description prints through institutionDescShown with its audience; justify any other read here: expected [ ...(2) ] to deeply equal []`

## tests/lint/institutionLabelSeam.census.test.js

- (old) the institution label seam  -  the habitat is exactly the frozen one no surface prints a raw institution name outside the reasoned rows
  `AssertionError: expected [ Array(1) ] to deeply equal []`

## tests/lint/mutationCoverageManifest.test.js

- (old) mutation-coverage manifest  -  the totality contract (E-A) TOTALITY: every enumerated invariant file has a manifest entry
  `AssertionError: Invariant test file(s) with NO mutation-coverage entry. For each: plant a regression in scripts/mutation-sweep.sh proving it reds (preferred), or add a rationale entry to scripts/mutation-coverage-manifest.json wit`
- (old) mutation-coverage manifest  -  the totality contract (E-A) no stale entries: every manifest invariant key is an enumerated, existing file
  `AssertionError: manifest entries whose file vanished or left the enumeration rule  -  remove or update them: tests/domain/townEdit/placesAnew.test.js: expected [ Array(1) ] to deeply equal []`

## tests/lint/nameListColumns.walker.test.js

- (old) THE NAME-LIST CENSUS  -  every dossier list of short rows is ruled on TOTALITY: every list site the scan finds carries a written verdict
  `AssertionError: A dossier list site has no ruling. Decide what its rows ARE and add a row to RULED: columns  -  short rows (a name, or a name and one band word): render it through NameColumns prose  -  the row carries a sentence: `
- (old) THE NAME-LIST CENSUS  -  every dossier list of short rows is ruled on no stale rulings: every RULED key is a site the scan still finds
  `AssertionError: A ruling names a list site that no longer exists (renamed subject, deleted list, or a row that grew a sentence and left the scan). Delete the row rather than leaving slack for the next arrival: src/components/new/t`

## tests/lint/newsHeadlineContract.walker.test.js

- (old) (the file itself)
  ``

## tests/lint/noGreenWords.test.js

- (old) no green words every row of the list still leaves something
  `AssertionError: expected [ Array(1) ] to deeply equal []`

## tests/lint/noLegacyFactionReaders.walker.test.js

- (old) no legacy faction readers outside FPZ (PEOPLE-5, M-2; landed by PEOPLE-LAND) every read outside the FPZ list is red; zero at the landing
  `AssertionError: expected [ ...(16) ] to deeply equal []`
- (old) the retired per-card fields: every remaining site is a named row (PULSE-SITES, S3) the scan of src/ equals the named list exactly (shrink-only)
  `AssertionError: a retired-field read NOT on the list (cure it, or name it with its class): expected [ Array(1) ] to deeply equal []`

## tests/lint/observedShapeReaders.walker.test.js

- (old) reader-with-no-writer ratchet: the EXECUTED corpus the producers ran and the corpus is not empty
  `AssertionError: expected { canonEventLogEntries: 1, ...(7) } to deeply equal { canonEventLogEntries: 1, ...(7) }`
- (old) reader-with-no-writer ratchet: the frozen inventory the baseline is CONTENT-ADDRESSED, internally consistent, and every row is a real file
  `AssertionError: expected [ ...(4) ] to deeply equal []`
- (old) reader-with-no-writer ratchet: the live scan A1/A7: schema-7 filters narrow ordinary noise while explained writers stay banked live
  `AssertionError: expected 93 to be 95 // Object.is equality`
- (old) reader-with-no-writer ratchet: the live scan SHRINK-ONLY: no file exceeds its frozen ceiling, and no row has vanished
  `AssertionError: the live heuristic inventory must exactly match the frozen one. A lawful shrink is 'node scripts/check-observed-shape-readers.mjs --write' on a clean tree  -  it re-derives inventory, total and identities together `
- (old) reader-with-no-writer ratchet: the live scan THE ERASURE GUARD: no frozen row has vanished from the DETECTOR while its read still stands
  `AssertionError: A FROZEN ROW VANISHED FROM THE DETECTOR ITSELF, upstream of every post-filter. If the row is marked INSTRUMENT EROSION the read is still written and the detector stopped resolving it  -  that is NOT a repair and a `
- (old) reader-with-no-writer ratchet: the live scan the LIVE class-(a) worklist is exactly the rows the register still holds
  `AssertionError: the live scan and the frozen register disagree about which class-(a) rows are still outstanding  -  the register is stale, or a repaired identity has come back; re-derive the join before touching the pin below: exp`
- (old) reader-with-no-writer ratchet: the live scan the UNREVIEWED-UI cohort is ENFORCED, banked, and exactly its measured size
  `AssertionError: expected { files: 76, identities: 197, ...(2) } to match object { files: 73, identities: 180, ...(1) } (1 matching property omitted from actual)`
- (old) reader-with-no-writer ratchet: the live scan the provenance drift classifier separates a detector change from an input change THE LIVE ESTATE INSTANCE: a freshly re-minted baseline has NO drift at all
  `AssertionError: a DETECTOR SOURCE drifted since the mint  -  that needs a governed migration, not a re-freeze: expected [ 'package.json' ] to deeply equal []`

## tests/lint/oneList.walker.test.js

- (old) the one list: the walker every retired word in the reach is a row of the register (else: write the one word)
  `AssertionError: a retired word of T-49 point 4 and no row: write the one word: expected [ ...(2) ] to deeply equal []`

## tests/lint/oneSpelling.walker.test.js

- (old) THE ONE SPELLING: British in every word a person reads, the -ize ending kept THE PLANT, run in memory: a new American line is red, and a key, a joined word and CSS stay out of reach
  `AssertionError: expected 40 to be 3 // Object.is equality`
- (old) THE ONE SPELLING: British in every word a person reads, the -ize ending kept  every American form in the walk has its row (a new one is written British, or brought to the chair)
  `AssertionError: expected [ ...(37) ] to deeply equal []`
- (NEW) THE ONE SPELLING: British in every word a person reads, the -ize ending kept  no stale row: a cured string leaves the register (shrink-only)
  `AssertionError: expected [ Array(1) ] to deeply equal []`

## tests/lint/pageClashCensus.walker.test.js

- (old) the page clash census holds its register the fixed sample, rendered as the app renders it, prints exactly the register's rows
  `AssertionError: expected 'page-clash-census: 11 pages into /tmp...' to match /--sample: equals the register/`

## tests/lint/poolDominance.walker.test.js

- (old) no drawn pool prints more of one line than its register allows every drawn pool has a row, and every row is a drawn pool
  `AssertionError: expected [ ...(28) ] to deeply equal []`
- (old) no drawn pool prints more of one line than its register allows no ceiling sits loose above its measure
  `AssertionError: expected [ ...(4) ] to deeply equal []`
- (old) no drawn pool prints more of one line than its register allows no pool rises above its ceiling beyond its own noise, or crosses into dominance, on both readings; none collapses
  `AssertionError: expected [ ...(5) ] to deeply equal []`

## tests/lint/presumedThings.walker.test.js

- (old) ARM 1  -  the source  every source literal that names a thing declares it, or has its row
  `AssertionError: declare the thing on the line (needs or excludes, with its twin), never add a row: expected [ ...(60) ] to deeply equal []`
- (old) ARM 1  -  the source  no stale row: a cured line leaves the register in its own commit
  `AssertionError: expected [ ...(17) ] to deeply equal []`
- (old) ARM 3  -  the strip ban (W2-B-DECLARE item 3; record 288, ruling 1, B (iii))  no strip without its row: a new unwrap of a pool, in a shape the ban names, is red (draw it through a door)
  `AssertionError: draw a declared pool through drawDeclared / filterDeclared; never unwrap it first: expected [ ...(3) ] to deeply equal []`

## tests/lint/presumptionClasses.walker.test.js

- (old) the tree against its register no NEW undeclared line: every hit is banked (declare the line; the door never banks a new one)
  `AssertionError: expected [ ...(13) ] to deeply equal []`
- (old) the tree against its register no stale row: a cured line leaves the register (the close runs `node scripts/presumption-classes-door.mjs --shrink`)
  `AssertionError: expected [ ...(10) ] to deeply equal []`

## tests/lint/priceLines.walker.test.js

- (old) a sentence that states a price is said over on the stored prices, declares a price fact, or is allowed with its reason
  `AssertionError: expected [ Array(1) ] to deeply equal []`

## tests/lint/proseComposed.walker.test.js

- (old) A0b  -  the text claims every declared field and no other  THE SHIPPED CORPUS READING, printed and held SHRINK-ONLY
  `AssertionError: expected 2363 to be less than or equal to 2326`
- (old) GUARD THE GUARD  -  the inputs this file judges are the real ones the corpus, the census and the relation leaf are the shipped ones, not empty stubs
  `AssertionError: the shipped state corpus: expected 3205 to be 3192 // Object.is equality`

## tests/lint/proseCorpusBytes.test.js

- (old) the prose byte ratchet  -  the roster and the measurement (ARCH 10) RAW is EXACT: above fails, below demands the row be lowered
  `AssertionError: expected [ Array(1) ] to deeply equal []`

## tests/lint/proseDrawnAnchors.walker.test.js

- (old) proseDrawnAnchors  -  a literal state-prose sentence may not be a test anchor no NEW file carries a literal state-prose anchor, and no frozen row grows
  `AssertionError: A literal state-prose sentence is being used as a test anchor. Compute it instead  -  'drawnMember' / 'variantByVid' / 'poolMemberTexts' from tests/helpers/drawnProse.js  -  so a re-index, a rewrite or an appended `

## tests/lint/proseEntryContradiction.walker.test.js

- (old) the corpus loaders  -  fail-closed, and counted against the probe joins every annex row to its projected twin, so a breach can be cited by line
  `AssertionError: expected 2962 to be 2952 // Object.is equality`
- (old) the corpus loaders  -  fail-closed, and counted against the probe loads every home and reproduces the projection's own arithmetic
  `AssertionError: expected 3673 to be 3660 // Object.is equality`

## tests/lint/proseFamilyContract.walker.test.js

- (old) (the file itself)
  ``

## tests/lint/proseNumerics.test.js

- (old) prose numerics live-tree ratchet (exact legacy identity, shrink-only) a regenerated exact baseline cannot make an executed +1 leak green
  `AssertionError: expected [] to deeply equal [ ...(2) ]`
- (old) prose numerics live-tree ratchet (exact legacy identity, shrink-only) path + line + category + snippet debt exactly matches the committed baseline
  `AssertionError: A new prose numeric leaked, or legacy debt moved/fell. Humanize additions; when debt falls, regenerate once and review every removed row before committing the lower baseline.: expected [ Array(139) ] to deeply equa`
- (old) prose numerics live-tree ratchet (exact legacy identity, shrink-only) the baseline itself has exact, unique, source-verifiable identities
  `AssertionError: src/components/home/LandingArtifacts.jsx:231 no longer contains its frozen snippet: expected '/** * home/LandingArtifacts.jsx  -  the...' to contain '{town.pressure}'`

## tests/lint/proseWaveGate.walker.test.js

- (old) the CARTESIAN unit set is the attach set times the spines times the faces  ONE UNIT BUILDER: the gate and the lib agree on EVERY pool of a section
  `AssertionError: the units actually compared: expected 725 to be 720 // Object.is equality`

## tests/lint/proseWiringCensus.walker.test.js

- (old) SEAM car 5b  -  THE HOLDER CENSUS: the source of each construction (SITTING Q)  THE DRY READ: both modes, and the one that writes is not among them
  `AssertionError: the committed register is current at this tip: expected false to be true // Object.is equality`
- (old) SEAM car 5b  -  THE HOLDER CENSUS: the source of each construction (SITTING Q)  A CAPTURED RULING STRUCTURE MAKES THE STATE ORGANS INTERESTED, AND NO OTHER KIND
  `AssertionError: the licensed rows this captured city makes interested: expected 50 to be 16 // Object.is equality`
- (old) SEAM car 5b  -  THE HOLDER CENSUS: the source of each construction (SITTING Q)  EVERY MAPPING ROW IS CITED TO A PRODUCER THE TREE STILL CARRIES, and a false one reds
  `AssertionError: every holder-table citation is a live producer write: expected [ ...(3) ] to deeply equal []`
- (old) car 0  -  the committed JSON and its interlock the committed census is byte-identical to a fresh build, and the stamp is live
  `AssertionError: the committed file is current: expected 'stale-bytes' to be '' // Object.is equality`
- (old) car 0f  -  the ALIAS DRAFT: measured, nothing ratified, no leaf written the draft over the SHIPPED endpoints and read paths, with its evidence and its debt
  `AssertionError: candidate rows at this tip, docblock withdrawn: expected 42 to be 29 // Object.is equality`
- (old) the wiring census  -  TOTALITY over the corpus the VARIANT column closes, and reproduces the histogram the owner's ruling sizes
  `AssertionError: the R1 corpus holds this many variants: expected 3205 to be 3192 // Object.is equality`

## tests/lint/ruinFilterRoster.walker.test.js

- (old) ruin-filter roster ratchet (structural-prevention Pattern 2) every `.institutions` reader is COMPLIANT, EXEMPT or HANDS ON (a HANDS ON row only while its chain resolves)
  `AssertionError: expected [ ...(6) ] to deeply equal []`
- (old) ruin-filter roster ratchet (structural-prevention Pattern 2) the scan reads CODE  -  a `.institutions` in a comment or a quoted string never enrols
  `AssertionError: expected 160 to be 154 // Object.is equality`

## tests/lint/seedLoopTotality.walker.test.js

- (old) seed-loop totality walker (habitat removal) no NEW bare seed loop anywhere in the test corpus
  `AssertionError: expected [ ...(8) ] to deeply equal []`
- (old) seed-loop totality walker (habitat removal) the generation-facing quarantine is EXACT (a new, grown or unbanked offender reds)
  `AssertionError: the live generation-facing population must equal READMITTED_GENERATION_FACING EXACTLY  -  a new bare seed loop in a swept tree, or growth in a quarantined one, reds here: expected { ...(4) } to deeply equal { ...(1`

## tests/lint/serviceCategoryRegistration.walker.test.js

- (old) service-classifier registration ratchet (structural-prevention Pattern 2) classifyService is TOTAL over the corpus  -  every pair lands in a real bucket
  `AssertionError: expected [ 'Household levy' ] to deeply equal []`

## tests/lint/siteCoherenceRatchet.test.js

- (old) site-coherence contradiction ratchet (Wave 0  -  inventory freezing, never correctness) C1  -  the live row set equals the frozen baseline in both directions
  `AssertionError: THE CONTRADICTION INVENTORY MOVED. 'added' = new (terrain, siteKind, decisiveToken) identities, a regression until proven otherwise. 'grown' = a frozen row rose. 'shrunk' / 'vanished' = a row FELL or DISAPPEARED: t`

## tests/lint/sourceCitationIntegrity.walker.test.js

- (old) source citation integrity  -  the live estate ARM 2  -  ONLY-SHRINKS: no NEW past-EOF citation in a live document
  `AssertionError: NEW past-EOF citation(s) in live documentation, against tests/lint/.source-citation-baseline.json. Re-address the citation to the symbol its sentence names. This baseline never grows: a new row is a red, not an ent`
- (old) source citation integrity  -  the live estate the archival exclusion is still the set this walker documents
  `AssertionError: the archival roster moved. Re-measure, update archivalExclusionAtFreeze in tests/lint/.source-citation-baseline.json and the header of this file, and say in the commit which document changed class and why.: expecte`

## tests/lint/styleLaw.walker.test.js

- (old) the style walker  -  the ratchet at the tree  no file's count of any struck phrase RISES above its baseline
  `AssertionError: the style law: a struck phrase rose (rewrite the line; the retired word's word is "power"): src/data/crisisServices.js :: faction 0 -> 6 src/data/crisisServices.js:446 "Faction information" src/data/crisisServices.`

## tests/lint/tuningRegister.walker.test.js

- (old) tuning register  -  the inventory is frozen and honest no file carries more bare decimals than the inventory banked
  `AssertionError: P3 is SHRINK-ONLY with new files at zero. A new bare decimal in the seeded pipeline is an unregistered dial; give it a name and a register row, or attribute the growth with a DECLARED_GROWTH ledger entry.: expected`
- (old) tuning register  -  the inventory is frozen and honest no file carries more unregistered named constants than the inventory banked
  `AssertionError: P2 is SHRINK-ONLY with new files at zero.: expected [ ...(18) ] to deeply equal []`
- (old) tuning register  -  the inventory is frozen and honest the measured tree matches the committed inventory exactly
  `AssertionError: the inventory is EXACT, both ways, including digests, leaves and dependents. A tuning value that moved without a refreeze is exactly the event this register exists to make visible. If the movement is legitimate, re`
- (old) tuning register  -  the inventory is frozen and honest the six ceilings never rise
  `AssertionError: every ceiling here is a banked MEASUREMENT of what the estate already is, so the only movement it permits is downward. Raising one is not a lane's act  -  TIME IS NOT THE CONSTRAINT, and a raised ceiling is a debt `
- (old) tuning register  -  units and bands are finite units are all-or-none per table
  `AssertionError: a HALF-united table is worse than an un-united one: it reads as enriched while leaving the keys nobody thought about silently unlabelled.: expected [ ...(2) ] to deeply equal []`

## tests/lint/wiringCensusDeclared.walker.test.js

- (old) tablePools reads every declaration channel (CENSUS-1i unit 2) every exported sibling set and text-keyed declaration column in src is a channel the walker reads, or ruled out by name
  `AssertionError: expected [ 'BASELINE_CONFLICT_SIBLINGS', ...(40) ] to deeply equal [ 'BASELINE_CONFLICT_SIBLINGS', ...(41) ]`

## tests/lint/writerReach.walker.test.js

- (old) writer-with-no-reader ratchet: the EXECUTED corpus and the closures the producers ran and the write population is not empty
  `AssertionError: expected 1793 to be 1759 // Object.is equality`
- (old) writer-with-no-reader ratchet: the MUTANTS THE GROWTH LAW IS EXECUTED: a live-derived register is green and ONE planted dark identity reds
  `AssertionError: expected [ 'accusedNid on osr001', ...(187) ] to deeply equal []`
- (old) writer-with-no-reader ratchet: the MUTANTS THE MUTANT REDS: a synthetic written key on a judged shape with no reader is DARK, unregistered, ceiling 0
  `AssertionError: expected [ ...(189) ] to deeply equal [ '__plantedWrittenKey on settlement' ]`
- (old) writer-with-no-reader ratchet: the MUTANTS THE SWAP MUTANT: a new dark identity at constant count reds with its identity named
  `AssertionError: expected 1415 to be 1407 // Object.is equality`
- (old) writer-with-no-reader ratchet: the frozen register the declared DARK register is structurally lawful and every row is live-verified
  `AssertionError: expected 'ca5c7398e4ec8e8527a1917cf5087fd90a59d...' to be '544862d503be67f7b78571a539810c9bc8929...' // Object.is equality`
- (old) writer-with-no-reader ratchet: the frozen register the frozen shapesDigest EQUALS the in-process digest of corpus.shapes  -  two executions of one builder are one corpus by bit, not by count
  `AssertionError: expected 'f47cfd8c7dfc7eb8ac6d9f106157c158b2ddf...' to be 'ae80161c7d49af0e94a5fd9419fcf4f0d756d...' // Object.is equality`
- (old) writer-with-no-reader ratchet: the frozen register the surfaceReach grammar round-trips: parse(format(reach)) equals reach for every LIT identity
  `AssertionError: _institutionToggles on _config is missing from the frozen surfaceReach: expected 'campaign-pdf=N dossier-pdf=N web-tran...' to be 'campaign-pdf=N dossier-pdf=N web-disp...' // Object.is equality`
- (old) writer-with-no-reader ratchet: the lit-dial arm the lit arm changes no draw: the walker corpus is byte-identical beside the lit one, and the dials are passed on the arm's own configs
  `AssertionError: expected 'f47cfd8c7dfc7eb8ac6d9f106157c158b2ddf...' to be 'ae80161c7d49af0e94a5fd9419fcf4f0d756d...' // Object.is equality`
- (old) writer-with-no-reader ratchet: the live judgment every DARK identity is REGISTERED or BANKED  -  the shrink-only comparison is clean
  `AssertionError: a DARK identity nobody rowed or banked is ceiling 0: expected [ 'accusedNid on osr001', ...(187) ] to deeply equal []`
- (old) writer-with-no-reader ratchet: the live judgment the banked cohort is exact  -  a member now LIT or no longer written is stale, never silently spent
  `AssertionError: expected [ 'activity on osr001', ...(178) ] to deeply equal []`

## tests/scripts/implementationPackets.test.js

- (NEW) IA-1 implementation packet manifest and capsule discharges a row whose subject an authorized ruling removed, and refuses an uncited retirement
  `AssertionError: expected { ok: false, ...(1) } to deeply equal { ok: true, errors: [] }`
