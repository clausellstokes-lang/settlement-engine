# RUN 24, STATE

## REPORT
- The 44 red cases of 25 files are answered: 43 green, 1 red on purpose. The 25 files at the end: 94 of 95 cases green.
- The red one: w2FixData12Rows C02/C08. The site is wrong there (F1): the East-African-inspired culture names a mountain or a slope on ground that has none.
- Six findings on the site's words, F1 to F6 below: four in the cultures' and a monastery's rows, one in the record's own check, one in the living memory.
- Re-keyed to the lowest seed that shows the same thing, each question word for word, premises asserted first. Nothing a forge reads was changed.
- Cured on the site: one founding world's text and seed (besi-1 -> besi-1242), held by its probe.
- typecheck:ratchet and lint pass. Three lint walkers are red at this tip on files not of this run (under LEFT).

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
- r2r-city-3, r2r-metropolis-3 and seven more of 360: "paid guards are added only when a threat lasts and the town can pay."
- src/data/cultureProfiles.js:527. Older than the tuning. Smallest cure: "and the place can pay".
F5. THE RECORD'S CHECK TAKES A HOUSE'S WALLS FOR DEFENCE WALLS, AND THE DOSSIER DOUBTS ITSELF WRONGLY.
- "painted walls brighten the larger houses" (r2r-hamlet-40, r2r-town-58; cultureProfiles.js:627) and "compound walls of red earth enclose shaded yards"
  (cultureProfiles.js:581). Both lines are true of a place with no wall round it.
- The reader: src/domain/coherence/defenseWordsFindings.js:42, with its passed senses at :68 to :75 and :102. Neither sense is among them.
- Smallest cure: two passed senses there, a painted wall of houses and a compound's walls. A forge writes this check's answer, so nothing was changed here.
F6. THE LIVING MEMORY KEEPS A READING OF THE SEAT THAT THE RECORD HAS DROPPED.
- hxd-thorp-6 (seat Tolerated): the tension reads "openly and widely questioned"; history.siegeNarrative still reads "The Siege is still present in living
  memory: Most here accept the current authority's right to rule". One of 300 settlements (hxd-<size>-0..49). No page prints the field; the writer that
  puts the settlement into prose is given it (src/generators/aiLayer.js:291).
- Cause: src/generators/steps/assembleSettlement.js:362 settles the tensions on the final seat; the memory was written before it and is not said again.
- Smallest cure: settleTensionsToRoster (src/generators/power/rosterText.js:126) says the memory again where a tension moved.
- The same line also joins an event to a tension that has nothing to do with it ("The Plague Years is still present in living memory: A forgotten charter
  and the present occupation contradict each other", hxd-town-0), and its verb is singular there (src/generators/narrative/siegeCapability.js).

## RE-KEYED (old -> new, the lowest of its family that shows the case; premises asserted first)
- faceHonorificsHolder: town-12 -> 17; hamlet-207 -> 72; r2s-monster_pressure-town-3 -> 8; hamlet-24 -> 631; thorp-0 keeps its seed, its people named anew.
- tailHistoryBatch1: r2r-hamlet-242 -> r2s-under_siege-hamlet-0 (none in r2r-hamlet-0..399).
- tailHistoryBatch2: plague thorp-4 -> 7, slave_revolt-metropolis-1 -> 121; fire infiltrated-metropolis-3 -> 11; flood thorp-15 -> 2, famine-metropolis-2 -> 41;
  uprising thorp-23 -> 18, plague_onset-metropolis-1 -> 59; tyranny thorp-20 -> 85, succession_void-metropolis-2 -> 42; wild magic under_siege-city-1 -> 19;
  trade collapse thorp-26 -> 107, metropolis-3 -> 34; market crash town-39 -> 108, infiltrated-city-2 -> 139; heresy religious_conversion-city-2 -> 52;
  pilgrimage hamlet-6 -> 128, monster_pressure-metropolis-1 -> 14; kept lines thorp-7 -> 268, city-52 -> 24, city-6 -> 18, r2s-famine-village-1 -> r2r-village-86.
- tailHistoryBatch3: crime metropolis-8 -> 0; scarcity thorp-59 -> 4, metropolis-6 -> 8; guild town-0 -> 2, religious_conversion-metropolis-3 -> 6; debt
  indebted-metropolis-1 -> 0; threat metropolis-1 -> 4; magical thorp-0 -> 53, city-16 -> 12; trade dispute village-11 -> 45, metropolis-13 -> 43; friction
  thorp-42 -> 14; religious city-24 -> 0; infiltration thorp-12 -> 20, under_siege-city-1 -> 31; kept lines thorp-57 -> 46, town-28 -> 73, hamlet-23 -> 212,
  town-30 -> 113, hamlet-1 -> 46, thorp-13 -> 205, hamlet-55 -> 232, thorp-36 -> 95.
- tailHistoryBatch4: thorp-4 -> 14; town-0 -> 49; village-40 -> 107.
- tailHistoryBatch5: thorp-32 -> 35; wartime-hamlet-3 -> 16; mass_migration-village-2 -> 14 and -0 -> 10; thorp-1 -> 13; wartime-village-3 -> 2; thorp-5 -> 2;
  village-0 -> 87; thorp-21 -> 7; famine-metropolis-1 -> 0; kept lines thorp-16 -> 26, town-17 -> 1, town-1 -> 6, town-16 -> 4, hamlet-4 -> 61, town-0 -> 14,
  village-3 -> 39.
- tailHistoryBatch6: town-3 -> 157; under_siege-village-13 -> 40; under_siege-village-1 -> under_siege-hamlet-70; thorp-42 -> 29; under_siege-town-8 -> 26;
  succession_void-thorp-1 -> 2; village-37 -> 53; hamlet-42 -> 5; village-45 -> 6; hamlet-5 -> 23; kept lines village-23 -> 4, town-9 -> 12, town-50 -> 10,
  town-40 -> 10, city-18 -> 2, town-21 -> 58.
- tailHouses10: city-6 -> 20, city-42 -> 70, under_siege-city-1 -> 12. tailHouses11: village-2 -> 124, town-12 -> 849, city-20 -> 48, metropolis-9 -> 54.
- tailHouses1Gaps: city-49 -> 426, metropolis-9 -> 494, hamlet-26 -> 128, bar0-village-calm-rand-40 -> 237, town-293 -> 1156, kept lines village-11 -> 0,
  village-52 -> 9; the tannery with no common grazing: village-1472 -> r2r-village-0 with the form's own settings (tannery required, grazing land shut out),
  for none of r2r-village-0..1499 shows it.
- tailHouses2: hamlet-19 -> 62, village-24 -> 35, town-3 -> 107. 3: city-27 -> 1, city-11 -> 24. 5: town-29 -> 50. 7: city-31 -> 6, metropolis-1 -> 52, -14 -> 70.
- tailHouses9: town-13 -> 19, famine-town-3 -> 2, village-4 -> 18, city-6 -> 14, metropolis-40 -> 74, -45 -> 79, kept lines town-0 -> 56, town-3 -> 36.
- w2FixData11: town-38 -> 92. 12: under_siege-city-3 -> 8, village-55 -> 5, town-72 -> 3; the PDF row adds village-5 and city-26 beside village-12 and city-0.
- w2FixData13: town-26 -> 92, thorp-58 -> 5, indebted-thorp-0 -> 4, hamlet-15 -> 3, village-2 -> 0, guard town town-1 -> 2. 14: city-23 -> 19.
- w2FixData4Round: rw3-village-famine-1 -> 13, rw3-metropolis-under_siege-1 -> 0, rw3-hamlet-calm-1 -> 14 and -57 -> 141, rr2s-town-indebted-port-1 -> 151.
- w2FixData5: rr2s-village-monster_pressure-rand-1 -> 3, rww-hamlet-succession_void-3 -> 6.
- w2FixData6: village-16 -> 24, wartime-village-1 -> 60, village-138 -> 118, the late alehouse r2r-village -> r2s-wartime-village-1 (none in r2r-village-0..399).
- coherenceLineByDesignRead: soak1k-9 -> 82, both cases.
- foundingSeeds: besi-1 -> besi-1242 (below).

## CURED ON THE SITE
- src/data/foundingSeeds.js, "The Mill That Outlived Its Wars": besi-1 forges three major upheavals and two catastrophes now, so "five or more" was untrue. The
  world is besi-1242, the lowest besi- seed that proves all five receipts, each unchanged. Said again: five upheavals (a great fire, a siege, a debt crisis,
  a flood, an occupation a generation gone) and the opening line's last one (an occupation). The probe now holds all six of the town's by name and order.
- tests/lint/presumedThings.widened.register.json: the synopsis's row (mill) re-recorded on its new words, one row for one.

## FOR THE CHAIR
- F1 to F6 wait on whoever may change what a forge reads. F1 alone holds a case red.
- tensionSpareWordings (4): the living memory quotes the first tension, so it moves with the tension's wording. The test now asks for the base's line with that one
  sentence said as the town says it, and compares the rest to the letter. No field is left out of the comparison.
- foundingSeeds: the owner may prefer another world. besi-144 is the lowest that "began as a riverside mill settlement" (seven upheavals, a siege 73 years gone,
  Tolerated); its founding receipt would be said again.

## LEFT AND WHY
- w2FixData12Rows, "the reader's C02/C08 (HIGH)": red for F1 on r2r-village-12 and r2r-city-0. The seeds are not changed.
- Red at this tip, outside the list and not from this run: tests/lint/presumedThings.walker arm 2 (ten printed lines, eight of them the cultures' markets of F2's
  kind, and one stale row), presumptionClasses.walker (src/data/readyLines/powerOthers.js, "They count everything"), seedLoopTotality.walker
  (tests/domain/townEdit/bookOfWorkings.test.js:48).
- lane/dial-5 and lane/dial-6 were not on GitHub, and lane/dial-7 keeps no STATE of its own, when last read: no file of the list is named as theirs.
