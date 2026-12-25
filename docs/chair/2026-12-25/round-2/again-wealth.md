# Round 2: Met again, and wider: for lane/r1-wealth-2026-12-25

Each class: the rule that failed, where, its members, how it was seen, the cure that was proposed, and the chair's word. How to work: ORDER.md beside this file.

## 1. Cloth that sells across the region, and none of it is going anywhere (must)

- Rule: An income line that says a good is sold away must ask the export list, as the arrival scene does.
- Where: src/generators/economy/incomeLineSiblings.js:59 WOOL_LOCAL_LINE, chosen at the WOOL_LOCAL_LINE case by weaver and fuller alone; declared with no 'exports' need, while src/data/arrivalProse.js:223-224 picks its twin by 'exported: cloth'.
- Members:
  - incomeLineSiblings.js:59 'Weavers and fullers here turn it into cloth that sells across the region.'
  - incomeLineSiblings.js:53 'People come from nearby settlements to buy them.' (Apothecary and alchemy)
  - incomeLineSiblings.js:19 'Surplus from local harvest, sold to nearby settlements and passing merchants.'
  - incomeOrdinaryLines.js:39 'Local forest is cut and the timber sold.'
  - the own-good line 'Money from the sale of local X to merchants and nearby settlements'
  - arrivalProse.js:222 'little of it goes out these days'
  - arrivalProse.js:103 'A few finished spearheads lie unsold on a workshop bench.'
  - house description of the Brewery 'for sale across the region' where no ale is exported
  - Changes: size made small, export removed, route cut
- Seen (how two pages stood beside each other):
  - "Bolts of cloth are stacked in the shops, and none of it is going anywhere." (overview (Arrival scene)), beside "Local flocks give the wool. Weavers and fullers here turn it into cloth that sells across the region." (economics (Income sources))
- Seen after: a city made a village.
- Cure proposed: In the WOOL_LOCAL_LINE case ask sold(cloth); else WOOL_LOCAL_WORKED_LINE, which exists. The same test for the alchemy line.
- THE CHAIR'S WORD: As proposed. r2-road (tolls) and r2-trade (stopped trades) work on the same rows: say in STATE as soon as your cure on when the incomes are reckoned stands, for r2-trade builds on it.

## 2. Lines of ease that never look at the houses marked stopped (must)

- Rule: A sentence that says the place's work goes well, or that it misses nothing, must be refused where its houses and chains are marked short or stopped.
- Where: src/domain/display/outputInWords.js:96 reads only compound.economyOutput against compound.raw.economy (the maker's priorities); src/data/dossierStateProse/defense.generated.js:10697 opens by food and stores alone (status from generators/isolationSupport.js :: statusFor).
- Members:
  - outputInWords 'The work done here earns nearly all that it should.' / 'earns all that it should' / 'It gets more than its work alone could yield.' (also in the printed dossier's economics strip)
  - defense.generated.js:10697 'Traders seldom reach {settlement}, and people there seldom miss them'
  - defense.generated.js about 10665-10735: 'does not need one, because it keeps itself supplied with room to spare'
  - the same pool: 'has more put by than a bad year would take'
  - the same pool: 'Few traders reach ... nobody much misses them'
  - the overview's word for how the economy stands up to trouble, from the same score
  - src/data/dossierStateProse/economy.generated.js, about l.21, the pool 'COMBINATION C1: a high rung on a working approach': 'A {complexity} keeps everyone at {settlement} in work.' It has no mark at all. It stands beside a stopped trade, and, without any change, beside 'the hands that worked there are idle or gone elsewhere' of the same file (about l.6611), which prints on Resources
  - Changes: route cut, siege, import removed, ground worked out
- Seen (how two pages stood beside each other):
  - "Traders seldom reach {settlement}, and people there seldom miss them: the town has more than enough to get through a hard year." (viability), beside "Stopped or short (9)" (economics)
  - "The work done here earns nearly all that it should." (economics), beside "Stopped or short (9)" (economics)
  - "A market trade keeps everyone at {settlement} in work." (economics), beside "Stopped for lack of iron." (institutions (Blacksmiths)), and beside "the hands that worked there are idle or gone elsewhere" (resources)
- Seen after: the road cut; an import of iron taken off. A birth over a spent ground brings it too.
- Cure proposed: One fact, 'work held up' (share of houses marked short or stopped above a third), excluded by these pools and by outputInWords; where it holds, a twin that names the lack.
- THE CHAIR'S WORD: One fact, asked by all these lines. A line that says everybody is in work is refused by the smallest exception: one house stopped, or one ground given up whose hands are told as idle.

## 3. The list of goods not brought in names two of ten (must)

- Rule: 'Needed, and not brought in' must be the wants of the houses that stand, as their marks give them, not the land's fixed list.
- Where: src/domain/display/tradeListDisplay.js :: importsAsPrinted().needed (about 215) starts from resourceAnalysis.imports.critical, the terrain's list; economicState.supplyMarks is never read. Printed at EconomicsTab.jsx:169 and in the PDF.
- Members:
  - {settlement}: 'copper ore, stone.' with charcoal, herbs, paper, grain, firewood, sawn timber, livestock and arms marked short and iron ore named as cut off
  - {settlement}: 'luxury goods, stone (for major construction).' with iron missing
  - 'stone (for major construction).' alone, right under the imports from which iron has just been taken, with the smiths stopped for lack of it
  - {settlement}: 'medicinal herbs, mountain timber.' with coal, sulphur, livestock and iron ore short
  - {settlement}: 'camel herds, copper ore, stone' in a river city
  - again also class 6 of round-1/wealth.md (the land's fixed list of wants) and class 15 of round-1/wealth.md (two lists that both claim to be whole)
- Seen (how two pages stood beside each other):
  - "Needed, and not brought in: copper ore, stone." (economics), beside "Since the siege closed the roads, none of the iron ore that {settlement}'s work needs has reached it, and that work has stopped or soon will." (economics)
- Seen after: a siege laid.
- Cure proposed: Join the wares of supplyMarks (short and stopped, not made here) to the list, first, and keep the terrain's wants behind them.
- THE CHAIR'S WORD: The same list, the wants of the houses that stand first. No second list.

## 4. The fishing took most of the food, in a place that lives by its harvest (must)

- Rule: What fails must be the source that gives most, or the words must say how much that source gives.
- Where: src/generators/economy/foodBalance.js:216-223: cutWord is 'most' where famineCutPct is 50 or more, a cut laid on the whole of the food, with the name of foodRecord.failedSource, the first word of a list (['fish']) that leaves the harvest out.
- Members:
  - again: class 2 of round-1/wealth.md, wider: the same list now names what the famine took
  - foodBalance.js:222 'The fishing failed this year and took most of the food produced here with it.' beside Harvest 89 percent, 'Most people here live by it.'
  - economy.generated.js:4067 'The {good} failed this year and took most of {settlement}'s own food with it.'
  - economy.generated.js:4105 'took a large part of {settlement}'s own food with it'
  - src/generators/power/governanceNarrative.js:603 'The fishing failed badly this year.'
  - src/generators/narrativeText.js:94
  - 'single food source' beside a Harvest income row
- Seen (how two pages stood beside each other):
  - "The fishing failed this year and took most of the food produced here with it. The winter ahead will be hungry." (viability (also overview, history)), beside "What the households grow and raise on their holdings. Most people here live by it." (economics (Harvest, 89% of income; fish 11%))
- Seen after: a salt works and a famine laid in a hamlet.
- Cure proposed: Where a Harvest or Agricultural Rents row is the first income, grain (or the land's staple) is a food source, and the famine fails the largest one.
- THE CHAIR'S WORD: Words first: where the source that failed is not the one that gives most, say how much it gave. The forge names the largest source only if no draw moves.

## 5. Nobody goes without, beside people with too little (should)

- Rule: A line that says nobody goes hungry must be refused where the crime page tells of theft of food for want of it.
- Where: src/data/dailyLife/foodCulture.js:88 A16: needs prosperity poor or lower, shuts out only 'food: = pressured'.
- Members:
  - again: class 16 of round-1/wealth.md, wider: there it was plenty beside a quarrel over scarcity; here it is 'nobody goes without' beside 'Survival crime: Theft of food by people with too little'
  - foodCulture.js:88 'Money is short, so meals are plain, but nobody goes without.'
  - foodCulture.js:80 'Nobody here goes hungry, though few eat richly.'
  - foodCulture.js:70 'People have little money here, but nobody goes short of food.'
- Seen (how two pages stood beside each other):
  - "Money is short, so meals are plain, but nobody goes without." (daily_life), beside "Theft of food, livestock, and stored goods by people with too little. Enforcement struggles to distinguish survival crime from organized theft." (defense (Survival crime))
- Seen after: a siege taken away.
- Cure proposed: Exclude the survival-crime fact (and a famine or siege ended within the year) from the three rows.
- THE CHAIR'S WORD: A fact the crime page prints, not the figure behind it.

## 6. It feeds itself and has nothing to spare, beside a grain surplus that is sold (should)

- Rule: 'Nothing to spare' about food must read the food record's surplus and the export list, not the poverty of the purse.
- Where: src/data/dossierStateProse/economy.generated.js:3008 (pool POOR): marks 'food: >= secure' and an unmet need; it doesn't shut out a surplus.
- Members:
  - again: class 7 of round-1/wealth.md, wider: there an isolated place, here any poor place with 'food: >= secure'
  - economy.generated.js:3008 '{settlement} feeds itself and has nothing to spare.' against 'grows a little more than it eats' and the export Grain surplus
  - dailyLife/foodCulture.js:94 'Most households get by, with little to spare at the end of the day.' (shuts out famine only)
- Seen (how two pages stood beside each other):
  - "{settlement} feeds itself and has nothing to spare." (daily_life), beside "{settlement} grows a little more than it eats, with some to put by against a bad year." (economics (Food security; Exports lists "Grain surplus"))
- Seen after: the ruler removed. A birth brings it too.
- Cure proposed: Give the row 'food: = secure' (no surplus), or say 'and has no money to spare'.
- THE CHAIR'S WORD: "and has no money to spare" where the food record has a surplus; the old line where it has none.
