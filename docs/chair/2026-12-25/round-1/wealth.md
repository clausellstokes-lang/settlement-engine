# Round 1: Money, food, incomes and the two trade lists

Each class: the rule that failed, where, its members, the cure that was proposed, and the chair's word. How to work: ORDER.md beside this file.

## 1. A lasting word on wealth read from the crisis's own low (must)

- Rule: The lines that say what the place always is ('stays poor', 'short more often than not') are chosen by today's prosperity, which the crisis has lowered, and not by the ordinary standing the header prints beside them.
- Where: domain/display/stateProse/economyStateProse.js: prosperityHeaderPoolKey (341, called 1137) and the rung for DS-ECO-8 (1227, 1294), both on economicState.prosperity; the ordinary standing is read by domain/facts/keep.js standingLabelOf
- Members:
  - data/dossierStateProse/economy.generated.js:213 '{settlement} sits on its {access} and stays poor all the same.'
  - economy.generated.js:227 'Little that comes past {settlement} stops there. The town is poor, and its people say so to anyone who asks.'
  - economy.generated.js:240 'the town and the traders at its market are poor.'
  - economy.generated.js:278 'Whatever its {access} brings goes on past {settlement}, and the town stays poor.'
  - economy.generated.js:302 '{settlement} is well placed for trade, but it is still poor.'
  - economy.generated.js:315 '{settlement} is poor, and the road to it is long and hard.'
  - economy.generated.js:336 '{settlement} is poor and hard to reach, and people here expect it to stay that way.'
  - economy.generated.js:2881 'The town never quite makes ends meet. Every month something it needs waits for money that does not come.'
  - economy.generated.js:2950 '{settlement} can pay for the essentials and nothing more.'
  - economy.generated.js:2972 'In {settlement} the old buildings are patched and kept standing, and nothing new goes up.'
  - DS-ECO-8 STRUGGLING '{settlement} is short more often than not.'
  - Pool: DS-ECO-1 columns C4 and C5, and DS-ECO-8 rows STRUGGLING and POOR; their marks shut out only siege and plague
- Cure proposed: In the desk, hand prosperityHeaderPoolKey and the DS-ECO-8 rung standingLabelOf (the word before 'before the ...') wherever a crisis has lowered prosperity; leave the 'while it lasts' line to say today's.
- THE CHAIR'S WORD: Where a crisis has lowered prosperity, the lasting word is read from the ordinary standing the header prints; today's stays with today.

## 2. The first food named by its place in a list, not by what is raised here (must)

- Rule: The sentence on where the food comes from takes the first word of foodRecord.foodSources, a list drawn from route, ground and houses in a fixed order, and never asks how much each gives or whether the page has it at all.
- Where: domain/display/stateProse/economyStateProse.js: foodSourcesPoolKey (638, called 1203) and FOOD_SOURCE_WORDS (589); the list is written by generators/foodLand.js foodLandOf
- Members:
  - data/dossierStateProse/economy.generated.js:4229 "{settlement}'s own food comes first of all from its {good}"
  - economy.generated.js:4242 'Of the food {settlement} raises for itself, its {good} comes first'
  - economy.generated.js:4256 'A bad season for the {good} is felt at every table in {settlement}. Of the food raised here, the {good} comes first.'
  - economy.generated.js:4268 "{settlement}'s own food once came first from its {good}."
  - economy.generated.js:4280 "There is less of {settlement}'s own food on every table since the grounds of its {good} were worked out."
  - economy.generated.js:4293 "{settlement}'s own food comes from its {good} and from the holdings its families till"
  - economy.generated.js:4307 'its {good} and what each family grows on its own holding come first'
  - economy.generated.js:4433 '{settlement} eats a little more than the {good} and its lesser sources of food can give.'
  - economy.generated.js:4067 and 4105 "The {good} failed this year and took most of {settlement}'s own food with it." (failedSource is also foodSources[0], generators/foodGenerator.js:226)
- Cure proposed: Order foodSources by what each yields where the list is written, and leave out fish where no fish ground is near and the fish is bought in. The desk then needs no change.
- THE CHAIR'S WORD: What the place eats first is what yields most. If a draw reads the order of the list, order it at the print; else where it is written.

## 3. Income and exports settled before the food record and the last trade list (must)

- Rule: An income row is opened by a word in the first local list or by a ground, borne out against an export list that later passes change, and Grain sales is never borne out at all; so the row stands where nothing of it is sold or raised.
- Where: generators/economy/economicState.js:408-425 (Grain Sales) and 824 (keepRowsThePageBearsOut); generators/economy/incomeLineSiblings.js RESOURCE_ROW_TRADES (291) has no grain row; generators/steps/economyReconcilePass.js:381 settles the lists afterwards
- Members:
  - 'Grain Sales' (economicState.js)
  - 'Coal Sales' (incomeLineSiblings.js:294): most of the places that print it export no coal
  - 'Clay Sales' (incomeLineSiblings.js RESOURCE_ROW_TRADES, Stone Quarrying)
  - 'Iron Ore Sales', 'Precious Metal Sales', 'Building Stone Sales', 'Salt Sales' (incomeLineSiblings.js:291-303): the same path
  - incomeLineSiblings.js:94 'What the households grow and raise on their holdings. Most people here live by it.' under a famine that took the fishing, the place's main food
  - incomeLineSiblings.js:97 GRAIN_BOUGHT_LINE 'Grain bought in farming country, to be sold again': the settlement grows 3,272 and brings in 162
- Cure proposed: Run keepRowsThePageBearsOut again after the last settle of the lists, and give it a grain row (kept only where grain or a thing made of it is sold, or the place grows more than it eats). Drop the second sentence of the harvest line where a famine took the main food.
- THE CHAIR'S WORD: HERE THE FIGURE ITSELF IS WRONG: an income nothing bears out leaves the list, and the shares of the others are filled up as the writer already does it. Prosperity, ranks and prices must not move: prove it over the births.

## 4. What an old event left, told as true of today without asking today (should)

- Rule: A lasting effect of a past event states a habit still kept now, and asks only the size of the place or that some guard exists, not the store or the turnout the other pages print.
- Where: data/historyData.js:2021-2024 and 1989-1990 (LASTING EFFECTS sets), laid by generators/history/sizedLastingEffects.js
- Members:
  - data/historyData.js:2024 'Every household has put grain by against lean years since the shortage' (needs only tier: hamlet or smaller)
  - data/historyData.js:2022 'Emergency grain reserves mandated by ordinance since the shortage' (no granary asked)
  - data/historyData.js:1990 'Watch towers and muster drills maintained since the alarm' (asks guardPresence only)
  - data/historyData.js:2032 'Price ceilings on the affected goods still enforced in lean seasons'
  - data/historyData.js:2033 'In lean seasons the affected goods are still shared out by agreement'
  - about 2005 "A standing levy roster kept ready in the town archive" (asks tier only)
- Cure proposed: Ask the store before the grain lines ('stores: >= 3', the atom foodCulture.js already uses), with a twin that says it was kept up for some years after the shortage.

## 5. A culture's opening line that names a living (small)

- Rule: The one line on how a place of this culture is built also says what it lives on, and asks the route's name, not the incomes.
- Where: domain/summary/settlementQuickGuide.js:857 SCOPE_PHRASE, softened at 336-346
- Members:
  - settlementQuickGuide.js SCOPE_PHRASE arabic 'living on endowments and the caravan road' (and its 'sea trade' and 'river trade' turns, 342-344)
  - SCOPE_PHRASE mesoamerican 'on tribute, a market and waterworks'
  - SCOPE_PHRASE steppe 'built for a herding life half settled and half on the move, held by clan and caravan'
  - SCOPE_PHRASE east_african 'around a weekly market and a court that travels'
  - SCOPE_PHRASE norse 'on assembly and what the season allows' (already turned)
- Cure proposed: Keep the 'living on' clause only where a trade income (transit trade, tolls, duties, caravan) stands among the incomes; else print the building half alone.

## 6. A land's fixed list of wants, first row first (should)

- Rule: The unmet need is a fixed list of what this terrain cannot give, spoken in order and by the list's own broad word. It is not weighed against what this place really lacks, nor read for what an import already is.
- Where: data/geographyData.js:193, 509, 605 ('luxury goods'); generators/resourceGenerator.js:302-318 buildViabilityReport; domain/display/criticalImportRow.js; pool row economy.generated.js:7529
- Members:
  - economy.generated.js:7529 'The country around {settlement} does not give the town enough {good} for what the town needs of it.'
  - the sibling row 'The country around {settlement} never yields enough {good}'
  - domain/display/criticalImportsShown.js 'Needed, and not brought in: luxury goods' beside Quetzal feathers and jade (the settlement)
  - the settlement: 'Needed, and not brought in: luxury goods.'
  - data/economicData.js:244 'luxury goods'
  - 'fine textiles', 'spices', 'exotic goods': matched to imports only when the words are the same (tradeListDisplay.js importsAsPrinted)
  - hot and mineral springs were already struck by hand at criticalImportsShown.js (row 567): the same fault, cured by line
- Cure proposed: In criticalImportRow, pass over a class word ('luxury goods', 'exotic goods') and take the good the price account holds shortest. In importsAsPrinted, let any import in settleTradeLists' LUXURY pattern, feathers, jade and gems included, meet 'luxury goods'.
- THE CHAIR'S WORD: Never a class word where the account knows the good.

## 7. 'No road brings anything' beside carts that do (should)

- Rule: A line for a place off the roads takes the word 'isolated' to mean that nothing comes in, and an ordinary year with nothing over, without asking the food record or the import list.
- Where: data/dossierStateProse/defense.generated.js:10809 and 10821 (CAPACITY: enough), marked by food word only; drawn by domain/display/stateProse/defenseStateProse.js; beside economy.generated.js:150, chosen by prosperity alone
- Members:
  - defense.generated.js:10809 'No dependable road, river or port reaches {settlement}, so what the town raises is what it has, and an ordinary year leaves nothing over.'
  - defense.generated.js:10821 'What {settlement} raises leaves nothing over in an ordinary year, and a bad harvest is felt before spring.'
  - defense.generated.js:10672 'keeps itself supplied with room to spare, even in a bad year.'
  - economy.generated.js:150 'With a little left over each year for people to argue about, {settlement} gets by on a {complexity}.'
  - economy.generated.js:315 'What the road does not bring in, the people here go without.'
- Cure proposed: Give 10809 the mark that no food comes in by trade, and strike 'a little left over each year' where the food line is short.

## 8. One trade and many trades on one page (should)

- Rule: The word for how broad the economy is comes from a stored grade, and the sentence below it counts the income shares; the two never meet.
- Where: domain/display/stateProse/economyStateProse.js:226 COMPLEXITY_NOUN (1086) against incomeMixPoolKey (424)
- Members:
  - economy.generated.js:21 'A {complexity} keeps everyone at {settlement} in work.'
  - economy.generated.js:37 '{settlement} lives on a {complexity} and ends each year with money to spare.'
  - economy.generated.js:124 'it does well all the same on a {complexity}.'
  - economy.generated.js:150 '{settlement} gets by on a {complexity}.'
  - economy.generated.js:327 'The town lives on a {complexity} that feeds it and no more.'
  - COMPLEXITY_NOUN values 'specialist trade', 'narrow trade', 'handful of trades'
  - against 7080 '{settlement} lives on more than one trade.' and its broad siblings
- Cure proposed: Fill {complexity} only where the grade and incomeMixPoolKey agree (specialist or narrow only with one leader); else the row without the slot is drawn.

## 9. Three tellers of the money (should)

- Rule: Whether there is money is told from the prosperity word (economy page, seat), from the economic defence score (threats page) and from the crisis kind (the ruler's constraint), and no one reads another.
- Where: domain/display/threatAssessment.js:380-409 (econA); economyStateProse.js DS-ECO pools by prosperity; generators/npcStructure.js:205
- Members:
  - economy.generated.js:3033 'Money at {settlement} is neither comfortable nor tight, as people here expect.' (mark: no crisis only)
  - economy.generated.js:3203 '{settlement} spends freely on itself and keeps no great hoard.' (mark: colour only)
  - threatAssessment.js:405 'Money is already short, and nothing is laid by for a long crisis.'
  - threatAssessment.js:395 'There is money for a long crisis, but the debt would have to be met from it too.'
  - threatAssessment.js:397 'Money enough to ride out a long crisis'
  - threatAssessment.js:401 'Money enough for a short crisis ...; a long one would use up the reserves within months.'
  - threatAssessment.js:404 'The defenders are already paid late, and nothing is laid by for a long crisis.'
  - generators/npcStructure.js:205 'There is no coin for the repairs and relief that people are asking for.'
  - data/npcStructureVariants.js:163 'There is no coin for a larger force without new dues.'
  - economy.generated.js:2950 '{settlement} can pay for the essentials and nothing more.'
- Cure proposed: Widen the guard that already stands in threatAssessment.js (wellOff) by one step: from Moderate up, print only 'Nothing is laid by for a long crisis.' Give 3203 a mark that shuts it out where the money is 'long', and npcStructure.js:205 one that needs 'nothing laid by'.
- THE CHAIR'S WORD: One teller of the money: all three read the same word.

## 10. A secret trade that everyone here knows (should)

- Rule: The line that says the biggest business is hidden is picked because the criminal income leads, and never asks how open the crime is; open crime is just what other lines say of the same places.
- Where: data/dossierStateProse/economy.generated.js:7163-7191 ('INCOME MIX: the criminal line leads'), chosen by economyStateProse.js:448 criminalIncomePoolKey
- Members:
  - economy.generated.js:7191 'Honest traders in {settlement} are up against its biggest business, and nobody has told them what it is.'
  - economy.generated.js:7180 'Nobody at {settlement} names its biggest trade aloud, because naming it would get someone hurt.'
  - against data/dailyLife/commonerResentmentsDm.js:53 'Crime pays better here than work, honest folk will tell you.'
  - against 'Ask at the settlement which traders are honest and people laugh.'
- Cure proposed: Give 7191 and 7180 the condition under which the crime is still hidden (no open power or known gang), or let the commoners' line shut them out; row 7169 ('made outside the law') is true in both cases.

## 11. Work held up, in a place where all runs (must)

- Rule: The 'stalled workshop' lines open on a chain's list of missing neighbour chains, which also holds services such as a warehouse or a toll, and not on whether any house or chain is marked short.
- Where: domain/display/stateProse/generalStateProse.js:1430 stalledChain and 1486 craftReasonPoolKey, reading upstreamMissing from generators/computeActiveChains.js:534
- Members:
  - data/dossierStateProse/general.generated.js:12028 'There is work held up in {settlement} until somebody finds a supply that nothing here provides.'
  - general.generated.js, STALLED vid 5 'A visitor at {settlement} may find a workshop ready to work and waiting on goods that no trade in the place makes.'
  - general.generated.js, STALLED vid 6 '{settlement} has people to do some of its work but not the goods to do it with.'
  - general.generated.js, STALLED vid 7 "When goods from elsewhere run out, some of {settlement}'s work stops."
  - the rest of the pool DS-GEN-18 STALLED (general.generated.js:11946-12034): most of the places that open it have no lack stored on the chain it names
- Cure proposed: stalledChain keeps only a chain whose printed line (supplyShown.js supplyOfChain) is 'Short of' or 'Stopped'; none, and the next pool speaks.

## 12. The list of imports cut to a length, while other pages name what else comes in (must)

- Rule: The import list is kept to a size, never adds grain, and keeps words from the first draw, so the food that is brought in, the ware a mint or market lives on and the goods a place makes itself do not agree with it.
- Where: domain/supply/settleTradeLists.js:63-139 (w !== 'grain' in the fill; listLengthBought in data/goodsTable.js); data/geographyData.js mustImport ('preserved provisions for winter') matched in domain/display/tradeListDisplay.js:302
- Members:
  - Imported 700 lb a day and no food in Imports: the same in other places that bring in food
  - 'Needed, and not brought in: preserved provisions for winter' beside salt fish sold by the barrel (Atruolu; also the settlement)
  - Imports 'Ale' and 'Meat' in the settlement, which lists its own ale and beer and sells livestock
  - Imports 'Ritual fermented mare milk*', marked 'The land gives too little of it', among steppe herds
  - a mint with no precious metal, neither found nor bought (Ras al-Qibli; beside it 'Needed, and not brought in: copper ore')
  - fish at the Atruolu fish market, bought and not listed
  - the settlement: livestock leads the food and no grain is listed made or bought, only 'Bread'
- Cure proposed: In settleTradeLists, seat 'Grain' (or the staple's name) where the food record brings in a real share. Strike an import the place makes and does not lack. Let salt fish sold here meet 'preserved provisions'. Head the list 'Chief imports' where it was cut.
- THE CHAIR'S WORD: The list keeps its length and its heading. Two cures: the staple's name takes the last place where a twentieth or more of the food is brought in; and what the place makes and does not lack is never on it. That other pages name lesser goods which come in is no fault.

## 13. Bought food said to come from 'the farms around it' (small, a one-off)

- Rule: The line for a place that buys much of its food is chosen by the share bought, and names carriers of its own instead of the one the food record gives.
- Where: data/dossierStateProse/economy.generated.js:4156, chosen by economyStateProse.js:622 foodMeansPoolKey
- Members:
  - economy.generated.js:4156 '{settlement} grows only part of what it eats; the rest comes in from the farms around it and from trade.'
- Cure proposed: Reword: 'the rest is brought in.' The sentence above already says by whom.

## 14. Bakers without flour over a full granary (must)

- Rule: Under a siege the goods account counts what the land gives and half a year of goods that can wait, but not the grain the food record says lies in store.
- Where: domain/supply/goodsTownInputs.js:502 (store: NUM.siegeStore, applied to 'wait' wares only; data/goodsTable.js grain, flour and bread have wait: false); marks by domain/supply/supplyMarks.js
- Members:
  - 'Stopped for lack of charcoal and flour' on Bakers, and 'Fresh bread'
  - 'Short of grain. Shared grain stores that even out the harvests and hold off famine.' (321, the granary itself)
  - 'Short of grain' on the almshouse and the prison (353, 370)
  - 'Grain grinding: Price triple. Short of grain.' (510)
  - 'none of the grain that the settlement's work needs has reached it, and that work has stopped or soon will' (657)
  - Some places stop their bakers for want of flour with three months or more of grain in store
- Cure proposed: Hand the account the food record's storageMonths as the grain there is under a siege, so that grain houses read 'curtailed' while the store lasts.
- THE CHAIR'S WORD: HERE THE FIGURE ITSELF IS WRONG: under a siege the account counts the grain the food record says is stored, so bakers are curtailed and not stopped while it lasts; their prices follow by the existing rule.

## 15. Two tallies of who the siege has cut off (should)

- Rule: The viability page counts houses from the older list of trade dependencies; the marks on the houses come from the goods account. Both claim to be the whole list.
- Where: generators/economy/viability.js:513-540 ('critically impaired by siege') with domain/display/impairedListShown.js:36-53 siegeListLine, against economicState.supplyMarks
- Members:
  - impairedListShown.js:53 'The siege has cut off these {n} institutions' supplies: ...'
  - domain/display/outlookShown.js:98 (the same sentence for the print)
  - generators/economy/viability.js:534 'Isolated: Stockpile Dependency' (its twin for a cut-off place)
  - generators/safetyLineTruth.js:136 'Supply route severed. Operating at minimal capacity or shut down.' (from the same dependencies)
- Cure proposed: Where a settlement has the goods account, build siegeListLine from the houses whose printed mark is short, stopped or curtailed, or drop the figure and say 'among them'.
- THE CHAIR'S WORD: One tally: from the marks the page prints.

## 16. Plenty at table beside a quarrel over scarcity (should)

- Rule: The food-culture line is picked by the food record's surplus alone and shuts out only a famine, while the tensions tell of hoarding and prices nobody can pay.
- Where: data/dailyLife/foodCulture.js:59-72 (surplus: S1, S2, S3, S7, S8 with no scarcity mark); beside the 'Resource scarcity' tension
- Members:
  - foodCulture.js:60 S1 'There is more than enough to eat here, even for the poorest.'
  - foodCulture.js:61 S2 'Food is plentiful, and a guest is fed without anyone counting the cost.'
  - foodCulture.js:62 S3 'Plain food is plentiful here, and second helpings are not begrudged.'
  - foodCulture.js:64 S5 'The place grows more than it eats, so every household has plenty.'
  - foodCulture.js:59 S0 'Few households go to bed hungry, and there is no lack of bread and broth.'
  - foodCulture.js:66 S7 'There is fresh bread every day, and plenty of it to go round.'
  - foodCulture.js:67 S8 'Most meals have meat in them, and there is no shortage of it.'
  - foodCulture.js S9 'since the hunters bring in more than enough.'
- Cure proposed: Key such a place to the row that already exists for it ('surplus.wanting', W0-W4: 'Food is not short yet, but people eat as if it soon might be') where the scarcity tension or mass migration stands.

## 17. Bread called what most people live on, whatever is eaten here (small, a one-off)

- Rule: The bakers' ware is described by one fixed sentence; only the staple of the land may change it, not the food the place in fact raises and eats.
- Where: data/institutionServices.js:1477, with the replacement table at generators/stapleOf.js:362
- Members:
  - data/institutionServices.js:1477 'Daily bread, which most people live on. Some of it is better than the rest.' (Atruolu, whose own food is meat and milk)
- Cure proposed: Use the same replacement ('Daily bread. Some of it is better than the rest.') where grain is not among the place's own food sources.
