# SPELLING 2, UNIT (vi): THE COUNT OF PRINT STEPS FOR A SETTLEMENT'S PAGE (rule (b) of Z-32 point 4)

Written for the chair's ruling; NOTHING OF A SETTLEMENT'S PAGE IS BUILT BEFORE IT (AA-2 point 4). The strings are
SPELLING 1's STOP list (`SPELLING-MEASURE.md`, section THE STOP, measured at `50766d2305f3`): 96 distinct strings, 244
places. Beside them stand the 65 places of `SPELLING-PLACES.txt` bucket STOP? (one name in several files, rule (c)).

## THE GROUPS: where each is stored or matched, where it prints, and whether ONE print-step map reaches every print

| group | strings | places | stored or matched by | prints where | one print-step map? |
|---|---|---|---|---|---|
| A institution names | 8 | 45 | a saved town's house `name` (the catalogue key) and about 158 matchers | every surface: page, readers' pages, PDF, Foundry, Tonight, search | YES: the existing seam `src/domain/display/institutionDisplayName.js` (INSTITUTION_DISPLAY_NAMES), which a guard already holds on every surface; a name inside composed prose is reached only where `houseLabelsInText` runs |
| B house descriptions keying their variant tables | 22 | 46 | the variant tables' keys (`institutionDescVariants.js`, `institutionDescColour.js`, `institutionServices.js`) and a saved house's `desc` | wherever a house's description prints | YES: the one description reader (`institutionDescShown`), which `tests/lint/houseDescReader.walker.test.js` holds as the only print road |
| C culture profiles keying their own table | 4 | 18 | source only (`cultureProfiles.js`) | the settlement's place lines | NOT NEEDED: rule (c), key and value together, one commit per name |
| D services | 4 | 5 | a saved town's service names; the service tables' keys | the Services tab, PDF | NO single reader today: several print sites |
| E trade goods and resources | 11 | 24 | a saved town's trade lists; `tradeGoodsData.js`, `entryMakingHouses.js`, `priceListNames.js` keys | the Economics tab, Summary, PDF, price list | NOT ONE: four seams (`tradeListDisplay`, `priceListNames`, `resourceDisplayName`, `chainPrintName`) would each call one shared map |
| F generated state-prose pool keys | 8 | 9 | the generated prose tables' keys | as keys, not printed whole | NOT NEEDED: rule (c), through `docs/content/` and `npm run gen:dossier-prose` |
| G Compendium words | 11 | 21 | the generated Compendium data and its search index; `causalState.js` names | the Compendium, the dossier's causes | rule (c) through the Compendium's own script; "Labor"/"Defense readiness" also name causal rows (not measured whether stored) |
| H people | 6 | 11 | a saved person's role, trait, goal, secret, presentation; `CANDOR` is custom content's schema (stays, rule (b)) | NPC pages, PDF, Foundry, Tonight, search, AI grounding | NO: no one reader for these fields today |
| I history and founding lines | 4 | 8 | fragments composed into a saved town's stored history and founding text | wherever that text prints | NO: the word sits inside stored sentences; a map keyed by a whole value cannot reach it |
| J the category "Defense" | 2 | 31 | every save, catalogue row and comparison | Create's groups, the Compendium's filters, the catalogue picker, the category select, the Summary's chips, the Institutions tab | YES: the map of unit (ii), `printedGroupingOf` |
| K section and page labels | 8 | 12 | Foundry's page name, the readers' veil (`galleryVeil.js`, rule (d)), PDF titles | PDF, Foundry, the readers' pages | mostly source labels; "Rumors & News" in the veil is rule (d) |
| L lower-case vocabulary and world keys | 7 | 13 | source matchers (`arcaneInstitutionVocabulary.js`, world pulse compares) | as matchers | NOT NEEDED: rule (c); "toward" is choice (f), for striking |
| Z other | 1 | 1 | "One per neighborhood." in the catalogue | the Compendium | rule (c) |

SERVED DATA: the readers' pages print a stored town that the server hands them, drawn by the same code in the
browser, so a print-step map in `src/` reaches them with no file under `supabase/`. The edge bundles print server
side (the AI's grounding and narration): no map reaches them without a rebuild under `supabase/` (FOR THE OWNER).

## THE STRINGS, BY GROUP (places, files, the key that matches)

```
A institution names (catalogue key = stored name): 8 strings, 45 places
     2 'Dream parlors (high magic)' | data/institutionServiceKeys.generated.js, data/institutionalCatalog.js | data/institutionBacking.js:359[objkey], data/institutionServ
     3 'International trade center' | data/institutionalCatalog.js, data/supplyChainData.js, generators/stru | data/economicData.js:842[objkey], data/houseNamesByCulture.j
     8 'Multiple theaters' | data/institutionLadders.js, data/institutionServiceKeys.generated.js,  | data/institutionBacking.js:336[objkey], data/institutionServ
    12 'Theaters' | data/institutionLadders.js, data/institutionServiceKeys.generated.js,  | data/institutionBacking.js:334[objkey], data/institutionServ
     6 "Travelers' inn" | data/institutionServiceKeys.generated.js, data/institutionalCatalog.js | data/houseNamesByCulture.js:27[objkey], data/informationBrok
     5 'Traveling hedge wizard' | data/institutionLadders.js, data/institutionServiceKeys.generated.js,  | data/houseNamesByCulture.js:109[objkey], data/institutionBac
     6 'Traveling performers' | data/institutionLadders.js, data/institutionServiceKeys.generated.js,  | data/institutionServices.js:1656[objkey], domain/display/ins
     3 'Undead labor' | data/institutionServiceKeys.generated.js, data/institutionalCatalog.js | data/institutionBacking.js:358[objkey], data/institutionServ
B institution descriptions keying variant tables: 22 strings, 46 places
     3 'A guild of bowyers and fletchers. Arrows come by the sheaf, ' | data/institutionDescVariants.js | data/institutionDescVariants.js:2333[objkey]
     3 'A handful of rich merchant houses monopolise power here; a p' | data/institutionDescVariants.js | data/institutionDescVariants.js:2283[objkey]
     1 'A hidden guild of information brokers. They sell by the piec' | data/institutionDescVariants.js | data/institutionDescColour.js:433[objkey]
     1 'A rough timber palisade or an earthen berm. It checks raider' | data/institutionDescVariants.js | data/institutionDescColour.js:97[objkey]
     3 'Arrows by the sheaf, specialty broadheads, and commissioned ' | data/institutionDescVariants.js | data/institutionDescVariants.js:2211[objkey], data/instituti
     3 'Beds, meals, and stabling for travelers on the road. Priced ' | data/institutionServices.js | data/institutionServices.js:1852[objkey]
     3 'Builds and mends flat-bottomed river craft: barges, punts, f' | data/institutionDescVariants.js | data/institutionDescVariants.js:2052[objkey], data/instituti
     3 'Builds and repairs flat-bottomed river craft: barges, punts,' | data/institutionDescVariants.js, data/institutionalCatalog.js | data/institutionDescVariants.js:2048[objkey]
     1 'Buy and sell without provenance checks or paperwork.' | data/institutionServices.js | several files, one name
     1 'Buys and sells mules, donkeys, and draft horses, and rents t' | data/institutionDescVariants.js | data/institutionDescColour.js:76[objkey]
     1 'Contraband moves through here, skirting the tolls and the cu' | data/institutionDescVariants.js | data/institutionDescVariants.js:2173[objkey]
     1 'Deals in mules, donkeys, and draft horses, buying and sellin' | data/institutionDescVariants.js | data/institutionDescColour.js:75[objkey]
     3 'Guild bowyers and fletchers: standard arrows by the sheaf, s' | data/institutionDescVariants.js, data/institutionalCatalog.js | data/institutionDescVariants.js:2337[objkey]
     1 'License all commercial and civic activities in the city.' | data/institutionServices.js | several files, one name
     1 'Multi-story blocks packed around tenement courts, and suburb' | data/institutionDescVariants.js | data/institutionDescVariants.js:2223[objkey]
     3 'Multiple craftsmen organized under a guild. Standard arrows ' | data/institutionDescVariants.js, data/institutionalCatalog.js | data/institutionDescVariants.js:2325[objkey]
     3 'Personal protection for merchants, officials, and travelers.' | data/institutionServices.js | data/institutionServices.js:1875[objkey]
     1 'Reanimated dead put to work. A contested practice.' | data/institutionDescVariants.js | data/institutionDescColour.js:443[objkey]
     3 'River boats, all flat-bottomed, made and repaired here: barg' | data/institutionDescVariants.js | data/institutionDescVariants.js:2056[objkey], data/instituti
     3 'Several craftsmen banded into a guild. Standard arrows by th' | data/institutionDescVariants.js | data/institutionDescVariants.js:2329[objkey]
     1 'Several ironworkers, each to a specialty.' | data/institutionDescVariants.js | data/institutionDescColour.js:239[objkey]
     3 'Transport foot travelers and small goods across the river.' | data/institutionServices.js | data/institutionServices.js:1860[objkey]
C culture profile descriptions keying their table: 4 strings, 18 places
     6 'A fortified high precinct overlooks the market, theater, and' | data/cultureProfiles.js | data/cultureProfiles.js:562[objkey]
     3 'causeways and managed water divide the settlement into organ' | data/cultureProfiles.js | data/cultureProfiles.js:620[objkey]
     3 'fountains, steps, and reused columns give the civic center a' | data/cultureProfiles.js | data/cultureProfiles.js:590[objkey]
     6 'shaded bazaar fronts open toward tanks, wells, and neighborh' | data/cultureProfiles.js | data/cultureProfiles.js:616[objkey]
D services (catalogue services, matched by service tables): 4 strings, 5 places
     1 'Apprenticeship programs' | data/institutionServices.js | data/crisisDependence.js:146[objkey], generators/services/se
     1 'Dream Parlor' | data/institutionServiceKeys.generated.js | data/institutionServices.js:299[objkey], generators/services
     1 'Gray market goods' | generators/servicesGenerator.js | data/crisisDependence.js:471[objkey]
     2 'Theater' | data/institutionServiceKeys.generated.js, data/supplyChainData.js | data/institutionServices.js:233[objkey]
E trade goods and resources: 11 strings, 24 places
     5 'Advanced weapons and armor' | data/supplyChainData.js, data/supplyGoods.js, domain/facts/halfWayGood | data/entryMakingHouses.js:22[objkey], data/tradeGoodsData.js
     2 'Divine favor' | data/supplyGoods.js, data/supplyLineTables.js | several files, one name
     2 'Draft animals' | data/supplyChainData.js, data/supplyGoods.js | several files, one name
     2 'Draft camels' | data/resourceData.js, data/supplyGoods.js | several files, one name
     3 'Draft horses' | data/supplyChainData.js, data/supplyGoods.js | several files, one name
     2 'Fine metalwork and jewelry' | data/supplyChainData.js, data/supplyGoods.js | data/entryMakingHouses.js:44[objkey], data/tradeGoodsData.js
     1 'Sulfur and alum' | generators/demandProfile.js | data/supplyGoods.js:540[objkey]
     1 'Sulfur and brimstone' | generators/demandProfile.js | data/supplyGoods.js:541[objkey]
     3 'Sulfur' | data/resourceData.js, data/supplyGoods.js | several files, one name
     1 'advanced weapons and armor' | domain/display/tradeListDisplay.js | domain/display/priceListNames.js:74[objkey]
     2 'woolen cloth' | data/resourceChains.js, data/supplyGoods.js | several files, one name
F generated state-prose pool keys: 8 strings, 9 places
     1 'A METROPOLIS-TIER CATALOG, COMPLETE' | domain/display/stateProse/economyStateProse.js | data/dossierStateProse/economy.generated.js:8118[objkey], da
     1 'Beasts & Monsters: settled, defenses beyond the need' | domain/display/stateProse/defenseStateProse.js | data/dossierStateProse/defense.generated.js:816[objkey], dat
     1 'INCOME WEIGHT: the practice of magic' | domain/display/stateProse/economyStateProse.js | data/dossierStateProse/economy.generated.js:7541[objkey], da
     1 'Naval Defense: Naval force' | domain/display/stateProse/defenseStateProse.js | data/dossierStateProse/defense.generated.js:7041[objkey], da
     1 'Naval Defense: Port only' | domain/display/stateProse/defenseStateProse.js | data/dossierStateProse/defense.generated.js:7078[objkey], da
     2 'Naval Defense: Under blockade' | domain/display/stateProse/defenseStateProse.js, domain/display/statePr | data/dossierStateProse/defense.generated.js:7115[objkey], da
     1 'arcane defense ABSENT' | domain/display/stateProse/defenseStateProse.js | data/dossierStateProse/defense.generated.js:5742[objkey], da
     1 'arcane defense PRESENT' | domain/display/stateProse/defenseStateProse.js | data/dossierStateProse/defense.generated.js:5707[objkey], da
G compendium words (generated index): 11 strings, 21 places
     1 'Clear a neighbor' | domain/compendium/generated/compendiumData.generated.js | several files, one name
     3 'Coherence Check' | domain/compendium/bandLadders.js, domain/compendium/generated/compendi | several files, one name
     2 'Defense Readiness' | domain/compendium/bandLadders.js, domain/compendium/generated/compendi | several files, one name
     3 'Defense readiness' | domain/causalState.js, domain/compendium/generated/compendiumData.gene | several files, one name
     3 'Labor capacity' | domain/causalState.js, domain/compendium/generated/compendiumData.gene | several files, one name
     2 'Labor' | domain/capacityModel.js, domain/compendium/generated/compendiumData.ge | several files, one name
     2 'Magic is embraced and openly honored.' | domain/compendium/bandLadders.js, domain/compendium/generated/compendi | several files, one name
     2 'Magic is outlawed; practicing it is a crime.' | domain/compendium/bandLadders.js, domain/compendium/generated/compendi | several files, one name
     1 'Neighbors' | domain/compendium/searchIndex.js | several files, one name
     1 'Removes a candidate from the corpus staging catalog.' | domain/compendium/generated/compendiumData.generated.js | several files, one name
     1 "Removes a settlement's link to its neighbor." | domain/compendium/generated/compendiumData.generated.js | several files, one name
H people: roles, traits, goals, secrets, presentations, custom content axes: 6 strings, 11 places
     1 'Bored and impatient. The line is long and every traveller ha' | data/people/titleSecretsPresentations.js | data/people/titleSecretsPresentations.js:2362[objkey]
     4 'CANDOR' | domain/customContentSchema.js, domain/npc/livedExperienceCatalog.js, d | several files, one name
     2 'Harbor Master' | data/historyData.js, generators/people/poolMap.js | several files, one name
     1 'Have a life worth telling stories about.' | data/people/goalFamilies.js | several files, one name
     2 'The goods they sell as locally produced are sourced from som' | data/npcData.js, data/people/goalSecretRefusals.js | data/npcData.js:2702[objkey]
     1 'checks exits in every new room before speaking' | data/npcData.js | several files, one name
I history and founding lines: 4 strings, 8 places
     3 'An oversight office was established to audit officials after' | data/historyData.js | data/historyData.js:2023[objkey]
     1 'grew as an agricultural market center' | data/narrativeData.js | generators/narrative/foundingRowAdmits.js:151[objkey]
     3 'legal maneuvering' | generators/history/historyEventStrands.js, generators/historyGenerator | several files, one name
     1 'was established as a waystation for travelers' | data/narrativeData.js | generators/narrative/foundingRowAdmits.js:346[objkey]
J the category word Defense and its kin: 2 strings, 31 places
    29 'Defense' | components/HowToUse.jsx, components/OutputContainer.jsx, components/ne | components/new/dailyLifeLogic.js:178[compare], domain/cohere
     2 'casual labor' | domain/supplyChainState.js, domain/threatProfile.js | several files, one name
K section and page labels (PDF, Foundry, AI, readers' veil): 8 strings, 12 places
     3 'Defense & Security' | data/supplyChainData.js, pdf/SettlementPDF.jsx, pdf/sections/DefenseSe | foundry/journalPages.js:607[call:push]
     2 'Defense: ' | generators/aiLayer.js, pdf/sections/Cover.jsx | several files, one name
     1 'Draft Brief' | pdf/variants.js | several files, one name
     2 'Has neighbors' | components/HowToUse.jsx, components/library/LibraryToolbar.jsx | components/HowToUse.jsx:196[objkey]
     1 'Link a Neighboring Settlement' | components/HowToUse.jsx | components/HowToUse.jsx:192[objkey]
     1 'Performance & Theater' | data/supplyChainData.js | several files, one name
     1 'Rumors & News' | domain/display/galleryVeil.js | several files, one name
     1 'Rumors in ' | pdf/SettlementPDF.jsx | several files, one name
L arcane vocabulary and world pulse keys: 7 strings, 13 places
     1 ' on matters of mutual defense and policy.' | domain/relationships/neighbourBackLink.js | several files, one name
     1 'The causes behind this story were not kept.' | domain/realm/realmItemReadModel.js | several files, one name
     2 'dream parlor' | domain/arcaneInstitutionVocabulary.js, generators/institutionProbabili | several files, one name
     1 'international trade center' | data/institutionLadders.js | data/servicesData.js:37[objkey], domain/facts/causeHouses.js
     1 'toward answering in kind' | domain/worldPulse/mobilizationReactions.js | domain/worldPulse/mobilizationReactions.js:354[compare]
     3 'traveling hedge wizard' | domain/arcaneInstitutionVocabulary.js, domain/worldPulse/magicForms.js | generators/people/goals.js:172[objkey]
     4 'undead labor' | domain/arcaneInstitutionVocabulary.js, domain/worldPulse/magicForms.js | several files, one name
Z other: 1 strings, 1 places
     1 'One per neighborhood.' | data/institutionalCatalog.js | several files, one name
TOTAL 96 244
```
