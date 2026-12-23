# RUN 14: STATE

## REPORT

(in work)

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

## RE-KEYED

## CURED ON THE SITE

## FOR THE CHAIR

## LEFT
