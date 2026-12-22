# M2, the readers of a town's supply fields

> HISTORICAL (a closed seat's record of its day): its file and line addresses are of the tree it read, not of today's.

HEAD `e107924ab53ce6a6ff5da1d44c480f217a5fcdae`, tree `26b9e5a3b3738be6608a8bcfc82d5a1233470866`. Written by `docs/chair/2026-12-11/eighteenth/engine-step/tools/m2-readers.mjs` (rerunnable, node built-ins only; it reads src and changes nothing).

Scope: every non-comment line under src/ that names `primaryImports`, `primaryExports`, `necessityImports`, `localProduction`, `economicState.transit`, `activeChains` or a chain note (`upstreamNote`, `magicNote`, `entrepotNote`, `externalMillNote`), `foodSecurity`/`foodRecord`, `tradeDependencies`, `incomeSources`, or the accessors `canonExports`/`canonImports`; plus lines that match a stored trade mark's text ("(transit)", "(naval route only)", "(taxed by occupation)") in a quoted string or regex without naming a field (field shown as "(mark text)"). Left out: the writers listed apart (src/generators/economy/, computeActiveChains.js, steps/generateEconomy.js, steps/economyReconcilePass.js, src/domain/supply/), *.generated.js prose data, JSON samples.

Modes: **S** splits or matches a label's text; **T** reads a chain state or a food band; **P** prints a label as it stands; **C** only counts or copies; **W** writes the field outside the listed writers. A row is one (file, function); its mode is the strongest of its hits (W > S > T > P > C). Modes come from heuristics on the line and the next 6 lines; rows marked "settled" were read by hand (the OVERRIDES table in the script). A reader that only calls a helper (for example `exportsAsPrinted`) without naming a field is not counted here; the helper is.

"Breaks on goods' names?": **yes** the row matches today's label text (a trade mark, a label word, or a table keyed by today's labels); **maybe** it compares or canonicalises label text generically (the outcome depends on what the new names fold to); **no** it prints, counts, copies or reads a state.

Totals: 363 readers (rows), 922 field hits (S 152, T 335, P 68, C 356, W 11). Breaks: yes 43, maybe 34.

## Readers by area and mode

| area | S | T | P | C | W | total | breaks yes | maybe |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| AI prompts | 1 | 0 | 2 | 0 | 0 | 3 | 0 | 1 |
| coherence checks | 2 | 5 | 0 | 3 | 0 | 10 | 2 | 0 |
| data modules | 0 | 2 | 2 | 0 | 0 | 4 | 0 | 0 |
| display and prose helpers | 20 | 30 | 3 | 24 | 3 | 80 | 16 | 4 |
| domain, other | 4 | 18 | 3 | 23 | 1 | 49 | 1 | 3 |
| events (world edits) | 0 | 3 | 0 | 7 | 1 | 11 | 1 | 0 |
| exports (JSON/markdown/foundry) | 0 | 0 | 2 | 2 | 0 | 4 | 0 | 0 |
| facts modules | 14 | 24 | 2 | 10 | 0 | 50 | 12 | 2 |
| living world (worldPulse) | 14 | 10 | 4 | 23 | 0 | 51 | 3 | 11 |
| other (lib, store, kernel) | 0 | 0 | 0 | 2 | 0 | 2 | 0 | 0 |
| other generators (prose, npc, neighbour, history, power) | 12 | 19 | 4 | 11 | 2 | 48 | 3 | 9 |
| pages and components | 7 | 17 | 4 | 3 | 0 | 31 | 5 | 2 |
| printed forms and PDF | 0 | 4 | 3 | 6 | 0 | 13 | 0 | 0 |
| region trade | 2 | 1 | 1 | 3 | 0 | 7 | 0 | 2 |
| **all** | 76 | 133 | 30 | 117 | 7 | 363 | 43 | 34 |

## Probe: three label-keyed tables asked of the goods' printed names

Pure functions only (no generator run). For each of the 214 goods of `src/data/supplyGoods.js`, its ONE printed name is handed to the region's goods catalogue (`goodsCatalog.js :: normalizeGood`, which `deriveRegionalState`, `tradeLinks.goodsIntersect` and the world pulse read through) and compared with the catalogue ids of the good's today names; and the display tables keyed by today's label text (`NOT_A_GOOD`, `LUXURY_CLASS`, `REVENUE_HOMES.labels`, read by `tradeListDisplay.js` and copied by `facts/needNotBroughtIn.js`) are asked whether they still hold the good once the list says its printed name.

| table | measure | count |
|---|---|---:|
| goodsCatalog.normalizeGood | printed name lands on the one id all today names land on | 115 |
| goodsCatalog.normalizeGood | printed name lands on one of several ids today names land on | 55 |
| goodsCatalog.normalizeGood | printed name lands on an id none of today names land on | 44 |
| goodsCatalog.normalizeGood | printed name falls to a custom id (no catalogue class) | 115 |
| NOT_A_GOOD | goods a today name of which is in the table, the printed name not | 11 |
| LUXURY_CLASS | the same | 4 |
| REVENUE_HOMES.labels | the same | 4 |

Lost from NOT_A_GOOD (would print as a good): Food, Commerce, Entertainment, Finance, Governance, Healing, Justice, Tolls, Transport, Planar access, Strategic position. Lost from LUXURY_CLASS (would lose its tier band): Camels, Finished cloth, Cut gems, Finance. Lost from REVENUE_HOMES (would lose its income home): Commerce, Healing, Tolls, Transport.

Goods whose printed name canonicalises differently from today's names (first 40):

- Camels (camels): name -> custom.camels; today's names -> custom.camels, custom.camel_herds, custom.draft_camels
- Dates (dates): name -> custom.dates; today's names -> custom.dates, custom.dried_dates, custom.pressed_dates, custom.date_harvest, grain, custom.date_export
- Fish (fish): name -> fish; today's names -> fish, custom.freshwater_catch, custom.gutted_catch
- Food (food): name -> grain; today's names -> grain, custom.massive_food_requirements
- Fruit (fruit): name -> custom.fruit; today's names -> 
- Fuel (fuel): name -> fuel; today's names -> 
- Game (game_meat): name -> custom.game; today's names -> livestock, stone, custom.small_game
- Gemstones (gems): name -> luxury_goods; today's names -> luxury_goods, textiles
- Glass sand (glass_sand): name -> custom.glass_sand; today's names -> custom.glass_sand, custom.fine_glass_sand, salt
- Grain (grain): name -> grain; today's names -> grain, custom.flood_fed_grain
- Herbs (herbs): name -> arcane_reagents; today's names -> arcane_reagents, medical_services
- Honey (honey): name -> custom.honey; today's names -> custom.honey, custom.wild_honey, medical_services
- Mineral water (mineral_water): name -> custom.mineral_water; today's names -> custom.mineral_water, custom.water_from_the_hot_springs
- Pack animals (pack_animals): name -> custom.pack_animals; today's names -> custom.pack_animals, custom.draft_animals, custom.working_animals
- Peat (peat): name -> fuel; today's names -> fuel, salt
- Precious ore (precious_ore): name -> iron; today's names -> custom.gold_or_silver_ore, custom.gold_silver_ore
- Farm produce (produce): name -> grain; today's names -> grain, custom.diverse_crops, custom.alluvial_soil_crops, custom.oasis_crops
- Rags (rags): name -> custom.rags; today's names -> 
- Raw hides (raw_hides): name -> textiles; today's names -> textiles, livestock
- Reeds (reeds): name -> custom.reeds; today's names -> custom.dried_reeds, custom.reeds_and_thatch
- Salt (salt): name -> salt; today's names -> salt, fish
- Sand (sand): name -> custom.sand; today's names -> textiles
- Stone (stone): name -> stone; today's names -> stone, custom.quarry_rubble
- Timber (timber): name -> timber; today's names -> timber, custom.high_altitude_wood
- Wool (wool): name -> textiles; today's names -> textiles, custom.washed_fleece
- Beeswax (beeswax): name -> custom.beeswax; today's names -> custom.beeswax, iron, custom.candle_wax
- Copper (copper): name -> custom.copper; today's names -> custom.copper_bars
- Cut stone (cut_stone): name -> stone; today's names -> stone, salt
- Finished cloth (finished_cloth): name -> textiles; today's names -> textiles, custom.dyed_fabric, flour
- Glass (glass): name -> custom.glass; today's names -> custom.glass, textiles, custom.glass_blanks
- Paper (paper): name -> custom.paper; today's names -> 
- Precious metals (precious_metals): name -> iron; today's names -> iron, custom.precious_metals_and_bullion, custom.gold, custom.silver, custom.gold_silver_bars
- Reagents (reagents): name -> alchemical_goods; today's names -> arcane_reagents
- Rope (rope): name -> custom.rope; today's names -> custom.rope_and_cordage, custom.rope_oakum_and_rigging_supplies
- Sawn timber (sawn_timber): name -> timber; today's names -> timber, custom.planks, custom.pine_planks
- Arms (arms): name -> arms; today's names -> arms, custom.replacement_arms_and_basic_equipment
- Barrels (barrels): name -> custom.barrels; today's names -> custom.barrels, custom.barrels_and_containers
- Baskets (basket_goods): name -> custom.baskets; today's names -> iron
- Belts (belts): name -> custom.belts; today's names -> custom.belts, custom.belts_and_straps
- Books (books): name -> custom.books; today's names -> custom.books_and_manuscripts, custom.illuminated_manuscripts
- ... and 59 more

## Limits

- Second-order readers are not rows: a caller of `tradeListsAsPrinted`, `exportsAsPrinted`, `importsAsPrinted`, `factsOf(record).imports/exports` or another helper that names no field is covered only through the helper it calls.
- A field reached by a computed key (`ec[listKey]`, `economicState?.[field]` over a list of names) counts only where the name appears in a string on the line.
- Rows not marked "settled" carry the heuristic's mode; a list read is followed to the end of its block (60 lines at most), a food or chain read only 6 lines. Function names come from a cheap bracket scan.
- `activeChains[].outputs` and chain labels are chain text, not the lists; a reader that matches a list against chain outputs is "yes" because the outputs keep today's labels unless they change too.
- incomeSources rows matched on the income title are "maybe": they break only if the income titles change with the lists.

## One row per reader

| file:line | function | fields | mode | breaks on goods' names? | pattern | area |
|---|---|---|---|---|---|---|
| src/domain/coherence/foodWordsFindings.js:89 | (module) | (mark text) | S (settled) | yes | PAGE_TRADE_MARKS /\((?:transit\|naval route only\|taxed by occupation)\)/gi struck from the export goods before their words are read | coherence checks |
| src/domain/coherence/readerBattery.js:100,101 | recordHoldsGood | foodSecurity, foodRecord, primaryImports, primaryExports, localProduction | S (settled) | yes | word tokens of the lists (plural struck, /precious stones?/ -> gems) matched to a good word | coherence checks |
| src/domain/display/crisisStoppedRow.js:319 | housesOnImportedInput | canonImports | S (settled) | yes | INPUT_IMPORTED_AS whole-word regex ('medicinal herbs', 'wool', 'hides\|furs\|pelts', 'timber\|lumber', 'precious metals\|bullion') on lowercased canonImports | display and prose helpers |
| src/domain/display/dossierViewModel.js:868,871,876 | outlookFactsOf | foodSecurity, foodRecord, necessityImports, primaryImports | S (settled) | yes | terrain-critical substring in imports, then displayTradeList (NOT_A_GOOD, LUXURY keyed by label) | display and prose helpers |
| src/domain/display/dossierViewModel.js:878 | outlookFactsOf | primaryExports | S (settled) | yes | as outlookFactsOf | display and prose helpers |
| src/domain/display/economicsCrisisMarks.js:427 | exportsEmptyLineShown | primaryExports | S (settled) | yes | /^transit trade$/i drops today's 'Transit trade' label; its good prints as 'Commerce' | display and prose helpers |
| src/domain/display/stateProse/economyStateProse.js:491,492,493,494,495,496,+1 | tradeProfilePoolKey | primaryImports, primaryExports, localProduction, (mark text) | S (settled) | yes | good.includes('(transit)') picks the entrepot pool; a list of names carries no mark | display and prose helpers |
| src/domain/display/stateProse/economyStateProse.js:1027 | leadingGoodNoun | (mark text) | S (settled) | yes | !good.includes('(transit)') skips re-exports for the leading noun | display and prose helpers |
| src/domain/display/tradeListDisplay.js:29,30 | (module) | (mark text) | S (settled) | yes | MARKS (/\(transit\)/, /\(naval route only\)/, /\(taxed by occupation\)/) in tradeMarkOf; NOT_A_GOOD, LUXURY_CLASS, REVENUE_HOMES keyed by folded label text | display and prose helpers |
| src/domain/display/tradeListDisplay.js:115,117 | revenuesOffTheLists | primaryImports, primaryExports, incomeSources | S (settled) | yes | MARKS (/\(transit\)/, /\(naval route only\)/, /\(taxed by occupation\)/) in tradeMarkOf; NOT_A_GOOD, LUXURY_CLASS, REVENUE_HOMES keyed by folded label text | display and prose helpers |
| src/domain/display/tradeListDisplay.js:168,171 | importsAsPrinted | primaryImports, primaryExports | S (settled) | yes | MARKS (/\(transit\)/, /\(naval route only\)/, /\(taxed by occupation\)/) in tradeMarkOf; NOT_A_GOOD, LUXURY_CLASS, REVENUE_HOMES keyed by folded label text | display and prose helpers |
| src/domain/display/tradeListDisplay.js:323,329 | localProductionAsPrinted | localProduction, activeChains | S (settled) | yes | MARKS (/\(transit\)/, /\(naval route only\)/, /\(taxed by occupation\)/) in tradeMarkOf; NOT_A_GOOD, LUXURY_CLASS, REVENUE_HOMES keyed by folded label text | display and prose helpers |
| src/domain/display/tradeListDisplay.js:423,425 | madeHere | activeChains, primaryExports | S (settled) | yes | MARKS (/\(transit\)/, /\(naval route only\)/, /\(taxed by occupation\)/) in tradeMarkOf; NOT_A_GOOD, LUXURY_CLASS, REVENUE_HOMES keyed by folded label text | display and prose helpers |
| src/domain/display/tradeListDisplay.js:440,442 | arrivingOf | primaryImports, primaryExports | S (settled) | yes | MARKS (/\(transit\)/, /\(naval route only\)/, /\(taxed by occupation\)/) in tradeMarkOf; NOT_A_GOOD, LUXURY_CLASS, REVENUE_HOMES keyed by folded label text | display and prose helpers |
| src/domain/display/tradeListDisplay.js:508 | works | (mark text) | S (settled) | yes | MARKS (/\(transit\)/, /\(naval route only\)/, /\(taxed by occupation\)/) in tradeMarkOf; NOT_A_GOOD, LUXURY_CLASS, REVENUE_HOMES keyed by folded label text | display and prose helpers |
| src/domain/display/tradeListDisplay.js:761 | exportsAsPrinted | primaryExports | S (settled) | yes | MARKS (/\(transit\)/, /\(naval route only\)/, /\(taxed by occupation\)/) in tradeMarkOf; NOT_A_GOOD, LUXURY_CLASS, REVENUE_HOMES keyed by folded label text | display and prose helpers |
| src/domain/display/tradeListDisplay.js:788,789,792 | harvestScarceHere | foodSecurity, foodRecord, incomeSources | S (settled) | yes | MARKS (/\(transit\)/, /\(naval route only\)/, /\(taxed by occupation\)/) in tradeMarkOf; NOT_A_GOOD, LUXURY_CLASS, REVENUE_HOMES keyed by folded label text | display and prose helpers |
| src/domain/display/validationOnPage.js:303 | resourceWorkReading | primaryExports | S (settled) | yes | OTHER_GROUNDS_GOODS substring and the chain spec's words held in the exports text | display and prose helpers |
| src/domain/foodSurplus.js:15 | (module) | (mark text) | S (settled) | yes | FOOD_SURPLUS_GOODS keyed by label text ('grain surplus', 'agricultural surplus', 'food surplus', 'date surplus', 'bulk food exports') and TRADE_SUFFIX / \((?:transit\|naval route only\|taxed by occupation)\)$/ | domain, other |
| src/domain/events/mutateWorld.js:845 | mutateWorld trade edit | transit | W (settled) | yes | writes `${label} (transit)` into primaryExports and the bare label into transit; dedupes by lowercased label | events (world edits) |
| src/domain/facts/chainWorking.js:87,92 | houseWorksGood | primaryImports | S (settled) | yes | entries[].brought regex tested on primaryImports labels | facts modules |
| src/domain/facts/criticalImportBroughtIn.js:107 | criticalImportBroughtInOf | canonImports | S (settled) | yes | imp.toLowerCase().includes(critical good) or meets() | facts modules |
| src/domain/facts/houseInputAtHand.js:626 | importsBring | primaryImports | S (settled) | yes | WORKED_GOOD regex and wholeTokens(imp, chain's raw noun) on primaryImports | facts modules |
| src/domain/facts/houseInputAtHand.js:729,730 | housesWantingTradeInput | primaryImports, localProduction | S (settled) | yes | a house's input noun (HOUSE_TRADE_INPUT) found by its words in primaryImports/localProduction | facts modules |
| src/domain/facts/ironAtHand.js:39,41 | ironAtHandOf | activeChains, canonImports | S (settled) | yes | IRON regex on canonImports ('Iron (weapons)' says iron, 'Arms' does not) | facts modules |
| src/domain/facts/magic.js:134,136,138 | economyShowsMagic | primaryExports, incomeSources | S (settled) | yes | MAGIC_ECONOMY /alchem\|\bmagic\|\barcane\|enchant\|\bspell\|potion\|elixir\|\bscroll/i on export labels and income titles | facts modules |
| src/domain/facts/needNotBroughtIn.js:62,175 | (module) | (mark text), foodSecurity, foodRecord | S (settled) | yes | MARK_RES copy of the marks, NOT_A_GOOD/LUXURY copies, WORKED_INPUT regex and wholeTokens on imports and localProduction, terrain-critical substring in imports | facts modules |
| src/domain/facts/needNotBroughtIn.js:96,98 | madeHere | activeChains, primaryExports | S (settled) | yes | MARK_RES copy of the marks, NOT_A_GOOD/LUXURY copies, WORKED_INPUT regex and wholeTokens on imports and localProduction, terrain-critical substring in imports | facts modules |
| src/domain/facts/needNotBroughtIn.js:173,174 | stockHad | localProduction, primaryImports | S (settled) | yes | MARK_RES copy of the marks, NOT_A_GOOD/LUXURY copies, WORKED_INPUT regex and wholeTokens on imports and localProduction, terrain-critical substring in imports | facts modules |
| src/domain/facts/needNotBroughtIn.js:275,278,284 | needListOf | primaryImports, primaryExports | S (settled) | yes | MARK_RES copy of the marks, NOT_A_GOOD/LUXURY copies, WORKED_INPUT regex and wholeTokens on imports and localProduction, terrain-critical substring in imports | facts modules |
| src/domain/facts/supplyStory.js:334 | importsName | primaryImports | S (settled) | yes | FAMILY_NOUN word padded-includes in the import label text | facts modules |
| src/domain/facts/warReach.js:57,58 | warTakesOf | primaryImports | S (settled) | yes | warHoldsIron(dependencies, primaryImports): the iron hook's words on the import labels | facts modules |
| src/domain/worldPulse/calamityKernel.js:350,369,378 | reconcileProductionAfterStrike | activeChains, primaryExports | S (settled) | yes | export label substring against broken/surviving chain outputs (e.includes(o) \|\| o.includes(e)); outputs keep today's labels | living world (worldPulse) |
| src/domain/worldPulse/institutionLifecycle.js:501 | institutionContribution | canonExports | S (settled) | yes | exports text >=4-char token check plus exactGoodId against chain outputs | living world (worldPulse) |
| src/domain/worldPulse/militaryStrength.js:211,212,241 | deriveMilitaryCapacity | canonExports, canonImports, foodSecurity | S (settled) | yes | MATERIEL_PATTERN (/weapon\|armor\|blade\|...\|smith\|forge\|.../) tested on export and import names ('Iron (weapons)' says weapon, 'Arms' does not) | living world (worldPulse) |
| src/generators/generationCoherence.js:446,450,468,471,477,478,+11 | projectionAgreementFindings | activeChains, incomeSources, primaryExports, localProduction, foodSecurity, foodRecord, primaryImports | S (settled) | yes | label word regexes (/^(?:grain and .+\|.+ and grain)$/i, /\ba little grain$/i) on the lists | other generators (prose, npc, neighbour, history, power) |
| src/generators/neighbourGenerator.js:224,230,234,239,243,248,+1 | getNeighbourEconomicBias | primaryImports, primaryExports | S (settled) | yes | bias map keyed by the neighbour's label text (bias[imp], bias[exp]), read against the economy's candidate labels | other generators (prose, npc, neighbour, history, power) |
| src/generators/tradeCommodity.js:63 | deriveTradeCommodity | primaryExports | S (settled) | yes | COMMODITY_SCAN keywords on the lowercased first export | other generators (prose, npc, neighbour, history, power) |
| src/components/new/SupplyChainsPanel.jsx:161,174,181 | ChainRow | primaryExports | S (settled) | yes | chain outputs matched to primaryExports by exactGoodId, then first word and substring; outputs keep today's labels | pages and components |
| src/components/new/tabs/EconomicsTab.jsx:304,364 | EconomicsTab | foodSecurity, foodRecord, tradeDependencies | S (settled) | yes | shownCriticals: terrain critical words substring-matched in the shown imports (:362) | pages and components |
| src/components/new/tabs/EconomicsTab.jsx:413,415,472,493,513,515,+8 | EconomicsTab (render) | incomeSources, (mark text), necessityImports, foodSecurity, foodRecord, activeChains | S (settled) | yes | e.includes('(transit)') for the export pill (:472); imp.toLowerCase().includes(necessity or terrain critical) substring (:493, :362) | pages and components |
| src/components/organic/proving/EconomicsLedger.jsx:128 | LedgerTrade | necessityImports | S (settled) | yes | isTerrainCritical(imp): terrain critical word substring of the import label (economicsView.js) | pages and components |
| src/components/organic/proving/economicsView.js:66 | isTransit | (mark text) | S (settled) | yes | e.includes('(transit)') | pages and components |
| src/generators/aiLayer.js:88,146,148,199 | extractFullContext | activeChains, incomeSources, tradeDependencies, necessityImports | S | maybe | regex (further down the block) | AI prompts |
| src/domain/display/crisisStoppedRow.js:207 | harvestFoodsScarce | incomeSources | S (settled) | maybe | INCOME_DEPENDENCE keyed by the income title | display and prose helpers |
| src/domain/display/dossierViewModel.js:304 | pick | primaryImports | S (settled) | maybe | dependencyGoods(dependencies, primaryImports): a dependency's good found on the import list | display and prose helpers |
| src/domain/display/stateProse/defenseStateProse.js:2049,2050,2051,2052 | namedMagicChainGood | activeChains, chainNote | S (settled) | maybe | a magic-kept chain's outputs[0] text (a chain output, not a list) | display and prose helpers |
| src/domain/dossier/faithReading.js:311 | titheOf | incomeSources | S (settled) | maybe | /tithe/i on the income title | display and prose helpers |
| src/domain/inferSupplyChains.js:525,526 | inferSupplyChains | primaryExports, primaryImports | S (settled) | maybe | neighbour's exports/imports normalised tokens against a node's provides | domain, other |
| src/domain/institutions/institutionTable.js:373 | firedDutyIncome | incomeSources | S | maybe | calls a label-keyed helper (goods catalogue or trade-list display) | domain, other |
| src/domain/simulationSpine.js:462 | deriveSurvivesBy | primaryExports | S | maybe | toLowerCase (further down the block) | domain, other |
| src/domain/facts/houseInputAtHand.js:226,250 | inputAtHandCore | localProduction, primaryImports | S | maybe | calls a label-keyed helper (goods catalogue or trade-list display) | facts modules |
| src/domain/facts/houseInputAtHand.js:322,326,327 | spentGroundReading | primaryImports, activeChains | S | maybe | includes (further down the block) | facts modules |
| src/domain/worldPulse/dispositionNews.js:129,131 | truthfulSlots | primaryExports | S | maybe | calls a label-keyed helper (goods catalogue or trade-list display) | living world (worldPulse) |
| src/domain/worldPulse/magicSubstitutionReagents.js:317 | reagentPosture | canonImports | S | maybe | calls a label-keyed helper (goods catalogue or trade-list display) | living world (worldPulse) |
| src/domain/worldPulse/routeNetworkFlowsMaterial.js:137,139 | link | primaryImports, canonExports | S (settled) | maybe | goodIdsOf(imports/exports) through the catalogue; see the probe | living world (worldPulse) |
| src/domain/worldPulse/supplyKernel.js:100 | buildProducerIndex | canonExports | S (settled) | maybe | normalizeGood(label) to a catalogue id, isShippableInput; see the probe | living world (worldPulse) |
| src/domain/worldPulse/supplyKernel.js:160 | deriveConsumingLinks | canonImports | S (settled) | maybe | normalizeGood(label) to a catalogue id, isShippableInput; see the probe | living world (worldPulse) |
| src/domain/worldPulse/supplyKernel.js:351 | countProducingChains | activeChains | S (settled) | maybe | normalizeGood(label) to a catalogue id, isShippableInput; see the probe | living world (worldPulse) |
| src/domain/worldPulse/supplyKernel.js:379 | buildProducers | canonExports | S (settled) | maybe | normalizeGood(label) to a catalogue id, isShippableInput; see the probe | living world (worldPulse) |
| src/domain/worldPulse/tradeSalience.js:108 | importedCommodities | primaryImports | S (settled) | maybe | goodId(label) through the catalogue; see the probe | living world (worldPulse) |
| src/domain/worldPulse/tradeWar.js:255 | importedCommodities | primaryImports | S (settled) | maybe | goodId(label) through the catalogue; see the probe | living world (worldPulse) |
| src/domain/worldPulse/tradeWar.js:268 | exportsCommodity | primaryExports | S (settled) | maybe | goodId(label) through the catalogue; see the probe | living world (worldPulse) |
| src/domain/worldPulse/warCosts.js:276,277 | authoredGood | primaryImports, primaryExports | S (settled) | maybe | lowercased compare of a wanted good with import/export labels | living world (worldPulse) |
| src/generators/generationCoherence.js:269,279,293,303,539,540,+2 | resourceTruthFindings | activeChains, foodSecurity, foodRecord, incomeSources | S (settled) | maybe | LOCAL_INCOME_WORDS on the income desc; chain ground keys | other generators (prose, npc, neighbour, history, power) |
| src/generators/history/historyEventStrands.js:88,89,108,112,114 | generateTradeNarrative2 | primaryExports, incomeSources | S (settled) | maybe | income title includes('guild'/'port'); prints primaryExports[0] | other generators (prose, npc, neighbour, history, power) |
| src/generators/historyGenerator.js:78 | buildHistoryContext | primaryExports | S (settled) | maybe | strips /\((transit\|naval route only\|taxed by occupation)\)/ then names the good; with names the strip is a no-op, history loses the mark it never printed anyway | other generators (prose, npc, neighbour, history, power) |
| src/generators/historyTemplate.js:36,38,76,78 | buildCurrentTensionTokens | primaryExports, incomeSources | S (settled) | maybe | income title includes('guild'/'port'/'dock'); prints primaryExports[0] | other generators (prose, npc, neighbour, history, power) |
| src/generators/narrativeGenerator.js:603 | genCoherence | incomeSources | S (settled) | maybe | income title includes | other generators (prose, npc, neighbour, history, power) |
| src/generators/people/goals.js:301,311 | goalContextOf | activeChains, tradeDependencies | S | maybe | includes (further down the block) | other generators (prose, npc, neighbour, history, power) |
| src/generators/resourceGenerator.js:107 | townSupports | activeChains, foodSecurity, incomeSources | S (settled) | maybe | e.source === rule.income title | other generators (prose, npc, neighbour, history, power) |
| src/generators/resourceGenerator.js:741,764,788 | importsBroughtAtBirth | primaryImports, activeChains | S | maybe | includes (further down the block) | other generators (prose, npc, neighbour, history, power) |
| src/generators/safetyLineTruth.js:295,296 | theocraticEconomyStands | incomeSources | S (settled) | maybe | income title includes | other generators (prose, npc, neighbour, history, power) |
| src/components/new/tabHelpers.js:20 | computeChainSets | tradeDependencies | S | maybe | regex (further down the block) | pages and components |
| src/components/organic/proving/economicsView.js:82 | isNecessity | necessityImports | S (settled) | maybe | necessity label substring of an import label (both lists change together) | pages and components |
| src/domain/region/deriveRegionalState.js:277,278,292,293 | deriveRegionalState | localProduction, activeChains | S (settled) | maybe | normalizeGoodsList over exports/imports/transit/localProduction (goodsCatalog ALIAS_INDEX); see the probe | region trade |
| src/domain/region/tradeLinks.js:63,64,68,69 | deriveTradeLinks | primaryExports, primaryImports | S (settled) | maybe | goodsIntersect (catalogue ids) and finishedGoodsCategoryOf(label); see the probe | region trade |
| src/domain/display/galleryVeil.js:361 | recAt | incomeSources | W | n/a | writes the field | display and prose helpers |
| src/domain/display/veilWithheld.js:229,238 | withholdHouseLabelledIncome | incomeSources | W | n/a | writes the field | display and prose helpers |
| src/domain/display/veilWithheld.js:260,281 | hiddenEntry | activeChains | W | n/a | writes the field | display and prose helpers |
| src/domain/content/customTradeEndpointProjection.js:396,399,416,417,472,473,+2 | promoteActiveCustomChainTrade | primaryExports, primaryImports | W | n/a | writes the field | domain, other |
| src/generators/chainMagicSubstitution.js:24,32,72,92,102,113 | applyMagicSubstitution | activeChains, chainNote | W | n/a | writes the field | other generators (prose, npc, neighbour, history, power) |
| src/generators/resourceGenerator.js:885,886,899,902,913,914,+3 | generateResourceAnalysis | activeChains, primaryImports, foodSecurity, foodRecord | W | n/a | writes the field | other generators (prose, npc, neighbour, history, power) |
| src/domain/ai/personaSlicer.js:187,188,189 | buildPersonaSlice | foodSecurity, primaryExports, primaryImports | P | no |  | AI prompts |
| src/generators/aiLayer.js:261 | buildAiLayerPrompt | incomeSources | P | no |  | AI prompts |
| src/domain/coherence/crisisFactFindings.js:131 | famineStoresFindings | foodSecurity, foodRecord | T | no |  | coherence checks |
| src/domain/coherence/foodWordsFindings.js:93,94 | exportGoodsOf | primaryExports | C | no |  | coherence checks |
| src/domain/coherence/foodWordsFindings.js:107,108 | importsNameFish | primaryImports | C | no |  | coherence checks |
| src/domain/coherence/foodWordsFindings.js:130,131 | recordOf | foodSecurity, foodRecord | T | no |  | coherence checks |
| src/domain/coherence/hookTruth.js:165 | settlementHookFacts | foodSecurity | T | no |  | coherence checks |
| src/domain/coherence/pageCensusFindings.js:256 | run | foodSecurity | T | no |  | coherence checks |
| src/domain/coherence/pageCensusFindings.js:335,379,390 | origin | activeChains, foodSecurity | T (settled) | no | chain ground keys and house display names | coherence checks |
| src/domain/coherence/readerBattery.js:229 | readerDistributions | primaryExports | C (settled) | no |  | coherence checks |
| src/data/economyFingerprint.js:32 | economyProjectionInput | foodSecurity | T | no |  | data modules |
| src/data/fishTradeTwinLines.js:31,34 | recordHoldsFish | foodSecurity, foodRecord, primaryImports | T | no |  | data modules |
| src/data/historyData.js:2129,2131 | livelihoodLead | incomeSources | P | no |  | data modules |
| src/data/supplyChainData.js:128,631,745,764,783,798,+5 | (module) | chainNote | P | no |  | data modules |
| src/domain/display/chainNeedShown.js:139 | foodBroughtIn | foodSecurity | T | no |  | display and prose helpers |
| src/domain/display/chainStateShown.js:65 | worksNotItsGround | activeChains | T | no |  | display and prose helpers |
| src/domain/display/chainStateShown.js:79,80 | failedGroundsOf | foodSecurity, foodRecord | T | no |  | display and prose helpers |
| src/domain/display/chainStateShown.js:114,115,117,118 | chainAsShown | chainNote | T | no |  | display and prose helpers |
| src/domain/display/commoditiesShown.js:67,68 | failedFoodGoodsOf | foodSecurity, foodRecord | T | no |  | display and prose helpers |
| src/domain/display/commoditiesShown.js:80 | commoditiesShown | foodSecurity, foodRecord | T | no |  | display and prose helpers |
| src/domain/display/crisisStoppedRow.js:180,181 | stoppedBy | foodSecurity, foodRecord | T | no |  | display and prose helpers |
| src/domain/display/crisisStoppedRow.js:226,227,228 | noHerdsHere | foodSecurity, foodRecord | T | no |  | display and prose helpers |
| src/domain/display/crisisStoppedRow.js:342 | ownTradeChainOf | activeChains | T | no |  | display and prose helpers |
| src/domain/display/crisisStoppedRow.js:424,428,432 | gatesWorkIn | activeChains, foodSecurity, foodRecord | T | no |  | display and prose helpers |
| src/domain/display/defenseDisplay.js:412 | deriveSupportingCapabilities | foodSecurity | P | no |  | display and prose helpers |
| src/domain/display/defenseDisplay.js:784 | navalRowStandsOn | foodSecurity | C | no |  | display and prose helpers |
| src/domain/display/dossierViewModel.js:407 | deriveBlockadeRelief | foodSecurity | C | no |  | display and prose helpers |
| src/domain/display/dossierViewModel.js:460 | deriveGranaryOutlook | foodSecurity | C | no |  | display and prose helpers |
| src/domain/display/dossierViewModel.js:946,948 | recordHoldsMagicFood | foodRecord | T | no |  | display and prose helpers |
| src/domain/display/economicsCrisisMarks.js:187,189 | incomeKindShown | activeChains, incomeSources | T | no |  | display and prose helpers |
| src/domain/display/economicsCrisisMarks.js:307,309,310 | econOrdinaryTimesLine | incomeSources, activeChains | C | no |  | display and prose helpers |
| src/domain/display/economyFreshness.js:123 | (module) | activeChains | C | no |  | display and prose helpers |
| src/domain/display/foodRowShown.js:61,62 | foodRowShown | foodSecurity, foodRecord | T | no |  | display and prose helpers |
| src/domain/display/foodWordShown.js:25,26,27 | foodWordShown | foodSecurity, foodRecord | T | no |  | display and prose helpers |
| src/domain/display/magicProvisionShown.js:44 | magicNoteShown | chainNote | C | no |  | display and prose helpers |
| src/domain/display/magicProvisionShown.js:87 | foodNoteAsWorded | foodSecurity | T | no |  | display and prose helpers |
| src/domain/display/magicProvisionShown.js:147 | activeChainsOf | activeChains | C | no |  | display and prose helpers |
| src/domain/display/magicProvisionShown.js:172 | notesShown | chainNote | C | no |  | display and prose helpers |
| src/domain/display/marketPrices.js:340,341 | deriveMarketPrices | primaryExports, primaryImports | C | no |  | display and prose helpers |
| src/domain/display/printedFigures.js:77,78 | withPrintedFigures | incomeSources | C | no |  | display and prose helpers |
| src/domain/display/stateProse/defenseStateProse.js:1963 | defenseSupportingProse | foodSecurity | C | no |  | display and prose helpers |
| src/domain/display/stateProse/defenseStateProse.js:2071,2072 | hasNamedMagicChain | activeChains, chainNote | C | no |  | display and prose helpers |
| src/domain/display/stateProse/dossierMounts.js:273 | (module) | foodSecurity | C | no |  | display and prose helpers |
| src/domain/display/stateProse/economyStateProse.js:423,424,425 | incomeMixPoolKey | incomeSources | C | no |  | display and prose helpers |
| src/domain/display/stateProse/economyStateProse.js:447,448,449,452 | criminalIncomePoolKey | incomeSources | C | no |  | display and prose helpers |
| src/domain/display/stateProse/economyStateProse.js:601,602,603,604 | famineSourcePoolKey | foodRecord | T | no |  | display and prose helpers |
| src/domain/display/stateProse/economyStateProse.js:621,622,623,624 | foodMeansPoolKey | foodRecord | T | no |  | display and prose helpers |
| src/domain/display/stateProse/economyStateProse.js:1087,1147,1148,1149,1194,1195,+6 | economyStateProse | primaryExports, foodSecurity, incomeSources, foodRecord, activeChains | T | no |  | display and prose helpers |
| src/domain/display/stateProse/economyStateProse.js:1202,1237 | line | foodSecurity, foodRecord | T | no |  | display and prose helpers |
| src/domain/display/stateProse/generalStateProse.js:267,268,269,270,271,272 | properFill | foodSecurity | C | no |  | display and prose helpers |
| src/domain/display/stateProse/generalStateProse.js:1485,1486,1487 | craftReasonPoolKey | activeChains, primaryImports | C | no |  | display and prose helpers |
| src/domain/display/stateProse/generalStateProse.js:2030,2032 | generalStateProse | activeChains | T | no |  | display and prose helpers |
| src/domain/display/stateProse/generalStateProse.js:2053 | legacyLine | primaryImports | C | no |  | display and prose helpers |
| src/domain/display/stateProse/printProse.js:590 | buildPrintProse | foodSecurity | C | no |  | display and prose helpers |
| src/domain/display/stateProse/printProse.js:591,592,593,594 | beside | foodSecurity | C | no |  | display and prose helpers |
| src/domain/display/tensionDescriptionShown.js:45,46 | storesHold | foodSecurity, foodRecord | T | no |  | display and prose helpers |
| src/domain/display/threatAssessment.js:112 | inActiveFamine | foodSecurity, foodRecord | T | no |  | display and prose helpers |
| src/domain/display/threatAssessment.js:126 | disasterReadinessScore | foodSecurity | C | no |  | display and prose helpers |
| src/domain/display/tradeFlowEconomics.js:62,63 | isTradeDependent | primaryImports, primaryExports, tradeDependencies | P | no |  | display and prose helpers |
| src/domain/display/tradeListDisplay.js:485 | pillAsPrinted | activeChains | T | no |  | display and prose helpers |
| src/domain/display/tradeListDisplay.js:814,815 | halfWayDeniedHere | activeChains | C | no |  | display and prose helpers |
| src/domain/display/tradeListDisplay.js:974,975 | foodToSpareHere | foodSecurity, foodRecord | T | no |  | display and prose helpers |
| src/domain/display/tradeListDisplay.js:1030,1032 | houseMakesGood | activeChains | C | no |  | display and prose helpers |
| src/domain/display/validationOnPage.js:362,363 | famineFailedResourceOf | foodSecurity, foodRecord | T | no |  | display and prose helpers |
| src/domain/display/veilWithheld.js:259 | withholdHiddenHousesInEconomy | activeChains | T | no |  | display and prose helpers |
| src/domain/display/visibilityAudit.js:43 | mk | primaryImports, primaryExports | P | no |  | display and prose helpers |
| src/domain/display/warResolve.js:108 | readSupply | foodSecurity | T | no |  | display and prose helpers |
| src/domain/dossier/entityLinks.js:527 | buildDossierEntityIndex | foodSecurity, foodRecord | T | no |  | display and prose helpers |
| src/domain/prose/holderTable.js:172,179,180,181,183 | capturedRulingStructure | incomeSources, primaryExports, primaryImports, localProduction, activeChains | C | no |  | display and prose helpers |
| src/domain/summary/settlementQuickGuide.js:1004,1031 | composeMaterialTruth | foodSecurity, foodRecord, primaryExports | T | no |  | display and prose helpers |
| src/domain/summary/tonightSheet.js:718,723 | foodFact | foodSecurity, foodRecord | T | no |  | display and prose helpers |
| src/domain/aiGrounding.js:365 | record | activeChains | C | no |  | domain, other |
| src/domain/canonicalAccessors.js:54,56 | canonExports | canonExports, primaryExports | C | no |  | domain, other |
| src/domain/canonicalAccessors.js:75,77 | canonExportsPresent | canonExports, primaryExports | C | no |  | domain, other |
| src/domain/canonicalAccessors.js:86,88 | canonImports | canonImports, primaryImports | C | no |  | domain, other |
| src/domain/capacityModel.js:691 | deriveTransport | canonExports | P | no |  | domain, other |
| src/domain/capacityModel.js:794 | deriveCraft | canonExports | P | no |  | domain, other |
| src/domain/causalState.js:543,545,549,553,555,556 | deriveFoodSecurity | foodSecurity, foodRecord | T | no |  | domain, other |
| src/domain/conditionPromotion.js:118 | settlementSeverityModifier | foodSecurity | T | no |  | domain, other |
| src/domain/content/contentSamplePreview.js:285,299,300 | projectContentSampleSettlement | foodSecurity, primaryExports, primaryImports | C | no |  | domain, other |
| src/domain/content/customContentUsage.js:394 | legacyNameEvidence | primaryImports, primaryExports | C | no |  | domain, other |
| src/domain/content/reviewedSupplyChainPersistence.js:78 | (module) | chainNote | C | no |  | domain, other |
| src/domain/content/reviewedSupplyChainPersistence.js:543,544,545,546 | normalizeEndpoints | chainNote | C | no |  | domain, other |
| src/domain/counterfactual.js:153,167 | manualMutate | activeChains | T | no |  | domain, other |
| src/domain/defense/defenseFacts.js:298,301,306 | foodEnduranceOf | foodSecurity, foodRecord | T | no |  | domain, other |
| src/domain/edit/recordInvariantMeta.js:47,63,69 | (module) | foodSecurity, activeChains, incomeSources | T | no |  | domain, other |
| src/domain/edit/recordInvariants.js:88 | (module) | foodSecurity | C | no |  | domain, other |
| src/domain/edit/recordInvariants.js:254 | chainsAgree | activeChains | C | no |  | domain, other |
| src/domain/edit/recordInvariants.js:359 | say | incomeSources | C | no |  | domain, other |
| src/domain/edit/recordRegister.js:225,228,278,306,346 | (module) | activeChains, tradeDependencies, incomeSources, foodSecurity | C | no |  | domain, other |
| src/domain/factionRename.js:470 | npcFieldPath | incomeSources | C | no |  | domain, other |
| src/domain/fieldManifest.js:60,75,98,110,119,127,+9 | (module) | foodSecurity, chainNote, activeChains | C | no |  | domain, other |
| src/domain/foodLedger.js:59 | foodLedger | foodSecurity | T | no |  | domain, other |
| src/domain/foodSurplus.js:22,23 | offersFoodSurplus | foodRecord | T | no |  | domain, other |
| src/domain/foodSurplus.js:57,58 | ownFoodGoodsHeldByFoodRecord | foodRecord | T | no |  | domain, other |
| src/domain/foodSurplus.js:72,73 | recordAllowsStarving | foodRecord | T | no |  | domain, other |
| src/domain/foodSurplus.js:85,86 | secretsHeldByFoodRecord | foodRecord | T | no |  | domain, other |
| src/domain/foodSurplus.js:99,100 | goodsHeldByFoodRecord | foodRecord | T | no |  | domain, other |
| src/domain/foodways.js:238,239,242 | foodwaysLineOf | activeChains, foodSecurity, foodRecord | T | no |  | domain, other |
| src/domain/foodways.js:319,321,322 | farmedOneFrame | foodSecurity, foodRecord | T | no |  | domain, other |
| src/domain/foodways.js:353,354,356,360 | foodwaysFactsOf | foodSecurity, foodRecord | T | no |  | domain, other |
| src/domain/inferSupplyChains.js:617 | displayTokens | chainNote | T | no |  | domain, other |
| src/domain/institutionRename.js:157,161,168,215,217,229 | handlePath | tradeDependencies, activeChains | C | no |  | domain, other |
| src/domain/magicReliance.js:163 | foodMagicShare | foodSecurity | C | no |  | domain, other |
| src/domain/magicReliance.js:179,182 | magicDependents | activeChains, chainNote | T | no |  | domain, other |
| src/domain/regenerationMode.js:63,67 | snakeCase | activeChains, foodSecurity | C | no |  | domain, other |
| src/domain/seat/seatCircumstances.js:109 | incomeOf | incomeSources | C | no |  | domain, other |
| src/domain/seat/seatCircumstances.js:145 | hunger | foodSecurity | T | no |  | domain, other |
| src/domain/state/deriveSystemState.js:336,347 | deriveResourcePressure | activeChains, canonImports | P | no |  | domain, other |
| src/domain/supplyChainState.js:606,608 | deriveSupplyChainState | chainNote | C | no |  | domain, other |
| src/domain/supplyChainState.js:625,626 | deriveAllSupplyChainStates | activeChains | C | no |  | domain, other |
| src/domain/townMap/townLayoutV2.js:284 | buildTownLayoutV2 | canonExports | C | no |  | domain, other |
| src/domain/traditions/genesis.js:213,214 | fieldRiteRefused | foodSecurity, foodRecord | T | no |  | domain, other |
| src/domain/traditions/traditionDescription.js:195 | powerFloor | incomeSources | C | no |  | domain, other |
| src/domain/traditions/traditionDescription.js:618 | facts | incomeSources | C | no |  | domain, other |
| src/domain/events/affordanceManifest.js:171,172,173 | buildTargetOptions | canonExports, canonImports, transit | C | no |  | events (world edits) |
| src/domain/events/affordanceManifest.js:258 | spareableMonthsOf | foodSecurity | T | no |  | events (world edits) |
| src/domain/events/batch.js:414 | initNamespace | primaryImports, primaryExports | C | no |  | events (world edits) |
| src/domain/events/mutateWorld.js:837,839 | addTradeGood | primaryImports, primaryExports | C | no |  | events (world edits) |
| src/domain/events/mutateWorld.js:887 | removeTradeGood | primaryImports, primaryExports | C | no |  | events (world edits) |
| src/domain/events/mutateWorld.js:1135 | grainLegOrRefusal | foodSecurity | T | no |  | events (world edits) |
| src/domain/events/mutateWorld.js:1151,1154 | withGrainSent | foodSecurity | T | no |  | events (world edits) |
| src/domain/events/registryRerunKeys.js:39,40,41,42,43,56,+8 | (module) | activeChains, foodSecurity | C | no |  | events (world edits) |
| src/domain/events/targetRosters.js:74,75,76 | buildTargetOptions | canonExports, canonImports, transit | C | no |  | events (world edits) |
| src/domain/events/undoEvent.js:61 | (module) | primaryImports, primaryExports | C | no |  | events (world edits) |
| src/domain/display/exportPosture.js:48 | deriveExportPosture | primaryExports | C | no |  | exports (JSON/markdown/foundry) |
| src/domain/facts/goodExported.js:40 | goodExportedOf | canonExports | P | no |  | exports (JSON/markdown/foundry) |
| src/domain/worldPulse/negotiationPicturesExportLeg.js:76,79,80 | negotiationExportLeg | primaryExports, canonExports | C | no |  | exports (JSON/markdown/foundry) |
| src/foundry/journalPages.js:370,374,375,376,393 | economicsPage | activeChains, incomeSources | P (settled) | no | prints income rows and chain print names; the lowercasing is of words, not a match | exports (JSON/markdown/foundry) |
| src/domain/facts/catchStopped.js:54,55 | catchStoppedBySiege | foodSecurity | T | no |  | facts modules |
| src/domain/facts/chainRites.js:26,27 | ritesHoldAChain | activeChains | T | no |  | facts modules |
| src/domain/facts/chainWorking.js:124,126 | chainsWorking | activeChains | T | no |  | facts modules |
| src/domain/facts/chainWorking.js:163,165 | chainModelsResource | activeChains | T | no |  | facts modules |
| src/domain/facts/criminalIncome.js:32,33 | criminalIncomeOf | incomeSources | C | no |  | facts modules |
| src/domain/facts/criminalStructureKey.js:85 | covertCrimeHeld | incomeSources | C | no |  | facts modules |
| src/domain/facts/criminalStructureKey.js:101 | runningCriminalChains | activeChains | T | no |  | facts modules |
| src/domain/facts/crisisKind.js:162,163 | familyActiveIn | foodSecurity, foodRecord | T | no |  | facts modules |
| src/domain/facts/factsOf.js:209,217,223 | hasInstitution | foodSecurity, foodRecord, canonImports, canonExports | C (settled) | no | hands canonImports/canonExports on as facts.imports/exports (its readers are second order, not counted) | facts modules |
| src/domain/facts/famine.js:40,41,43,44,49,50 | famineOf | foodSecurity, foodRecord | T | no |  | facts modules |
| src/domain/facts/fishBoughtIn.js:33 | fishBoughtIn | primaryImports | P | no |  | facts modules |
| src/domain/facts/foodBandShown.js:23,24,26,28 | foodBandShownKey | foodRecord | T | no |  | facts modules |
| src/domain/facts/growsMoreThanEats.js:24,25 | growsMoreThanEatsOf | foodSecurity, foodRecord | T | no |  | facts modules |
| src/domain/facts/houseInputAtHand.js:271,273 | (module) | foodSecurity, foodRecord | T | no |  | facts modules |
| src/domain/facts/houseInputAtHand.js:636 | dependsFromOutside | activeChains | T | no |  | facts modules |
| src/domain/facts/houseInputAtHand.js:664,672 | warIronHookOutsideWar | primaryImports | C | no |  | facts modules |
| src/domain/facts/leadingSourceSpent.js:46,47 | leadingSourceSpentOf | foodSecurity, foodRecord | T | no |  | facts modules |
| src/domain/facts/magicSource.js:99 | magicSourceOf | activeChains | C | no |  | facts modules |
| src/domain/facts/magicSource.js:114 | add | chainNote | C | no |  | facts modules |
| src/domain/facts/magicSupply.js:28,29,30 | magicSupplyOf | tradeDependencies | C | no |  | facts modules |
| src/domain/facts/needNotBroughtIn.js:257 | ownCommodities | foodSecurity, foodRecord | T | no |  | facts modules |
| src/domain/facts/ownPlots.js:32 | ownPlotsOf | foodSecurity, foodRecord | T | no |  | facts modules |
| src/domain/facts/registeredWords.js:409,415 | absent | foodSecurity, foodRecord | T | no |  | facts modules |
| src/domain/facts/sceneSupply.js:30,31 | failedFoodSourceOf | foodSecurity, foodRecord | T | no |  | facts modules |
| src/domain/facts/storesMonths.js:39,40 | foodSecurityOf | foodSecurity | C | no |  | facts modules |
| src/domain/facts/storesMonths.js:53 | storesMonthsOf | foodRecord | T | no |  | facts modules |
| src/domain/facts/storesMonths.js:65,66,68,70 | withStoresMonths | foodSecurity, foodRecord | T | no |  | facts modules |
| src/domain/facts/supplyStory.js:272,273 | groundPicksAtBirth | foodSecurity, foodRecord | T | no |  | facts modules |
| src/domain/facts/supplyStory.js:337 | importsHold | primaryImports | C | no |  | facts modules |
| src/domain/facts/supplyStory.js:396 | sourceStoryOf | activeChains | T | no |  | facts modules |
| src/domain/facts/tradeAtWork.js:204,205 | goodAtWork | canonExports, canonImports | P | no |  | facts modules |
| src/domain/facts/tradeAtWork.js:323,324 | noHerdsHere | foodSecurity, foodRecord | T | no |  | facts modules |
| src/domain/facts/tradeAtWork.js:342,344,345 | houseStoppedBySiege | activeChains, foodSecurity, foodRecord | T | no |  | facts modules |
| src/domain/facts/tradeAtWork.js:378 | impairedUnderSiege | activeChains | T | no |  | facts modules |
| src/domain/facts/tradeAtWork.js:408,409 | warTakesIron | primaryImports | C | no |  | facts modules |
| src/domain/facts/tradeAtWork.js:475,476 | chainCrisisStateShown | foodSecurity, foodRecord | T | no |  | facts modules |
| src/domain/worldPulse/applyWorldPulse.js:89 | applyFoodStockpileOutcomeToSettlement | foodSecurity | C | no |  | living world (worldPulse) |
| src/domain/worldPulse/applyWorldPulse.js:102 | deltaMonths | foodSecurity | C | no |  | living world (worldPulse) |
| src/domain/worldPulse/beliefAxisSubjects.js:245,246,247 | collect | primaryExports, localProduction, primaryImports, necessityImports | C | no |  | living world (worldPulse) |
| src/domain/worldPulse/beliefAxisSubjects.js:284 | scarcityGroundTruth | foodSecurity | T | no |  | living world (worldPulse) |
| src/domain/worldPulse/beliefAxisSubjects.js:306 | conditionsGroundTruth | foodSecurity | C | no |  | living world (worldPulse) |
| src/domain/worldPulse/conquestDoctrineStage.js:201 | ownStoresWord | foodSecurity | T | no |  | living world (worldPulse) |
| src/domain/worldPulse/demographicsPushPull.js:301 | demographicReadings | foodSecurity | T | no |  | living world (worldPulse) |
| src/domain/worldPulse/foodStockpile.js:162 | resolveBlockadeBypassChannel | foodSecurity | C | no |  | living world (worldPulse) |
| src/domain/worldPulse/foodStockpile.js:287,472 | advanceFoodStockpile | foodSecurity | T | no |  | living world (worldPulse) |
| src/domain/worldPulse/generosityKernel.js:280 | storageMonthsOf | foodSecurity | C | no |  | living world (worldPulse) |
| src/domain/worldPulse/generosityUpdates.js:56,66 | applyFoodDeltasToUpdates | foodSecurity | C | no |  | living world (worldPulse) |
| src/domain/worldPulse/magicBufferApply.js:160,161 | bufferStoresMonths | foodSecurity | T | no |  | living world (worldPulse) |
| src/domain/worldPulse/magicBufferApply.js:349,350,358 | drawBufferStores | foodSecurity | C | no |  | living world (worldPulse) |
| src/domain/worldPulse/magicSubstitutionReagents.js:199 | spineChainsOf | activeChains | T | no |  | living world (worldPulse) |
| src/domain/worldPulse/magicSubstitutionReagents.js:251 | reagentExportsOf | canonExports | C | no |  | living world (worldPulse) |
| src/domain/worldPulse/migrationKernel.js:282 | originTolerance | foodSecurity | C | no |  | living world (worldPulse) |
| src/domain/worldPulse/militaryStrength.js:225,229,244 | push | primaryExports, primaryImports, foodSecurity | C | no |  | living world (worldPulse) |
| src/domain/worldPulse/occupation.js:1511 | marginFor | foodSecurity | C | no |  | living world (worldPulse) |
| src/domain/worldPulse/peaceTermsAppraisal.js:114,115 | loserExports | primaryExports | P | no |  | living world (worldPulse) |
| src/domain/worldPulse/pressureModel.js:200 | deriveSettlementPressures | foodSecurity | P | no |  | living world (worldPulse) |
| src/domain/worldPulse/resourceDynamicsKernel.js:540,541,577,578,664 | reconcileProductionAfterResourceChange | activeChains, localProduction, primaryExports | C | no |  | living world (worldPulse) |
| src/domain/worldPulse/resourceDynamicsKernel.js:677,678,679 | overlaps | activeChains, primaryExports, localProduction | C | no |  | living world (worldPulse) |
| src/domain/worldPulse/stressorGates.js:348 | isEntrepot | activeChains | T | no |  | living world (worldPulse) |
| src/domain/worldPulse/stressorGates.js:371,372 | magicDependenceSignals | activeChains, chainNote | T | no |  | living world (worldPulse) |
| src/domain/worldPulse/supplyCompleteness.js:168 | supplyCompleteness | primaryExports | C | no |  | living world (worldPulse) |
| src/domain/worldPulse/supplyKernel.js:121 | resolveConsumingInstitution | activeChains | T | no |  | living world (worldPulse) |
| src/domain/worldPulse/tierResourceDynamics.js:456,457 | resourceEconomicRole | canonExports, canonImports | P | no |  | living world (worldPulse) |
| src/domain/worldPulse/treasury.js:879 | taxFormShares | incomeSources | C | no |  | living world (worldPulse) |
| src/domain/worldPulse/treatyTransfer.js:67 | monthsOf | foodSecurity | C | no |  | living world (worldPulse) |
| src/domain/worldPulse/treatyTransfer.js:111,112 | computeTreatyGrainDraw | foodSecurity | C | no |  | living world (worldPulse) |
| src/domain/worldPulse/treatyTransfer.js:169,170 | drawStreamInstallment | foodSecurity | C | no |  | living world (worldPulse) |
| src/domain/worldPulse/urbanFabricKernel.js:389,421 | depositRatesFor | incomeSources, foodSecurity | T | no |  | living world (worldPulse) |
| src/domain/worldPulse/warCoalitionSettlement.js:364 | hasRealGranary | foodSecurity | C | no |  | living world (worldPulse) |
| src/domain/worldPulse/warCoalitionSettlement.js:634 | reimbursementCapacity | foodSecurity | C | no |  | living world (worldPulse) |
| src/domain/worldPulse/warCosts.js:356,498 | readWarHomeFront | foodSecurity | P | no |  | living world (worldPulse) |
| src/domain/worldPulse/warDeployment.js:853,855 | qualityMultFor | foodSecurity | C | no |  | living world (worldPulse) |
| src/domain/worldPulse/warHomeCosts.js:417,419 | applyHomeWarCosts | foodSecurity | C | no |  | living world (worldPulse) |
| src/lib/generationTelemetry.js:135 | generationFingerprint | activeChains | C | no |  | other (lib, store, kernel) |
| src/lib/structuralFingerprint.js:221,222,244,245,246 | extractSettlementFingerprint | primaryExports, primaryImports, foodSecurity | C | no |  | other (lib, store, kernel) |
| src/generators/defenseGenerator.js:180 | chainsOf | activeChains | T | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/defenseGenerator.js:286 | computeDefenseScores | foodSecurity | C | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/defenseGenerator.js:660 | generateDefenseProfile | foodSecurity | C | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/demandProfile.js:146,156 | computeDemandImports | activeChains | T | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/factionDynamics.js:131 | computePublicLegitimacy | foodSecurity | T | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/foodGenerator.js:135,136,371,392 | generateFoodSecurity | activeChains, chainNote, foodRecord | T | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/foodGenerator.js:441,459,470 | _terrainStructural | activeChains, chainNote, foodRecord | T | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/generationReceiptJudgments.js:283,284,285,291 | conservationFindings | incomeSources | P | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/historyGenerator.js:164,165 | govType | primaryExports, incomeSources | C | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/historyGenerator.js:453 | buildHistoricalEvent | incomeSources | P | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/legacyGenerator.js:268 | deriveLegacyAnnotations | foodSecurity | T | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/narrative/arrivalScene.js:342,343 | agreeingLine | primaryExports, incomeSources | P | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/narrativeGenerator.js:185 | genSettSummary | foodSecurity, foodRecord | T | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/narrativeGenerator.js:532 | hasInst | primaryExports, foodSecurity, foodRecord | P (settled) | no | the regex reads institution names; foodRecord is handed on | other generators (prose, npc, neighbour, history, power) |
| src/generators/narrativeText.js:93,95 | famineFoodIsPower | foodRecord | T | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/narrativeText.js:118,120 | under_siege | foodRecord | T | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/narrativeText.js:124,126,128 | famine | foodRecord | T | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/narrativeText.js:282 | wartime | foodRecord | T | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/neighbourGenerator.js:128,129,132,175,176,177 | extractNeighbourProfile | primaryExports, primaryImports, activeChains | C | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/npcGenerator.js:350,354 | SIEGE_GOALS | foodRecord | T | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/npcGenerator.js:607 | generateCrimeLevel | foodRecord | T | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/npcGenerator.js:610,612,613 | secretKeyOf | foodSecurity, foodRecord | T | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/npcStructure.js:47 | getPrimaryCondition | foodSecurity | T | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/people/goals.js:327 | famKey | necessityImports | C | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/power/governanceLabelRoster.js:41 | noGrazingQuarrelOfBirth | foodSecurity, foodRecord | T | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/power/rulingStructure.js:691 | chooseGoverning | foodSecurity, foodRecord | T | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/resourceGenerator.js:248,251 | evaluateInstitutions | activeChains | C | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/resourceGenerator.js:482 | supplyOfInput | primaryImports | C | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/safetyLineTruth.js:38,39 | hungerIn | foodSecurity, foodRecord | T | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/safetyLineTruth.js:140 | patrolTruth | tradeDependencies | T (settled) | no | tradeDependencies' severity and impact text, not the resource label | other generators (prose, npc, neighbour, history, power) |
| src/generators/safetyLineTruth.js:364 | settleTheocraticFlag | incomeSources | C | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/safetyProfile.js:821 | settleCrimeLinesOnly | activeChains | C | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/steps/assembleSettlement.js:525 | withGuardPaidFromDefence | tradeDependencies | C | no |  | other generators (prose, npc, neighbour, history, power) |
| src/generators/steps/resolveStress.js:90 | stampForcedStress | foodSecurity | C | no |  | other generators (prose, npc, neighbour, history, power) |
| src/components/compendium/SupplyChainsManager.jsx:141,172 | reject | primaryExports | P | no |  | pages and components |
| src/components/dossier/EngineSections.jsx:87 | EconomicsGranarySection | foodSecurity | P | no |  | pages and components |
| src/components/new/dailyLifeLogic.js:87,89 | extractSettlementContext | activeChains, incomeSources | T | no |  | pages and components |
| src/components/new/generalDeskRead.js:255,294,296 | generalDeskLines | foodSecurity, activeChains, primaryImports | T | no |  | pages and components |
| src/components/new/SupplyChainsPanel.jsx:156 | chainFlowFacts | chainNote | T | no |  | pages and components |
| src/components/new/tabHelpers.js:79,88,99 | computeChainDepthMap | activeChains | T | no |  | pages and components |
| src/components/new/tabs/DailyLifeTab.jsx:121 | DailyLifeTab | foodSecurity, foodRecord | T | no |  | pages and components |
| src/components/new/tabs/DailyLifeTab.jsx:241 | withRecordSurplus | foodSecurity, foodRecord | T | no |  | pages and components |
| src/components/new/tabs/EconomicsTab.jsx:49 | (module) | foodSecurity | C | no |  | pages and components |
| src/components/new/tabs/EconomicsTab.jsx:107,119,128,193,215,216,+4 | EconomicFlowsSection | incomeSources, chainNote | T | no |  | pages and components |
| src/components/new/tabs/EconomicsTab.jsx:788,792 | foodSentence | foodSecurity, foodRecord | T | no |  | pages and components |
| src/components/new/tabs/MagicTab.jsx:202 | MagicTab | activeChains | T | no |  | pages and components |
| src/components/new/tabs/OverviewTab.jsx:441,460 | OverviewTab | foodSecurity | T | no |  | pages and components |
| src/components/new/tabs/ServicesTab.jsx:79 | serviceChainDepthMap | activeChains | T | no |  | pages and components |
| src/components/new/tabs/SubstrateTab.jsx:170 | SubstrateTab | foodSecurity, foodRecord | T | no |  | pages and components |
| src/components/organic/proving/EconomicsLedger.jsx:75 | (module) | foodSecurity | C | no |  | pages and components |
| src/components/organic/proving/EconomicsLedger.jsx:187,208,211,212 | LedgerFlows | activeChains, incomeSources, chainNote | T | no |  | pages and components |
| src/components/organic/proving/EconomicsLedger.jsx:298,301,331 | EconomicsLedger | incomeSources, activeChains | P (settled) | no | prints income rows and chain cards (the trade lists come through tradeListsAsPrinted) | pages and components |
| src/components/organic/proving/economicsView.js:101,105 | foodSentenceOf | foodSecurity, foodRecord | T | no |  | pages and components |
| src/components/organic/proving/economicsView.js:131,132,144 | flowFiltersOf | incomeSources, chainNote | T | no |  | pages and components |
| src/components/organic/proving/economicsView.js:162 | shadowOf | activeChains | C | no |  | pages and components |
| src/components/organic/proving/economicsView.js:232 | economicsViewOf | foodSecurity, foodRecord | T | no |  | pages and components |
| src/components/session/SessionMode.jsx:347 | SessionMode | foodSecurity | T | no |  | pages and components |
| src/components/settlement/eventComposer/EventComposerSecondaryFields.jsx:53 | EventComposerSecondaryFields | (mark text) | P (settled) | no | help text that names the mark; reads no record | pages and components |
| src/pdf/lib/headlines.js:250 | economicsHeadline | primaryExports | P (settled) | no | prints the first shown export, mark struck, lowercased | printed forms and PDF |
| src/pdf/lib/viewModel.js:406,415,416 | overviewSlice | foodSecurity, primaryExports, primaryImports | C | no |  | printed forms and PDF |
| src/pdf/lib/viewModel.js:613 | viabilitySlice | activeChains | C | no |  | printed forms and PDF |
| src/pdf/lib/viewModelBodySlices.js:55,80,81,87,88,89,+1 | economicsSlice | activeChains, incomeSources, primaryImports, primaryExports, localProduction, tradeDependencies, necessityImports | C (settled) | no | copies the lists into the PDF's view model; the matching is tradeListDisplay's | printed forms and PDF |
| src/pdf/lib/viewModelBodySlices.js:113,139 | foodBalance | foodSecurity, activeChains | T | no |  | printed forms and PDF |
| src/pdf/lib/viewModelBodySlices.js:210,211 | defenseSlice | foodSecurity | C | no |  | printed forms and PDF |
| src/pdf/lib/viewModelBodySlices.js:292 | servicesSlice | activeChains | C | no |  | printed forms and PDF |
| src/pdf/primitives/StateProse.jsx:96 | (module) | foodSecurity | C | no |  | printed forms and PDF |
| src/pdf/sections/EconomicsTrade.jsx:68 | EconomicsTrade | activeChains | T | no |  | printed forms and PDF |
| src/pdf/sections/EconomicsTrade.jsx:106,107,111,116,191,194,+3 | outsShown | incomeSources, activeChains, necessityImports, tradeDependencies | P (settled) | no | necessityImports read as a flag for a tag; income rows printed | printed forms and PDF |
| src/pdf/sections/ResourcesProduction.jsx:59 | ResourcesProduction | primaryImports | P | no |  | printed forms and PDF |
| src/pdf/sections/Services.jsx:91,138,142,144 | Services | activeChains | T | no |  | printed forms and PDF |
| src/pdf/sections/Services.jsx:281 | ChainCard | chainNote | T | no |  | printed forms and PDF |
| src/domain/region/deriveRegionalState.js:174,176 | exportLabels | primaryExports, transit | C | no |  | region trade |
| src/domain/region/deriveRegionalState.js:184,186 | importLabels | primaryImports, necessityImports | C | no |  | region trade |
| src/domain/region/deriveRegionalState.js:197 | localProductionLabels | localProduction | P | no |  | region trade |
| src/domain/region/deriveRegionalState.js:348,349 | diffChains | activeChains | T | no |  | region trade |
| src/domain/region/deriveRegionalState.js:569 | deriveLocalDelta | localProduction | C | no |  | region trade |
