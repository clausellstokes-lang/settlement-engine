# RUN 20 - STATE

## REPORT

- 37 files, 74 red cases: 70 are green, 4 stay red on purpose. No test deleted, skipped or weakened; nothing pending.
- Last run of the 37 and one new guard, by name: 356 pass, 4 fail. The type ratchet and the lint: green.
- Three findings about the site. F3 is cured here; F1 and F2 are written by the forge, so they are left as they are and stay red.
- F1 (r2s-famine-metropolis-3): the food line forgets the herds that still feed a town in famine. src/domain/foodways.js.
- F2 (r2r-metropolis-6): a mill that does not stand is counted among the food sources. src/generators/foodGenerator.js.
- F3: the guide gave West and East African places a market, a hillside, a ruler and a court they do not hold (47 of 105 had no market). Own commit, own guard.
- Red for a ruling, both in supplyStoryLaw: 8 towns of the 720 hold a failed venture where the band is 9 to 20 (C1); a mine rightly marked by the siege where the case asks for no mark (C2).
- Recorded again, each in a commit of its own: recordMerge's three figures, supplyLineWord's two counts.
- Nothing that moves a letter of a forged settlement was changed.
- Ten cases outside my list are red at this base too (C11).

## FINDINGS

F1. The food line forgets the herds that still feed the town.
- Seed: r2s-famine-metropolis-3 (Kissoe, 32,388): grain failed, river fished out, herds alive.
- Line: "Meals follow the season and what the household has put by."
- Untrue because: the stored line reads "Meat and milk from the herds and the day's catch anchor the table."; only the catch should go. Also r2s-famine-village-15 (the hunters' game is lost). 2 of 320 famine births read (r2s-famine village, town, city, metropolis, 0 to 79).
- Writer: src/domain/foodways.js, fedLineOf. It reads the stored sentence back over ALL the food sources, but src/generators/foodGenerator.js (sourcesAFamineLeaves) now composes it over the sources a famine leaves, so the sentence is not recognised and the plain line is printed.
- Smallest cure: where readOwnSentence over all sources gives nothing, read once more over the sources less the failed ones, and keep the phrases against that list.
- Not cured here: the identity record is written through the same reader when a town is forged.
- Red stays: tests/domain/r3c9ReaderLinesTrue.test.js, "every surface's line ... names only what still feeds the town".

F2. A mill that does not stand is counted among a town's food sources.
- Seed: r2r-metropolis-6 (Citlalco, 216,641): the river is fished out, no grain mill on the roster (a sawmill alone).
- Line: "Citlalco eats from more than one source, but the grounds its fishing came from are worked out, and the others now carry more of the load."
- Untrue because: there are no others. Beside it the food line says "Meals follow the season and what the household has put by."
- Writer: src/generators/foodGenerator.js: the record's foodSources is ["fish","mill"], read from the roster as drawn, with the mill the staple withheld; only the food line leaves the withheld house out. The page's line is DS-ECO-9 (src/domain/display/stateProse/economyStateProse.js, foodSourcesPoolKey).
- 1 of 300 births read (r2r hamlet, village, town, city, metropolis, 0 to 59).
- Smallest cure: write the record's foodSources over the live sources the food line is already handed, or withhold the word "mill" there where the withheld mill was its only ground.
- Not cured here: it is the forge's own record.
- Red stays: tests/domain/r3c10FoodLinesTrue.test.js, "where every fish water is depleted ...".

F3. The guide's line on a West African or East African place says a market, a hillside, a ruler and a court the place does not hold.
- Seeds: r2r-thorp-4 (East African, a desert thorp, no market, a headwoman rules): "built of round thatched houses on the hillside, around a weekly market and a court that travels". r2r-hamlet-12 (West African, no market, a Household Council): "built of earth around compounds and a market, under a ruler and a titled council". r2s-occupied-city-0: the occupier is not named, where every other culture's line names one.
- Untrue: of the 105 such places among the census's 720, 47 have no market; 45 of the 53 East African ones stand on no hills; 89 of the 105 are ruled by no lord and no crown.
- Writer: src/domain/summary/settlementQuickGuide.js, SCOPE_PHRASE west_african and east_african. The eleven older cultures' clauses are each read against the record (scopeAgainstRecord, scopeAtSize, scopeAgainstRoster, scopeAgainstRule); the two new ones are read by none.
- Smallest cure: read the same four facts for them, by the file's own ways. Only pages print it: cured on this lane, see CURED ON THE SITE.

## CURED ON THE SITE
- F3, src/domain/summary/settlementQuickGuide.js (scopeAgainstRule): the two African guide lines name a market, the hills, a ruler with a titled council and a travelling court only where the record holds them; under an occupation they name the occupier, as every other culture's line does. The authored phrases stand whole. No forged letter moves (no file under src/generators or src/data reads this module). Guard: tests/domain/scopeLineNewCultures.test.js, red before, green after.

## RE-KEYED
(tests/domain; old seed -> new; each the lowest of its family that shows the thing; the question stands word for word)
- governmentRenameStores127: dp-town-26 -> -13.
- lastVariety, the short pools: bar0-hamlet-45 -> -35; bar0-thorp-31 -> -1; r2r-hamlet-17 -> -20; bar0-thorp-28 -> -0; r2s-infiltrated-village-2 -> -1; r2r-town-4 -> -67; bar0-village-36 -> -6; bar0-hamlet-27, -29 -> -47, -137; r2r-thorp-30, -5005 -> -73, -266.
- lastVariety, the lines printed: bar0-village-36 -> -2; r2r-village-8 -> -203; r2r-town-10 -> -16; r2r-thorp-28 -> -15; r2r-village-5004 -> -287; bar0-village-46 -> -25; bar0-thorp-45 -> -6; bar0-hamlet-29 -> -152; bar0-hamlet-27 -> -47; r2r-thorp-5005 -> -266.
- leftLines: r2r-village-16 -> -24; r2s-wartime-village-1 -> -60; r2r-village-48 -> -4.
- leftMarks: r2r-town-54 -> r2r-town-139 (butchers asked for by the form); r2r-village-42 -> -36; r2s-politically_fractured-village-0 -> -79; the bar0 city under siege and famine -28 -> -1; the list over the 720 holds one town where it held two.
- mergeLadderHistory: the metropolis on a river -> a town on the coast with a port.
- meritsPlace: visitor-village-13 -> -1.
- nameHoldsItsRole: the same town by identity (tests/helpers/savedBeforeSteppeV21.js).
- officeTwinRules127: dp-village-127 -> -16.
- oneServiceOneName: the two Legal rows -> seeds -0 (city) and -3 (metropolis).
- oppositeSentencePairs: dz-city-101 -> dz-town-176.
- outlookSaysThePages: no seed moved; the rule reads the page's number both ways.
- people/hallDecidesUnderOccupation: r2s-occupied-town-0 -> -6; r2r-town-3 -> -16. people/hallLineReadsCrime: r2r-town-3 -> -16.
- personRenameReachesSentences: dp-town-2 -> -0.
- plotHooksEventLabelsHistory: rr3-thorp-calm-rand-4 -> -36; rr3-thorp-under_siege-rand-1 -> -15.
- powerKindKeepsOnRename: dp-metropolis-3 with its crisis set by the form; dp-village-5 -> -111; dp-metropolis-128 -> -3; dp-town-60 -> -213.
- powerProseNameInSentences: r2r-metropolis-8 -> r2s-succession_void-metropolis-27, -156; r2r-metropolis-33 -> -60; r2s-politically_fractured-metropolis-81 -> -77; r2r-city-18 -> -22; r2r-village-18 -> -41.
- powerRenameCascadeHomes: dp-hamlet-0 -> -6. powerRenameWritesOnce: dp-hamlet-97 joins. powerSentenceName: lf-001 -> lf-002.
- r3c8ReaderLinesTrue: r2s-under_siege-metropolis-0 -> -3; r2r-metropolis-33 -> -60; r2r-town-13 -> -15; r2r-city-21 -> -1 (and one premise more).
- r3c9ReaderLinesTrue: r2r-town-38 -> -8; r2r-metropolis-11 -> -2.
- r3c10FoodLinesTrue: r2r-city-1 -> -15; r2r-town-29 -> -3; r2r-city-14 -> -6, -8; rr3-city-under_siege+famine-rand-0 -> -92; rr3-metropolis-famine-rand-4 -> -3; dp-thorp-24 -> -80.
- recordMerge: three figures recorded again, own commit: 49 -> 51, 49 -> 51, 50 -> 52.
- rumors/rumourEdits: rr-germanic-town-0 -> -7. rumors/townRumors: rm-thorp-7 and rm-hamlet-8 join the sample; its floor stands.
- safetyCrimeWaveExcludes: dp-town-100 -> -135; dp-metropolis-22 -> -37.
- seat/rulerBornChosenSent: add-m-97 joins the ten. seat/seatLawSavedTown: saved-seat-12 -> -24. seat/seatTable: town-1 by identity.
- seat/seatChainHolder: u7p-metropolis-27 -> -36; u7p-town-1 -> -3; u7p-town-2, -25, -26, -30 -> -36, -41, -42, -65; u7p-city-4, -38 -> -40, -42; u7p-town-8 and -39 name the person who is first now.
- supply/supplyTownInputs: r2r-town-0 by identity.
- supplyLineWord: two counts recorded again, own commit: the city 14 lines -> 12; the sixty births 277 -> 310.
- tailCrisisBatch2: r2s-plague_onset-hamlet-1 -> -32; r2s-occupied-city-0 -> -14; r2r-hamlet-12 -> -193; r2s-mass_migration-hamlet-1 -> -112; r2r-metropolis-14 -> -203; r2r-thorp-4 -> -14; r2s-under_siege-town-0 by identity.
- tailCrisisBatch3: r2s-indebted-city-2 -> -30; r2r-thorp-22 -> -25; r2r-hamlet-35 -> -4; r2s-occupied-thorp-0 by identity.
- tailCrisisBatch4: r2s-famine-town-1 -> -5; r2s-famine-city-0 -> -8; r2s-famine-metropolis-2 -> -61; r2s-mass_migration-city-1 -> -27; r2s-religious_conversion-metropolis-1 -> -12.

## FOR THE CHAIR
C1. supplyStoryLaw, line 291, a rule's own band: 8 towns of the 720 hold a failed venture; the band is 9 to 20. The floor is not moved and no seed changed: red stays. The eight: r2r-hamlet-48, -52, -57; r2r-town-15, -18; r2s-under_siege-city-1; r2s-infiltrated-town-1; r2s-wartime-city-3.
C2. supplyStoryLaw, line 445: r2r-metropolis-14's Mine tells the right story (its gemstone ground is alive), but the town is under siege now and the house is marked "Curtailed by the siege." The site is right; the case asks for no mark at all. To except the siege's own mark widens the case, so it is not done: red stays until ruled.
C3. F1 and F2 are written by the forge: their cures wait for a word to move its record.
C4. The lines on safety (DS-DEF-3): some small places admit fewer than three. Very Safe with a crime wave admits one (bar0-village-calm-rand-36, -80, -156); r2r-town-141, Safe, two; Unsafe r2r-hamlet-19, r2r-thorp-154, r2s-infiltrated-village-7, two. Not measured before the figures were set.
C5. No birth of 1,360 stands butchers short of livestock by itself: leftMarks asks for the house by the form.
C6. Under the newest seat law a city drawn military first is ruled by the military in 3 of 119, even with the military dial at 95 (add-m).
C7. No town of 240 of village size or more holds a true secret rumour (rm, 0 to 59): the sample's floor is met by thorps and hamlets.
C8. Claimants to an empty seat: none in 400 metropolises of the dp plan.
C9. A line that reads oddly, not mine to move: "Whoever works at Cnocby's priest will soon answer to Religion" (lf-013).
C10. A palace is read as keeping the East African court in one place (F3's cure); vetoable.
C11. Red already at this base, in files not on my list, seen while proving F3's cure (ten cases, the same on the untouched tree): components/pdfCureMagicRule (1), lint/governmentNeverAPower (1), lint/oneSpelling (3), lint/presumedThings (2), lint/presumptionClasses (1), domain/bar5SafetyLawBand (2); lint/writerReach does not load.

## LEFT
- None of the 37 files is left to another lane: lane/dial-5 and lane/dial-7 touch none and name none; lane/dial-6 is not on the server.
- Four cases stay red in three files: r3c9ReaderLinesTrue (F1), r3c10FoodLinesTrue (F2), supplyStoryLaw two (C1, C2).
