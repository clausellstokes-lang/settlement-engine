# SLIPS PLACE: STATE

Lane `lane/slips-place-2026-12-25`, cut from `lane/join-7-2026-12-25` at 83a364e43b (the lists on top: ccb8a3b1). The list is place.md beside this file.
Numbers 16, 29, 31, 40 and 43 are lines of "What they say" and belong to another builder.

## What stands
Nearly every cure is at the print step, so no recorded settlement moves by it: what is saved comes out new when it is opened.
1. Feasts (87, 167, 204, 211, 251): `src/data/traditionDescriptionTable.js :: LEADS_OVER_TWO_WEEKS`, `src/domain/traditions/{traditionDescription,genesis}.js`.
2. History beside itself (14, 35, 36, 37, 52, 64, 65, 88, 116, 216, 217, 250, 272, 273): `src/domain/display/historyBesideItself.js`, read by
   `historyShown.js` and by `src/domain/dossier/plotHooks.js`; one line of the corpus (`docs/content/RECEIPT_POOLS_DOSSIER_STATE.md`).
3. The houses beside the culture's first line (11, 44, 95, 141, 159, 206): `src/data/houseNameLinesByCulture.js :: HOUSES`, `src/domain/summary/settlementQuickGuide.js`.
4. The words of a size and wordings left open (45, 59, 70, 73, 89, 118, 151, 152, 275, 279): `src/data/placeLines.js`, read by the one door
   `src/domain/display/churchLinesElsewhere.js :: churchLineShown`; `houseNameShownIn` says "Headman" and "Militia" where the place is no village;
   `src/data/townOffers.js :: descAt`; `src/domain/display/institutionDescShown.js :: asOffered`; `src/data/faceHonorifics.js`; the corpus.
5. The house of worship (10, 70, 166, 205, 215, 248): `src/domain/display/churchWordCultures.js :: worshipHouseWords`, `src/data/rumors/rumorLineDeclarations.js`, the corpus.
6. One house or many (180, 247): `src/domain/display/oneHouseOrMany.js`, `src/domain/summary/foodStoresWords.js`, `defenseDisplay.js`, the corpus.

## What is next
The joined copy (148fa09c) is merged in. Next: the named tests of the touched files against the joined copy, the build and the smoke, the last reading of the list's settlements.

## Red, and why
Tests that name the old words are being set to the new ones, each with its reason in the file; the rest of the reds are the joined copy's own.

## How to run the proof again
`npx vitest run tests/domain/coherence/slipsPlace.test.js tests/domain/display/historyBesideItself.test.js tests/domain/display/placeLines.test.js tests/domain/traditionTwoWeeks.test.js`
The sweep prints thirty settlements in about twenty seconds; it is red in ten places on the start commit.
