# STAPLE BUILD 7, UNIT 4: WHAT THE PAGE READS OF A WITHHELD HOUSE, A MEASURE (N-26 point 2 (g))

Written 11:16 UTC on 2026-12-13. No source changed. The tree that withdraws: `95c73405e8` (this lane). The tree that
withdraws nothing: the same, with the roster step's withdrawal and the cascade's `stapleWithholds` switched off (a scratch
tree, never committed). The births: the 324 of the 1,245 whose staple withholds a row. Tool:
`tools/u7-page-reads.mjs` (both trees in one process; every leaf outside `institutions` and `simulationTrace`, array
indices read as `#`, compared as the multiset of its values, so a list that only shifts does not move).

## (a) EVERY STORED FIELD OUTSIDE THE ROSTER THAT MOVES, by family (births: the most of any path in it; three births)

| family | births | what moves | births |
|---|---|---|---|
| WHAT THE ROWS ALONE CARRIED | | | |
| `availableServices.food` | 324 | the withheld row's own service gone ("Grain milling (a day away)", the bread service) | r2r-thorp-0, r2r-thorp-3, r2r-thorp-8 |
| `availableServices.*` (information, equipment, legal, employment, healing, entertainment, magic, criminal) | 25 to 56 | a service whose providers listed the withheld row | r2r-town-36, r2r-city-9, r2r-city-16 |
| `economicState.compound`, `.safetyProfile` | 324 | the roster's names inside the compound reading | r2r-thorp-0, r2r-thorp-3, r2r-thorp-8 |
| `npcs` 134, `relationships` 133, `prominentRelationship` 84, `pressureSentence` 14 | 134 | the withheld rows' faces, and the ties and the pressure line drawn among the faces | r2r-village-2, r2r-village-5, r2r-village-7 |
| `powerStructure` 66, `conflicts` 66 | 66 | the factions and their conflicts (the trace's `generatePower` lines move with them in every birth) | r2r-village-2, r2r-village-5, r2r-village-49 |
| THE CHAINS AND WHAT THE PLACE SELLS AND BUYS | | | |
| `economicState.activeChains` | 32 | a chain gone with its house: by id, "Grain & Bread" (`grain`), "River Mill Industry" (`river_milling`), 11 births | r2r-hamlet-14, r2r-hamlet-18, r2r-hamlet-40 |
| `economicState.primaryExports` 9, `.incomeSources` 8, `.localProduction` 12 | 12 | "Milled flour" sold, "Baked goods" and "flour" made, gone; another good takes the export's place | r2r-city-42, r2s-indebted-city-0, r2s-infiltrated-metropolis-1 |
| `economicState.tradeDependencies` | 76 | the mill's and the Bakers' dependencies gone | r2r-town-36, r2r-town-41, r2r-city-9 |
| `resourceAnalysis.imports` 23, `economicState.primaryImports` 1 | 23 | grain a critical import "Required by Mill" gone; its reason reworded | r2r-city-9, r2r-city-16, r2r-city-20 |
| EACH RESOURCE'S STAGE | | | |
| `resourceAnalysis.exploitation` 30, `.exports` 34, `.priorityNotes` 5 | 34 | fish or livestock read fully worked beside a stand-in mill, partly worked without it; a part-worked export comes | r2r-thorp-24, r2r-thorp-37, r2r-thorp-52 |
| `resourceAnalysis.gaps` | 95 | the withheld row's own gaps gone (the Bakers' 66) | r2r-town-36, r2r-city-9, r2r-thorp-24 |
| THE VIABILITY | | | |
| `economicViability.warnings` | 74 | the withheld row's own warnings gone; "No Milling Facility" COMES in 9 towns | r2r-town-36, r2r-town-41, r2r-city-9 |
| `economicViability.dependencies` 35, `.metrics` 35, `.summary` 41 | 41 | the mill's dependency on grain gone; the summary then reads the strain it held behind it ("VIABLE ... 1 operational dependency" to "VIABLE WITH PROVISIONING STRAIN: 1% ..."); `foodBalance` does not move | r2r-village-2, r2r-village-5, r2r-village-10 |
| `economicViability.plotHooks` 32, `.issues` 4 | 32 | hooks and issues that read the roster | r2r-hamlet-30, r2r-town-41, r2r-city-10 |
| `structuralSuggestions` | 32 | a suggestion COMES (below, (b)) | r2r-thorp-0, r2r-thorp-3, r2r-thorp-22 |
| OTHER | | | |
| `generationCoherenceReceipt` | 316 | its counts of the roster and the trace | r2r-thorp-0, r2r-thorp-3, r2r-thorp-8 |
| `spatialLayout` 9, `arrivalScene` 9, `history` 4, `stress`/`stressors` 4 | 9 | the town's plan and scene read the roster; a crisis's lines | r2r-village-12, r2r-village-5, r2r-village-43 |

THE TRACE'S OTHER LINES: `generatePower` formed and governing (every birth, the factions); `economyReconcilePass` stable,
scarce, strained, substituted (up to 22); `cascadePass` cascaded 4 (the withheld rows' own); `people-allegiance` 3.

## (b) EVERY PRINTED LINE THAT NAMES A WITHHELD HOUSE AS STANDING OR ASKS FOR ONE, in the tree that withdraws

| kind | births | one birth: the line |
|---|---|---|
| ASKS: the viability's town mill check (`economy/foodBalance.js`) | 9 | r2r-town-36: "No Milling Facility"; "Settlement of 440 people processes grain without a mill."; fix "Add Mill (water-powered or windmill) or Mills (2-5)" |
| ASKS: the structural suggestion for a river place | 32 | r2r-thorp-0: "A river settlement should exploit its water access: mills, docks, or fishmongers.", suggested "Mill" |
| NAMES AS STANDING: the trace's line of a required row, recorded at the draw | 284 rows | r2r-thorp-0: "Every thorp-sized settlement has a access to external mill." (beside its withheld line) |
| NAMES AS STANDING: a stored chain's houses (`activeChains[].processingInstitutions`, the trace's `processor.Mill`) | 13 | r2r-metropolis-6: "Mill" |
| NAMES AS STANDING: a stored resource chain's houses (`resourceChains`, `exploitation.fullyExploited`) | 9 | r2r-city-42: "Bakers (5-15)"; r2r-hamlet-40: "Mill" |
| NAMES AS STANDING: a face's secret | 7 | r2r-city-9: "The bakers would turn on the miller at once, and the people who ate the bread would not forgive it" |
| NAMES AS STANDING: the food record's sources and its foodways line (the record reads the roster as drawn, N-21) | 1 | r2s-wartime-city-3: source `mill`; "The table is fish from the local waters, with flour from the mill beside it." (also `culturalIdentity.foodways`, and its chain "River Mill Industry") |
| NOT A HOUSE: the land's resource "Mill Sites" (`river_mills`) | 10 | r2r-thorp-27 |
| NOT A HOUSE: a district's name in history | 1 | r2r-city-33: "the mill and lumber district" |
| THE RESOURCES TAB, called as the tab calls it: an unexploited card's "Needs:" (`housesStillNeeded`) naming a withheld house | 0 | |
| THE RESOURCES TAB: a gap line (`resourceGapLines`) naming a withheld house | 0 | |
| THE CHAIN CARD (`chainHouses.js :: chainHousesOf`): it names only houses on the live roster | 0 by its reading | |
| THE CASCADE'S LINE of a house it drew: "pulled in by the cascade pass: a chain-adjacent institution already on the roster created demand for this one." names no house | 0 | |

The supply chain data's `grain` chain (`supplyChainData.js`, houses `Mills (2-5)`, `Mill`, `Access to external mill`) and
the resource row whose houses are the Mill and the Bakers (`resourceChains.js`) are read through the stored chains and
cards above. `foodExports`'s witness (`soak1k-247`) is outside the 1,245; the same kind shows here as "Grain & Bread" gone
with "Milled flour" sold.

## NAMED, NOT BUILT

The mill check for towns (`economy/foodBalance.js`) answers to any house whose name holds the letters of a mill, a sawmill
among them.
