# Round 2: Incomes, goods and services when a source or a trade has stopped

Each class: the rule that failed, where, its members, how it was seen, the cure that was proposed, and the chair's word. How to work: ORDER.md beside this file.

## 1. An income's share never hears that its trade has stopped (must)

- Rule: A share of today's money must be weighed by the same reading that prints the mark beside it (house stopped, trade stopped, food source failed).
- Where: src/generators/economy/incomeShares.js :: reckonIncomeShares: a row leaves only where houseStateFactor is 0, which reads the old trade-dependency table (weightWorking.js :: workingOf); it reads neither economicState.supplyMarks ('stopped'), nor the crisis marks (display/crisisStoppedRow.js :: rowStoppedBy, display/economicsCrisisMarks.js), nor foodRecord.failedSource. The mark is only words added at print.
- Members:
  - {settlement}: 'Pilgrim trade Stopped by the siege. 10' beside 'no passing traffic brings money'
  - {settlement}: 'Iron and metalwork Curtailed by the siege. Little metal is worked here' 5, with blacksmiths and smelter both stopped
  - {settlement}: Iron and metalwork 'Stopped for lack of iron' 9
  - {settlement}: Fish 11 before and after the fishing failed, Harvest 89
  - src/generators/economy/incomeLineSiblings.js:101 SIEGE_CLOSED_SOURCES: Toll Revenue, Gate Tolls, Port Duties, Entrepot Trade, River Tolls, Security Contracts, Spellcasting Services, International Commerce (sentence silenced; check that the share goes too)
  - Wool & Textile Trade where wool or the weavers are stopped
  - Timber Trade, Stone Quarrying, Salt Sales, Clay Sales where their house is stopped
  - Grain Sales and Harvest under a famine that failed the grain
  - Herbalist & Apothecary, Apothecary & Alchemy stopped for lack of herbs
  - Market Taxes and Guild Fees under raids, plague or a siege
  - The other changes: remove-import, a ground worked out, a route cut, a house closed
- Seen (how two pages stood beside each other):
  - "Pilgrim trade Stopped by the siege. 10" (economics), beside "Since the siege began, no passing traffic brings money into {settlement}, and nothing has taken its place." (economics)
  - "Iron and metalwork Curtailed by the siege. Little metal is worked here while the metal trade is short of what it needs. 5" (economics), beside "Stopped for lack of charcoal: the blacksmiths, the smelter." (resources)
  - "Iron and metalwork Stopped for lack of iron. Metal is smelted or worked here. 9" (economics (Income sources)), beside "Repairs (stopped), Tool manufacture (stopped)" (institutions (Blacksmiths))
  - "Iron and metalwork Stopped for lack of iron. Metal is smelted or worked here. 8" (economics (Income sources), after an import of iron is taken off), beside "Without it the forges earn nothing." (economics, the line that stood there before the change)
  - "Fish and maritime produce Scarce in the famine. 11" (economics), beside "economicState.incomeSources[1].percentage is 11 in the record before the famine and 11 after it; Harvest is 89 in both, while foodRecord.famineCutPct went from 0 to 65 with failedSource fish." (record before and after)
- Seen after: a siege laid; an import of food and a mill taken off; a salt works and a famine laid in a hamlet.
- Cure proposed: Reckon the shares after the goods account is settled, and give each row one factor: 0 where every house of the trade (or the row's own trade) is marked stopped or its source failed, a part where short; then share out again.
- THE CHAIR'S WORD: The owner's rule: what has stopped sells nothing. The row stays, with the mark it has, and its share is nothing today; the others are shared out again. One reading for the share and the mark: the one that prints the mark. A trade that is only short keeps a part, by the factor today's account already has; no new table of figures. r1-wealth settles when the incomes are reckoned (after the food record and the trade lists): fetch its lane and build on it. Prosperity, prices and crises do not move by it, a place with no mark comes out to the letter as today, and no draw moves.

## 2. Raw goods and by-products are still made and sold when their source is spent, cut off or failed (must)

- Rule: What a place sells must come out of a source that still gives it: hides and tallow from butchered beasts, wool and livestock from pasture, preserved fish from a catch.
- Where: src/domain/supply/goodsAccount.js :: lostBeside is run only for wares the maker struck (workedPlan returns workGoods(plan) at once where town.struck is empty); goodsTownInputs.js about 477-484 still lets a 'spent' ground give NUM.yields.spent; tradeListDisplay.js:544 leaves out what a famine took, by the good's name only.
- Members:
  - {settlement}: exports Raw hides and Tallow, with the grazing spent, livestock imported and the butchers short of livestock
  - {settlement}: exports Animal feed, Livestock, Raw wool, with the grazing worked out
  - {settlement}: exports 'Preserved foods', with the fishing failed and the place hungry
  - Candles, soap and boots made from the same tallow and hides
  - Sawn timber and charcoal after the forest is spent
  - Salt fish and smoked fish after the fishing ground is spent
  - Flour and ale after the grain failed
  - Cloth where the wool is spent
  - Changes: ground worked out, siege, route cut, famine
- Seen (how two pages stood beside each other):
  - "Raw hides" (economics (Exports)), beside "There is nothing left to sell from the open grazing land at {settlement} for the present. Given time there will be again." (resources)
  - "Exports Animal feed Livestock Raw wool" (economics), beside "Little is left worth taking from the open grazing land at {settlement} this year, and it will be some seasons before there is more." (resources)
  - "Exports Charcoal Preserved foods" (economics), beside "{settlement} grows about a third of what it needs, and trade brings in about three parts in four of the rest. Many households go short, and hunger is already here." (economics)
- Seen after: the road cut; a resource worked out; a salt works and a famine laid in a hamlet.
- Cure proposed: Run lostBeside by the present state of the source ware (spent, failed or short), not only by the maker's strike, and let a spent ground sell nothing outside.
- THE CHAIR'S WORD: slips-economy is at work on the spent ground itself (it gives nothing; its chain, house and service say so). Yours is what is made and sold from it: the export list, the list of what is made here, the by-products. Fetch its lane first; what it has already closed you prove by your sweep and leave.

## 3. Soldiers and services sold away while the town is besieged (must)

- Rule: No service that leaves the town, and none whose people hold the walls, is an export while the siege lasts.
- Where: src/generators/economy/economicState.js about 560-585: the military export opens by strength and a garrison, barracks or mercenary house; it asks no crisis, and the list isn't marked.
- Members:
  - {settlement}: 'Military services (garrison contracts, armed escort)'
  - 'Waterborne freight services (cargo, pilotage)'
  - 'Pilgrimage & religious tourism', 'Pilgrim hospitality'
  - 'Financial services (letters of credit)' and 'Legal services (contracts, notarial)'
  - 'Transit trade' and the '(transit)' goods
  - Also raids, war and occupation for the garrison
- Seen (how two pages stood beside each other):
  - "Exports Military services (garrison contracts, armed escort)" (economics), beside "The garrison and town watch are held for the defence, and few patrols can be spared from it." (defense)
- Seen after: a siege laid.
- Cure proposed: Leave service exports out of the printed list under a siege, or give them the stopped mark that the Armed escort service already takes (crisisDependence.js:156).
- THE CHAIR'S WORD: As the armed escort does it already: the row stays and carries its mark.

## 4. 'Its own story contradicts itself', printed of a town that is only hungry (must)

- Rule: A line that says the accounts of the place cannot all be true may stand only where two accounts disagree; hunger and siege are troubles, not contradictions.
- Where: src/domain/display/stateProse/generalStateProse.js:785-791 criticalIssuePoolKey opens the pool for any listed critical issue that isn't a stress consequence; the hunger issues of a siege count. Texts src/data/dossierStateProse/general.generated.js:9124-9165.
- Members:
  - general.generated.js:9159 'On some points {settlement}'s own story flatly contradicts itself.'
  - general.generated.js about 9152 'The accounts of {settlement} differ, and on points that are not small.'
  - general.generated.js about 9146 'Everybody in this town has their own explanation for the handful of things that cannot all be true.'
  - the rest of the pool
  - any town with a critical issue on food, trade or craft: no market, no mill, too few crafts
- Seen (how two pages stood beside each other):
  - "On some points {settlement}'s own story flatly contradicts itself." (viability), beside "The settlement is short of about 1,382 lbs of food a day, 53% of its need, and its trade route is cut." (viability)
- Seen after: a siege laid.
- Cure proposed: Retire the pool from the page: it tells the reader that the record is broken. At least open it only on issues whose kind is a contradiction.
- THE CHAIR'S WORD: The pool leaves the page: a settlement never says of itself that its record is broken. Nothing takes its place.

## 5. One thing missing, says the line, where a dozen are (must)

- Rule: A count printed about 'what a place of this size ought to provide' must count the houses it means, or name the kind it counts.
- Where: src/domain/display/stateProse/economyStateProse.js:962-975 serviceCatalogPoolKey counts empty kinds of service, and prints src/data/dossierStateProse/economy.generated.js:8049.
- Members:
  - economy.generated.js:8049 'There is one thing a place of {settlement}'s size ought to provide and does not.' ({settlement}, a town with no market, wall, granary, watch or court)
  - the other rows of 'ONE EXPECTED CATEGORY MISSING'
  - the pool 'COMPLETE FOR ITS TIER': 'The town can do what a town this size ought to do.' over the same lacks
  - 'A METROPOLIS-TIER CATALOG, COMPLETE'
  - Change: the size changed upwards, or several houses removed
- Seen (how two pages stood beside each other):
  - "There is one thing a place of {settlement}'s size ought to provide and does not." (services), beside "Places as big as {settlement} usually raise a wall of stone. This one never has, whether from confidence or thrift." (defense)
- Seen after: a village made a town.
- Cure proposed: Name the missing kind of service in the line, and close the 'complete' and 'one missing' pools where the viability page lists a missing house (market, granary, court).
- THE CHAIR'S WORD: Close the two pools first. Name the missing kind in the line only if it stays one plain sentence.

## 6. A free meal for any traveller, unmarked, in a famine (should)

- Rule: A service that gives food away must take the famine's mark, since the page promises that what the famine touches is marked.
- Where: src/data/crisisDependence.js:517 'Hospitality': [TRAVELLERS] only; the promise is src/domain/display/crisisStoppedRow.js:716; the text src/data/institutionServices.js:1741-1747.
- Members:
  - Hospitality (Dwellings, three rows) 'A bed by the hearth and a place at a shared table, for a traveller who asks.'
  - Hospitality (Monastery or friary) 'Food and shelter for travellers and pilgrims. Often free or by donation.'
  - Pilgrim shelter (Monastery) 'Food and a bed for pilgrims and travellers. Free or by donation.'
  - Alms (Monastery) 'Distribution of food and aid to the poor on feast days.' (no dependence at all)
  - Poor relief (Almshouse) 'Food, shelter, and basic care for the destitute poor and aged.' (none)
  - Meals and drink (Inn/Tavern) 'Food and ale' (none)
  - Meals (Taverns) 'Hot food in most of the houses, from pottage to roasted meats.' (none)
  - Food and drink (Inn/Tavern District) 'Street food to formal dining' (none)
  - Lodging (Coaching inn) 'Beds, meals, and stabling' (travellers only)
  - Seasonal specialties (Brewery) (none)
  - The paid ones may show a price instead; the free ones show nothing
- Seen (how two pages stood beside each other):
  - "A bed by the hearth and a place at a shared table, for a traveller who asks." (services (Hospitality, Longhouses)), beside "The descriptions here are of ordinary times. What the famine touches is marked." (services (heading))
- Seen after: a salt works and a famine laid in a hamlet.
- Cure proposed: Give the free food services the famine's 'curtailed' mark by one new dependence, 'own table', in crisisDependence.js.
- THE CHAIR'S WORD: The free ones take the famine's own mark (curtailed), which exists. A mark is put right: no price moves and no row is new.

## 7. Rents on stalls and public buildings where there are none (should)

- Rule: An income line that lists what is let must ask for each thing it lists.
- Where: src/generators/economy/economicState.js:179-181 Property Rents: one fixed list, with only the walls asked.
- Members:
  - 'Ground rents on public buildings, stalls, and house plots in the town.' beside 'There is no market'
  - its form 'within the walls'
  - 'Duties on goods sold in each district' (Market Taxes) where one market or none stands
  - 'Tolls on river traffic, dock fees, and ferry rights.' (River Tolls) where no ferry stands
  - 'Tithes, offerings, and fees for burials and sacraments, taken by the clergy here.' (church removed)
- Seen (how two pages stood beside each other):
  - "Ground rents on public buildings, stalls, and house plots in the town." (economics), beside "There is no market in {settlement}." (overview)
- Seen after: a village made a town.
- Cure proposed: Say 'Ground rents on house plots' and add 'stalls' only with a market, 'public buildings' only with a hall or court.
- THE CHAIR'S WORD: As proposed, for the other rows of that table too: a house, a stall, a ferry or a gate is named only where it stands.

## 8. The shadow trade called small beside a second-largest share (should)

- Rule: A word of size must be taken against the other shares on the page, not from a fixed step alone.
- Where: src/domain/display/stateProse/economyStateProse.js:528-535 shadowEconomyPoolKey: capture from 3 to 14 is 'minor shadow activity'; text src/data/dossierStateProse/economy.generated.js:2435. In the place where it was seen it was the second largest share.
- Members:
  - economy.generated.js:2435 'The shadow trade at {settlement} is small, but somebody organizes it.'
  - economy.generated.js about 2424 'Little of {settlement}'s trade goes unrecorded'
  - economy.generated.js:2393 'Some of {settlement}'s trade is done out of sight, and nobody has organized it into anything more.' (true enough at 14)
- Seen (how two pages stood beside each other):
  - "The shadow trade at {settlement} is small, but somebody organizes it." (economics), beside "Underground economy Untaxed trade, fencing and theft bring money in here, but it goes to the criminals who run them and the treasury sees none of it. 14" (economics (Income sources))
- Seen after: watch and garrison taken out. A birth brings it too.
- Cure proposed: Open the 'minor' pool only where the shadow row is not among the first three incomes (or capture under 8).
- THE CHAIR'S WORD: By the place among the printed incomes, not by another step of the figure.

## 9. A little more, for a third of the food (should)

- Rule: A word of size must be tied to the size of the gap it names.
- Where: src/data/dossierStateProse/economy.generated.js:4433 (FOOD SOURCES: several, the largest named): marks 'food: >= importDependent' and '<= pressured', which hold from a small gap to a third and more.
- Members:
  - economy.generated.js:4433 '{settlement} eats a little more than the {good} and its lesser sources of food can give.'
  - its neighbours on the same two marks in the pool FOOD SOURCES
  - economy.generated.js:3022 'takes in a little more than it pays out each year' and :3086 'The margin is small but dependable' are tied to money bands and stand
  - Changes: raids, siege, ground worked out, size made larger
- Seen (how two pages stood beside each other):
  - "{settlement} eats a little more than the grain harvest and its lesser sources of food can give." (economics), beside "{settlement} grows about two parts in three of what it needs, and carts bring in about half the rest." (economics (production 1,024 of a need of 1,584))
- Seen after: a plagued land and a monster crisis laid.
- Cure proposed: Ask grownPct 85 or more for 'a little', else 'a good deal more'.
- THE CHAIR'S WORD: As proposed: "a little" from 85 of 100 upwards, below that "a good deal more".

## 10. A monastery in the town taken for a patron outside it (should)

- Rule: The favour of a patron must rest on someone who gives from outside or above, not on any house whose name is grand.
- Where: src/generators/isolationSupport.js:42 PATRONAGE_INSTITUTION (manor, palace, monastery, abbey, fortress, citadel...) and 187-193; printed by src/domain/display/outlookShown.js:62 and settlementOriginProse.js:249 CHANNEL_OF_PATH.
- Members:
  - {settlement}: 'and the favour of a patron', on 'institution: Monastery or friary' alone
  - a fortress or citadel of the town's own
  - an abbey founded here
  - a manor with no lord on the record (ruler removed)
  - the seasonal way: 'the tracks in a good season' on the evidence of a stable
  - 'carts from the country around it' for a place no road reaches
- Seen (how two pages stood beside each other):
  - "The town lives on what it grows, its stores, the tracks in a good season and the favour of a patron." (viability), beside "Record: isolationSupport.paths[patronage].evidence = ["institution:Monastery or friary"]" (record after the change)
- Seen after: the road cut.
- Cure proposed: Take monastery and abbey out of the patron pattern, and ask for a liege, a sponsor or a mother house on the record.
- THE CHAIR'S WORD: Words only: the sentence speaks of a patron only where the record has one who gives from outside. What the count of support decides stays as it is, so that no place becomes unviable by it.

## 11. War elephants for a poor town of a thousand (should)

- Rule: A demand good must fit the size and the purse of the place, not only its culture.
- Where: src/generators/demandProfile.js:58 (military, south_asian: 'War elephants and fodder'); computeDemandImports asks faction power, culture and a count by size, never prosperity, and a village already takes one.
- Members:
  - demandProfile.js 'War elephants and fodder'
  - 'Horses and warhorse stock' (germanic)
  - 'Cavalry horses and tack', 'Laminar armour components' (arabic)
  - 'Lorica segmentata fittings' (latin)
  - 'Chariot fittings and iron' (celtic)
  - 'Horses and cavalry gear' (greek)
  - 'Lead for pipe organs' (latin, religious)
  - 'Gold and silver leaf' (south asian, religious)
  - 'Jade and turquoise for ritual' (mesoamerican, religious)
  - 'Rare metals and glass vessels' and 'Quicksilver and lead' (magic)
- Seen (how two pages stood beside each other):
  - "War elephants and fodder" (economics (Imports); rumors: "True. The powers here want war elephants and fodder."), beside "Some of what its work needs does not reach it, and there is no money for anything else." (daily_life)
- Seen after: the ruler removed. A birth brings it too.
- Cure proposed: Mark the costly goods in the table and offer them only from city size, or a town of Prosperous and above; else take the faction's next good.
- THE CHAIR'S WORD: Only where no draw moves: the costly good is passed over for the next in that table. If a draw would move, leave it and say so.

## 12. Two beds in one town, one cheaper for the raids and one dearer for the food (small, a one-off)

- Rule: The same want in the same crisis must move all services of one kind alike.
- Where: src/data/crisisServices.js: 'Lodging (rooms to let)' keeps want 1 in the block at about 423 while Accommodation at the inn takes a lower want; priceReasons.js then names a different push for each. Kinds in src/data/serviceKinds.js:275,278.
- Members:
  - {settlement}: Accommodation 'a quarter less. The raids lower demand.' / Lodging (rooms to let) 'one and a half times the usual. Food costs more here.'
  - crisisServices.js:1246 'Lodging (rooms to let)' want 0.5: another crisis where it does fall, so the table disagrees with itself
- Seen (how two pages stood beside each other):
  - "Beds, from a dormitory to a private room. Some houses are better than others. Inns Price: a quarter less. The raids lower demand." (services (Accommodation)), beside "A room let in a private house, by the night or the week. Housing Price: one and a half times the usual. Food costs more here." (services (Lodging, rooms to let))
- Seen after: a plagued land and a monster crisis laid.
- Cure proposed: Give rooms to let the inn's want in the raids block, and never name food as the reason for a room.
- THE CHAIR'S WORD: Rooms to let move as the inn does in that crisis, and food is never the reason for a room.

## 13. The same ware twice in one list (small)

- Rule: One good stands once in the list of what is made here, whichever of the two tables names it.
- Where: src/domain/display/tradeListDisplay.js :: localProductionAsPrinted joins the ground's goods ('flour' of river_mills) with the chain's outputs ('Flour and meal'); its pairs of one good do not hold this pair.
- Members:
  - a desert city moved to a river: 'Flour' and 'Flour and meal'
  - a city made a village: the same pair
  - 'Milled flour' beside 'Flour and meal' (a pair the file already speaks of at line 829)
  - 'Clay' beside 'Pottery' is no pair: two goods
- Seen (how two pages stood beside each other):
  - "Flour" (economics (Produced locally)), beside "Flour and meal" (economics (Produced locally))
- Seen after: a desert city moved to a river.
- Cure proposed: Add flour to the table of names of one good for the made list, the longer name kept.
- THE CHAIR'S WORD: The longer name stays.

## 14. Nobody is building, says one line; three others name the builders (small, a one-off)

- Rule: A sentence with 'nobody' about a trade must ask that the trade isn't on the page.
- Where: src/data/dossierStateProse/economy.generated.js:174 (COMBINATION C3: the middle rungs; marks 'no crisis', 'market').
- Members:
  - economy.generated.js:174 'The {access} at {settlement} is busy enough and the market is open. Nobody is building or selling up.' against 'larger dealings, from cargoes to building work, are paid for through its bankers', and the notes on a person who 'Can tell you who is building what, and where'
- Seen (how two pages stood beside each other):
  - "The river at {settlement} is busy enough and the market is open. Nobody is building or selling up." (economics (Trade route)), beside "The city's larger dealings, from cargoes to building work, are paid for through its bankers." (overview)
- Seen after: a desert city moved to a river.
- Cure proposed: End the line at 'the market is open', or exclude carpenters, masons and brickmakers.
- THE CHAIR'S WORD: End the line at "the market is open".

## 15. 'Short' and 'stopped' draw on one pool of sayings (should)

- Rule: The saying of a keeper asks only whether the house wants for something, not whether it has stopped. So a master whose every service is stopped speaks of work under way.
- Where: src/domain/voices/cardsOf.js:285-296 :: conditionOf sends any mark of supplyOfHouse to the pool 'institution.any-short'; the pool is in src/data/voices/saidLines.js from l.127. src/domain/display/supplyLack.js:59 knows the state (oneWord), and conditionOf does not read it.
- Members:
  - saidLines.js:170 'Some of the work can't be done for want of {good}.'
  - saidLines.js 'Without {good}, the work is worse and takes longer.'
  - saidLines.js 'The rubbish we use instead of {good} isn't even cheap.'
  - saidLines.js 'We make do.'
  - saidLines.js 'People have started to notice the difference.'
  - saidLines.js 'It's all late, and people have been very good about it.'
  - saidLines.js 'We're behind on everything.'
  - saidLines.js 'The {good} that does come in isn't the best.'
  - saidLines.js 'What {good} there is goes to whoever pays the most.'
  - saidLines.js 'Hardly any, and it's dear.'
  - The other way round: 'Still no {good}.' at a house that is only short
  - The keeper's dealing and secret beside a stopped house: 'The work is good and usually late.', 'Buys cheap iron and sells the work as good steel'
- Seen (how two pages stood beside each other):
  - ""Some of the work can't be done for want of iron."" (institutions (Blacksmiths, {person})), beside "Services: Repairs (stopped), Tool manufacture (stopped)" (institutions (Blacksmiths))
  - ""What iron there is goes to whoever pays the most."" (institutions (Blacksmiths, their master)), beside "Stopped for lack of iron." (institutions (Blacksmiths), one line above it)
  - "The work is good and usually late." (npcs (the master of the smiths)), beside "Stopped for lack of iron." (the same card)
- Seen after: an import of food and a mill taken off.
- Cure proposed: Mark the versions of the pool that suppose work or some supply (like the cardNot they already carry) and let conditionOf pass the state, so that a stopped house draws only the rest ('Still no iron.', 'Nobody here gets paid till we have iron.').
- THE CHAIR'S WORD: The state of the house is passed to the pool. A stopped house speaks as a stopped one, a short one as a short one. The same holds for the way of dealing on the keeper's card: give the row of a keeper whose line tells of work under way its need in TITLE_LINE_DECLARATIONS (src/data/people/titleSecretsPresentations.js), and r2-after asks it again after a change. r1-voices holds src/domain/voices for who may speak a line: keep to the state.

## 16. A want of supply names a fixed bundle of goods, one of them made at home (should)

- Rule: What a house depends on is stored as one label for several goods. The want prints the whole label as soon as one of them comes from outside, without asking which of them the place makes itself.
- Where: src/data/economicData.js:397, label 'Stone + iron + grain' of the citadel; turned into words by src/domain/facts/needNotBroughtIn.js:324-338; dealt by src/generators/people/goals.js :: familyCandidates, SUPPLY/dependency, from economicState.tradeDependencies; printed by src/data/people/goalFamilies.js:470 'Find a second supplier of {resource}, so one lost cart cannot stop the work at {house}.'
- Members:
  - A citadel in a village that grows more grain than it needs: stone, iron and grain. The want is still a valid candidate after the change, so the bundle is at fault and not only the change
  - economicData.js: every other label with a plus sign, such as 'Grain + water power' and 'Timber + iron'
  - goalFamilies.js:447-540: the other SUPPLY lines that fill {resource} from the same label
  - Changes that expose it: made smaller, fields added, an import taken off, and any birth of a citadel in a place that feeds itself
- Seen (how two pages stood beside each other):
  - "WANTS: Find a second supplier of stone and iron and grain, so one lost cart cannot stop the work at the citadel." (npcs ({person})), beside "{settlement} grows a little more than it eats, with some to put by against a bad year." (economics (Food security))
- Seen after: a city made a village.
- Cure proposed: Fill {resource} only with those goods of the label that the record brings in, by the reading that needNotBroughtIn.js already does for goods nobody brings. Where none is left, the want is no candidate.
- THE CHAIR'S WORD: As proposed. r2-after asks the wants again after a change, by the same familyCandidates.

## 17. A ware among the imports, and a house short of that same ware (small)

- Rule: The list of imports says what usually comes in, and the mark of a house says what it lacks. Both can be true at once, because less comes than is needed, and neither says so.
- Where: src/domain/display/tradeListDisplay.js :: importsAsPrinted().arriving prints the stored list; economicState.supplyMarks and the account (src/domain/supply/goodsAccount.js: bought, demand, part) know that the ware no longer suffices.
- Members:
  - 'Quality weapons and armour' among the imports beside 'Short of weapons and armour' at the watch, the castle and the hired company
  - 'Quality iron tools and fittings' among the imports beside a tool manufacture that has stopped
  - every import that a house here is marked short of or stopped for, at a birth under a siege, on bad roads or after a change
- Seen (how two pages stood beside each other):
  - "Imports: Quality weapons and armour" (economics), beside "Short of weapons and armour. Part-time guards." (institutions (Town watch))
- Seen after: an import of iron taken off. The smiths who made the rest have stopped.
- Cure proposed: Where a house is marked short of a ware on this list, the list says that too little of it comes, with the words and in the place that the page already has for such a mark ('The land gives too little of it' is one).
- THE CHAIR'S WORD: Only a word, no draw, no figure, and no new row. r1-wealth holds tradeListDisplay.js: fetch its lane first, change that one place and name it in STATE.
