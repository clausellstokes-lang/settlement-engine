# OLD REDS, LISTS: the walkers, the censuses and the registers

Lane lane/old-reds-lists-2026-12-25, cut at 073c3e9ae1 from lane/join-7-2026-12-25, which is merged here up to dbfc17851b. The list is lists.md beside this file: 105 cases in 55 files.

## What stands

- Every case has its cause and its place in the table. What a test can hold now is green; what a register records once waits in "For the close", in one list and one script.
- Red on this lane, on purpose: 59 of the 105 cases, 58 of them registers of "For the close" and one the page "Who we are" (real faults, left). 46 are green. Whole list run on the merged tree on 2026-12-25; the spies' fence 9 of 9, its number unmoved; types, strict types and lint green (the push's own three gates); the 360 births the same as at 073c3e9ae1.
- Red beside the list, and not touched: tests/lint/tradeListWriters.walker.test.js (one case). 02a89cb01 and 24baedc1b, laid after the full run this list came from, write a trade list in src/domain/display/tradeListDisplay.js and src/generators/computeActiveChains.js without their rows. No list holds the file; it wants two plain rows, or a word from the builder of the economics.

## Real faults

### Cured

Each in a commit whose first line begins "REAL:" (the eighth with four false readers, 2c1ccc2f9). The words stand here letter for letter.

1. **Services page, the rival gangs (e60d7f943).** The service stored as "Faction information" was printed under that name in any settlement whose maker turns it on (it is off until then). The style law retired "faction" for a power. Before: "Faction information". After: "Gang information". Where: src/domain/display/institutionDisplayName.js. The stored name stays, since every table joins on it. The join cured it by the same words on the same day; its line stands.
2. **Search page, the line for Data and privacy (44f69da73).** No settlement: the page of the site. Before: "What we record, and how to delete your work or your account." After: "What is recorded about you, and how to delete your work or your account." Where: src/copy/searchPage.js.
3. **Support, two answers (44f69da73).** No settlement. Before: "... Try again later." After: "Your ticket was not created: too many messages this hour. Try again in an hour." and "Your reply was not sent: too many messages this hour. Try again in an hour." Where: src/copy/en.js.
4. **The power in the seat (9c711ab5b).** Two new files read the government's name to find the power in the seat; the guard of 2026-12 refuses that, since a government is no power. They ask the mark (`seatPowerOf`). No line moves: 360 births are the same byte for byte.
5. **Copies in the source (bf065b106).** A second clamp in people/standing.js, two clones through JSON (priceMoves.js, crisisCastsAnew.js), the criminals' words held twice in factionDynamics.js. No line moves: the same 360 births.
6. **The household levy's services (48f1945c8).** The levy's menu had no default kind, so a service a maker adds to it would have stood under goods and gear. It stands with the militia's ('employment'). No line of a birth moves.
7. **The toll gate (48f1945c8).** economicState.js asked for a gate by its name beside the one home of the defence facts. It asks the home. No line moves.
8. **The iron at hand (2c1ccc2f9).** factLayers.js placed it a layer too low: it reads the account of goods. It stands beside the timber at hand. No line moves.

No birth moved in any of these: the 360 births of a fixed list (six sizes, in peace and in eleven crises, five seeds each) have the same hash before and after.

### Left

1. **"Who we are" (src/components/howto/AboutManifesto.jsx), four lines.** The walker of the site's voice (tests/lint/appVoice.walker.test.js) refuses "we" and "us" in them. The page's words are the owner's own, so they wait for the chair: either the four lines get rows in the walker's register with that reason, or the owner words them anew. One case stays red.

Nothing else was found to be false on a page. Each register below was read for a real fault before it was called a record; what was read stands with its step.

## For the close

One list, in the order in which it must run. `scripts/close/oldRedsLists.sh` runs it (`--from <step>` goes on after a stop): it runs the doors, proves each, commits each, and stops with exit 10 where a hand is needed. It needs a clean and committed tree, a forge that no longer moves, and the golden files recorded. Its small helper is `scripts/close/oldRedsLists.mjs` (each verb reports; it writes only with `--write`), its causes `scripts/close/oldRedsLists.data.mjs`. Neither was run on this lane; steps 1 to 9, 19 and 20 were tried in a scratch copy that was thrown away (the hands of 6 and 8 with the figures below; the hand of 4 not), and each proof was green there. The figures are those of 2026-12-25 and will be measured again.

### A. What reads the sources alone

1. **Three seed loops.** `git apply --3way scripts/close/oldRedsLists.seedLoops.patch`: importCures and powerCards (list of facts), goodsExcludeHolds (list of forge-1). Each says every seed that fails, not the first; no assertion moves. It waits because those files are on other lists. Until then two cases of seedLoopTotality are red. With the patch both are green, tried in a scratch copy.
2. **Style walker.** `node scripts/lib/style-law-scan.mjs --record`. 29 counts fall, none rises.
3. **Stable pick ids, presumed things.** `node scripts/stable-pick-ids-door.mjs` (a check: 163 scopes, 1,830 ids, nothing to write). Then `node scripts/presumed-things-door.mjs`: `--shrink` (24 stale rows and 1 stale strip leave), `--bank 'after-base: join-2026-12-25' --base <the tip>` (64 lines), `--bank-strip not-a-draw <file> --base <the tip>` for six files (7 sites). The reason is new in the register and is the chair's to agree. Read line by line: names of houses in the passing trade and of offers, which are matched and not printed; the druids' own descriptions, printed only where they stand; the line on the clergy in the threat reading, which asks for clergy; one key of the table that asks for streets (powerSaysNeeds.js); texts of the Compendium and of the site's pages. None says a thing that may be missing. The seven strips cut a list for a search, and draw nothing.
4. **Presumption classes.** `node scripts/presumption-classes-door.mjs --shrink` (11 leave), then by hand: 15 new lines, four more than leave, so BASE_CEILING 2123 must rise by 4, or four lines be declared: the chair's. Read: two lines on privacy (site), one search pattern of powerPlaceNotes.js that only changed its file, five names of offers, three descriptions of a pit that speak of the pit itself, one opening a rule looks for, one line of the Compendium, and two keys of powerSaysNeeds.js, the very table that asks for the house or the streets a line speaks of. None is a fault.
5. **Bytes of the prose.** `node scripts/close/oldRedsLists.mjs prose-bytes --write`: defense.generated.js 301,745 -> 301,748 (b4f997d33, a sentence bettered in place); it stays under the end of its declared chain, 303,907, so no new row is owed.
6. **Figures in prose.** `... prose-numerics --write`: 142 -> 138 rows; rows leave with their lines and none joins (the verb refuses a new one). Then by hand the two ceilings go DOWN: 142 -> 138, floatInterpolation 99 -> 95.
7. **Wiring census.** `node scripts/wiring-census.mjs`, then `--check`. No row moves: the stamps of its sources and one byte.
8. **Tuning register, the causes.** `... growth --write` writes a declared row for each of 33 growths, with its commit and cause, and refuses one without a cause. Then the chair raises two ceilings: UNREGISTERED_NAMED_CEILING 541 -> 584, DECLARED_GROWTH_CEILING 14 -> 45; BARE_DECIMAL_CEILING falls 6985 -> 6945. The growth is named figures of new rules (the power of the houses, the harvest, the word for health) and of the search and the Chronicle, which weigh nothing in the forge. No signed value moved.
9. **Tuning inventory.** Its own door (TUNING_INVENTORY_REFREEZE, TUNING_INVENTORY_NOTE); it fails by design, the plain run after it is the proof.

### B. What reads the forge

10. **Generation forks, by hand.** The 83rd pair, powerEconomyReconcilePass|powerIntent|mutates (63a3c7d1b1: a power's figure follows its institutions), needs its row; pins 82 -> 83, mutating 26 -> 27. The measured row is printed by tests/generators/generationForkCensus.test.js (list of forge-1).
11. **Counts of the state prose, by hand.** The corpus holds 3,205 lines, 13 more: the siege's lines of c1fb5f3bf, and exactly those. proseComposed 3192 -> 3205; proseEntryContradiction 3660 -> 3673, 2952 -> 2962; proseWaveGate 720 -> 725; proseWiringCensus 3192 -> 3205, alias candidates 29 -> 42, rows of a captured city 16 -> 50. One figure rises that may only shrink: lines that claim less than they declare, 2,326 -> 2,363 (22 stood before the pass over the words, 15 came with it). They name no fact, and none says a false one: the chair's word.
12. **Site coherence, by hand.** tests/lint/.site-coherence-baseline.json, printed by UPDATE_SITE_COHERENCE_BASELINE=1. Joined: desert, river, preserved fish 3; forest, dunes, salt 1; plains, dunes, salt 1; plains, mountain flank, stone 1. Grew: hills, river, timber to 4; mountain, river, timber to 15; plains, mountain flank, coal to 14. Several fell. Why it is right: what is sold follows the account of goods since 4e973d016, and this register holds what the closed town map would draw. The map is closed; no page prints it. In 80 real births in a desert none sells sea salt.
13. **Which line stands most often.** `node scripts/census/pool-dominance.mjs --bank-new`, then `--tighten`. 28 pools joined or left, 4 ceilings are loose. Five shares rose and are the chair's: POLITICAL_FLAVOR heavy, five lines 1.0 over 0.9025; POLITICAL_FLAVOR stable, one line 0.22 over 0.1653; the outlook hooks 0.54 over 0.4563; bitter history, five lines 0.68 over 0.6495; imports 0.1412 over 0.1344. A share, no wrong sentence.
14. **Page census.** `node scripts/page-clash-census.mjs --workers=4 --out=<folder>` (about 40 minutes for each half of the 1,800 pages), the chair's hand, then `--from=<folder> --write`. Drawn here: all 900 pages of the first half and every sixth of the second, 1,044. One row rises from 0: "siege in force / siege coming", 11 pages (dp-city-53, -81, -95, -98, dp-hamlet-43, -103, -123, dp-town-11, -36, dp-village-32, -129). Read on four of them, it is no fault: since e8c9dd0b8 a house that a siege stops is described as in ordinary times behind its mark (dp-city-53, the fairs: "Stopped by the siege. Merchants come from other lands, and letters of credit are taken."), and the census sees the second sentence alone. Guild 3 pages (5 banked in that half), presence 1 (1); notes the final record refuses 33 (31), all of the three kinds the chair has read as true. Every page of the fixed sample now prints none of these lines, so its own guard against an empty proof is red: C:dp-village-43 takes the place of V:dp-hamlet-124, C:dp-metropolis-146 that of C:dp-metropolis-30.
15. **Sample pages.** LOOK_HOUSES_TOWNS=1, LOOK_PEOPLE_TOWNS=1 and UPDATE_ORGANIC_SAMPLES=1 on their three files of tests/design. Frozen records of births and drawn pages; the births moved by intent. Before it: 4043a2293c. In this order, since the pages are drawn from the towns.

### C. The contracts of the shapes, under the owner's signature

16. **The news of a year.** The three contracts of the news with their baselines, in one act (before it: 854831d65, 814d120f8, 494208f54, 3100faba0). The year is dealt anew: introductions 404 -> 395 or 396; the regional log's reach no longer meets roots 0 and 2 in this sample. No headline breaks the voice.
17. **The shapes' register, schema 49 -> 50.** Two acts, as 533a45557e and 9fe08215c9, because package.json, a source of the detector, moved at 888dda53d. 148 new reads in 77 files, 45 stale rows. Every new key was looked for by machine: each has a writer in src. Three write their own (went0, madeQuarrels, placeWas). The figures of the walker move with it: 95 -> 93, the three cohorts 73, 180, 250 -> 77, 198, 273; two rows of aiOverlayVerifier leave.
18. **The writers' reach.** `node scripts/check-writer-reach.mjs --report`, read it, then `--rebank --charter=<the row of the owner's word>`; pins 1759 -> 1794 and 1407 -> 1406. 187 keys that are written and not registered: shapes without a name whose numbers moved on, stages of the clock, ids of people, facts of the engine itself (guildPush, unity, resourceHistory). None is a thing a page says wrongly.

### D. Last, what counts the tree itself

19. **Guards without a row.** `... mutation --write`: 19 files get a rationale (their own first sentence and the commit that brought them), one row whose file is gone leaves (tests/domain/townEdit/placesAnew.test.js). A guard that joins until the close is taken in by itself: read the printed lines.
20. **Addresses.** Green now. Each signed record of the close is one more file under `tree` in tests/lint/.source-citation-baseline.json; a hand names it there and in the walker's header.
21. **The proof.** The whole list. What may stay red after it: the page "Who we are", until the chair has spoken.

## The table

Kinds: R real fault, S sample moved, W words changed by a decision, N a recorded number, list or file, T time or load.

| | file | case (its end) | kind | what was done |
|-|-|-|-|-|
| 1 | tests/architecture/powerKindNameReads.test.js | ...s a power's name by a regex or a name table is listed, at its count | N, a row of the list | done: the new readers stand named with their reason, one row that no longer reads leaves |
| 2 | tests/architecture/powerKindNameReads.test.js | ...de: no row outlives its reads, none counts more than the file holds | N, a row of the list | done: the new readers stand named with their reason, one row that no longer reads leaves |
| 3 | tests/architecture/printedTradeListsRoute.test.js | ...l names a live read (the list only shrinks by an edit that says so) | N, a row of the list | done: two new reads named, two dead ones out |
| 4 | tests/architecture/printedTradeListsRoute.test.js | ... one home every raw read on a printing surface is a named allowance | N, a row of the list | done: two new reads named, two dead ones out |
| 5 | tests/copy/voiceMechanics.test.js | ...bt exactly matches the baseline (grew  rewrite; fell  bank the win) | green | green at the first run on this lane: the join had it |
| 6 | tests/design/organicHousesTowns.test.jsx | ...day field by field, for every field the stored players' state keeps | N | close 15 |
| 7 | tests/design/organicHousesTowns.test.jsx | ...ach frozen state what it prints from a fresh birth of the same seed | N | close 15 |
| 8 | tests/design/organicPeopleTowns.test.jsx | ...day field by field, for every field the stored players' state keeps | N | close 15 |
| 9 | tests/design/organicPeopleTowns.test.jsx | ...ach frozen state what it prints from a fresh birth of the same seed | N | close 15 |
| 10 | tests/design/organicSamples.test.js | ...itted fixture is byte-identical to a fresh SSR render (drift guard) | N | close 15 |
| 11 | tests/docs/brandAndStyle.test.js | ... rules that stand in the files it names, with the numbers they hold | green | green at the first run on this lane: the join had it |
| 12 | tests/joins/supplyGoods.test.js | ... src/domain/rumors/townRumors.js and files under src/domain/supply/ | N, a row of the list | done: the four files that read the goods table since 4e973d016 are named |
| 13 | tests/lint/appVoice.walker.test.js | ...h that breaks a rule is a row of the register (else: cure the line) | R, and the owner's page | three lines cured (real faults 2 and 3); four rows of "Who we are" left for the chair |
| 14 | tests/lint/arcaneClassifierCensus.walker.test.js | ...on mixes arcane tokens with ambiguous ones outside the recorded set | N, a row of the list | done |
| 15 | tests/lint/barePopulationComparison.walker.test.js | ...er in src is in the register, and every register row is a live site | N, a row of the list | done: two readers named |
| 16 | tests/lint/clampPrimitiveBaseline.test.js | ...e exactly matches the files that still define a local clamp/clamp01 | R | cured: one clamp (real fault 5) |
| 17 | tests/lint/contractTestAntiVacuity.walker.test.js | ...xhaustive claim is backed by a local literal in a non-deriving file | W | done: the title of a test claimed "every"; it says what it reads |
| 18 | tests/lint/deepCloneHotPath.test.js | ....parse(JSON.stringify) in src/store or src/domain (except clone.js) | R | cured: one clone (real fault 5) |
| 19 | tests/lint/defenceFactReaders.walker.test.js | ...ds exactly its banked count, and no file reads outside the register | N, a row of the list | done: 9 -> 10 readers, counts as they stand |
| 20 | tests/lint/defenceFactReaders.walker.test.js | ...ds exactly its banked count, and no file reads outside the register | N, a row of the list | done: 9 -> 10 readers, counts as they stand |
| 21 | tests/lint/economyReadModelCoverage.walker.test.js | ... every economy reader is classified, and no classification is stale | N, a row of the list | done: valueNames in, magicView out (b821f0d39) |
| 22 | tests/lint/editDeclarations.walker.test.js | ...superseded spellings are refused, and the lookahead is load-bearing | W | done: re-aimed 5 -> 8, the three new steps that read by a declared key |
| 23 | tests/lint/entropyRootCensus.walker.test.js | ...n src/domain, 67 whole-src; `generateSeed()` 11 hits / 8 call sites | N, a row of the list | done: 49 -> 52 and 72 -> 76, each new root named by its commit |
| 24 | tests/lint/factLayers.walker.test.js | ...own layer (shrink-only) LEAVES: the tree reads exactly the register | R | cured: ironAtHand stands on its own layer (real fault 8) |
| 25 | tests/lint/factLayers.walker.test.js | ...tent, each with its reason), and no file reads outside the register | N, a row of the list | done: each new reader by its line, with its reason |
| 26 | tests/lint/factLayers.walker.test.js | ...ly the strata it touches, and every stored field it reads is placed | R | cured with case 24 |
| 27 | tests/lint/generationForkRegistry.contract.test.js | ...air set is the live registry's, in both directions and in its order | N | close 10 |
| 28 | tests/lint/governmentNeverAPower.walker.test.js | ...ists that may only get shorter the readers of the marked row's name | R | cured: the power in the seat is asked by its mark (real fault 4) |
| 29 | tests/lint/governmentNeverAPower.walker.test.js | ...d) red with one reader more, in a file of the list and in a new one | R | cured: the power in the seat is asked by its mark (real fault 4) |
| 30 | tests/lint/heldKeyWriterCensus.walker.test.js | ...ION-LEVEL roster is live and exact, and its discovery set is closed | N, a row of the list | done: four functions named |
| 31 | tests/lint/houseDescReader.walker.test.js | ...ry .desc read in the print layers is in the inventory, at its count | N, a row of the list | done: two reads named |
| 32 | tests/lint/institutionLabelSeam.census.test.js | ... no surface prints a raw institution name outside the reasoned rows | false reader | done: the Compendium's row reads a name of a catalogue row; it is asked by a helper |
| 33 | tests/lint/mutationCoverageManifest.test.js | ...E-A) TOTALITY: every enumerated invariant file has a manifest entry | N | close 19 |
| 34 | tests/lint/mutationCoverageManifest.test.js | ...tries: every manifest invariant key is an enumerated, existing file | N | close 19 |
| 35 | tests/lint/nameListColumns.walker.test.js | ... TOTALITY: every list site the scan finds carries a written verdict | N, a row of the list | done: new lists ruled on, dead rulings out |
| 36 | tests/lint/nameListColumns.walker.test.js | ...on no stale rulings: every RULED key is a site the scan still finds | N, a row of the list | done: new lists ruled on, dead rulings out |
| 37 | tests/lint/newsHeadlineContract.walker.test.js | (the file itself) | N | close 16 |
| 38 | tests/lint/noGreenWords.test.js | no green words every row of the list still leaves something | N, a row of the list | done: the row that leaves nothing is out |
| 39 | tests/lint/noLegacyFactionReaders.walker.test.js | ...E-LAND) every read outside the FPZ list is red; zero at the landing | N, a row of the list | done: the reads are named |
| 40 | tests/lint/noLegacyFactionReaders.walker.test.js | ...S, S3) the scan of src/ equals the named list exactly (shrink-only) | N, a row of the list | done: 590 -> 595 sites, line by line |
| 41 | tests/lint/observedShapeReaders.walker.test.js | ...: the EXECUTED corpus the producers ran and the corpus is not empty | N | close 17 |
| 42 | tests/lint/observedShapeReaders.walker.test.js | ...TENT-ADDRESSED, internally consistent, and every row is a real file | N | close 17 |
| 43 | tests/lint/observedShapeReaders.walker.test.js | ...ters narrow ordinary noise while explained writers stay banked live | N | close 17 |
| 44 | tests/lint/observedShapeReaders.walker.test.js | ...K-ONLY: no file exceeds its frozen ceiling, and no row has vanished | N | close 17 |
| 45 | tests/lint/observedShapeReaders.walker.test.js | ...ozen row has vanished from the DETECTOR while its read still stands | N | close 17 |
| 46 | tests/lint/observedShapeReaders.walker.test.js | ...IVE class-(a) worklist is exactly the rows the register still holds | N | close 17 |
| 47 | tests/lint/observedShapeReaders.walker.test.js | ...VIEWED-UI cohort is ENFORCED, banked, and exactly its measured size | N | close 17 |
| 48 | tests/lint/observedShapeReaders.walker.test.js | ...E ESTATE INSTANCE: a freshly re-minted baseline has NO drift at all | N | close 17 |
| 49 | tests/lint/oneList.walker.test.js | ...rd in the reach is a row of the register (else: write the one word) | R | cured: "Gang information" (real fault 1) |
| 50 | tests/lint/oneSpelling.walker.test.js | ...can line is red, and a key, a joined word and CSS stay out of reach | N, a row of the list | done: the search index is out of the walk with its reason, the register follows |
| 51 | tests/lint/oneSpelling.walker.test.js | ...has its row (a new one is written British, or brought to the chair) | N, a row of the list | done: the search index is out of the walk with its reason, the register follows |
| 52 | tests/lint/oneSpelling.walker.test.js | ...ept  no stale row: a cured string leaves the register (shrink-only) | N, a row of the list | done: the search index is out of the walk with its reason, the register follows |
| 53 | tests/lint/pageClashCensus.walker.test.js | ... rendered as the app renders it, prints exactly the register's rows | N | close 14 |
| 54 | tests/lint/poolDominance.walker.test.js | ...er allows every drawn pool has a row, and every row is a drawn pool | N | close 13 |
| 55 | tests/lint/poolDominance.walker.test.js | ...ne than its register allows no ceiling sits loose above its measure | N | close 13 |
| 56 | tests/lint/poolDominance.walker.test.js | ... noise, or crosses into dominance, on both readings; none collapses | N | close 13 |
| 57 | tests/lint/presumedThings.walker.test.js | ...every source literal that names a thing declares it, or has its row | N | close 3 |
| 58 | tests/lint/presumedThings.walker.test.js | ...e  no stale row: a cured line leaves the register in its own commit | N | close 3 |
| 59 | tests/lint/presumedThings.walker.test.js | ...f a pool, in a shape the ban names, is red (draw it through a door) | N | close 3 |
| 60 | tests/lint/presumptionClasses.walker.test.js | ...ry hit is banked (declare the line; the door never banks a new one) | N | close 4 |
| 61 | tests/lint/presumptionClasses.walker.test.js | ...he close runs `node scripts/presumption-classes-door.mjs --shrink`) | N | close 4 |
| 62 | tests/lint/priceLines.walker.test.js | ...stored prices, declares a price fact, or is allowed with its reason | N, a row of the list | done |
| 63 | tests/lint/proseComposed.walker.test.js | ... no other  THE SHIPPED CORPUS READING, printed and held SHRINK-ONLY | N | close 11 |
| 64 | tests/lint/proseComposed.walker.test.js | ... census and the relation leaf are the shipped ones, not empty stubs | N | close 11 |
| 65 | tests/lint/proseCorpusBytes.test.js | ...RCH 10) RAW is EXACT: above fails, below demands the row be lowered | N | close 5 |
| 66 | tests/lint/proseDrawnAnchors.walker.test.js | ... file carries a literal state-prose anchor, and no frozen row grows | N, a row of the list | done: 16 rows follow their line, one row out |
| 67 | tests/lint/proseEntryContradiction.walker.test.js | ...y annex row to its projected twin, so a breach can be cited by line | N | close 11 |
| 68 | tests/lint/proseEntryContradiction.walker.test.js | ...obe loads every home and reproduces the projection's own arithmetic | N | close 11 |
| 69 | tests/lint/proseFamilyContract.walker.test.js | (the file itself) | N | close 16 |
| 70 | tests/lint/proseNumerics.test.js | ... a regenerated exact baseline cannot make an executed +1 leak green | N | five false leaks taken out of the source; the rest: close 6 |
| 71 | tests/lint/proseNumerics.test.js | ...ne + category + snippet debt exactly matches the committed baseline | N | five false leaks taken out of the source; the rest: close 6 |
| 72 | tests/lint/proseNumerics.test.js | ...the baseline itself has exact, unique, source-verifiable identities | N | five false leaks taken out of the source; the rest: close 6 |
| 73 | tests/lint/proseWaveGate.walker.test.js | ...UNIT BUILDER: the gate and the lib agree on EVERY pool of a section | N | close 11 |
| 74 | tests/lint/proseWiringCensus.walker.test.js | ...THE DRY READ: both modes, and the one that writes is not among them | N | close 7 and 11 |
| 75 | tests/lint/proseWiringCensus.walker.test.js | ...LING STRUCTURE MAKES THE STATE ORGANS INTERESTED, AND NO OTHER KIND | N | close 7 and 11 |
| 76 | tests/lint/proseWiringCensus.walker.test.js | ...IS CITED TO A PRODUCER THE TREE STILL CARRIES, and a false one reds | N | done: holderTable.js cites the lines where resolveConfig.js stands now |
| 77 | tests/lint/proseWiringCensus.walker.test.js | ...ed census is byte-identical to a fresh build, and the stamp is live | N | close 7 and 11 |
| 78 | tests/lint/proseWiringCensus.walker.test.js | ...he SHIPPED endpoints and read paths, with its evidence and its debt | N | close 7 and 11 |
| 79 | tests/lint/proseWiringCensus.walker.test.js | ...olumn closes, and reproduces the histogram the owner's ruling sizes | N | close 7 and 11 |
| 80 | tests/lint/ruinFilterRoster.walker.test.js | ..., EXEMPT or HANDS ON (a HANDS ON row only while its chain resolves) | N, a row of the list | done: 154 -> 161 readers, each with its verdict |
| 81 | tests/lint/ruinFilterRoster.walker.test.js | ...  -  a `.institutions` in a comment or a quoted string never enrols | N, a row of the list | done: 154 -> 161 readers, each with its verdict |
| 82 | tests/lint/seedLoopTotality.walker.test.js | ...(habitat removal) no NEW bare seed loop anywhere in the test corpus | N, and a patch | six files say every seed that fails; three files of other lists: close 1 |
| 83 | tests/lint/seedLoopTotality.walker.test.js | ...facing quarantine is EXACT (a new, grown or unbanked offender reds) | N, and a patch | six files say every seed that fails; three files of other lists: close 1 |
| 84 | tests/lint/serviceCategoryRegistration.walker.test.js | ...vice is TOTAL over the corpus  -  every pair lands in a real bucket | R | cured: the household levy's services have their default kind (real fault 6) |
| 85 | tests/lint/siteCoherenceRatchet.test.js | ...  -  the live row set equals the frozen baseline in both directions | N | close 12 |
| 86 | tests/lint/sourceCitationIntegrity.walker.test.js | ...ARM 2  -  ONLY-SHRINKS: no NEW past-EOF citation in a live document | N | done: 25 dead addresses, by a banner or a true address; the roster grows at the close: close 20 |
| 87 | tests/lint/sourceCitationIntegrity.walker.test.js | ...state the archival exclusion is still the set this walker documents | N | done: 25 dead addresses, by a banner or a true address; the roster grows at the close: close 20 |
| 88 | tests/lint/styleLaw.walker.test.js | ...tree  no file's count of any struck phrase RISES above its baseline | N, a row of the list | done: "faction" in two reading patterns allowed by name; the falls are banked at the close: close 2 |
| 89 | tests/lint/tuningRegister.walker.test.js | ...honest no file carries more bare decimals than the inventory banked | N | close 8 and 9 |
| 90 | tests/lint/tuningRegister.walker.test.js | ...carries more unregistered named constants than the inventory banked | N | close 8 and 9 |
| 91 | tests/lint/tuningRegister.walker.test.js | ...nd honest the measured tree matches the committed inventory exactly | N | close 8 and 9 |
| 92 | tests/lint/tuningRegister.walker.test.js | ...  -  the inventory is frozen and honest the six ceilings never rise | N | close 8 and 9 |
| 93 | tests/lint/tuningRegister.walker.test.js | ...ster  -  units and bands are finite units are all-or-none per table | N | done: the unit of the ties' table is named |
| 94 | tests/lint/wiringCensusDeclared.walker.test.js | ...n column in src is a channel the walker reads, or ruled out by name | N, a row of the list | done: the rumours' declarations are ruled out by name |
| 95 | tests/lint/writerReach.walker.test.js | ...he closures the producers ran and the write population is not empty | N | close 18 |
| 96 | tests/lint/writerReach.walker.test.js | ...a live-derived register is green and ONE planted dark identity reds | N | close 18 |
| 97 | tests/lint/writerReach.walker.test.js | ...y on a judged shape with no reader is DARK, unregistered, ceiling 0 | N | close 18 |
| 98 | tests/lint/writerReach.walker.test.js | ... a new dark identity at constant count reds with its identity named | N | close 18 |
| 99 | tests/lint/writerReach.walker.test.js | ...DARK register is structurally lawful and every row is live-verified | N | close 18 |
| 100 | tests/lint/writerReach.walker.test.js | ...  two executions of one builder are one corpus by bit, not by count | N | close 18 |
| 101 | tests/lint/writerReach.walker.test.js | ...und-trips: parse(format(reach)) equals reach for every LIT identity | N | close 18 |
| 102 | tests/lint/writerReach.walker.test.js | ...side the lit one, and the dials are passed on the arm's own configs | N | close 18 |
| 103 | tests/lint/writerReach.walker.test.js | ...ity is REGISTERED or BANKED  -  the shrink-only comparison is clean | N | close 18 |
| 104 | tests/lint/writerReach.walker.test.js | ... member now LIT or no longer written is stale, never silently spent | N | close 18 |
| 105 | tests/scripts/implementationPackets.test.js | ...ect an authorized ruling removed, and refuses an uncited retirement | green | green at the first run on this lane: the join had it |

## How to run the proof again

- The light files: `npx vitest run --maxWorkers=2 $(grep '^## tests/' docs/chair/2026-12-25/old-reds/lists.md | cut -c4- | grep -vE 'writerReach|observedShape|pageClash|presumed|presumption|siteCoherence|poolDominance|newsHeadline|proseFamily|organic')`, about four minutes on four cores; read the exit code, not a pipe.
- The heavy files one by one or two beside each other: the same names. pageClashCensus and observedShapeReaders take the longest.
- The births: any fixed list of seeds through `generateSettlementPipeline`, hashed before and after.
- The close script reads itself: `sh -n scripts/close/oldRedsLists.sh`; its helper reports without `--write`.
