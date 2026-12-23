# RUN 16: STATE (the twenty-sixth chair, 2026-12-23)

## REPORT
- 42 files, 79 red cases. 72 green again: 38 files whole, no question softened, no expect, seed list, floor or bar moved.
- 7 cases stay red, in 4 files, each for a reason below: safetyDescSpread arm (a) at 4 sizes (a ceiling, FOR THE CHAIR C1);
  tailPowers3Conflict r2r-hamlet-55 (the site is wrong, F1); stapleWithheldTraceLine's rice row at the cascade (no town
  shows it, C2); rosterFinalUnderHeldRoster A1 (DIAL 5's recording, which turns it green: tried here in a copy, 7 of 7).
- Findings about the site: F1 (a church court with no church, a forge writes it) and F2 (a one-man office given seats).
  Nothing was cured on the site: neither is written by a page.
- Nothing under src was changed. Types: 167 of 167 allowed. Lint: 0 errors.
- For the chair first: C1, two of five thorps and hamlets print the same safety sentence.

## FINDINGS
- F1. r2r-hamlet-55, born under seat law 2 (power/tailPowers3Conflict): the recent conflict reads "The priest has summoned
  someone before the church court. The village is divided on whether they deserved it." The settlement's only power is the Free
  Elder Council (100, a government). No church sits and no religious power stands, so no church court can try anyone.
  Written by src/generators/power/governanceNarrative.js, deriveBaselineConflict (the heresySuppression rung), let through by
  theocraticSeat (lines 693 to 695). Cause: theocraticSeat is read at the power step, where Religion still stands at 35; the
  final roster drops that power and the line is not read again.
  Reach: under law 2, 4 of the first 272 r2r hamlets (30, 55, 159, 271). Under today's law, 0 of 300 thorps, 300 hamlets,
  300 villages and 100 towns: towns born new do not show it.
  Smallest cure: settle the rung against the final roster, where settleClergyToFinalRoster already runs
  (generateSettlementPipeline.js line 221). A forge writes it, so it is not touched here; the case stays red.
- F2. A one-man office is given seats. u6p-village-7 (seat law 2, power relations): "The Elected Reeve's seats are filled by
  the Merchants." u6p-village-104: "It is the Merchants who sit in the Elected Reeve." An Elected Reeve is one person: nobody
  sits in them and they have no seats. The same with the Headman's Authority is only odd (u6p-village-79).
  Written by src/data/seatHolderLines.js, SEAT_HOLDER_LINES.relation (lines 2, 3, 6) and .standing (lines 2 and 5), drawn by
  src/generators/factionDynamics.js, seatHolderLineOf. Reach: seen under law 2 alone; under today's law 0 of 200 r2r
  villages, 200 towns and 100 cities for the one-man offices searched (Reeve, Mayor, Governor, Appointee, Headman).
  Smallest cure: draw only the lines that name an office where the form is one person. No test of this list holds it.

## RE-KEYED (file: old seed to new)
- powerVerbAgreement: r2s-indebted-town-1 to 5
- relationLinesSayTheRecord: r2s-occupied-town-2 to 3
- standingReadsTheRivalItRead: r2s-religious_conversion-metropolis-66 to 17
- people/mintedFaceUnderworld: r2r-city-246 to 486
- people/mintedLordKeepsLines: r2r-village-289 to r2s-succession_void-village-195 (none in 700 villages); r2s-succession_void-hamlet-107 to 264; r2s-succession_void-town-3 to 2
- people/noCrossedTieOrGoal: ar28-create-220, 268, 406, 418, 562, 581 to 11, 40, 173, 203, 239, 256
- people/seatHolderCard: names read again at the same three seats; r2r-town-1 to r2r-city-17 (no arcane seat in 400 towns)
- people/styledTitleOnRows: the floor stands, the sample takes p8-city-0
- people/titleLinesClaimTheTrade: r2s-famine-town-1 to 4; r2s-occupied-metropolis-1 to 8 (the charcoal row); r2s-indebted-hamlet-2 to 6
- people/titleLinesNeedWhatTheyOffer: r2s-under_siege-city-2 to 5
- politicalFlavorHeresyHunted: accb-1204-w3-4 read as a town, a city before (no city in 600)
- power/bar2People3Funding: r2s-monster_pressure-city-199 to 167
- power/bar2PeoplePowers: bar0-city-under_siege+famine-rand-9 to 34; r2r-hamlet-128 stays, its hall has a new name
- power/claimRungReadsRoster: r2r-town-40 to 37
- power/conflictLadderReadsRoster: r2r-town-10 to 25; dp-hamlet-10 to 14
- power/hallBirthNames: dp-city-87 to 32
- power/seatNamedAsItSits: r2r-hamlet-15 to 146; r2r-town-40 to 117
- power/stabilityReadsReadiness: r2r-village-0 to 2
- power/standingAgainstFigure: rw3-city-calm-11 to rw3-metropolis-calm-167 (none in 500 cities; red with the host path cut)
- power/standingReadsTheNamedPower: r2r-city-58 to 23
- power/tailPowers3Conflict: r2r-metropolis-53 to r2r-city-207 (none in 400); r2r-town-54 to 2
- power/tailPowers3Labels: r2r-town-54 to r2r-metropolis-40 (none in 400 towns); r2r-town-9 to 25
- power/tailPowers4Batch1: r2r-village-45 to 6; r2r-town-10 to 25
- power/tailPowers4Batch2: r2r-town-13 to 33; r2r-town-23 to 56
- powersReadTheRosterP31: r2s-famine-town-1 to 4; r2s-occupied-town-2 to 3; r2r-village-15 to 26; r2r-town-9 to 20; r2s-politically_fractured-metropolis-4 to 29; r2s-succession_void-metropolis-21 to 12
- resolveConfigReceipts: receipts-iso-town-2 to 0
- safetyDescSpread: arm (c) alone takes hxd-village-194 and hxd-village-41 (militia and palisade required by the form)
- safetyForceLines: rr2s-town-indebted-port-1 to 12; rr2s-thorp-calm-port-1 to 0
- safetyLinesSayTheRecord: rr2s-city-occupied-rand-1 to 43; rr2s-metropolis-plague_onset-port-1 to 4 (it stood behind the first)
- safetyModerateSmallPlace: the military priority set to 40, 50 before
- safetySurvivalLineListed: soak1k-267 to 1311
- seat/seatHolderLines: u6p-village-3 to 4; u6p-village-18 to 140
- servicesSeverityPlaceholder: the 160 stand, the sample takes sev-city-203
- siegeUnderground: town-10 to 2
- stableHistoryMajorCount: same seed, the first two majors read from its own record
- stapleTableNamesItsGrain: r2r-city-42 to 75
- stapleWithheldPageReads: r2r-hamlet-40 to 152; r2s-indebted-city-0 to 25; r2r-village-4 to 6
- Recorded again, each a commit of its own: prosperityStanding (5 rows), stapleMillBakersByBread (4), stapleWithheldKeepsDraws (3)

## CURED ON THE SITE
- None. F1 and F2 are written by a forge or its data.

## FOR THE CHAIR
- C1. safetyDescSpread arm (a), the bar of 22 places in 150, not moved. What is printed:
  thorp and hamlet: "Petty theft is the primary risk; organized crime has found no foothold." 60 and 59; "Crime exists but is
  well-managed." 57 and 56; "Neighbours notice trouble and deal with it themselves." 40 and 40.
  village: the first two 68 and 66, the third 29, "The watch is present and responsive." 23.
  town: "Crime exists but is well-managed." 24; "Crime is a persistent and visible problem.", "The watch is stretched far
  beyond its capacity.", "Travellers are advised to move in groups and keep valuables hidden." 23 each.
  City and metropolis are under the bar. Cause: more places read Safe now, and the Safe line has one wording where the
  Moderate line has a pool. Cure: a pool for the Safe line in src/data/safetyDescLines.js (a forge reads it, so not mine).
- C2. stapleWithheldTraceLine, r2s-politically_fractured-city-3: its Bakers are withheld by the roster step now, no longer by
  the cascade. No rice-first place whose cascade draws the Bakers in 400 each of that family, r2s-occupied-city, r2r-city and
  r2r-town, 250 each of r2r-metropolis and the politically_fractured metropolis and town, nor with an east or south Asian
  culture set in seven city and town families. The maize row of the same table still guards the cascade's line.
  Wanted: a ruling on the rice row (leave red, or a made roster handed to the cascade).
- C3. The arcane hold no seat in 400 r2r towns; 14 of 200 cities, 1 of 100 metropolises and 1 of 200 villages. Meant?
- C4. "No law, bring coin" opens in 1 of 960 places with crime at 95 and the military at 5. Meant?
- C5. A clean thorp with no force reads Moderate in the heartland and Safe on the frontier or among monsters. A place among
  monsters is not the safer one: the threat's part in src/generators/safetyProfile.js wants a look.

## LEFT AND WHY
- rosterFinalUnderHeldRoster A1: 41 rows of tests/fixtures/generator-golden-master.json, a signed door. DIAL 5 has recorded it
  (1c4769e5ef); with that file in a copy of this tree the test is 7 of 7.
- lane/dial-6-2026-12-23 did not stand on origin when looked for. DIAL 5 and DIAL 7 touch no file of this list.
- F2. A one-man office is given seats. u6p-village-7 (seat law 2, power relations): "The Elected Reeve's seats are filled by
  the Merchants." u6p-village-104: "It is the Merchants who sit in the Elected Reeve." An Elected Reeve is one person: nobody
  sits in them and they have no seats. The same with the Headman's Authority is only odd (u6p-village-79).
  Written by src/data/seatHolderLines.js, SEAT_HOLDER_LINES.relation (lines 2, 3, 6) and .standing (lines 2 and 5), drawn by
  src/generators/factionDynamics.js, seatHolderLineOf. Reach: seen under law 2 alone; under today's law 0 of 200 r2r
  villages, 200 towns and 100 cities for the one-man offices searched (Reeve, Mayor, Governor, Appointee, Headman).
  Smallest cure: draw only the lines that name an office where the form is one person. No test of this list holds it.

## RE-KEYED (file: old seed to new)
- powerVerbAgreement: r2s-indebted-town-1 to 5
- relationLinesSayTheRecord: r2s-occupied-town-2 to 3
- standingReadsTheRivalItRead: r2s-religious_conversion-metropolis-66 to 17
- people/mintedFaceUnderworld: r2r-city-246 to 486
- people/mintedLordKeepsLines: r2r-village-289 to r2s-succession_void-village-195 (none in 700 villages); r2s-succession_void-hamlet-107 to 264; r2s-succession_void-town-3 to 2
- people/noCrossedTieOrGoal: ar28-create-220, 268, 406, 418, 562, 581 to 11, 40, 173, 203, 239, 256
- people/seatHolderCard: names read again at the same three seats; r2r-town-1 to r2r-city-17 (no arcane seat in 400 towns)
- people/styledTitleOnRows: the floor stands, the sample takes p8-city-0
- people/titleLinesClaimTheTrade: r2s-famine-town-1 to 4; r2s-occupied-metropolis-1 to 8 (the charcoal row); r2s-indebted-hamlet-2 to 6
- people/titleLinesNeedWhatTheyOffer: r2s-under_siege-city-2 to 5
- politicalFlavorHeresyHunted: accb-1204-w3-4 read as a town, a city before (no city in 600)
- power/bar2People3Funding: r2s-monster_pressure-city-199 to 167
- power/bar2PeoplePowers: bar0-city-under_siege+famine-rand-9 to 34; r2r-hamlet-128 stays, its hall has a new name
- power/claimRungReadsRoster: r2r-town-40 to 37
- power/conflictLadderReadsRoster: r2r-town-10 to 25; dp-hamlet-10 to 14
- power/hallBirthNames: dp-city-87 to 32
- power/seatNamedAsItSits: r2r-hamlet-15 to 146; r2r-town-40 to 117
- power/stabilityReadsReadiness: r2r-village-0 to 2
- power/standingAgainstFigure: rw3-city-calm-11 to rw3-metropolis-calm-167 (none in 500 cities; red with the host path cut)
- power/standingReadsTheNamedPower: r2r-city-58 to 23
- power/tailPowers3Conflict: r2r-metropolis-53 to r2r-city-207 (none in 400); r2r-town-54 to 2
- power/tailPowers3Labels: r2r-town-54 to r2r-metropolis-40 (none in 400 towns); r2r-town-9 to 25
- power/tailPowers4Batch1: r2r-village-45 to 6; r2r-town-10 to 25
- power/tailPowers4Batch2: r2r-town-13 to 33; r2r-town-23 to 56
- powersReadTheRosterP31: r2s-famine-town-1 to 4; r2s-occupied-town-2 to 3; r2r-village-15 to 26; r2r-town-9 to 20; r2s-politically_fractured-metropolis-4 to 29; r2s-succession_void-metropolis-21 to 12
- resolveConfigReceipts: receipts-iso-town-2 to 0
- safetyDescSpread: arm (c) alone takes hxd-village-194 and hxd-village-41 (militia and palisade required by the form)
- safetyForceLines: rr2s-town-indebted-port-1 to 12; rr2s-thorp-calm-port-1 to 0
- safetyLinesSayTheRecord: rr2s-city-occupied-rand-1 to 43; rr2s-metropolis-plague_onset-port-1 to 4 (it stood behind the first)
- safetyModerateSmallPlace: the military priority set to 40, 50 before
- safetySurvivalLineListed: soak1k-267 to 1311
- seat/seatHolderLines: u6p-village-3 to 4; u6p-village-18 to 140
- servicesSeverityPlaceholder: the 160 stand, the sample takes sev-city-203
- siegeUnderground: town-10 to 2
- stableHistoryMajorCount: same seed, the first two majors read from its own record
- stapleTableNamesItsGrain: r2r-city-42 to 75
- stapleWithheldPageReads: r2r-hamlet-40 to 152; r2s-indebted-city-0 to 25; r2r-village-4 to 6
- Recorded again, each a commit of its own: prosperityStanding (5 rows), stapleMillBakersByBread (4), stapleWithheldKeepsDraws (3)

## CURED ON THE SITE
- None. F1 and F2 are written by a forge or its data.

## FOR THE CHAIR
- C1. safetyDescSpread arm (a), the bar of 22 places in 150, not moved. What is printed:
  thorp and hamlet: "Petty theft is the primary risk; organized crime has found no foothold." 60 and 59; "Crime exists but is
  well-managed." 57 and 56; "Neighbours notice trouble and deal with it themselves." 40 and 40.
  village: the first two 68 and 66, the third 29, "The watch is present and responsive." 23.
  town: "Crime exists but is well-managed." 24; "Crime is a persistent and visible problem.", "The watch is stretched far
  beyond its capacity.", "Travellers are advised to move in groups and keep valuables hidden." 23 each.
  City and metropolis are under the bar. Cause: more places read Safe now, and the Safe line has one wording where the
  Moderate line has a pool. Cure: a pool for the Safe line in src/data/safetyDescLines.js (a forge reads it, so not mine).
- C2. stapleWithheldTraceLine, r2s-politically_fractured-city-3: its Bakers are withheld by the roster step now, no longer by
  the cascade. No rice-first place whose cascade draws the Bakers in 400 each of that family, r2s-occupied-city, r2r-city and
  r2r-town, 250 each of r2r-metropolis and the politically_fractured metropolis and town, nor with an east or south Asian
  culture set in seven city and town families. The maize row of the same table still guards the cascade's line.
  Wanted: a ruling on the rice row (leave red, or a made roster handed to the cascade).
- C3. The arcane hold no seat in 400 r2r towns; 14 of 200 cities, 1 of 100 metropolises and 1 of 200 villages. Meant?
- C4. "No law, bring coin" opens in 1 of 960 places with crime at 95 and the military at 5. Meant?
- C5. A clean thorp or village with no force reads Moderate in the heartland (ratio 0.4) and Safe on the frontier (0.5) or
  among monsters (0.7): the arms its folk keep there (src/data/defenceWeights.js line 51, folk) count for law against crime
  too. So the place among monsters is the one called Safe. Meant?

## LEFT AND WHY
- rosterFinalUnderHeldRoster A1: 41 rows of tests/fixtures/generator-golden-master.json, a signed door. DIAL 5 has recorded it
  (1c4769e5ef); with that file in a copy of this tree the test is 7 of 7.
- lane/dial-6-2026-12-23 did not stand on origin when looked for. DIAL 5 and DIAL 7 touch no file of this list.
