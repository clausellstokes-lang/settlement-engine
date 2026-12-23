# RUN 24, STATE

## REPORT
- Work in hand. Lane lane/run-24-2026-12-23, cut from f86e58faee. List: 44 red cases in 25 files, all 44 red here too.

## FINDINGS
F1. THE EAST-AFRICAN-INSPIRED CULTURE NAMES A MOUNTAIN OR A SLOPE THE SETTLEMENT DOES NOT STAND ON.
- r2r-village-12 (terrain riverside, route river) prints "conical thatched roofs crowd the slope" in its arrival and in the PDF's Architecture row.
- r2r-city-0 (terrain hills) prints "a flat-topped mountain rises above the houses". The record says hills, and it keeps a word of its own for a mountain.
- The same on open ground: r2r-hamlet-0 (plains) the flat-topped mountain; r2r-thorp-4 (desert), r2r-hamlet-4 (coastal) the slope.
- Written by src/data/cultureProfiles.js:626 and :628 (the arrival and the PDF); :598 "gather on the hillside" and :618 "The strong place is a
  flat-topped mountain" are raw rows of the same kind. None declares its ground, where the other cultures' rows declare river, market, palisade.
- Smallest cure: the four rows declare their terrain (terrain: hills or terrain: mountain for the slope and the hillside; terrain: mountain for the
  mountain). Two rows need an entry each for hills and mountain, or an atom for either. A forge draws from these rows, so nothing was changed here.
- Held by: w2FixData12Rows, "the reader's C02/C08 (HIGH)". Left red.
F2. THE WEST-AFRICAN-INSPIRED CULTURE CALLS EVERY PLACE A WALLED TOWN, AND THE DOSSIER THEN DOUBTS ITSELF.
- r2r-thorp-0 (11 people, no wall): "Walled towns of earth, their compounds and markets"; "The town's markets gather farm produce";
  "Household shrines and the town's shrines". r2r-hamlet-6 (57 people): "a market spreads beneath shade trees at the heart of the town".
- Written by src/data/cultureProfiles.js:550, :553, :580 and the rows beside them. No size is declared and there is no small-place twin.
- What follows: the record's own check (generationCoherenceReceipt, record_coherence_battery) answers needs_review, so the dossier says one of its lines
  disagrees with another. Read on r2r-<size>-0..59, six sizes: 45 of 360 settlements today, 25 of 360 on bfd3bae1dd. Most of the rise is this culture.
- Smallest cure: the rows take the settlement's own word, or declare tier: >= town with a twin in CULTURE_LINE_SIBLINGS, as the other cultures' do.
F3. A MONASTERY'S LINE NAMES A HOSPITAL WHERE NONE STANDS.
- soak1k-9 (Xocotepec, a town): "Religious community. May operate hospital/school." The record's own check marks it ("hospital without a hospital").
  Also r2r-town-1, r2r-town-40; its two other wordings at r2r-town-46 and r2r-town-49.
- Written by src/data/institutionalCatalog.js:971 and its variants; src/domain/display/institutionDescPlain.js:130 says it again in plain words.
- src/domain/coherence/defenseWordsFindings.js:89 calls it a real fault, to be cured in the data rows. It was not. Older than the tuning.
- Smallest cure: the line names no hospital ("A religious community, with its own house and lands.").
F4. A CITY AND A METROPOLIS ARE CALLED "THE TOWN" BY THE GREEK-INSPIRED CULTURE.
- r2r-city-3, r2r-metropolis-3 and nine more of 360: "paid guards are added only when a threat lasts and the town can pay."
- src/data/cultureProfiles.js:527. Older than the tuning. Smallest cure: "and the place can pay".
