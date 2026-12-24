# RUN 14: STATE

## REPORT

- 35 files, 95 red cases: 93 are green, 2 stay red by the page's own rule. 34 files are changed, none of them weakened.
- RED for the site: defenceMonotone (F1: a lesser guard house beside a greater one lowers order; F2: the Elder Grove Council scores no magic in a small place).
- RED for a ruling: bar8People, one case (r2s-famine-town-1: the judge cannot read a warehouse keeper in the title "Shiling"). The site is right.
- F3, asked by no test here: a Suppressed merchant power in a port or at a crossroads is still told it controls the trade.
- Every other case stands on the lowest seed of its family that shows the same thing; where no seed of the family does, on the next family, named in the file's own note. No question was taken out, widened or joined by an "or"; no bar moved; no seed list was shortened.
- One sample grew to meet its floor (bar8FishRows, seed 48 of each shape). One list was recorded again (defenceParts, five labels). One stale exemption is off (coherenceAgreeCures).
- Nothing was cured on the site: what is wrong is written by the forge.
- Four matters stand under FOR THE CHAIR.
- Checks at the end: the 35 files by name, 2 red as above; typecheck:ratchet OK (167, ceiling 167); lint 0 errors.

## FINDINGS

- F1. `defenceMonotone` ("adding a house or raising a rung never lowers a score or readiness"): a second, lesser guard house LOWERS the order score of a town whose criminal power backs its guards.
  - Seeds: r2r-city-33 (+ Small prison/stocks: internal 49 to 48, exact 48.62 to 48.48; + Town watch: 49 to 48, exact 48.62 to 48.48); r2r-metropolis-26 (+ Large prison: 54 to 53, exact 53.64 to 53.45).
  - Why untrue: nothing is taken from order itself (order before crime stands at 73.97 and 83.53 both times). The bought share of the guard is a plain mean over every guard house, so a house whose own share is above the mean raises the mean (0.165 to 0.191; 0.300 to 0.333), crime reads higher and cuts more. A small prison beside the large one, which adds nothing to order, makes the whole guard more bought.
  - Written at: src/generators/economy/crimeReading.js:122 to 125 (`guards`, `gw`, `corrupt`).
  - Smallest cure: count in `corrupt` the greatest house of each job alone (the rule `houseScale` holds for the scores: one job, its greatest rung), so a lesser rung beside a greater one changes nothing. Forge code: not touched. The case stays red.
- F2. `defenceMonotone`, same case: rv5-wartime-village-2 (Druid Circle to Elder Grove Council): magical 5 to 0.
  - Why untrue: the greater grove house reads MORE magic (presence 10 against 5) and the score reads none, for in a small place under the grove gate (magic dial 5) the house must be named a magic house, and the list names `druid` but not the grove council.
  - Written at: src/domain/institutions/defenseInstitutionBuckets.js:248 (`actualMagic`), read at src/generators/defenseGenerator.js:273.
  - Smallest cure: the word 'elder grove' into `actualMagic` (the `druid` list at line 241 holds it already). The forge itself puts no Elder Grove Council in a village, so no forged settlement should move. Forge code: not touched. The case stays red.
- F3. (Seen while re-keying claimsReadInHallForm; no test of this list asks it.) A merchant power whose label is Suppressed is told it controls the trade.
  - Seed: r2r-metropolis-61, Merchants, Suppressed (power 8): "Maritime traders and factor houses controlling import and export flows; prosperous, well-connected, and aware of both." The one of 400 metropolises, none of 400 cities, towns or villages. Its crossroads sister ("Market merchants who profit from the settlement's position; ... lobby for both.") stands the same way in r2r-metropolis-151 and r2r-city-246.
  - Why untrue: the third line of the same rung ("The established merchants fund civic works ...") is taken down to "Merchants with local reach; they trade here, but have little say ..." when the label is Suppressed; the port's line and the crossroads' line are not on that list, so the card claims a hold its own label denies.
  - Written at: src/generators/power/rulingStructure.js:463 (and 465); the list that should take them down is `CLAIM_RUNGS` in src/generators/power/claimStanding.js, beside 'The established merchants fund civic works'.
  - Smallest cure: the two lines beside the third in that row (Minor left, Suppressed to the merchants' own lowest line). It moves a letter of a forged settlement: not touched.

## RE-KEYED

- arrivalCrisisRoster: rww-village-indebted-1 to 3
- arrivalFishKeyDeclared: soak1k-1940 to 6
- arrivalRedrawDeclared: soak1k-95 to 153
- bar2PayAndGrain: r2r-metropolis-134 to 53, r2r-town-9 to 15, r2r-town-10 to 25
- bar2People2Trade: r2r-hamlet-1 to 4, -19 to 1, -27 to 12, -40 to 4, -4 to 1; r2r-village-166 to r2r-hamlet-20; r2r-town-54 to 101
- bar2PeopleTies: bar0-hamlet-calm-rand-7 to 12; rand-5 stands, its pair by today's names
- bar2Places2Rows: r2s-under_siege-thorp-1 to 33
- bar2PlacesRows: r2r-hamlet-5 to 78, r2r-city-30 to 84, r2r-metropolis-41 to 50; bar0-village-famine-rand-5 stands, the beat after its twin is another line
- bar2RecordLines: r2r-village-11 to 50, -17 to 87, -16 to 48
- bar3People2Rows: r2r-hamlet-49 to r2r-town-270, r2r-village-96 to 246, r2s-famine-village-3 to 2, r2r-village-298 to r2r-town-120, r2r-hamlet-223 to 32, r2r-town-12 to 51
- bar3PeoplePowers: r2r-city-51 to 104 (no merchant power decides behind any seat of 2,300 any more; the decider here is the occupier)
- bar3PeopleTies: r2r-thorp-277 to r2r-hamlet-44, r2r-hamlet-1 to 52, r2r-thorp-67 to 9, r2r-hamlet-10 to 15, -143 to 8, -9 to 68, r2r-town-94 to 65; r2r-village-3 stands, its pair by today's names
- bar3PlacesRows: r2s-wartime-village-0 to 45, r2r-town-28 to 7, bar0-town-occupied-rand-7 to 11, bar0-hamlet-under_siege-rand-6 to 2, bar0-thorp-calm-rand-7 to 31, r2s-indebted-city-2 to 20, r2r-town-0 to 2, r2r-city-18 to r2s-wartime-village-231
- bar3PowersLines: r2s-wartime-town-1 to 0, r2r-village-8 to 6, r2r-town-2 to 4, r2r-town-1 to 54, r2s-occupied-hamlet-1 to 2, r2r-town-79 to 86
- bar4HistoryOneTelling: bar0-metropolis-calm-rand-21 to 161, r2r-city-75, 18, 30 to 23, 27, 72, r2r-metropolis-122, 56 to 17, 32, r2s-infiltrated-metropolis-33 to 24, r2s-infiltrated-hamlet-0 to 594 (under law 1), r2r-village-43 to 8
- bar5WorldLines: bar0-metropolis-calm-rand-25 to 36
- bar6RecordGuards: bar0-village-calm-rand-27 to 50, r2r-metropolis-19 to 25
- bar7Lines: bar0-city-under_siege+famine-rand-44 to 55
- bar7Scenes: bar0-village-famine-rand-43 to 104
- bar8FishRows: r2r-town-29 to 3, r2r-city-14 to 6, bar0-metropolis-calm-rand-8 to 11, r2r-metropolis-45 to 11, r2s-recently_betrayed-metropolis-0 to 46; the thirty held three bought markets of the four asked, so the sample takes seed 48 of each shape
- bar8Income: bar0-town-calm-rand-46 to 12, bar0-city-wartime-rand-0 to 12, bar0-town-calm-rand-47 to 40
- bar8People: r2s-under_siege-town-2 to 1, r2s-famine-town-1 to 43 (the reeve's stores), r2s-monster_pressure-city-1 to 3, r2r-city-56 to 61 (one case stays red: see STATE, FOR THE CHAIR)
- bar8Powers: bar0-metropolis-calm-rand-45 to 3, r2s-wartime-city-2 to 17, bar0-village-calm-rand-46 to 13, r2r-village-45 to 4
- bar8Rows: bar0-metropolis-calm-rand-32 to 11, -29 to 18, bar0-village-calm-rand-40 to 56
- bar8Scenes: bar0-metropolis-calm-rand-45 to 13 (C19722 alone)
- bar8Watch: bar0-town-occupied-rand-25 to 28, -28 to 4, bar0-town-calm-rand-437 to 54
- blocLineSharedPower: rr3-town-under_siege-port-4 to 14, rr3-hamlet-famine-port-73 to 6
- claimsReadInHallForm: r2r-metropolis-43 to 56
- coherenceAgreeCures: agree-town-3 to 13 (town 3 grows all it needs now, and rightly buys none); agree-city-20 to 26 and agree-metropolis-1 to 23 (the roll at the bottom of its range); r2r-city-42 to 1; r2r-metropolis-14 to 69; l2-under_siege-city-7 to 2; r2r-village-6 to 9; r2r-town-12, -30 to r2r-thorp-28, -61 (no town of 400 stands on a wild stand without a wood house); agree-city-20 to 51, r2r-metropolis-27 to 30, l2-wartime-metropolis-8 to 24 (the refilled crossroads); agree-metropolis-16 to 12 (the refilled pass)
- conflictRelationsTwin: r2s-monster_pressure-metropolis-22 to 0, r2s-insurgency-metropolis-61 to 24
- criminalCapture: pl-occupied-town-13 to 0, its premise asserted first
- customFoodImpact.integration: custom-food-impact-canonical-truth to custom-food-impact-canonical-truth-0 (the first town now carries a rounding pound on its growing)
- defenceParts: rv2-calm-hamlet-33, -56 to 44, 52; rv2-calm-village-132, -176 to 1, 120; rv2-wartime-village-62 to 100
- bar4ScenePresumption: r2r-hamlet-12 to 81; r2r-village-313 and r2s-wartime-village-24 named beside r2r-hamlet-81

Recorded again (a list no signed door holds): defenceParts, five of sixteen prosperity labels: v3build-hamlet-0 Comfortable to Prosperous, v3build-village-0 Comfortable to Moderate, v3build-town-0 Poor to Moderate, v3build-metropolis-0 Prosperous to Wealthy, v3build-wartime-town-0 Moderate to Poor.
A stale exemption taken off (coherenceAgreeCures): src/components/admin/usage/pickedNames.js, which no longer reads a chain card.

## CURED ON THE SITE

None: all three findings are written by the forge.

## FOR THE CHAIR

- bar8People, "no card of these towns carries a holder-tested secret it fails": r2s-famine-town-1 stays RED, and the site is right on it. Hou Li is the face of the Merchant warehouses, "the warehouse factor", and the deal gave them the sold emergency stores as such (`warehouse` is among the row's holders). Their printed title is the Chinese-inspired "Shiling", and the judge reads that title alone, so it no longer sees a warehouse keeper. The seed is not changed, for that would hide the question. PROPOSAL: the judge hands the test the word the deal read (`n.title`, as `cultureTrueFaceOfRole` cannot turn "Shiling" back), or the title's face key learns "Shiling" to "the warehouse factor".
- customFoodImpact.integration, "changes canonical production or need": the case asks that the printed pounds grown be the same when the need alone moves. By the site's own written rule (src/generators/foodGenerator.js, `wholePoundsOf`) the pound that rounding leaves over is laid on the largest source, so a town that grows less than it needs may print one pound more or less. True in 3 of the family's first 7 seeds (the old one, -3 and -4). Re-keyed to the next seed, the question word for word. A ruling is asked: whether the case should ask it of the unrounded growing.
- bar3PeoplePowers: no merchant power is the one that decides behind a seat anywhere in 2,300 settlements born under law 2 (r2r villages, towns, cities, metropolises 0 to 399, and five other families). The row now stands on the occupier (r2r-city-104). To be seen: whether the opening meant merchants to lose that place.
- Seeds that no family shows any more, for the figures' own eye: an abandoned sawmill (none of some 3,000; a carpenter stands for it); a merchants' or any exchanged debt in the hamlets (none of 400); a town on a wild timber stand with no wood house (none of 400; two thorps stand for them).

## LEFT

- defenceMonotone: red on F1 and F2, as the page asks.
- bar8People: red in one case (FOR THE CHAIR).
- Nothing of this list is named under RE-AIMED by lane/dial-5-2026-12-23 or lane/dial-7-2026-12-23 (read at the end). TO BE SEEN: the first says its part 2, "the red cases of `tests/generators`", is under work; it names no file yet, so a case may be mended on both lanes at the join. lane/dial-6-2026-12-23 does not stand on GitHub.
