# RUN 22: STATE (2026-12-23)

Lane: lane/run-22-2026-12-23, cut at f86e58faee.

## REPORT

- 33 files, 70 red cases mine: all 33 green by name at the end (244 cases, none skipped). typecheck:ratchet and lint pass.
- No case deleted, skipped or weakened; no seed list shortened; no share, bar or ceiling raised. No letter of a forged settlement changed.
- Two places where the site is wrong. F1 is cured on the page; F2 is left for the chair.
- F1: a famine takes the herds, and the exports still listed Live sheep, Livestock and Raw wool (rr3-hamlet-famine-rand-0).
- F2: a village makes medicinal herbs and its apothecary is short of herbs (bar0-village-calm-isolated-93).
- The cure of F1 turns no other file: 55 files read the export list, 46 cases of theirs are red with it and the same 46, word for word, at the base.
- With it on lane/dial-5, the composed prose's 1,218 rows and the print's recording stand (24 cases green).
- One allowance left the culture grid by the file's own law (church-charities), its ceiling 9 to 8, and one town joined the grid.
- One recording taken again: the phone walk's two baselines, three views, a commit of its own.
- FOR THE CHAIR: four lines, the first the table a forge reads that F1 comes from.

## FINDINGS

F1. A famine that took the herds, and the exports still list the herds. CURED, page only.
- Seed: rr3-hamlet-famine-rand-0 (Hieraakroterion). Its two herd cards print "Supply disrupted. Scarce in the famine." and its text says "With the herds gone", and Exports printed Live sheep, Livestock and Raw wool.
- Where: src/domain/display/tradeListDisplay.js, rawCardStoppedByCrisis and landFailed. They read the table FOOD_SOURCE_GROUND (src/domain/facts/tradeAtWork.js:450), which names the grazing land alone. The forge counts the alpine pasture as the same food (src/generators/foodLand.js:150).
- Cure: the exports read the alpine pasture as failed with the grazing land. No forge reads that file.
- Left beside it: see FOR THE CHAIR, 1.

F2. A village makes medicinal herbs and its apothecary is short of herbs. NOT cured (data and facts a forge reads). No case stands on it.
- Seed: bar0-village-calm-isolated-93. Economics prints "Medicinal herbs" under Produced locally and "Apothecary & alchemy. Short of herbs." on the same page. Its foraging ground is spent and its ancient grove lives.
- Where: src/data/resourceData.js:141 gives the ancient grove medicinal herbs; the house's own reading (src/domain/facts/houseInputAtHand.js:112, the ruling BR21) says a grove's herbs feed no house of medicine.
- Smallest cure: one of the two. Either the grove yields no medicinal herbs, or the living grove feeds the apothecary.

## RE-KEYED

- bar2MagicWords: r2r-town-45 -> r2r-town-25; r2r-village-0 -> r2r-village-3
- bar2ServicesRows: r2s-under_siege-metropolis-4 -> -11; -6 -> -11; r2s-famine-metropolis-2 -> -18
- bar3LabelWords: r2r-metropolis-40 -> -7; r2s-wartime-city-2 -> -11; r2r-town-15 -> -10; r2r-thorp-1 -> -6; r2r-town-10 (kept strong) -> -25
- bar3LabelWords2: r2r-metropolis-14 (smuggling) -> -69; r2s-indebted-city-1 -> -4; r2r-metropolis-1 the same, its dependents of today
- bar3LabelWords3: r2s-recently_betrayed-town-1 -> -66; r2s-under_siege-city-3 -> -2
- bar3ServicesRows: r2s-recently_betrayed-metropolis-0 -> -46; r2r-metropolis-45 -> -11; r2r-metropolis-14 -> -69 (two rows); r2r-town-29 -> -3; r2r-town-16 -> -22; r2s-under_siege-town-2 -> -0; r2s-under_siege-city-0 -> -2; r2s-under_siege-town-0 -> -1 (two rows); r2s-under_siege-city-3 -> -4
- bar7EconTab: bar0-town-occupied-rand-44 -> -153; bar0-village-calm-isolated-11 -> -623 (two cases); bar0-city-under_siege+famine-rand-44 -> -15
- chainPrintName: r2r-city-14 -> -22
- contenderBoundWord: dp-town-5 -> -0
- crisisStoppedRows: r2s-under_siege-city-1 -> -0 and -4; r2s-under_siege-thorp-1 -> -23; r2s-under_siege-town-0 -> -1; r2s-famine-town-1 -> -5; r2r-town-2 -> -9; r2r-city-49 -> -78; r2r-town-15 -> -11; r2s-plague_onset-hamlet-2 -> -3; r2r-city-0 -> -1; r2r-village-11 -> -26; r2s-under_siege-town-41 -> -6; r2r-village-29 -> -7
- crisisTab: by identity, no seed moved (the stored reason read as the page prints it, castReasonShown)
- cultureTrueGrid (shared, owner, players): dp-hamlet-7 -> -14; -3 -> -10; -11 -> -15; -4 -> -13; dp-town-12 joins; church-charities leaves, the ceiling 9 -> 8
- defenseForceCardHouseLabel: r2r-town-11 -> -27; r2s-famine-town-3 -> -9
- defenseNoWatchNoGuards: by identity, no seed moved (NO_WATCH_OCCUPIED is a member of the pool; 0.9 not moved)
- displayEconCrisisMarks: r2s-under_siege-city-0 -> -1; r2r-city-31 -> -4
- displayEconFlowsMagicFood: r2r-metropolis-11 -> -62; -37 -> -80
- displayEconRelianceFoodWords: r2s-famine-town-2 -> -0; r2s-famine-town-1 and r2r-city-6 the same, their shares of today
- displayEconStoresFacetTimber: r2s-under_siege-metropolis-2 -> -75; -25 -> -3; r2r-metropolis-14 and r2s-under_siege-town-0 the same, 14 and six months
- dossierPhoneFloorAllViews: the seed the same; both baselines recorded again in three views, a commit of its own
- economicsChainOutputsBorneOut: rr2s-town-plague_onset-rand-1 -> -0; r2s-infiltrated-town-1 -> -21; rr3-city-occupied-rand-4 -> -2; r2s-famine-city-0 -> -2; r2s-famine-town-0 -> r2s-famine-village-29; r2s-slave_revolt-village-0 the same, the form forcing the thatcher and leaving out the carpenter and the sawmill
- economicsClergyProvision: rww-metropolis-infiltrated-1 -> -94
- economicsFoodBalanceRowOneHome: rr2s-town-under_siege-rand-1 -> -0
- economicsGoodsPillsBorneOut: no seed moved (F1)
- economicsImportsAreArrivals: r2s-infiltrated-town-1 -> -21; r2s-mass_migration-metropolis-3 -> -26; r2s-succession_void-town-1 -> r2s-succession_void-village-350
- economicsNeedSentence: rr2s-city-occupied-rand-1 -> -7
- economyPostureShown: ar-village-6 -> ar-village-38 besieged in the form; the sample one row longer
- formSaysWhatForgeDoes: form-says-0 -> -2, its premise asserted
- governingModifierSurfaces: r2r-metropolis-16 -> -13
- groveCircleSixSurfaces: sa1r-village-hills-511 -> -609
- handlerNotCrossed: ar28-create-234 -> -1294
- historyEventCategoryLabel: rr2s-city-occupied-rand-1 -> -3
- historyTab: dp-city-21 -> -47

## CURED ON THE SITE

- F1: src/domain/display/tradeListDisplay.js.

## FOR THE CHAIR

1. The table of the grounds a famine fails (src/domain/facts/tradeAtWork.js:450, FOOD_SOURCE_GROUND) and its copy (src/domain/facts/needNotBroughtIn.js:225) name the grazing land alone for the herds. The forge counts the alpine pasture with it (src/generators/foodLand.js:150). A forge reads both, so they are left; adding the alpine pasture there is the whole cure, and my reading in the export list could then go.
2. F2: which of the two is meant.
3. No town under a famine was read without a smith (r2s-famine-town-0..399), and no village with a thatcher alone was read at its timber (0..399 of the families named in the file). Two rows of economicsChainOutputsBorneOut therefore stand on a village and on a village told in the form.
4. Rare now, and so searched far: a ruler's adviser whose handler sits in the ruling criminal power (2 of 1,600 cities), and an archdruid who leads in a village of the hills (2 of 2,000).

## LEFT

- Nothing of the 33 files. No file of mine is named under RE-AIMED by the lanes dial-5, dial-6 or dial-7 (read at 19:37 UTC; dial-7 has no page of state yet, and dial-6 no branch).
