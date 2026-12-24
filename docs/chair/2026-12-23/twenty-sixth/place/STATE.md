# PLACE: Change settlement, Change resources

## REPORT
- PLACE ENDS 2 (the chair, 07:20 UTC): all four are laid. One line a kind under "Also added" and "Also removed"; the rows of "Change settlement" follow the page; the small pair has air and nothing jumps; the 33 descriptions stand letter for letter.
- Readers of `desc`: two pages print it; no record and no draw reads it. One reader parses words (resourceTaxonomy.js), and no catalogue description ever reaches it, so I did not stop (list below).
- 240 settlements forged with the old words and with the new are the same; the spies' number has not moved (9 passed).
- Green: typecheck:ratchet, typecheck:domain:strict, lint, the page tests. Every red left is red at the cut too, or by a register's row named below.
- At the join: thirteen new sentences of the resources stand undeclared in the registers of presumed things (FOR THE CHAIR); the bundles, as before.
- Before that: the seat order, the owner's order 126 and the messages of 04:59 and 05:18 UTC, all done; `npm run build:edge-shared`, then e2e/change-settlement.spec.js (2 cases) and tests/build/engineTownChange.
- First load: 310 bytes over the cut at the last end; no page's code is in it. "A thorpe" stands where the chair wrote "A thorp".

## WHERE EACH THING STANDS
- The two kinds: src/domain/townEdit/placeChange.js (`change-place`, `change-resource`), through the one door. Lists, limits, what goes together: placeFit.js.
- The settings written as a birth writes them, the resources kept or taken: placeSettings.js, at the size that was pressed. "Abundant": `config.resourceEdits.abundant`, read by placeFit.js :: resourceStateOf; it outlives every later working.
- Changed back: firstPlace.js. The first change lays the way back in `_config.placeWas`; back at the first place the record is the first one, letter for letter.
- The table of routes by land has one home, src/data/worldFactOptions.js :: TERRAIN_ROUTE_POOLS; steps/resolveConfig.js draws from it, the red is read from it.
- The server: op `townChange` asks `placeChangeFault` of the change before the account is read (400 `invalid_change` with the code). No new road round the rates or the time.
- A birth is untouched: 240 settlements of every size, land, route and threat, forged at the cut and now, are letter for letter the same.
- Proof: tests/domain/townEdit/placeChange1 to 3, placeThereAndBack, placeFit, placeWords; tests/build/engineTownChange (ten kinds, the refusals).

- The pages: src/components/townPages/TownPlacePage.jsx and TownResourcesPage.jsx, on the family's frame, key line, names, column, Save and Cancel (ChangeFrame.jsx, useChangePage.js). tests/ui/townPlacePage, townResourcesPage.
- "Change settlement" is one choice laid anew at each press (useChosenSteps.js): what is told is what Save writes. The new name goes its own standing road in the same press (placeSave.js): one "Undo", one line of the Chronicle.
- A browser case: e2e/change-settlement.spec.js (a size pressed, its people typed, saved, the new size read on the Overview; a resource set; both after a reload; worked by the server). It is green on a built bundle, so it needs the bundles of the join.
- The client that holds no forge had to know one name more of the forge's entry (lib/localEngine.absent.js); the browser case found it.
- The maker's own words that still say the old place: ownPlaceWords.js, under "Left as it was".
- The Chronicle: the kind "Settlement", the ordered sentences (changeFacts.js, changeLogWords.js; tests/store/changeLogWriter).
- The size on the shelf (the row's own column) follows a changed number of people by a write of its own after the record's (townEditSession.js).
- Usage: `place_changed`, EVENTS_REV 17, codes alone; counted in the daily totals by its name.

### The sizes, the grey and the telling (orders of 04:59 and 05:18 UTC)
- The bounds of a size: placeFit.js :: peopleOfSize, read from the forge's own table; the sentence: copy/townPages.js :: peopleOfSizeLine. The roll: src/lib/formPeople.js, a chance of the page's own; no draw in the engine.
- Refusals: a size outside the six `bad_place`; a number without its size, or outside its bounds, `bad_population`. The settlement's own size with its own number is always sound.
- Nothing on this road asks popToTier any more: placeSettings.js, placeSave.js, the page, the Chronicle, `place_changed`.
- The Chronicle: "Changed the size from Town to City and the population from 1,924 to 9,000."
- The grey: `data-blot-had` on the button, one rule in styles/blot.css (outside the hover block); `had` on Names and on the small pair (AddingNames.jsx). In a set of one choice both keep the calm outline, so nothing jumps.
- What each size, land, route and threat tells: src/components/townPages/placeReadings.js, read from the Compendium after the page has opened, a chunk of its own.
- "Left as it was" on the two pages: heldNames.js :: stillAtHand (the goods made, sold, bought, and what the work asks from outside).
- Every name tells: tests/ui/changePagesEveryNameTells (six pages, a town and a village). The inks read in the browser: e2e/change-settlement.spec.js, second case.

### The four small things (07:20 UTC)
- The words of a kind: copy/townPages.js :: kindSaid ("Export: Fish oil", "Exports: Cargo barges, Fish oil"); the lines: kindLines. The order names, powers, exports, imports, A to Z in each: changeSummary.js. Drawn by WhatChanges.jsx, on a person's own page by TownPersonPage.jsx, in the Chronicle by ChangeLogTab.jsx.
- `told.added` and `told.removed` stay flat lists, so whoever reads them reads on. `powerLine` is gone.
- The rows Name, Size, Population, Terrain, Trade route, Regional threat: TownPlacePage.jsx.
- The pair: townPages.css (`.tp-names__pair`, `.tp-states`). One outline and one reach for plain, hovered, black and grey; measured in the browser at 1280, looked at there and at 820: no box and no ink moves at a press.
- WHO READS `desc` OF src/data/resourceData.js:
  - printed: Create's list of resources (ConfigurationPanel) and "Change resources" (TownResourcesPage);
  - copied with its row and read by nobody there: terrainHelpers.js :: getCompatibleResources, lib/customRegistry.js :: enumeratePrebuiltResources;
  - parsed: domain/worldPulse/resourceTaxonomy.js :: textFor. All 33 resources are answered by resourceSemantics.js before the patterns are asked. A trap on every `desc`, over 8 spellings of each name, was read 0 times; the answers are the same with the old words and the new;
  - not at all: the Compendium's data. The server bundles hold it by import alone.

## RE-AIMED (rules (a) to (e))
- 07:20 UTC, ordered words: tests/ui/townPagesChanged.test.jsx ("Power: War Council" now after "Under siege", and three new cases: one and many of a kind, the order, the column's lines); tests/domain/townEdit/rulerListsThePowers.test.js (`powerLine` to `kindSaid`, the words the same); tests/ui/changeLogTab.test.jsx (one new case); tests/ui/townPlacePage.test.jsx (the rows' order, new).
- By their own scripts (`--shrink`): presumedThings.register.json (4 rows out), presumedThings.widened.register.json (9 rows out), presumptionClasses.register.json (6 rows out, ceiling 2172 to 2166). All are the old descriptions' own rows, but two of the old line of structuralValidator.js, which I had changed before.
- docs/census/declarations/resourceData.RESOURCE_DATA.json: the 33 texts, cut at 90 signs as they were; six notes that quote the old words quote the new. What each line needs and excludes is as it was.
- tests/build/engineTownChange.test.js: 32 runs to 40, eight kinds to ten: my two kinds.
- tests/domain/townEdit/bookOfWorkings.test.js: the title's count of kinds.
- tests/store/changeLogWriter.test.jsx, tests/domain/townEdit/oneStepOfEach.js: rows for my two kinds; tests/helpers/townChangeRuns.js the same.
- tests/store/updateSavedSettlementAllowlist.test.js: 'tier' joins the row's writable columns, for the shelf.
- tests/ui/townPagesAddingActions.test.jsx, e2e/town-adding-actions.spec.js: two pages more hold an action; "a page with no adding action" is Foundations, it was the Overview, which holds "Change settlement" now.
- tests/ui/changeLogTab.test.jsx: "Settlement" in the row of kinds, last but one.
- tests/store/renameSurvivesRegeneration.test.js: the callers of the town's rename, two more, both domain/townEdit/firstPlace.js (the way back under the name of then).
- tests/lint/ruinFilterRoster.walker.test.js: 149 to 151, my two files that write the settlement's own rows back, ruined ones too, exempt with their reason.
- tests/domain/display/goodNamesPrinted.test.js: "Change resources" joins the files that print a good's name. src/domain/goods.schema.js: two rows of mine in the list of the catalogue's readers.
- tests/components/referralFunnelTelemetry.test.jsx: the events' revision 16 to 17, twice, and its title.
- For the row of sizes (order 126), a size beside each number: tests/domain/townEdit/placeChange1 to 3, placeThereAndBack (new cases: each size from each other, both ends of each band, one under and one over), placeWords, placeTowns.js, oneStepOfEach.js; tests/helpers/townChangeRuns.js; tests/build/engineTownChange.test.js (its refusals); tests/store/changeLogWriter.test.jsx (the ordered sentence with the size as a part); tests/ui/townPlacePage, placePagesSupport.jsx.
- For the column, the grey and the key line (05:18 UTC): tests/ui/townChangingPage, townResourcesPage, townPagesOpenList, townPowersPage, tiePage: "Add", "Remove" and "Changed" gone, the key line's new words, "Nothing else changes.".
- tests/design/blotGrey.test.js: the one new rule beside the hover block.
- tests/lint/entropyRootCensus.walker.test.js: 69 to 70 sites, 11 hits to 12, 8 calls to 9; tests/generators/powerEconomyFreshness.test.js A5: 69 to 70. The cause: lib/formPeople.js. Both stood red at the cut by one (70 against 69) and stand red by that same one now (71 against 70): not mine.
- e2e/change-settlement.spec.js: a size is pressed first, so the server works three changes where it worked two.

## EACH LINE THAT NAMES THE LAND, THE ROAD, THE SIZE, THE NUMBER OR A RESOURCE, AND WHAT BECOMES OF IT
- Told again by the working, by its own key: the arrival scene, why it is here, the layout, the identity line, how it lives with no road, the tensions' pressure line, the goods and the income with their notes, food, supply chains, services, the water and lie of the land, export potential, strategic value, defence and its readings, viability, the powers' figures and their lines, legitimacy, why this government, the prominent tie, the active conditions.
- Read off the finished record at print, so true by itself: the picture and the facts at the top, Daily life, Outlook, threats, rumours, the people's "came by road" and "came by sea", the shared link's description, the PDF, the session sheet, the institutions' descriptions that ask the water or the ground.
- Told at the new size (placeWords.js): "the town's", "this town" in the lines of institutions, people, ties, crises, quarrels, services, powers, tensions.
- Dealt again where the place refuses it: a trouble's hooks ("A boat has come in").
- Made to ask the water: three lines of Daily life that unload boats at the docks; the port as a reason of the government.
- Made to ask the walls: the layout of a city and of a metropolis; the warning of walls with nobody on them.
- Kept: the past; the institutions' own names; what an institution or its holder says of its own trade (a harbour master's ships), for the institution stands; the maker's own words.

## FOR STRIKING (old beside new, all mine)
- Layouts of a city and of a metropolis with no walls (spatialGenerator.js): the same lines without the wall. "Walled port city rising from the harbour" beside "Port city rising from the harbour", and so on.
- structuralValidator.js: ": the walls require someone to man them" is said only where an institution's name says wall.

- "Cargo barges as an export, Fish oil as an export" beside "Exports: Cargo barges, Fish oil" (the chair's words).
- Under a chosen part where nothing at all is told: "Nothing else changes." also in the frame of a tie's and a conflict's kind.
- On Change powers the key line stands at the head without its end in red (no name there is red), and only where there is a government.
- Spoken for a resource's state: "Abundant: <name>, what it had".

## CHOICES
- Under "Left as it was" a good is still "Fish oil as an export": the order names "Also added" and "Also removed" alone.
- The Chronicle parts the kinds by "; ": "Also added: Mill; Exports: Cargo barges, Fish oil". A line kept before today reads as it did.
- On a person's own page each name keeps its own line, as it stands today; then one line a kind.
- A to Z is the site's own: "The Merchant Bloc" stands under M, so before "Nobility".
- The pair stands 1rem apart, box to box, where two names have 0.5rem: its outline is closer about the word, and at 0.5rem the inks still touched. Under the name it has 0.5rem, not the names' own 0.125rem: the name's black ink reaches that far down.
- "A thorpe has 5 to 30 people.": the size's word as `sizeName` prints it ("Thorpe").
- The bounds turn red once the typing has rested (700 ms) or the field is left, not at each figure on the way.
- The settlement's own size pressed brings its own number back; the size that stands chosen pressed again draws nothing (the die does).
- The kinds of a tie and of a conflict keep the grey, but tell nothing on a hover, and their line "Kinds in red ..." stands as it was: the order names the pages' names.
- "Change powers" shows "What changes" once something is chosen, as before. That page is closed (powersPageOpen.js); looked at in my own browser only.
- A metropolis ends at 1,000,000, where the forge's own roll ends.
- A port has its water on any land, by the site's own rule (domain/facts/water.js), at a birth too: a port in a desert has its harbour, and no line says that there is none.
- Any other change made between a change of place and the way back: the settings are given back and the rest is worked anew; what the other change did stays.

- The Resources page and the PDF print every resource not depleted as "Abundant". Once a maker has set one to "Abundant", those they named stand there and the rest under "Also nearby" (domain/display/resourcesSaid.js); a settlement with no such word prints as before.
- The part "Resources" of "Change settlement" and its two choices stand with the terrain alone; a new route keeps the resources.

## FOR THE CHAIR
- FOR THE JOIN, the registers of presumed things (the doors never add a row, and what a line needs is not mine to declare). Undeclared, in presumedThings.walker: salt_flats, river_mills, foraging_areas, ancient_grove, crossroads_position, iron_deposits, coal_deposits, magical_node, defended_pass, alpine_pasture; in presumptionClasses.walker: hot_springs, oasis_water, ancient_grove, hot_springs_mineral, crossroads_position. The old words of most of them were banked there. Beside them eight lines of mine from before: six layouts without walls (spatialGenerator.js), two of structuralValidator.js. Four more (crisisMovesUnsaid.js three, readyLines/powerOthers.js one) were there at the cut. The same cases are red at the cut.
- TO BE BUILT AT THE JOIN: the edge bundles (`npm run build:edge-shared`). Until then red by their age alone: tests/edgeFunctions/analyticsEventsBundle.freshness (2), edgeSharedBundleReproducibility (engineBundle, aiGroundingBundle, aiCharterBundle, aiOutputSchemaBundle), and the cases of the engine function that work my two kinds from the committed bundle.
- RED AT THE LANE'S CUT AND NOW, THE SAME, not mine: tests/ui/townChangingPage (1), townPowersFreshRow (3), compendiumInstitutionsPage (2), townPowersCanonElsewhere (1), dossierWordsHold (1); tests/domain/close7FoodFact (2), close7Mirror (2), dailyLifeOffice (2), supplyStoryLaw (2), rumors/rumourNames (1), seat/rulerBornChosenSent (1), townEdit/addPersonOverlay (1), townEdit/rulerChoose (1), townEdit/setQuarrel (1); tests/store/pairSave (1); tests/property/dmLayerGoldenIsolation A7 (1); negativeAssertionAnchor (1: guardLineShips, houseAbsorb), generationForkRegistry A2, editDeclarations A8, siteCoherenceRatchet C1, writerReach (10), nine in the files that read spatialGenerator.js and structuralValidator.js, troubleHooksPools arm 1c, dailyLifeOutsiderUnspokenRecent (1); tests/generators/coherenceAgreeCures (1), powerEconomyFreshness (6); tests/design/organicHousesTowns (2), organicPeopleTowns (2); tests/components/sectionSearch (3); tests/lint/observedShapeReaders (6), finalLinesPrintGate ARM 3b (1), partyPlacingLines (1), entropyRootCensus (1); tests/components/bar3LabelWords3 (1); tests/lint/heldKeyWriterCensus A3 (1); tests/build/domainGeneratorsBoundary (2), vendorPdfLazy (the row of facts/houseInputAtHand.js; with a build the sizes, below).
- MORE OF THE SAME, met in the 07:20 UTC run (147 named test files) and red at the cut with the same figures: tests/components/leftChainCards (1); tests/data/colourMarks4h (1); tests/domain/editWorldFactResources (2), worldFactRederive (1), titleKeyDoor127 (1), facts/census2dTables (2), facts/census2eTables (2); tests/generators/tieProseDeclared (1); tests/lint/oneSpelling (2); tests/property/editCorpusRatchet (6), generatorGoldenMaster (1).
- THE FIRST LOAD: 1,303,476 bytes at the cut, 1,303,786 now (310 more). The cut stands over its budget of 1,175,492 already. The pages' code and the Compendium's data are not in it.
- PRIVACY: `place_changed` holds `parts` (name, population, terrain, route, threat, resources), `size`, `terrain`, `route`, `threat`, and `added`, `removed`, `abundant`, `depleted` (resources by their keys). Never the name, never the number of people.
- The developer page's daily totals count `place_changed` by its name; a breakdown by its fields needs a migration (usage totals, 262), which is not mine.
- RULED BY THE CHAIR (04:59, 05:18 UTC): the words below, the million's bound, the layouts without walls and the way back stand. "Abundant" only where it is abundant is laid with the goods, not here. The message of 04:00 UTC is overtaken.
- WORDS beyond the order: "Not normally forged on a road / at a port / ..." for each land and each route (after "Not normally forged in a desert."); the lines for `bad_place` and `bad_population` (one text), `bad_resource`, `nothing_changed` (copy/townPages.js), which the pages never lead to; "Trade goods" as a label.
- Institutions stand by order. Docks in a town made dry still say what docks do, sell what docks sell, and their holders speak of ships.
- A government's name that says a size ("Town Council" in a city) stands with its seat.
- "Trade by road, gate and water has stopped" is the siege's one line in every settlement, with water or without; not touched.
- Create's forced goods and services are kept by size, so they do not follow a new size.
- The way back weighs 10 to 109 KB in the saved record while a change of place stands.

## LEFT, AND WHY
- Nothing.

## RESUME PLAN
- None: the lane is at its end.
