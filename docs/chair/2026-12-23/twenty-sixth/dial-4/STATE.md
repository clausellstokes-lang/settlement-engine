# DIAL 4, STATE: THE REGISTERS AND THE LONG RUNS

Lane `lane/dial-4-2026-12-23`, cut from 9ecfa1293a, the forge's tip c603fdb68 merged plainly.

## REPORT
- Part 3 is done: every register is taken again on the forge's tip, each in its own commit; no letter under `src` is changed.
- The two long runs: `mergeLadderHeldKeys` 8 of 8; `editCorpusRatchet` 8 of 8 after one figure (143, now 150, traced to 51275a65a).
- Before, 40 cases of the thirteen register suites were red. Now 8 are, all on purpose: 3 are yours to sign, 5 wait for your word:
  the ruin roster 1, the writer reach's size 1, the presumption classes 1, the presumed things 2.
- FIRST FOR YOU: a ruined house is still listed among those that hold back (`houseBonds.js`), on the Power page and in the forge. A real
  fault, not cured, because it is what a forge reads.
- THEN: the writer reach's map is over its size; 88 new lines and strip sites need your word; one forged sentence is printed nowhere.
- The mutation manifest needed no row. It and the wiring census move once more at the join: the commands are at the end.

## RECORDED (surface; old, new; the cause; the commit)
- `lint/presumptionClasses`: 76 rows carry their line's new spelling, count and ceiling 2167 as before. Cause 3. 4f0e41797.
- `lint/presumedThings`: 102 rows respelt; 37 rows and 3 strip sites leave (7 lines that no longer name the thing, 30 second rows of a
  line banked twice). 6012 rows, now 5975. Cause 3; the strip sites left
  with the rumours page's rebuild. a92f36e9a.
- `lint/wiringCensusDeclared`: one name declared as no text table (`NAME_PART_DECLARATIONS`). 165065f22.
- `lint/proseWiringCensus` and `docs/content/wiring-census.json`: licensed 125, now 131; without a source 733, now 727; fields 210 and
  879, now 233 and 856; the watch 25, now 48; flagged 47 (44), now 53 (50). Cause: 9ac018800, kept unread by the merge cff92ffce. 15da6bd39.
- `lint/ruinFilterRoster`: readers 146, now 150; one exemption. 2f51ae866. One case stays red, below.
- `lint/proseCorpusBytes`: economy 217291, general 312503, stressors 149043, war and faith 182103, the causal prose 200019 (1 to 6
  letters each). Cause 3. e005bf8ab.
- `lint/proseNumerics`: 151 rows, now 148; bare figures 105, now 102. Three lines left the person's page; the helper reads "per cent" as it
  reads "percent" (cause 3 had made it blind). f11de0cfc.
- `samenessHideable.houseReadings.json`: 7 of 475 rows of "hand" respelt, the houses the same. Cause 3. fdb6bd844.
- `property/editCorpusRatchet` A3: groups judged 143, now 150. Cause: 51275a65a, bisected on the four towns that moved. ffa630450.
- `lint/observedShapeReaders`: act 2 of schema 49. 1552 identities before, 1799 now; the bank 85 reads on 58 addresses, now 95 on 66. 290 new
  rows and 8 grown ones, each read and admitted by its writer; 43 gone, 2 lower. The walker's own figures with it. 9fe08215c.
- `lint/writerReach`: the one rebank. The bank 1379, now 1376: 131 stale rows out, 128 in. The families and their reasons are below. 2041c956a.
- GREEN AND NOT MOVED: `lint/tuningRegister` 76 of 76, `build/domainGeneratorsBoundary` 4 of 4, `lint/mutationCoverageManifest` 10 of 10,
  `domain/mergeLadderHeldKeys` 8 of 8.

## THE SHAPES' 298 ROWS, BY THE WRITER EACH WAS READ TO
- The seat law's own fields, which the corpus is born without (the seat, the crisis's moves and what it holds): 71. Bound to the wrong shape
  by a name, the value read is another object: 65. An older form the reader still opens: 46. A row of the save: 30. A setting: 27. The
  campaign's or the simulation's writer: 25. The maker's own change of a town: 22. A writer that runs on a condition: 12.
- Of the 45 gone or lower, 28 are reads that still stand and that the instrument no longer binds; the rest left with their code.

## WRITER REACH, THE REASON BESIDE EACH FAMILY
- (a) Powers as keys (`leaderNpcIds`, `clockStages`, `fac.*`): the powers' simpler names. The same facts under new keys.
- (b) A person's state keyed by the person (`weakness`, `proud`, `originTick`, `priorCauses`, `resolveHold`): people and houses have new
  names. The same facts under new keys.
- (c) The staple's own numbers (`expected`, `substitute`, the mix, the kinds): new in `src/generators/stapleOf.js`; the engine alone reads them.
- (d) Read by the simulation alone (`interpretedAtTick`, `routeAccess` on changes, `drift`): no reader changed; the map's file left what a page loads.
- (e) No page draws it since the pages' new look (`needColor`, `background` on readiness, `processingTags`): the field is left in the record.
- (f) `externalMillNote`: see FOR THE CHAIR 3.

## FOR THE CHAIR
1. A RUINED HOUSE STILL HOLDS BACK. `src/domain/institutions/houseBonds.js` (lines 66 and 116) reads the whole roster: a house set to ruined
   is still listed among those that hold back (measured in a siege, three places). The Power page and the forge both read it. Not exempted:
   `lint/ruinFilterRoster` stays red by this one row. The cure is `!isRuined(house)` at both places; it is what a forge reads, so not made.
2. THE WRITER REACH'S MAP IS OVER ITS SIZE. `surfaceReach` holds 1,436,554 letters and its case asks for less than 1,300,000: red, not raised.
   Three quarters of it is one row for each fact of each person. A raise to 1,500,000, or one pattern row for all persons (the note in the
   walker proposes it), is yours to choose.
3. A SENTENCE NOBODY SEES. The forge still writes `externalMillNote` ("Grain is carried out of the settlement to be ground, and the toll taken
   there leaves no surplus flour to sell on."). The print read it on 2026-12-02; no page and no print reads it now. Banked as dark.
4. NEW LINES THAT THE TWO REGISTERS OF PRESUMED WORDS REFUSE BY THEIR OWN LAW. Classes, 18: foundingSeeds 5, townVoiceBritish 4,
   governmentWhyLines 3, governanceNarrative 2, crisisMoves, eventTellings, powerOthers and majorPowers 1 each. Things, 66: crisisMoves 23,
   townVoiceBritish 13, foundingSeeds 7, governmentWhyLines 7, eventTellings 4, powerSupport 4, HowToUse 3, and 1 each of
   institutionalCatalog, institutionDescPlain, descWordsBritish, powerOthers and majorPowers. Strip sites, 4: three of `rumorWords.js`, one of
   `npcStructure.js`. Read: names of houses in a table, a cause's own words (a siege's line names the siege), and the spelling's tables.
   They need your word or a door that banks them; the doors take none.
5. THE RULE "house: theater" DOES NOT READ "theatre" (`src/domain/facts/registeredWords.js`). Four lines left the register by their spelling
   and still stand: two of `institutionServices.js`, one of `institutionalCatalog.js`, one of `tradeGoodsData.js`. One word in the rule brings them back.
6. YOURS TO SIGN, UNTOUCHED: `lint/samenessHideable` RULE 1, PHASE 3 RULE 1 and TOTALITY.
7. SEEN BY THE SHAPES: `config.specialResources` is read in three places of the forge and written nowhere in `src`.

## LEFT, AND WHY
- Red by name and on purpose: `lint/ruinFilterRoster` 1 case (1), `lint/writerReach` 1 case (2), `lint/presumptionClasses` 1 case and
  `lint/presumedThings` 2 cases (4), `lint/samenessHideable` 3 cases (6).

## AGAIN AT THE JOIN (when the telemetry is in, in this order, each a commit)
1. The mutation manifest: `npx vitest run tests/lint/mutationCoverageManifest.test.js`; a new invariant file gets one row in
   `scripts/mutation-coverage-manifest.json` (a planted change, or a written reason); a file that left loses its row.
2. The wiring census: `node scripts/wiring-census.mjs`, then `npx vitest run tests/lint/proseWiringCensus.walker.test.js
   tests/lint/wiringCensusDeclared.walker.test.js`; commit `docs/content/wiring-census.json`.
3. If a file under `src` came with it: the shapes first, on a clean commit, `node scripts/check-observed-shape-readers.mjs`; a new row is
   read before it is admitted. Then `node scripts/check-writer-reach.mjs --report`, and only if it is red
   `node scripts/check-writer-reach.mjs --rebank --charter=<the signing's mark>`.
4. `npx vitest run tests/lint/ruinFilterRoster.walker.test.js tests/lint/proseNumerics.test.js tests/build/domainGeneratorsBoundary.test.js`.
