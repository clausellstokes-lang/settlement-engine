# Every list of the site: its groups, its order

FILED BY THE CHAIR, 2026-12-22. Where this table and the seat pages differ, the seat pages stand. One thing is ruled otherwise than the table says, by the owner's word of 03:38 UTC ("Don't separate what is coherent and not, that is what the red is for and the warning of what is needed on the right column. Keep it alphabetized."): on the adding pages every group is one run A to Z, black and red together; what fits is never put first; the words about what is not normally forged stand once at the top of the page and never over a group. Wherever the table says "fits first" or "the warning" for those pages, this stands instead. The Forge form follows the same law. Rows of the Power page and of the Compendium's powers belong to the builders of the governments. The starred lists of "What keeps its own order" are shown to the owner.

Settled on 2026-12-22 from the seven readers' files (533 entries) and the code itself, then gone over by an adversary who tried to break it (his changes are the last part). Lines of code: the adding and person pages in the tree folds3 (74b85541fd), everything else in nofolds (cb1d721e76); a line can have moved by a few, so find the name, not the number. Names are the new ones of the approved wording rows ("row 415") and of the judged rows of the Compendium, the print and the Foundry module ("U18-r083").

## In short

1. 559 lists stand on the site; 310 change and 249 stay. 66 of those that change are behind closed doors. 6 are already built on the words lanes and only wait for the join.
2. One kind of thing, one grouping: institutions by their eleven groups, services by their eleven kinds, goods by SIX kinds (Agricultural, Luxury, Manufactured, Processed food, Raw materials, Services), resources by their four, people by the power they belong to; powers and crises have no groups.
3. On the adding pages what fits stands first in every group, however short, then the one warning, then what does not fit, each part A to Z; where nothing at all fits, the warning is said once at the head.
4. First stands the empty choice, then All or Random, then the choice already made for you (Balanced, Neutral, Recent, Mixed); then A to Z; a catch-all or an open choice (Other, special, Custom) last. A choice that means "none of these" as a kind (Isolated) stands after them.
5. What keeps an order keeps it because the page shows why (a size, a price, a date, a share, a mark, a best match); twelve that the owner may want to strike wear a star.

## THE THREE THINGS SETTLED

**One grouping for one kind of thing.**

- Institutions: Adventuring, Crafts, Criminal, Defence, Economy, Entertainment, Exotic, Government, Infrastructure, Magic, Religious. On the Forge, the adding page, the choice of a person's house, the Institutions page, the Compendium, the print and the module.
- Services: Civic and financial, Criminal services, Employment, Entertainment, Food and drink, Goods and crafts, Healing and faith, Information, Lodging, Magical services, Transport. On the Services page, the Forge, the print, the module and custom content.
- Goods: the six kinds, wherever goods are CHOSEN from a long list (the Forge, both sides of the adding page, custom content). The Forge already prints these six beside each good, and both sides fit them. The eleven needs of the supply chains (the groups of row 423) are not used for goods: they put Leather goods and Cavalry mounts under Food security and Cargo barges under Raw materials and fuel, and the thirteen goods that stand only among the imports have no need at all. They stay on Economics, over the chains, which is what they sort. This changes row 423 in one thing, the names of the groups; its A to Z stands.
- Goods a settlement HAS (Economics, a neighbour, the print): one short flat list, A to Z.
- Resources: land, subterranean, water, special last where they are chosen; on the Resources page by the state of the ground, which is another question.
- People: by power, as on the NPCs page, wherever a whole settlement's people are listed; a box to pick one person from is one list A to Z.
- Powers: by share where the share is printed, else A to Z. Crises: A to Z where one is chosen or looked up, worst first where a settlement has them. Quarrels: worst first everywhere.
- Lands, trade routes, traditions, ties between neighbours: the same A to Z on the Forge, the Compendium, the Gallery and the map.

**What fits first.** Yes, also in a short group: the red names stay together under one warning, and a group of three reads as easily as one of thirty. Groups never move by how much of them fits. Where all fits there is no warning; where nothing in a group fits the warning leads it; where nothing on a whole side fits (every export, in the town of 1,133 people used for the check) it is said once at the head and not six times. A search keeps best match first inside each half.

**What a sort must not touch.** Six things on the site go by place: a note, a word or a voice kept in a second list beside the first (pair the two, then sort); "said once, under the first" (sort, then say it); a cut to the first few; a number printed beside a thing and quoted elsewhere; the keyboard's arrows, which walk the list in memory and not the page; and a box that opens on the first of its list. And the forge's dice, which draw by place: no table of the data is ever sorted. For the cuts: where the first few were put first for a reason (outputs, a maker's own tags, a house's products) cut first and sort what is left; where all are equal (neighbours, names to pick, chains) sort first and cut after, and which ones show will change.

**The printed word is the only key** in rows 20, 35, 36, 48, 49, 51, 53 and 69, and wherever a list stands on a page that others read. Never leave a gap, a number or a count where a thing was left out; none of these rows does.

**What stands first.** Point 4 above. "All" is first wherever it is offered. On the Forge Balanced leads because it is the choice already made; on the Compendium, where nothing is chosen, it stands in its place A to Z.

## WHAT CHANGES

219 rows in 38 parts, one commit a part, in this order. Do it after the words lanes are joined: they move the same lines and rename the labels. The second column keeps today's name of a page or part where a new one is coming, so that it can be found. Rules for every row: sort where the list is DRAWN, never the stored record nor the data's table; sort by the name as PRINTED; the only helpers are compareNames, orderByName and orderByGroup of src/design/organic/lookOrder.js; no new box, fold, control or word. "What else reads the order" says whether anything goes by the PLACE of a thing in the list (a note beside it, a number, the keyboard, a starting choice, a cut, the forge's dice); where it says YES, read it before a line is moved. "Tests" says what pins today's order and what it should read; "run" means the test reads the list and was not seen to pin its order. The last column is the readers' own entry (A adding, F forge, P settlement-people, L settlement-land, C compendium, G library-gallery, R rest), where the example and today's order stand.

### Part 0. The words of the groups (print steps; no order moves, no list is counted here)

| | Labels | Where | What they should read |
|---|---|---|---|
| W1 | the service kinds | src/domain/display/servicesDisplay.js, src/domain/customCategories.js (rows 548, 551 and 554 are built on lane/new-words-6 with "&") | the eleven above, with "and" |
| W2 | the needs over the supply chains | GROUPING_PRINTED in src/data/categoryVocabulary.js (rows 406, 421 and 563 are built on lane/new-words-5 with "&") | Arcane and magical, Defence and security, Entertainment and culture, Food security, Healing and medicine, Knowledge and information, Manufacturing and crafts, Raw materials and fuel, Religion and civic, Trade and transit, Underground economy |
| W3 | the five threats | src/domain/display/threatAssessment.js, at the print | Beasts and monsters, Disasters and famine, Economic survival, Internal security, Invasion and war |
| W4 | the group Defense of the institutions | every place that prints the stored word raw: TownAddingPage.jsx (the heading and its mark), TownPersonPage.jsx (built on lane/new-words-5), institutionsView.js, Institutions.jsx | Defence, through printedGroupingOf |
| W5 | one crisis | the crises' printed names | Beast and raider threat |

The approved rows wrote "&" in some of these names; the later word is "and", so W1, W2 and W5 change those rows and nothing else. Tests that hold the old words follow: grep each label before the commit.

### Part 1. Adding an institution, a trade good, a crisis

src/components/townPages/TownAddingPage.jsx and its helpers (lines of folds3). The try-out's A to Z is in a patch only; the committed page has none of it.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 1 | Add an institution: the eleven groups, and "Jump to" | src/domain/townEdit/institutionChoices.js:71 (byClass Map filled in the catalogue order), :89 (groups), drawn at src/components/townPages/TownAddingPage.jsx:465 (sized.map, not ordered there); src/components/organic/SectionList.jsx:101 reads every [data-lk-mark] in page order; marks set at TownAddingPage.jsx:468 (data-lk-mark={g.category}); the mark is a word the reader sees, the id tp-class-<slug> is the address and stays | Groups A to Z by the word printed: Adventuring, Crafts, Criminal, Defence, Economy, Entertainment, Exotic, Government, Infrastructure, Magic, Religious; the heading and the bookmark's line print Defence. "Jump to" follows by itself. The bookmark's mark on a heading must be the PRINTED word too: it prints Defense today. | orderByName(groups, g => printedGroupingOf(g.category)) where they are drawn; print the same call | The bookmark reads the headings off the page in their order, so it follows. Addresses are by name. | tests/ui/townPagesOpenList.test.jsx F2 reads the catalogue's order: should read A to Z; tests/domain/townEdit/institutionChoices.test.js:49 stays (stored order) | A1, A5 |
| 2 | Add an institution: the names inside one group | src/components/townPages/TownAddingPage.jsx:182 (Names: fitFirst(orderByName(rows, nameOf))) and :470 (nameOf = instName); before the try-out: addingGroups.js:12 fitFirst over the catalogue order, ChoiceGroup line 159 | In every group: what fits A to Z by the name printed, then the one warning, then what does not fit A to Z. | fitFirst(orderByName(rows, nameOf)), nameOf = the name the row prints | Nothing by place: a press adds by name. The stored catalogue order stays (the forge draws over it). | tests/ui/townPagesOpenList.test.jsx F2: names A to Z inside each half, one warning between; tests/ui/townPagesYesNo.test.jsx run | A2 |
| 3 | Add an institution, Add a trade good: the search results | src/components/townPages/addingSearch.js:40 (hits.sort by score, then data order), called at TownAddingPage.jsx:301; src/components/townPages/addingSearch.js:40; TownAddingPage.jsx:303-306 | What fits before what does not, and best match first in each half, as now; EQUAL matches A to Z by the name printed. The try-out (a patch only; it is no longer in the folds3 tree) sent the search results through the same A to Z sort as the full list and so lost the best match: the results must go round it, by fitFirst alone. | addingSearch.js:40, second key compareNames(printed a, printed b) | Data order is today's tie-break (a.order - b.order): replace that second key and nothing else. | tests/ui/townPagesAddingSearch.test.jsx: equal scores should read A to Z | A4, A20 |
| 4 | Add a trade good, Exports: the groups | src/domain/townEdit/goodFit.js:50-93, :240-249 (goodChoices); drawn at TownAddingPage.jsx:432 | SIX groups A to Z: Agricultural, Luxury, Manufactured, Processed food, Raw materials, Services (THE GOODS below), in place of the eleven needs of the supply chains. An empty group is not printed. | a new table beside the goods, label to kind; orderByGroup(rows, {nameOf: printed name, groupOf: kindOfGood}) | Nothing by place. The stored universe keeps its needs: the fit test reads them. | tests/domain/townEdit/goodFit.test.js:45-54 and :100-114 stay (the stored universe keeps its needs); add one case: every listed good has a kind | A17 |
| 5 | Add a trade good, Exports: the goods inside a group | src/components/townPages/TownAddingPage.jsx:182-191 (Names), :442 (nameOf = r.label); domain/townEdit/goodFit.js:92 (universe order) | What fits A to Z by the name printed (goodNamePrinted), the warning, what does not fit A to Z. Where NOTHING on the side fits, the warning is said once at the side's head and not over each group. The search results go round this sort too (see 3). | fitFirst(orderByName(rows, r => goodNamePrinted(r.label))) | Nothing by place. | tests/ui/townPagesOpenList.test.jsx: "one warning in every group with unfit entries" should read "or one at the list's head, where nothing fits" | A18 |
| 6 | Add a trade good, Imports: the one flat list | src/domain/townEdit/houseGoods.js:116; drawn at TownAddingPage.jsx:432 ("Suits {town}" then one group "The rest") | The same six groups as the exports, same order, same rule of fits first; never one list of two hundred. | as the two rows above, over importChoices() | Nothing by place. | tests/domain/townEdit/houseGoods.test.js stays (the choices, not their order) | A19 |
| 7 | Add a crisis: the list of crises | src/domain/townEdit/crisisChoices.js:30 (Object.entries(STRESS_TYPE_MAP), the catalogue order); drawn at TownAddingPage.jsx:453 (Names, nameOf = sentenceCase(label)) | One list A to Z by the name printed, no groups; fits first, the warning, then the rest. | fitFirst(orderByName(crises, c => sentenceCase(c.label))) | Nothing by place; but never sort STRESS_TYPE_MAP itself: the forge draws over it. | tests/ui/townPagesCrisisMark.test.jsx run; tests/domain/townEdit/crisisFit.test.js stays | A16 |
| 8 | Adding pages (institution, crisis, trade, person): "What changes", the lines under Added, Changed, Removed and Left as it was | src/components/townPages/TownAddingPage.jsx:97 (summary builds each list in the door's delta order), drawn at :488; person page: TownPersonPage.jsx:445 | Inside each part the lines A to Z as printed; the parts keep Added, Changed, Removed, Left as it was. Not on the page of who backs a house: there the lines are those of row 19 and must not be sorted a second time as one run. | orderByName(list, w => w) at the four lists, on the person page too | Nothing by place: a press on the page prints the whole step again. | tests/ui/townPagesChanged.test.jsx:32-33 pins today's order: should read NPCs before Under siege before War Council, and Economics, Institutions, NPCs, Power | A7 |
| 9 | Add an institution and the Compendium: the "Backing" line of an opened institution | src/domain/compendium/institutionFacts.js:85-89 (sorted by share, then archetype), drawn at TownAddingPage.jsx:80 (factRows; not drawn in the try-out); src/components/compendium/CatalogTabs.jsx:445 (InstitutionFacts, f.backing) | A to Z by the power's printed name, like "Backs" on the Institutions page. Today it is by share, and no share is printed, so nobody can see why. | orderByName(f.backing, printed name) at the draw; the shares stay in the record | The strongest backer is not named anywhere as first; the shares stay in the record. | tests/ui/compendiumInstitutionsPage.test.jsx run; none found that pins the order | A10, C25 |
| 10 | Add an institution and the Compendium: the "Services" line of an opened institution | src/domain/compendium/institutionFacts.js:90 (Object.keys of the service table), drawn at TownAddingPage.jsx:80-87 (factRows); src/components/compendium/CatalogTabs.jsx:448 (NamedList names={f.services}) | A to Z by the service name printed. | orderByName(f.services, printed name) at both draws | Nothing by place. | tests/ui/compendiumInstitutionsPage.test.jsx and compendiumGrammar.test.jsx (links in services) run | A11, C26 |
| 11 | Add an institution and the Compendium: "Flows into" | src/domain/compendium/institutionFacts.js:57-61 and :91 (the outputs in the order the chains give them), drawn at TownAddingPage.jsx:80; src/components/compendium/CatalogTabs.jsx:450 (f.flowsInto.join) | A to Z by the good as printed (goodNamePrinted first). | orderByName(f.flowsInto.map(goodNamePrinted), g => g) | Nothing by place. | tests/ui/compendiumInstitutionsPage.test.jsx run | A12, C27 |
| 12 | Add an institution: "Takes in" and the name lists inside the reasons | src/copy/townFit.js:146 (takesInSentence), :106 (needs-institution), :118 (excluded-by), :129 (absorbed-by); joinWords at :30 | A to Z by the printed name, inside each sentence. | orderByName(names, n => inst(n, record)) | Nothing: whole sentences. joinWords must not sort by itself, it also joins things that are steps. | no pin found; run the tests of src/copy/townFit.js | A13 |
| 13 | Adding pages: the words listed inside a reason (routes, lands, resources) | src/copy/townFit.js:108-113 (routes, orTerrain, terrain-needed), :115 (resource-forbidden), :254-260 (resources of a good) | A to Z by the word printed. | orderByName(words, w => w) before the words are joined | Nothing. | none found that pins several words | A14 |

### Part 2. Adding and changing a person; who an institution backs

src/components/townPages/TownPersonPage.jsx, backsProjection.js (folds3).

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 14 | Add an NPC: the Affiliation dropdown | src/components/townPages/TownPersonPage.jsx:365-379, drawn at :408; order made in src/components/new/tabs/institutionsView.js:38-44 (orderedRoll: orderByGroup by category, then by label) | Unaffiliated first; then the eleven groups A to Z, houses A to Z; a group stands ONCE (today the fabric of the place can open a second group of the same word). | orderByGroup([...houses, ...fabric], {nameOf: label, groupOf: printedGroupingOf(category)}) | The box finds a house by its id. | tests/ui/townPagesNewPersonOrder.test.jsx:93-101 holds; add: no group twice | A23, P65 |
| 15 | Add an NPC: the Role list under the role line | src/components/townPages/TownPersonPage.jsx:381 (roleOptions) and :424; src/domain/townEdit/addPerson.js:106 (addablePersonRoles = Object.keys(POOL_BY_TITLE)) | BUILT on lane/new-words-5-2026-12-21; join it, then check. Roles A to Z as printed ("the miller" is Miller, under M). | done: orderByName(roles, roleWords) | The box finds a role by its stored word. Never sort POOL_BY_TITLE: the forge draws a role over it. | tests/ui/townPagesNewPersonOrder.test.jsx:115-128 run | A24, P61 |
| 16 | A person's page: Temperament, Flaw | src/domain/townEdit/personAttribute.js (the lister for this part), drawn at src/components/townPages/TownPersonPage.jsx:316-345 (options, rows, option.map) | BUILT on lane/new-words-5-2026-12-21; join it, then check. Temperament and Flaw A to Z, every word in its place, the chosen one among them with its mark (the lane does this; it does not hold the chosen one at the head). | done | THE DICE draw by place over the lister's own list (personAttribute.js: options[Math.floor(random * length)]): sort only the drawn copy, never the lister. | tests/ui/townPagesPersonDice.test.jsx, townPagesPersonQuill.test.jsx run | A25, A26, P62 |
| 17 | A person's page: Goal this season, Goal in life, Secret, How they deal, Hook | src/domain/townEdit/personAttribute.js (the lister for this part), drawn at src/components/townPages/TownPersonPage.jsx:316-345 (options, rows, option.map) | Every line A to Z by the line printed, the chosen one in its place with its mark. NOT the chosen one first: a pressed line would jump to the head under the mouse, and the lane does not do it for Temperament and Flaw either. How they deal is sorted by the behaviour it prints, not by its stored name; equal lines by the stored name. | orderByName(options, printed line); the notes found by the option | YES, TWICE. In folds3 the note under a line is paired BY PLACE (rows[i]): sorting the options alone puts the wrong stakes under a secret and the wrong behaviour under a manner. On lane/new-words-5 it is found by the option (rows[inOrder.indexOf(option)]): build only over that lane, or pair option and note before the sort. And the dice draw by place over the lister: leave the lister. | tests/ui/townPagesPersonGoalLine.test.jsx, townPagesPersonDice.test.jsx run; no pin found | A27, A28, A29, A30, A31, P63 |
| 18 | A person's page: Tie (the people a tie may be drawn to) | src/domain/townEdit/personAttribute.js (the lister for this part), drawn at src/components/townPages/TownPersonPage.jsx:316-345 (options, rows, option.map) | A to Z by the person's name (the options are ids: sort by the name looked up). | orderByName(options, words) | The dice, as 16. The options are ids, so a press is by id. | tests/ui/townPagesConnections.test.jsx run | A32, P64 |
| 19 | Who a house backs: the projection lines under "What changes" | src/components/townPages/backsProjection.js:58-71 (loops over the roster's Map in the record's order) | The kinds of line keep their order; inside a kind the powers A to Z. | orderByName over the roster names before the loop (backsProjection.js:58) | Nothing: each line looks its power up by name. | tests/ui/townBacksProjection.test.js:70-75 pins Town Mayor before Merchant Guilds: should read Merchant Guilds first; the village and the city cases hold | A34, P67 |
| 20 | The Rumours editing page: the dropdown "where it is heard" | nofolds/src/components/townPages/TownRumoursPage.jsx:75 (houses: orderByName over the raw roster names), :258-268 (HeardPick) | None first; then the houses A to Z by the name each option PRINTS (today sorted by the stored name). | orderByName(houses, printed label) | The box finds a house by the stored name it holds; only the order and the printed word change. | tests/ui/townRumoursPage.test.jsx run | A39, L62 |

### Part 3. The Forge form

src/components/ConfigurationPanel.jsx and src/components/generate/*. Build over lane/new-words-11 (it holds FORM 1) and lane/new-words-12. ALL the form's orders in one commit, because one committed list pins them.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 21 | Forge, Archetype section (Basic and Advanced): the chips of archetypes under their group labels | src/components/generate/characterPresets.js:44 (ARCHETYPE_GROUPS), drawn at CharacterPresetCard.jsx:165 | Random (Advanced), then Neutral with Balanced, then the groups A to Z: Arcane, Civic, Criminal, Economic, Military, Religious; the names in each A to Z; Custom last. | orderByGroup(archetypes, {nameOf, groupOf}) after the two that stand apart | Nothing by place: chips are found by key (ARCHETYPE_GROUPS is read by CharacterPresetCard.jsx alone). Neutral and Civic each hold one name today (Balanced; Safe province capital); they are the site's own groups and stay. | the committed lists tests/components/createAdvancedCensus.expected.json and createBasicCensus.expected.json hold the options in today's order: make them again and read the change by eye; tests/components/sectionSearch.test.jsx reads the same file; tests/components/characterPresets tests read keys | F3 |
| 22 | Forge, Advanced form, under the archetypes: the five Priorities sliders | src/components/generate/PrioritySliders.jsx:36 | Crime, Economy, Magic, Military, Religion (Magic left out where there is none). | orderByName(sliders, s => s.label) | Nothing: each slider holds its own key. | the committed lists tests/components/createAdvancedCensus.expected.json and createBasicCensus.expected.json hold the options in today's order: make them again and read the change by eye; tests/components/sectionSearch.test.jsx reads the same file | F4 |
| 23 | Forge form, Trade route dropdown | src/components/ConfigurationPanel.jsx:345-351 | Random first; then Crossroads, Mountain pass, Port, River, Road; Isolated last (it is the lack of a route: second pass U18-r083, the same on every page). | orderByName over the five, Isolated after | Random stays the starting choice; the value is stored by key. | the committed lists tests/components/createAdvancedCensus.expected.json and createBasicCensus.expected.json hold the options in today's order: make them again and read the change by eye; tests/components/sectionSearch.test.jsx reads the same file | F7 |
| 24 | Forge form, Terrain dropdown | src/components/ConfigurationPanel.jsx:356-363 | "From the trade route" first; then Coastal, Desert, Farmland, Forest, Mountain, River valley, Rolling hills. | orderByName(terrains, printed label) | The value is stored by key. The table of terrains is not touched. | the committed lists tests/components/createAdvancedCensus.expected.json and createBasicCensus.expected.json hold the options in today's order: make them again and read the change by eye; tests/components/sectionSearch.test.jsx reads the same file; tests/generators/terrainOverrideResolution.test.js stays | F8 |
| 25 | Forge form, Cultural tradition dropdown | src/components/ConfigurationPanel.jsx:371-375 | Random, Mixed, then the traditions A to Z by the label printed. | orderByName(CULTURAL_TRADITION_OPTIONS, o => o.label) | The value is stored by key; Random and Mixed stay first. | the committed lists tests/components/createAdvancedCensus.expected.json and createBasicCensus.expected.json hold the options in today's order: make them again and read the change by eye; tests/components/sectionSearch.test.jsx reads the same file | F9 |
| 26 | Forge form, Themes, when Custom boundaries is chosen: the 'Themes allowed' tick boxes | src/components/ConfigurationPanel.jsx:21-26 (CONTENT_BOUNDARY_OPTIONS), drawn at :416 | Hard-drug trade and use, Human trafficking, Slavery and forced labour (Torture leaves by row 295). | orderByName(options, o => o[1]) | Stored by key. | the committed lists tests/components/createAdvancedCensus.expected.json and createBasicCensus.expected.json hold the options in today's order: make them again and read the change by eye; tests/components/sectionSearch.test.jsx reads the same file | F11 |
| 27 | Forge Advanced form, Resources and stress: Nearby resources (groups and chips) | src/components/ConfigurationPanel.jsx:164 (byCategory, sorted by label) and :199 (groups sorted by localeCompare); chips printed at :202-240 | The four kinds: land, subterranean, water, then special last (it is the catch-all); names A to Z by the name PRINTED. | orderByGroup(resources, {nameOf: printed name, groupOf: category, catchAll: ["special"]}) | Toggles are stored by key. Never sort the resource table: the forge draws over it. | the committed lists tests/components/createAdvancedCensus.expected.json and createBasicCensus.expected.json hold the options in today's order: make them again and read the change by eye; tests/components/sectionSearch.test.jsx reads the same file; tests/components/crossroadsRequiredAccess.test.jsx run | F15 |
| 28 | Forge, Resources and crises: the crises | src/components/ConfigurationPanel.jsx:100 (allKeys = Object.keys(STRESS_TYPE_MAP)), drawn at :115 | BUILT on lane/new-words-5-2026-12-21; join it, then check. The fifteen crises A to Z as printed. | done: orderByName | Stored by key. | as the lists above | F16 |
| 29 | Forge Advanced form, Institutions fold: the notes under the strip about a required house | src/components/forcedHouseNotes.js:35 (read by InstitutionalGrid.jsx:441) | A to Z by the house the line begins with. | orderByName(notes, printed house) at InstitutionalGrid.jsx:441 | Nothing. | tests/components/forcedHouseNotes.test.jsx pins what the function RETURNS: leave the function, sort at the draw | F23 |
| 30 | Forge Advanced form, Services fold: the house headings | src/components/ServicesTogglePanel.jsx:237 (Object.entries(filtered).sort(localeCompare on the menu key)); printed at :258 as catalogNames[0] // svcKey | BUILT but for the comparison on lane/new-words-12-2026-12-21. Houses A to Z by the name printed. | replace localeCompare by compareNames (ServicesTogglePanel.jsx:237) | Toggles by key. Confirmed on lane 12: line 238 there still uses localeCompare. | the committed lists tests/components/createAdvancedCensus.expected.json and createBasicCensus.expected.json hold the options in today's order: make them again and read the change by eye; tests/components/sectionSearch.test.jsx reads the same file | F24 |
| 31 | Forge Advanced form, Services fold: the services inside an opened house | src/components/ServicesTogglePanel.jsx:242 and :269 (svcEntries, Object.entries(services)) | Inside a house: the eleven service kinds the row already prints, A to Z, services A to Z; a kind with one service prints as the others do. | orderByGroup(svcEntries, {nameOf: printed name, groupOf: serviceLabel(classifyService(..))}) | Toggles by key. | tests/components/servicesExcludeHolds.test.jsx, tests/ui/servicesTogglePanelKey.test.jsx read by name: run | F25 |
| 32 | Forge, the fold Exports: the goods | src/components/TradeDynamicsPanel.jsx:125 (goodsShown: sort by name.localeCompare); drawn at :246 and :256 | The six kinds of goods A to Z, with their headings; "Enslaved persons" (the data's word is "trade", which is not printed) last with no heading. A line with no heading that stands right under the Services reads as one more service: leave the gap of a new group before it. | orderByGroup(goods, {nameOf: goodNamePrinted, groupOf: heading of good.category}) | Toggles by the good's stored name. | tests/components/tradeDynamicsGoodsSource.test.js sorts both sides, stays; toggleGridBulkControls.test.jsx run | F26 |
| 33 | Forge form, 'Your choices' close-out above the Forge button: the six facts | src/components/generate/WizardCloseout.jsx:146 | The order the fields stand on the form: Size, Trade route, Cultural tradition, Themes, Regional threat, Magic in the world. | move the entries (WizardCloseout.jsx:146) | Nothing. | tests/components/wizardCloseout.test.js finds by label; createFormFrame.test.jsx:598 run | F27 |

### Part 4. Overview

src/components/new/tabs/OverviewTab.jsx.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 34 | Overview, Systems Health register | src/components/new/tabs/OverviewTab.jsx:275 | The five word rows A to Z: Defence, Outlook, Prosperity, Reliance on magic, Safety; then the bars A to Z: Economic resilience, Food security, Magical capability, Monster defence. Nothing on the page says why Prosperity stands first. Each run is a run only as long as its rows are of one form (a word; a bar): sort the two runs apart, not the whole list. | orderByName over each of the two runs of healthRows | Nothing by place. One reader wanted it kept with Prosperity first, as the headline; the page itself says nothing of a headline, so the change stands. | tests/ui/generalDeskTabFlow.test.js reads the rows by label: run | P1 |
| 35 | Overview, Tensions and Conflicts, the conflicts | src/components/new/tabs/OverviewTab.jsx:374 | Worst first by the word each PRINTS, then A to Z by the first party. This page prints only High and Moderate (a low quarrel prints Moderate): sort by those two words. Relationships and its print have High, Moderate and Low. | sort by the word's step, then compareNames | The eye finds a quarrel by its own address, not by its place. | tests/components/dossierTrim.test.jsx reads the text only | P4 |

### Part 5. Power

src/components/new/tabs/PowerTab.jsx.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 36 | Power, "The Powers" roster on a players' or shared page where no share is known | src/components/new/tabs/PowerTab.jsx:191 | Where a reader is told no share: A to Z by the name printed. | call rosterShownOf in rosterRowsOf in both cases: it is A to Z already where a share is not printed | YES, one thing: a sentence two powers share is printed only under the first of them (shownAbove). Sort before that is worked out, as rosterRowsOf does. The place in the record (at) stays each row's own. | tests/ui/powerRegisterProves.test.jsx, tests/components/powerStrata.test.jsx run | P10 |

### Part 6. NPCs

src/components/new/tabs/NPCsTab.jsx, peopleView.js, UnaffiliatesSection.jsx.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 37 | People, people whose details are served by name alone | src/components/new/tabs/NPCsTab.jsx:262 | A to Z by the name as printed, after the groups (they have no power to group by). | orderByName(cards, name) | Nothing by place. | tests/security/editPageNameOnly.test.jsx run (HELD: a hidden name is touched) | P19 |
| 38 | People, a person's card, the ties (own ties and ties held to them) | src/components/new/tabs/peopleView.js:181 | Own ties first, then ties held to them; in each run by the kind printed, A to Z, then the other person A to Z. | orderByGroup(ties, {nameOf: other name, groupOf: typeName}) | Nothing by place. | tests/components/npcCardStanding.test.jsx, tests/ui/peopleRollProves.test.jsx run | P22 |

### Part 7. Relationships

src/components/new/tabs/RelationshipsTab.jsx, relationshipsView.js. Build over lane/new-words-8, which moves Active conflicts above the people's ties (row 661).

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 39 | Relationships, "Neighbours" (linked settlements) | src/components/new/tabs/RelationshipsTab.jsx:250 | Under "Neighbours": by the kind of tie printed, A to Z, then the neighbour A to Z. | orderByGroup(links, {nameOf: neighbour, groupOf: printed kind}) | React keys only. | tests/ui/relationshipsLookMount.test.jsx, tests/pdf/statePrintParity.test.jsx run | P25 |
| 40 | Relationships, a neighbour's "NPC connections" | src/components/new/tabs/RelationshipsTab.jsx:107 | A to Z by the local person's name (the name that stands first on the row). | orderByName | React keys only. | tests/ui/relationshipsLookMount.test.jsx run | P26 |
| 41 | Relationships, a neighbour's trade goods | src/components/new/tabs/RelationshipsTab.jsx:125 | A to Z by the good's name as printed. | orderByName(goods, goodNamePrinted) | React keys only. | the same | P27 |
| 42 | Relationships, "Cross-Settlement Contacts" | src/components/new/tabs/RelationshipsTab.jsx:255 | Grouped by the word each prints (contactWordOf, its kind), A to Z, then A to Z by the local person's name. | orderByGroup | React keys only. | tests/components/contactOneWord127.test.jsx, tests/pdf/statePrintParity.test.jsx run | P29 |
| 43 | Relationships, "Cross-Settlement Engagements" | src/components/new/tabs/RelationshipsTab.jsx:273 | By the word each prints, A to Z, then A to Z by the name that stands first (under "Cross-settlement conflicts"). | orderByGroup | React keys only. | tests/ui/generalDeskTabFlow.test.js, tests/pdf/statePrintParity.test.jsx run | P30 |
| 44 | Relationships, the type filter ("All", Allies, Rivals, ...) | src/components/new/tabs/relationshipsView.js:14 | All, Allies, Debts, Enemies, Patronage, Rivals. | orderByName after All (relationshipsView.js:14) | The filter works by the kind's key; All stays the starting choice. | none found that pins the order | P31 |
| 45 | Relationships, the "From" filter (settlements) | src/components/new/tabs/relationshipsView.js:38 | All settlements first (the default), then every name, this settlement included, A to Z. | orderByName after "All settlements" | The filter works by the settlement's name; All settlements stays the starting choice. | tests/ui/relationshipsLookMount.test.jsx run | P32 |
| 46 | Relationships, "NPC Relationships" (the ties between people) | src/components/new/tabs/RelationshipsTab.jsx:305 | By the kind each tie prints, A to Z; ties A to Z by the first name, then the second. | orderByGroup(ties, {nameOf: both names, groupOf: typeName}) | React keys only. | tests/ui/relationshipsTab.determinism.test.js pins one order for one record: re-read it; relationshipsLookMount.test.jsx run | P33 |
| 47 | Relationships, "Active Conflicts" | src/components/new/tabs/RelationshipsTab.jsx:314 | Worst first: High tension, Moderate, Low; then A to Z by the first party (as Overview). | sort by the word's step, then compareNames | The eye finds a quarrel by its own address. | tests/ui/relationshipsLookMount.test.jsx run | P34 |

### Part 8. Institutions and Services

src/components/new/tabs/institutionsView.js, servicesView.js.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 48 | Institutions, a house's "Services" line | src/components/new/tabs/institutionsView.js:36 | A to Z by the name the line prints (institutionHouseLabelShownIn over the page's record). | orderByName | Nothing. Use the printed name. | tests/ui/institutionsRollProves.test.jsx, tests/components/houseNamesProvingBatch.test.jsx run | P39 |
| 49 | Services, the services inside a category | src/components/new/tabs/servicesView.js:47 | A to Z by the name the row prints (the door's, over the page's record). | orderByName(rows, printed name) | Nothing. Printed name, as 48. | tests/ui/servicesBillProves.test.jsx, tests/components/servicesRowMachinery and servicesImpactOnce run | P43 |

### Part 9. Economics

src/components/new/tabs/economicsView.js, EconomicsTab.jsx. Build over lane/new-words-7.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 50 | Economics, Economic Flows: the filter words above the cards | src/components/new/tabs/economicsView.js:141 (flowFiltersOf) | All first; then Disrupted or at risk, Running, Service economy, Transit. | orderByName(filters, f => f.word) after All | The filter works by its key; All stays the starting choice. | tests/ui/lookRowLedgerFilter.test.jsx, economicsLedgerProves.test.jsx read the words: run | L9 |
| 51 | Economics, Economic Flows: a card's "Via" line (the houses behind the chain) | src/components/new/tabs/EconomicsTab.jsx:225 | A to Z by the house name as printed (institutionDisplayNameShownIn); a missing house keeps its "(missing)" tag after its name | orderByName(houses, printed name) | Nothing: they are parted by dots, not by arrows. (In print the same houses stand between arrows: see K129.) | none found that pins the order | L11 |
| 52 | Economics, Economic Flows: a card's "Outputs" line | src/components/new/tabs/EconomicsTab.jsx:226 (chainOutputsOnCard, cut at three) | The same three as today, shown A to Z; the cut to three stays before the sort. | orderByName(three, goodNamePrinted) | THE CUT: three of them are shown. Cut first, then sort, so the same three stand there as today. | tests/ui/economicsTabFlow.test.js run | L12 |
| 53 | Economics, Economic Flows: a service card's "Via" line | src/components/new/tabs/EconomicsTab.jsx:259 | A to Z by the house label printed | orderByName | Nothing. | none found | L13 |

### Part 10. Resources

src/components/new/tabs/ResourcesTab.jsx.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 54 | Resources, an Unexploited card: "Needs" | src/components/new/tabs/ResourcesTab.jsx:203 (and :97 for the card the dossier search mounts) | A to Z by the house name as printed: Goldsmiths' guild, Smelter | orderByName(needs, printed house) | Nothing. | tests/components/resourceCardNeedsHousesHere.test.jsx, tests/pdf/resourcesPdfNeedsLikeTheTab.test.js run (page and print together) | L25 |
| 55 | Resources, a card: "Draws on" | src/components/new/tabs/ResourcesTab.jsx:186 (:55 for the card the search mounts) | A to Z by the word printed: game, livestock; fishing grounds, water access; fuel, sand deposits | orderByName | Nothing. | tests/pdf/resourceChainsLikeTheTab.test.jsx run | L26 |
| 56 | Resources, Nearby Resources: the order of the rolls | src/components/new/tabs/ResourcesTab.jsx:279-286 | Abundant, Commodities available, Depleted; then "Also nearby" last (row 626 names the roll that had no name; it holds the rest). | the four rolls through orderByGroup, catchAll "Also nearby" | Nothing. | none found | L27 |

### Part 11. Defence

src/components/new/tabs/DefenseTab.jsx, src/domain/display/defenseDisplay.js, threatAssessment.js.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 57 | Defence, Threat Assessment: the five readiness rows | src/domain/display/threatAssessment.js (buildThreatAssessment); drawn in src/components/new/tabs/DefenseTab.jsx | Beasts and monsters, Disasters and famine, Economic survival, Internal security, Invasion and war; page, print and Foundry alike. | orderByName(rows, label) at each draw, not in buildThreatAssessment | Scores and sentences are found by the label, not the place. The print prints the same list: one commit. | tests/helpers/pageLaws/pageK.mjs:59 lists the five for lookup; tests/pdf/threatAssessmentTwoSurfaces.test.jsx compares page and print: both change in one commit | L32 |
| 58 | Defence, Crime and public order: the criminal institutions; the active crime patterns | src/components/new/tabs/DefenseTab.jsx (sp.criminalInstitutions); src/components/new/tabs/DefenseTab.jsx (sp.crimeTypes) | Each A to Z by the name printed. The note under a criminal institution is printed once, under the first that shares it: sort first, then give out the notes. | orderByName | YES: "the first that shares the note" goes by place (crimInsts.slice(0, i)). Sort the list before it is drawn, not the drawn lines. The same in print and in the module, where the notes are given out in viewModelBodySlices.js:183: sort there before the map. | tests/generators/safetyEnforcementReadsRoster.test.js run | L33, L34 |
| 59 | Defence, Armed forces: the five groups, and the tally in the head | src/components/new/tabs/DefenseTab.jsx:552-580; src/components/new/tabs/DefenseTab.jsx:545 | Arcane defence, Contracted forces, Fortifications, Monster response, Standing forces; the tally in the head follows the same order. | orderByName(groups, label) | Nothing. | tests/ui/defenseTabFlow.test.js reads the groups by name: run | L35, L36 |
| 60 | Defence, Armed forces: the names in the five groups | src/components/new/tabs/DefenseTab.jsx:555; src/components/new/tabs/DefenseTab.jsx:564; src/components/new/tabs/DefenseTab.jsx:568; src/components/new/tabs/DefenseTab.jsx:572; src/components/new/tabs/DefenseTab.jsx:576 | In each of the five groups A to Z by the name printed, after equal names are folded into one. | one orderByName where a group is drawn | Nothing. Fold equal names first, as now. | tests/ui/defenseTabFlow.test.js reads deriveArmedForces(), which stays | L37, L38, L39, L40, L41 |
| 61 | Defence, Vulnerabilities | src/components/new/tabs/DefenseTab.jsx:591 | Critical first, then Warning (the word printed; it is A to Z and worst first at once); in each A to Z by the reason. | orderByGroup(rows, {nameOf: reason, groupOf: word}) | Nothing. | tests/domain/bar6CrimeOneReading.test.js run | L42 |
| 62 | Defence, Supporting Capabilities | src/domain/display/defenseDisplay.js (deriveSupportingCapabilities); drawn at src/components/new/tabs/DefenseTab.jsx:599 | A to Z by the label, sorted where it is drawn so that a new label cannot break it. | orderByName | Nothing by place. | tests/ui/defenseTabFlow.test.js, tests/components/statBandsOverDigits.test.jsx run | L43 |

### Part 12. Magic

src/components/new/tabs/MagicTab.jsx, magicView.js.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 63 | Magic, Standing: the six facets | src/components/new/tabs/MagicTab.jsx:19 (FACET_ORDER) | Availability, Institutional control, Legality, Religious acceptance, Risk, Service cost. | orderByName(facets, label) (FACET_ORDER) | The facets are found by key. | tests/components/magicTab.test.jsx run | L76 |
| 64 | Magic, the role lines | src/components/new/tabs/magicView.js:90 (roleLinesOf) | Economic, Infrastructure, Medical, Military. Sort the finished lines, last of all. | orderByName | YES: roleLinesOf pairs line and role BY PLACE (Object.keys(roles)[i]). A sort before that puts the wrong word on a role. Sort after its last step. | tests/components/magicTab.test.jsx reads the lines: re-read its list | L77 |
| 65 | Magic, "Reliance on magic ... for ..." | src/domain/display/magicMeasuresApart.js:56 (magicRelyNames), spoken at :79 | A to Z by the name printed, the food phrase among them | orderByName | Nothing: one sentence. | tests/components/magicMeasuresApart.test.jsx holds whole sentences: re-read any with two names | L78 |
| 66 | Magic, the notes on chains magic helps | src/components/new/tabs/magicView.js:97 (dependenceNotesOf) | A to Z by the chain name printed (chainPrintName) | orderByName(notes, chainPrintName) | Nothing. | tests/components/magicTab.test.jsx run | L79 |

### Part 13. Crisis

src/components/new/tabs/CrisisTab.jsx.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 67 | Crisis, "Who it touches" (the cast) | src/components/new/tabs/CrisisTab.jsx:130 | By the role printed, A to Z ("bears the brunt" first), names A to Z. The lines that say who is missing (they stand after the cast) A to Z by the role too. | orderByGroup(cast, {nameOf, groupOf: role words}) | Edit mode changes a row BY PLACE in its own copy (setRows by j === i): sort only the page's lines, leave the editor's rows as stored. A reader sees every role as a printed word, so the order tells him nothing new. | tests/domain/crisisPage.test.js stays (the page is composed there); tests/components/crisisTab.test.jsx run | P46 |
| 68 | Crisis, "Stakes" (the powers a crisis lifts or lowers) | src/components/new/tabs/CrisisTab.jsx:162 | A to Z by the power's name as the row prints it (powerNameInSentence), the stake word beside it. | orderByName | Nothing by place. | tests/components/tailCrisisK26.test.jsx run | P47 |
| 69 | Crisis, "Levers" (houses the players can pull) | src/components/new/tabs/CrisisTab.jsx:171 | A to Z by the house's name as the row prints it (the door's name over the page's record). | orderByName | Nothing by place. | tests/components/tailCrisisK26.test.jsx run | P48 |
| 70 | Crisis, Edit mode: the choice of person in the cast editor | src/components/new/tabs/CrisisTab.jsx:85 | A to Z by name. There is no prompt in this box (the judge's table named one): it opens on the first person. | orderByName | YES: the box to add someone opens on roster[0]. Sort in the page (CrisisTab, the roster it hands down), not only the options, so that the first name shown is the one chosen. Nothing is saved until Add is pressed. | tests/components/crisisTab.test.jsx run | P50 |
| 71 | Crisis, Edit mode: the choice of role in the cast editor | src/components/new/tabs/CrisisTab.jsx:94 | A to Z by the words printed; the box still opens on the first. | orderByName(roles, words) | The box opens on CRISIS_ROLES[0], bears the brunt, which is also the first A to Z: no change. The table itself stays. | tests/components/crisisTab.test.jsx: if it takes the first role by place, take it by name | P51 |

### Part 14. Outlook

src/components/new/tabs/viabilityView.js.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 72 | Outlook: Critical issues, Issues, Crisis effects, Unusual by choice, Warnings | src/components/new/tabs/viabilityView.js:47; src/components/new/tabs/viabilityView.js:57; src/components/new/tabs/viabilityView.js:42; src/components/new/tabs/viabilityView.js:45; src/components/new/tabs/viabilityView.js:52 | Each list A to Z by the title or house printed, by the one helper (today localeCompare or the record's order). | orderByName | The page only. In print the headline reads issues[0] of the view model: leave that list alone. | tests/components/viabilityTabAdjudication.test.jsx, tests/ui/lookSystemsMount.test.jsx run | L65, L66, L67, L68, L69 |

### Part 15. Foundations and Daily life

src/domain/display/conditionWords.js, src/components/new/tabs/dailyLifeView.js.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 73 | Foundations: "This reading includes the current conditions: ..." | src/domain/display/conditionWords.js:58 (conditionsSentence), words from :37 | A to Z by the word printed | orderByName(words, w => w) in conditionsSentence | Nothing: one sentence. | tests/domain/display/conditionWords.test.js holds the sentence: re-read any with two words | L64 |
| 74 | Daily life, the facts at the head (Food, Access, Culture, Active stress) | src/components/new/tabs/dailyLifeView.js:52 | Active crisis, Culture, Food security, Trade route. | orderByName(facts, label) | Nothing. | none found that pins the order | L72 |
| 75 | Daily life, the "Active stress" value | src/components/new/tabs/dailyLifeView.js:56 | A to Z by the label printed (STRESS_LABELS) | orderByName | Nothing. | none found | L73 |

### Part 16. Faith and Traditions

src/components/settlement/FaithSection.jsx, faithPanelModel.js, src/components/new/tabs/TraditionsTab.jsx.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 76 | Faith, "Cults" line | src/components/settlement/FaithSection.jsx:137 | A to Z by the cult's name. | orderByName | Nothing. | tests/components/faithSection.test.jsx run | P53 |
| 77 | Faith, the devotion bars | src/components/settlement/faithPanelModel.js:170 | Patron devotion, Religious authority, Temples and orders. | orderByName at the draw | Nothing. | tests/components/faithPanelModel.test.js stays (the model) | P55 |
| 78 | Faith, "Divine influence" (the channels) | src/domain/display/faithDeepening.js:228 | A to Z by the channel word printed (underscores as spaces), through the helper. | orderByName | Nothing. | tests/domain/display/faithDeepening.test.js: sort at the draw, the test stays | P57 |
| 79 | Traditions, the traditions of a town | src/components/new/tabs/TraditionsTab.jsx:133 | By the week each prints, first weeks first; the same weeks A to Z; one with no week last, A to Z. | sort by first week, then compareNames | Nothing by place. | tests/components/traditionsTab.test.jsx, traditionsSameWindowChain.test.jsx: re-read any case with two traditions | P59 |

### Part 17. History

src/components/new/tabs/HistoryTab.jsx, historyView.js. Build over lane/new-words-8.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 80 | History, Current tensions, and the camps in each | src/components/new/tabs/HistoryTab.jsx:223; src/components/new/tabs/HistoryTab.jsx:113 | The tensions A to Z by the name printed; the camps in a tension A to Z. | orderByName(tensions, tensionOf(t).label) | The eye and the quill find a tension by its own address. | tests/data/tailHistoryBatch2.test.js and 3 read tensionOf: stay | L44, L45 |
| 81 | History, the timeline legend | src/components/new/tabs/historyView.js:104 | A to Z by the word printed. | orderByName | The dots keep the order of the years; only the legend moves. | none found that pins the order | L49 |

### Part 18. Plot hooks and Guidance

src/domain/dossier/plotHooks.js, src/components/new/tabs/PlotHooksTab.jsx, DMCompassTab.jsx. Build over lane/new-words-6.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 82 | Plot hooks: the groups, each headed by the page the hooks come from | src/domain/dossier/plotHooks.js:105 (PLOT_HOOK_SOURCE_PAGES) | Defence, History, NPCs, Outlook, Relationships, Traditions. Sort the groups that come out, never the table PLOT_HOOK_SOURCE_PAGES. | orderByName(groups, label) in the grouping the page, the print and the module read | YES: a hook with no page falls to PLOT_HOOK_SOURCE_PAGES[2], History, BY PLACE. Sorting the table sends such hooks to another page. Sort the result of groupPlotHooksBySourcePage. | tests/domain/plotHooks.test.js:116 pins [NPCs, History, Defence]: should read [Defence, History, NPCs], and groups[0].hooks becomes groups[2].hooks | L51 |
| 83 | Plot hooks: the source cards inside a page group | src/components/new/tabs/PlotHooksTab.jsx:86 (groupHooksBySource) | A to Z by the name printed; a source with several hooks stays one card, its hooks in their order. Where one line belongs to several names, the names on the card (parted by dots) A to Z too. | sort in PlotHooksTab.jsx after groupHooksBySource | YES: equal lines are folded into the first card that has them (foldSharedHookText). Sort after the fold and after the grouping, else another card gets the line. | tests/components/dossierTrim.test.jsx:53 pins the function ("order of first appearance"): it stays if the sort is in the tab | L52 |
| 84 | Guidance, the three groups | src/components/new/tabs/DMCompassTab.jsx:59-90 | A to Z by the label printed: Adventure hooks, If the session is dragging, Red flags | orderByName(groups, label) | Nothing. | tests/ui/guidanceLook.test.jsx run | L87 |
| 85 | Guidance, Grievances | src/components/new/tabs/DMCompassTab.jsx:104 | Under "Grievances": A to Z by who. | orderByName | Nothing. | tests/ui/guidanceLook.test.jsx run | L89 |
| 86 | Guidance, Connections | src/components/new/tabs/DMCompassTab.jsx:115 | Under "Connections": A to Z by the first name, then the last. | orderByName | Nothing. | the same | L90 |

### Part 19. The maker's own editing, exporting and sharing

src/components/settlementDetail/*, settlement/ExportSheet.jsx, gallery/CurateMode.jsx, editKit/*.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 87 | The editing page: the colour choice | src/components/editKit/PartMarks.jsx:90 (INKS) and src/components/editKit/EditingPage.jsx:50, :259 | Ink first (the default, which stands apart), then Red, Sepia, Slate A to Z | Ink, then orderByName | The colour is stored by key; Ink stays the starting choice. | none found | L105 |
| 88 | A settlement's page, the neighbour effects: the five bars, and Sources | src/components/settlementDetail/SettlementDetailNetworkEffectsPanel.jsx:91; src/components/settlementDetail/SettlementDetailNetworkEffectsPanel.jsx:107 | Each A to Z by the name printed. | orderByName | Nothing by place. | tests/lib/relationshipGraph.test.js names the table: leave the table, sort at the draw | G13, G14 |
| 89 | Sharing, 'Choose what's hidden', the boxes of a section | src/components/gallery/CurateMode.jsx:113 (built at galleryVeil.js:1308) | inside each kind A to Z by the name printed; the kinds stay in the section's order | orderByName inside each kind (CurateMode.jsx:113) | A box is stored by the address of its thing. Only the maker sees this list. | tests/domain/display/publicSafe.test.js stays; HELD for the reader of sharing | G64 |
| 90 | Sharing, 'Per-member visibility' (and the rename page's people) | src/components/GalleryMemberVisibility.jsx:62 and src/components/settlementDetail/SettlementDetailEditNames.jsx:83 | Grouped as the NPCs page: the powers A to Z, the catch-alls last, names A to Z. | peopleView groupsOf | Stored by the person's key. Only the maker sees this list. | none found | G65 |
| 91 | The rename page, the powers | src/components/settlementDetail/SettlementDetailEditNames.jsx:109 | A to Z by the name as written, from the SAVED town, so that a line never moves while it is typed (as TownPowersPage does). | orderByName | Stored by the power's own name; from the saved settlement, so a line never moves while it is typed. | none found | G66 |
| 92 | A settlement's page, Edit, 'Link as neighbour' | src/components/settlementDetail/SettlementDetailLinkNeighbourCard.jsx:46 | A to Z by the printed name | orderByName | Chosen by id. | none found | G76 |
| 93 | A settlement's page, Edit, 'Relationship' choice (also on the adding pages) | src/domain/relationships/canonicalRelationship.js:197 (drawn at SettlementDetailLinkNeighbourCard.jsx:56) | Neutral first (the choice it opens on), then A to Z by the words printed. | orderByName at the draw | The box opens on Neutral by its key. | tests/lint/vocabularyTotality.walker.test.js, tests/domain/convergence.test.js name the table: leave it | G77 |
| 94 | A settlement's page, Edit, 'Charter a road' | src/components/settlementDetail/CharterRoadCard.jsx:145 | 'Choose a settlement...' first, then A to Z by the printed name | orderByName | Chosen by id; the empty choice stays first. | none found | G78 |
| 95 | A settlement's page, Export, the kinds of PDF | src/components/settlement/ExportSheet.jsx:103 (labels: src/pdf/variants.js) | The one suggested for where the settlement stands first (Draft Brief for a draft, Canon Dossier for canon), then the rest A to Z. | suggested first, then orderByName(variants, label) | Chosen by key; the suggested one is worked out by phase and not by place. | tests/components/doorsCuresExportPicker.test.jsx run | G79, R78 |
| 96 | A settlement's page, Export, the narrative switch | src/components/settlement/ExportSheet.jsx:168 | Narrated, Simulated (the names of row 470; A to Z at once). | part of row 470 | Nothing. | tests/components/doorsCuresExportPicker.test.jsx run | G81 |

### Part 20. The Compendium: the front page and Size and region

src/components/compendium/CompendiumDashboard.jsx, CatalogTabs.jsx. The second pass's rows of G15 and G17 rename much here: build them together; this table uses their names.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 97 | Compendium front page: the tiles that open each section | src/components/compendium/CompendiumDashboard.jsx:68 | How it works, then The world, then the tiles with no group; in each A to Z by the tile's name (The world: Calamity, Crises and safety, Economy, Institutions, Magic and religion, Neighbours, Powers, Size and region). | orderByGroup(sections, {nameOf: label, groupOf: kicker}) in CompendiumHubGrid only; COMPENDIUM_SECTIONS is read by the router and the site map and does not move | The router and the site map read the table by key: only the tiles move. | tests/ui/compendiumGrammar.test.jsx:78 pins [The world, How it works]: should read [How it works, The world] | C1 |
| 98 | Size and region page: Trade routes | src/components/compendium/CatalogTabs.jsx:65 (TRADE_ROUTES, line 42) | Crossroads, Mountain pass, Port, River, Road; Isolated last. | orderByName over the five, Isolated after | Two tests read by place; the page does not. | tests/ui/compendiumGrammar.test.jsx:301 pins today's six: should read that list | C4 |
| 99 | Size and region page: Terrain | src/components/compendium/CatalogTabs.jsx:75 (CD.terrain.map; the name printed is cap(t.id)) | Coastal, Desert, Farmland, Forest, Mountain, River valley, Rolling hills. | orderByName(CD.terrain, printed name) | Nothing in the page. | tests/ui/compendiumGrammar.test.jsx:306-307 reads CD.terrain's order: should read it through orderByName | C6 |

### Part 21. The Compendium: Economy

CatalogTabs.jsx:88.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 100 | Economy page: the index and the headings (one class each) | src/components/compendium/CatalogTabs.jsx:88 (EconomyTab; the lead list at line 95, heads at line 100) | The parts and "Jump to" A to Z by the heading printed (Coherence check, Exports and imports, Food security, Prosperity, Supply chains; Priorities goes to Powers). | orderByName(classes, heading) once, for the index and the page | The index and the page must be drawn from ONE sorted list, or "Jump to" and the page part ways. A test reads a heading by place. | tests/ui/compendiumGrammar.test.jsx:376 reads heads[LADDERS.length] by place: should find Exports and imports by its heading; compendiumOneOrder.test.jsx:41 run | C7 |
| 101 | Economy page: Chain Status | src/components/compendium/CatalogTabs.jsx:104 | A to Z by the word printed (they are states, not steps of a scale). | orderByName(CHAIN_STATUS_LEVELS, label) | Nothing. They are kinds of state and no scale (Running, On a substitute, Entrepot), so A to Z holds. | tests/ui/compendiumBandLadders.test.jsx: this one ladder reads through orderByName, the others stay; supplyDisruptedWord.test.jsx run | C10 |

### Part 22. The Compendium: Powers

CatalogTabs.jsx:144-210.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 102 | Powers page: the index and the headings (one class each) | src/components/compendium/CatalogTabs.jsx:165 (index) and :178-210 (heads); the lists come from POWER_LISTS at line 124 | The parts and "Jump to" A to Z: Archetypes, Crime and the hall, How corruption moves, Kinds of power, Priorities, Public legitimacy, Stability, When priorities combine; last what wears "Under development" (How power changes hands). In place of the order written in U18-r039. | orderByName(classes, heading), those under development after | As 100. | tests/ui/compendiumGrammar.test.jsx:436-478 pins CATS, LADDERS, LISTS in turn and reads heads by place: should read that order and find factions by id | C13 |
| 103 | Powers page: the category buttons above the archetypes | src/components/compendium/CatalogTabs.jsx:144 (cats) and :172 (buttons) | The row of buttons leaves by U18-r038. If it stays: All, then A to Z. | none | None. | tests/ui/compendiumGrammar.test.jsx:436 and catalogTabsRestore.test.jsx | C14 |
| 104 | Powers page: the archetypes under each category (30 rows) | src/components/compendium/CatalogTabs.jsx:182 (g.rows.map) | Two lists, each A to Z by name: the archetypes the Forge offers, and "When priorities combine" (U18-r036, r037). | orderByName(rows, name) | A test only. | tests/ui/compendiumGrammar.test.jsx:458-462 reads the order of the data by group: should read each list through orderByName | C15 |
| 105 | Powers page: Kinds of power | src/components/compendium/CatalogTabs.jsx:207 (lists.map, from CD.factionArchetypes, POWER_LISTS line 125) | A to Z, Other last. | orderByGroup with catchAll, or Other after orderByName | A test only. | tests/ui/compendiumGrammar.test.jsx:438, :470-476; compendiumPower.test.jsx:36-55 | C18 |
| 106 | Powers page: Governance stability | src/components/compendium/CatalogTabs.jsx:207 (same, CD.governance.labels) | A to Z by the word printed: Enforced Order, Fragile, Ordered, Rigid, Stable, Tense, Unstable, Vulnerable. (The judge's table named Anxious, Critical and Desperate: those stand only in the note under the list.) | orderByName | A test only. They are kinds of rule and no scale (Rigid is a theocracy, Enforced Order a hard hand), so A to Z holds. | tests/ui/compendiumGrammar.test.jsx:439; compendiumPower.test.jsx:55 | C19 |
| 107 | Powers page: How power changes hands | src/components/compendium/CatalogTabs.jsx:207 (same, CD.powerStructure.transferCauses) | A to Z: Appointment, Conquest, Coup, Election, Succession. | orderByName | A test only. | tests/ui/compendiumGrammar.test.jsx:440; compendiumPowerExtras.test.jsx:22 | C20 |
| 108 | Powers page: How corruption moves | src/components/compendium/CatalogTabs.jsx:207 (same, CD.corruption.vectors) | A to Z: Fear, Forbidden patron, Greed, Hunger for status. | orderByName | A test only. | tests/ui/compendiumGrammar.test.jsx:441; compendiumPowerExtras.test.jsx:26 | C21 |

### Part 23. The Compendium: Institutions

CatalogTabs.jsx:505-551.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 109 | Institutions page: the index and the headings (one class each) | src/components/compendium/CatalogTabs.jsx:505 (classes memo) and :525 (SectionIndex), :546 (RollGroup) | BUILT on lane/new-words-5-2026-12-21; join it, then check. The eleven groups A to Z, Defence and not Defense. | done: orderByName(classes, printedGroupingOf) | As 100. Built and seen on lane 5. | tests/ui/compendiumGrammar.test.jsx:143 pins [Economy, Crafts, Religious, Government ..]: should read A to Z | C22 |
| 110 | Institutions page: the rows in one class (282 institutions) | src/components/compendium/CatalogTabs.jsx:551 (k.rows.map) | In each group A to Z by the name printed. | orderByName(k.rows, printed name) | The size filter works by name. Never sort the catalogue itself. | tests/ui/compendiumGrammar.test.jsx:143-165, compendiumInstitutionsPage.test.jsx, compendiumSizeFilter.test.jsx: read the rows through orderByName | C23 |

### Part 24. The Compendium: Magic and religion

CatalogTabs.jsx:222-299.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 111 | Magic and religion page: the index and the headings (one class each) | src/components/compendium/CatalogTabs.jsx:263 (index) and :269-299 (heads) | The parts A to Z: Cultural tradition, Magic legality, Magic level, What magic can make up for; last what wears "Under development": Gods, A god's rank (filed under G). In place of the order written in U18-r047. | orderByName(classes, heading), those under development after | As 100. | tests/ui/compendiumGrammar.test.jsx:536 reads heads[0], [2], [5]: should find faith, magic and cultures by id | C28 |
| 112 | Magic and religion page: Magic (five rule cards) | src/components/compendium/CatalogTabs.jsx:285 (cards.map, ARCANE_CARDS line 222) | A to Z by the title printed. | orderByName | A test takes the fifth card by place. | tests/ui/compendiumGrammar.test.jsx:549 takes the fifth card by place: should take it by its title | C31 |
| 113 | Magic and religion page: Cultures | src/components/compendium/CatalogTabs.jsx:296 (cultures.map, CD.cultures.values) | Mixed first (it is not one of them), then A to Z. | orderByName after Mixed | A test only. | tests/ui/compendiumGrammar.test.jsx:551 reads CD.cultures.values in order; compendiumWorldInputs.test.jsx:45 | C34 |

### Part 25. The Compendium: Crises and safety, Calamity, Neighbours, Operations

CatalogTabs.jsx:312-398, CatalogHubs.jsx, RegistryHubs.jsx:122.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 114 | Stress and stability page: the index and the headings | src/components/compendium/CatalogTabs.jsx:326 (index), :332 (head Stresses), :346 (head Reading a settlement with a ladder each) | One run of parts A to Z by heading (Crises among them; the heading "Reading a settlement" goes by U19-r044; Foundations comes here by U19-r003). | orderByName(classes, heading) | As 100. | tests/ui/compendiumGrammar.test.jsx:600-612 pins [Stresses, ladders..] and the two h2s: should read the headings A to Z | C35 |
| 115 | Stress and stability page: the stress types | src/components/compendium/CatalogTabs.jsx:337 (shown.map; Object.values(STRESS_TYPE_MAP), line 312) | BUILT on lane/new-words-5-2026-12-21; join it, then check. The fifteen crises A to Z. | done | Built and seen on lane 5. | tests/ui/compendiumGrammar.test.jsx:612 reads STRESSES in order: should read orderByName(STRESSES, label); compendiumStressRows.test.jsx run | C36 |
| 116 | Calamity page: the index and the headings | src/components/compendium/CatalogHubs.jsx:41 (classes) and :55-66 | Kinds, Severity. | orderByName (A to Z already once "Kind by terrain" has gone) | As 100. | tests/ui/compendiumGrammar.test.jsx:658-670 pins three heads: should read two | C43 |
| 117 | Calamity page: Kinds | src/components/compendium/CatalogHubs.jsx:42 (calamity.flavors, row draw at line 62) | Great Fire, Great Flood, Great Quake, Great Storm. | orderByName | Nothing. | tests/ui/compendiumGrammar.test.jsx:672-676; compendiumHubs.test.jsx:108 | C44 |
| 118 | Calamity page: Kind by terrain | src/components/compendium/CatalogHubs.jsx:44 | The part leaves by U19-r068. If it stays: the lands A to Z as on Size and region. | none | None. | tests/ui/compendiumGrammar.test.jsx:682-684 goes with the part | C46 |
| 119 | Neighbours page: the relationship types | src/components/compendium/CatalogTabs.jsx:390 (rels.map, CD.relationships.entries) | Allied, Client, Cold war, Hostile, Neutral, Patron, Rival, Trade partner. | orderByName | A test only. | tests/ui/compendiumGrammar.test.jsx:732-737 reads REL in order; compendiumHubs.test.jsx, compendiumPanel smoke run | C47 |
| 120 | Neighbours page: Between linked settlements | src/components/compendium/CatalogTabs.jsx:398 (CROSS_SYSTEMS, line 374) | A to Z by the name printed. | orderByName | A test takes the fourth by place. | tests/ui/compendiumGrammar.test.jsx:737-742 takes [3] by place: should take it by name | C48 |
| 121 | Operations page: the operations in one class (79 shown of 159) | src/components/compendium/RegistryHubs.jsx:122 (k.rows.map) | In each class A to Z by the label (the page is hidden on the open site). | orderByName | A test takes the first by place. | tests/ui/compendiumGrammar.test.jsx:790-801 reads OPS in order and OPS[0] first | C50 |

### Part 26. The Compendium: Living world and the A to Z

RegistryHubs.jsx:182-270, CompendiumDashboard.jsx:137.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 122 | Living world page: the index and the headings | src/components/compendium/RegistryHubs.jsx:182-190 (index), :205-270 (blocks) | The parts A to Z by heading: Birth and death, NPC goals, Presets, Pressures, Systems (Foundations leaves by U19-r003). | orderByName(classes, heading) | As 100. | tests/ui/compendiumGrammar.test.jsx:847-866 pins the heads: should read that order | C51 |
| 123 | Living world (and Foundations): measures, pressures, systems, birth and death, NPC goals | src/components/compendium/RegistryHubs.jsx:213 (vars.map); src/components/compendium/RegistryHubs.jsx:222 (press.map); src/components/compendium/RegistryHubs.jsx:232 (sys.map); src/components/compendium/RegistryHubs.jsx:259 (remnants.map); src/components/compendium/RegistryHubs.jsx:269 (goals.map) | Each list A to Z by the label printed: the measures, the pressures, the systems (The Great Calamity under G), the ruins, the goals. | orderByName(rows, label) | A test only. | tests/ui/compendiumGrammar.test.jsx:857-876 reads the data's order: should read orderByName; compendiumHubs.test.jsx:82 takes pressures[0] from the data, stays | C52, C53, C54, C57, C58 |
| 124 | Living world page: 'Runs in' inside a system's opened row | src/components/compendium/RegistryHubs.jsx:236 (NamedList names={x.presets.map(presetLabel)}) | A to Z by the preset name printed: Dramatic Campaign, Full Simulation, Living Realm, Realistic Regional. | orderByName | Nothing. | tests/ui/compendiumGrammar.test.jsx:1002 run | C55 |
| 125 | Living world page: The 7 presets | src/components/compendium/RegistryHubs.jsx:247 (pres.map) | A to Z by the name printed; the mark of the default stays on its preset. | orderByName | The default is marked by its key. | tests/ui/compendiumGrammar.test.jsx:860; compendiumPresets.test.jsx:24-38 | C56 |
| 126 | A to Z: the letters, and the names under each | src/components/compendium/CompendiumDashboard.jsx:137 (AtoZIndex groups); src/components/compendium/CompendiumDashboard.jsx:137 (sort) and :160 (list.map) | The letter is taken from the name without its article, so The Great Calamity stands under G; names in a letter by the one helper. | compareNames for the entries; the letter from the same folding | The letters at the head and the groups come from one list: change the letter in that one place. | tests/ui/compendiumGrammar.test.jsx:925-955: heads still match /^[A-Z#]+$/, the counts of the searches do not move; compendiumOperationsHidden.test.jsx:99 | C59, C60 |

### Part 27. The Gallery

src/components/gallery/*, src/lib/gallery.js. Build over lane/new-words-3.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 127 | Gallery page, Settlements, the sort box | src/lib/gallery.js:32 | Most relevant first (the default), then A to Z by the label: Most commented, Most liked, Most viewed, Name: A to Z, Newest, Population: high to low, Population: low to high, Recently updated | orderByName over the eight after the first, at GalleryTopbar.jsx | The sort is sent to the server by key; Most relevant stays the default by its key (DEFAULT_SORT). | the gallery tests read keys; none pins the order | G31 |
| 128 | Gallery, the filters: the groups, and "Yours" | src/components/gallery/GallerySidebar.jsx:98; src/components/gallery/GallerySidebar.jsx:42 | Yours first; then Culture, Magic, Prosperity, Show only, Size, Terrain. In Yours: Only private links, Only yours. | orderByName(groups, title) after Yours | Filters are sent by key. | tests/design/galleryListGuards.test.jsx holds the line of applied filters: re-read it; its recorded server arguments must not change | G33, G34 |
| 129 | Gallery page, Settlements, filter group 'Terrain' (also the collection links) | src/components/gallery/galleryUtils.js:16 | Coastal, Desert, Farmland, Forest, Mountain, River valley, Rolling hills. | orderByName(TERRAIN_OPTIONS, label) at the draw | Filters are sent by key. | tests/components/gallery/facetAlignment.test.js, tests/lib/galleryHubs.test.js name the table: it stays | G36 |
| 130 | Gallery page, Settlements, filter group 'Culture' | src/components/gallery/galleryUtils.js:33 (CHOSEN_CULTURES, src/domain/worldFactOptions.js) | A to Z by the label printed. | orderByName at the draw | Filters are sent by key. | the same | G38 |
| 131 | Gallery page, Settlements, filter group 'Show only' | src/components/gallery/GallerySidebar.jsx:28 | Curated, Featured, With a patron deity, With an image, With comments (Importable goes until Import opens). | orderByName | Filters are sent by key. | tests/design/galleryListGuards.test.jsx run | G40 |
| 132 | Gallery page, the line of applied filters ('Filters: ...') | src/components/gallery/GalleryList.jsx:90 (list from GallerySidebar.jsx:118) | Follows the groups and names above. | reads the sorted groups | Only the line of words; the filters themselves are kept by key. | tests/design/galleryListGuards.test.jsx pins the line: should read the new order | G41 |
| 133 | Gallery collection pages, 'More collections' | src/components/gallery/GalleryHubPage.jsx:199 (list from src/lib/galleryHubs.js:55) | Size (Thorpe to Metropolis), then Terrain (A to Z). "Settlements at war" leaves by row 145. | orderByGroup with the sizes as a sequence, at GalleryHubPage.jsx:199 | Nothing by place. | tests/lib/galleryHubs.test.js, tests/build/sitemap.test.js, prerenderRoutes.test.js read the table: it stays | G42 |
| 134 | Gallery: the tags on a card and on a settlement's page | src/components/gallery/GalleryListCard.jsx:150; src/components/gallery/GalleryDetail.jsx:255 | The tags that are shown stand A to Z. THE CUT FIRST: a card has room for five things, four facts among them, so often one tag is seen; it stays the one the maker wrote first. Sorted before the cut, the card would show whichever begins with A. The four facts keep their order. | cut, then orderByName over the tags alone | THE CUT, as told. | none found | G46, G47 |
| 135 | Gallery, a settlement's page, the reactions to pick | src/data/galleryReactionVocab.js (drawn at ReadersSay.jsx:57 and GalleryReactionChips.jsx:43) | Believable, Good history, Good map, I'd run a campaign here, Well made, Worth exploring. | orderByName at the two draws | A pick is stored by its key. | tests/data/galleryReactionVocab.test.js names the table: it stays; tests/ui/readersSay.test.jsx run | G51 |
| 136 | Gallery, writing a comment, the names offered after an @ | src/components/gallery/GalleryCommentLine.jsx:31 | A to Z by the helper, sorted before the cut | orderByName before the cut | YES, THE KEYBOARD: the arrow keys and Enter go by place over the same list (offered[active]). Sort in the line that makes offered, before its cut, so that keys and page agree. Which names are offered after one letter can change; typing on finds the rest. | none found | G55 |
| 137 | Gallery, reporting a comment or a settlement, 'Reason' | src/components/gallery/galleryUtils.js:40 | A to Z with Other last: Copyright concern, Private information, Spam, Unsafe content, Other | orderByName, Other after | Stored by key. | none found | G56 |
| 138 | Gallery, staff moderation, the status switch | src/components/gallery/GalleryModerationPanel.jsx:13 | All, Dismissed, Open, Resolved, with Open still the one chosen at first (All stands first wherever it is offered). | orderByName after All | The switch opens on Open by its key. | none found | G57 |

### Part 28. The Library

src/components/library/LibraryToolbar.jsx, src/components/settlements/*. Build over lane/new-words-10.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 139 | Library page, the sort box above the shelf (desktop and phone draw the same list) | src/components/library/LibraryToolbar.jsx:53 | Recent first (the starting choice), then Name, Needs attention, Size. | orderByName over the rest | Chosen by key; Recent stays the default. | tests/components/libraryToolbar.test.js reads SORT_OPTIONS by key: holds | G1 |
| 140 | Library page, the shelf with the sort set to Name | src/components/library/LibraryToolbar.jsx:57 | A to Z by the name printed on the row, by the one helper: accents, capitals and a leading The, A, An not counted | compareNames in SORT_OPTIONS.name | Nothing. | tests/components/libraryToolbar.test.js run | G3 |
| 141 | Library page, the filter chips under 'Filters' | src/components/library/LibraryToolbar.jsx:265 | A to Z of those that are drawn (At war, Has deity, Has neighbours and Needs attention; Pending edits goes by row 773); Clear filters last. | orderByName | Filters by key. | tests/components/libraryToolbar.test.js, doorsCuresLibraryFilters.test.jsx run | G7 |
| 142 | Library: "Add to" and "Move to" on a card; "Add to campaign" on the bar | src/components/settlements/SettlementCard.jsx:669; src/components/settlements/BulkActionBar.jsx:112 | The campaigns A to Z by name, in the card's menu and the bar's. | orderByName(campaigns, realmNameOf) | Chosen by id. | none found | G9, G10 |
| 143 | Library page, a settlement card, the line of neighbours | src/components/settlements/SettlementCard.jsx:460 | A to Z, sorted before the cut to three, so the same three show each time. This changes WHICH three are shown (today the three linked first). | orderByName | THE CUT, as told; the "+2" after it stays right. | none found | G11 |
| 144 | Library page, a settlement card, the network effects badges | src/components/settlements/SettlementCard.jsx:476 (list from src/lib/relationshipGraph.js:23) | Defensibility, Economy, Political, Safety, Supply. | orderByName at the draw | Nothing. | tests/lib/relationshipGraph.test.js names the table: it stays | G12 |
| 145 | A campaign folder's head, the 'Books and export' menu | src/components/settlements/CampaignFolder.jsx:295 | the three exports A to Z (Campaign PDF, Player book, World book), then Import notes last as the one row that is not an export | orderByName, Import notes after | Nothing. | none found | G17 |
| 146 | A campaign folder's head, the living-world switches | src/components/settlements/LivingWorldGates.jsx:56 (drawn at :352; again as the help note at :313) | the three switches A to Z (Faith spread, Relationship drift, War layer), then Map geography last because it is an action, not a switch; the help note follows the same order | orderByName | Each switch by its key. | none found | G16 |
| 147 | A campaign folder, 'Import notes', the row for each event: 'What happened' | src/components/settlements/CampaignImportPanel.jsx:80 (kinds: src/domain/tableEvents.js:46) | A to Z by the label printed: Exposure, Incident, Obligation, Relief, Structure harmed, Structure mended, Supply lost, Supply regained | orderByName at the draw | Stored by key; the box must open on the same choice as today, by its key. | tests/domain/tableEvents.test.js, tableLedger.test.js and tests/lint/heraldRouting.walker.test.js walk the table: it stays | G18 |
| 148 | A campaign folder, 'Import notes', 'Which settlements' ticks | src/components/settlements/CampaignImportPanel.jsx:108 | A to Z by the printed name | orderByName | Ticks by id. | none found | G20 |
| 149 | A campaign folder, Import an export file: the campaign box, the settlements to decide, what was not added, who moves | src/components/settlements/StructuredCampaignReconciliation.jsx:419; src/components/settlements/StructuredCampaignReconciliation.jsx:446; src/components/settlements/StructuredCampaignReconciliation.jsx:472 and StructuredCampaignReconciliationParts.jsx:134; src/components/settlements/StructuredCampaignReconciliationParts.jsx:221 | The prompt first; campaigns, settlements and the lines of what was not added A to Z as printed; in a line the campaigns it leaves A to Z. | orderByName | Decided by id. | tests of importReconciliation read the result, not the draw | G22, G23, G25, G28 |
| 150 | Account page, 'Import', the notices after an import | src/components/account/AccountDataPrivacySection.jsx:534 | One list A to Z by the line printed; no new group names. | orderByName | Nothing. | none found | G29, R23 |

### Part 29. Account, footer, search and Pricing

Money and account words are HELD lanes: build over lane/new-words-13 and new-words-9, and mark the commit HELD.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 151 | Footer: the legal ribbon links | src/components/footer/LegalRibbonRow.jsx:72 | Guide, Pricing, Privacy, Roadmap, Support, Terms. | orderByName(links, label) | Nothing. | tests/components/landingFooterMigration.test.jsx, pinnedFooter.test.jsx: re-read any list of six | R2 |
| 152 | Command palette: empty-query pages | src/components/CommandPalette.jsx:61 | The pages A to Z by the word printed. Nothing else stands there: with nothing typed the box shows pages alone (the judge's table spoke of the saved settlements as a second group; the code hands out none). | orderByName in the results memo (CommandPalette.jsx, the line "if (!q) return"), before slice(0, 12) | YES, THE KEYBOARD: the arrow keys and Enter go by place over results. Sort inside the memo that makes results, never where the rows are drawn. The cut at twelve comes after the sort. Equal matches of a search are A to Z already, by the raw letters: use compareNames there. | tests/ui/CommandPalette.test.jsx, paletteSignedOutContract.test.jsx, goToLeaves.test.js run | R3 |
| 153 | Account page: section nav and phone tab strip | src/components/account/AccountNav.jsx:46 | Profile first (where a person lands); then A to Z by the label printed. | orderByName after Profile | Sections by key; Profile stays first. | none named; grep the labels before the change | R7 |
| 154 | Account security: linkable providers | src/components/account/AccountSecuritySection.jsx:28 | Discord, Google. | orderByName | Nothing. | none named | R9 |
| 155 | Security questions (sign-up and recovery) | src/data/securityQuestions.js:25 | A to Z by the question. | orderByName at the two boxes; the ids are stored, the table does not move | The question is stored by its id, so an answer given before still fits. | tests/security/securityQuestions.test.js names the ids: it stays | R10 |
| 156 | Support: new ticket category | src/components/account/AccountTickets.jsx:27 | General first (the starting choice); Account, Billing, Bug, Feature, Gallery; Other last. | orderByName | The box opens on general by its key. | none named | R12 |
| 157 | Account: AI keys, per-task model select | src/components/account/AccountAiKeysSection.jsx:270 | Default first, then A to Z by model id. | orderByName after Default | Stored by id; Default is the empty choice. | none named | R17 |
| 158 | Pricing: comparison table | src/config/entitlementLadder.js:94 | AI, Exports, Realm, Settlements; in each area A to Z by the name printed. | orderByGroup in ComparisonTable (PricingBands.jsx), not in the ladder | Nothing in the page; the ladder is read by the server's rules: leave it. | tests/config/entitlementLadder.enforcement.test.js stays; tests/ui/pricingPageBands.test.jsx: re-read the order of the areas | R33 |
| 159 | Pricing: task menu | src/components/pricing/PricingBands.jsx:277 | By price, fewest credits first (the price stands on each row); equal prices A to Z. | sort by credits, then compareNames, in TaskMenu | Nothing. | tests/ui/pricingPageBands.test.jsx run | R34 |
| 160 | Founders' Hall | src/lib/foundersHall.js:257 | Route through orderByGroup: named A to Z by the helper, numeral-only chairs last by number. | orderByGroup (foundersHall.js:257) | The chairs keep their numbers. | tests/lib/foundersHall.test.js, tests/components/foundersHallPage.test.jsx: re-read the order of the roll | R56 |

### Part 30. The Guide and the Roadmap

These pages are being written anew (pass2/long/NEW-guide.md, NEW-roadmap.md): hand these lines to that lane, do not build them twice.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 161 | Guide: the rows on the Library and the Gallery, and on the account | src/components/HowToUse.jsx:428; src/components/HowToUse.jsx:457 | Each list of rows A to Z by its label. | write the text in that order | Nothing: text. | tests/components/guideGrammar.test.jsx run | R46, R47 |
| 162 | Guide: living-world cards | src/components/howto/LivingWorldTab.jsx | Advance time, The chronicle, The living pantheon, The self-ending war. | the same | Nothing: text. | the same | R49 |
| 163 | Roadmap: items | src/data/roadmapLedger.js:95 | Available, Under development, Exploring stay (they are steps); in each A to Z by title. | orderByName inside orderedRoadmap | Nothing by place. | tests/data/roadmapLedger.test.js, tests/design/roadmapGrammar.test.jsx: re-read the order of the titles | R52 |

### Part 31. The printed dossier

src/pdf/sections/*. The rule: a chapter reads in the order of its page. Best built with each page above, or in one commit after them all.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 164 | Print: Services chapter, categories and rows | src/pdf/sections/Services.jsx:43 | The eleven service kinds A to Z, services A to Z; both columns. | orderByGroup in place of SERVICE_CATEGORY_ORDER (Services.jsx:43) | Nothing. | no test names the constant; run tests/pdf | R59 |
| 165 | Print: Services, notable absences and supply chains | src/pdf/sections/Services.jsx | A to Z by printed name. | orderByName | Nothing. | run tests/pdf | R60 |
| 166 | Print: Institutions chapter | src/pdf/sections/Institutions.jsx:33 | The eleven groups A to Z (Defence), houses A to Z, backs and services A to Z. | orderByGroup in place of CATEGORY_ORDER (Institutions.jsx:33) | Each house looks up its services by name; two columns are filled from the sorted list. | no test names the constant; run tests/pdf | R61 |
| 167 | Print, Economics: the goods, the neighbours, the chains, the crime | src/pdf/sections/EconomicsTrade.jsx:157; src/pdf/sections/EconomicsTrade.jsx:205; src/pdf/sections/EconomicsTrade.jsx:250, SupplyChainFlow.jsx:257 | Exports, imports, local goods, partners, dependencies, chains, crime and issues: each as the page, A to Z by the word printed. A chain is paired with its record first and sorted after. | orderByName / orderByGroup | YES: a chain's word and its outputs are found BY PLACE (printedChains[i], outsShown(i)). Pair, then sort. And leave the view model's export list: the cover and the headline name exportsShown[0] and exportList[0] as THE chief export, so a sort there would put another good on the cover. | tests/pdf/tailExportsPdf3, statePrintParity run | R63, R64, R65 |
| 168 | Print, Resources: the grounds, and Export potential | src/pdf/lib/viewModelBodySlices.js:382; src/pdf/sections/ResourcesProduction.jsx:250 | Depleted, Abundant and the rest each A to Z; Export potential A to Z too, as on the page (today by its value word, highest first). | orderByName | The view model's slices are read by the module too: they want the same order, so here the slice may be sorted. | tests/pdf/resourcesPdfNeedsLikeTheTab.test.js, resourceChainsLikeTheTab.test.jsx run | R66, R67 |
| 169 | Print: Defence chapter | src/pdf/sections/DefenseSecurity.jsx:118 | As the page: the five threats, the five groups of arms and their names, crimes, institutions and supports A to Z. | orderByName | YES: the notes on criminal institutions, see 58. | tests/pdf/threatAssessmentTwoSurfaces.test.jsx compares page and print | R69 |
| 170 | Print: Outlook chapter | src/pdf/sections/ViabilityAssessment.jsx:181 | A to Z by title, by compareNames. | orderByName | YES: the headline takes issues[0] (headlines.js:438). Sort in the chapter, not in the view model. | run tests/pdf | R70 |
| 171 | Print: Relationships | src/pdf/sections/Relationships.jsx:104 | As the page: neighbours by kind then name; ties by kind then name; conflicts worst first, then A to Z. | as Relationships | Nothing by place. | tests/pdf/statePrintParity.test.jsx run | R72 |
| 172 | Print: Plot hooks, Tonight, Identity, Traditions, Faith and War | src/pdf/sections/PlotHooks.jsx:66 | As the pages: hook groups A to Z, sources A to Z, facts of Daily life A to Z, traditions by week, faiths by standing. Tonight's people stay with the one who bears the brunt first. The hooks are NUMBERED in print and Tonight sends the reader to a number: sort in plotHookPrintGroups (src/pdf/lib/plotHookIndex.js), which both read, not in the chapter. | as the pages | YES: the hooks' numbers, as told; and tensions carry an id by place (row 214). | tests/domain/tonightSheetCast.test.js stays; run tests/pdf | R74 |
| 173 | Print: Overview and system state | src/pdf/sections/Overview.jsx:171 | The bars of Systems Health A to Z as on Overview; conflicts worst first; the words of the scales stay. | orderByName over the bars (Overview.jsx:171) | Nothing by place. | tests/pdf/statePrintParity.test.jsx run | R75 |

### Part 32. The Foundry module and the campaign's books

src/foundry/journalPages.js, src/utils/generateCampaignPDF.js.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 174 | Foundry module: journal pages | src/foundry/journalPages.js:597 | The pages keep the chapters' order; inside each, the order of the settlement's page (services by kind, houses by group, hooks by group, goods and grounds A to Z). Pair each line with its mark first, then sort. | orderByName / orderByGroup | YES, three times: the income's words (incomeWord[i]), a chain's stop and record (chainStopped[i], records[i]) and a house's stop (roster[idx]) are found BY PLACE. The houses are put in a Map by the thing itself and may then be sorted; chains must be paired first. Income keeps its order. | run tests/foundry | R77 |
| 175 | Campaign PDF and world book: the settlements, and the count by size | src/utils/generateCampaignPDF.js:225 | Settlements A to Z; "By size" from Thorpe to Metropolis (today by how many there are). The institutions a settlement's page names in the world book are row 218. | orderByName; the sizes by the size ladder | Nothing by place. | none named | R79 |

### Part 33. The staff's pages

src/components/admin/*. Last and least.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 176 | Staff: notice templates, message templates, dashboards, help pages, figures | src/components/admin/AdminBroadcastPanel.jsx:16; src/components/admin/AdminDirectMessageDialog.jsx:8; src/components/admin/AdminAnalyticsPanel.jsx:23; src/components/admin/SupportQueuePanel.jsx:44; src/components/admin/AdminTrendsPanel.jsx:44 | Each list of names A to Z by its label, the one that opens first kept at the head where it is a starting choice. | orderByName at the draw; in AdminTrendsPanel.jsx leave DIST_FIELDS, line 86 reads it by place | AdminTrendsPanel reads DIST_FIELDS by place: leave the table. | none named; grep before the change | R25, R26, R27, R29, R30 |

### Part 34. Behind closed doors: the Realm

Drawn by nobody today. Build with the Realm's own pages, before that door opens.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 177 | Overview (drawn by SteadingsSection): "Steadings (n)" | src/components/new/tabs/SteadingsSection.jsx:34 | A to Z by the steading name printed (rec.name); the size stays the margin word | orderByName | YES: the sentence under a steading is found BY PLACE (desk.steadingLines[i]). Pair, then sort. | tests/ui/SteadingsSection.test.jsx, tests/ui/generalDeskTabFlow.test.js run | L106, P6 |
| 178 | People, "Without a place here" (wanderers resting in or held by this town; a campaign town only) | src/components/new/tabs/UnaffiliatesSection.jsx:139 | One list A to Z by the name printed on the card (the two runs carry no label, so they are not two groups a reader can see). | orderByName | Not seen to be read by place in the parts named; look again when the door opens. | tests/ui/heraldWanderersRegister.test.jsx run | P24 |
| 179 | Relationships, the neighbour mirror (what each neighbour has been shown of this town; a campaign town only) | src/components/new/tabs/RelationshipsTab.jsx:320 | A to Z by the other settlement's name as printed. | orderByName | Not seen to be read by place in the parts named; look again when the door opens. | tests/ui/neighbourMirrorLine.test.js run | P35 |
| 180 | Faith, the realm pantheon | src/components/map/PantheonPanel.jsx:91 | The tiers stay; most seats first; equal seats A to Z by the god's printed name and not its id. | compareNames as the second key | Not seen to be read by place in the parts named; look again when the door opens. | tests/components/pantheonPanel.test.jsx run | P58 |
| 181 | Economics, Market Prices: the goods inside a column and the "At their usual prices" line | src/domain/display/marketPrices.js:321 (deriveMarketPrices keeps the input order); drawn at src/components/new/tabs/MarketPricesSection.jsx:60 | What moved first, then the steady goods; each A to Z. | orderByName | Not seen to be read by place in the parts named; look again when the door opens. | tests/domain/marketPrices.test.js stays (sort at the draw) | L19 |
| 182 | Economics, campaign blocks: Season and Treasury tiles, Live Trade Flow's Inbound and Outbound | src/components/new/tabs/EconomicsTab.jsx:268 and :278 | Exports, then Imports, once row 583 has given them those words; Season and Treasury stay. | swap the two lines | Not seen to be read by place in the parts named; look again when the door opens. | none found | L20 |
| 183 | Chronicle, an entry: "Affects" | src/components/new/tabs/chronicleView.js:96 (affectedLevelsOf) and ChronicleTab.jsx:56-62 | A to Z, sorted before the cut to four. | orderByName | THE CUT: this changes which four are shown. | tests/ui/chronicleLookMount.test.jsx run | L86 |
| 184 | Forge Advanced form, Place in region: the Campaign dropdown | src/components/generate/PlaceInRegionCard.jsx:106 | None first, then the campaigns A to Z. | orderByName | Not seen to be read by place in the parts named; look again when the door opens. | none found | F35 |
| 185 | The map and the rules: layers, map commands, armies and envoys, switches, domains | src/components/CommandPalette.jsx:46; src/components/map/LayersPanel.jsx:132 onward; src/components/map/LayersPanel.jsx:37; src/components/map/SimulationRulesDialog.jsx:60; src/components/map/SimulationRulesAxes.jsx:110 and :368 | Each list of switches and rows A to Z by its label. | orderByName | The box of commands goes by the keyboard: see 152. | tests/lint/chooserTotality.walker.test.js names the tables: they stay | R5, G92, G96, G101, G105 |
| 186 | The map, Layers, the relationship types and the legend's Relationships | src/components/map/relationshipEdgeStyle.js:43 | A to Z like the Compendium's list of the same ties; Criminal network among them. With Patron, Client and Vassal in it, it is no clean scale from friend to foe. | orderByName at the panel and the legend | Not seen to be read by place in the parts named; look again when the door opens. | none found | G93 |
| 187 | The map, Layers, 'Regional channels' | src/domain/region/graph.js:47 (drawn at LayersPanel.jsx:183) | A to Z by the printed word | orderByName | Not seen to be read by place in the parts named; look again when the door opens. | none found | G94 |
| 188 | The map: Controls help, and the Legend | src/components/map/WorldMapToolbar.jsx:249; src/components/map/MapLegend.jsx:131 | The groups A to Z, the rows inside A to Z. | orderByGroup | Not seen to be read by place in the parts named; look again when the door opens. | none found | G83, G98 |
| 189 | The map: campaigns, templates, settlements, members | src/components/map/WorldMapToolbar.jsx:421; src/components/map/WorldMapToolbar.jsx:660; src/components/map/SettlementPalette.jsx:254; src/components/map/AssignDeityFromMap.jsx:91, PerspectiveStandings.jsx:130, RoadScenePanel.jsx:118, TimelapsePanel.jsx:154 | The prompt or Random island first; then A to Z by name. | orderByName | YES, one: PerspectiveStandings.jsx opens on ids[0]. Keep that choice by its id, and sort only the names in the box. | none found | G84, G87, G99, G100 |
| 190 | The map, writing on it: tools, letters, marks, trees | src/components/map/AnnotateToolbar.jsx:58; src/components/map/AnnotateToolbar.jsx:107; src/components/map/AnnotateToolbar.jsx:133; src/components/map/AnnotateToolbar.jsx:160 (src/store/mapSlice.js:86) | The starting choice first (Select, Serif, Pin, Pine), then A to Z. | orderByName | Not seen to be read by place in the parts named; look again when the door opens. | none found | G88, G89, G90, G91 |
| 191 | The Realm, the simulation rules box: migration | src/components/map/SimulationRulesDialog.jsx:50 (drawn at :129) | Roll outcome (the default) first, then A to Z: Concentrate, Distribute, Into void | orderByName | Not seen to be read by place in the parts named; look again when the door opens. | tests/components/simulationRulesDialog.test.jsx run | G103 |
| 192 | The Realm, the rules axes | src/components/map/SimulationRulesAxes.jsx:23 | Distance, News, Time, Travel, Who decides; the answers of each keep their scale. | orderByName(AXES, title) at the draw | Not seen to be read by place in the parts named; look again when the door opens. | tests/ui/simulationRulesAxes.test.js names AXES: it stays | G104 |
| 193 | Library, a campaign's card, the signal pips: the names inside | src/components/settlements/LivingWorldSignalRow.jsx:94 to :110 | A to Z by name | orderByName | Not seen to be read by place in the parts named; look again when the door opens. | none found | G82 |

### Part 35. Behind closed doors: sharing maps and campaigns

HELD work (sharing) when it comes.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 194 | Gallery page, the view switch above the lists (only drawn when the Maps and Campaigns tabs are shown) | src/components/GalleryPage.jsx:24 | Settlements first (the default), then A to Z: Campaigns, Maps | orderByName | Not seen to be read by place in the parts named; look again when the door opens. | tests/components/galleryTabsSwitch.test.jsx run | G30 |
| 195 | Gallery page, Maps and Campaigns, the sort box | src/components/gallery/galleryMapsFilters.js:34 | Newest first (the default), then Most imported, Most viewed | orderByName | Not seen to be read by place in the parts named; look again when the door opens. | tests/components/gallery/galleryMapsUtils.test.js run | G32 |
| 196 | Shared maps and campaigns: the tags, the tag filter, Backdrop | src/components/gallery/GalleryMaps.jsx:260 and GalleryCampaigns.jsx:288; src/components/gallery/galleryMapsFilters.js:64 (drawn at GalleryMapsSidebar.jsx:53); src/components/gallery/GalleryMapsSidebar.jsx:100 and galleryMapsFilters.js:18 | Tags A to Z; on a card the first four the maker wrote, then A to Z; Generated terrain before Image backdrop. | orderByName | THE CUT on a card (four tags): cut first, then sort, as 134. The filter list has no cut and is A to Z by raw letters today. | tests/components/gallery/galleryMapsUtils.test.js names deriveTagVocabulary and BACKDROP_OPTIONS | G48, G49, G50 |
| 197 | A shared campaign: the sections to show, and the sections shown | src/components/gallery/WorldSectionToggles.jsx:27; src/components/gallery/CampaignStatePanel.jsx:49 | Chronicle, Dashboard, Pantheon, State of the Realm, War and network, World clock: whichever are drawn, A to Z. | orderByName | Not seen to be read by place in the parts named; look again when the door opens. | tests/security/mapShareStoredSections.test.jsx names WORLD_SECTIONS: the table stays | G68, G69 |
| 198 | A shared campaign: war and network, the settlements | src/components/gallery/CampaignStatePanel.jsx:406 to :420; src/components/gallery/CampaignWorldView.jsx:268 and GalleryMaps.jsx:175 | A to Z by the name printed; war stays before the network. | orderByName | Not seen to be read by place in the parts named; look again when the door opens. | none found | G72, G74 |
| 199 | A shared campaign's page, the map header tabs | src/components/gallery/CampaignWorldView.jsx:244 | Map first (the default), then A to Z: Faith, War | orderByName | Not seen to be read by place in the parts named; look again when the door opens. | none found | G75 |
| 200 | Account: shared and taken-down maps | src/components/account/AccountShareTakeDown.jsx:41 | A to Z by name inside each kind. | orderByName | Not seen to be read by place in the parts named; look again when the door opens. | none named | R22 |

### Part 36. Behind closed doors: custom content

src/components/compendium/*, contentStudio/*. tests/ui/customContentRestore.test.jsx runs for all of them.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 201 | Forge Advanced form, Place in region: the Patron deity dropdown | src/components/generate/PlaceInRegionCard.jsx:121 | "No primary deity" first, then A to Z. | orderByName | Not seen to be read by place in the parts named; look again when the door opens. | none found | F36 |
| 202 | Custom content: the two lanes, their buttons, and the read-only list | src/components/compendium/CustomContent.jsx:465; src/components/compendium/CustomContent.jsx:472 (lane.buckets.map); src/components/compendium/ReadOnlyCustomContentList.jsx:63 (CUSTOM_CATEGORIES.map) | Living World Content, then Settlement Content; in each A to Z; the read-only list wears the same two. | orderByGroup | Not seen to be read by place in the parts named; look again when the door opens. | customContentRestore.test.jsx, compendiumCatDeepLink.test.jsx | C62, C63, C64 |
| 203 | Custom content: the saved items of a category; Confirmed chains | src/components/compendium/CustomContent.jsx:605 (filtered.map); src/components/compendium/SupplyChainsManager.jsx:108 (confirmed.map) | A to Z by name. The page prints no date, so nobody can see that they stand in the order they were saved; Economics already prints the same chains A to Z. | orderByName | Not seen to be read by place in the parts named; look again when the door opens. | customContentRestore.test.jsx | C65, C93 |
| 204 | Custom content page: the 'Start from a built-in' picker | src/components/compendium/CustomContent.jsx:407 (seedEntries, slice(0, 60)) and :522 | All of them, no cut, the kinds A to Z and the names A to Z (the cut at 60 goes by U18-c007). | orderByGroup | Not seen to be read by place in the parts named; look again when the door opens. | customContentRestore.test.jsx | C66 |
| 205 | Custom content: the box of categories, and Trade category | src/components/primitives/CategorySelect.jsx:71 (builtins.map) and :73 (customs.map); options from src/domain/customCategories.js:63; src/domain/customContentSchema.js:133 (TRADE_CATEGORIES) and satisfiesOptions; drawn at src/components/compendium/CustomContentEditor.jsx:213 | The site's own kinds A to Z, then the maker's own A to Z, then the lines that add a new one. Goods and services by the words of this file. | orderByName inside each of the two | Not seen to be read by place in the parts named; look again when the door opens. | customContentRestore.test.jsx; tests of customCategories read keys | C67, C68 |
| 206 | Custom content: authority, defence role, food, alignment, law, image, observance | src/components/compendium/CustomContentEditor.jsx:150 or the label table) | The empty choice or the starting one first (None, No food impact, Any founding image, Any observance, Neutral), then A to Z by the words printed. | one sort in EnumSelect (CustomContentEditor.jsx:150), told by a flag which fields are scales | Not seen to be read by place in the parts named; look again when the door opens. | tests/domain/content reads the fields, not the draw | C69, C70, C71, C81, C82, C84, C85 |
| 207 | Custom content: what a crisis touches; a saved card's marks, tags and links | src/components/compendium/CustomContentEditor.jsx:111 (ChoicePills options.map); src/components/compendium/CustomItemAttributes.jsx:167 (chips.map) and :173 (prose.map); src/components/compendium/CustomContent.jsx:616 (tags), :620 (affects pills); src/components/compendium/Dependencies.jsx:70 (the verbs) and :151 (names.map); src/components/compendium/Dependencies.jsx:110 (entries.map) | Pills, marks, tags and linked names A to Z by the words printed; prose lines stay under the marks. | orderByName | Not seen to be read by place in the parts named; look again when the door opens. | customContentRestore.test.jsx | C86, C89, C90, C91, C92 |
| 208 | Custom content: chains found, the archive, the sample's lists | src/components/compendium/SupplyChainsManager.jsx:170 (pending.map; discovered by inferSupplyChains); src/components/contentStudio/ArchivedContentLibrary.jsx:37 (flattenArchived: Object.keys(grouped).sort()) and :328; src/components/contentStudio/ContentSampleReceipt.jsx:11 (names joined), :63, :138, :230 | A to Z by the name printed; the archive's groups by the printed word, so Powers stands under P. | orderByName / orderByGroup | Not seen to be read by place in the parts named; look again when the door opens. | customContentRestore.test.jsx | C94, C96, C99 |

### Part 37. Lists the first count had missed

Rows 211 to 217 are the printed side of a page above: build each with its page. 209, 210 and 218 stand alone.

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 209 | A settlement's page, the card of what changed after a new run, and the comparing of two versions: Direct effects, Ripple effects, Capacity shifts, Preserved canon, New opportunities, New risks, The DM's fields, World facts the DM set, and the line Broken dependencies | src/components/primitives/RegenerationDeltaCard.jsx (Section, and line 341); drawn by dossier/DossierSessionNotices.jsx and settlement/VersionDiffView.jsx | Inside each part A to Z by the line printed; the parts, the daily-life shifts and the closing lines keep their order (K123). | orderByName(items, describe) inside Section, with a flag that leaves the daily-life shifts; the broken names by the name brokenDependencyName gives | Nothing by place; the counts in the head do not move. Leave domain/regenerationDelta.js. | none looked for; grep RegenerationDeltaCard | none |
| 210 | The page of one institution (opened from its name in a settlement): "Processes" and "Gates production of" | src/domain/display/institutionProfile.js:249 and :259; drawn in src/components/primitives/InstitutionCard.jsx | A to Z by the name printed, sorted before the cut (three chains, four goods, then "and two more"). This changes WHICH are named. | orderByName, before slice | THE CUT, as told. The table of goods by institution stays. | none looked for; grep institutionProfile | none |
| 211 | Print, Crises: who it touches, stakes, levers | src/pdf/sections/CrisisSections.jsx:35-47 | As rows 67, 68 and 69; levers by the house label printed. | as the page | Nothing by place: composeCrisisPage stays. | run tests/pdf | none |
| 212 | Print, the appendix of the narration: its groups, friction points, connections | src/pdf/sections/AIAppendix.jsx:59, 94, 154, 198 | As rows 84, 85 and 86; the lines inside a group as written (K94). | as the page | Nothing. | run tests/pdf | none |
| 213 | Print, NPCs: a person's ties | src/pdf/sections/NotableNPCs.jsx:275 (from viewModel.js:812) | As row 38: own ties first, by kind, then by name. | as the page | Nothing by place. | run tests/pdf | none |
| 214 | Print, History: the tensions, and the parties in each | src/pdf/sections/HistoryFounding.jsx:189, :301; the short list of tensions under PlotHooks.jsx:85 the same | As row 80. | as the page | YES: a tension's quoted voice is found BY PLACE in the record (currentTensions[i], line 190). Pair, then sort. | run tests/pdf | none |
| 215 | Print, Faith and War: the cults | src/pdf/sections/FaithWar.jsx:364 | A to Z, as row 76. | orderByName | Nothing. | run tests/pdf | none |
| 216 | Print, Economics: a chain's houses (PROC) and outputs (OUT) | src/pdf/sections/EconomicsTrade.jsx:272, :275 | As rows 51 and 52: the houses A to Z, the outputs cut first and then A to Z. | orderByName | YES: outsShown(i) goes by place, see 167. | run tests/pdf | none |
| 217 | Print, Institutions: a house's products, requirements and units | src/pdf/sections/Institutions.jsx:304, 313, 324 | A to Z; products and requirements are cut at six: cut first, then sort. | orderByName | THE CUT, as told. | run tests/pdf | none |
| 218 | World book: the institutions named under a settlement | src/utils/generateWorldBook.js:371 | A to Z by the name printed. The text is cut at four lines, so this changes which are read in a big settlement. | orderByName before join | THE CUT, as told. | none looked for | none |

### Part 38. Behind closed doors: the settlement's gods

Drawn by nobody while custom content is closed (DeityAssignmentPanel.jsx returns nothing then).

| No. | Page and part | Where in the code | What it should be | Helper | What else reads the order | Tests | Readers |
|---|---|---|---|---|---|---|---|
| 219 | Power, the choice of a patron and of a cult: the gods to choose, the faiths of the world, the cults a settlement has | src/components/settlement/DeityAssignmentPanel.jsx:184, 273, 276, 328, 367 | "No patron" or the prompt first, then the maker's own gods A to Z, then the world's faiths under their own label A to Z; the cults A to Z. | orderByName at the draw | Chosen by id. | grep DeityAssignmentPanel | none |

## THE GOODS

What the adding page lists once lane/new-words-5 is joined: 186 exports and 196 imports, each good in one kind, less those the settlement already has. The 61 that nobody can carry are off the page (row 408); Milled lumber is one with Milled timber (row 422); Grain export, Bulk food exports and Date export are off the imports (row 414); Exotic imports is Exotic goods (row 415). In every group what fits comes first; here each stands whole, A to Z.

### Exports (186)

- **Agricultural** (21): Agricultural produce, Agricultural surplus, Bulk food exports, Cavalry mounts, Date export, Date harvest, Date surplus, Dates and fruit, Draught camels, Draught horses, Foraged goods, Grain export, Grain surplus, Hunting dogs, Live sheep, Livestock, Medicinal herbs, Surplus food, Trained falcons, Waterfowl, Working animals.
- **Luxury** (19): Books and manuscripts, Caravan trade goods, Contraband goods, Cut gemstones, Exotic goods, Extraplanar goods, Extreme luxury goods, Fine metalwork and jewellery, Fine textiles, Fine wool cloth, Hunting trophies, Illuminated manuscripts, Jewellery, Luxury goods, Luxury manufactured goods, Master-crafted weapons, Rare spices and exotic dyes, Rare texts, Recovered artefacts.
- **Manufactured** (44): Advanced weapons and armour, Alchemical products, Arrows (sheaf), Barrels and containers, Basic metalwork, Basket goods, Belts and straps, Boots and shoes, Bows and crossbows, Broadsheets, Candles and wax, Cargo barges, Cast iron goods, Coastal craft, Crossbow bolts, Drainage pipes, Dyed cloth, Ferries, Finished clothing, Fired brick, Fishing boats, Forged documents, Fulled cloth, Glassware, Guild-manufactured goods, Herbal remedies, Hunting equipment, Leather armour, Leather goods, Livery and uniforms, Maps and charts, Ocean-going vessels, Optical glass, Potions and elixirs, Pottery and ceramics, Processed textiles, Quality tools and weapons, River barges, River craft, Roof tiles, Saddles and harness, Tailored garments, Weapons and armour, Window glass.
- **Processed food** (26): Aged cheese, Ale (barrel), Baked goods, Beer (barrel), Dairy products, Dried fruit, Flour and meal, Freshwater catch, Game meat, Healing waters (bottled), Honey and beeswax, Luxury dairy products, Mead, Medicinal honey, Milled flour, Mountain cheese, Oasis provisions, Palm sugar, Preserved foods, Preserved fruit, Pressed dates, Processed grain, River fish, Salted fish, Smoked seafood, Wild honey.
- **Raw materials** (39): Alchemical reagents, Alum, Arcane reagents, Building materials, Camel leather, Camel wool, Charcoal, Coal, Evaporated salt, Fish oil, Fuel wood, Furs and pelts, Glass blanks, Hardwood beams, Hewn timber, Iron ore, Malt, Milled timber, Mineral salts, Peat fuel, Pig iron, Pine planks, Precious metals, Quarried stone, Raw gemstones, Raw sand, Raw wool, Reeds and thatch, Refined ingots, Refined iron ingots, Ritual components, Rock salt, Sacred wood, Salt blocks, Salt for preservation, Sea salt, Shipbuilding timber, Structural timber, Sulphur.
- **Services** (37): Agricultural labour, Armour warding, Assay certificates, Caravan resupply, Coin minting, Diplomatic access, Domestic servants, Enchanting services, Forced labour services, Higher education, Magical identification, Magical item market, Magical services, Maritime trade access, Maritime trade revenue, Meals and drink, Mine labour, News and information, Overland freight revenue, Pass transit trade, Pilgrim hospitality, Planar travel information, Printing services, Publishing, Research, Ship construction, Ship passage, Spellcasting (greater), Spellcasting (minor), Teleportation, Toll revenue, Transit trade, Utility enchantments, Vessel maintenance, Water rights, Water trade, Weapon enchantment.

### Imports (196)

- **Agricultural** (20): Agricultural produce, Agricultural surplus, Cavalry mounts, Date harvest, Date surplus, Dates and fruit, Draught camels, Draught horses, Foraged goods, Grain, Grain surplus, Hunting dogs, Live sheep, Livestock, Livestock and dairy, Medicinal herbs, Surplus food, Trained falcons, Waterfowl, Working animals.
- **Luxury** (19): Books and manuscripts, Caravan trade goods, Contraband goods, Cut gemstones, Exotic goods, Extraplanar goods, Extreme luxury goods, Fine metalwork and jewellery, Fine textiles, Fine wool cloth, Hunting trophies, Illuminated manuscripts, Jewellery, Luxury goods, Luxury manufactured goods, Master-crafted weapons, Rare spices and exotic dyes, Rare texts, Recovered artefacts.
- **Manufactured** (46): Advanced weapons and armour, Alchemical goods, Alchemical products, Arrows (sheaf), Barrels and containers, Basic metalwork, Basket goods, Belts and straps, Boots and shoes, Bows and crossbows, Broadsheets, Candles and wax, Cargo barges, Cast iron goods, Coastal craft, Crossbow bolts, Drainage pipes, Dyed cloth, Ferries, Finished clothing, Fired brick, Fishing boats, Forged documents, Fulled cloth, Glassware, Guild-manufactured goods, Herbal remedies, Hunting equipment, Leather armour, Leather goods, Livery and uniforms, Maps and charts, Ocean-going vessels, Optical glass, Potions and elixirs, Pottery and ceramics, Processed textiles, Quality tools and weapons, River barges, River craft, Roof tiles, Saddles and harness, Tailored garments, Textiles, Weapons and armour, Window glass.
- **Processed food** (28): Aged cheese, Ale (barrel), Baked goods, Beer (barrel), Dairy products, Dried fruit, Fish, Flour and meal, Freshwater catch, Game meat, Healing waters (bottled), Honey and beeswax, Luxury dairy products, Mead, Medicinal honey, Milled flour, Mountain cheese, Oasis provisions, Palm sugar, Preserved foods, Preserved fruit, Preserved provisions, Pressed dates, Processed grain, River fish, Salted fish, Smoked seafood, Wild honey.
- **Raw materials** (46): Alchemical reagents, Alum, Arcane reagents, Building materials, Bulk raw materials, Camel leather, Camel wool, Charcoal, Clay and ceramics, Coal, Dressed stone, Evaporated salt, Fish oil, Fuel and charcoal, Fuel wood, Furs and pelts, Glass blanks, Hardwood beams, Hewn timber, Iron, Iron ore, Malt, Milled timber, Mineral salts, Peat fuel, Pig iron, Pine planks, Precious metals, Quarried stone, Raw gemstones, Raw sand, Raw wool, Reeds and thatch, Refined ingots, Refined iron ingots, Ritual components, Rock salt, Sacred wood, Salt, Salt blocks, Salt for preservation, Sea salt, Shipbuilding timber, Structural timber, Sulphur, Timber.
- **Services** (37): Agricultural labour, Armour warding, Assay certificates, Caravan resupply, Coin minting, Diplomatic access, Domestic servants, Enchanting services, Forced labour services, Higher education, Magical identification, Magical item market, Magical services, Maritime trade access, Maritime trade revenue, Meals and drink, Mine labour, News and information, Overland freight revenue, Pass transit trade, Pilgrim hospitality, Planar travel information, Printing services, Publishing, Research, Ship construction, Ship passage, Spellcasting (greater), Spellcasting (minor), Teleportation, Toll revenue, Transit trade, Utility enchantments, Vessel maintenance, Water rights, Water trade, Weapon enchantment.

The imports are the exports less the three named above, with thirteen more: Alchemical goods, Bulk raw materials, Clay and ceramics, Dressed stone, Fish, Fuel and charcoal, Grain, Iron, Livestock and dairy, Preserved provisions, Salt, Textiles, Timber.

### Off the adding page, but in the table all the same (61)

All are **Services**; three of them stand in the Forge's fold (Financial services, International banking services, Legal services), and a settlement may hold any of them already: Armed escort, Cargo handling, Civil disputes, Comprehensive black market, Contract killing, Criminal trials, Defence services, Divination and scrying, Dungeon clearance, Education (basic), Escorted caravan, Fencing stolen goods, Financial services, Gambling, Games of chance, Gladiatorial combat, Goods storage, Guild protection, Hiring hall, Hospitality for travellers, Illegal services, Import/export bypass, Information brokerage, Intelligence services, International banking services, Intimidation services, Legal services, Lodging, Long-distance messages, Magical entertainment, Market taxes, Medical care (basic), Medical training, Medical treatment, Mercenary hire, Message relay, Monster exhibitions, Monster hunting services, Music and song, Musical education, Notary services, Overland cargo transport, Pack animal hire, Performances, Poor relief, Public games, Public proclamations, Quarantine, Record keeping, Religious services, Route intelligence, Safe houses, Sanctuary, Stabling, Strategic control, Surgery, Toll income, Trade access fees, Training services, Transit trade profit, Weapons training.

### The Forge's fold "Exports" (57 goods over the six sizes)

Their kind is in the data already (src/data/tradeGoodsData.js), nothing is placed by hand:

- **Agricultural** (6): Agricultural surplus, Eggs, Foraged goods, Grain surplus, Livestock, Small game.
- **Luxury** (7): Books and manuscripts, Extreme luxury goods, Fine metalwork and jewellery, Fine textiles, Luxury manufactured goods, Master-crafted weapons, Rare spices and dyes.
- **Manufactured** (15): Advanced weapons and armour, Barrels and containers, Basic metalwork, Candles and soap, Dyed cloth, Finished garments, Glassware, Guild-manufactured goods, Leather goods, Pottery and ceramics, Processed textiles, Quality boots and shoes, Quality tools and weapons, Rope and cordage, Specialized guild crafts.
- **Processed food** (12): Ale (barrel), Ale (wholesale), Baked goods, Dairy products, Eggs and dairy, Fresh fish, Fresh milk and dairy, Game meat, Honey and beeswax, Milled flour, Preserved foods, Salted fish.
- **Raw materials** (8): Charcoal, Malted barley, Milled timber, Peat fuel, Raw wool, Raw wool and hides, Refined iron ingots, Tanned leather.
- **Services** (8): Architectural services, Educational services, Financial services, High art and culture, International banking services, Legal services, Political influence, Printing services.
- With no heading, last: Enslaved persons (its stored word is "trade", which the page does not print).

### Which I placed by my own judgement

Of the 199 goods on the two lists, 34 have their kind in the Forge's own table and 35 follow the site's catalogue of goods (food goes to Agricultural as it is grown or herded, to Processed food once it is caught, made or kept, because the Forge's own table has Fresh fish and Game meat there; fuel goes to Raw materials). The other 130 are placed by what the thing is (the salts among them: see the last part):

- Agricultural: Cavalry mounts, Date export, Date harvest, Date surplus, Dates and fruit, Draught camels, Draught horses, Hunting dogs, Live sheep, Medicinal herbs, Trained falcons, Waterfowl, Working animals.
- Luxury: Caravan trade goods, Contraband goods, Exotic goods, Extraplanar goods, Fine wool cloth, Hunting trophies, Illuminated manuscripts, Rare spices and exotic dyes, Rare texts, Recovered artefacts.
- Manufactured: Alchemical goods, Alchemical products, Arrows (sheaf), Basket goods, Belts and straps, Bows and crossbows, Broadsheets, Candles and wax, Cargo barges, Cast iron goods, Coastal craft, Crossbow bolts, Drainage pipes, Ferries, Finished clothing, Fired brick, Fishing boats, Forged documents, Herbal remedies, Hunting equipment, Livery and uniforms, Maps and charts, Ocean-going vessels, Optical glass, Potions and elixirs, River barges, River craft, Roof tiles, Tailored garments, Window glass.
- Processed food: Aged cheese, Beer (barrel), Dried fruit, Flour and meal, Freshwater catch, Healing waters (bottled), Luxury dairy products, Mead, Medicinal honey, Mountain cheese, Oasis provisions, Palm sugar, Preserved fruit, Pressed dates, Smoked seafood, Wild honey.
- Raw materials: Alchemical reagents, Alum, Arcane reagents, Camel leather, Camel wool, Evaporated salt, Fish oil, Glass blanks, Malt, Mineral salts, Pig iron, Pine planks, Precious metals, Raw gemstones, Raw sand, Reeds and thatch, Refined ingots, Ritual components, Rock salt, Sacred wood, Salt, Salt blocks, Salt for preservation, Sea salt, Sulphur.
- Services: Agricultural labour, Armour warding, Assay certificates, Caravan resupply, Coin minting, Diplomatic access, Domestic servants, Enchanting services, Forced labour services, Higher education, Magical identification, Magical item market, Magical services, Maritime trade access, Maritime trade revenue, Meals and drink, Mine labour, News and information, Overland freight revenue, Pass transit trade, Pilgrim hospitality, Planar travel information, Publishing, Research, Ship construction, Ship passage, Spellcasting (greater), Spellcasting (minor), Teleportation, Toll revenue, Transit trade, Utility enchantments, Vessel maintenance, Water rights, Water trade, Weapon enchantment.

The most open to doubt: the salts (Raw materials, as a pan or a mine gives them and beside Mineral salts; the site's catalogue files salt with food), Contraband goods (Luxury, beside the other mixed wares from away; it is a thing and no service), Caravan trade goods and Exotic goods (Luxury: mixed wares from far away; the site's own table calls the first a plain finished good), Healing waters (bottled) (Processed food), Fish, Freshwater catch and River fish (Processed food, to stand with the Forge's Fresh fish) beside Waterfowl (Agricultural), Fish oil (Raw materials: it is rendered for lamps and for keeping water out), Malt (Raw materials, as the Forge has Malted barley), Medicinal herbs (Agricultural) beside Herbal remedies and Potions and elixirs (Manufactured), Fine wool cloth and Hunting trophies (Luxury), Luxury dairy products (Processed food), Ferries (Manufactured, a boat from the yard beside River craft; the site's own table reads it as a crossing), Forged documents (Manufactured), Fired brick and Roof tiles (Manufactured; the catalogue files them with clay), the reagents and Ritual components (Raw materials), Precious metals and Raw gemstones (Raw materials) beside Jewellery and Cut gemstones (Luxury), and the takings that are no service at all (Maritime trade revenue, Overland freight revenue, Pass transit trade, Toll revenue, Transit trade, Water rights).

Where it lives: one table beside src/domain/display/goodNamesPrinted.js, the stored label to its kind, with the six headings in one constant that the Forge's fold and custom content read too. One test: every good that is listed has a kind, and no kind outside the six. The site has one more table of what a good is (src/data/supplyGoods.js with src/data/goodBuckets.js: raw, worked, finished, service). It is a check on this one and not its source: its buckets are the eleven needs.

## WHAT KEEPS ITS OWN ORDER

A star marks the twelve the owner may want to strike; the rest are plain cases.

### Scales, sizes, steps and prices

| No. | | Page and part | The order | Why | Readers |
|---|---|---|---|---|---|
| K1 |  | Add an institution: the size buttons | All sizes, then Thorpe to Metropolis | All stands first, sizes run small to large. | A3 |
| K2 |  | Forge: the two modes | Basic, Advanced | From less to more. | F1 |
| K3 |  | Forge: the sections and the three folds | Archetype, Foundations, Resources and crises, Institutions, Services, Exports, Place in a campaign | The steps of the form; a service hangs on its institution. | F2, F18 |
| K4 |  | Forge, Foundations: the fields | Name, Size, Trade route, Terrain and so on | The steps of the form. | F5 |
| K5 |  | Forge: Size | Random, Thorpe to Metropolis, Custom | Sizes; the open choice last. | F6 |
| K6 | * | Forge: Themes | Heroic, Grounded, Grim, Custom | A scale of how dark the tone is; the page does not say so. | F10 |
| K7 |  | Forge: Age | Random, Newly founded, Custom years | Random first, the open choice last. | F12 |
| K8 |  | Forge: Regional threat | Random, then calm to dangerous | Steps of a scale. | F13 |
| K9 |  | Forge: Magic in the world | Yes, No | Yes before No. | F14 |
| K10 |  | Forge: the key of the resources, the filters, the buttons of a fold, the counts | All, Allowed, Forced, Excluded and their acts | The order in which a press turns them. | F17, F19, F20, F29 |
| K11 |  | Economics: the food account | Grown, brought in, needed, short | The steps of one sum. | L8 |
| K12 |  | Resources: the four stages | Unexploited, Partial, Fully exploited, Failed | How far a ground is worked. | L22 |
| K13 |  | Economics and Resources: a line with arrows | Ground, house, goods | The steps in which a thing is made. | L16, L24 |
| K14 |  | The editing page: the size of the letters | Small to large | Sizes. | L104 |
| K15 |  | Compendium: Sizes | Thorpe to Metropolis | Sizes. | C3 |
| K16 |  | Compendium: Regional threat | Calm to dangerous | Steps of a scale. | C5 |
| K17 |  | Compendium: sixteen scales (prosperity, priorities, coherence, food security, legitimacy, crime, rank of gods, magic, law on magic, stability, capacity, severity of a crisis, relief, safety, defence, severity of a calamity) | Each by its own steps | Steps of a scale. Some run from best to worst and some the other way; see NOT TOLD. | C8, C9, C11, C12, C16, C17, C30, C32, C33, C37, C38, C39, C40, C41, C42, C45 |
| K18 |  | Compendium, Institutions: the size buttons | All sizes, then small to large | As on the adding page. | C24 |
| K19 |  | Library sorted by Size | Small to large | Sizes. | G4 |
| K20 |  | The sample settlements (Home, Forge, Library) | Village, town, city | Sizes, small to large; each card says its size. | G15, F30 |
| K21 |  | Gallery filters: Size, Magic, Prosperity | Small to large, low to high | Steps of a scale. | G35, G37, G39 |
| K22 |  | Share: who may see it; snapshot or live | Public, by link, stop; Snapshot, Live | From wide to none; the starting choice first. | G60, G61 |
| K23 |  | Support: how urgent | Low to urgent | Steps of a scale. | R13 |
| K24 |  | Account: the AI model | The starting choice, then by strength | The ladder of models. | R16 |
| K25 |  | Credit packs | Small to large | Prices. | R19 |
| K26 |  | Staff: states of a ticket; spans of time | New to closed; short to long | Steps, and lengths of time. | R28, R31 |
| K27 |  | Plans, on Pricing and on Home | Small to large | Prices. | R32, R42 |
| K28 |  | Home: the sizes | Thorpe to Metropolis | Sizes. | R38 |
| K29 |  | Refund steps; the questions of the letter to the Hall | First to last | The steps of a task. | R55, R58 |

### Time

| No. | | Page and part | The order | Why | Readers |
|---|---|---|---|---|---|
| K30 |  | The wait while a settlement is forged | As the work is done | Steps as they happen. | F32 |
| K31 |  | Traditions: the changes recorded | The last three, in time | Past events. | P60 |
| K32 |  | History, Founding, and its editing page | Origin, Founded by, Early trial, How it survived | The story as it happened. | L46, L102 |
| K33 |  | History: past events, and the strip of dots | Nearest first; along the age | The years are printed. | L47, L48 |
| K34 |  | Daily life: the saved account | Dawn to night | The hours of a day. | L75 |
| K35 |  | Versions; Chronicle | Newest first | Dates are printed. | L81, L84 |
| K36 |  | Library sorted by Recent | Last saved first | What the maker saved last. | G2 |
| K37 | * | Library: the campaign folders | Newest made first | What the maker made last. No date is printed on a folder, so A to Z would be as fair. | G8 |
| K38 |  | Import notes: the rows to look over | As the notes tell it | The order in which the table told it. | G21 |
| K39 |  | Gallery comments; reports to the staff | Most liked, then newest; replies oldest first; reports open first, then latest | Likes and time. | G54, G59, G58 |
| K40 |  | Tickets, messages, purchases | Newest first; inside a ticket oldest first | Time. | R14, R21 |
| K41 |  | Home: the sample chronicle and its cards | In time | The weeks are printed. | R40 |
| K42 |  | Founders' roll; the First Hundred | Earliest first | The order of joining, and the place in it is numbered. | R51, R57 |
| K43 |  | Print, History: past events | Nearest first | As the page. | R73 |

### Strength, share, best match, worst first

| No. | | Page and part | The order | Why | Readers |
|---|---|---|---|---|---|
| K44 |  | Forge, Your choices: "Led by" | Strongest first | What leads is named first. | F28 |
| K45 |  | Overview and Crisis: the crises a settlement has | Worst first | The gravest is the one the place is living through. | P2, P45 |
| K46 |  | Power: The seat | Whoever holds it, then the contenders A to Z | The mark says who holds it. | P7 |
| K47 | * | Power: "Institutions behind this power" | The firmest tie first, houses A to Z | A ladder of how sure the tie is; the page does not name the steps. | P8 |
| K48 |  | Power: The powers | Largest share first, equal shares A to Z | The share is printed. | P9 |
| K49 |  | Power and NPCs: first, second, third | By rank | The rank is printed. | P11, P13, P17, P20 |
| K50 |  | Faith: the creeds; what a creed is known for | Largest following first; strongest trait first | The share and the strength are printed. | P52, P54 |
| K51 |  | Economics and print: Income sources | Largest share first | The share is printed. (The siege is another matter: see NOT TOLD.) | L1, R62 |
| K52 | * | Foundations: the sixteen conditions | Worst first, equal marks A to Z | The mark is printed on each; A to Z would be easier to look one up in. | L63 |
| K53 |  | Versions: the flags | Failed, then to be looked at | Worst first. | L82 |
| K54 |  | Rumours, editing: the lines offered | Best match first | A search. | A37, L60 |
| K55 |  | Every search: inside a settlement, the Compendium, the command box | Best match first | A search. | L100, L101, C2, C61, R4 |
| K56 |  | Library sorted by Needs attention | Worst first | The mark is printed. | G5 |
| K57 |  | Importing: what to do with a settlement | The prompt, the matches best first, the ways out last | Best match. | G24 |
| K58 |  | Importing: the warnings on a row | The one that blocks first | Worst first. | G26 |
| K59 |  | The Gallery's shelves, a maker's page, the strip on Home | Best match, most liked, or as the staff chose | The sort chosen is printed over the shelf. | G43, G45, R41 |
| K60 |  | Gallery: Readers say | Most picked first | The count is printed. | G52 |
| K61 |  | Account: AI use | Largest first; days in time | The figures are printed. | R20 |
| K62 |  | Print, Power | Largest share first | As the page. | R68 |
| K63 | * | Print: the quick list of NPCs, and the leading NPCs | Most influence first, equal influence A to Z | The influence is printed on each row; the page itself groups people by power, A to Z. | R71 |

### A fixed order of the site, or of a task

| No. | | Page and part | The order | Why | Readers |
|---|---|---|---|---|---|
| K64 |  | What changes: the four parts | Added, Changed, Removed, Left as it was | What came, what altered, what went, what stayed. | A8 |
| K65 |  | Adding pages: warnings and reasons | The most binding first | Sentences of different kinds, each a rule. | A9, A15 |
| K66 |  | A person's page: its sections | Name, Affiliation, Role, then the traits | The owner's order of 2026-12-20. | A22 |
| K67 |  | Adding a trade good: Jump to | Exports, Imports | The two sides, and A to Z at once. | A21 |
| K68 |  | The three lines under each sample | As the sentence above them tells it | Written as one piece. | F31 |
| K69 |  | Actions, on a new settlement and in the bookmark | Save, Share, Buy, Export and the like | The next thing to do stands first. | F34, L98, L99 |
| K70 |  | A person's card: Wants, Disposition, traits | The lines of the card | Each has its own label. | P23 |
| K71 |  | An institution: Connections | The one who stands for it, then those the maker added | The face stands apart; what was added last stands last. | P40 |
| K72 |  | Crisis: What the players see first | First seen first | The heading says it. | P49 |
| K73 |  | The bookmark: its groups, pages and Jump to; the same on Home and in the Guide | Summary, Systems, World, Notes, and the pages in each | The settlement's pages keep the order the owner gave them. | F33, L91, L92, L93, L94, L95, L96, L97, R39, R45 |
| K74 |  | Rumours in a campaign: the two columns | This settlement, then the wider realm | What is near first. | L56 |
| K75 |  | Outlook, the staff's checks; Notes | As the checks ran; two fixed parts | A log; and no list. | L71, L83 |
| K76 |  | Chronicle: where a line belongs | Settlement, power, person | From the wide to the narrow. | L85 |
| K77 |  | Compendium, Operations: the classes | All, Canon, Macro, Mechanical | A to Z already (a hidden page). | C49 |
| K78 |  | Library: All, Saved, Canon | As it is | The switch leaves by row 787, so nothing is to do. | G6 |
| K79 |  | Import notes: How much | Small to great | Steps of a scale. | G19 |
| K80 |  | Importing: the nine counts | Made, used, added, removed, moved, left out | The steps of the change. | G27 |
| K81 |  | Comments: Top, Newest; Export: PDF, Foundry module | The starting choice first | It is the one already chosen. | G53, G80 |
| K82 |  | Sharing: Choose what's hidden, the sections and the rows | The order of the settlement's own pages and cards | The eye goes from the page to the list. | G62, G63 |
| K83 | * | The header, the phone's bar, and the Guide's list of pages | Make, keep, run, look up, browse, learn | The owner ruled one order for the painted arrows; it is not A to Z. | R1, R44 |
| K84 |  | A seat handed on: what to do with the payment | The starting choice first | It is the one already chosen. | R24 |
| K85 |  | Guide, About, Terms and Privacy: their parts | As they are read | Texts read from top to bottom. | R43, R50, R53 |
| K86 |  | Guide: the Compendium's pages | As the Compendium prints them | It follows the Compendium when that changes. | R48 |
| K87 |  | Print: the chapters | 01 to 21 | They are numbered. | R76 |
| K88 |  | Account: your recovery questions | First, second | As the person set them. | R11 |
| K89 |  | Account: the look of the PDF, the side of the bookmark | As they are | A to Z already; left and right are a pair. | R18 |

### Whole sentences, read through

| No. | | Page and part | The order | Why | Readers |
|---|---|---|---|---|---|
| K90 | * | Overview: the tensions; What the facts leave out | As the record tells them, the contradictions first | They are read down like a paragraph; a sentence has no name to look up. This star stands for every such list below. | P3, P5 |
| K91 |  | A neighbour's tensions; What this faith touches; Gaps and opportunities; Lasting effects; Suggested fixes; the day's lines; what a god does to magic | As the record or the writer tells them | The same. | P28, P56, L29, L50, L70, L74, L80 |
| K92 |  | Why a chain does not work; where a rumour is wrong | As the record tells them | One running sentence. | L17, L59 |
| K93 | * | Plot hooks: the hooks under one name | As they were gathered, the weightiest first | Sentences under a name that is itself A to Z. | L53 |
| K94 | * | Guidance: the lines in each group, and What sets it apart | As the narration wrote them | The narrator's own order. | L88 |
| K95 | * | Rumours, on the page and where they are edited | As the settlement tells them, the maker's own last | A rumour is a sentence and has no name; and on the editing page a line sorted by its words would jump while it is typed. Two readers wanted A to Z by the first word. On a page shared with players the maker's own rumours stand last as well, which could tell a player who knows it which ones the maker wrote; the truth of a rumour is never printed there. Sorting that one page A to Z by the line would close it. | L54, L55, A36 |
| K96 | * | The questions and answers on Account and on Pricing | As they are written | An answer leans on the one before it; A to Z would file them under How, Is, What. | R15, R35 |
| K97 |  | What a plan holds, in sentences | As they are written | The main thing first. | R37 |
| K98 |  | Terms and Privacy: the lists with dots | As they are written | Owned by the new texts of those pages; law keeps its numbering and order. | R54 |

### Already A to Z, nothing to do

| No. | | Page and part | The order | Why | Readers |
|---|---|---|---|---|---|
| K99 |  | Adding pages: the names chosen | A to Z by the name printed | By the helper. (If only the last one pressed is explained, the list goes.) | A6 |
| K100 |  | The powers: renaming them, and the sliders of who backs them | A to Z by the name printed | From the saved settlement, so a line never moves. | A33, P66, A35 |
| K101 |  | Rumours, editing: who is named | The empty choice first, then A to Z | Already the rule, by the one helper. | A38, L61 |
| K102 |  | Forge: the groups of institutions, and the names in each | A to Z | Already; only swap localeCompare for compareNames while there. | F21, F22 |
| K103 |  | Power: The web, Who answers to whom, The fronts, Borrowed strength | A to Z | Already the rule, by the one helper. | P12, P14, P15, P16 |
| K104 |  | NPCs: the groups by power and the people in them; Standing on a card | A to Z, those outside the powers last | The owner's order of 2026-12-12. | P18, P21 |
| K105 |  | Institutions: the groups, the houses, the fabric of the place, Backs | A to Z, the place itself last | Already the rule, by the one helper. Its heading must print Defence. | P36, P37, P38, P41 |
| K106 |  | Services: the kinds, and those a place this size does not offer | A to Z | Already the rule, by the one helper. | P42, P44 |
| K107 |  | Economics: Also earned, Needed and not brought in, Trade with neighbours, the supply chains in their groups, the criminal chains, the maker's own chains | A to Z | Already the rule, by the one helper. The chains stay in their eleven needs: they are chains, not goods. | L2, L6, L7, L10, L14, L15 |
| K108 | * | Economics, Trade profile: Exports, Imports, Produced locally | One flat list each, A to Z | About a dozen names, seen at one glance. The same six kinds of goods could stand over them. The sort is the page's own: the cover of the print names the first of the STORED list as the chief export, so that list stays. | L3, L4, L5 |
| K109 |  | Economics in a campaign: the two price lists | Exports, Imports | A to Z under the names of row 582. | L18 |
| K110 |  | Resources: what the land offers, the cards in a stage, the nearby grounds, Export potential, Terrain effects | A to Z | Already the rule, by the one helper. | L21, L23, L28, L30, L31 |
| K111 |  | The editing page: the two letters | Lora, Nunito | A to Z, and the first is the starting choice. | L103 |
| K112 |  | Compendium, Gods: what a god is made of | Alignment, Law, Rank, Temperament | A to Z. | C29 |
| K113 |  | The account menu; the ways to sign in; the examples of what credits buy | A to Z | Already. | R6, R8, R36 |

### Found after the first count

| No. | | Page and part | The order | Why | Readers |
|---|---|---|---|---|---|
| K123 |  | The card of what changed: its parts; the daily-life shifts; the closing lines | Direct, ripple, capacity, then what was kept and what is new; the hours of a day; as worked out | From cause to effect; time; a text read through. | none |
| K124 |  | Account, the AI keys: the two kinds of task; the limits | Analyst answers, Briefs; day, week, cost, warning | A to Z already; the lines of a form. | none |
| K125 |  | A settlement's page, changes that wait | As the maker made them | What the maker did, in time. | none |
| K126 |  | The offer to a visitor: the plans | Small to large | Prices. | none |
| K127 |  | Notices about comments | Newest first | Time. | none |
| K128 |  | Faith: what a god gives and takes | The boon, then the bane | Two fixed lines, and what helps stands before what harms. | none |
| K129 |  | Print, Economics: the drawn flow of a chain | Ground, houses, goods between arrows | Steps, as K13; the houses there must not be sorted as in row 216. | none |


### Behind closed doors

| No. | | Page and part | The order | Why | Readers |
|---|---|---|---|---|---|
| K114 |  | Rumours in a campaign: the news; the road it took | Latest first; from where it began | Time, and a road. | L57, L58 |
| K115 |  | Shared maps and campaigns: shelves, what to share, Chronicle, Pantheon, the three words of the rules | Newest first; the map, then its campaign; time; strength; as the rules ask them | Time, size and strength. | G44, G67, G70, G71, G73 |
| K116 |  | The map and the rules: Advance by, the presets, the state of a change, the rings of travel, how far and how strongly | Short to long, low to high, near to far, first to last | Steps of a scale. The Compendium lists the seven presets A to Z; the Realm offers a few of them as a scale. | G85, G86, G95, G97, G102, G106 |
| K117 |  | The Realm: gods, treaties, proposals, news, war | Strength, or time | About thirty small lists, not each opened: see NOT TOLD. | G107 |
| K118 |  | Custom content: weight, need, severity, reach, sizes, landmark | By their steps, the starting choice first | Steps of a scale. | C72, C73, C74, C75, C76, C78 |
| K119 |  | Custom content: the rank of a god | Major, Minor, Cult | Steps of a scale; the Compendium prints them the other way. | C83 |
| K120 |  | Custom content: scene, material, sign | A to Z | Already. | C77, C79, C80 |
| K121 |  | Custom content: the fields, the names picked, What this deity does | The steps of the form; as picked | A form; and what the maker did. | C87, C88, C95 |
| K122 |  | Custom content: earlier versions | Newest first | Time. | C97, C98 |
| K130 |  | War in a campaign; the screens for a night of play | Not opened line by line | Closed, or switched off (WarTab.jsx, TonightSheet.jsx, TableView.jsx, SessionMode.jsx): look when they open. | none |
| K131 |  | The old form for a person's facets on the NPCs card | As its tables stand | NpcLifecycleControls.jsx draws nothing where the person's own page stands, which is everywhere the adding pages are open. | none |

## CLOSED DOORS

- The doors are in src/lib/underDevelopment.js. 66 of the lists that change are drawn by nobody until one opens; Parts 34, 35, 36 and 38 of WHAT CHANGES hold them.
- The Realm: the map, its layers and rules, the campaign blocks on a settlement's page, steadings and travellers. Build with the Realm.
- Custom content: its page, its form, a patron deity on the Forge. Build before the door opens: the box of built-in things is cut at sixty names in no order.
- Sharing maps, sharing campaigns: the Gallery's other two tabs, a shared campaign's page. HELD work, read by the reader of sharing.
- The Compendium's Operations page is hidden on the open site; its order is cheap to set with the others.
- The Gallery's box "Importable" and the Library's neighbour and war filters come back with Import and with the Realm: they fall in place A to Z.

## NOT TOLD

- Whether the owner will keep the six kinds of goods on the adding page or the eleven needs of row 423. I settled for the six; to go back, only the table of kinds changes.
- Whether "&" leaves the headings too ("Armed forces & fortifications", "Crime & public order", "Law & order", "Temples & orders" and their like). I changed only the names of groups and of things in lists.
- Two approved-in-form orders of the Compendium (U18-r039, the parts of Powers; U18-r047, the parts of Magic and religion) follow a thought the page does not show. I put them A to Z, what is under development last; those two rows were judged but not yet sent.
- The Compendium's scales do not all run one way: prosperity from poor to rich, food security from safe to famine. Each reads well alone; nobody has ruled on one direction.
- The owner's word on the underground economy in a siege is work on the economy itself and not on the order of a list, so no row here answers it. As he said it: it should not be dominated by the smuggling; smuggling into and out of a besieged settlement does happen; and taken more broadly, the underground market in a cornered market has more room to grow, with more corruption to be expected. Income sources stay by share and will show it once the economy is changed.
- About thirty small lists of the Realm (treaties, news, war, pulse) and five of the staff's panels (Operational Health, Sim Tuning, Pricing Resync, Users, Client Errors) were not opened by anyone.
- The pages were read in the code, not looked at in a browser; the adversary ran the order over the printed names of the institutions, the goods, the crises and most Compendium lists, and nothing else. No test suite was run for this table by anyone.
- Whether each test marked "run" pins an order after all: where no reader named a test, the table says so, and the builder greps the printed words first.
- A desert city printed two cards named "Glass sand", and one bank stands under two names in two groups of chains ("Letters of Credit & Finance", "Banking & Finance"): faults of the data, not of order.
- What the adding pages will look like in the end (the names alone, or each name with its lines) was still being tried; the order here holds for both.

- "Ale house" and "Alehouse" stand side by side in Economy once it is A to Z, and "Burial ground", "Burial grounds" and "Burial grounds and charnel house" in Religious: near doubles in the catalogue that the old order hid. A fault of the data, not of order.
- Files that no page of the site reaches (old tabs, samples, the event composer and their like, about twenty) hold lists too; they were left out, and nothing need be done to them.
- Whether the staff's reader and analyst panels and the card editors under src/components/edit can be opened by anyone today: no way in was found, but not every road was walked.

## WHAT I CHANGED IN THE JUDGE'S TABLE

I am the adversary. I searched every place under src/components and src/pdf where a list is drawn (2,058 lines in 448 files), read those in the files no one had named (but not the map's, the staff's and the closed ones line by line), and then searched the files behind each change for anything that goes by the place of a thing. Rows not named here stand as the judge wrote them, but for the new column.

**Lists he missed (42).** Rows 209 to 219 (30 lists that change, three of them behind a closed door) and K123 to K131 (12 that stay). The two that the public sees on the site itself are the card of what changed (209) and the page of one institution (210); most of the rest are printed chapters whose page had a row and whose print had none.

**What would have broken, and now says so.**

- 17: the notes under a person's secrets and manners are paired with the lines by place in folds3; a plain sort puts wrong stakes under a secret. Only over lane/new-words-5, or pair first.
- 16, 17, 18: the dice draw by place over the lister's own list.
- 3, 5: the try-out patch sorts the search results A to Z and loses the best match.
- 36, 58, 83: something is said once "under the first"; the sort must come before (36, 58) or after (83).
- 64, 177: a line and its word are paired by place.
- 70: a box that opens on the first name; the order must be the box's own list.
- 82: the table of the hooks' pages has a fallback by place; sort what comes out.
- 136, 152, 185: the arrow keys walk the list in memory.
- 167, 170: the cover and the headlines of the print take the FIRST export and the FIRST issue; sort in the chapter.
- 167, 174, 214, 216: marks, records and voices paired by place in print and in the module.
- 172: the hooks are numbered in print and quoted by number in Tonight.
- 189: one box on the map opens on the first id.

**Where the judge's order was wrong.**

- 17: the chosen line no longer first, but in its place (it would jump under the mouse, and the lane that is built does not do it); 16 says the same of what is built.
- 35: by the word printed; Overview prints a low quarrel as Moderate.
- 106: the examples were not in the list; the eight true words are given.
- 70: no prompt stands in that box. 152: no saved settlements stand in that list.
- 134 and 196: a maker's own tags are cut first and sorted after, so that the tag he put first is still the one on the card.
- 1: the bookmark's mark takes the printed word, or it says Defense beside a heading that says Defence.
- 8: not on the page of who backs a house, which row 19 orders.

**Goods I moved** (nothing was missing or twice; every kind agrees with the Forge's own table). Camel leather from Manufactured to Raw materials, where the Forge has Tanned leather. Fish oil from Processed food to Raw materials: it is for lamps. The salts (five among the exports, six among the imports) from Processed food to Raw materials, beside Mineral salts: Rock salt is no processed food. Contraband goods from Services to Luxury: a Dungeon Master who wants a crate of it looks for a thing. The salts are the easiest to put back.

**What reads as it will print.** The first six of every group of institutions, run over the catalogue:

- Adventuring: Adventurers' charter hall, Dungeon delving supply district, Hired blades, Hireling hall, Multiple adventurers' guilds, Sage's quarter.
- Crafts: Access to external mill, Alchemist quarter, Alchemist shop, Apothecary, Apothecary (established), Apothecary district.
- Criminal: Assassins' guild, Bandit affiliate, Black market, Black market bazaar, Contract killer, Fence (word of mouth).
- Defence: Barracks, Citadel, Citizen militia, City walls and gates, Free company hall, Garrison.
- Economy: Ale house, Alehouse, Annual fair, Assay office, Auction house, Banking district.
- Entertainment: Bardic college, Brothel, Brothel (red light district), Charlatan fortune tellers, Colosseum/arena, Fighting pits.
- Exotic: Airship docking (high magic), Dragon resident, Dream parlours (high magic), Golem workforce, Message network (high magic), Planar traders.
- Government: City administration, City-state government, Democratic assembly, Guild consortium, Guild governance, Head-of-household consensus.
- Infrastructure: Advanced water infrastructure, Aqueduct or water system, City hall, Courthouse, Dwellings (1-8), Dwellings (5-25).
- Magic: Academy of magic, Enchanter's shop, Healer (divine, 1st level), Hedge wizard, Mages' district, Mages' guild.
- Religious: Access to a house of worship, Almshouse, Burial ground, Burial grounds, Burial grounds and charnel house, Cemetery network.

No name sorts under an article or a number, the ranges of dwellings run by value, and no group holds one thing alone but Neutral and Civic among the archetypes. The crises begin Beast and raider threat, Disease outbreak, Famine, Indebted to outside power, Infiltrated, Insurgency. I found no list that reads worse for its reader; the closest is Systems Health (34), which loses Prosperity from its head.

**What I did not check.** "Nothing" in the new column rests on that search and, for the pages of a settlement and the adding pages, on reading; no order was run in a browser. The rows behind closed doors were searched and not read whole. The kept lists were not gone over again, but for K17, K43, K95 and K108. The tests named were not run.
