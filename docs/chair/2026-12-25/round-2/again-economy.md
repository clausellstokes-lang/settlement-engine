# Round 2: Met again, and wider: for lane/slips-economy-2026-12-25

Each class: the rule that failed, where, its members, how it was seen, the cure that was proposed, and the chair's word. How to work: ORDER.md beside this file.

## 1. A sentence says the work needs no trade because one of its two goods is local (must)

- Rule: 'Does not depend on the trade route' and 'local coal fires the forges' may stand only where every good the work needs is had here and nothing of it is marked short.
- Where: src/generators/economy/economicState.js about 455-470 (Iron & Metalwork, chosen by ore or coal nearby); texts src/domain/display/incomeOrdinaryLines.js:20 LOCAL_COAL_LINE and :24 LOCAL_ORE_LINE; declared only as 'institution: smith' in incomeLineSiblings.js.
- Members:
  - incomeOrdinaryLines.js:24 'Local ore feeds the smithy, so metalwork here does not depend on the trade route.' ({settlement}: smelter trade dependent, charcoal imported; {settlement}: 'Short of coal.' before it)
  - incomeOrdinaryLines.js:20 'Local coal fires the forges, but the iron is bought in' ({settlement}: 'Short of charcoal and iron.' before it, and no mine digs the coal)
  - incomeLineSiblings.js:59 'Local flocks give the wool. Weavers and fullers here turn it into cloth that sells across the region.' (dye and fulling needs not asked)
  - incomeLineSiblings.js:86 'Local forest is managed so that it can be felled every year, and the logs are cut into planks here.'
  - incomeLineSiblings.js:74 'Local quarry provides dressed stone to builders nearby, and the income is steady.'
  - incomeLineSiblings.js:62 'Much of the salt fish goes to other settlements' (salt not asked)
  - Changes that can bring it: route cut, coal or charcoal taken from the imports, siege, a mine removed
- Seen (how two pages stood beside each other):
  - "Local ore feeds the smithy, so metalwork here does not depend on the trade route." (economics (income: Iron and metalwork)), beside "Smelter Trade dependent" (institutions ("Charcoal furnaces reduce raw ore to refined metal, and the smithy buys the ...)
  - "Short of coal. Local ore feeds the smithy, so metalwork here does not depend on the trade route." (economics), beside "Blacksmiths Short of coal. A number of smiths, work divided by trade." (institutions)
  - "Short of charcoal and iron. Local coal fires the forges, but the iron is bought in, so the work depends on the trade route." (economics (Iron and metalwork)), beside "Short of charcoal and iron: the blacksmiths." (resources (which also lists "Coal or peat deposits" as available and "Coal" as a raw ...)
- Seen after: a siege taken away; the road cut; a plagued land and a monster crisis laid.
- Cure proposed: Let the two lines ask 'iron at hand' and 'fuel at hand' from the goods account; with a second good short or bought, print METAL_WORKED_LINE. Coal counts as local only where a mine digs it.
- THE CHAIR'S WORD: Asked of the goods account: iron at hand and fuel at hand. The other rows of the table ask for their second good in the same way.

## 2. A scene, a saying or a hook shows the smith at work with no iron in the town (must)

- Rule: A line that shows a trade at work must ask that it is at work today, not that its house stands; a line on a dear ware must ask that some of it still comes.
- Where: src/data/arrivalProse.js:106 needs only 'institution: smith'; src/data/dailyLife/childWarnings.js:122 the same; src/domain/display/priceLines.js:63,67 opens on 'dear: bar_iron', which is also true of a ware that has stopped coming.
- Members:
  - arrivalProse.js:106 'A smith tests a new blade against a post, frowns, and sends it back to the fire.'
  - arrivalProse.js:105 'Every forge you pass is making something meant for a war, and the army takes all of it.'
  - dailyLife/childWarnings.js:122 'Children are kept back from the forge and its sparks'
  - dailyLife/dawnWork.js:92 'The smiths light their fires before sunrise.'
  - dailyLife/dawnWork.js:93 'The forges are lit before sunrise, and the first hammering is heard as it grows light.'
  - dailyLife/dawnWork.js:116 'The bakers light their ovens first, then the smiths their forges.'
  - dailyLife/dawnWork.js:118 'Most mornings the first thing you hear is hammering from the forge.'
  - arrivalProse.js:117 'A mill wheel is turning close by, and there is flour dust in the air.' (needs the mill, shuts out hunger only)
  - arrivalProse.js:124 'The whole place smells of the ovens, and the doorsteps are white with flour.' (bakers stopped for lack of fuel)
  - priceLines.js:63 'Iron costs more than usual since a new toll was set on the iron road.'
  - priceLines.js:67 its twin with 'Nobody will say who set it'
  - priceLines.js:55 'Iron costs at least double this season, and tools are being mended with scrap.'
- Seen (how two pages stood beside each other):
  - "A smith tests a new blade against a post, frowns, and sends it back to the fire." (overview (Arrival scene)), beside "Stopped for lack of iron. Several smiths, each with a skill of their own." (institutions (Blacksmiths))
  - "Iron costs more than usual since a new toll was set on the iron road. People blame whoever set it, and the tools still need mending." (plot_hooks (Strategic resource)), beside "Stopped for lack of iron: the blacksmiths." (resources (Gaps and opportunities))
  - "Iron costs at least double this season, and tools are being mended with scrap. Work slows, and people are starting to complain." (plot_hooks, the line that took the place of a true one the moment iron was taken off the imports), beside "Horseshoeing (stopped), Repairs (stopped), Tool manufacture (stopped)" (institutions (Blacksmiths))
- Seen after: an import of food and a mill taken off; an import of iron taken off.
- Cure proposed: Give the smith's lines 'trade at work: ironwork' (the word exists, tradeAtWork.js) with the cold-forge twin, the baker's and miller's lines the like; let 'dear' refuse a ware whose houses are marked stopped for it.
- THE CHAIR'S WORD: By the word that exists (src/domain/display/tradeAtWork.js), for the smith, the miller and the baker alike. A dear ware whose houses have stopped for want of it is not dear: it is not there.

## 3. A chain stopped by the siege while the services in it go on (must)

- Rule: A chain's card may say 'stopped' only where every service it yields is stopped; it takes the mark from the same rows the Services page prints.
- Where: src/domain/display/chainUnderCrisis.js :: chainCrisisKind and kindOfHouses: with the card impaired and no house or named service marked it falls through to the crisis's bare kind (takenBy, or crises[0]), which prints 'Stopped by the siege.'
- Members:
  - {settlement}: 'Faith and worship Stopped by the siege. Normally yields: Religious services' beside Religious services, Life ceremonies and Priest hire unmarked
  - the last line of chainCrisisKind, return crises[0]: any chain impaired for another reason under any crisis
  - law and governance, medical services, education chains under a siege or plague
  - class 8 of round-1/economy.md is the opposite case (the mildest mark of all)
- Seen (how two pages stood beside each other):
  - "Faith and worship Stopped by the siege." (economics), beside "Religious services Several congregations, each with a house of its own. Houses of worship" (services)
- Seen after: a siege laid.
- Cure proposed: Never return a bare crisis from the fall-through: without a marked house or service the card keeps 'running', or takes 'short of paper' as the monastery does.
- THE CHAIR'S WORD: Never a bare crisis. A chain in which nothing stopped keeps running, and its card says so.

## 4. A spent ground, and all that lives on it still running at the usual price (should)

- Rule: Where a ground is worked out, the chain, the house and the service that live on it must say so, or be fed from elsewhere in the words.
- Where: src/generators/computeActiveChains.js: primaryCondition 'depleted' makes the chain runnable and its status 'running' where the house can be fed, and the card prints the ground's own name (domain/display/printedNames.js:41 'Floodplain agriculture'); common grazing has no ware in the goods account (supplyRecipes.js), so its price never moves.
- Members:
  - {settlement}: 'Floodplain agriculture Running' over 'fertile floodplain' worked out
  - {settlement}: 'Grazing on the common for a traveller's beasts' at the usual price, 'Livestock and dairy Running', grazing depleted
  - {settlement}: textiles, animal husbandry, leather goods, fortification all resourceCondition 'depleted' and 'running'
  - Grain fields, managed forest, river fish, fishing grounds, stone quarry, iron and coal chains when depleted
  - Services bound to a ground and to no ware: grazing, peat and firewood cutting, fishing rights, hunting leave
- Seen (how two pages stood beside each other):
  - "Floodplain agriculture Running" (economics (supply chains; Outputs: Agricultural produce)), beside "It has worked out its fertile floodplain. There will be more in time if nothing is taken; until then the town buys what it used to take, or goes without." (resources (also "Depleted: ... Fertile floodplain", and the import "Grain and produce ...)
  - "Grazing on the common for a traveller's beasts, for a small fee. Common grazing land Price: usual" (services (Pasturage)), beside "Depleted: Open grazing land" (resources)
- Seen after: another ruler chosen; a resource worked out.
- Cure proposed: A chain on a depleted ground with no substitute prints 'impaired' (its ground gives little), and a service on a ground reads that ground's state.
- THE CHAIR'S WORD: One cure with the spent ground of the chair's last message to you. r2-trade has the goods that are made and sold from it.

## 5. A lack that is none: ore under the town called short, and meat only a butcher can give (should)

- Rule: The account must count a ware as had where the place plainly has it: iron ore on the ground that feeds the smithy, meat from the herds the town eats and sells.
- Where: src/domain/supply/goodsTownInputs.js:466-481: a dug ground gives its ware only where a mine stands (land 0 for iron_ore), while line 466 lets the same ground feed bar_iron at the smithy, so the ore is 'short' and becomes the root that priceReasons.js names; meat is made only by a butcher (land 0), though livestock is made 4 and sold 3.7.
- Members:
  - {settlement}: Horseshoeing and Repairs 'a quarter more. Short of iron ore.' beside 'Iron ore deposits' available and Iron produced locally
  - {settlement}: gemstones and coal by the same sum (land 0, double)
  - {settlement}: Inns 'double. Short of meat.' beside exported live sheep and a table fed by meat from the herds
  - {settlement}: coal deposits available, 'Short of charcoal'
  - The other dug grounds with no mine: stone quarry, precious metals, salt flats, desert salt, glass sand
  - Fish where a fishing ground lies and no fisher's house stands; game without a hunter's house
- Seen (how two pages stood beside each other):
  - "Price: a quarter more. Short of iron ore." (services), beside "Iron ore deposits" (resources)
  - "Hot meals and drink of most kinds, in more than one place. Inns Price: double. Short of meat." (services), beside "People here live on porridge and bread of the local grain and meat and milk from the herds." (economics (exports: Live sheep; produced locally: Livestock, Dairy; imports: Meat))
- Seen after: the road cut; a plagued land and a monster crisis laid.
- Cure proposed: Where a smith smelts the ground's ore, count that ore as had; name the root as the ware the house itself asks for. Let households with herds slaughter for the inns: meat from livestock at a home share where no butcher stands.
- THE CHAIR'S WORD: As in round 1: the mark itself is put right where the place plainly has the ware. Nothing else moves and no row is new.

## 6. Brewing stands and falls with one ground, and the brewery's words do not (should)

- Rule: A chain whose raw good may be bought or grown elsewhere must be opened by the good being had, not by one named ground.
- Where: src/data/supplyChainData.js:203-214 brewing (resource Grain fields; substitutes floodplain, date palms), tested in src/generators/computeActiveChains.js by runnable: with none of the three the chain is dropped, though the food record says that most of the food is grown here and the brewery stands.
- Members:
  - {settlement}: Brewery 'Brews ale and beer on a commercial scale for the taverns and for sale across the region', no brewing chain, no ale made or sold
  - grain chain and milling when grain_fields is taken away
  - textiles when the grazing is taken away but wool is imported
  - leather, candles, smelting, glass, dyeing: any non-entrepot chain whose house stands on a bought good
  - Changes: any ground removed, terrain changed
- Seen (how two pages stood beside each other):
  - "Brews ale and beer on a commercial scale for the taverns and for sale across the region. It uses a great deal of grain and employs many people." (institutions (Brewery)), beside "Record: the chain 'Brewing & Malting' (outputs Ale, Beer) ran before the change on date_palms and is gone after it. 'Ale (barrel)' and 'Beer (barrel)' are gone from localProduction, and the page's lists 'Produced locally' and 'Exports' have no ale or beer." (economics (Produced locally, Exports, Supply chains) and the record)
- Seen after: a desert city moved to a river.
- Cure proposed: Let runnable also hold where a live house of the chain has its raw good in the goods account (made, grown or brought).
- THE CHAIR'S WORD: No new chain at a birth. After a change the chain stays while its house stands and has its raw good; where it has none, or where a birth comes out so, the house takes its plain line, which sells nothing across the region.

## 7. A chain carries the word Export for a good the place does not sell (should)

- Rule: The word Export on a chain or service must mean that something of it stands on the printed export list.
- Where: src/components/new/SupplyChainsPanel.jsx:164 (chain.exportable && !chain.entrepot) and src/components/new/tabs/EconomicsTab.jsx:252 (svc.exportable); the flags come from the catalogue (src/generators/computeActiveChains.js:1159-1210), while the list is cut by the goods account and tradeListDisplay.js.
- Members:
  - {settlement}: Alchemical trade 'Export', no remedy or reagent among the exports
  - {settlement}: Religious revenue 'Export'
  - every chain with exportable true whose outputs the place eats up: Brewing & Malting, textiles, leather goods, timber, smelting
  - service rows: legal services, financial services, spellcasting, military services
  - class 14 of round-1/economy.md is its neighbour ('export potential')
- Seen (how two pages stood beside each other):
  - "Alchemical trade Short of herbs and sulphurExport" (economics (Supply chains)), beside "Exports Boots Clothing Hops Raw hides Tallow" (economics (Trade profile))
- Seen after: the road cut.
- Cure proposed: Print the chip only where exportsAsPrinted names one of the chain's outputs.
- THE CHAIR'S WORD: Only the word on the chip.

## 8. Wooden ware at double for want of iron, and furniture at the usual price (should)

- Rule: Class 4 of round-1/economy.md, met again after an import was taken off: a price's reason names the wrong lack.
- Where: src/domain/supply/servicePrices.js, src/data/serviceInputs.js (SERVICE_SHARES and the wares a service is counted by), src/domain/supply/goodsAccount.js pushesOfWare.
- Members:
  - 'Spoons, bowls, handles, and toys.' at double, 'Short of iron.', by a woodcarver whose own house has no mark, beside the carpenters' 'Tables, chairs, chests, beds, and cabinets' at the usual price: spoons and bowls are of wood
  - the other services that are counted by a ware of another trade, or by 'metal goods' where the ware is of wood, clay or cloth (read the whole table)
- Seen (how two pages stood beside each other):
  - "Spoons, bowls, handles, and toys. Price: double. Short of iron." (services), beside "Tables, chairs, chests, beds, and cabinets for homes and businesses. Price: usual" (services)
- Seen after: an import of iron taken off.
- Cure proposed: As in round-1: the woodcarver's row gets its own share, so that wooden ware is priced by wood.
- THE CHAIR'S WORD: With your cure of class 4 of round-1, and its sweep after an import is taken off. Prices of services that ask no wood, clay or cloth stay as they are.

## 9. The chain of the crossroads toll said to feed the transit trade (should)

- Rule: Class 12 of round-1/economy.md, met again: a chain is told to feed an income by the first word of its name.
- Where: src/domain/display/economicsCrisisMarks.js :: incomeShareOfChain
- Members:
  - 'Crossroads toll ... Contributes to Transit trade' beside an income 'Toll revenue' of its own
- Seen (how two pages stood beside each other):
  - "Crossroads toll: Contributes to Transit trade" (economics (supply chains)), beside "Toll revenue" with a share of its own (economics (Income sources))
- Seen after: a birth brings it.
- Cure proposed: As in round-1: the declared table instead of the first word.
- THE CHAIR'S WORD: As in round-1. No row, no line.
