# STATE: old reds, forge-1

Lane: lane/old-reds-forge-1-2026-12-25, cut from lane/join-7-2026-12-25. The list is forge-1.md beside this file: the files directly
in tests/generators whose names begin with a to o, 58 red cases in 37 files.

Kinds: R a real fault, S the sample moved, W the words or the page were changed by a decision, N only a recorded number, list or
file, T red only by time or load.

## Where it stands

Every red case has its cause. The S and W cases are settled in the test files; the N cases stay red and wait for the close (below).
Two real faults are cured, each in a commit of its own.

## Real faults

Neither stood in the list. Both were found on the way, by reading the settlements the list's cases were chosen again from.

Cured:

1. A name that opens with "al-" did not head its sentence. bar0-city-under_siege+famine-rand-50, People, a tie:
   before: "Muqallad al-Talli takes hard questions to al-Malika Samiha before taking them to anyone else. her answers plainly and charges
   nothing."
   after: "... before taking them to anyone else. al-Malika Samiha answers plainly and charges nothing."
   (the names bear their long vowels on the page). src/data/people/personMention.js, SENTENCE_BREAK. In 410 births compared before and
   after, only such sentences moved (this one, and two of r2r-metropolis-118). Held by bar7Lines.
2. Two people of one settlement with one whole name. A Latin noblewoman is named by her family alone, and a claimant to an empty seat was
   handed a family without asking whether a woman there bears it already. r2s-succession_void-village-48: the lady of the Manor and the
   claimant against her were both "Valeria Ursa"; the claimant is "Postumia Corda" now. Likewise village-157, town-171 and
   r2r-village-595: 4 of some 10,100 births read, all Latin. src/generators/people/nameMaker.js, romanName. The name is worked from the card's own key, so
   no draw moves: in the four the people, institutions, goods and powers are the same in the same order but for that one name, and no
   other Latin birth read has moved. Held by bar3People2Rows.

No new sentence was written.

Left, small:

- A sentence that opens with a name in "al-" begins with a small letter: r2r-metropolis-118, "al-Ashraf Ammar would rather be repaid in
  favours." The forge's own check counts it (narrative_realization, "Sentence begins with a lower-case word"). About one birth in a
  thousand has such a name. The cure lies where the tie lines are put together, src/data/npcData.js, and wants a word from the chair:
  "Al-Ashraf" at the head, or the small letter as it is.

## Looked at as a fault, and none

- bar0-city-under_siege+famine-rand-45: the page needs iron ore while a stored gap row says "Smelter runs on imported iron ore". No
  page prints that row (the staff's own check panel alone does). The page says the smelter is short of iron ore, and the need list agrees.
- rr2s-metropolis-wartime-rand-1: the Iron & Metalwork line of supply says "Running" and the income line says "Little metal is worked
  here while the metal trade is short of what it needs." The income line reads both metal lines, and the smelting beside it is impaired
  for want of coal and ore. A line of supply reads only the wares of its own line, by design (supplyMarks.js, settleLineSupply), so the
  smiths' want of coal is said on the smiths and not on the iron. The page was kept as it is.
- bar0-city-wartime-rand-93: livestock is needed beside the fair's "Livestock auctions". A house there is marked short of livestock, and
  then the need stays by its own rule (tradeListDisplay.js, dealtInHere).
- A magic institution taken away moves no magic figure in three births of magicCountOnce: the figure stands at its ceiling with it and
  without it.
- Four lines print in no birth of today, or hardly any: a besieged forge gone cold for want of iron, "Part of X's living used to come out
  of the ground", raw sand sold, a small smith's tools sold. Each follows from the goods account: a besieged place lives on its stores,
  and what is needed at home is not sold. Their cases are read on settlements born under the law before.

## For the close

Not recorded again here, by the rule of the job.

| File | What records it | What moves, and why that is right |
|---|---|---|
| economicStructure | MODULE_LINE_CEILING in the test | economicState.js 901 lines and foodBalance.js 906 against a ceiling of 900 |
| defenceParts | PRINTED_AT_BASE in the test | three of the sixteen printed prosperity labels: hamlet-0 Prosperous to Moderate, town-2 Poor to Moderate, metropolis-2 Moderate to Poor. Prosperity follows what a place sells and lacks (16d4381ac3), at most a step or two |
| fortuneLawSafety | PLACE_ROWS and PLACES in the test | six rulers of the arm do not stand first (seven before): thorp-1, dials-hamlet-0, dials-city-0, dials-city-1, dials-metropolis-0 and the witness hxd-city-13. Each was read against its powers' figures: the place and the cut agree |
| generationCertificationCorpus | ADVISORY_FAILING in the test | criminal-crossroads-town-bracken no longer fails, nothing started. The other sixteen are of the two kinds the list knows: "The Veteran Soldier" where no garrison stands, and a person with a title and no name |
| generationForkCensus (A1, A3e, A4, A5, A6) | the register GENERATION_TIER1 and GENERATION_CHANNELS, and the figures in the test | what passes through is drawn on the settlement's own seed (c344c98df7), so 14 streams start at the seed and not 4, and they fork themselves: the sum in A5 has to count them. All seeds begin with the settlement's own. 34 lines are picked by hash and not 31. The site assembleInstitutions.js:1004 has moved |
| hookThemeDraws | the two totals in the test, 2139 hooks and 2140 people | 2138 and 2139: the cast of the sixty births is one person smaller, every person still has a hook, no hook stands twice |
| institutionBudgetPromise | BEFORE in the test | the hashes of sixty births |
| nameHeldThroughAssembly (A1) | the golden manifest, UPDATE_GOLDEN | the golden rows |

## The table

| File | Case | Kind | What was done |
|---|---|---|---|
| arcaneAdvisoryReadsTheSeat | the twin outside the seat | S | metropolis-103 to 83 |
| bar2PayAndGrain | paid in full where the gate is 1 | S | metropolis-53 to 60 |
| bar2Places2Rows | the profiteer who is first of his power | S | city-34 to 49 |
| bar2PlacesRows | the flagged lines, the true siblings | S, W | city-84 to 96, town-126 to city-88; the words of 9419e8243a; one city under the law before |
| bar3People2Rows | the exchanged debt, the sentence name, two debts that agree | S | village-246 to 443, village-2 to 3, town-120 to hamlet-163, hamlet-32 to village-4 |
| bar3PlacesRows | three groups of rows | S | city-11 to 12, city-20 to 5, rand-0 to 36, two cities at war to two towns; one village under the law before |
| bar3PowersLines | the two bargains | none | green already on this lane, settled in the join |
| bar6RecordGuards | small smiths, raw sand | W | four births under the law before; the three smiths are read as born today too |
| bar7Lines | a plural cause | S | calm town 74 to 257, 131 to r2r-town-58 |
| bar8Income | the need list | W, S | one city under the law before; city-12 to town-54 |
| bar8People | the held friend | S | city-61 to 23 |
| bar8Scenes | C5157 | S | a tower in rand-47 to an enchanter's shop in rand-65 |
| blocLineSharedPower | the guard towns | S | port-14 to 5, port-6 to 79 |
| claimsReadInHallForm | The Landed Bloc | S | metropolis-22 to 173 |
| coherenceAgreeCures | the bank's service | W | the four births under the law before |
| coherenceAgreeCures | naming the source | W | the harvest follows the grain land (83840ab7b7) |
| coherenceAgreeCures | who prints a chain's outputs | N, a plain row | three readers named with their reason, and held to it |
| defenceParts, economicStructure, fortuneLawSafety, generationCertificationCorpus, generationForkCensus, hookThemeDraws, institutionBudgetPromise, nameHeldThroughAssembly A1 | see "For the close" | N | left red |
| faultsRows | the fair beside a luxury not brought in | S | town-56 to 82, 46 to 101, 47 to 95, 1 to 32 |
| faultsTools | a pool without its ledger | N, a plain file | the ledger of castWants.CRISIS_CAST_WANTS (98f7df3cd5) added, its lines as the extract gives them |
| faultsWatch | four cases | S | city-41 to 120, city-124 to town-19, rand-136 to 51, town-9 to 251 |
| foodExportsProcessed | soak1k-3 | W | born under the law before; today's birth is read for the bread |
| foodShareOneHome | a covered share of nothing | S | wartime-village-229 to indebted-village-24 |
| foundingRowsRead | the mill's rows | S | thorp-1 to 15, hamlet-1 to 9 |
| foundingWalkLandsTested | W1 | W | the outpost's row has its own test since f2116d5bfe |
| foundingWalkLandsTested | W3 | S | river-2 to 1, road-0 to 16 |
| goodsExcludeHolds | gd-nat-10 | S | by a good it sells now |
| houseOfWorkEarns | two villages | S | 3 to 130, 1 to 117 |
| incomeLinesSayTheRecord | the anchor | W | the smelting line is the impaired one (ab02afaf09) |
| incomeLinesSayTheRecord | the rows | S | three towns |
| informantNoThievesGuild | the informant | S | 1 to 0 |
| layoutNamesWhatStands | the citadel, the warehouses | S | city-20 to 54, town-1 to 11 |
| magicCountOnce | the whole roster | S | a figure at its ceiling on both sides is told apart |
| nameHeldThroughAssembly A4 | the count of keys | W | townPlaces (7b38d8bb43) is counted apart |
| npcStructureBody | the armed head | S | town-calm-0 to 1 |

## How many of each kind

58 cases in 37 files. S 33, W 9, N 14 (two of them plain rows, added here; twelve cases in eight files stay red for the close), T 0.
Two cases were green when this lane began. R 0 among the 58, and two real faults beside them.

## The proof

The whole list on the merged tree (lane/join-7-2026-12-25 at 3d721b8ad3): green but for the twelve cases of "For the close". The spies'
fence (tests/property/espionageRiderDormancyFence.test.js) is green, its number untouched. Types, strict types and lint: green, run by
the push's hook over the last commit that touches code.

Beside the list, 35 files that ask how a person is named were run after the second cure. Red there are only cases that stand on the
seven lists already: the goldens of generationForkCensus and worldFactRederive, and tests/domain/titleKeyDoor127.test.js. After the
first cure tests/domain/personRenameReachesSentences.test.js was red as it was before it (domain.md).

## How to run the proof again

`npx vitest run --maxWorkers=1 <files>` over the files of forge-1.md, in four parts side by side: about two minutes, but for
generationForkCensus, which takes six and is best given a part of its own.
