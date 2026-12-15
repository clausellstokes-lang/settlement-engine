# THE THREE FOOD SHARES MEASURED (N-10 point 7 (b)): THE TABLE

STAPLE BUILD 3. A measure only; no product change. The tree: this lane's tip after the merge of the engine's goods and
the pins (`c788cafb5e`). Tool: `tools/n10-food-shares.mjs`. The places: the 720 (`censusPlan('r2')`) and the golden
corpus (525), 1245 in all.

The three shares of one fact, the share of the day's need left uncovered:
- THE RECORD: the food record's stored gap, `foodRecord.gapPct` (the writer's `deficitPct`, the rounded pounds of the
  gap over the rounded need);
- THE VIEW: what the food view prints, `economicViability.metrics.foodBalance.deficitPercent` (`foodBalance.js`: the
  need less the production, imports and magic, in rounded pounds; at least 1 where a pound is short);
- THE SUMMARY: what the viability summary prints, `viabilitySummary.js :: buildViabilitySummary` (the strain form's
  "N% of daily food need remains uncovered", re-derived from the view's pounds and rounded with no floor; the
  self-sufficient form read as 0; the dependency, support and not-viable forms print no uncovered share and are
  compared on the first two alone).

places read: 1245; the three shares disagree in: 87

| how they disagree | places |
|---|---|
| strain: record >0, view >0, summary >0 | 32 |
| dependencies: record 0, view >0, summary none | 28 |
| strain: record 0, view >0, summary >0 | 12 |
| not viable: record >0, view >0, summary none | 8 |
| strain: record 0, view >0, summary 0 | 6 |
| support: record >0, view 0, summary none | 1 |

| place | tier | record gap % | view prints % | summary prints % | summary form | uncovered lb of need |
|---|---|---|---|---|---|---|
| r2r-thorp-32 | thorp | 13 | 6 | 6 | strain | 1 of 16 |
| r2r-hamlet-12 | hamlet | 4 | 6 | 6 | strain | 3 of 54 |
| r2r-hamlet-14 | hamlet | 3 | 2 | 2 | strain | 1 of 62 |
| r2r-hamlet-16 | hamlet | 25 | 23 | none | not viable | 9 of 40 |
| r2r-hamlet-28 | hamlet | 11 | 9 | none | not viable | 4 of 46 |
| r2r-hamlet-49 | hamlet | 5 | 6 | 6 | strain | 7 of 110 |
| r2r-hamlet-53 | hamlet | 1 | 2 | 2 | strain | 3 of 190 |
| r2r-village-5 | village | 0 | 1 | 0 | strain | 1 of 234 |
| r2r-village-17 | village | 0 | 1 | none | dependencies | 1 of 312 |
| r2r-village-45 | village | 0 | 1 | none | dependencies | 1 of 540 |
| r2r-village-51 | village | 0 | 1 | 0 | strain | 2 of 718 |
| r2r-village-58 | village | 34 | 33 | none | not viable | 52 of 156 |
| r2r-town-1 | town | 0 | 1 | none | dependencies | 4 of 3180 |
| r2r-town-3 | town | 0 | 1 | none | dependencies | 10 of 2336 |
| r2r-town-18 | town | 0 | 1 | none | dependencies | 7 of 2190 |
| r2r-town-36 | town | 0 | 1 | 0 | strain | 1 of 1012 |
| r2r-town-52 | town | 0 | 1 | none | dependencies | 19 of 4562 |
| r2r-town-56 | town | 0 | 1 | none | dependencies | 12 of 2598 |
| r2r-city-5 | city | 0 | 1 | none | dependencies | 52 of 28266 |
| r2r-city-12 | city | 0 | 1 | none | dependencies | 71 of 25004 |
| r2r-city-38 | city | 0 | 1 | none | dependencies | 4 of 5706 |
| r2r-city-46 | city | 0 | 1 | none | dependencies | 8 of 5156 |
| r2r-city-51 | city | 0 | 1 | none | dependencies | 10 of 4828 |
| r2r-metropolis-5 | metropolis | 0 | 1 | none | dependencies | 134 of 59558 |
| r2r-metropolis-12 | metropolis | 0 | 1 | none | dependencies | 247 of 285520 |
| r2r-metropolis-18 | metropolis | 0 | 1 | none | dependencies | 279 of 63842 |
| r2r-metropolis-44 | metropolis | 0 | 1 | none | dependencies | 40 of 65944 |
| r2r-metropolis-49 | metropolis | 0 | 1 | none | dependencies | 388 of 83176 |
| r2r-metropolis-52 | metropolis | 0 | 1 | none | dependencies | 499 of 156086 |
| r2r-metropolis-54 | metropolis | 0 | 1 | none | dependencies | 531 of 110530 |
| r2r-metropolis-55 | metropolis | 0 | 1 | none | dependencies | 311 of 83726 |
| r2s-famine-thorp-0 | thorp | 26 | 29 | none | not viable | 11 of 38 |
| r2s-famine-thorp-1 | thorp | 38 | 35 | none | not viable | 14 of 40 |
| r2s-famine-thorp-2 | thorp | 30 | 32 | none | not viable | 18 of 56 |
| r2s-famine-hamlet-0 | hamlet | 20 | 19 | none | not viable | 13 of 70 |
| r2s-famine-hamlet-2 | hamlet | 11 | 12 | none | not viable | 22 of 184 |
| r2s-occupied-town-2 | town | 0 | 1 | 0 | strain | 2 of 744 |
| r2s-politically_fractured-town-1 | town | 0 | 1 | none | dependencies | 5 of 2046 |
| r2s-indebted-thorp-0 | thorp | 4 | 0 | none | support | 0 of 24 |
| r2s-indebted-town-3 | town | 0 | 1 | none | dependencies | 1 of 3092 |
| r2s-infiltrated-village-1 | village | 0 | 1 | none | dependencies | 1 of 234 |
| r2s-succession_void-city-3 | city | 0 | 1 | none | dependencies | 35 of 19074 |
| r2s-succession_void-metropolis-3 | metropolis | 0 | 1 | none | dependencies | 2035 of 591500 |
| r2s-monster_pressure-town-1 | town | 0 | 1 | 0 | strain | 11 of 2590 |
| r2s-religious_conversion-thorp-2 | thorp | 5 | 2 | 2 | strain | 1 of 42 |
| r2s-religious_conversion-town-3 | town | 0 | 1 | none | dependencies | 5 of 2838 |
| r2s-religious_conversion-metropolis-2 | metropolis | 0 | 1 | none | dependencies | 250 of 88370 |
| r2s-slave_revolt-hamlet-1 | hamlet | 8 | 7 | 7 | strain | 5 of 72 |
| r2s-slave_revolt-village-0 | village | 0 | 1 | 0 | strain | 3 of 772 |
| r2s-slave_revolt-village-2 | village | 3 | 4 | 4 | strain | 8 of 212 |
| golden:thorp|germanic|desert|road|civilized|golden-master-v3 | thorp | 9 | 6 | 6 | strain | 2 of 32 |
| golden:thorp|latin|desert|road|civilized|golden-master-v3 | thorp | 9 | 6 | 6 | strain | 2 of 32 |
| golden:thorp|celtic|desert|road|civilized|golden-master-v3 | thorp | 9 | 6 | 6 | strain | 2 of 32 |
| golden:thorp|arabic|desert|road|civilized|golden-master-v3 | thorp | 9 | 6 | 6 | strain | 2 of 32 |
| golden:thorp|norse|desert|road|civilized|golden-master-v3 | thorp | 9 | 6 | 6 | strain | 2 of 32 |
| golden:thorp|slavic|desert|road|civilized|golden-master-v3 | thorp | 9 | 6 | 6 | strain | 2 of 32 |
| golden:thorp|east_asian|desert|road|civilized|golden-master-v3 | thorp | 9 | 6 | 6 | strain | 2 of 32 |
| golden:thorp|mesoamerican|desert|road|civilized|golden-master-v3 | thorp | 9 | 6 | 6 | strain | 2 of 32 |
| golden:thorp|south_asian|desert|road|civilized|golden-master-v3 | thorp | 9 | 6 | 6 | strain | 2 of 32 |
| golden:thorp|steppe|desert|road|civilized|golden-master-v3 | thorp | 9 | 6 | 6 | strain | 2 of 32 |
| golden:thorp|greek|desert|road|civilized|golden-master-v3 | thorp | 9 | 6 | 6 | strain | 2 of 32 |
| golden:thorp|mediterranean|desert|road|civilized|golden-master-v3 | thorp | 9 | 6 | 6 | strain | 2 of 32 |
| golden:hamlet|germanic|mountain|road|civilized|golden-master-v3 | hamlet | 7 | 6 | 6 | strain | 7 of 108 |
| golden:hamlet|latin|mountain|road|civilized|golden-master-v3 | hamlet | 7 | 6 | 6 | strain | 7 of 108 |
| golden:hamlet|celtic|mountain|road|civilized|golden-master-v3 | hamlet | 7 | 6 | 6 | strain | 7 of 108 |
| golden:hamlet|arabic|mountain|road|civilized|golden-master-v3 | hamlet | 7 | 6 | 6 | strain | 7 of 108 |
| golden:hamlet|norse|mountain|road|civilized|golden-master-v3 | hamlet | 7 | 6 | 6 | strain | 7 of 108 |
| golden:hamlet|slavic|mountain|road|civilized|golden-master-v3 | hamlet | 7 | 6 | 6 | strain | 7 of 108 |
| golden:hamlet|east_asian|mountain|road|civilized|golden-master-v3 | hamlet | 7 | 6 | 6 | strain | 7 of 108 |
| golden:hamlet|mesoamerican|mountain|road|civilized|golden-master-v3 | hamlet | 7 | 6 | 6 | strain | 7 of 108 |
| golden:hamlet|south_asian|mountain|road|civilized|golden-master-v3 | hamlet | 7 | 6 | 6 | strain | 7 of 108 |
| golden:hamlet|steppe|mountain|road|civilized|golden-master-v3 | hamlet | 7 | 6 | 6 | strain | 7 of 108 |
| golden:hamlet|greek|mountain|road|civilized|golden-master-v3 | hamlet | 7 | 6 | 6 | strain | 7 of 108 |
| golden:hamlet|mediterranean|mountain|road|civilized|golden-master-v3 | hamlet | 7 | 6 | 6 | strain | 7 of 108 |
| golden:village|germanic|coastal|port|civilized|golden-master-v3 | village | 0 | 1 | 1 | strain | 3 of 428 |
| golden:village|latin|coastal|port|civilized|golden-master-v3 | village | 0 | 1 | 1 | strain | 3 of 428 |
| golden:village|celtic|coastal|port|civilized|golden-master-v3 | village | 0 | 1 | 1 | strain | 3 of 428 |
| golden:village|arabic|coastal|port|civilized|golden-master-v3 | village | 0 | 1 | 1 | strain | 3 of 428 |
| golden:village|norse|coastal|port|civilized|golden-master-v3 | village | 0 | 1 | 1 | strain | 3 of 428 |
| golden:village|slavic|coastal|port|civilized|golden-master-v3 | village | 0 | 1 | 1 | strain | 3 of 428 |
| golden:village|east_asian|coastal|port|civilized|golden-master-v3 | village | 0 | 1 | 1 | strain | 3 of 428 |
| golden:village|mesoamerican|coastal|port|civilized|golden-master-v3 | village | 0 | 1 | 1 | strain | 3 of 428 |
| golden:village|south_asian|coastal|port|civilized|golden-master-v3 | village | 0 | 1 | 1 | strain | 3 of 428 |
| golden:village|steppe|coastal|port|civilized|golden-master-v3 | village | 0 | 1 | 1 | strain | 3 of 428 |
| golden:village|greek|coastal|port|civilized|golden-master-v3 | village | 0 | 1 | 1 | strain | 3 of 428 |
| golden:village|mediterranean|coastal|port|civilized|golden-master-v3 | village | 0 | 1 | 1 | strain | 3 of 428 |
| golden:town|germanic|mountain|random_trade|civilized|gm-seed-a | town | 0 | 1 | none | dependencies | 16 of 3216 |
