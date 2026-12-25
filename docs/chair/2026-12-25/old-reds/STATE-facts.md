# STATE: old reds, facts

Branch lane/old-reds-facts-2026-12-25, cut from lane/join-7-2026-12-25. No pull request, by the order.

## Where it stands

ENDED. lane/join-7-2026-12-25 is merged at dbfc17851, and the whole list was run on the merged tree: 47 files, 43 green, 4 red, each with its place below:
seatKept (Left 1), dossierStateProseProjection (4 cases, For the close 1 and 2) and tierInertiaEnvelope (For the close 3) wait. The fourth, priceListNames, met one new label
in the twenty villages more ("Bars of rock salt"); it is classed and the file was run again alone, green. The spies' fence is green, its number unmoved.
Types 167 of 167, strict types 1113 of 1113, lint without an error: the push hook.

## Real faults

### Cured

None in the source. No sentence a person reads was changed or added.

### Left

1. AFTER AN OCCUPATION HAS COME AND GONE THE SETTLEMENT KEEPS ANOTHER CONFLICT THAN IT HAD, and the ranks follow it.
   Red for it: tests/domain/townEdit/seatKept.test.js, "the Occupiers come and gone, on their own and after two changes of ruler". The case is untouched.
   Settlement: a city, seed `seat-kept-1`, no crisis, seat law 3. The line before: Officials against Nobility, "Credit for a success both claim", with the mine captain
   third in the Nobility. "Add a crisis: occupied", then that crisis removed. The line after: Merchants against Nobility, "A broken betrothal", and the miller is
   third in the Nobility in the captain's place. The government, its reasons and the powers' figures do come back.
   Measured on 22 settlements (seat-kept-0 to -5, village to metropolis): another conflict after an occupation in 21, after an insurgency in 6, after a famine in 3; after
   a siege, a war or a fractured council in none. At e220a9af4, the commit before conflict-people came in: 12, 3 and 0.
   Cause: which powers come into conflict is chosen by the people at odds and their places (3edef2db8). When the crisis leaves, the second working
   (src/domain/townEdit/houseCrisis.js :: applyCrisis, workTown) chooses while the people still belong where the crisis had put them (they are landed anew
   later, in placesAnew.js), so it chooses another pair than the birth did. The lane's record says that a crisis which comes and leaves leaves no conflict behind;
   it measured a working against a birth, and not this road.
   Why it is left: src/domain/townEdit is another builder's, and the cure is more than a line. Two ways: the memory that brings an older settlement back
   (`_config.crisisWas`, firstPlace.js) laid for a settlement of today's law too (`remembers` in houseCrisis.js leaves it out), or the conflicts kept by the crisis as an
   institution that leaves keeps them (`quarrels` in houseKept.js).
   Two readings were possible: the case itself already lets a conflict that an occupation left behind move the ranks, after a second change of ruler. The stricter one is
   taken, for the record of conflict-people wants no conflict left behind.
2. A SMALL ONE, FOUND IN PASSING AND HELD BY NO CASE: "The Plague Years is still present in living memory." (a town, seed `hxd-town-0`,
   `history.siegeNarrative`, src/generators/narrative/siegeCapability.js): the event's name is plural and the verb is not.

## For the close

1. docs/content/wiring-census.json, by `node scripts/wiring-census.mjs`; then `node scripts/generate-dossier-state-prose.mjs --check`.
   Red for it: dossierStateProseProjection, "the projection is not stale" and "MUTANT: the sha interlock" (new since import-cures changed
   src/domain/display/stateProse/economyStateProse.js, 45e853855). Tried once and put back: the stamp of that one file, the count of files and the counts of the
   declarations move (more lines name a tavern, a siege or magic, fewer declare nothing). No pool and no relation moves, and the leaves check green against it.
2. The five pins of the shift register (the JSON file that tests/data/dossierStateProseProjection.contract.test.js reads; its `_pinIdiom` says how): the two sums
   3192 -> 3205, and the three digests of the counts, the faces and the ids. Red for it: "recomputes every pin" and "MUTANT: a mechanism that moves".
   Read whole against 75ad9d959, where they were taken: 13 pools have one line more each (DS-DEF-2 twice, DS-DEF-6, DS-DEF-8 twice, DS-ECO-3, DS-ECO-9, DS-ECO-10 twice,
   DS-GEN-6 three times, DS-GEN-18), the lines for a siege and their like (c1fb5f3bf and after). No pool is new or gone, and every old id is kept: none is renumbered.
3. tests/fixtures/distribution-envelopes.manifest.json, `tierInertia.matchedPressure.village.demotionFloor` (93 of 120, from 0.8825 at 400): red in
   tests/simulation/tierInertiaEnvelope.test.js with 82 of 120. Measure it again at 400 with the test's own trial, as its notes say.
   Found by bisection: d2c40b09d (safe or dangerous follows the place, not its size alone). Small places are safer on purpose, so the same load moves fewer of them down.
   Nothing hides in it: the arm still answers the load, the town's and the city's ceilings are green, and village stands above town above city.
   Measured here at 400: village 272 (0.68), town 84, city 3 under the matched load; calm 77, 80, 41; acute 398, 378, 159.

## How to run the proof again

GATE_MUTEX_TIER=shared npx vitest run --maxWorkers=1 <files of facts.md>, in four parts side by side (about seven minutes; the two long ones are
chronicleEveryDoor.town and .metropolis, each some five to seven minutes).

A slip of this lane, so that it is known: some scratch runs gave vitest a flag that swallowed the file's name, so vitest began on the whole suite until the time
limit stopped it (two minutes at the most). Their logs name two or three files each, none of the nine closed ones; whether one of those had begun to load cannot be
shown. Nothing was written by them, and the tree was clean after.

## The table

Of the 84 cases: 1 R (left), 44 S, 26 W, 3 N (and two more of the same file, new here), 10 green from the start, none T.

Kinds: R a real fault, S the sample moved, W the words or the page were changed by a decision, N a record for the close, green: green on this lane before any change here.

| File | Case | Kind | What was done |
|---|---|---|---|
| data/dossierStateProseProjection.contract | the shift register, 2 cases | N | red; For the close 2 |
| data/dossierStateProseProjection.contract | not stale; the sha interlock (new here) | N | red; For the close 1 |
| data/tensionSpareWordings | (4) every field but the descriptions | W | the living memory's line: the tension is a sentence of its own now, 4e0a43a12 |
| data/w2FixData12Rows | #116 the timber | S | r2r-town-12 -> r2r-thorp-7 (carpenters stand in the town now) |
| data/w2FixData12Rows | item 3, the forges | W, S | the new sentences (6b022ba5f, 9419e8243); no smith: town-26, mass_migration-town-0 -> town-92, city-8, with a premise |
| data/w2FixData12Rows | C02/C08, the Architecture row | W | a birth's line gives way to a true one (42af2fc9e): the line is laid on the record as an older one holds it; two births that still lack are asked too; the slope is cured |
| data/w2FixData4Round | the arrival and the detail | W | the bathhouse gives way at the birth, 42af2fc9e |
| data/w2FixData4Round | the sense line and its house | S | rw3-hamlet-calm-141 -> rw3-town-calm-37: no hamlet or village of 1,300 is told by its arms trade |
| display/churchLinesElsewhere | the confession tie; no culture | W | the two lines are found by their words; a line had joined the list, 1eff59dd9 |
| display/criminalSwayReadsHall | the lesser agent | W, S | the hall's line names no agent any more, 50201f277; r2r-village-10 -> -62; the agent's place is asked for itself |
| display/gapLineHousesByKind | 3 cases | S | hamlet-16 -> -104, mass_migration-town-75 -> -116, city-20 -> city-3 (city-20 has weavers and no fulling mill: its line is true) |
| display/goodNamesPrinted | (e) the closed list | W | one file stood in the list twice since two lanes met; one row out |
| display/guardLineShips | 2 cases | S | corpus 10 -> 173 |
| display/houseNameCallers.scan | no importer is unclassed | W | institutionSupply.js named with its reason, 57b845808 |
| display/noOneRingWhereRingsRival | the guard towns | S | r2r-city-5 -> -15 |
| display/offerStepsServed | 5 cases | W | a step has its reason beside it, 39ca0f328. The import from the Gallery keeps every step: no fault |
| display/priceListNames | (a), (b) | S, W | nine new labels classed in the table (src/domain/display/priceListNames.js) and the test (e9df6d86eb); no page moves: eight name a good by the goods' table, the ninth already printed its own words. Twenty villages more for the count of thirty |
| display/priceMoves | 2 cases | S | goods3-town-0 -> -77 where pastries are asked for |
| display/tensionCause | the pick; its own kind | W | a sentence that states a price is said on the settlement's own prices, b6e5e3277 |
| display/tensionCause | the three faults | S | infiltrated-metropolis-5 -> -47 |
| dossier/backingBaseYardstick | the yardstick | S | four births of a size, not three: over 600 the rule stands in a succession void (39.3 against 41.0). Under an infiltration the two stand level, within 0.1 either way |
| dossier/dossierSearchWords | every own word | green | f723208b6 |
| editKit/readyTexts | the pressure line | green | |
| events/rulingPowerWordFollowsShare | the counts, 2 cases | S | twelve targets stand again: 24 and 12 |
| events/rulingPowerWordFollowsShare | the clergy's two lines | S | city -29 -> -83 |
| facts/census2dTables, census2eTables | 4 cases | W | two rows of the ledger follow the table, 6b022ba5f and 42af2fc9e |
| facts/census2fColour | the arrival senses | W | herbs.dominant [4] -> [5], 42af2fc9e |
| facts/seatOutranked | the control | S | under_siege-city-5 -> -0 |
| facts/textOf | the declared rows | W | 303 -> 311, counted commit by commit |
| people/hallDecidesUnderOccupation | 3 cases | S | occupied-town-6 -> -224, occupied-city-3 -> -28, r2r-town-16 -> -17 |
| people/hallLineReadsCrime | every town | S | r2r-town-16 -> -17 |
| rumors/rumourNames | a rumour of two | green | |
| seat/crisisMovesUnsaid | 4 cases | S | reader2-27, -243, -423, -282, -114 -> -1, -5, -9, -4, -1; village -134 -> city -5 |
| seat/rulerBornChosenSent | the born lady | S | pick-142 -> -155 |
| seat/seatChainHolder | 3 cases | S | three metropolises of the six and of the four; one town's new first |
| simulation/tierInertiaEnvelope | the village arm | N | red; For the close 3 |
| store/chronicleEveryDoor.metropolis | 2 cases | W | no fault: a conflict stood in the other order ("Artisans against Organized Crime"), which the Chronicle takes as one card (sidesOf, 40e1dbb21). The eye did not read "Artisans against" before a link as a pair; it asks the name now |
| store/chronicleEveryDoor.town | change-place | W | the same ("Merchants against Arcane") |
| store/locksEngine | an authored keeper | S | the same person by identity, 21 -> 20 |
| store/npcStateRegenRebind, pinnedNpcRegenRemap | 3 cases | S | the same keeper by identity, 8 -> 10 |
| store/powerRenameNameWhole | (a), (b) | S | city-39 -> -4, hamlet-56 -> village-10 |
| townEdit/addPersonOverlay | chained adds | S | amend-m2-74 -> -100 |
| townEdit/bookOfWorkings, importCures, importTakenOff, powerCards (2), removeEntry (2) | | green | settled on the joined tree before the lane was cut |
| townEdit/personAttributeConstraint | the maker's line stands | S | the first person whose tie can be changed |
| townEdit/seatKept | the Occupiers come and gone | R | red; Left 1 |
| townEdit/setQuarrel | a goal follows the conflict | S | k-69 -> -436; such goals stay as rare as they were (one in some hundred settlements) |
| voices/voicePlan | 6 cases | S | village-98's instigator; village-8 -> -119, town-60 -> -2, town-27 -> village-60, town-533 -> -467; city-117 under the older law |
