# SPELLING 1: THE MEASURE (S0)

The owner's word of about 17:00 UTC on 2026-12-19: "Do British spelling everywhere". The chair's ruling (the seating
message of SPELLING 1, 17:09 UTC): one spelling, the British one (Oxford forms, the -ize ending kept), in every word a
person reads. Measured on `lane/fixes-2-2026-12-19` at `50766d2305f39dc80220a2dde8e16ba398fc9975` (merge 19).

HOW: a walker over the string literals, templates and JSX text of every `.js`, `.jsx`, `.ts`, `.json` file under
`src/` and `mcp-server/` (comments are never read), matched against THE TABLE (`tests/lint/oneSpelling.table.json`:
671 American forms with their British forms, and 23 words decided by meaning). Each place is sorted by surface and
by kind. Every place, with its line and text: `SPELLING-PLACES.txt` beside this file.

## THE COUNTS (places)

| surface | TO CHANGE | BY MEANING (read one by one; most stay) | STOP (also a key or a matched name) | out of reach |
|---|---|---|---|---|
| the site's own lines (`src/components`, `src/copy`, `src/lib`, `src/store`, ...) | 98 | 109 | 6 | 61 the map (tabled); 81 style or markup inside a string; 104 code names |
| money, legal text, sign-in and consent | 4 | 7 | 0 | 23 code names |
| a settlement's page (`src/data`, `src/domain`, `src/generators`, `src/pdf`, `src/foundry`) | 575 | 481 | 170, and 65 more where one name stands in several files | 178 style, markup or code paths; 572 code names |
| the look's sample pages (`src/components/organic/samples`, not served) | 0 | 0 | 0 | 259 |

BY MEANING: draft (a written draft stays), story (a tale stays; storey for a floor), check (cheque for money alone),
practice (the noun stays; practise the verb), license (licence the noun), program (a computer's program stays),
toward and afterward (kept: not a spelling, FOR STRIKING), meter, tire, curb. Read one by one; on the site's own lines
every by-meaning place but the noun "license" stays.

THE WORDS MOST MET (site's own lines, to change): defense 22, catalog 13, neighbor(s) 24, color 8, judgment 8,
travelers 6, rumor(s) 8, artifact 4, flavor 4. (A settlement's page: defense 152, catalog 47, travelers 43, favor(s)
73, labor 37, judgment(s) 35, specialty 25, behavioral 25, rumor(s) 35, theater(s) 35, neighbor(s)/neighborhood(s) 45.)

## THE STOP: words that are also keys or stored names (none changed until the chair rules)

The site's own lines, 6 places: "Defense", the section's label (`OutputContainer.jsx`:162, `HowToUse.jsx`:372,
`new/SummaryTab.jsx`:147 and 237, `new/dailyLifeLogic.js`:99, `new/tabs/OverviewTab.jsx`:275). The same word is an
institution's stored category, compared as a value in `new/dailyLifeLogic.js`:178,
`domain/coherence/pageCensusFindings.js`:393 and `generators/historyGenerator.js`:130. THE ASK: the label may become
"Defence" while the stored category "Defense" stays; held until the chair rules. (Three more places the walker put
here, "Has neighbors" and "Link a Neighboring Settlement", are matched only by the Guide's own list of controls,
`HowToUse.jsx`:192 and 196, which names the button's words and its file; they change together with their buttons in
(S1) and are not a STOP.) The keys themselves (`defense`, `rumors`, `neighbors` as section keys and routes) are code
names and stay as they are.

A settlement's page, 96 distinct strings (235 places): the catalogue's printed names that a saved town stores and the
forge matches on (institutions such as "Theaters", "Travelers' inn", "Dream parlors (high magic)", "International
trade center", "Traveling hedge wizard"; services such as "Labor hire", "Specialty markets", "Perimeter defense";
goods such as "Advanced weapons and armor", "Fine metalwork and jewelry"), and descriptions used as the keys of their
own variant tables (`cultureProfiles.js`, `institutionDescVariants.js`). Every one, with its places and the key that
matches it:

| string | places | files | matched by |
|---|---|---|---|
| " on matters of mutual defense and policy." | 1 | domain/relationships/neighbourBackLink.js | several files, one name |
| "A METROPOLIS-TIER CATALOG, COMPLETE" | 1 | domain/display/stateProse/economyStateProse.js | data/dossierStateProse/economy.generated.js:8118[objkey], data/dossierStateProse/economy.generated.js:8259[objkey] |
| "A fortified high precinct overlooks the market, theater, and workshop | 6 | data/cultureProfiles.js | data/cultureProfiles.js:562[objkey] |
| "A guild of bowyers and fletchers. Arrows come by the sheaf, broadhead | 3 | data/institutionDescVariants.js | data/institutionDescVariants.js:2333[objkey] |
| "A handful of rich merchant houses monopolise power here; a political  | 3 | data/institutionDescVariants.js | data/institutionDescVariants.js:2283[objkey] |
| "A hidden guild of information brokers. They sell by the piece, grade  | 1 | data/institutionDescVariants.js | data/institutionDescColour.js:433[objkey] |
| "A rough timber palisade or an earthen berm. It checks raiders and cre | 1 | data/institutionDescVariants.js | data/institutionDescColour.js:97[objkey] |
| "Advanced weapons and armor" | 5 | data/supplyChainData.js, data/supplyGoods.js, domain/facts/halfWayGoods.js +1 | data/entryMakingHouses.js:22[objkey], data/tradeGoodsData.js:451[objkey] |
| "An oversight office was established to audit officials afterward" | 3 | data/historyData.js | data/historyData.js:2023[objkey] |
| "Apprenticeship programs" | 1 | data/institutionServices.js | data/crisisDependence.js:146[objkey], generators/services/serviceCategoryTables.js:343[objkey] |
| "Arrows by the sheaf, specialty broadheads, and commissioned composite | 3 | data/institutionDescVariants.js | data/institutionDescVariants.js:2211[objkey], data/institutionDescVariants.js:2345[objkey] |
| "Beasts & Monsters: settled, defenses beyond the need" | 1 | domain/display/stateProse/defenseStateProse.js | data/dossierStateProse/defense.generated.js:816[objkey], data/dossierStateProse/defense.generated.js:2390[objkey] |
| "Beds, meals, and stabling for travelers on the road. Priced by qualit | 3 | data/institutionServices.js | data/institutionServices.js:1852[objkey] |
| "Bored and impatient. The line is long and every traveller has a story | 1 | data/people/titleSecretsPresentations.js | data/people/titleSecretsPresentations.js:2362[objkey] |
| "Builds and mends flat-bottomed river craft: barges, punts, ferries, f | 3 | data/institutionDescVariants.js | data/institutionDescVariants.js:2052[objkey], data/institutionDescVariants.js:2183[objkey] |
| "Builds and repairs flat-bottomed river craft: barges, punts, ferries, | 3 | data/institutionDescVariants.js, data/institutionalCatalog.js | data/institutionDescVariants.js:2048[objkey] |
| "Buy and sell without provenance checks or paperwork." | 1 | data/institutionServices.js | several files, one name |
| "Buys and sells mules, donkeys, and draft horses, and rents them to wh | 1 | data/institutionDescVariants.js | data/institutionDescColour.js:76[objkey] |
| "CANDOR" | 4 | domain/customContentSchema.js, domain/npc/livedExperienceCatalog.js, domain/npc/paradigmAxisCatalog.js | several files, one name |
| "Clear a neighbor" | 1 | domain/compendium/generated/compendiumData.generated.js | several files, one name |
| "Coherence Check" | 3 | domain/compendium/bandLadders.js, domain/compendium/generated/compendiumData.generated.js, domain/compendium/searchIndex.js | several files, one name |
| "Contraband moves through here, skirting the tolls and the customs che | 1 | data/institutionDescVariants.js | data/institutionDescVariants.js:2173[objkey] |
| "Deals in mules, donkeys, and draft horses, buying and selling, and hi | 1 | data/institutionDescVariants.js | data/institutionDescColour.js:75[objkey] |
| "Defense & Security" | 3 | data/supplyChainData.js, pdf/SettlementPDF.jsx, pdf/sections/DefenseSecurity.jsx | foundry/journalPages.js:607[call:push] |
| "Defense Readiness" | 2 | domain/compendium/bandLadders.js, domain/compendium/generated/compendiumData.generated.js | several files, one name |
| "Defense readiness" | 3 | domain/causalState.js, domain/compendium/generated/compendiumData.generated.js, domain/explanation.js | several files, one name |
| "Defense" | 29 | components/HowToUse.jsx, components/OutputContainer.jsx, components/new/SummaryTab.jsx +18 | components/new/dailyLifeLogic.js:178[compare], domain/coherence/pageCensusFindings.js:393[call:indexOf] |
| "Defense: " | 2 | generators/aiLayer.js, pdf/sections/Cover.jsx | several files, one name |
| "Divine favor" | 2 | data/supplyGoods.js, data/supplyLineTables.js | several files, one name |
| "Draft Brief" | 1 | pdf/variants.js | several files, one name |
| "Draft animals" | 2 | data/supplyChainData.js, data/supplyGoods.js | several files, one name |
| "Draft camels" | 2 | data/resourceData.js, data/supplyGoods.js | several files, one name |
| "Draft horses" | 3 | data/supplyChainData.js, data/supplyGoods.js | several files, one name |
| "Dream Parlor" | 1 | data/institutionServiceKeys.generated.js | data/institutionServices.js:299[objkey], generators/services/serviceCategoryTables.js:281[objkey] |
| "Dream parlors (high magic)" | 2 | data/institutionServiceKeys.generated.js, data/institutionalCatalog.js | data/institutionBacking.js:359[objkey], data/institutionServices.js:931[objkey] |
| "Fine metalwork and jewelry" | 2 | data/supplyChainData.js, data/supplyGoods.js | data/entryMakingHouses.js:44[objkey], data/tradeGoodsData.js:416[objkey] |
| "Gray market goods" | 1 | generators/servicesGenerator.js | data/crisisDependence.js:471[objkey] |
| "Guild bowyers and fletchers: standard arrows by the sheaf, specialty  | 3 | data/institutionDescVariants.js, data/institutionalCatalog.js | data/institutionDescVariants.js:2337[objkey] |
| "Harbor Master" | 2 | data/historyData.js, generators/people/poolMap.js | several files, one name |
| "Has neighbors" | 2 | components/HowToUse.jsx, components/library/LibraryToolbar.jsx | components/HowToUse.jsx:196[objkey] |
| "Have a life worth telling stories about." | 1 | data/people/goalFamilies.js | several files, one name |
| "INCOME WEIGHT: the practice of magic" | 1 | domain/display/stateProse/economyStateProse.js | data/dossierStateProse/economy.generated.js:7541[objkey], data/dossierStateProse/economy.generated.js:7863[objkey] |
| "International trade center" | 3 | data/institutionalCatalog.js, data/supplyChainData.js, generators/structuralValidator.js | data/economicData.js:842[objkey], data/houseNamesByCulture.js:25[objkey] |
| "Labor capacity" | 3 | domain/causalState.js, domain/compendium/generated/compendiumData.generated.js, domain/explanation.js | several files, one name |
| "Labor" | 2 | domain/capacityModel.js, domain/compendium/generated/compendiumData.generated.js | several files, one name |
| "License all commercial and civic activities in the city." | 1 | data/institutionServices.js | several files, one name |
| "Link a Neighboring Settlement" | 1 | components/HowToUse.jsx | components/HowToUse.jsx:192[objkey] |
| "Magic is embraced and openly honored." | 2 | domain/compendium/bandLadders.js, domain/compendium/generated/compendiumData.generated.js | several files, one name |
| "Magic is outlawed; practicing it is a crime." | 2 | domain/compendium/bandLadders.js, domain/compendium/generated/compendiumData.generated.js | several files, one name |
| "Multi-story blocks packed around tenement courts, and suburbs that ha | 1 | data/institutionDescVariants.js | data/institutionDescVariants.js:2223[objkey] |
| "Multiple craftsmen organized under a guild. Standard arrows by the sh | 3 | data/institutionDescVariants.js, data/institutionalCatalog.js | data/institutionDescVariants.js:2325[objkey] |
| "Multiple theaters" | 8 | data/institutionLadders.js, data/institutionServiceKeys.generated.js, data/institutionalCatalog.js +3 | data/institutionBacking.js:336[objkey], data/institutionServices.js:1177[objkey] |
| "Naval Defense: Naval force" | 1 | domain/display/stateProse/defenseStateProse.js | data/dossierStateProse/defense.generated.js:7041[objkey], data/dossierStateProse/defense.generated.js:7454[objkey] |
| "Naval Defense: Port only" | 1 | domain/display/stateProse/defenseStateProse.js | data/dossierStateProse/defense.generated.js:7078[objkey], data/dossierStateProse/defense.generated.js:7471[objkey] |
| "Naval Defense: Under blockade" | 2 | domain/display/stateProse/defenseStateProse.js, domain/display/stateProse/printProse.js | data/dossierStateProse/defense.generated.js:7115[objkey], data/dossierStateProse/defense.generated.js:7488[objkey] |
| "Neighbors" | 1 | domain/compendium/searchIndex.js | several files, one name |
| "One per neighborhood." | 1 | data/institutionalCatalog.js | several files, one name |
| "Performance & Theater" | 1 | data/supplyChainData.js | several files, one name |
| "Personal protection for merchants, officials, and travelers." | 3 | data/institutionServices.js | data/institutionServices.js:1875[objkey] |
| "Reanimated dead put to work. A contested practice." | 1 | data/institutionDescVariants.js | data/institutionDescColour.js:443[objkey] |
| "Removes a candidate from the corpus staging catalog." | 1 | domain/compendium/generated/compendiumData.generated.js | several files, one name |
| "Removes a settlement's link to its neighbor." | 1 | domain/compendium/generated/compendiumData.generated.js | several files, one name |
| "River boats, all flat-bottomed, made and repaired here: barges, punts | 3 | data/institutionDescVariants.js | data/institutionDescVariants.js:2056[objkey], data/institutionDescVariants.js:2184[objkey] |
| "Rumors & News" | 1 | domain/display/galleryVeil.js | several files, one name |
| "Rumors in " | 1 | pdf/SettlementPDF.jsx | several files, one name |
| "Several craftsmen banded into a guild. Standard arrows by the sheaf,  | 3 | data/institutionDescVariants.js | data/institutionDescVariants.js:2329[objkey] |
| "Several ironworkers, each to a specialty." | 1 | data/institutionDescVariants.js | data/institutionDescColour.js:239[objkey] |
| "Sulfur and alum" | 1 | generators/demandProfile.js | data/supplyGoods.js:540[objkey] |
| "Sulfur and brimstone" | 1 | generators/demandProfile.js | data/supplyGoods.js:541[objkey] |
| "Sulfur" | 3 | data/resourceData.js, data/supplyGoods.js | several files, one name |
| "The causes behind this story were not kept." | 1 | domain/realm/realmItemReadModel.js | several files, one name |
| "The goods they sell as locally produced are sourced from somewhere wi | 2 | data/npcData.js, data/people/goalSecretRefusals.js | data/npcData.js:2702[objkey] |
| "Theater" | 2 | data/institutionServiceKeys.generated.js, data/supplyChainData.js | data/institutionServices.js:233[objkey] |
| "Theaters" | 12 | data/institutionLadders.js, data/institutionServiceKeys.generated.js, data/institutionalCatalog.js +3 | data/institutionBacking.js:334[objkey], data/institutionServices.js:1332[objkey] |
| "Transport foot travelers and small goods across the river." | 3 | data/institutionServices.js | data/institutionServices.js:1860[objkey] |
| "Travelers' inn" | 6 | data/institutionServiceKeys.generated.js, data/institutionalCatalog.js, data/supplyChainData.js +1 | data/houseNamesByCulture.js:27[objkey], data/informationBrokerageTuning.js:173[objkey] |
| "Traveling hedge wizard" | 5 | data/institutionLadders.js, data/institutionServiceKeys.generated.js, data/institutionalCatalog.js +2 | data/houseNamesByCulture.js:109[objkey], data/institutionBacking.js:285[objkey] |
| "Traveling performers" | 6 | data/institutionLadders.js, data/institutionServiceKeys.generated.js, data/institutionalCatalog.js +2 | data/institutionServices.js:1656[objkey], domain/display/institutionVocabulary.js:234[objkey] |
| "Undead labor" | 3 | data/institutionServiceKeys.generated.js, data/institutionalCatalog.js, generators/structuralValidator.js | data/institutionBacking.js:358[objkey], data/institutionServices.js:1373[objkey] |
| "advanced weapons and armor" | 1 | domain/display/tradeListDisplay.js | domain/display/priceListNames.js:74[objkey] |
| "arcane defense ABSENT" | 1 | domain/display/stateProse/defenseStateProse.js | data/dossierStateProse/defense.generated.js:5742[objkey], data/dossierStateProse/defense.generated.js:6283[objkey] |
| "arcane defense PRESENT" | 1 | domain/display/stateProse/defenseStateProse.js | data/dossierStateProse/defense.generated.js:5707[objkey], data/dossierStateProse/defense.generated.js:6267[objkey] |
| "casual labor" | 2 | domain/supplyChainState.js, domain/threatProfile.js | several files, one name |
| "causeways and managed water divide the settlement into organized neig | 3 | data/cultureProfiles.js | data/cultureProfiles.js:620[objkey] |
| "checks exits in every new room before speaking" | 1 | data/npcData.js | several files, one name |
| "dream parlor" | 2 | domain/arcaneInstitutionVocabulary.js, generators/institutionProbability.js | several files, one name |
| "fountains, steps, and reused columns give the civic center a layered  | 3 | data/cultureProfiles.js | data/cultureProfiles.js:590[objkey] |
| "grew as an agricultural market center" | 1 | data/narrativeData.js | generators/narrative/foundingRowAdmits.js:151[objkey] |
| "international trade center" | 1 | data/institutionLadders.js | data/servicesData.js:37[objkey], domain/facts/causeHouses.js:39[objkey] |
| "legal maneuvering" | 3 | generators/history/historyEventStrands.js, generators/historyGenerator.js, generators/historyTemplate.js | several files, one name |
| "shaded bazaar fronts open toward tanks, wells, and neighborhood shrin | 6 | data/cultureProfiles.js | data/cultureProfiles.js:616[objkey] |
| "toward answering in kind" | 1 | domain/worldPulse/mobilizationReactions.js | domain/worldPulse/mobilizationReactions.js:354[compare] |
| "traveling hedge wizard" | 3 | domain/arcaneInstitutionVocabulary.js, domain/worldPulse/magicForms.js, generators/priorityHelpers.js | generators/people/goals.js:172[objkey] |
| "undead labor" | 4 | domain/arcaneInstitutionVocabulary.js, domain/worldPulse/magicForms.js, generators/institutionProbability.js +1 | several files, one name |
| "was established as a waystation for travelers" | 1 | data/narrativeData.js | generators/narrative/foundingRowAdmits.js:346[objkey] |
| "woolen cloth" | 2 | data/resourceChains.js, data/supplyGoods.js | several files, one name |

## OUT OF REACH, AND WHY

- The map, its editor and the Realm's pages (`src/components/map/`, 61 places): tabled (COMMON point 10), FOR STRIKING.
- The look's sample pages (`src/components/organic/samples/`, 259 places): no route serves them.
- `public/map/` (the map's own scripts and its third-party libraries) and `public/landing-maps/` (exhibits): not
  measured, FOR STRIKING.
- UNDER `supabase/` (never touched; FOR THE OWNER): 449 places, almost all in the four edge bundles built from `src/`
  (`engineBundle.js` 240, `aiGroundingBundle.js` 103, `aiCharterBundle.js` 49, `aiOutputSchemaBundle.js` 49), and 8 in
  the functions' own lines (`generate-narrative/prompts.ts` 3, `stripe-webhook/index.ts` 2, `ai-analyst/index.ts` 1,
  `interview/index.ts` 1, `surveyor-autonomy/autonomyCore.ts` 1). A change to a bundled source leaves its bundle stale
  until the owner rebuilds it: `tests/build/engineBundleReplay.test.js` and the bundles' freshness cases go red by
  name on (S3). Nothing under `supabase/` is rebuilt here.
