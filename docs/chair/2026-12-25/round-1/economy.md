# Round 1: Goods, marks, prices, chains and services

Each class: the rule that failed, where, its members, the cure that was proposed, and the chair's word. How to work: ORDER.md beside this file.

## 1. A deposit shown on the ground because a house stands (must)

- Rule: The resource page adds a ground as 'Available' because a mine stands, while the viability page and the price lines read the record, which has no ore.
- Where: domain/display/resourcesSaid.js resourcesByState, through domain/facts/houseInputAtHand.js impliedGroundsOnPage (982), against domain/display/dossierViewModel.js:311-317
- Members:
  - domain/display/dossierViewModel.js:313 'DG1 {town} can stand, but only while {goods} keep arriving'
  - dossierViewModel.js:314 'DG2 Some of {town}'s trades run on {goods} brought in from elsewhere; if that supply stopped, they would stop with it.'
  - dossierViewModel.js:315 'DG3 {town} works well enough, as long as nobody cuts it off from the {goods} it buys in.'
  - domain/display/priceLines.js:37-38 'The iron carts are three weeks late ... Broken tools stay broken.'
  - every other ground impliedGroundsOnPage lays on (stone quarry, precious metals, coal, clay): the same page says 'Available' while Imports names the ware
- Cure proposed: In impliedGroundsOnPage, do not lay on a ground whose ware the import list names, or whose house carries a stored 'bought' mark; the page then reads the record as the others do.

## 2. A house that digs its own goods, given a workshop's words, or speaking of a ground that is spent (should)

- Rule: Sayings, descriptions and presentations are picked by the house's kind or by 'short of a good', and do not ask whether the house itself digs that good or whether its ground is worked out.
- Where: data/voices/saidLines.js:160-166 (SAID.inst.any-short, no cardNot); data/institutionDescVariants.js:518-519; data/people/titleSecretsPresentations.js:852-866 (the quarry master)
- Members:
  - data/voices/saidLines.js:164 "If the {good} doesn't come soon, people will be let go."
  - data/voices/saidLines.js any-short.7 (about 170) "It's all late, and people have been very good about it."
  - data/voices/saidLines.js any-short.5 (about 155) 'A neighbour let us have some of their {good}.'
  - data/institutionDescVariants.js:518 'A stone quarry ... worked whenever good stone can be had.'
  - data/institutionDescVariants.js:519 'Yards for dressing stone stand beside the quarry face, at work whenever good stone can be had.'
  - data/institutionDescVariants.js:514 'A mine of shafts and adits ... worked whenever ore can be had.'
  - data/institutionDescVariants.js:515 'worked whenever ore can be had.'
  - data/people/titleSecretsPresentations.js:861 'Sells by the block and the cart, from what the quarry still gives'
  - data/people/titleSecretsPresentations.js:864 'Watches the quarry face and the workers more than the visitor.'
  - data/people/titleSecretsPresentations.js:1017 (the mine captain, same shape)
  - Counterline: data/dossierStateProse/economy.generated.js:6585 and 6611 'There is nothing left to sell from the {resource} at {settlement}.'
- Cure proposed: Give the any-short lines that speak of a delivery the mark they already have a word for (cardNot: 'digs or grows its own'), and read a 'ground spent' atom before a quarry's or mine's 'still gives' and 'whenever it can be had' lines.

## 3. Goods sold straight off the ground that no one here gathers (should)

- Rule: An export is taken from the trade goods of a nearby ground without asking for a house or trade that works it; the leaf that strikes idle grounds knows only what is dug.
- Where: data/resourceData.js:250 (mineral springs tradeGoods); struck only for DUG_GROUNDS in domain/supply/settleTradeLists.js idleWares; then data/npcStructureVariants.js:73 'Heads the leading house in a trade that sends {export} out of the place.'
- Members:
  - data/resourceData. elsewhere too
  - data/resourceData.js:240 'Recovered artefacts', 'Rare texts' (the settlement's exports)
  - data/resourceData.js:143 'Sacred wood', 'Ritual components' (the settlement, the settlement, the settlement, Atruolu)
  - data/resourceData.js:372 'Mineral salts', 'Alum', 'Sulfur'
  - data/resourceData.js:317 'Raw sand', 'Glass blanks'
  - data/resourceData.js:361 'Hewn timber', 'Pine planks'
  - data/resourceData.js:339 'Draft camels', 'Camel leather', 'Camel wool'
  - data/npcStructureVariants.js:73 puts any of these in the mouth of a leading house, a banker's included
- Cure proposed: Make idleWares ask one house of its trade for the waters too (bathhouse, spa, hospital, monastery), and let {export} in npcStructureVariants.js:73 take only an export a house of the roster makes.

## 4. A price's reason names the wrong lack (must)

- Rule: The price account gives its reason by a fixed fall-back: 'makers' for any ware that has inputs, 'much' for what is made above the wish, and a noun for the kind of service. It does not ask whether a maker stands, whether the raw good is bought or spent, or how many houses there are.
- Where: domain/supply/goodsAccount.js:336 pushesOfWare; domain/supply/servicePrices.js:184 and 232 ('few' or 'many'); domain/display/priceReasons.js:19-34 KIND_NOUNS and CAUSES; data/serviceInputs.js SERVICE_SHARES (made_to_order and building take one group share)
- Members:
  - priceReasons.js CAUSES.makers 'Too few hands to make it': it is said of a service whose house stands (Preserved fish, Arrow production, Military supply, Weapon smithing, Equipment purchase, Alchemical components)
  - priceReasons.js CAUSES.much 'More of it than needed' (meat in Strassee, livestock bought and grazing spent)
  - priceReasons.js CAUSES.little 'Too little meat here' (the settlement, which sells livestock; also on Dungeon clearance)
  - 'Too little sawn timber here' beside Outputs: Milled timber
  - 'Needs iron from outside' on spoons and bowls beside smiths at the usual price
  - KIND_NOUNS passage 'Short of vessels', freight 'Short of carriers' where both are sold abroad
  - KIND_NOUNS scribes 'More scribes than needed' with one scribe; healers, guides and mapmakers likewise
  - KIND_NOUNS rooms 'Short of beds', spells 'Short of spellcasters', building 'builders', law 'notaries'
- Cure proposed: In pushesOfWare, say 'makers' only where no house makes the ware, else name its first input that is short or bought, else plain 'short'. Say 'many:<kind>' only where two or more houses offer it, and give the woodcarver's row its own share.

## 5. One alchemist in a line for a whole quarter (small, a one-off)

- Rule: The small apothecary income line is chosen by the magic level alone and names one house, whatever houses stand.
- Where: generators/economy/incomeLineSiblings.js:54 ALCHEMIST_SUPPLEMENTS_LINE, chosen in generators/economy/economicState.js by magPri < 35
- Cure proposed: Print REMEDIES_LINE ('A small trade in remedies and simple preparations, made here.') unless exactly one alchemist's shop stands; trueIncomeDesc is the place.

## 6. Half-way work judged by a short list of named houses (should)

- Rule: A material counts as 'partly worked' or 'worked only to half-finished goods' by whether houses named in one table stand. Makers outside the table (shipyard, joiners, coopers) do not lift the note, and a ground that nobody works at all still gets it.
- Where: generators/resourceGenerator.js:250-260 (grade) and 437-446 ('worked only to semi-finished goods'); data/resourceChains.js RESOURCE_CHAINS processingInstitutions; domain/facts/halfWayGoods.js:29 HALF_WAY_CARDS (timber: only timber and mountain_timber_harvest); domain/display/validationOnPage.js exploitationForDesk; economyStateProse.js:1318
- Members:
  - domain/display/printedNames.js:125 'Worked here only as far as half-finished goods.' on any chain of RESOURCE_CHAINS
  - 02-village.txt 'Gold/silver bars / Worked here only as far as half-finished goods.' with no smelter and no mine
  - domain/display/validationOnPage.js:449 'Work on the {raw} here stops half-way: no {houses} finishes it.' (gold and silver ore, with nobody at work)
  - economy.generated.js:6389 'The town takes the easy half of this trade and sells the rest of it to whoever will do the hard half.' (names no good, so it reads as whichever entry stands above it; here the camel wool is what is sold)
  - economy.generated.js:6354 '{settlement} sells some of its {resource} raw and leaves the rest of the work to others.'
  - economy.generated.js:6366 '{settlement} sends some of its {resource} out unfinished.'
  - economy.generated.js, the next row (about 6378) 'The {chain} from {resource} to {good} is begun here and not finished, for want of one {institution}.'
  - components/new/tabs/ResourcesTab.jsx:218 'Partially exploited'
- Cure proposed: Add the shipbuilding, boat, cooper and joiner cards to HALF_WAY_CARDS.timber; grade a ground 'unexploited' where no house on the roster wins or works it; and let row 6389 name its {resource}.

## 7. A chain prints every output its table lists, whoever works it (should)

- Rule: A chain's outputs and the local list are taken from the chain's table when one worker stands. They do not ask whether the house that makes each output stands or works.
- Where: generators/computeActiveChains.js:374-402 (outputsRequiringProcessor, outputs.slice (0, 4)) and about 875-895 (the local list); domain/display/tradeListDisplay.js chainOutputsShown; tables in data/supplyChainData.js
- Members:
  - Mining and coinage: 'Precious metals', 'Refined ingots' with only a goldsmith and a mint, both short
  - Textiles and cloth: 'Dyed cloth' with no dyer, against 'no fulling mill or dyers' guild finishes it'
  - the settlement: 'Finished clothing' via Dyer and Fuller, no tailor
  - the settlement: 'Fine textiles' via Dyer and Fuller, no weaver
  - the settlement: Timber via Carpenters, 'Milled timber', no sawmill
  - the settlement: Fuel via Charcoal burner, 'Peat fuel'
  - the settlement: River mill industry via Mills and Sawmill, 'Fulled cloth'
  - the settlement: Grain and bread via Mills, 'Baked goods'
  - the settlement: Luxury goods via Specialized metalworkers, 'Extreme luxury goods'
- Cure proposed: Give each finished output of the chain tables its maker in outputsRequiringProcessor (the field exists), using entryMakingHouses.js, and read the same field for the local list. A house marked stopped or short does not put its ware on 'Produced locally'.

## 8. A chain's mark is the mildest of all its houses, with all their lacks run together (should)

- Rule: A chain runs if any one of its houses works in full, even one that only carries, and its lacks are the union of everything its many-craft houses need for other work.
- Where: domain/display/supplyShown.js housesSay (about 107-124) and workersOf, called by chainLineShown
- Members:
  - Boatbuilding and river transport 'Running' via Bargemen's company, with the only builder 'Short of rope'
  - Bowyer and fletcher 'Short of feathers, glass sand and precious metals' (from the craft guilds)
  - River mill industry 'Running' while its Fulled cloth is 'Short of dyes'
  - the settlement: Grain and bread 'Running' via Mills with output 'Baked goods', and the bakers 'Short of charcoal'
  - Any chain with craft_guilds_30_80, craft_guilds_100_150 or luxury_goods_quarter among its workers (goodsTable.js MANY_CRAFTS)
  - Any chain whose second worker sells or carries: merchant guilds, weekly market, docks
- Cure proposed: In housesSay, count only houses that make one of the chain's printed outputs, and keep of each house's lacks only wares that go into those outputs (settleLineSupply already has that set).

## 9. A house's mark that never reaches the thing it sells (should)

- Rule: A service takes its house's 'Short of' or 'Trade dependent' only if its row or its house is declared to depend on an input in a hand-kept table. Dyers, printers, scribes, ropemakers and bowyers are not declared, so the card is marked and its ware is not.
- Where: domain/display/crisisStoppedRow.js:788-803 supplyOfRow; data/crisisDependence.js SERVICE_DEPENDENCE (366 'Dyed cloth': NONE, 438 'Fulled cloth': NONE) and HOUSE_DEPENDENCE (INPUT rows 1038-1310). For the fuller short of dyes: data/serviceKinds.js:489-490, both cloths { ware: 'finished_cloth' }, whose inputs in goodsTable.js include dyes
- Members:
  - data/crisisDependence.js:366 'Dyed cloth': NONE
  - data/crisisDependence.js:438 'Fulled cloth': NONE
  - 'Document printing': NONE
  - 'Arrow production': NONE
  - 'Barge construction': NONE (River boatyard short of rope)
  - 'Cloth production': NONE
  - 'Spell scrolls' and 'Document writing' of the scroll scribe
  - 'Rope (standard)' and 'Cordage (specialty)' of the ropemaker
  - 'Beeswax candles' and 'Soap' of the chandler
  - houses without an INPUT row: dyer, printing house, scroll scribe, chandler, ropemaker, bowyers and fletchers, river boatyard, cartographer
  - The smelter part of 75 is by design: 'Trade dependent' is said only where an import names the ware (supplyLack.js storedLackSaid), and nothing on the page denies it
- Cure proposed: Where a settlement has the goods account, let supplyOfRow pass on the house's stored mark to every service whose ware is made of the lacking ware (serviceKinds already gives each its ware). Give 'Fulled cloth' the ware 'cloth', so that dyes are the dyer's lack alone.

## 10. A ware filed under the first house that lists it, while its own house stands with none (should)

- Rule: Services are rolled house by house in roster order, and a name once taken is skipped for every later house, so the potter takes the brick and the garrison takes the hired swords from the houses that live by them.
- Where: generators/services/serviceRollMaterialization.js:237-338 (the 'seen' set); double entries in data/institutionServices.js:391 and 395, and 211, 965 and 1114
- Members:
  - data/institutionServices.js:391 Potter 'Fired brick' against 395 Brickmaker 'Fired brick'
  - data/institutionServices.js:211 Garrison 'Mercenary hire' against 965 and 1114, the companies' own 'Mercenary hire'
  - Chandler 'Rope' beside Ropemaker 'Rope (standard)': one ware, two entries
  - any other name that two houses of institutionServices.js share: whichever is drawn first keeps it
- Cure proposed: Where two houses offer one name, let the house entryMakingHouses.js names as its maker take it (the brickmaker for brick, the mercenary company for hire) before the roster's order decides.

## 11. A charity with a price (small, a one-off)

- Rule: A service is priced by its kind unless the table says nobody pays; care of foundlings is priced like any trade, and its bread share makes it dear.
- Where: data/serviceKinds.js:1036 childcare { priced: true }; share in data/serviceInputs.js:235 { bread: 0.3 }
- Members:
  - data/institutionServices.js:960 'Care for abandoned and orphaned children.' priced where nobody would charge for it
  - data/crisisServices.js:167 and 252 raise or lower its 'demand' in a crisis
- Cure proposed: Set childcare to priced: false, so that the house's own mark ('Short of grain') says the trouble.

## 12. A chain told to feed an income by the first word of its name (should)

- Rule: 'Contributes to X' matches the first word of the chain's label against the titles of the incomes, and every trade chain falls to the transit trade. So the crossroads toll feeds 'Transit trade' while 'Toll revenue' stands above it.
- Where: domain/display/economicsCrisisMarks.js incomeShareOfChain (about 95-105)
- Members:
  - 'Crossroads toll ... Contributes to Transit trade'
  - 'River mill industry ... Contributes to River tolls': the word 'river'
  - 'Mountain Pass Trade', 'Caravan and overland trade' and all other trade_entrepot chains fall to the transit share
  - 'Iron ...' chains fall to 'Iron and metalwork' whether or not they work it
- Cure proposed: Replace the first-word match with the declared table that already stands (GOODS_LINE_CHAINS in generators/economy/incomeShares.js, plus toll chains to Toll revenue, Gate tolls or River tolls). No row, no line.

## 13. A market's daily life while the market is stopped by a siege (should)

- Rule: A line that shows people at the market asks only that a market stands, not that it is held today.
- Where: data/dailyLife/gatheringPlaces.js:43-63 (needs: market, no excludes); data/dossierStateProse/general.generated.js:9632
- Members:
  - gatheringPlaces.js:43 N4 'People gather at {market} as much to talk as to buy.'
  - gatheringPlaces.js:44 N5 'People are at {market} by day and at {inn} once the work is done.'
  - gatheringPlaces.js:59 N20 'At {mill} and at {market} the talk is of prices and of one another.'
  - gatheringPlaces.js:63 N24 'News gets about at {market} and among those fetching water.'
  - gatheringPlaces.js N21 'Many people stop to talk in {square} on their way to {sacred}.'
  - data/dailyLife/dawnWork.js:106 M1 'Traders set out their goods at {market} in the dark, to be ready when the first buyers come.'
  - data/dailyLife/childWarnings.js:121 X1 'Children are told to keep close in the crowd at {market}'
  - data/dailyLife/childWarnings.js:55 E4 'handling goods at {market} that there is no coin to buy'
  - data/dailyLife/childWarnings.js:40 U3 'hanging about {market} when tempers are short'
  - general.generated.js:9632 "With the siege closing the road, {settlement}'s market has only the town's own people left to sell to."
  - 'It is kept at the weekly market by the Merchants.'
- Cure proposed: Add the excludes their neighbours N0, N7 and N10 already carry ('crisis: under_siege', 'crisis: plague_onset') to the rows above that lack it, and word 9632 as 'has nobody to sell to but the town's own people, when it is held at all'.

## 14. Export potential of a ware the place is short of (should)

- Rule: 'Every step of the work is done here' is written for any fully worked chain as something that could be sold, without asking whether the place has enough for itself or its houses are short.
- Where: generators/resourceGenerator.js:408-434 evaluateInstitutionDeps ('Complete production chain in place'); read by domain/display/exportPotentialShown.js
- Members:
  - 'Bread, animal feed / Every step of the work is done here.' with bread 'Short of charcoal' and 144 lb a day lacking
  - the grain chain's 'bread, beer, animal feed' (data/resourceChains.js RESOURCE_CHAINS.grain) in every place that grows less than it eats
  - 'leather goods, cheese, preserved meat' where meat is short
  - 'tools, weapons, armor, nails' where the smiths are stopped
  - 'Partial processing' rows of the same function (437-446) under a siege or a shortage
- Cure proposed: In exportPotentialShown, leave out the row of a food where the food record is short, and the note where a house of the chain is marked short or stopped.
