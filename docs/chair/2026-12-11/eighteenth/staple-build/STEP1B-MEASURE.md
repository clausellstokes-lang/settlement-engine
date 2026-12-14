# STEP 1b, THE MILL'S WITHDRAWAL MEASURED (N-5 point 5, amended by N-6 point 6): THE TABLE

STAPLE BUILD 3. A measure only; no product change. Old: U2 (`3994bbaa72`); new: U3 as closed (`d59d468d6a`). Tool:
`tools/step1b-mill-measure.mjs` (dump each tree, then compare). The births: every birth of the 720 whose roster lost a
mill row or whose staple reads a substitute, and the golden corpus's village|germanic|coastal|port: 107.

## WHAT MOVED

- The food record: NOTHING. In all 107, the daily production, the covered share (grown, import and magic), the gap and
  its share, and the band are equal old and new. The withdrawn mill gave the record's arithmetic nothing: a substitute
  place lists no mill source (`foodLand.js`: the mill is a source only beside river mills), and its production bonus
  never applied.
- The viability summary's FORM moved in 13 (12 villages and the golden village), all for one cause by symbol:
  `src/domain/viabilitySummary.js :: buildViabilitySummary` takes its first true form in order: critical issues, then
  the published dependencies ("1 operational dependency"), then an uncovered deficit in pounds ("PROVISIONING STRAIN"),
  then a covered one ("PROVISIONING SUPPORT"), then "self-sufficient". With the village's Mill, its one published
  dependency was "Imports grain" (read at U2 in `r2r-village-2` and `r2r-village-51`); with the Mill withdrawn the list
  is empty and the summary falls to the next form, which the food figures, unchanged, had always carried. In one village
  (`r2r-village-13`) the cascade's shifted rows bring a dependency in ("Imports metals"), and the form moves the other way.
- THE RULING'S CASE (b): no share moved; only the summary's form. Nothing is cured. The holder `hookTruthAtBirth` stands
  as written, red, with this cause.

## THE 13 WHOSE SUMMARY FORM MOVED, old beside new

| birth | covered %, grown + import + magic | gap % | summary, old (U2) | summary, new (U3) |
|---|---|---|---|---|
| r2r-village-2 | 98 + 2 + 0 | 0 | ✓ VIABLE: Settlement can survive but has 1 operational dependency that require active management. 0 plot hooks available. | ✓ VIABLE WITH PROVISIONING SUPPORT: imports, reserves, or extraordinary supply cover 2% of daily food need. |
| r2r-village-5 | 94 + 6 + 0 | 0 | ✓ VIABLE: Settlement can survive but has 1 operational dependency that require active management. 0 plot hooks available. | △ VIABLE WITH PROVISIONING STRAIN: 0% of daily food need remains uncovered. |
| r2r-village-10 | 100 + 0 + 0 | 0 | ✓ VIABLE: Settlement can survive but has 1 operational dependency that require active management. 0 plot hooks available. | ✓ VIABLE: Settlement is economically self-sufficient and historically plausible. |
| r2r-village-13 | 124 + 0 + 0 | 0 | ✓ VIABLE: Settlement is economically self-sufficient and historically plausible. | ✓ VIABLE: Settlement can survive but has 1 operational dependency that require active management. 1 plot hooks available. |
| r2r-village-41 | 101 + 0 + 0 | 0 | ✓ VIABLE: Settlement can survive but has 1 operational dependency that require active management. 0 plot hooks available. | ✓ VIABLE: Settlement is economically self-sufficient and historically plausible. |
| r2r-village-46 | 97 + 3 + 0 | 0 | ✓ VIABLE: Settlement can survive but has 1 operational dependency that require active management. 0 plot hooks available. | ✓ VIABLE WITH PROVISIONING SUPPORT: imports, reserves, or extraordinary supply cover 3% of daily food need. |
| r2r-village-51 | 95 + 5 + 0 | 0 | ✓ VIABLE: Settlement can survive but has 1 operational dependency that require active management. 0 plot hooks available. | △ VIABLE WITH PROVISIONING STRAIN: 0% of daily food need remains uncovered. |
| r2r-village-59 | 108 + 0 + 0 | 0 | ✓ VIABLE: Settlement can survive but has 1 operational dependency that require active management. 0 plot hooks available. | ✓ VIABLE: Settlement is economically self-sufficient and historically plausible. |
| r2s-indebted-village-3 | 98 + 2 + 0 | 0 | ✓ VIABLE: Settlement can survive but has 1 operational dependency that require active management. 0 plot hooks available. | ✓ VIABLE WITH PROVISIONING SUPPORT: imports, reserves, or extraordinary supply cover 2% of daily food need. |
| r2s-succession_void-village-1 | 101 + 0 + 0 | 0 | ✓ VIABLE: Settlement can survive but has 1 operational dependency that require active management. 0 plot hooks available. | ✓ VIABLE: Settlement is economically self-sufficient and historically plausible. |
| r2s-religious_conversion-village-2 | 98 + 2 + 0 | 0 | ✓ VIABLE: Settlement can survive but has 1 operational dependency that require active management. 0 plot hooks available. | ✓ VIABLE WITH PROVISIONING SUPPORT: imports, reserves, or extraordinary supply cover 2% of daily food need. |
| r2s-mass_migration-village-0 | 83 + 13 + 1 | 2 | ✓ VIABLE: Settlement can survive but has 1 operational dependency that require active management. 0 plot hooks available. | △ VIABLE WITH PROVISIONING STRAIN: 2% of daily food need remains uncovered. |
| golden:village|germanic|coastal|port|civilized|golden-master-v3 | 93 + 6 + 0 | 0 | ✓ VIABLE: Settlement can survive but has 1 operational dependency that require active management. 0 plot hooks available. | △ VIABLE WITH PROVISIONING STRAIN: 1% of daily food need remains uncovered. |

## EVERY PLACE THE READER CALLS FED BY A SUBSTITUTE WHOSE UNCOVERED SHARE IS ABOVE ZERO (at this lane's tip `fd071771d5`; the need is as U3 closed it)

Tool: `tools/step1b-substitute-gaps.mjs`. The reader's own test (`stapleOf.js`, test (iii)) reads the land's ordinary
harvest: what the land grows of the need it feeds itself, with no stress and an average year (`foodLand.js ::
grownShareOfNeed`), in whole per cent, 100 or more. The year's record reads the same land with the year's crop fortune
and its stresses on top.

substitute places: 107; with an uncovered share above zero: 33

| birth | tier | substitute | the reader's test: land grows, whole % | this year: grown + import + magic % | uncovered, lb of need | gap % (record) | band | stresses | summary |
|---|---|---|---|---|---|---|---|---|---|
| r2r-thorp-17 | thorp | game | 107 | 36 + 0 + 0 | 14 of 22 | 64 | famine | famine | ✗ NOT VIABLE: 2 critical issues prevent settlement survival. |
| r2r-thorp-24 | thorp | fish | 107 | 88 + 9 + 0 | 2 of 48 | 4 | secure | occupied | △ VIABLE WITH PROVISIONING STRAIN: 4% of daily food need remains uncovered. |
| r2r-thorp-41 | thorp | fish | 101 | 75 + 13 + 5 | 3 of 44 | 7 | pressured | plague_onset | △ VIABLE WITH PROVISIONING STRAIN: 7% of daily food need remains uncovered. |
| r2r-thorp-45 | thorp | livestock | 101 | 33 + 0 + 0 | 27 of 40 | 68 | deficit | under_siege | ✗ NOT VIABLE: 2 critical issues prevent settlement survival. |
| r2r-thorp-58 | thorp | fish | 121 | 36 + 0 + 0 | 9 of 14 | 64 | deficit | under_siege | ✗ NOT VIABLE: 2 critical issues prevent settlement survival. |
| r2r-hamlet-16 | hamlet | fish | 121 | 40 + 36 + 0 | 10 of 40 | 25 | famine | famine | ✗ NOT VIABLE: 1 critical issue prevents settlement survival. |
| r2r-hamlet-27 | hamlet | fish | 107 | 98 + 1 + 0 | 1 of 192 | 1 | secure | monster_pressure | △ VIABLE WITH PROVISIONING STRAIN: 1% of daily food need remains uncovered. |
| r2r-hamlet-28 | hamlet | fish | 107 | 37 + 45 + 9 | 5 of 46 | 11 | famine | famine | ✗ NOT VIABLE: 1 critical issue prevents settlement survival. |
| r2r-hamlet-53 | hamlet | fish | 107 | 96 + 2 + 1 | 2 of 190 | 1 | secure | wartime | △ VIABLE WITH PROVISIONING STRAIN: 2% of daily food need remains uncovered. |
| r2r-village-5 | village | fish | 102 | 94 + 6 + 0 | 1 of 234 | 0 | secure | religious_conversion | △ VIABLE WITH PROVISIONING STRAIN: 0% of daily food need remains uncovered. |
| r2r-village-21 | village | fish | 102 | 28 + 0 + 28 | 124 of 288 | 43 | deficit | under_siege | ✗ NOT VIABLE: 2 critical issues prevent settlement survival. |
| r2r-village-51 | village | fish | 102 | 95 + 5 + 0 | 2 of 718 | 0 | secure | none | △ VIABLE WITH PROVISIONING STRAIN: 0% of daily food need remains uncovered. |
| r2s-under_siege-thorp-0 | thorp | fish | 121 | 33 + 0 + 0 | 12 of 18 | 67 | deficit | under_siege | ✗ NOT VIABLE: 2 critical issues prevent settlement survival. |
| r2s-under_siege-thorp-3 | thorp | fish | 101 | 29 + 0 + 0 | 10 of 14 | 71 | deficit | under_siege | ✗ NOT VIABLE: 2 critical issues prevent settlement survival. |
| r2s-under_siege-hamlet-0 | hamlet | livestock | 123 | 39 + 0 + 0 | 59 of 96 | 61 | deficit | under_siege | ✗ NOT VIABLE: 2 critical issues prevent settlement survival. |
| r2s-under_siege-hamlet-1 | hamlet | fish | 126 | 40 + 0 + 0 | 68 of 114 | 60 | deficit | under_siege | ✗ NOT VIABLE: 2 critical issues prevent settlement survival. |
| r2s-famine-thorp-0 | thorp | fish | 121 | 45 + 28 + 0 | 10 of 38 | 26 | famine | famine | ✗ NOT VIABLE: 1 critical issue prevents settlement survival. |
| r2s-famine-thorp-1 | thorp | livestock | 124 | 45 + 20 + 0 | 15 of 40 | 38 | famine | famine | ✗ NOT VIABLE: 1 critical issue prevents settlement survival. |
| r2s-famine-hamlet-0 | hamlet | fish | 107 | 36 + 45 + 0 | 14 of 70 | 20 | famine | famine | ✗ NOT VIABLE: 1 critical issue prevents settlement survival. |
| r2s-famine-hamlet-2 | hamlet | fish | 107 | 35 + 45 + 8 | 21 of 184 | 11 | famine | famine | ✗ NOT VIABLE: 1 critical issue prevents settlement survival. |
| r2s-famine-hamlet-3 | hamlet | livestock | 126 | 48 + 18 + 0 | 15 of 44 | 34 | famine | famine | ✗ NOT VIABLE: 1 critical issue prevents settlement survival. |
| r2s-famine-village-1 | village | fish | 115 | 38 + 32 + 0 | 54 of 180 | 30 | famine | famine | ✗ NOT VIABLE: 1 critical issue prevents settlement survival. |
| r2s-occupied-thorp-2 | thorp | fish | 107 | 94 + 4 + 0 | 1 of 67 | 1 | secure | occupied | △ VIABLE WITH PROVISIONING STRAIN: 1% of daily food need remains uncovered. |
| r2s-occupied-hamlet-3 | hamlet | fish | 121 | 97 + 1 + 0 | 2 of 103 | 2 | secure | occupied | △ VIABLE WITH PROVISIONING STRAIN: 2% of daily food need remains uncovered. |
| r2s-plague_onset-thorp-1 | thorp | fish | 107 | 82 + 13 + 0 | 3 of 50 | 6 | pressured | plague_onset | △ VIABLE WITH PROVISIONING STRAIN: 6% of daily food need remains uncovered. |
| r2s-plague_onset-hamlet-3 | hamlet | livestock | 110 | 81 + 10 + 4 | 11 of 194 | 6 | pressured | plague_onset | △ VIABLE WITH PROVISIONING STRAIN: 6% of daily food need remains uncovered. |
| r2s-slave_revolt-thorp-1 | thorp | fish | 121 | 93 + 3 + 0 | 1 of 30 | 3 | secure | slave_revolt | △ VIABLE WITH PROVISIONING STRAIN: 3% of daily food need remains uncovered. |
| r2s-slave_revolt-thorp-2 | thorp | fish | 107 | 86 + 10 + 0 | 2 of 42 | 5 | secure | slave_revolt | △ VIABLE WITH PROVISIONING STRAIN: 5% of daily food need remains uncovered. |
| r2s-wartime-hamlet-0 | hamlet | fish | 121 | 98 + 1 + 0 | 2 of 150 | 1 | secure | wartime | △ VIABLE WITH PROVISIONING STRAIN: 1% of daily food need remains uncovered. |
| r2s-mass_migration-thorp-0 | thorp | fish | 107 | 94 + 5 + 0 | 1 of 48 | 2 | secure | mass_migration | △ VIABLE WITH PROVISIONING STRAIN: 2% of daily food need remains uncovered. |
| r2s-mass_migration-hamlet-2 | hamlet | fish | 107 | 98 + 2 + 0 | 1 of 122 | 1 | secure | mass_migration | △ VIABLE WITH PROVISIONING STRAIN: 1% of daily food need remains uncovered. |
| r2s-mass_migration-village-0 | village | fish | 102 | 83 + 13 + 1 | 8 of 336 | 2 | secure | mass_migration | △ VIABLE WITH PROVISIONING STRAIN: 2% of daily food need remains uncovered. |
| golden:village|germanic|coastal|port|civilized|golden-master-v3 | village | fish | 102 | 93 + 6 + 0 | 2 of 428 | 0 | secure | infiltrated | △ VIABLE WITH PROVISIONING STRAIN: 1% of daily food need remains uncovered. |

## FOUND BESIDE IT, named, not cured

- "△ VIABLE WITH PROVISIONING STRAIN: 0% of daily food need remains uncovered." prints in `r2r-village-5` and
  `r2r-village-51` (1 and 2 lb of 234 and 718). The view's own floor (`foodBalance.js`, "no verdict reads 0% ...") is not
  the summary's: `buildViabilitySummary` re-derives the per cent from the pounds and rounds it to 0.
- The golden village's record reads a gap of 0% while its summary reads 1% uncovered (2 lb of 428): two figures.
