# Red tests to settle: forge-1

58 red cases in 37 files, as the full run over the joined copy of 2026-12-25 (bc09b96a62) printed them. "Old" was red the day before too.

## tests/generators/arcaneAdvisoryReadsTheSeat.test.js

- (old) TAIL-POWERS-B-2 batch 6a  the arcane advisory line reads the seat r2r-metropolis-103: an Arcane Council governs; the practitioners are not called unempowered, and take the twin
  `AssertionError: LIVENESS ANCHOR [r2r-metropolis-103: the twin prints where the advisory line is refused]: the anchor sibling is missing from the collection, so the exclusion assertion below cannot distinguish "correctly excluded" `

## tests/generators/bar2PayAndGrain.test.js

- (old) BAR2-LABELS-2 batch 4: the defenders' pay reads the military gate (LB4); the need line reads the food record (LB6) NOT "irregular pay" where the gate is 1 (the paid-in-full twin prints); KEEP: below 1 it stands
  `AssertionError: the irregular-pay line reads the gate  -  1 of 3 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [2] r2r-metropolis-53  -  r2r-metropolis`

## tests/generators/bar2Places2Rows.test.js

- (old) BAR2-PLACES-2: the rows read the town C3396: the exploiter is named by the standing the record holds KEEP r2s-famine-town-3 (exploiter) and r2s-under_siege-city-3 (profiteer): the one ranked first in a power that gains is still "the strongest figure"
  `AssertionError: every KEEP town  -  1 of 2 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [1] ["r2s-under_siege-city-34","profiteer"]  -  expected undef`

## tests/generators/bar2PlacesRows.test.js

- (old) BAR2-PLACES: the rows read the town the flagged line no longer prints, and its slot says what the record bears (every row)
  `AssertionError: the flagged line no longer prints  -  3 of 24 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [10] ["C10029 no ore (a village or more)","`
- (old) BAR2-PLACES: the rows read the town the true siblings still print (every row)
  `AssertionError: the true siblings still print  -  1 of 4 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [1] ["VW2: blades where the iron is at hand (loc`

## tests/generators/bar3People2Rows.test.js

- (old) BAR3-PEOPLE-2  one debt, a sentence name, the holder's honorific, (P1, P4, P6, P7) KEEP r2r-hamlet-32: "Years ago Amandus son of Pistus did Appius Stert..." still prints
  `AssertionError: expected '{"relationships":[{"id":"tie_npc_mine...' to contain 'Years ago Amandus son of Pistus did A...'`
- (old) BAR3-PEOPLE-2  one debt, a sentence name, the holder's honorific, (P1, P4, P6, P7) KEEP r2r-town-120: "Indvaraprabh from Somagundi owes Devaprasda s..." still prints
  `AssertionError: expected '{"relationships":[{"id":"tie_npc_merc...' to contain 'Indvaraprabh from Somagundi owes De...'`
- (old) BAR3-PEOPLE-2  one debt, a sentence name, the holder's honorific, (P1, P4, P6, P7) r2r-village-246: not "Years ago Del Samra daughter of Semeon did Berha..."; what prints instead
  `AssertionError: LIVENESS ANCHOR [r2r-village-246: the refused claim; the same slot's true text]: the anchor sibling is missing from the collection, so the exclusion assertion below cannot distinguish "correctly excluded" from "the`
- (old) BAR3-PEOPLE-2  one debt, a sentence name, the holder's honorific, (P1, P4, P6, P7) r2s-famine-village-2: not "decisions taken by Military/Guard..."; what prints instead
  `AssertionError: LIVENESS ANCHOR [r2s-famine-village-2: the refused claim; the same slot's true text]: the anchor sibling is missing from the collection, so the exclusion assertion below cannot distinguish "correctly excluded" from`

## tests/generators/bar3PlacesRows.test.js

- (old) BAR3-PLACES-2 batch 2: the origin, the war and the table read the town the flagged line no longer prints, and its slot says what the record bears (every row)
  `AssertionError: the flagged line no longer prints  -  2 of 9 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [3] ["C34042 no trade that never paid better`
- (old) BAR3-PLACES-2: the routed rows read the town the flagged line no longer prints, and its slot says what the record bears (every row)
  `AssertionError: the flagged line no longer prints  -  1 of 14 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [0] ["C6485 the profiteer under the war (re`
- (old) BAR3-PLACES: the rows read the town the flagged line no longer prints, and its slot says what the record bears (every row)
  `AssertionError: the flagged line no longer prints  -  3 of 34 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [6] ["H2 class: no crown paying","r2s-warti`

## tests/generators/bar3PowersLines.test.js

- (old) BAR3-POWERS  a power line claims no more than the record bears (P3) C21481 r2r-town-54: "Each props up the other." refused; "but the two are now at odds over" prints instead
  `AssertionError: expected 'People take their marriages, inherita...' to contain 'but the two are now at odds over'`
- (NEW) BAR3-POWERS  a power line claims no more than the record bears (P3) C51168 r2r-town-86: "and both are stronger for it. " refused; "Even so, the two are now at odds over" prints instead
  `AssertionError: expected 'The Guild Council gives the orders an...' to contain 'Even so, the two are now at odds over'`

## tests/generators/bar6RecordGuards.test.js

- (old) BAR6-RECORD (a): what a house can make (6c-arms) a part-time smith or a lone village blacksmith makes no fine arms on any list; Blacksmiths (3-10) do
  `AssertionError: no fine arms beside a small smith  -  3 of 3 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [0] bar0-hamlet-calm-rand-36  -  expected [ `
- (old) BAR6-RECORD (b): the pair lines are one fact each (6c-unsold, 6c-halfway) raw sand leaves only beside a glasshouse; charcoal only beside a charcoal burner
  `AssertionError: expected [ 'Furs and pelts', ...(16) ] to include 'Raw sand'`

## tests/generators/bar7Lines.test.js

- (old) BAR7-LINES: seven single writers, each in its own words low.agree: a plural cause takes a plural verb
  `AssertionError: POSITIVE: the plural cause is still named in the sample: expected 0 to be greater than 0`

## tests/generators/bar8Income.test.js

- (old) BAR8 J-INCOME items 3 and 4: the need list reads the gap rows and the houses that deal in a good the towns of the sample: no need the record's own gap rows or service rows say is brought in or dealt in
  `AssertionError: undefined  -  1 of 3 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [1] bar0-city-under_siege+famine-rand-45  -  bar0-city-under_siege+f`

## tests/generators/bar8People.test.js

- (old) BAR8 K-PEOPLE (13b)  a tie that holds someone inside stands where a prison does THE POSITIVE: a town with a prison keeps the held friend (r2r-city-61)
  `AssertionError: expected false to be true // Object.is equality`

## tests/generators/bar8Scenes.test.js

- (old) BAR8-SCENES item 1a (11e.stalls): a house the siege leaves bare with every chain Impaired is not at work C5157, bar0-city-under_siege+famine-rand-47: the Wizard's tower, every reagent chain Impaired: no stalls of reagents
  `AssertionError: expected 'Short of reagents.' to be null // Object.is equality`

## tests/generators/blocLineSharedPower.test.js

- (old) a line about a bloc needs the pair to share a power (s1) B3 (keep): the guard towns still print it, for a pair that shares a power
  `AssertionError: the guard towns still print the bloc line, for a pair sharing a power  -  2 of 3 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [1] rr3-`

## tests/generators/claimsReadInHallForm.test.js

- (old) ENGINE-CURE 20  the two laws over the reader's towns (a claim the seat's word has put in its hall form) r2r-metropolis-22: The Landed Bloc, Minor, no longer opens "Hereditary landowners whose land rights ..."
  `AssertionError: expected undefined to be 'Minor' // Object.is equality`

## tests/generators/coherenceAgreeCures.test.js

- (old) F2's fifth writer: a service only a refused chain yields is not exported r2r-metropolis-69, r2s-under_siege-metropolis-1, l2-under_siege-city-2 and rvw12-city-97 export no letters of credit beside an impaired bank
  `AssertionError: a refused chain's service stands on the export list  -  4 of 4 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [0] r2r-metropolis-69  -  `
- (old) cure 6 (the chair's food-sources ruling): worked land is a source by its own name naming the source grows nothing: the land's capacity is what the institutions make it
  `AssertionError: expected 1.75 to be 1.5 // Object.is equality`
- (old) item 3 (ii): every page that prints a chain's outputs reads the leaf the readers of chain outputs under src/components and src/pdf import chainYieldRefused, or are exempt by name
  `AssertionError: a page prints a chain's outputs without the leaf: expected [ ...(3) ] to deeply equal []`

## tests/generators/defenceParts.test.js

- (old) defence is the sum of its parts the printed prosperity label is the label the tree printed before this lane (pinned at e1b2f9c1f)
  `AssertionError: expected { ...(16) } to deeply equal { ...(16) }`

## tests/generators/economicStructure.test.js

- (old) economic generator monolith split  -  structure pin every economy/ module stays under the cohesion ceiling
  `AssertionError: expected [ [ 'economicState.js', 901 ], ...(1) ] to deeply equal []`

## tests/generators/faultsRows.test.js

- (old) FAULTS-ROWS items 1 and 4: the Annual fair offers no luxury the need list says is not brought in (FR3) UNMET: the twin prints in the line's place, beside the page's own "Needed, and not brought in" luxury
  `AssertionError: every fair beside an unmet luxury prints its twin  -  4 of 15 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [1] ["r2r-town-56","Regiona`

## tests/generators/faultsTools.test.js

- (old) FAULTS-TOOLS item 2  census4-validate-ledger opens and still finds FINDS a pool the ledger does not cover, and a ledger whose pool is gone
  `AssertionError: expected [ Array(1) ] to deeply equal []`

## tests/generators/faultsWatch.test.js

- (old) 1  the crime-type "(lawless)" row reads lawlessRow NEGATIVE: r2r-city-124 (Lawlessness; no gaol holds) keeps "easily outbid"
  `AssertionError: premise: the crime type: expected [ 'Background crime' ] to include 'Lawlessness'`
- (old) 1  the crime-type "(lawless)" row reads lawlessRow POSITIVE: r2r-city-41 (Lawlessness; a court sits, a gaol holds) prints the slow-law line in the row
  `AssertionError: premise: the crime type: expected [] to include 'Lawlessness'`
- (old) 8 (c)  the standing names courts only where a court sits (FR25 (c)) POSITIVE: r2s-plague_onset-town-9 ("None") prints the twin, "courts" struck and nothing else changed
  `AssertionError: the standing stands: expected undefined to be truthy`
- (old) 8  the court's ties print only where a court sits (FR25) NEGATIVE: where a courthouse sits (bar0-city-wartime-rand-136) both lines still print
  `AssertionError: the judge: expected false to be true // Object.is equality`

## tests/generators/foodExportsProcessed.test.js

- (old) exports on their seeds soak1k-3: a town in famine exports no Baked goods, and keeps its salted fish
  `AssertionError: expected [ 'Livestock', 'Wild honey', ...(8) ] to deeply equal ArrayContaining{...}`

## tests/generators/foodShareOneHome.test.js

- (old) the food share has one home, the writer's record r2s-wartime-village-229: no support form beside a covered share of nothing
  `AssertionError: expected ' VIABLE WITH PROVISIONING STRAIN: N%...' to be ' VIABLE: Settlement is economically ...' // Object.is equality`

## tests/generators/fortuneLawSafety.test.js

- (old) (d) FS4's ARM, born forced: under law 2 no score before the cut of the ruler's rank falls by more than the size's usual is worth the place row, pinned: the seven towns of the arm that carry it, and none at the other eighteen
  `AssertionError: expected { 'u5s-thorp-1': -3, ...(5) } to deeply equal { 'u5s-thorp-1': -3, ...(6) }`

## tests/generators/foundingRowsRead.test.js

- (old) the founding rows read the record A2: the false Origin row is gone and the row in its place is admitted (every row)
  `AssertionError: A2: the false Origin row is gone and the row in its place is admitted  -  2 of 5 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [3] ["rw`

## tests/generators/foundingWalkLandsTested.test.js

- (old) the Origin walk lands only on a row whose own test holds W1: every row a walk can land on carries its own test, or is true of its pool by identity
  `AssertionError: expected Set{ ...(8) } to deeply equal Set{ ...(9) }`
- (old) the Origin walk lands only on a row whose own test holds W3: the guard towns keep each cured row where the record makes it true (every row)
  `AssertionError: W3: the guard towns  -  2 of 5 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [1] ["rr3x-metropolis-succession_void-river-2",{}]  -  rr3`

## tests/generators/generationCertificationCorpus.test.js

- (old) seeded generation certification cohort pins the advisory record_coherence_battery failures BY IDENTITY
  `AssertionError: expected [ ...(16) ] to deeply equal [ ...(17) ]`

## tests/generators/generationForkCensus.test.js

- (old) EM-P2  -  generation census by execution: the instrument, the classification, both channels A1  -  the instrument reaches the generator graph: mints split 4 direct / 106 via fork, no golden moves, 493 draws unpinned and 0 pinned
  `AssertionError: the control row regenerated under both mocks: expected '31cbdb34c5a3f00c0b13bd55e9e90a3ab7c23...' to be '91943b57f84b912cd16bc7c92934134c257e1...' // Object.is equality`
- (old) EM-P2  -  generation census by execution: the instrument, the classification, both channels A3e  -  the classification re-executed: the declared corpus is 63 rows, 12 steps draw, and every stepDraws and keyMoves reproduces
  `AssertionError: the measured pair set is the registry"s, not a literal: expected 83 to be 82 // Object.is equality`
- (old) EM-P2  -  generation census by execution: the instrument, the classification, both channels A4  -  both landing triples re-executed: the six varies rows, the sixteen disagreements, and zero differing landing paths
  `AssertionError: THE REGISTER DISAGREES WITH A FRESH EXECUTION on 60 row(s): resolveResources|nearbyResourcesDepleted.onRecord.same: declared 23 measured 22 resolveResources|nearbyResourcesDepleted.onRecord.transformed: declared 40`
- (old) EM-P2  -  generation census by execution: the instrument, the classification, both channels A5  -  the mint channel: four DIRECT mints, every seed root-prefixed, and one seed minted four times with a fork-first via list
  `AssertionError: STOP-6: the DIRECT count is the assertion: expected 12 to be 4 // Object.is equality`
- (old) EM-P2  -  generation census by execution: the instrument, the classification, both channels A6  -  the hash channel: 69 distinct pickVariant seeds, sixteen external fnv1a32 calls, and two censuses disjoint by construction
  `AssertionError: pickVariant calls on the probe row: expected 34 to be 31 // Object.is equality`

## tests/generators/goodsExcludeHolds.test.js

- (old) 2. fourteen exporting births: the excluded good leaves the exports, 14 of 14 every birth
  `AssertionError: premise: gd-nat-10 city exports "Quality tools and weapons" with no toggle: expected false to be true // Object.is equality`

## tests/generators/hookThemeDraws.test.js

- (old) HK-3 draws  -  the corpus, through the real pipeline pin:no-hook-is-lost  -  the count the DM sees is byte-for-byte what it was
  `AssertionError: the corpus NPC-hook total moved  -  HK-3 must never drop a hook: expected 2138 to be 2139 // Object.is equality`

## tests/generators/houseOfWorkEarns.test.js

- (old) #93: a small place's house of work earns each town prints its trade's line beside its rents, and no house's stored name
  `AssertionError: each town prints its trade's line beside its rents, and no house's stored name  -  2 of 6 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one.`

## tests/generators/incomeLinesSayTheRecord.test.js

- (old) the reader's towns: the cured line does not print each reader's town: the cured line does not print, and its twin or the silent row does
  `AssertionError: expected [ ...(8) ] to include 'Local flocks provide raw wool, and cl...'`
- (old) the reader's towns: the cured line does not print the re-key's anchor (BAR7-ECON, 2026-11-17): #1301's metropolis holds its iron chain impaired
  `AssertionError: expected [ 'running' ] to deeply equal [ 'impaired' ]`

## tests/generators/informantNoThievesGuild.test.js

- (old) the cold list's towns with crime and no thieves' guild, born as the app births them no secret names a thieves' guild the town lacks (every row)
  `AssertionError: no secret names a thieves' guild the town lacks  -  1 of 3 case(s) failed. This is the TRUE count: every case ran. A bare seed loop would have reported 1 and stopped at the first one. [1] ["rw3-metropolis-under_sie`

## tests/generators/institutionBudgetPromise.test.js

- (old) X-46 car 3  -  the promise: the factor at 1.0 is the tip before the budget every one of sixty seeds is byte-identical with the density factor forced to 1.0
  `AssertionError: expected [ Array(60) ] to deeply equal []`

## tests/generators/layoutNamesWhatStands.test.js

- (old) J1 keeps: where the noun stands, the whole line prints r2r-city-20: "Mountain city of terraced districts, the citadel at the summit, lower town in the valley"
  `AssertionError: expected 'Mountain city of terraced districts, ...' to be 'Mountain city of terraced districts, ...' // Object.is equality`
- (old) J1 keeps: where the noun stands, the whole line prints r2s-politically_fractured-town-1: "Walled port town climbing from the harbour, warehouses and chandlers at the waterfront"
  `AssertionError: expected 'Walled port town climbing from the ha...' to be 'Walled port town climbing from the ha...' // Object.is equality`

## tests/generators/magicCountOnce.test.js

- (old) count once, on the design's own law (ruling W1) RED-FIRST: the magic part reads the whole roster: a magic house, dropped alone, moves the magic part
  `AssertionError: expected [ Array(3) ] to deeply equal []`

## tests/generators/nameHeldThroughAssembly.test.js

- (old) EM-R4  -  the settlement name is held through assembly A1  -  EM-R4: inert with no pins: the golden corpus and an empty bag leave every byte where it was
  `AssertionError: a golden row moved with no pin bag anywhere: expected [ ...(41) ] to deeply equal []`
- (old) EM-R4  -  the settlement name is held through assembly A4  -  EM-R4: the pin is TAKEN and only what speaks the name moves
  `AssertionError: the record's top-level key count is not uniform across the corpus: expected [ 35, 36 ] to deeply equal [ 35 ]`

## tests/generators/npcStructureBody.test.js

- (old) POWERS-9  a structural row of the card's own body THE GUARD: the true rows still print (the head of the town's one armed power; a noble body's lesser member)
  `AssertionError: the armed head's row: expected false to be true // Object.is equality`
