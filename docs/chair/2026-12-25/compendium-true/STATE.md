# COMPENDIUM TRUE: every sentence of the Compendium says what the forge does

Lane lane/compendium-true-2026-12-25, cut from lane/words-pages-2026-12-25 (start commit f02bb3132e).
The order has 42 points: A (1 to 29) sentences that are untrue, B (30 to 42) what a dossier says and the Compendium does not explain.

## What stands
All 42 points, with their tests. The sentences are listed at the end, letter for letter.

## Laid otherwise than written in the order, and why
1. Point 30, Food endurance. The order said the time is longer than the stores alone would last. The line prints the stores' own months,
   at full rations and twice that at half; the harvest is said to stretch them and is never counted in
   (src/domain/display/defenseDisplay.js, foodEnduranceLine). The true sentence is laid (sentence 33).
2. Point 28, Very safe, measured. 300 settlements forged at rest held none. Of 288 forged with a strong military 195 are Very safe, and 46
   of those have no garrison, watch, militia or barracks at all, so "the law" is not what they share. What each of the 195 pages says is
   that there is little crime and that people can walk anywhere at any hour: laid so (sentence 24).
3. Point 26, the nine powers. True, also later in play: every power of a crisis but the Occupiers leans on another power, and where it wins
   the seat, that one takes it (src/domain/seat/changeOfRuler.js, risingPowerOf). Since such a power stands among the contenders, two
   sentences say so (sentence 20). A settlement saved before the present law of government is not covered: there each rises for itself.
4. Point 15 names ten cards; five more have a weight of 0 and back nobody (Travelling hedge wizard, Village musician, Travelling performers,
   Charlatan fortune tellers, Dragon resident). They print no "Backs" line either: 267 of 282 print one.
5. Point 11, others of the kind: both Shepherds (the ground gives animal feed and dairy too; they make livestock, raw hides, wool) and both
   Mines (a coal field gives peat too; a mine cuts none). Farming, common grazing, the woodcutter and the hunter make what their ground gives.
6. Points 33 and 37, the places. Shadow economy is a part of its own on Economy and Criminal structure one on Crises and safety; both stand A
   to Z by heading, as every part of these pages does, so not directly after Prosperity and Safety.
7. Point 14. The Gambling district stands at one size alone, so its line is in a table of its own (WORLD_TEXTS) beside the one for several
   sizes. In a dossier with magic its text stands as it was.
8. Point 35: the line over the rows said "Four rows"; it says "Five parts" (sentence 39).

## Where it is
- src/domain/compendium/sectionLists.js, bandLadders.js (new: "after", rows behind a scale's steps, and "afterHead"), tiesOfPeople.js,
  scripts/generate-compendium-data.mjs, src/domain/supply/crisisPrices.js: the sentences.
- src/domain/compendium/institutionTexts.js (new): the Compendium's own line for an institution; the line on the Themes, which the forge's
  own rule decides (four institutions).
- src/domain/compendium/institutionFacts.js: Core by size, no backing at weight 0, services by the key the forge resolves.
- src/domain/supply/institutionSupply.js: OWN_WORK (what is printed; the engine's list is untouched) and the takers of one's own size.
- src/domain/display/institutionDescPlain.js: the open pit and the druids, each with its two variants. The stored texts do not move, so no
  row of the two registers of what a line presumes moves for them.
- src/data/institutionDescVariants.js: three pairs for the Gambling district, "needs magic" and its twin, as the outfitter's are.
- src/components/townPages/addingSearch.js: the adding page finds an institution by the same services as its entry here.
- src/components/new/tabs/NPCsTab.jsx: a person's own tie by its printed name.
- Tests: tests/domain/compendium/compendiumTrueLists.test.js (new) holds each figure and list to the code that decides it.

## Births
60 settlements, six sizes, calm and in ten crises, 12 of them without magic, forged at the start commit and here and compared leaf by leaf:
two texts differ, both the Gambling district's in a metropolis without magic. Nothing else.
A settlement saved before this keeps the text it stores: a Gambling district saved without magic still speaks of compelled truth.

## The hidden Calamity page
The switch (compendiumCalamityShown) is taken letter for letter from lane/wide-compendium-2026-12-25, with the same lines in
CompendiumPanel.jsx, searchIndex.js, the prerender, the site map and the tests, so the two join without a choice. While it is off no entry
leads there and none of its kinds is named; all comes back with it. "The Great Calamity" stays among the systems of Living world: it leads
to that page and names no kind.

## The old addresses
An address was made from the printed name, so the words pass moved seventeen: seven turns of "When priorities combine" and ten ties between
people (every site map in the history was compared; no other name of these two lists changed). Each keeps its old address now: a turn by the
"address" beside its name in catalogData.js, a tie by the engine's own name for its kind (tiesOfPeople.js). Held by a test, one by one.
This answers point 9 of the words lane's STATE. Its census wrote the seven new addresses; at the merge it is set to the old ones.

## For the merge
- With lane/wide-compendium-2026-12-25 (CatalogTabs.jsx): each place is the same function there.
  LadderClass: the block "l.after" goes after the first list. EconomyTab: "l.after" behind the levels, and the part Shadow economy.
  POWER_LISTS: "after" on The powers, the list Ties between powers. StressTab: the count adds "l.after". catalogText and spanOf as here.
  Its TiersTab writes two headings and the line on Terrain itself; here they are TRADE_ROUTES_HEAD, TERRAIN_HEAD and TERRAIN_LINE. Its count of a part is countLeft(rows). It changes the row
  "None" and the line of Magic level beside the two rows changed here: take both.
  institutionSearchEntries.js: only the word beside a name. CatalogHubs.jsx is not touched.
- With lane/search-ideas-2026-12-25: the word beside an institution can be "Institution, town", so KINDS in compendiumSearchList.js must read
  it up to the comma. Its institutionText must ask ownTextOf and themesLineOf (institutionTexts.js). sectionSearch's scale must read "after"
  beside "levels". The new entries' ids: level-<scale>-<name>, powers-tie-<name>, powers-ties, powers-all, power-smaller-groups,
  power-powers-of-a-crisis, power-holding-back, econ-shadow-economy, size-trade-routes, size-terrain, arcane-cultures, arcane-gods,
  stress-crises.
- Sentence 19 is true only with lane/conflict-people-2026-12-25.

## Red, and why
358 files that read these lists were run here, and those that failed also at the words lane's head; after the second reading the tests of
what it moved, and the pages that add and change. No failing case is this lane's alone. What is red on both sides stands by name in RED_BOTH.txt beside this
file: mostly folders the words lane did not hold (tests/copy, data, generators, lint), so its own lists do not name them. The words lane has
ended (204a2a7e34) and is merged here. Of the Compendium's own tests none is red: tests/copy/compendiumWordsBritish.test.js, which nobody
held, is set to the pass's plain words here.
tests/property/generatorGoldenMaster.test.js is red there as well; its one signing takes in the Gambling district's text without magic.
tests/property/espionageRiderDormancyFence.test.js is green, its number unmoved.
Two walkers were compared by their lists as well, since they are red on both sides:

THE TWO REGISTERS OF WHAT A LINE PRESUMES. Nothing is banked here: both forbid a builder to add a row, and the words pass alone leaves
1033 undeclared lines and 1150 stale rows for the chair's one door run. This lane adds to the first (presumedThings):
- src/domain/compendium/bandLadders.js: siege ("The settlement is under siege, and order is fa"); revolt ("A slave revolt that the law cannot contain."); garrison ("Occupiers keep order by force, or a garrison d"); occupation ("Occupiers keep order by force, or a garrison d"); streets ("The criminals hold streets and routes, but nob"); siege ("How long the stores would feed the settlement")
- src/domain/compendium/generated/compendiumData.generated.js: siege ("How long the stores would feed the settlement"); siege ("The settlement is under siege, and order is fa"); revolt ("A slave revolt that the law cannot contain."); garrison ("Occupiers keep order by force, or a garrison d"); occupation ("Occupiers keep order by force, or a garrison d"); streets ("The criminals hold streets and routes, but nob"); powersCount ("Nine powers can hold the seat. The strongest o"); famine ("Nine powers can hold the seat. The strongest o")
- src/domain/compendium/institutionTexts.js: house: stone quarry ("A stone quarry, opened by quarrymen with picks"); resource: stone_quarry ("A stone quarry, opened by quarrymen with picks"); market ("Where the day's catch is sold. In a village it")
- src/domain/compendium/sectionLists.js: militia ("Monsters or war press on the settlement. Even"); resource: defended_pass ("Exports are what a settlement sells: what it m"); powersCount ("A person who has at least two more ties of tru"); powersCount ("How two powers of a settlement stand to each o"); famine ("The Grain Holders in a famine, the Creditors i"); revolt ("The Grain Holders in a famine, the Creditors i"); temple ("Where a settlement runs short of food, timber"); house: druid ("Where a settlement runs short of food, timber"); house: mine ("Where a settlement runs short of food, timber"); house: teleportation ("Where a settlement runs short of food, timber")
- src/domain/display/institutionDescPlain.js: house: druid ("A circle of druids tied to the land. They regu"); house: druid ("A circle of druids tied to the land. They medi"); house: druid ("A circle of druids bound to the land. They kee"); house: druid ("A circle of druids bound to the land. They tre"); house: druid ("Druids gathered in a circle. They order the se"); house: druid ("Druids gathered in a circle. They mediate quar")
- src/components/compendium/CatalogTabs.jsx: mill ("A Core institution stands in almost every sett")
- stale by this lane, 9 rows: bandLadders.js watch; compendiumData.generated.js watch, powersCount, famine; sectionLists.js militia,
  resource: defended_pass, temple, house: druid, house: teleportation.
To the second (presumptionClasses): institutionDescPlain.js, resource, three lines (the open pit); crisisPrices.js, plenty, one line; two old
lines of crisisPrices.js are gone. All of them print on the Compendium's pages alone, but the lines of institutionDescPlain.js, which stand
under the very institution they name.

## How to run the proof again
npm run gen:compendium-data
npx vitest run --maxWorkers=2 tests/ui/compendium* tests/domain/compendium tests/domain/compendiumSearch.test.js tests/domain/supply tests/docs/compendiumDataFreshness.test.js
The pages were looked at in a browser at 1440 and 390, every one of them: no sideways scroll, no error.

## New sentences for a reader (an apostrophe and a quotation mark are curled in print)
Size and region (/compendium/tiers)
1. Embattled region: "Monsters or war press on the settlement. Even a village keeps a palisade, and usually a militia."
2. Forest: "Timber, and little open land to farm." Rolling hills: "Sites easy to defend, with less land to farm." Mountain: "Timber, high
   pasture, and sites easy to defend. Farmland is short, so food is brought in."
Economy (/compendium/economy)
3. Resources: "What the land around a settlement gives. An abundant resource gives more than an available one. A depleted one gives less, and little of it is sold."
4. Exports and imports, first: "Exports are what a settlement sells: what it makes beyond its own needs, and goods that only pass through. Imports are what it lacks and must bring in."
5. The same, last: "An import you take off no longer comes in. Unless the settlement has enough of its own, what is made from it grows dearer or is no longer sold."
6. Transit: "The goods pass through the settlement and are sold on. Some may be made here too."
7. Trade dependent: "It works on a good that comes mostly from outside."
8. Supply chains: "Most supply chains on a settlement's Economics page carry one of these words. An institution or a good can carry Trade dependent or Short of a good too."
Institutions (/compendium/institutions)
9. "A Core institution stands in almost every settlement of its size. Only a mill can be missing, where people live on fish, game, their herds or maize."
10. "Every institution a settlement can hold, with the powers it backs, the services it can offer, and what it needs and makes." (also the page's description)
11. Mine: "A shaft or excavation for ore, coal, stone or gemstones. A thorpe could not pay for one, but a village near deposits can."
12. Mine (open cast), here and in a dossier: "A shallow pit for ore, coal, stone or gemstones. The poorest labourers work here, and the work is dirty and dangerous."
    Its variants, in a dossier: "A shallow pit for ore, coal, stone or gemstones. It takes on the poorest hands, and the work is filthy and dangerous." and
    "Ore, coal, stone or gemstones, dug from a shallow pit by people too poor to turn down dangerous work."
13. Peat cutter: "Cuts and dries peat, in season, for people to burn at home in winter." Subsistence farming: "Each household farms its own food, and sells whatever is left over."
14. Stone quarry: "A stone quarry, opened by quarrymen with picks and wedges. The work is slow." Burial ground: "A small plot, marked with fieldstones and kept by the households themselves. No priest lives here."
    Fish market: "Where the day's catch is sold. In a village it is a stall, and in a town a covered market with wardens." Sewage system: "Underground drainage. Places that have it are healthier."
15. Druid circle, here and in a dossier: "A circle of druids tied to the land. They mediate disputes with wild creatures, and know which streams run clean."
    Its variants, in a dossier: "A circle of druids bound to the land. They treat with wild creatures when these trouble people, and know which streams run clean." and
    "Druids gathered in a circle. They mediate quarrels with wild creatures, and know the clean streams from the foul."
16. Gambling district: "A quarter of gaming houses. In a world with magic, spells that compel the truth keep the play honest." In a dossier without magic: "A whole quarter of gaming houses."
17. Slave market, Slave market district, Human trafficking network, Kidnapping ring, last: "It stands only where the Themes chosen in Create allow it."
18. Beside the size: "Village to town, Core in a town" (Weekly market), "Thorpe to hamlet, Core in a hamlet" (Access to a house of worship).
Powers and people (/compendium/powers)
19. Ties between people, last: "Two powers can come into conflict where some of their people are at odds. The higher those people stand in their powers, the higher the tension."
20. The powers, last: "Such a power can press for the seat but never holds it, unless it is the Occupiers. If it wins, the power it leans on takes the seat, such as the Merchants for the Grain Holders."
21. Paid to look away: "One takes a criminal's money to leave the business alone." War Council: "During a siege or a war, unless it rules by a crown". Quarantine Council: "During a disease outbreak, unless it rules by a crown".
22. Nobility: "The families who own the land: the Manor in a village or smaller, the Gentry in a town." Stability, Tense: "It holds, but something presses on it, such as monsters, a war, a hostile neighbour, a quarrel over the creed, or doubt about who has the right to rule."
Crises and safety (/compendium/stress)
23. Under siege: "Trade by road, gate and river has stopped, though a port still gets a little by sea, and only part of the usual food is still produced here. The settlement can hold out as long as food and water last."
24. Safety: "How safe daily life is: how well the law, the courts and the neighbours hold crime down." Very safe: "There is little crime, and people can walk anywhere at any hour." Safe: "Crime is kept down, by the law or by the neighbours."
    Moderate: "There is crime, but it is held in check." Unsafe: "Crime outruns the law, or hunger drives people to steal." Dangerous: "Crime or a crisis has overwhelmed the law."
25. "In a crisis" (a heading). Tense: "A crisis keeps people on edge." Strained: "A crisis wears at the law, which still holds." Suspicious: "After a betrayal or in a quarrel over the creed, neighbours no longer trust one another."
    Volatile: "Nobody agrees on who rules, and the law is too weak to keep order." Desperate: "The settlement is under siege, and order is failing." Restricted: "There is disease, and the law can only just keep people apart."
    Quarantined: "There is disease, and the law keeps people apart." Critical: "A slave revolt that the law cannot contain." Controlled: "Occupiers keep order by force, or a garrison does and takes its own cut."
26. Criminal structure (a heading, its line mine): "How the criminals of a settlement are organized. Its Defence page says so where there are any." Organized: "One ring decides what crime is allowed, and can be bargained with."
    Loosely organized: "The criminals hold streets and routes, but nobody rules them all." Scattered: "Thieves and fences each work for themselves."
Powers and people, new
27. Ties between powers (a heading, its line mine): "How two powers of a settlement stand to each other, as its Power page shows them." Working together: "One gives the orders and the other carries them out, and both are stronger for it."
    Bound together: "Each depends on the other, for money, law or goodwill, or has to bargain with it." One under the other: "One takes its orders from the other, or has lost most of its say to it."
    Tense: "They are at odds over who decides or who profits, or one only puts up with the other." Rivals: "They compete for power or trade, or one hunts the other." Corrupted: "Criminals have bought the other power, or have an understanding with it."
    Tension rising: "The tie is getting worse."
28. Smaller groups: "In a city or a metropolis, people of one kind can band together under a name of their own, such as the Merchant Bloc or the Peerage. They want more of a say, beside the power they come from."
29. Powers of a crisis: "The Grain Holders in a famine, the Creditors in a debt, the Newcomers when many people arrive, the Rebels in a slave revolt. The People's Cause or a Reform Movement in an insurgency, and the New Faith or the Breakaway Faith in a religious conversion."
30. Holding back: "Institutions that would back a power in a crisis, but hold back because of a quarrel between people or powers."
Economy, new
31. Shadow economy (a heading): "Trade that nobody records, and that pays no duty. The page gives it as a part of all trade, once it is more than a tenth."
32. Medium, High and Very high value: "How much the goods made from the resource are worth in trade. It is the same in every settlement."
33. Food endurance: "How long the stores would feed the settlement under siege, with nothing coming in from outside, at full rations and at half. A small part of the harvest could still be brought in, which would make them last longer."
34. Supply chains, In a crisis: "In a crisis the page may say Stopped, Curtailed or Scarce instead. What is stopped can't be had; of the rest there is less than usual."
Magic and religion (/compendium/magic-and-religion)
35. Medium: "Magic priority up to 65. Most cities have somebody who works magic, and most smaller places have nobody." High: "Magic priority above 65. Almost every town and city has somebody who works magic, and some smaller places do too."
36. Cultural tradition, last: "Mixed joins two of them, and makes no institution likelier."
37. What magic can make up for, last: "In a town or larger where the magic level is High, mages also make up part of what worn-out mines and quarries no longer give. Where no road leads or a siege closes the roads, a teleportation circle still brings food in. So does an airship, but only half as much in a siege."
38. Availability: "How easy magic is to come by. From hardest to easiest: Rare, Limited, Moderate, Common, Broad, Pervasive." Risk: "How dangerous magic is. From least to most: Low, Moderate, Elevated, High."
    Religion, last: ""Outside the faith's own houses" means that its own houses work magic, and it mistrusts the rest." Uses of magic: "How much magic is used in the economy, defence, healing and infrastructure. From least to most: Absent, Occasional, Common, Integral."
39. Magic in a settlement: "Five parts of a settlement's Magic page."
The A to Z
40. The word beside a name: "Institution, town" (and the other sizes) where two institutions print one name; "Severity of a crisis" (and "Severity of a calamity", hidden with its page).
