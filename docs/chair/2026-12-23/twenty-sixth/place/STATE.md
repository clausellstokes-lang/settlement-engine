# PLACE: Change settlement, Change resources

## REPORT
- Done: parts A, B, C and D, on this lane; nothing is left.
- "Change settlement" (Overview) and "Change resources" (Resources) stand, built like the change pages that stand, worked through the one door in the browser and on the server.
- Changed back to its first place, a settlement is the one it was, letter for letter. A birth is untouched: 240 forged at the cut and now are the same.
- The spies' number has not moved (tests/property/espionageRiderDormancyFence, run once at the end, 9 passed).
- Gates green: typecheck:ratchet, typecheck:domain:strict, lint. The first load: 170 bytes more; it stood over its budget at the cut.
- The standing tests by name: every red left is red at the cut too, or red by the age of the bundles alone (FOR THE CHAIR). The five files of tests/security that read the pages are green.
- Forty settlements printed before and after, eleven pairs read; what was untrue is cured.
- At the join: `npm run build:edge-shared`, then e2e/change-settlement.spec.js and the engine function's cases, green here on built bundles.
- For the chair's eye: FOR STRIKING (two), the words beyond the order, a port on dry land under CHOICES.

## WHERE EACH THING STANDS
- The two kinds: src/domain/townEdit/placeChange.js (`change-place`, `change-resource`), through the one door. Lists, limits, what goes together: placeFit.js.
- The settings written as a birth writes them, the resources kept or taken: placeSettings.js. "Abundant": `config.resourceEdits.abundant`, read by placeFit.js :: resourceStateOf; it outlives every later working.
- Changed back: firstPlace.js. The first change lays the way back in `_config.placeWas`; back at the first place the record is the first one, letter for letter.
- The table of routes by land has one home, src/data/worldFactOptions.js :: TERRAIN_ROUTE_POOLS; steps/resolveConfig.js draws from it, the red is read from it.
- The server: op `townChange` asks `placeChangeFault` of the change before the account is read (400 `invalid_change` with the code). No new road round the rates or the time.
- A birth is untouched: 240 settlements of every size, land, route and threat, forged at the cut and now, are letter for letter the same.
- Proof: tests/domain/townEdit/placeChange1 to 3, placeThereAndBack, placeFit, placeWords; tests/build/engineTownChange (ten kinds, the refusals).

- The pages: src/components/townPages/TownPlacePage.jsx and TownResourcesPage.jsx, on the family's frame, key line, names, column, Save and Cancel (ChangeFrame.jsx, useChangePage.js). tests/ui/townPlacePage, townResourcesPage.
- "Change settlement" is one choice laid anew at each press (useChosenSteps.js): what is told is what Save writes. The new name goes its own standing road in the same press (placeSave.js): one "Undo", one line of the Chronicle.
- A browser case: e2e/change-settlement.spec.js (the number of people changed, saved, the new size read on the Overview; a resource set; both after a reload; worked by the server). It is green on a built bundle, so it needs the bundles of the join.
- The client that holds no forge had to know one name more of the forge's entry (lib/localEngine.absent.js); the browser case found it.
- The maker's own words that still say the old place: ownPlaceWords.js, under "Left as it was".
- The Chronicle: the kind "Settlement", the ordered sentences (changeFacts.js, changeLogWords.js; tests/store/changeLogWriter).
- The size on the shelf (the row's own column) follows a changed number of people by a write of its own after the record's (townEditSession.js).
- Usage: `place_changed`, EVENTS_REV 17, codes alone; counted in the daily totals by its name.

## RE-AIMED (rules (a) to (e))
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

## CHOICES
- A typed population ends at 1,000,000, where the forge's own roll ends; Create's field has no upper limit.
- A port has its water on any land, by the site's own rule (domain/facts/water.js), at a birth too: a port in a desert has its harbour, and no line says that there is none.
- Any other change made between a change of place and the way back: the settings are given back and the rest is worked anew; what the other change did stays.

- The Resources page and the PDF print every resource not depleted as "Abundant". Once a maker has set one to "Abundant", those they named stand there and the rest under "Also nearby" (domain/display/resourcesSaid.js); a settlement with no such word prints as before.
- The part "Resources" of "Change settlement" and its two choices stand with the terrain alone; a new route keeps the resources.

## FOR THE CHAIR
- TO BE BUILT AT THE JOIN: the edge bundles (`npm run build:edge-shared`). Until then red by their age alone: tests/edgeFunctions/analyticsEventsBundle.freshness (2), edgeSharedBundleReproducibility (engineBundle, aiGroundingBundle, aiCharterBundle, aiOutputSchemaBundle), and the cases of the engine function that work my two kinds from the committed bundle.
- RED AT THE LANE'S CUT AND NOW, THE SAME, not mine: tests/ui/townChangingPage (1), townPowersFreshRow (3), townPowersCanonElsewhere (1), dossierWordsHold (1); tests/domain/close7FoodFact (2), close7Mirror (2), dailyLifeOffice (2), supplyStoryLaw (2), rumors/rumourNames (1), seat/rulerBornChosenSent (1), townEdit/addPersonOverlay (1), townEdit/rulerChoose (1), townEdit/setQuarrel (1); tests/store/pairSave (1); tests/property/dmLayerGoldenIsolation A7 (1); negativeAssertionAnchor (2), generationForkRegistry A2, editDeclarations A8, siteCoherenceRatchet C1, writerReach (10), nine in the files that read spatialGenerator.js and structuralValidator.js, troubleHooksPools arm 1c, dailyLifeOutsiderUnspokenRecent (1); tests/generators/coherenceAgreeCures (1); tests/components/bar3LabelWords3 (1); tests/lint/heldKeyWriterCensus A3 (1); tests/build/domainGeneratorsBoundary (2), vendorPdfLazy (the row of facts/houseInputAtHand.js; with a build the sizes, below).
- THE FIRST LOAD: 1,303,476 bytes at the cut, 1,303,646 now (170 more; gzip 51 more, Brotli 86 more). The cut stands over its budget of 1,175,492 already. The pages' code is in the lazy part.
- PRIVACY: `place_changed` holds `parts` (name, population, terrain, route, threat, resources), `size`, `terrain`, `route`, `threat`, and `added`, `removed`, `abundant`, `depleted` (resources by their keys). Never the name, never the number of people.
- The developer page's daily totals count `place_changed` by its name; a breakdown by its fields needs a migration (usage totals, 262), which is not mine.
- WORDS beyond the order: "Not normally forged on a road / at a port / ..." for each land and each route (after "Not normally forged in a desert."); "Enter a number from 10 to 1,000,000."; the lines for `bad_place`, `bad_resource`, `nothing_changed` (copy/townPages.js), which the pages never lead to; "Trade goods" as a label.
- Institutions stand by order. Docks in a town made dry still say what docks do, sell what docks sell, and their holders speak of ships.
- A government's name that says a size ("Town Council" in a city) stands with its seat.
- "Trade by road, gate and water has stopped" is the siege's one line in every settlement, with water or without; not touched.
- Create's forced goods and services are kept by size, so they do not follow a new size.
- The way back weighs 10 to 109 KB in the saved record while a change of place stands.

## LEFT, AND WHY
- Nothing.

## RESUME PLAN
- None: the lane is at its end.
