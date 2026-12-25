# Red tests to settle: forge-2

107 red cases in 48 files, as the full run over the joined copy of 2026-12-25 (bc09b96a62) printed them. "Old" was red the day before too.

## tests/generators/pdfCureCrimeGovtWaypoint.test.js

- (old) D-7b: crime is the government only where more than a smuggling waypoint stands a waypoint's town (the older law, no criminal power): no flag, and the birth writes none of its words
  `AssertionError: a waypoint alone raises no criminal governance  -  1 of 2 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [0] ["pdfcure-hamlet-1","hamlet`
- (old) D-7b: crime is the government only where more than a smuggling waypoint stands a waypoint's town (today, Organized Crime listed): no flag, and the birth writes none of its words
  `AssertionError: a waypoint alone raises no criminal governance  -  1 of 2 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [0] ["pdfcure-hamlet-1","hamlet`

## tests/generators/pipelinePinnedChoosers.test.js

- (old) EM-B2a3  -  the institution and power choosers consult the pin seam A1  -  the null change: an unpinned run and pins {} leave the golden corpus byte-identical
  `AssertionError: the pin consults moved generated output: expected [ ...(41) ] to deeply equal []`
- (old) EM-B2a3  -  the institution and power choosers consult the pin seam A6  -  the pin bag is never written through, and the uncloned control keeps that honest
  `AssertionError: expected 36 to be 33 // Object.is equality`

## tests/generators/pipelinePinnedMode.test.js

- (old) EM-B2a2  -  the pin primitive has ONE exported home: chooseOrPin lives on the runner A2  -  the lift moves nothing: the golden corpus, the draw count and the one-stream shape
  `AssertionError: the lift moved a byte of generated output: expected [ ...(41) ] to deeply equal []`
- (old) EM-P0  -  the pipeline seam: pins are consulted per chooser, on one stream A1  -  the null change: no pins and pins {} leave the golden corpus byte-identical
  `AssertionError: golden rows moved  -  version 1 of this packet moved 41 of 41 here: expected [ ...(41) ] to deeply equal []`
- (old) EM-R1b  -  a recordPath-less chooser is not counted against a record-built bag A5  -  EM-R1b: a supplied transient chooser is still handed back, and the unpinned path is inert
  `AssertionError: the golden moved: an unpinned run took a branch this member added: expected [ ...(41) ] to deeply equal []`

## tests/generators/powerEconomyFreshness.test.js

- (old) EM-R3  -  the power structure is final under a held pin A1  -  the replay does not run under a held structure: the DM roster survives a changed world
  `AssertionError: expected [ 'golden-master-v3', ...(49) ] to have a length of 52 but got 50`
- (old) EM-R3  -  the power structure is final under a held pin A3  -  the freshness assert is pin-aware at its three call sites
  `AssertionError: expected [ 'golden-master-v3', ...(39) ] to have a length of 29 but got 40`
- (old) EM-R3  -  the power structure is final under a held pin A4  -  the golden is unmoved by construction, and a held bag does move it
  `AssertionError: the pin-aware guards moved generated output with no pin bag: expected [ ...(41) ] to deeply equal []`
- (old) EM-R3  -  the power structure is final under a held pin A5  -  no new stream, no new draw, and the later mint disappears
  `AssertionError: expected 52 to be 49 // Object.is equality`
- (old) EM-R3  -  the power structure is final under a held pin A6  -  the receipt stays the record's and the trace refresher is a measured no-op
  `AssertionError: expected [ 'golden-master-v3', ...(33) ] to have a length of 26 but got 34`
- (old) bounded final economy - power reconciliation econ-power-freshness-875 consumes Moderate, not provisional Comfortable
  `AssertionError: expected 'Comfortable' to be 'Moderate' // Object.is equality`

## tests/generators/powersReadTheRosterP31.test.js

- (old) TAIL-POWERS-B-4 batch 8 (P31)  the powers lines read the roster, the conflicts and the land KEEP r2s-succession_void-metropolis-12: "Three powers stand almost level here..." still prints
  `AssertionError: expected '{"factions":[{"faction":"Nobility","p...' to contain 'Three powers stand almost level here'`

## tests/generators/projectionAgreement.test.js

- (old) F3: every member of the guard has a live subject in arm 2 each member's subject is live in at least one arm-2 birth
  `AssertionError: {"a terrain must-import":89,"a terrain strength":72,"a strategic yield clause":13,"a rolled resource with an access law":19,"an active chain on a resource with an access law":16,"a hook naming war":6,"a peacetime i`

## tests/generators/prosperityStanding.test.js

- (old) the standing label (R3): the label with no crisis in force, stored by prosperity's writer economicState.prosperityStanding is the probe's reading, on every pin
  `AssertionError: expected { ...(13) } to deeply equal { ...(13) }`
- (old) the standing label (R3): the label with no crisis in force, stored by prosperity's writer keepOfRecord reads the standing label, and an old save without it reads the label it has
  `AssertionError: v3build-hamlet-2: expected { bought: 0.N, funded: 0.N } to deeply equal { bought: 0.N, funded: 1 }`
- (old) the standing label (R3): the label with no crisis in force, stored by prosperity's writer the printed label is the label the tree printed before the change, on every pin
  `AssertionError: expected { ...(13) } to deeply equal { ...(13) }`
- (old) the standing label (R3): the label with no crisis in force, stored by prosperity's writer the stores are laid by at the standing label's share
  `AssertionError: expected { 'v3build-thorp-0': 1.4, ...(12) } to deeply equal { 'v3build-thorp-0': 1.4, ...(12) }`

## tests/generators/regenDerivedState.test.js

- (old) FIX-SECTION-REGEN  -  an NPC section regen derives the hall-capture state the full generation derives not vacuous: on every planted seed the regenerated cast earns a different hall than the born one
  `AssertionError: the regenerated cast earns a different hall on every planted seed  -  1 of 4 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [0] {"seed":`
- (old) FIX-SECTION-REGEN  -  an NPC section regen derives the hall-capture state the full generation derives the whole power structure but the conflicts address and what is derived from it agrees with the full generation
  `AssertionError: the regenerated power structure equals the full generation's but for the conflicts address and its echoes  -  1 of 4 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 an`

## tests/generators/rosterFinalUnderHeldRoster.test.js

- (old) EM-R2  -  the roster is final inside enrichNpcCoherence under a held roster A1  -  inert with no pins: the golden corpus and the coherence tail are byte-unmoved
  `AssertionError: a golden row moved with no pin bag anywhere: expected [ ...(41) ] to deeply equal []`

## tests/generators/rosterUnderworldNoName.test.js

- (old) the roster's informant names only the underworld the town has A3: the reader's town (a fence, no guild) speaks of the local underworld; a guild town keeps its guild
  `AssertionError: expected 'Bribes several officials to be treate...' to be 'On the payroll of the local underworl...' // Object.is equality`

## tests/generators/rulerPlaceLaw.test.js

- (old) the law of the ruler's place on the settled record the pass is called once, after the last write of a share and the settle steps, and before the relation rows are read
  `AssertionError: expected '\n if (finalCtx.settlement?.powerStr...' to match /powerStructure = withConflictRelation.../`

## tests/generators/safetyDescSpread.test.js

- (old) (a) the bar: no sentence of the safety line in more than N% of 150 places a size city: no sentence of safetyDesc in more than 22 of 150 places
  `AssertionError: expected [ ...(2) ] to deeply equal []`
- (old) (c) canonical at zero: a seedless call prints today's line in every composed branch Moderate (small place; village and up under each force; walls or none) and Unsafe with a garrison, byte for byte
  `AssertionError: expected [ 'moderate.garrison', ...(8) ] to deeply equal ArrayContaining{...}`

## tests/generators/safetyForceLines.test.js

- (old) the safety profile names only a force that stands (item 3) RED-FIRST #104: no "Local enforcement is present" where no garrison, watch or militia stands
  `AssertionError: LIVENESS ANCHOR [the Safe line says who keeps order]: the anchor sibling is missing from the collection, so the exclusion assertion below cannot distinguish "correctly excluded" from "the whole collection drifted a`

## tests/generators/seatDecidedAfterTheLastEconomy.test.js

- (old) a birth under the grid's law an occupier holds the seat with one government at every size, and the standing seat is decided beneath it
  `AssertionError: expected 'Burgvgtin' to be 'Burgvogt' // Object.is equality`

## tests/generators/selfVouchReceipt.test.js

- (old) the self-vouch line follows the receipt's battery judgment soak1k-176: the battery finds the contradiction and the page does not vouch
  `AssertionError: expected 'pass' to be 'needs_review' // Object.is equality`

## tests/generators/servicesSeverityPlaceholder.test.js

- (old) services  -  SEVERITY placeholder is retired the lawless recourse service reads the corrected prose and fires somewhere in the sweep
  `AssertionError: the lawless recourse service should be produced by at least one config: expected 0 to be greater than 0`

## tests/generators/siegeUnderground.test.js

- (old) under a siege the underground economy grows a criminal power of peace stands, and the rung never falls
  `AssertionError: town-2: expected 2 to be greater than or equal to 3`

## tests/generators/stapleMillBakersByBread.test.js

- (old) THE RULE: the roster differs by withdrawn mill rows and Bakers alone; the food record and the standing not at all r2r-city-32
  `AssertionError: expected { storageMonths: 8.8, ...(8) } to deeply equal { storageMonths: 8.8, ...(8) }`
- (old) THE RULE: the roster differs by withdrawn mill rows and Bakers alone; the food record and the standing not at all r2s-insurgency-metropolis-3
  `AssertionError: expected false to be true // Object.is equality`
- (old) THE RULE: the roster differs by withdrawn mill rows and Bakers alone; the food record and the standing not at all r2s-mass_migration-metropolis-0
  `AssertionError: expected { storageMonths: 14.8, ...(8) } to deeply equal { storageMonths: 14.8, ...(8) }`
- (old) THE RULE: the roster differs by withdrawn mill rows and Bakers alone; the food record and the standing not at all r2s-occupied-city-3
  `AssertionError: expected { storageMonths: 8.3, ...(8) } to deeply equal { storageMonths: 7.8, ...(8) }`
- (old) THE RULE: the roster differs by withdrawn mill rows and Bakers alone; the food record and the standing not at all r2s-succession_void-town-1
  `AssertionError: expected { storageMonths: 5.8, ...(8) } to deeply equal { storageMonths: 5.8, ...(8) }`
- (old) THE RULE: the roster differs by withdrawn mill rows and Bakers alone; the food record and the standing not at all r2s-wartime-city-3
  `AssertionError: expected { storageMonths: 7.8, ...(8) } to deeply equal { storageMonths: 7.8, ...(8) }`

## tests/generators/stapleWithheldPageReads.test.js

- (old) K9: the foodways sentence is composed from the sources less the withheld rows' r2s-wartime-city-3: the sources as drawn, the sentence and the identity's line of the fish alone
  `AssertionError: expected [ 'fish' ] to deeply equal [ 'fish', 'mill' ]`

## tests/generators/stapleWithheldTraceLine.test.js

- (old) a withheld Bakers row leaves its line, the roster step's and the cascade's r2s-politically_fractured-city-3
  `AssertionError: expected [ [ 'assembleInstitutions', ...(1) ] ] to deeply equal [ [ 'cascadePass', ...(1) ] ]`

## tests/generators/stewardNoteReadsWhole.test.js

- (old) COHERENCE-POWERS-8 #565  the steward's note reads whole rr2s-town-calm-rand-9 (the app's shape): "each would say it does", never "both would say themselves"
  `AssertionError: expected '["Hereditary landowners whose land ri...' to contain 'Which one actually governs depends on...'`

## tests/generators/stressFactionsClaimWhatTheRecordHolds.test.js

- (old) TAIL-POWERS-B-3 batch 6b  the stress factions and the bread hook claim what the record holds r2r-city-31: "a baker says he was told to raise it" does not print; "Bread went up twice this month, and one of the sellers says they were told to raise it." prints in
  `AssertionError: LIVENESS ANCHOR [r2r-city-31]: the anchor sibling is missing from the collection, so the exclusion assertion below cannot distinguish "correctly excluded" from "the whole collection drifted away". Fix the collectio`
- (old) TAIL-POWERS-B-3 batch 6b  the stress factions and the bread hook claim what the record holds r2s-wartime-metropolis-3: "Currently functioning smoothly: the war is going well enough that its authority isn't contested." does not print; "While the war goes well, 
  `AssertionError: LIVENESS ANCHOR [r2s-wartime-metropolis-3]: the anchor sibling is missing from the collection, so the exclusion assertion below cannot distinguish "correctly excluded" from "the whole collection drifted away". Fix `

## tests/generators/stressLateReRead.test.js

- (old) the insurgency summary: the strong line needs a rival of standing ON THE SETTLED RECORD each NEVER seed never held a rival of standing and prints the plain line (KEEP) (every row)
  `AssertionError: every NEVER seed prints the plain line  -  2 of 2 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [0] r2r-metropolis-26  -  r2r-metropoli`
- (old) the insurgency summary: the strong line needs a rival of standing ON THE SETTLED RECORD each RIVAL seed holds a rival of standing at the end and prints the strong line (red at 3f45e6fa9: the plain line) (every row)
  `AssertionError: every RIVAL seed holds a rival of standing at the end and prints the strong line  -  1 of 5 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first on`

## tests/generators/supplyAtSeam.test.js

- (NEW) the adapter at the seam look-city: the input asked of the birth at the seam is the stored record's own
  `AssertionError: expected { input: { tier: 'city', ...(7) }, ...(1) } to deeply equal { input: { tier: 'city', ...(7) }, ...(1) }`
- (old) the adapter at the seam r2r-city-0: the input asked of the birth at the seam is the stored record's own
  `AssertionError: expected { input: { tier: 'city', ...(7) }, ...(1) } to deeply equal { input: { tier: 'city', ...(7) }, ...(1) }`
- (old) the adapter at the seam r2r-metropolis-0: the input asked of the birth at the seam is the stored record's own
  `AssertionError: expected { input: { ...(8) }, unresolved: [] } to deeply equal { input: { ...(8) }, unresolved: [] }`
- (old) the adapter at the seam r2r-thorp-0: the input asked of the birth at the seam is the stored record's own
  `AssertionError: expected { Object (input, unresolved) } to deeply equal { Object (input, unresolved) }`
- (old) the adapter at the seam r2r-town-0: the input asked of the birth at the seam is the stored record's own
  `AssertionError: expected { input: { tier: 'town', ...(7) }, ...(1) } to deeply equal { input: { tier: 'town', ...(7) }, ...(1) }`
- (old) the adapter at the seam r2r-village-0: the input asked of the birth at the seam is the stored record's own
  `AssertionError: expected { ...(2) } to deeply equal { ...(2) }`
- (old) the adapter at the seam r2s-indebted-village-0: the input asked of the birth at the seam is the stored record's own
  `AssertionError: expected { ...(2) } to deeply equal { ...(2) }`
- (old) the adapter at the seam r2s-insurgency-metropolis-0: the input asked of the birth at the seam is the stored record's own
  `AssertionError: expected { input: { ...(8) }, unresolved: [] } to deeply equal { input: { ...(8) }, unresolved: [] }`
- (NEW) the adapter at the seam r2s-succession_void-city-0: the input asked of the birth at the seam is the stored record's own
  `AssertionError: expected { input: { tier: 'city', ...(7) }, ...(1) } to deeply equal { input: { tier: 'city', ...(7) }, ...(1) }`

## tests/generators/tailCrisisIronHooks.test.js

- (old) TAIL-CRISIS K9/K17: the peacetime iron hooks name no smiths, forge or iron merchants no FALSE words print, and the reworded line prints in their place
  `AssertionError: each FALSE town prints no false words, and the reworded line in their place  -  3 of 4 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [0`

## tests/generators/tailDefecon5RecordCures.test.js

- (old) (R3) one food ledger: the viability reads the writer's split, and its shortfall is the tab's KEEP r2r-city-20: both homes still read 1033 lb/day
  `AssertionError: expected [ 690, 690 ] to deeply equal [ 1033, 1033 ]`
- (old) (R3) one food ledger: the viability reads the writer's split, and its shortfall is the tab's KEEP r2s-under_siege-town-3: both homes still read 3202 lb/day
  `AssertionError: expected [ 3331, 3331 ] to deeply equal [ 3202, 3202 ]`
- (old) (R3) one food ledger: the viability reads the writer's split, and its shortfall is the tab's r2s-succession_void-metropolis-3: the view's shortfall is 6330 lb/day (the tab's), not 0
  `AssertionError: expected 2034 to be 6330 // Object.is equality`
- (old) (R3) one food ledger: the viability reads the writer's split, and its shortfall is the tab's r2s-wartime-metropolis-2: the view's shortfall is 20519 lb/day (the tab's), not 19232
  `AssertionError: expected 29209 to be 20519 // Object.is equality`

## tests/generators/tailDefeconExportSide.test.js

- (old) C1-E: a good is exported only where a house that digs, makes or works it stands (D18) GONE (every row): seed does not export the good no house works; it still exports its sibling
  `AssertionError: GONE: no town exports a good no house of it works, and each still exports its sibling  -  11 of 23 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the f`
- (old) C1-E: a good is exported only where a house that digs, makes or works it stands (D18) KEEP (every row): seed exports the good where its house stands
  `AssertionError: KEEP: each town exports the good its standing house works  -  4 of 11 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [6] ["r2r-town-10",`
- (old) C1-E: a good is exported only where a house that digs, makes or works it stands (D18) coal and peat are ungated by design: coal still leaves r2r-city-31, which works no coal
  `AssertionError: expected [ 'Transit trade', ...(16) ] to include 'Coal'`
- (old) D19: the docks of an air dock are not waterborne AIR (every seed) exports the airship freight service, not the waterborne one
  `AssertionError: AIR: each air-dock town exports the airship service and not the waterborne one  -  2 of 3 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one.`
- (old) D19: the docks of an air dock are not waterborne WATER (every row): seed, an airship dock beside a water house, keeps the water's service
  `AssertionError: WATER: each airship dock beside a water house keeps the water's word  -  3 of 3 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [0] ["r2s`

## tests/generators/tailDefeconMadeListTableRows.test.js

- (old) D33: flour, textiles, glass and pottery are made only where a house of the table makes them each KEEP town still lists the good its house makes (every row)
  `AssertionError: D33: every KEEP town still lists the good, and its house stands  -  2 of 9 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [5] ["r2r-metr`

## tests/generators/tailDefeconMadeListWhole.test.js

- (old) D30 (a): a made good is listed only where a house of the whole table makes or works it each GONE_A town lists no unmade good; it still makes its own (every row)
  `AssertionError: D30 (a): no GONE_A town lists the unmade good, and each still makes its own  -  3 of 13 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [`
- (old) D30 (a): a made good is listed only where a house of the whole table makes or works it each KEEP_A town still lists the good its house makes (every row)
  `AssertionError: D30 (a): every KEEP_A town still lists the good, and its house stands  -  1 of 3 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [2] ["r2`

## tests/generators/tailDefeconSafetyLines.test.js

- (old) TAIL-DEFECON batch 1: the safety lines say only what the record holds #16568 r2r-city-9 keeps "whoever controls their street"
  `AssertionError: premise: r2r-city-9: Dangerous, and a city: expected false to be true // Object.is equality`
- (old) TAIL-DEFECON batch 1: the safety lines say only what the record holds #16568 r2r-hamlet-54: not "whoever controls their street"; "Residents protect themselves through their neighbours, or by paying whoever is strongest."
  `AssertionError: LIVENESS ANCHOR [#16568 r2r-hamlet-54]: the anchor sibling is missing from the collection, so the exclusion assertion below cannot distinguish "correctly excluded" from "the whole collection drifted away". Fix the `

## tests/generators/tailDefeconServiceLines.test.js

- (old) the hire service needs a company for hire (row 03905) every seed (a city watch, no company for hire): no mercenary hire; its kept service is still exported
  `AssertionError: a city watch alone sells no mercenary hire, and each city keeps its service  -  1 of 3 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [2`

## tests/generators/tailDisplayCivic3V3.test.js

- (old) V3: the seven safety lines say only what their town bears each CURED row: the old line does not print; its twin does (every row)
  `AssertionError: every CURED row: the safety line says only what its town bears  -  1 of 8 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [7] ["r2r-town-`

## tests/generators/tailNarrativeRows.test.js

- (old) B1 the narrative text rows read the town (TAIL-NARRATIVE batch 1) the flagged sentence no longer prints, and its slot says what the town bears (every row)
  `AssertionError: the flagged sentence no longer prints  -  7 of 23 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [0] ["00053","r2s-under_siege-town-2","`
- (old) B1 the narrative text rows read the town (TAIL-NARRATIVE batch 1) the true sibling still prints where the record bears it out (every row)
  `AssertionError: the true sibling still prints  -  2 of 9 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [0] ["00053","r2r-hamlet-37","history",{}]  -  0`
- (old) B3 (N9) the political flavour claims no legitimacy the record lacks (TAIL-NARRATIVE-2 batch 3) the line that left the pool prints nowhere it printed; the slot holds a line of the same pool (every row)
  `AssertionError: the political flavour claims no legitimacy the record lacks  -  6 of 6 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [0] ["B00042","r2r`
- (old) B3 (N9) the political flavour claims no legitimacy the record lacks (TAIL-NARRATIVE-2 batch 3) the true siblings still print (every row)
  `AssertionError: the true siblings still print  -  1 of 2 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [1] ["political_heavy[1]","r2r-metropolis-36",{}`
- (old) B3 the origin line says where the place stands and what the record holds (TAIL-NARRATIVE-2 batch 3) the flagged origin line no longer prints, and the slot says what the record bears (every row)
  `AssertionError: the flagged origin line no longer prints  -  1 of 19 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [2] ["11941","r2r-metropolis-14",{},`
- (old) B3 the origin line says where the place stands and what the record holds (TAIL-NARRATIVE-2 batch 3) the true sibling still prints where the record bears it out (every row)
  `AssertionError: the true sibling still prints  -  2 of 6 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [4] ["the magic path the receipt holds","r2r-tow`
- (old) B4 the new lines claim no fight and no need the record lacks (TAIL-NARRATIVE-2 batch 4) the flagged line no longer prints, and the slot says what the record bears (every row)
  `AssertionError: the new lines claim no fight and no need  -  2 of 7 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [2] ["r2s-famine-metropolis-2",{},{}]`
- (old) B6 the founder agrees with the Origin row in place and purpose (TAIL-NARRATIVE-4 FB) the founder and the Origin row agree; the founder that could not be is gone or its row moved (every row)
  `AssertionError: the founder and the Origin row agree  -  2 of 11 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [1] ["r2r-metropolis-11",{},{},{}]  -  r`
- (old) B7 the notes, the wartime arrival and the accretion read the founding and the purse (TAIL-NARRATIVE-5, N18) the accretion never stands beside a row founded at a stroke; the founder or the row resolves and the pair agrees (every row)
  `AssertionError: the accretion beside no row founded at a stroke  -  1 of 6 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [4] ["r2r-metropolis-52",{}]  `

## tests/generators/tailTies2Batch1.test.js

- (old) TAIL-TIES-2 batch 1 NOT (T6): the reversed mentor ties no longer say the pair backwards; each second tie is written in the first tie's order
  `AssertionError: every reversed mentor town writes its second tie in the first tie's order  -  3 of 3 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [0] `
- (old) TAIL-TIES-2 batch 1 NOT (T6): under one ruler no tie line is about a vote; the tie keeps its kind; KEEP: a ruling body's town still prints it
  `AssertionError: under one ruler no tie line is about a vote and the tie keeps its kind  -  2 of 8 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [0] ["r`
- (old) TAIL-TIES-2 batch 1 NOT (powerSiblings): the occupied hamlets' seat lines claim no lord-free elders and no headman's orders; KEEP: a free hamlet's elders
  `AssertionError: expected 'The Feudal Stewardship keeps the seat...' to be 'The Headman\'s Authority keeps the se...' // Object.is equality`

## tests/generators/tailTies3Batch1.test.js

- (old) TAIL-TIES-3 batch 1 KEEP (a): a lesser trade house behind a leading one still reads its row
  `AssertionError: Heads the leading house in a trade that sends grain surplus out of the place.: expected false to be true // Object.is equality`
- (old) TAIL-TIES-3 batch 1 NOT (b): no rival claimant on a contested seat; each row says what the condition holds
  `AssertionError: no contested seat names a rival claimant  -  3 of 4 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [0] r2s-plague_onset-thorp-1  -  LIVE`

## tests/generators/tailTies4Batch1.test.js

- (old) TAIL-TIES-4 batch 1: a cargo needs an open route; scales and a shop need a market (T18) INSTEAD: a river town's cargo is lost on its way here (the sea line's twin keeps the draw)
  `AssertionError: every river town's cargo is lost on its way here  -  1 of 3 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [0] r2r-city-6  -  r2r-city-6`

## tests/generators/tailTies4Batch2.test.js

- (old) TAIL-TIES-4 batch 2: a tie gives its military end no office its house does not hold (T19, decided (B)) KEEP: the archetype's unchanged lines still print
  `AssertionError: KEEP: every archetype's unchanged line still prints  -  2 of 3 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [0] ["r2r-town-45","are ea`
- (old) TAIL-TIES-4 batch 2: a tie gives its military end no office its house does not hold (T19, decided (B)) NOT: the line that gave the card an office no longer prints; INSTEAD: the same tie prints the reworded line
  `AssertionError: NOT: every old office line is gone and its tie prints the reworded line  -  15 of 18 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [0] `

## tests/generators/tailTies4Batch3.test.js

- (old) TAIL-TIES-4 batch 3: a secret claims no investments the town has no house for (T21) KEEP: the row's stakes still print beside it
  `AssertionError: the row's stakes still print beside it  -  2 of 3 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [0] ["r2r-hamlet-32","a hamlet with no `
- (old) TAIL-TIES-4 batch 3: a secret claims no investments the town has no house for (T21) NOT: the old line is gone; INSTEAD: the same card holds the reworded row
  `AssertionError: the old line is gone and the same card holds the reworded row  -  2 of 3 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [0] ["r2r-hamlet`

## tests/generators/tensionTemplateDeclaration.test.js

- (old) URBAN-FIX D-1  -  a tension's words follow its own event's age D-1b: a tension whose own event is ABSENT from the timeline is not printed at all (the occupation's legacy)
  `AssertionError: no tension speaks of a past the timeline does not hold  -  1 of 6 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [0] 24  -  LIVENESS ANC`
- (old) URBAN-FIX D-1  -  a tension's words follow its own event's age eight of the 61: the referee's reader:tension-memory finds nothing on the rendered page
  `AssertionError: no tension names living participants of an event past living memory  -  4 of 8 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [0] 552  -`

## tests/generators/terrainPoolsHookLines.test.js

- (old) soak1k-921, a town in the hills on a road no NPC goal or hook of a landlocked record speaks of the docks or the sea
  `AssertionError: soak1k-17: the loyalty hook keeps its beat, the cargo, dry: expected 0 to be greater than 0`

## tests/generators/timberHookForestHeld.test.js

- (old) the cut's towns and their guard, born as the app births them the guard towns, with a forest standing, import no timber and so print no timber hook, by the line's rule (a calm city with a managed forest; a village by shipbuilding timber)
  `AssertionError: expected [ ...(2) ] to deeply equal [ Array(2) ]`

## tests/generators/timberManagedFelling.test.js

- (old) (b) "managed felling" only where the felling is managed r2r-city-38: a shipbuilding stand nobody works takes the plain line
  `AssertionError: r2r-city-38: anchored, a shipbuilding stand: expected [ 'fishing_grounds', ...(6) ] to include 'shipbuilding_timber'`

## tests/generators/tollNamePrintedEverywhere.test.js

- (old) FINDING 1: THE SWEEP  -  no stored string and no export of the town names a crossroads it is not r2r-city-8 (river): the record's strings, but its two ruled carriers, and every export name "River Toll" and no crossroads
  `AssertionError: expected [ ...(3) ] to deeply equal []`
- (old) FINDING 1: an NPC's goal about the toll names the toll's house, and no goal names a crossroads or a chain label r2r-city-8 (river): no goal names a crossroads or the toll's label "River Toll", and the toll's goal names its house as the roster prints it
  `AssertionError: expected 'crossroads' to be 'river' // Object.is equality`
- (old) FINDING 1: an NPC's goal about the toll names the toll's house, and no goal names a crossroads or a chain label r2r-metropolis-8 (river): no goal names a crossroads or the toll's label "River Toll", and the toll's goal names its house as the roster prints it
  `AssertionError: anchored: the toll's goals of this town: expected 2 to be 1 // Object.is equality`
- (old) FINDING 1: the pipeline rail's chain receipts name the toll's source by the town's access r2r-city-8 (river): no chain receipt names a crossroads, and the toll's names "River traffic"
  `AssertionError: expected [ { ...(3) } ] to deeply equal []`
- (old) FINDING 1: the read-time chain projections name the toll by the town's access r2r-city-8 (river): the projection, the explanation and the causal view name "River Toll", never a crossroads
  `AssertionError: expected [ 'Strategic Crossroads Toll', ...(1) ] to deeply equal [ 'River Toll', ...(1) ]`

## tests/generators/troubleHooksPools.test.js

- (old) HOOKS-CURES A: a line the timeline still draws has one home arm 1c: each kind's composed pool equals its pool as it stood at 7903d6bb7, element for element and in order
  `AssertionError: crime_wave: 16 rows: expected [ { ...(2) }, { ...(2) }, { ...(2) }, ...(13) ] to deeply equal [ { ...(2) }, { ...(2) }, { ...(2) }, ...(13) ]`

## tests/generators/truceRowAndOneDominant.test.js

- (old) TAIL-POWERS-B batch 3  the truce row reads its rung; one Dominant power r2r-town-114: the hall's truce row with the thieves is stable, not escalating
  `AssertionError: anchored: the truce row prints: expected 0 to be greater than 0`
- (old) TAIL-POWERS-B batch 3  the truce row reads its rung; one Dominant power r2s-famine-town-34: the hall's truce row with the thieves is stable, not escalating
  `AssertionError: anchored: the truce row prints: expected 0 to be greater than 0`

## tests/generators/warContractsSecretProsperity.test.js

- (old) the war-contracts secret needs a town the war made rich a town below comfortable carries no such secret (every row)
  `AssertionError: a town below comfortable carries no such secret  -  1 of 4 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [3] ["r2s-wartime-city-0"]  - `
- (old) the war-contracts secret needs a town the war made rich r2s-wartime-city-6: a comfortable town keeps it
  `AssertionError: expected 'Moderate' to be 'Comfortable' // Object.is equality`

## tests/generators/weightPass.test.js

- (old) TOWN WEIGHT 2: the rule of weight in the simulator's run (i) a town on a road cut off from trade carries what weighTown gives on the same record
  `AssertionError: expected { 'City-State Council': 20, ...(8) } to deeply equal { 'City-State Council': 25, ...(8) }`
- (old) TOWN WEIGHT 2: the rule of weight in the simulator's run (ii) a town on an open road is forged letter for letter as before the step
  `AssertionError: expected [ [ 'Market Taxes', 25 ], ...(8) ] to deeply equal [ [ 'Market Taxes', 27 ], ...(6) ]`

## tests/generators/x46NpcBand.test.js

- (old) X-46 car 4 (iii)  -  dark, the world is byte-identical; lit (in this test only), the roster follows the people sixty seeds (ten a tier) generate byte-identically to the dark digests captured at the window tip (2026-11-04)
  `AssertionError: v1 worlds this car moved: expected [ 'x46-dark-thorp-000', ...(59) ] to deeply equal []`
