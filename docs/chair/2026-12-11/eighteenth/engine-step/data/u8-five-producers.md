# ENGINE STEP 11, unit 2: the five producers, measured (tool `tools/u8-five-producers.mjs`; nothing changed)

The corpus `r2`: 720 births. Producers (an export entry of the five, per keyed good): 104. Tip `7ff92ca83495`; before keying `292af9ebaa` (a worktree).

## THE TABLE FOR THE CHAIR'S SIGNING (N-29 point 7 (d) to (f); written 11:16 UTC on 2026-12-13; NOTHING BUILT)

THE KERNEL'S READ TODAY (`domain/worldPulse/supplyKernel.js :: countProducingChains`): an export entry's producer counts
the town's ACTIVE chains whose outputs, or whose exportable resource, the goods' door reads as the entry's good. Rate 6
a chain, floor 3. None of the five entries is written by a chain: each is written by the export writer
(`generators/computeActiveChains.js :: deriveExportsFromChains`, the land's branch, or `deriveServiceExports`) on a
house's standing, through the writer's own gate tables. So no chain counts for it unless another house's chain happens to
make the good.

| Pair (entry: house) | The house's row as it stands: recipe (`data/supplyRecipes.js`); chain (`data/supplyChainData.js`) | Why its chain does not reach the entry today (the 720) | The writer's gate that writes the entry (`computeActiveChains.js`) |
|---|---|---|---|
| "Alchemical reagents": Alchemist quarter (19) | makes `reagents` (true); chain `alchemy` (processor "Alchemist", ground the ley line node; outputs "Potions and elixirs", "Alchemical reagents", "Alchemical products") | the chain stands in 0 of 19: no magical node (the entry is written from foraging areas) | `RESOURCE_GOOD_INST_GATES.foraging_areas`: "Alchemical reagents" by `alchemist` |
| "Alchemical reagents": Alchemist shop (6) | wants `reagents`, makes none (SILENT); chain `alchemy`, as above | stands in 0 of 6, as above | the same gate |
| "Planar trade access": Planar traders (24), Planar embassy (22) | traders need `planar_access`, make `extraplanar_goods` (SILENT); the embassy makes `planar_access` (true); one shared chain `planar` (outputs "Extraplanar goods", "Planar travel information", "Diplomatic access") | stands in 24 of 24, but names no planar access; one chain for two houses | `INSTITUTIONAL_SERVICE_MAP` row "Planar Commerce": `planar trader`, `planar embassy` |
| "Rare texts": Sage's quarter (12) | uses `rare_texts`, wins no ground (SILENT); chains `scholarship` (ground the ruins; outputs four kept of five: books, higher education, research, publishing) and `intelligence` | both stand in 12 of 12; neither names rare texts (the ruins' texts are scholarship's raw input) | `RESOURCE_GOOD_INST_GATES.ancient_ruins`: "Rare texts" by `sage` |
| "Rare texts": THE ONE OF SEVERAL, NAMED: Message network (high magic), r2s-wartime-metropolis-3 | no recipe that makes or wins it; its chain `cartography` stands, names no texts | as before | THE SAME GATE BY A SLIP: `sage` matches inside "Mes**sage** network"; in the 720 it never writes the entry alone (the Sage's quarter stands beside it) |
| "Precious metals": Smelter (15 alone, 9 beside a Mine) | needs `iron_ore`, makes `bar_iron` (SILENT on precious metals); chain `smelting` (ground the iron deposits) | stands in 10 of 24 (no iron deposits in 14); names iron goods only | `RESOURCE_EXTRACTION_GATES.precious_metals`: `mine`, `smelter` (with `GOOD_WORKING_HOUSES`) |
| "Precious metals": THE NINE OF SEVERAL, NAMED: Mine + Smelter, each alone (r2r-metropolis-2, -9, -40; r2s-famine-city-2; r2s-indebted-city-0; r2s-infiltrated-metropolis-1; r2s-monster_pressure-metropolis-2; r2s-insurgency-metropolis-0, -1) | the mine wins `precious_metals`, whose ground gives `precious_ore` (true); chain `iron` (ground the iron deposits) | the mine's `iron` stands in 6 of 9; names arms | the same gate |
| "Precious metals": Mine (open cast) (6) | as the mine (one recipe); chains `iron`, `petty_mining` | stand in 2 of 6; name iron goods | the same gate. N-29 point 7 (e): with no smelter the entry stands as written, named, not cured |
| "Raw gemstones": Mine (12), Mine (open cast) (1) | wins `gemstone_deposits`, which gives `gems` (true); chains `iron`, `petty_mining` | the mine's `iron` stands in 10 of 13; names arms. `precious_metals_mining` names "Raw gemstones" on the gem ground but its processor there is the Jeweller alone | `RESOURCE_EXTRACTION_GATES.gemstone_deposits`: `mine` |

THE SMALLEST DATUM THAT MAKES IT REACH, PROPOSED (A): NO NEW ROW. The truth of each house (N-29 point 7 (e)) is already
stored where the entry is written: the writer's gate tables name exactly the houses on whose standing each of the five
entries is written. The kernel reads that gate: for an export entry, beside the chains it counts today, it counts ONE
CHAIN FOR EACH HOUSE OF THE TOWN THAT THE WRITER'S GATE NAMES FOR THAT ENTRY, unless a chain of that house already counts
for it (none in the 720). One exported read in `computeActiveChains.js` (the gates as they stand; no table changed), one
reader added: `domain/worldPulse/supplyKernel.js` (its `buildProducers`, through `countProducingChains` or beside it).
THE DATUM'S OTHER READERS, BY FILE, unchanged since the tables do not change: `src/generators/computeActiveChains.js`
(the export writer, the made list's working houses, the service map, `serviceGoodOfExportLabel`);
`tests/joins/supplyGoods.test.js`, `tests/generators/coherenceAgreeCures.test.js`,
`tests/property/generatorGoldenMaster.test.js`, `tests/generators/tailDefecon{ExportSide,MadeListTableRows,MadeListWhole}.test.js`.
`countProducingChains` is read by the kernel alone, and by `tests/joins/listEntryGoodsKeyed.test.js` and
`tests/lint/chainPrintSites.walker.test.js`. NO BIRTH MOVES: the rate is the pulse's (commodity stocks, the shortage
bands, the boom and growth records), so the writerReach walker's corpus may move as (a2)'s course did. That is measured
at the build, and anything that moves is named for signing. NOT A CATALOGUE ROW: `institutionalCatalog.js` is not read
or changed, so there is nothing for the join.

REJECTED BY THE MEASURE, (C) A ROW OF THE CHAIN TABLE: the houses' own chains do not stand where the entries are
written (`alchemy` 0 of 25; `smelting` 10 of 24; the mines' chains 18 of 28), so no output or processor added to them
reaches every producer. Where a chain stands, its outputs are cut to four on the record and to two on the export list,
so a fifth output either never reaches the kernel or displaces a printed one. `planar` alone would reach, but it would
count its two houses once.

THE RECIPES' FIVE SILENCES, NAMED, NOT BUILT (the supply account, `data/supplyRecipes.js`, read under `src` by
`domain/supply/*` alone, and by the staple's lane): the Alchemist shop wants reagents and makes none; the Planar traders
NEED `planar_access` (to make it too would break the file's rule that no house needs what it makes); the Sage's quarter
uses the texts and wins no ground; the Smelter makes `bar_iron` alone; no house makes `precious_metals`. For the chair to
place as the catalogue's unit, if it wants the account to say what the writer already says.

ALSO NAMED, NOT BUILT: the `sage` slip in the writer's gate (above). "Raw gemstones" reads as `luxury_goods` through the
door, so in 8 of its 13 producers the keyed kernel counts today the merchants', luxury quarter's or caravans' luxury
chains (5 count none): other houses' chains, untouched by this ruling. SET RIGHT ALOUD (the chair's signing of 11:40
UTC, point 5; rule 18): this sentence first said "11 of its 13", which is the count of the lines above before-keying,
not of the producers with a chain today; the per-producer rows below give 8 and 5.

THE RATES, OLD BESIDE NEW, BY ENTRY (rule (A); the per-producer rows are below):

| Entry | Producers | Before keying (`292af9ebaa`) | Today | By (A) | Above before keying, by (A) |
|---|---|---|---|---|---|
| "Alchemical reagents" | 25 | 12 (12), 6 (9), 3 (4) | 3 (25) | 6 (25) | 4: r2r-town-38, -49, -57, r2s-famine-town-3 (the shop; 3 to 6) |
| "Planar trade access" | 24 | 12 (24) | 3 (24) | 12 (22), 6 (2) | 0 |
| "Rare texts" | 12 | 12 (8), 6 (2), 3 (2) | 3 (12) | 6 (11), 12 (1, the Message network's town) | 2: r2r-metropolis-23, r2s-monster_pressure-city-1 (3 to 6) |
| "Precious metals" | 30 | 3 to 48 (the loose match's iron) | 6 (22, the metalworkers' chain), 3 (8) | 18 (9), 12 (13), 6 (8) | 1: r2r-town-48 (3 to 6) |
| "Raw gemstones" | 13 | 3 (7), 6 (3), 12 (3) | 3 (5), 6 (4), 12 (1), 18 (2), 24 (1) | 6 (5), 12 (4), 18 (1), 24 (2), 30 (1) | 11, of which 7 already stand above before keying today (the luxury chains); 4 rise by (A) alone: r2r-hamlet-32 (3 to 6), r2r-town-45 (12 to 18), r2r-city-30 (3 to 6), r2r-metropolis-12 (3 to 6) |

FOR THE CHAIR TO RULE: (1) (A) as the datum, or another; (2) whether the Message network counts in r2s-wartime-metropolis-3
(by (A) it does, as the writer reads it; its rate 12 equals what it held before keying); (3) the 18 lines above
before-keying, which are the owner's to see if (A) is signed.

## THE MEASURE, AS THE TOOL WRITES IT

## "Alchemical reagents": 25 producers in 25 towns

| The writing houses (each alone writes it) | Producers |
|---|---|
| Alchemist quarter | 19 |
| Alchemist shop | 6 |

| House | Its own chain in the table | In the town | Producers |
|---|---|---|---|
| Alchemist quarter | arcane_magical.alchemy (Alchemy & Reagents; by Alchemist) | not active: no magical_node | 19 |
| Alchemist shop | arcane_magical.alchemy (Alchemy & Reagents; by Alchemist) | not active: no magical_node | 6 |

| Rate before keying (`292af9ebaa`) | Rate today (keyed) | Rate by the rule | Producers |
|---|---|---|---|
| 12 | 3 | 6 | 12 |
| 6 | 3 | 6 | 9 |
| 3 | 3 | 6 | 4 |

RISES ABOVE BEFORE KEYING (by the rule): 4:

- r2r-town-38 (town) "Alchemical reagents" arcane_reagents: before 3, today 3, by the rule 6 (writers Alchemist shop)
- r2r-town-49 (town) "Alchemical reagents" arcane_reagents: before 3, today 3, by the rule 6 (writers Alchemist shop)
- r2r-town-57 (town) "Alchemical reagents" arcane_reagents: before 3, today 3, by the rule 6 (writers Alchemist shop)
- r2s-famine-town-3 (town) "Alchemical reagents" arcane_reagents: before 3, today 3, by the rule 6 (writers Alchemist shop)

<details><summary>Every producer</summary>

| Town | Tier | Entry | Good | Writers | Count before / today / rule |
|---|---|---|---|---|---|
| r2r-town-36 | town | Alchemical reagents | arcane_reagents | Alchemist shop | 1 / 0 / 1 |
| r2r-town-38 | town | Alchemical reagents | arcane_reagents | Alchemist shop | 0 / 0 / 1 |
| r2r-town-49 | town | Alchemical reagents | arcane_reagents | Alchemist shop | 0 / 0 / 1 |
| r2r-town-57 | town | Alchemical reagents | arcane_reagents | Alchemist shop | 0 / 0 / 1 |
| r2r-city-4 | city | Alchemical reagents | arcane_reagents | Alchemist quarter | 1 / 0 / 1 |
| r2r-city-15 | city | Alchemical reagents | arcane_reagents | Alchemist quarter | 2 / 0 / 1 |
| r2r-city-27 | city | Alchemical reagents | arcane_reagents | Alchemist quarter | 2 / 0 / 1 |
| r2r-city-36 | city | Alchemical reagents | arcane_reagents | Alchemist quarter | 2 / 0 / 1 |
| r2r-city-40 | city | Alchemical reagents | arcane_reagents | Alchemist quarter | 1 / 0 / 1 |
| r2r-city-45 | city | Alchemical reagents | arcane_reagents | Alchemist quarter | 2 / 0 / 1 |
| r2r-city-50 | city | Alchemical reagents | arcane_reagents | Alchemist quarter | 2 / 0 / 1 |
| r2r-metropolis-3 | metropolis | Alchemical reagents | arcane_reagents | Alchemist quarter | 2 / 0 / 1 |
| r2r-metropolis-17 | metropolis | Alchemical reagents | arcane_reagents | Alchemist quarter | 1 / 0 / 1 |
| r2r-metropolis-29 | metropolis | Alchemical reagents | arcane_reagents | Alchemist quarter | 1 / 0 / 1 |
| r2r-metropolis-32 | metropolis | Alchemical reagents | arcane_reagents | Alchemist quarter | 2 / 0 / 1 |
| r2r-metropolis-40 | metropolis | Alchemical reagents | arcane_reagents | Alchemist quarter | 1 / 0 / 1 |
| r2r-metropolis-57 | metropolis | Alchemical reagents | arcane_reagents | Alchemist quarter | 2 / 0 / 1 |
| r2s-famine-town-3 | town | Alchemical reagents | arcane_reagents | Alchemist shop | 0 / 0 / 1 |
| r2s-occupied-city-0 | city | Alchemical reagents (taxed by occupation) | arcane_reagents | Alchemist quarter | 1 / 0 / 1 |
| r2s-occupied-city-1 | city | Alchemical reagents (taxed by occupation) | arcane_reagents | Alchemist quarter | 2 / 0 / 1 |
| r2s-politically_fractured-city-0 | city | Alchemical reagents | arcane_reagents | Alchemist quarter | 1 / 0 / 1 |
| r2s-indebted-city-2 | city | Alchemical reagents | arcane_reagents | Alchemist quarter | 2 / 0 / 1 |
| r2s-infiltrated-town-0 | town | Alchemical reagents | arcane_reagents | Alchemist shop | 1 / 0 / 1 |
| r2s-insurgency-city-0 | city | Alchemical reagents | arcane_reagents | Alchemist quarter | 2 / 0 / 1 |
| r2s-wartime-city-3 | city | Alchemical reagents | arcane_reagents | Alchemist quarter | 2 / 0 / 1 |

</details>

## "Planar trade access": 24 producers in 24 towns

| The writing houses (each alone writes it) | Producers |
|---|---|
| Planar embassy + Planar traders | 22 |
| Planar traders | 2 |

| House | Its own chain in the table | In the town | Producers |
|---|---|---|---|
| Planar traders | arcane_magical.planar (Planar Trade; by Planar traders) | ACTIVE, does not count (outputs ["Extraplanar goods","Planar travel information","Diplomatic access"]) | 24 |
| Planar embassy | arcane_magical.planar (Planar Trade; by Planar embassy) | ACTIVE, does not count (outputs ["Extraplanar goods","Planar travel information","Diplomatic access"]) | 22 |

| Rate before keying (`292af9ebaa`) | Rate today (keyed) | Rate by the rule | Producers |
|---|---|---|---|
| 12 | 3 | 12 | 22 |
| 12 | 3 | 6 | 2 |

RISES ABOVE BEFORE KEYING (by the rule): 0.

<details><summary>Every producer</summary>

| Town | Tier | Entry | Good | Writers | Count before / today / rule |
|---|---|---|---|---|---|
| r2r-metropolis-11 | metropolis | Planar trade access | supply.planar_access | Planar traders | 2 / 0 / 1 |
| r2r-metropolis-12 | metropolis | Planar trade access | supply.planar_access | Planar embassy, Planar traders | 2 / 0 / 2 |
| r2r-metropolis-21 | metropolis | Planar trade access | supply.planar_access | Planar traders | 2 / 0 / 1 |
| r2r-metropolis-34 | metropolis | Planar trade access | supply.planar_access | Planar embassy, Planar traders | 2 / 0 / 2 |
| r2r-metropolis-41 | metropolis | Planar trade access | supply.planar_access | Planar embassy, Planar traders | 2 / 0 / 2 |
| r2r-metropolis-43 | metropolis | Planar trade access | supply.planar_access | Planar embassy, Planar traders | 2 / 0 / 2 |
| r2r-metropolis-51 | metropolis | Planar trade access | supply.planar_access | Planar embassy, Planar traders | 2 / 0 / 2 |
| r2r-metropolis-55 | metropolis | Planar trade access | supply.planar_access | Planar traders, Planar embassy | 2 / 0 / 2 |
| r2r-metropolis-59 | metropolis | Planar trade access | supply.planar_access | Planar embassy, Planar traders | 2 / 0 / 2 |
| r2s-under_siege-metropolis-3 | metropolis | Planar trade access | supply.planar_access | Planar embassy, Planar traders | 2 / 0 / 2 |
| r2s-famine-metropolis-0 | metropolis | Planar trade access | supply.planar_access | Planar embassy, Planar traders | 2 / 0 / 2 |
| r2s-famine-metropolis-2 | metropolis | Planar trade access | supply.planar_access | Planar embassy, Planar traders | 2 / 0 / 2 |
| r2s-occupied-metropolis-0 | metropolis | Planar trade access | supply.planar_access | Planar embassy, Planar traders | 2 / 0 / 2 |
| r2s-politically_fractured-metropolis-1 | metropolis | Planar trade access | supply.planar_access | Planar embassy, Planar traders | 2 / 0 / 2 |
| r2s-politically_fractured-metropolis-3 | metropolis | Planar trade access | supply.planar_access | Planar embassy, Planar traders | 2 / 0 / 2 |
| r2s-indebted-metropolis-1 | metropolis | Planar trade access | supply.planar_access | Planar embassy, Planar traders | 2 / 0 / 2 |
| r2s-plague_onset-metropolis-3 | metropolis | Planar trade access | supply.planar_access | Planar embassy, Planar traders | 2 / 0 / 2 |
| r2s-succession_void-metropolis-2 | metropolis | Planar trade access | supply.planar_access | Planar embassy, Planar traders | 2 / 0 / 2 |
| r2s-monster_pressure-metropolis-1 | metropolis | Planar trade access | supply.planar_access | Planar traders, Planar embassy | 2 / 0 / 2 |
| r2s-monster_pressure-metropolis-2 | metropolis | Planar trade access | supply.planar_access | Planar embassy, Planar traders | 2 / 0 / 2 |
| r2s-slave_revolt-metropolis-0 | metropolis | Planar trade access | supply.planar_access | Planar embassy, Planar traders | 2 / 0 / 2 |
| r2s-wartime-metropolis-3 | metropolis | Planar trade access | supply.planar_access | Planar embassy, Planar traders | 2 / 0 / 2 |
| r2s-mass_migration-metropolis-2 | metropolis | Planar trade access | supply.planar_access | Planar embassy, Planar traders | 2 / 0 / 2 |
| r2s-mass_migration-metropolis-3 | metropolis | Planar trade access | supply.planar_access | Planar embassy, Planar traders | 2 / 0 / 2 |

</details>

## "Rare texts": 12 producers in 12 towns

| The writing houses (each alone writes it) | Producers |
|---|---|
| Sage's quarter | 11 |
| Message network (high magic) + Sage's quarter | 1 |

| House | Its own chain in the table | In the town | Producers |
|---|---|---|---|
| Sage's quarter | knowledge_information.scholarship (Scholarship & Publishing; by Sage's quarter) | ACTIVE, does not count (outputs ["Books and manuscripts","Higher education","Research","Publishing"]) | 12 |
| Sage's quarter | knowledge_information.intelligence (Intelligence & Communications; by Sage's quarter) | ACTIVE, does not count (outputs ["Information brokerage","Long-distance messages","Intelligence services","Divination and scrying"]) | 12 |
| Message network (high magic) | knowledge_information.cartography (Maps & Cartography; by Message Network) | ACTIVE, does not count (outputs ["News and information","Maps and charts"]) | 1 |

| Rate before keying (`292af9ebaa`) | Rate today (keyed) | Rate by the rule | Producers |
|---|---|---|---|
| 12 | 3 | 6 | 7 |
| 6 | 3 | 6 | 2 |
| 3 | 3 | 6 | 2 |
| 12 | 3 | 12 | 1 |

RISES ABOVE BEFORE KEYING (by the rule): 2:

- r2r-metropolis-23 (metropolis) "Rare texts" supply.rare_texts: before 3, today 3, by the rule 6 (writers Sage's quarter)
- r2s-monster_pressure-city-1 (city) "Rare texts" supply.rare_texts: before 3, today 3, by the rule 6 (writers Sage's quarter)

<details><summary>Every producer</summary>

| Town | Tier | Entry | Good | Writers | Count before / today / rule |
|---|---|---|---|---|---|
| r2r-city-2 | city | Rare texts | supply.rare_texts | Sage's quarter | 2 / 0 / 1 |
| r2r-city-13 | city | Rare texts | supply.rare_texts | Sage's quarter | 1 / 0 / 1 |
| r2r-city-16 | city | Rare texts | supply.rare_texts | Sage's quarter | 2 / 0 / 1 |
| r2r-city-34 | city | Rare texts | supply.rare_texts | Sage's quarter | 2 / 0 / 1 |
| r2r-city-42 | city | Rare texts | supply.rare_texts | Sage's quarter | 2 / 0 / 1 |
| r2r-city-58 | city | Rare texts | supply.rare_texts | Sage's quarter | 2 / 0 / 1 |
| r2r-metropolis-4 | metropolis | Rare texts | supply.rare_texts | Sage's quarter | 2 / 0 / 1 |
| r2r-metropolis-10 | metropolis | Rare texts | supply.rare_texts | Sage's quarter | 1 / 0 / 1 |
| r2r-metropolis-23 | metropolis | Rare texts | supply.rare_texts | Sage's quarter | 0 / 0 / 1 |
| r2r-metropolis-49 | metropolis | Rare texts | supply.rare_texts | Sage's quarter | 2 / 0 / 1 |
| r2s-monster_pressure-city-1 | city | Rare texts | supply.rare_texts | Sage's quarter | 0 / 0 / 1 |
| r2s-wartime-metropolis-3 | metropolis | Rare texts | supply.rare_texts | Sage's quarter, Message network (high magic) | 2 / 0 / 2 |

</details>

## "Precious metals": 30 producers in 30 towns

| The writing houses (each alone writes it) | Producers |
|---|---|
| Smelter | 15 |
| Mine + Smelter | 9 |
| Mine (open cast) | 6 |

| House | Its own chain in the table | In the town | Producers |
|---|---|---|---|
| Smelter | raw_extraction.smelting (Smelting & Refining; by Smelter) | not active: no iron_deposits | 14 |
| Smelter | raw_extraction.smelting (Smelting & Refining; by Smelter) | ACTIVE, does not count (outputs ["Refined iron ingots","Pig iron","Cast iron goods"]) | 10 |
| Mine | raw_extraction.iron (Iron & Metalwork; by Mine) | ACTIVE, does not count (outputs ["Quality tools and weapons","Advanced weapons and armor","Master-crafted weapons"]) | 6 |
| Mine (open cast) | raw_extraction.iron (Iron & Metalwork; by Mine (open cast), Mine) | not active: no iron_deposits | 4 |
| Mine (open cast) | raw_extraction.petty_mining (Mining & Quarrying; by Mine (open cast)) | not active: no iron_deposits (nor stone_quarry, coal_deposits) | 4 |
| Mine | raw_extraction.iron (Iron & Metalwork; by Mine) | not active: no iron_deposits | 3 |
| Mine (open cast) | raw_extraction.iron (Iron & Metalwork; by Mine (open cast), Mine) | ACTIVE, does not count (outputs ["Quality tools and weapons"]) | 2 |
| Mine (open cast) | raw_extraction.petty_mining (Mining & Quarrying; by Mine (open cast)) | ACTIVE, does not count (outputs ["Iron ore"]) | 2 |

| Rate before keying (`292af9ebaa`) | Rate today (keyed) | Rate by the rule | Producers |
|---|---|---|---|
| 12 | 6 | 12 | 4 |
| 24 | 3 | 6 | 3 |
| 36 | 6 | 18 | 3 |
| 6 | 3 | 6 | 2 |
| 18 | 6 | 12 | 2 |
| 48 | 6 | 12 | 2 |
| 36 | 6 | 12 | 2 |
| 24 | 6 | 18 | 2 |
| 24 | 6 | 12 | 2 |
| 12 | 3 | 6 | 2 |
| 42 | 6 | 18 | 2 |
| 3 | 3 | 6 | 1 |
| 30 | 6 | 12 | 1 |
| 48 | 6 | 18 | 1 |
| 18 | 6 | 18 | 1 |

CHAINS THE KEYED KERNEL COUNTS TODAY: precious_metals_mining (Specialized metalworkers) 22.

RISES ABOVE BEFORE KEYING (by the rule): 1:

- r2r-town-48 (town) "Precious metals" supply.precious_metals: before 3, today 3, by the rule 6 (writers Smelter)

<details><summary>Every producer</summary>

| Town | Tier | Entry | Good | Writers | Count before / today / rule |
|---|---|---|---|---|---|
| r2r-hamlet-32 | hamlet | Precious metals | supply.precious_metals | Mine (open cast) | 1 / 0 / 1 |
| r2r-hamlet-40 | hamlet | Precious metals | supply.precious_metals | Mine (open cast) | 4 / 0 / 1 |
| r2r-hamlet-45 | hamlet | Precious metals | supply.precious_metals | Mine (open cast) | 1 / 0 / 1 |
| r2r-town-48 | town | Precious metals | supply.precious_metals | Smelter | 0 / 0 / 1 |
| r2r-city-7 | city | Precious metals | supply.precious_metals | Smelter | 3 / 1 / 2 |
| r2r-city-15 | city | Precious metals | supply.precious_metals | Smelter | 8 / 1 / 2 |
| r2r-city-20 | city | Precious metals | supply.precious_metals | Smelter | 2 / 1 / 2 |
| r2r-city-25 | city | Precious metals | supply.precious_metals | Smelter | 5 / 1 / 2 |
| r2r-city-28 | city | Precious metals | supply.precious_metals | Smelter | 2 / 1 / 2 |
| r2r-city-47 | city | Precious metals | supply.precious_metals | Smelter | 6 / 1 / 2 |
| r2r-city-48 | city | Precious metals | supply.precious_metals | Smelter | 2 / 1 / 2 |
| r2r-city-51 | city | Precious metals | supply.precious_metals | Smelter | 2 / 1 / 2 |
| r2r-metropolis-2 | metropolis | Precious metals | supply.precious_metals | Mine, Smelter | 6 / 1 / 3 |
| r2r-metropolis-9 | metropolis | Precious metals | supply.precious_metals | Mine, Smelter | 4 / 1 / 3 |
| r2r-metropolis-38 | metropolis | Precious metals | supply.precious_metals | Smelter | 4 / 1 / 2 |
| r2r-metropolis-40 | metropolis | Precious metals | supply.precious_metals | Mine, Smelter | 8 / 1 / 3 |
| r2r-metropolis-41 | metropolis | Precious metals | supply.precious_metals | Smelter | 6 / 1 / 2 |
| r2s-famine-city-2 | city | Precious metals | supply.precious_metals | Mine, Smelter | 3 / 1 / 3 |
| r2s-politically_fractured-city-0 | city | Precious metals | supply.precious_metals | Smelter | 8 / 1 / 2 |
| r2s-indebted-hamlet-3 | hamlet | Precious metals | supply.precious_metals | Mine (open cast) | 2 / 0 / 1 |
| r2s-indebted-city-0 | city | Precious metals | supply.precious_metals | Mine, Smelter | 6 / 1 / 3 |
| r2s-recently_betrayed-hamlet-0 | hamlet | Precious metals | supply.precious_metals | Mine (open cast) | 2 / 0 / 1 |
| r2s-infiltrated-metropolis-1 | metropolis | Precious metals | supply.precious_metals | Mine, Smelter | 7 / 1 / 3 |
| r2s-monster_pressure-metropolis-2 | metropolis | Precious metals | supply.precious_metals | Mine, Smelter | 7 / 1 / 3 |
| r2s-insurgency-metropolis-0 | metropolis | Precious metals | supply.precious_metals | Mine, Smelter | 6 / 1 / 3 |
| r2s-insurgency-metropolis-1 | metropolis | Precious metals | supply.precious_metals | Mine, Smelter | 4 / 1 / 3 |
| r2s-religious_conversion-hamlet-0 | hamlet | Precious metals | supply.precious_metals | Mine (open cast) | 4 / 0 / 1 |
| r2s-religious_conversion-metropolis-3 | metropolis | Precious metals | supply.precious_metals | Smelter | 3 / 1 / 2 |
| r2s-wartime-town-2 | town | Precious metals | supply.precious_metals | Smelter | 4 / 0 / 1 |
| r2s-mass_migration-metropolis-1 | metropolis | Precious metals | supply.precious_metals | Smelter | 4 / 1 / 2 |

</details>

## "Raw gemstones": 13 producers in 13 towns

| The writing houses (each alone writes it) | Producers |
|---|---|
| Mine | 12 |
| Mine (open cast) | 1 |

| House | Its own chain in the table | In the town | Producers |
|---|---|---|---|
| Mine | raw_extraction.iron (Iron & Metalwork; by Mine) | ACTIVE, does not count (outputs ["Quality tools and weapons","Advanced weapons and armor","Master-crafted weapons"]) | 10 |
| Mine | raw_extraction.iron (Iron & Metalwork; by Mine) | not active: no iron_deposits | 2 |
| Mine (open cast) | raw_extraction.iron (Iron & Metalwork; by Mine (open cast), Mine) | not active: no iron_deposits | 1 |
| Mine (open cast) | raw_extraction.petty_mining (Mining & Quarrying; by Mine (open cast)) | not active: no iron_deposits (nor stone_quarry, coal_deposits) | 1 |

| Rate before keying (`292af9ebaa`) | Rate today (keyed) | Rate by the rule | Producers |
|---|---|---|---|
| 3 | 6 | 12 | 4 |
| 3 | 3 | 6 | 3 |
| 6 | 18 | 24 | 2 |
| 12 | 3 | 6 | 2 |
| 12 | 12 | 18 | 1 |
| 6 | 24 | 30 | 1 |

CHAINS THE KEYED KERNEL COUNTS TODAY: spices_dyes (Merchant guilds (3-8), Merchant guilds (15-40), Annual fair) 1; camel_caravan (Caravaneer's post) 1; luxury_goods (Specialized metalworkers, Luxury goods quarter) 6; spices_dyes (Merchant guilds (3-8), Merchant guilds (15-40), Luxury goods quarter, Annual fair) 3; silk_luxury_textiles (Luxury goods quarter, Merchant guilds (15-40), International trade center) 2; silk_luxury_textiles (Luxury goods quarter, Merchant guilds (15-40)) 1; camel_caravan (Caravan masters' exchange) 1; luxury_goods (Specialized metalworkers) 1.

RISES ABOVE BEFORE KEYING (by the rule): 11:

- r2r-hamlet-32 (hamlet) "Raw gemstones" luxury_goods: before 3, today 3, by the rule 6 (writers Mine (open cast))
- r2r-town-45 (town) "Raw gemstones" luxury_goods: before 12, today 12, by the rule 18 (writers Mine)
- r2r-city-30 (city) "Raw gemstones" luxury_goods: before 3, today 3, by the rule 6 (writers Mine)
- r2r-metropolis-12 (metropolis) "Raw gemstones" luxury_goods: before 3, today 3, by the rule 6 (writers Mine)
- r2r-metropolis-29 (metropolis) "Raw gemstones" luxury_goods: before 6, today 18, by the rule 24 (writers Mine)
- r2r-metropolis-37 (metropolis) "Raw gemstones" luxury_goods: before 3, today 6, by the rule 12 (writers Mine)
- r2s-indebted-metropolis-2 (metropolis) "Raw gemstones" luxury_goods: before 3, today 6, by the rule 12 (writers Mine)
- r2s-infiltrated-metropolis-1 (metropolis) "Raw gemstones" luxury_goods: before 3, today 6, by the rule 12 (writers Mine)
- r2s-succession_void-city-0 (city) "Raw gemstones" luxury_goods: before 6, today 24, by the rule 30 (writers Mine)
- r2s-slave_revolt-city-2 (city) "Raw gemstones" luxury_goods: before 3, today 6, by the rule 12 (writers Mine)
- r2s-wartime-metropolis-0 (metropolis) "Raw gemstones" luxury_goods: before 6, today 18, by the rule 24 (writers Mine)

<details><summary>Every producer</summary>

| Town | Tier | Entry | Good | Writers | Count before / today / rule |
|---|---|---|---|---|---|
| r2r-hamlet-32 | hamlet | Raw gemstones | luxury_goods | Mine (open cast) | 0 / 0 / 1 |
| r2r-town-45 | town | Raw gemstones | luxury_goods | Mine | 2 / 2 / 3 |
| r2r-city-30 | city | Raw gemstones | luxury_goods | Mine | 0 / 0 / 1 |
| r2r-metropolis-12 | metropolis | Raw gemstones | luxury_goods | Mine | 0 / 0 / 1 |
| r2r-metropolis-29 | metropolis | Raw gemstones | luxury_goods | Mine | 1 / 3 / 4 |
| r2r-metropolis-37 | metropolis | Raw gemstones | luxury_goods | Mine | 0 / 1 / 2 |
| r2s-indebted-metropolis-2 | metropolis | Raw gemstones | luxury_goods | Mine | 0 / 1 / 2 |
| r2s-infiltrated-metropolis-0 | metropolis | Raw gemstones | luxury_goods | Mine | 2 / 0 / 1 |
| r2s-infiltrated-metropolis-1 | metropolis | Raw gemstones | luxury_goods | Mine | 0 / 1 / 2 |
| r2s-succession_void-city-0 | city | Raw gemstones | luxury_goods | Mine | 1 / 4 / 5 |
| r2s-slave_revolt-city-2 | city | Raw gemstones | luxury_goods | Mine | 0 / 1 / 2 |
| r2s-wartime-metropolis-0 | metropolis | Raw gemstones | luxury_goods | Mine | 1 / 3 / 4 |
| r2s-mass_migration-metropolis-3 | metropolis | Raw gemstones | luxury_goods | Mine | 2 / 0 / 1 |

</details>
