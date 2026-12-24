# GOODS 4: the lines that state a price

(REPORT: written last.)

## The list

Without `economicState.priceSteps` every sentence of today stands letter for letter. "Plain" marks a sentence changed for every settlement.
"Said over" = `src/domain/display/priceLines.js :: PRICE_LINES`: the first line whose fact holds, else the last.
"Declared" = the line's own row carries the price fact; without it the pool draws another line.

### Stored by the forge, said over at the end of `generateSettlementPipeline.js` (`generators/settlePriceLines.js`)

| File, line | Today | Needs | Said |
|---|---|---|---|
| foodBalance.js 47 | those who hold it have quadrupled the price | plain | those who hold it decide who gets it |
| foodBalance.js 532 | and its price climbs every week | dear food | else: and there is less of it every week |
| foodBalance.js 532 | (food) costs more every week | dear food | else: grows less every week |
| foodBalance.js 532 | A poor harvest somewhere else has spiked the price of grain. | dear: grain | After a poor harvest somewhere else, grain costs more than usual here. Else: After a poor harvest somewhere else, less grain comes in every week. |
| foodBalance.js 745 | Shortfalls drive price spikes, unrest, and loss of prestige. | plain | Shortfalls bring unrest, and loss of prestige. |
| foodBalance.js 786 | has quadrupled its price; ... whether to pay, find another supplier, or take the grain | plain | and sells only to those he chooses. The locals are arguing over whether to find another supplier or take the grain. |
| foodBalance.js 838, outlookHookSiblings.js 36, 37 | Iron has doubled in price this season | very dear: bar_iron | Iron costs at least double this season. Else the late carts of the same row (smith, no smith) |
| foodBalance.js 840, outlookHookSiblings.js 40, 41 | A new toll on the iron road has made metal dear. | dear: bar_iron | Iron costs more than usual since a new toll was set on the iron road. Else the late carts |
| prosperity.js 119, 499 to 501 | most people cannot afford what is on the stalls; What food is sold costs more than most people can pay | dear food | else: there is little on the stalls; Little food is sold |
| prosperity.js 133 | slower and dearer | plain | slower |
| governingStressVignettes.js 76, 77 | Prices have risen and will rise again. | dear any | Much here costs more than usual. Else the clause goes |
| arrivalProse.js 403 | the few jars left are dear | dear: reagents or dear: potions | the few jars left cost more than usual. Else: only a few jars are left |
| arrivalProse.js 404 | slow and dear for want of | said over | slow for want of |
| goalFamilies.js 472 | while the price is still fair | that good dear | before it costs even more |

### Said over where the page reads them

| File, line | Today | Needs | Said |
|---|---|---|---|
| stressNarrative.js 44 | Food prices have doubled. | very dear: bread, flour or grain | Food costs at least double. Else: The fields are short of hands. |
| stressNarrative.js 255, 339 | prices are high | dear any | much here costs more than usual. Else the clause goes |
| crisisSummaryVantage.js 94 | whoever holds food can name their price | dear food | else: decides who gets it |
| crisisSummaryVantage.js 101 | food costs more every week | dear food | else: there is less food every week |
| crisisSummaryVantage.js 106 | whoever sells grain names the price | dear food | else: whoever holds grain decides who gets it |
| crisisSummaryVantage.js 127 | keep their prices and their opinions to themselves | dear any | else: keep their opinions to themselves |
| crisisSummaryVantage.js 309 | and charge more for it | dear any | else the clause goes |
| crisisSummaryVantage.js 314 | what does arrive costs more | dear any | else: comes late |
| crisisSummaryVantage.js 414 | The war drives (name)'s prices | dear any | else: The war weighs on (name)'s trade |
| crisisSummaryVantage.js 418 | the prices, the news, the carts going by | dear any | else: the news, the carts going by |
| crisisSummaryVantage.js 419 | prices move with every piece of news | dear any | else: trade waits on every piece of news |
| tensionCauses.js 170 | those who hoard it set prices others cannot meet | dear food | else: will not share it |
| tensionCauses.js 175 | their price has climbed beyond many | dear any | else: some are keeping back what they have |
| tensionCauses.js 179 | scarce and dear | dear any | scarce and cost more than usual. Else: scarce |
| tensionCauses.js 183 | what remains is hoarded or priced beyond many | dear food | else: some are keeping back what remains |
| tensionCauses.js 184 | the hoarders and the high prices follow | dear food | else: the hoarders follow |
| tensionCauses.js 188 | kept back by some and priced beyond others | dear any | else: and kept back by some while others go without |
| tensionCauses.js 192 | those who cannot meet the price | dear any | else: those who go without |
| tensionCauses.js 197 | its price has climbed beyond many | dear any | else: there is not enough for everyone |
| tensionDescriptionShown.js 56, 58 | hoarding and price gouging; cannot pay the prices asked | dear any | else: hoarding; go without |
| chainNeedShown.js 138, 139 | dear and late by the minor roads | each good it names dear | late by the minor roads, and at more than their usual price. Else: late by the minor roads, and never enough of them |
| supplyChainState.js 252 | bread prices climb | dear: bread | else: bread runs short |
| supplyChainState.js 262 | craft prices rise | dear any | else: craft goods run short |

### Declared on the row

| File, line | Today | Needs |
|---|---|---|
| commonerResentments.js F0 | rising bread prices | dear: bread |
| commonerResentments.js F6, F7, F8, F11 | the price of food; paying more for less; does not buy a day's food | dear food |
| foodCulture.js T7, C6 | Food costs more than most can pay | dear food |
| outsiderImpressions.js F2 | Visitors find food dear here | only without prices; new F2P: Visitors find that food costs more than usual here, and that portions are small. (dear food) |
| hookLines.js 202 | The price has moved twice this month. | dear food |
| saidLines.js 84, 770, 778, 1507, 1530, 1590, 3969 | prices up, high, hard to guess | dear any |
| saidLines.js 1516, 1930, 4029 | food prices up | dear food |
| saidLines.js 186, 4013 | Medicines cost more; Remedies cost twice what they did | dear: herbal_remedies; very dear: herbal_remedies |
| saidLines.js 207 | Clean cloths and herbs cost more | dear: herbs |
| saidLines.js 267, 3895, 3946 | the usual price; prices fair; prices hold steady | prices steady |
| saidLines.js 5398, 5486 | Fish is cheap; Grain fills a belly cheaply | cheap: fish; cheap: grain |
| saidLines.js 177, 179, 457, 4117 | The price of (good) goes up; costly; a little more; dearer | only without prices |
| state prose (RECEIPT_POOLS_DOSSIER_STATE.md, rebuilt by its script) DS-ECO-1 C1 v3; economic STRONG v2 | Nobody talks about the price of bread; Prices hold steady | prices steady |
| state prose: famine (grain at a price), easing siege, worsening and easing famine, food Pressured v2 | a price up, or falling back | dear food |
| state prose: bread_riot v2, isolated v4 | Bread costs more each week; bread costs what meat costs elsewhere | dear: bread |
| state prose: Economic Survival STRONG v11, CAPACITY far short v3 | dear and hard to find; scarce and dear | only without prices |
| state prose: isolated v3 | comes in dear, or not at all | plain: comes in late, or not at all |
