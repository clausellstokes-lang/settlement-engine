# Round 2, road: STATE

Lane `lane/r2-road-2026-12-25`. The list is road.md beside this file; how to work is ORDER.md. Another person can go on from here.

## For the lanes that wait

### The grounds that today's road and land allow (class 5; r1-ties, r2-after)
`src/domain/facts/groundsStanding.js` is the one reader. It imports nothing.
- `groundsStandingOf(settlement.config)`: the keys, in the record's order.
- `groundStands(config, key)`: one ground.
- `settingsStanding(config)`: the settings with every list of grounds read so; the same object where nothing falls away.
A crossroads, a harbour, a mill site on the river, a mountain pass and an oasis count only where the forge itself would offer them; river fish by a riverside and
sea fishing by a coast, whatever road leads there.
The record keeps the ground, so it comes back with the road. Whoever writes the record's own list back reads `config.nearbyResources` itself.
`nativeSemanticResourceKeys(config)` and `nativeResourceConditionRecords(config)` ask it already, and so does every working of a change (houseWorking.js).

### A need of a house's description (class 1; slips-place)
The question stands in `institutionDescShown.js`, through `src/domain/display/descForThePlace.js`. You lay rows in `src/data/institutionDescNeeds.js` and touch no code:
`row([stored lines, letter for letter], { needs: [...], excludes: [...] }, plain)`.
- The atoms are those of `factVocabulary.js` (`terrain: desert`, `river`, `coast`, `navigable`, `goods by water`, `route: isolated`, `institution: docks`, `several smithies`, `several mills`, `tier: >= town` with its sign, `guild`, `walls`).
- `plain` is one sentence or a list, each a string or `{ text, needs, excludes }`; the first that fits is printed.
- Order of the answer: the stored line where it fits; else another line of the house's own pool that fits; else the plain line; else the stored line.
- What the draw declares already (`DESC_VARIANT_DECLARATIONS`, the sibling sets) is asked too. It needs a row only for a plain line, or where the pool's first line says the same and declares nothing.
- The draw never reads this table: no birth moves by it. The rows at the end of the table, under THE HOUSES, say what the first line of a pool needs (a guild, a market, walls); their plain lines are yours to lay. A house of the maker's own making and words they wrote are never asked.

## The classes
1. Cured at the print (`descForThePlace.js`, the rows of `institutionDescNeeds.js`). Members the list had missed, closed with it: the fishers' landing, the fishing
   community, the ferry's and the boatyard's own twins, the wildfowler and the mills in a desert, the sea charts of a workshop inland, the waystation, the inns,
   the toll bridge, the caravaneers, the chroniclers, the listening post and the bowyers of a place no road reaches. Some of these stood at a birth too.
   The peat cutter's three lines name no marsh any more, since no fact says that one lies near (`institutionDescPlain.js`).
   The want: camels are wanted in the desert alone (`tradeListDeclarations.js :: CAMELS_WANTED`, read by the page and by `needNotBroughtIn.js`).
   Refuted: "wherever the ground allows" and "Near water it is fresh, and inland dried" are true everywhere; rope and auctions of ships are goods, not a sea.
2. Cured (`institutionDescVariants.js`, the three pairs; new atom `goods by water`, home `water.js`). It is a river or a port route, or docks at water a boat can
   use: births stand whose docks lie at the sea while the trade route is the road. Docks kept where the water is gone bring nothing.
3. Cured. The size is told once, on the line as it is printed (`toldAtSize.js`, called at the end of `institutionDescShown.js`); a change of size stores the
   tables' own line again (`placeWords.js`), and a line that an earlier change stored as it was printed is known for the same line. Wards, quarters, districts
   and the city's scale have their rows. The services, the income line of the markets, "city defence" in a need, the ward heads and the notables of the council too
   (`placeLines.js`, `chainNeedShown.js`, `houseNameLinesByCulture.js`). Also a size in any other form: a free hamlet, a bound village, a whole city's, a villager.
   A service is told at the size of the place where it prints (`serviceLinePrinted.js`), so a city hall put into a village by hand speaks of the village. The sweep reads
   every description and every service of the catalogue at every size. General sayings stay ("most villages lack one", "treaties with other cities").
4. Cured. New atoms `several smithies` and `several mills` (home `institutions.js :: severalStand`). The arrival's lines ask them in place of the size, and a stored
   arrival is said by them at the print (`placeLines.js`). Births stand to the letter: at every one the two agree. The mills' plural is cured at the print alone.
   Left: the bells over one church, since one church can have several.
5. Cured by the one reader (above). The pages read it, a stored toll chain and "Central trade hub" leave the page with the road (`chainStandingOf`,
   `strengthsShown.js`), and a landing proves the river's fish on any river, the sea's fishing grounds at the sea, and none where the water is gone (`houseInputAtHand.js`).
   River fish and sea fishing stand by the land alone (the chair's ruling of 2026-12-25): no road that is cut takes them away, uses them up or heals them.
   A fish ground that the record holds as used up stands wherever its water still is, a river through any land or the sea at a port (`groundsStanding.js`), so the
   resources, the landing's story and mark and the income line say the same. "What changes" and the log of changes name what the Resources page prints
   (`resourcesSaid.js :: resourcesPrinted`), before and after: a crossroads goes with its road, a river that a landing fishes stays, and a house put in that proves a
   ground (a mill its grain) brings that ground's name with it.
6. Cured (`tollTaken.js`, asked by the income, by the chain and by the page). A hub where nobody takes a toll runs no toll chain. The row opens on a river, at a port
   and over a pass wherever a toll is taken, with the figure the toll row had. Rows at docks stand as they were on a river or port route.
   No toll and no dues stand where no road reaches (`tollTaken.js :: passedHere`): the rows of the docks, the river, the crossroads and the pass close by the test
   that closes the two chains, also in a place that sends and fetches by spell. That is wider than the chair's word "trulyIsolated" by those places, so that no row stands without its chain.
   Left: a plain road with a toll bridge or a customs house and no gate. No toll chain runs there, so no page contradicts another, and opening the row
   would move more than a few births. A settlement saved before keeps its shares, which are figures; its row opens with its next change.

## What moved in a birth
Laid beside the start commit with r1-wealth merged: the records are the same letter for letter but where a toll row opens or a toll chain closes (class 6).
There the shares are laid by the one reckoner, and a want that aimed at the toll chain aims at another thing. No draw is added or taken.
The same holds over the corpus of the golden master: every row that moves is one of those two, and nothing else in it moves.
The commit "R2 ROAD END" (one want in the words it has now) gives some people another short want at a birth: a truce between the seat and a ring bears the want
that slips-people had said anew, so that it stands where another was drawn in its place. That is right.
The second reading moves no birth on any route but one no road reaches: there the rows of docks close in a place that travels by spell.

## Lines changed in files of other lanes
`src/data/houseNameLinesByCulture.js` (the council's notables and the ward heads), `src/data/dailyLife/dawnWork.js` (one line), `src/domain/display/tradeListDisplay.js` and
`src/domain/facts/needNotBroughtIn.js` (the camels, the reader of the grounds, the toll chain), `src/domain/display/chainNeedShown.js` (one service's name). Merged in: lane/join-7 at be706a27f1 and at 38c6c9e79d (r1-ties, slips-place and slips-economy with it) and lane/r1-wealth at 1bb1b79ff2.
Where r1-ties and slips-people met in `src/domain/people/linesThatFit.js`, both are kept: the looks in turn first, then the wants beside the ties.
The truce's list in `wantsThatFit.js` held one want in the words it had before slips-people; it holds the words of today now, and its test with it.

## Seen beside, and left for the lanes that hold it
- What a person's own title says of their work still names the old land: the keeper of a caravanserai with camels in the courtyard, a collier's woods
  (`titleSecretsPresentations.js`, r2-persons and slips-people). `terrain: desert` and `terrain: forest` on those lines would do it, once a stored presentation is asked again.
- The relay station that keeps its horses at a coaching inn that does not stand (slips-place: a row with `institution: tavern` or its own).

## How to run the proof
`npx vitest run --maxWorkers=2 tests/domain/coherence/round2Road.test.js tests/domain/coherence/round2RoadTolls.test.js tests/domain/facts/groundsStanding.test.js tests/domain/display/descForThePlace.test.js`
The two sweeps are red on the start commit in twelve of their fifteen cases.

## Every new sentence, letter for letter (straight marks here, curly on the page)
In `src/data/institutionDescNeeds.js`:
1. A walled yard where merchants, their animals, and their goods can spend the night in safety. Water, fodder, and a guard can be had for a fee.
2. A large walled compound for overland merchants: stabling for horses and mules, locked storage, a well, and sleeping quarters for fifty.
3. The camp fells and stacks timber by the season, whenever timber can be had.
4. A camp of fellers and a yard where the logs are stacked. It lives by timber, whenever timber can be had.
5. Several mills, most of them under licence, where the grain is ground.
6. Takes wild birds with nets, traps, and trained birds, and sells them to the households here.
7. Nets, traps, and drying racks, kept by households whose trade is fishing.
8. Racks for drying and salting fish, whenever fish can be had.
9. An open stall or small covered market for fish, dried or salted, whenever fish can be had.
10. Turns hides to leather with oak bark, whenever hides can be had, for shoes, harness, and straps. It smells foul, and stands well apart from the houses.
11. A yard of skilled shipwrights, who build and repair vessels. It needs timber, iron fittings, and a good deal of money.
12. Sheds and a broad yard, where heavy goods are loaded and unloaded.
13. The office keeps order where goods are unloaded, and collects the fees.
14. Carries heavy goods, passengers, and supplies for the army, some on fixed runs and some for hire.
15. A family of ferrymen lives here, and owns a flat-bottomed boat.
16. Boatbuilders work here, and make and mend small flat-bottomed craft.
17. Sells road maps and regional surveys, and takes commissions to survey estates or sketch dungeons. Older maps are kept for reference. Adventurers, merchants, and army scouts all stop here.
18. A room over the stable and a shared meal, for the few who come this way.
19. The one inn here, with rooms, stabling, and a common meal. Few travellers come this way.
20. A fortified place to stop for the night, with stabling, a well, and plain provisions. There is room for animals and loaded wagons.
21. A yard where carters, teamsters, and drivers of pack animals can be hired. They belong to no guild.
22. Several inns, for the few travellers who come this way.
23. A large inn with stabling for many horses, and meals served at set hours.
24. An office where merchants register their goods, hire guards, and join in one another's ventures.
25. A guild of carters, teamsters, and drivers of pack animals, who move goods for hire.
26. A bridge with a toll house. The keeper takes the passage fees, which are few, and sees to simple upkeep.
27. Offices where caravan masters, merchants, and armed escorts do business, and have their disputes settled.
28. A guild house that deals in news. It checks one report against another in its archive, and sells an answer in writing at a fixed price.
29. Bowyers and fletchers under one guild. They make standard arrows by the sheaf and special broadheads, and composite bows to order.
30. Markets held every day.
31. Several market squares, open all year.
32. Several lasting markets, each with a trade of its own: grain, livestock, cloth, metals, or rare goods.
33. Several inns, for merchants, travellers, and those who stay for months.
34. Stables, horse dealers, and farriers, where anyone who needs a new mount can find one.
35. Furriers and fur dealers, side by side. Good fur is a luxury, and fetches a high price.
36. Public baths with heated water. Some people come to meet their friends, and others suspect the place of vice. Nowhere here is better for rumour and news.
37. A permanent, licensed market for the trade in people, with holding compounds, brokers' offices, and the clerks and lenders who serve them.
38. Great banks, which lend across borders, write letters of credit, and deal in foreign coin.
39. Several smiths: farriers, toolsmiths, and general forges.
40. Several bakers, whose weights and prices the guild sets.
41. Several bakers, who sell their bread to the households here.
42. Several houses of worship.
43. The seat of a high priest.
44. The seat of the region's highest priest. Pilgrims come to it.
45. The seat of the region's highest priest.
46. Several burial grounds, with one roll of the dead between them.
47. Several hospitals and infirmaries, run as one.
48. Several aqueducts, with cisterns and fountains.
49. A palace, with ministries, audience halls, and offices.
50. Officials and clerks do the town's daily business between them, whoever gives the orders.
51. Soldiers are quartered in several places at once.
52. Several gaming houses, close together.
53. Mages live and work side by side here, among towers, workshops, libraries, and merchants of reagents.
54. Brothels, which the law allows or only tolerates.
55. Organized prostitution, held to a few houses.
56. The home of a powerful spellcaster.
In `src/domain/display/institutionDescPlain.js`:
57. Levies duties on goods that come and go by water or by road. Run by royal or municipal officials.
58. Duties are taken here on goods that come and go by water or by road. Royal or municipal officers run it.
59. Levies charged on all trade in and out by water or by road, collected by sworn officials.
60. Cuts peat in season and dries it in blocks, for people to burn at home in winter.
61. Cuts peat and dries it into blocks for the winter hearth. The work is seasonal.
62. Digs peat while the season lasts, and sells it in dried blocks for the winter's fires.
In `src/data/placeLines.js` (services, an income, stored arrivals):
63. Several gangs, each running protection on its own ground.
64. Soldiers are posted in several places.
65. Several market squares, where people buy what they need.
66. Monastic schools that teach reading and other basics.
67. They know who goes where, and will sell it.
68. Run the pickpockets, burglars, and robbers here.
69. Access to libraries and other places of study.
70. Rare medicines and treatments, found by asking round.
71. Last rites, and a place in one of the grounds here.
72. Runs the offices and officers here.
73. The congregations settle feast days and shared observances between them.
74. Duties on goods sold in each market square
75. Hammering from the forge carries (all over the place).
76. The forge at (the place) is short of iron or charcoal, and quiet (more often than not).
77. (Forge smoke lies over the whole place,) and the anvil rings all day long.
78. and the anvil rings now and then
79. The smithy can be heard at work all over (the place).
80. The smithy at (the place) is quieter than it ought to be
81. The forge at (the place) is cold: there is no iron (left to make blades from).
82. The forge is making something meant for a war
83. Carts of grain rattle off towards the mill
In `src/data/houseNameLinesByCulture.js`:
84. The notables here see to the (size)'s common affairs
85. The leading notables here see to the (size)'s common business
86. A council of the elders
87. A loose council of the elders
88. The elders gather
In `src/data/dailyLife/dawnWork.js`:
89. The forge fires are lit before sunrise, and the first hammering is heard as it grows light.
In `src/generators/economy/economicState.js`:
90. Duties on the goods that are landed and loaded here.
91. Tolls on the boats and the goods that pass on the river.
92. Tolls taken on the road over the pass.
In the second reading, `src/data/institutionDescNeeds.js`:
93. No lord has a man here. The elders settle shared affairs by agreement.
94. The oldest or most respected person here guides what is decided, and holds no office.
95. The steward collects the rents for the lord and holds people here to their duties.
96. Local people, organized to defend the place. They muster against raiders and monsters. (a line of the militia's own pool)
97. A shaft or working dug for iron ore, coal, or stone. The poorest do the digging.
98. A quarry for building stone, its workings laid out in order.
99. The official voice, reading out proclamations, prices, and news at set hours.
and `src/data/placeLines.js`:
100. Write letters for people who cannot write.
101. Loads carried over a short distance.
102. Runs the offices, wards, and officers here.

## For the owner to strike
- A ground the maker forced on a place whose road does not allow it (a crossroads where no roads cross) does not count either, until the road is there.
  On "Change resources" such a ground can still be put in, in red, and stays chosen there; the Resources page does not show it. The record cannot tell a ground put in by hand from one
  that an old road left, since both stand in `resourceEdits.added`; telling them apart needs a mark of its own, which nobody asked for. The page that lists what does not go together still says so.
- Three atoms are new words of the closed vocabulary: `goods by water`, `several smithies`, `several mills`.
- A toll row that opens weighs what the toll row of a crossroads weighs.
- Camels leave the list of what is needed where the land is no desert.

## Tests set to a new truth (each with its reason beside it)
- `tests/domain/display/institutionDescShown.test.js`: one customs line, since the pair asks for goods by water.
- `tests/copy/houseDescBritish.test.js`: the walk reads each house in a town as it lies, by a river and by the sea too.
- `tests/domain/faultsBirth.test.js`: a landing on a river proves the river's fish, not the sea's fishing grounds.
- `tests/domain/coherence/pageCensusFindings.test.js`, `tests/domain/coherence/slipsEconomyWords.test.js`: fishing grounds count at the sea alone, so the made towns lie there.
- `tests/domain/resourceSites.test.js`: the planted crossroads lies where roads cross; on hills the ship timber shows the tie to the sea, since the fishing grounds have no site there.
- `tests/ui/townResourcesPage.test.jsx`: the resource put in is one that this land can hold.
- `tests/data/w2FixDataDescs.test.js` (the customs house: docks at water), `tests/data/w2FixData3Round.test.js` (the smithies that stand, not the size),
  `tests/domain/display/institutionDescPlain.test.js` (six plain lines more).
- `tests/foundry/journalMarksCrisisRows.test.js`: one share, in a river town whose gates take a toll. Its toll row is open though no toll chain runs there, since the row asks who takes a
  toll and the chain asks for a house of its own list as well: no page contradicts another, and the chair may want the row to wait for the chain.
- `tests/components/crisisStoppedRows.test.jsx`: one town re-keyed, since nobody takes a toll in the old one.
- `tests/domain/facts/groundsStanding.test.js`: the two grounds of the fish stand by the land alone.
- `tests/ui/changeLogTab.test.jsx`: a mill that came names the grain fields it proves, as the Resources page prints them.
- `tests/generators/foodDiversity.test.js`, `tests/domain/supply/supplyTownInputs.test.js`: the made places with the sea's fishing grounds lie by the sea. Every test file that names a ground of the
  road, the water or the land was read for this.
- `tests/lint/legacyFactionReaders/noLegacyFactionReaders.core.mjs`: one line number in a citation.

## The built site
`vite.config.js :: FIRSTPAINT2_LAZY_DOMAIN` pins `facts/tollTaken.js`, `display/standsToday.js` and `display/moodOfPlace.js` beside the facts they ask.
Without the three pins two chunks import each other and the built site does not start; no unit test sees it, `node scripts/boot-smoke.mjs --dist dist` does.

## What is red, and why
After the third reading, with join-7 at 7f91d9aa15: the same proof again, and every test file that names one of the seven grounds. Red beside the registers below, and red on join-7 alone too:
`personRenameReachesSentences` (K12-S10) and `aboutTown` (the drawing of Economics).
After the second reading: types, strict types, lint, build, boot smoke of both built sites, the spies' fence, `tests/domain/coherence`, `tests/domain/townEdit`, `tests/domain/facts` and the tests
that name a touched file (all but the long goldens of a birth) are green on the tree with join-7 at 38c6c9e79d, but for the registers named below. The older part of this section is from before.
Read against a copy of the start commit with r1-wealth (1bb1b79ff2) and join-7 (666032f135) merged in and nothing of this lane. After the last join the sweeps, `tests/domain/coherence`,
`tests/domain/townEdit`, the spies' fence, types, strict types, lint, build and boot smoke were run again; the long list of older tests was not. Every test below is red there too.
- The recorded goldens: `generator-golden-master.json` and those that read it (`generatorGoldenMaster`, `pipelinePinnedMode`, `pipelinePinnedChoosers`, `dmLayerGoldenIsolation`,
  `powerEconomyFreshness`, `rosterFinalUnderHeldRoster`, `nameHeldThroughAssembly`, `institutionBudgetPromise`, `x46NpcBand`), `generator-golden-master-lit.json`, the `goldenViewModel` snapshot, the pins of `safetyReaderBytes`, the committed engine bundle
  (`engineBundleReplay`, `engineGenerateBodyCap`, `engineServiceCore`, `engineServiceStoreParity`), the town of the landing page (`landingFixtureFreshness`,
  `landingChronicleTagCategory`; the bundle's rebuild, `npm run build:edge-shared`, belongs to the close), and `dossier-prose-manifest-golden.json`. Not recorded anew.
  This lane moves a row of the first in class 6 alone: a toll chain closes where nobody takes a toll (a town by a river or at a port, whose income rows stay
  figure for figure), or the toll row opens over a pass (the shares are laid anew). It moves words alone in the second.
- The registers that only shrink. Not edited. This lane adds to what they read: `presumptionClasses` (the keys of `institutionDescNeeds.js` repeat the tables' lines, the plain
  lines beside them, the lines of `placeLines.js`, `institutionDescPlain.js`), `stablePickIds` (dawn_work, craft C1), `factLayers` (two lines: the port on a river in
  `groundsStanding.js`, held equal to the forge by its test; the toll row in `economicState.js`).
- Red for other lanes' lines alone: `proseWiringCensus`, `proseComposed`, `proseNumerics`, `proseEntryContradiction`, `proseMoveGrammar`, `proseWaveGate`, `proseCorpusBytes`,
  `proseDrawnAnchors`, `samenessCensus`, `samenessHideable`, `observedShapeReaders`, `presumedThings`, `ruinFilterRoster`, `sovereigntyLightingContract`, `tuningRegister`,
  `sourceCitationIntegrity` (arm 2), `domainAnyCastBaseline`, `contractTestAntiVacuity`, `seedLoopTotality`, `siteCoherenceRatchet`, `spBandFamilies`, `appVoice`,
  `settlementMapSurfaceAllowlist`, `pageClashCensus` (the pages print less than its register), `poolDominance`, `builderModeName`, `styleLaw`, `usageCodes`, `seedNeverRendered`, `labelJoins`, `titleKeyDoor127`, `generationForkRegistry`, `generationForkCensus`, `mergeLadderHeldKeys`,
  `powerKindNameReads`, `pdfCureIncomeMixServed`, `editWorldFactResources`, `worldFactRederive`, `faultsNeed`, `bar4HousesPresumptions` (d), `finalRecordCensus`,
  `institutionsInverted`, `searchResultsAsPage` (one tie on a shared page), `styleShorthandLonghand`.
- `npm run verify:dist` runs to its end and is red. The two built sites start, the ordinary one and the one of production (`VITE_ENGINE_REMOTE=true`). Red are the tests of the engine's
  service, since the committed bundle is older than `applyTownChange`; the landing page's town; and three sizes, all over their ceiling on join-7 alone too: the worker, the engine
  chunk and `data-lazy`. This branch adds a little to each beside join-7, a part of it the table of needs.
Some tests with a time limit (`powerCards`, `ordering`, `crisisCastsAnew`, `crisisPutBackStands`) can go over it on a crowded machine; run alone they are green.
