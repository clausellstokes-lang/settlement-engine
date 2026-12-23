# RUN 20 - STATE

## REPORT

At work.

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
