# SOUTH ASIAN MEASURE 1: the report

A reader seat of the eighteenth chair. It changes no source and no test. Base:
`c96026e7cf8e8e2a3c8f7e365c932f699c60a1bc` (the engine step's lane at ENGINE STEP 5's close, read by name at seating).
Every figure names the tool that took it; every tool is in `tools/` beside this file and runs again from the
repository root.

**THE BIRTHS.** 140 South Asian dossiers: the banked corpus's own 74 (`censusPlan('r2')`, found by
`sa-corpus-scan.mjs`, which reads 74 of 720, the staple reader's figure), and 66 fresh ones with the culture set to
`south_asian` (`sa1r-<size>-<terrain>`: six sizes by seven terrains; `sa1s-<crisis>-<size>`: famine, siege,
religious conversion and plague by size). Each is born, stamped with its public prose, rendered through the real
OutputContainer as the owner sees it, every group, tab and disclosure opened (the page census's own walk,
`tests/components/pageCensusWalk.shared.mjs :: walkDossier`), and its print walked: the canon dossier PDF's element
tree to its text leaves, as the sameness census walks it. That is `sa-render.mjs` and `sa-render.census.jsx`.
"Over the 720" below means the banked 74; "fresh" means the 66.

## THE ONE TABLE

| question | answer, by its tool |
|---|---|
| (1) parity | By count South Asian stands level with the other ten or above the median in every table a culture keys: the profile's eight surfaces (2, 2, 2, 2, 2, 2, 2 and 3 lines), its names (100 male, 90 female, 82 surnames, 30 and 30 place parts, 27 titles), 9 office families (the most), 11 distinct office words, 4 honorific roles, 8 arrival lines, 3 tradition adjectives, 6 demand tables of 3 goods, 2 quick-guide entries (`sa-parity.mjs`). It is THINNER in one way: of its 17 profile lines, only 6 print with no condition (sacred life, defence and the architectural details have none), so a small place, or one with no temple or market, hears little of its culture. One of its five institution-bias keywords, `temple`, reaches no catalogue name: it is dead (`sa-bias-reach.mjs`). Eleven bias keywords of six cultures are dead the same way. |
| (2) leaks | Over the 74: the church's words print in 70 towns, 619 lines; bread and the mill as the food words in 74 of 74, 2,775 lines; "Beef, pork, mutton" in 29; Europe's estate words (castellan, manor, duke and Ducal Governorship, alderman, reeve, serfs) in 43, 649 lines; one other culture's title (Archdruid) in 1; no other culture's personal name (`sa-leaks.mjs --prefix=r2`). Over all 140 the shape is the same (church 134, bread 140, estate 75). The print carries every leak the screen does and adds one of its own: the bare tag "Church" under every house of worship in 134 of 140 (`src/pdf/sections/Institutions.jsx:244`, the catalogue tag printed raw). The writers are named below, about thirty lines of code. |
| (3) coherence | The profile's scope promises "Temple tanks and bazaars, with a quarter for each trade and guilds to run them". Outside the profile's own sentences a tank prints in 3 of 140 towns, a bazaar in 39, an occupational quarter in 15, street kitchens in 0, rice in 1, cotton in 5, elephants in 10 (all one demand line), a ghat or an arcade in 0 (`sa-promises.mjs`). Guilds (107), temples (83), pilgrims (62), spices (66) and caravans (69) do appear. The catalogue holds no tank, step-well, bazaar (save the black market's), elephant yard or rice house. What appears and sits wrong: brewery and alehouse (58 towns), vintner (40), the druid's grove council (32), colosseum and gladiators (25), opera (23); five towns named "-grad"; the Sikh woman's name Kaur on a man in 25 towns; two latent title words that print in none of the 140 but are defects (`sa-naming.mjs`). The goods' table (214 goods, by the buckets) keys no rice, cotton, pulses or ghee, and grapes and must are imported in 15 of the 74 (`sa-goods.mjs`). |
| (4) the staple and its words | Under the rule as ruled, 14 of 140 South Asian births stand on wet ground and read rice .8 (4 of the 74, 10 of the fresh 66); 126 stand on dry ground and read bread grain, which for this culture is wheat or millet (`sa-staple.mjs`). Today rice prints in 4 of 140 towns, flatbread in 0, bread in 96, flour in 139 (`sa-food-words.mjs`). The food card's grain words (`src/domain/foodways.js:29`) are culture-blind, and its one rice sentence is the profile's, kept only where grain and herds both feed the town: 3 of 140. The word table for the staple builder is below. |
| (5) the proposal | Six units in order, each red first, each a print-time reading where it can be, so nothing stored moves and old towns read, not rewritten. U1 the church words' remaining writers (all five non-European cultures). U2 the meat line. U3 the estate and government words. U4 the naming list's three defects. U5 the profile's promises: the dead bias, then the tank and the bazaar as faces of houses a town already has. U6 the food words, which ride STAPLE BUILD 1's word unit and do not run before it. One question is the chair's: whether a South Asian town's tanks and irrigation count as wet ground. |

## (1) PARITY

**Every table the engine keys by culture.** A file was counted as culture-keyed where three or more of the eleven keys
stand in it as keys, and every reader of the culture was listed by `resolveSettlementCulture`, `resolveCulture`,
`cultureProfileKey`, `config.culture` and `CULTURE_PROFILES` (38 files read it). Eleven tables key all eleven
cultures: `cultureProfiles.js`, `namingData.js`, `cultureOfficeTitles.js`, `faceHonorifics.js`, `arrivalProse.js`
(`ARRIVAL_PEOPLE`), `traditionCorpus.js` (`TRADITION_CULTURE_FLAVOR`), `demandProfile.js`, `settlementQuickGuide.js`,
`factVocabulary.js` and `worldFactOptions.js` (the vocabulary lists) and the compendium's generated data. One keys
six: `churchWordCultures.js`, the six European cultures that keep the church words, which is the gate South Asian is
outside of, as ruled. No table holds an entry for some cultures and not South Asian's.

**By count** (`sa-parity.mjs`; the full per-culture table is in the appendix):

| table | measure | South Asian | least | median | most |
|---|---|---|---|---|---|
| cultureProfiles.js | lines per surface (eight surfaces) | 2 each, 3 details | 2 | 2 | 2 (3) |
| cultureProfiles.js | lines that print with no condition, of 17 | 6 | | | |
| cultureProfiles.js | of them: sacred life, defence, architectural details | 0, 0, 0 | 0, 0, 0 | 1, 1, 1 | 2, 2, 3 |
| cultureProfiles.js | of them: built form, exchange, foodways | 1, 1, 1 | 0, 0, 1 | 2, 1, 2 | 2, 2, 2 |
| cultureProfiles.js | lines with a small-place twin (CULTURE_LINE_SIBLINGS) | 3 | 0 | 2 | 4 |
| cultureProfiles.js | bias categories, keywords | 4, 5 | 2, 4 | 3, 5 | 4, 5 |
| namingData.js | male, female, surnames | 100, 90, 82 | 81, 68, 62 | 100, 85, 82 | 119, 103, 96 |
| namingData.js | place prefixes, suffixes, titles | 30, 30, 27 | 30, 30, 27 | 30, 30, 27 | 30, 30, 27 |
| cultureOfficeTitles.js | families | 9 | 5 | 6 | 9 |
| cultureOfficeTitles.js | filled cells, thorp to metropolis | 2, 2, 4, 8, 6, 6 | 0, 0, 1, 5, 3, 3 | 2, 2, 3, 6, 6, 6 | 3, 3, 5, 8, 7, 7 |
| cultureOfficeTitles.js | distinct title words | 11 | 6 | 8 | 16 |
| faceHonorifics.js | roles styled | 4 | 1 | 4 | 9 |
| arrivalProse.js | ARRIVAL_PEOPLE lines | 8 | 7 | 8 | 8 |
| traditionCorpus.js | flavour adjectives | 3 | 3 | 3 | 3 |
| demandProfile.js | tables keyed, goods named | 6, 18 | 6, 18 | 6, 18 | 6, 18 |
| settlementQuickGuide.js | keyed entries | 2 | 1 | 1 | 3 |

**What is thinner, and what it would need.**
- **Lines with no condition.** Every South Asian sacred-life line needs a temple, every defence line a gate or a
  militia, every architectural detail a market or a size of town. Where those fail, the culture falls silent on
  that surface; the median culture keeps one line that prints anywhere. It would need one plain line per silent
  surface that claims no house (the arrival pool's own idiom: a twin that keeps the slot). Those are new visitor
  words, the owner's to veto.
- **The dead bias.** `institutionBias.keywords.temple` (1.08) matches by substring against catalogue names, and no
  catalogue name holds "temple": the houses of worship are keyed "Parish church" and kin, shown as "House of
  worship" by the display seam (`institutionDisplayName.js:86`). So the profile's temple lean has never moved a
  roster. The same is true of eleven keywords in six cultures (`sa-bias-reach.mjs`): celtic `livestock`, slavic
  `timber`, east_asian `canal` and `garden`, mesoamerican `temple`, `garden`, `causeway` and `reservoir`, steppe
  `horse` and `pasture`, and South Asian `temple`. One more reaches the wrong house: east_asian `school` reaches only
  "Gladiatorial school". Not South Asian's, named for the chair.
- **The office words.** South Asian prints "Sarpanch" for two families (council at village and town, elders at every
  small tier). Not a parity gap, a near-repeat: a village with both a council and elders hears one word twice.

## (2) LEAKS

**The families** (`sa-leaks.mjs`; its word lists are at its head). Church: church, parish, chapel, cathedral, abbey,
abbot and abbess, bishop, Sunday, Mass (not "mass migration"), baptism, saints, tithes, confession, godparent and
kin. Bread: bread, loaf, baker and bakehouse, mill and miller, flour, ale and alehouse, beer, brewery, barley, rye,
oats, porridge, pottage. Meat: beef and pork (pig iron and wild boar are counted by the tool and dropped here: one is
smelting, the other a hunt South Asia kept). Title: another culture's office or honorific word from the ten other
cultures' own tables, less English words and less the Indo-Persian titles South Asian courts used. Estate: reeve,
alderman, burgher, sheriff, squire, knight, baron, earl, duke, manor, castellan, serfs, castle. Name: another
culture's personal name; the tool finds none (NPC names are drawn from the culture's own lists).

**By surface, over all 140** (printed lines, repeats across views counted; "Print/" is the PDF's chapter):

| family | towns (74 / 140) | printed lines (74 / 140) | the surfaces that carry most |
|---|---|---|---|
| church | 70 / 134 | 619 / 1,210 | Print/Institutions 307; World/Relationships 142; Print/Economics 94; Systems/Power 79; World/Faith 47; Summary/Overview 43 |
| bread | 74 / 140 | 2,775 / 5,252 | Print/Institutions 1,056; Systems/Services 826; World/NPCs 741; Systems/Institutions 573; World/Relationships 365 |
| meat (beef) | 29 / 50 | 58 / 100 | Systems/Services; Print/Institutions; Print/Services |
| estate | 43 / 75 | 649 / 1,294 | World/NPCs 340; Systems/Power 187; World/Relationships 140; Print/Institutions 106 |
| title | 1 / 3 | 2 / 6 | Systems/Institutions; World/NPCs |

**By line, each with the code that writes it** (towns of 140; the lines are traced by their own words):

| family | the line, as printed | towns | written at |
|---|---|---|---|
| church | "Church" (the tag under each house of worship, print only) | 134 | `src/pdf/sections/Institutions.jsx:244` (the catalogue's `tags: ['religious', 'church']`) |
| church | "Temple Tithes: Tithes, offerings, and fees for burial and sacramental services collected by resident clergy." | 43 | `src/generators/economy/economicState.js:247` |
| church | "Tithes are collected." (the Faith tab) | 47 with the line above | `src/domain/dossier/faithReading.js:487` |
| church | "Abbot" / "Abbess", "the senior abbot" (a monastery's head) | 46 | `src/data/faceHonorifics.js:178`, `src/generators/people/poolMap.js:160, 168` |
| church | "Every parish served. Religious observance accessible to all." | 22 | `src/data/institutionServices.js:1209` |
| church | "Funeral rites, said by the parish priest, who comes or is sent for." | 9 | `src/data/institutionServices.js:1542` |
| church | "Scores of parishes, from fifty to a hundred and more." (print) | 9 | `src/data/institutionalCatalog.js:942` |
| church | "the church gains while the seat struggles" | 14 | `src/domain/crisis/crisisCast.js:250` |
| church | "Church holds substantial temporal power; tithes fund civic works ..." and "tithes, land, and courts are all ecclesiastical" | 12 | `src/generators/power/rulingStructure.js:592-593` |
| church | "X is godparent to Y's eldest child." | 18 | `src/data/npcData.js:2385` |
| church | "X hears Y's confession each week ..." | 2 | `src/data/npcData.js:1958` |
| church | "A parishioner confessed something to them ..." | 7 | `src/data/npcData.js:1226` |
| church | "Merchants pay for churches, charities and indulgences" | 5 | `src/generators/factionDynamics.js:774` |
| church | "The tithe is split, ..." (religious conversion) | 21 | `src/data/stressTypes.js:157, 248` |
| church | "A stone cathedral anchors the high ground." / "The cathedral bell tower is the first thing visible" | 27 | `src/generators/structuralValidator.js:291-292` (the display seam already shows the house as "Great temple") |
| church | "Formal church forgiveness, delivered by clergy with flexible interpretations of canon." | 5 | `src/generators/servicesGenerator.js:262` |
| church | "The church's moral authority provides cover for ... Fake relics, forged dispensations" | 5 | `src/generators/safetyProfile.js:474` |
| church | "The garrison chaplain and the commander are the same person ..." | 3 | `src/generators/safetyProfile.js:761, 924` |
| church | "The church is demanding veto power over council appointments." | 1 | `src/generators/power/governanceNarrative.js:488` |
| church | "They denounce the guild from the pulpit" | 1 | `src/generators/power/factionStanding.js:362` |
| church | "the bishop" (the cathedral's face, print) | 7 | `src/data/institutionalCatalog.js:972` |
| bread | "Master Miller" / "Miller" | 96 | `src/data/faceHonorifics.js:73` |
| bread | "Mills" (the house, every town and above) | 73 | catalogue mill row, shown by `institutionDisplayName.js:95` |
| bread | "Grind grain into flour for bread and other foods." | 67 | `src/data/institutionServices.js:1126` |
| bread | "Daily bread. The staple food of most people." / "Fresh bread" | 48 | `src/data/institutionServices.js:1474` |
| bread | "Bakers", "Baker" | 52 | catalogue row "Bakers (5-15)" |
| bread | "Brewery", "Ale production: Bulk ale for taverns and households. Staple beverage where water is unsafe." | 48 | catalogue row "Brewery"; `src/data/institutionServices.js:677` |
| bread | "Access to external mill: Must travel to manor/village mill. Home grinding often illegal." | 44 | `src/data/institutionalCatalog.js:610` |
| bread | "Grain milling (a day away): Grain carted to a mill outside the settlement" | 44 | `src/data/institutionServices.js:1775` |
| bread | "No mill of its own. The manor's or the village's must serve" / "Grain goes to the manor or village mill" | 26 | `src/data/institutionDescVariants.js:50-51` |
| bread | "Talks freely about the harvest and who brought what to the mill" | 28 | `src/data/people/titleSecretsPresentations.js:65` |
| bread | the baker's and miller's secrets: loaves under weight, sawdust in the loaves, chalk in the flour | 22 | `src/data/people/titleSecretsPresentations.js:59, 343, 345, 347` |
| bread | "Every ward has its bakehouses, with weights and prices set by the guild." (and two kin) | 39 | `src/data/institutionDescVariants.js:1023` |
| bread | "Meals: Hot food ... from pottage to roasted meats." / "Basic food: Pottage, bread, and whatever was leftover" | 21 | `src/data/institutionServices.js:1328, 714` |
| bread | the food card: "Porridge and bread of the local grain ..." beside the profile's "Rice, wheat or millet, pulses ..." | 9 | `src/domain/foodways.js:29` |
| bread | Daily Life: "The bakers have their ovens lit before first light"; "Bread is the mainstay of the table"; "The grain is bought in ... so bread is never wasted"; "The stew is thin and the bread is thinner"; "bread is short" | 18 | `src/data/dailyLife/dawnWork.js:115-116, 130`; `foodCulture.js:66, 82, 85, 109`; `childWarnings.js:93` |
| bread | Overview: "woodsmoke and bread and livestock" | 1 | `src/data/narrativeData.js:80` |
| meat | "Fresh meat: Beef, pork, mutton. Slaughtered and dressed on premises or nearby." | 50 | `src/data/institutionServices.js:599, 1882` |
| estate | "Ducal Governorship" (the government's name at metropolis) and "A duke or duchess governs the metropolis by royal appointment" | 12 | `src/generators/power/rulingStructure.js:127, 347` |
| estate | "the castellan" | 30 | `src/generators/people/poolMap.js:200` |
| estate | "Alderman", "aldermen, guild masters and appointed officials" | 6 | `src/generators/power/factionCategories.js:122`, `poolMap.js:181`, `rulingStructure.js:336` |
| estate | "Elected Reeve" (a government's name; the house is already shown "Village overseer") | 3 | `src/generators/power/governanceNarrative.js:59` |
| estate | "escaped serfs seeking a place beyond the reach of their former masters" | 5 | `src/generators/narrativeGenerator.js:331` |
| estate | "A governor appointed by king or duke holds sway, and the city runs as a noble fief." | 7 | `src/data/institutionDescVariants.js:1063` |
| title | "Archdruid" (the arcane head's word) | 3 | `src/data/namingData.js:1157`, `faceHonorifics.js:92` |

**What already holds.** The church-word gate (`churchWordCultures.js`) reaches two readers only,
`chainNeedShown.js` and `institutionDescShown.js`, and both hold in these towns. The display seam shows the parish
family as "House of worship", the cathedral as "Great temple" or "Grand temple", the friary as "Monastic house" and
the reeve's house as "Village overseer". Every writer in the table above sits outside both.

**The compendium.** It is one world reference, not a town's page, and reads the same for every culture. Its
catalogue entries say "Church dominates economic life", "Church is the government", "Crusader Synthesis", "Church
hierarchy is corrupt. Indulgences ..." (`src/domain/compendium/catalogData.js:36-46`). Not rendered here.

## (3) COHERENCE

Read against the profile's own lines (`src/data/cultureProfiles.js:412-450`), over the 140 (`sa-promises.mjs`;
"outside" means a line that is not the profile's own sentence quoting itself):

| the profile promises | towns printing it outside the profile | and only inside it | the roster behind it |
|---|---|---|---|
| temple tanks ("Temple tanks and bazaars") | 3 | 136 | no tank in the catalogue |
| bazaars | 39 | 40 | markets in 80 towns; no bazaar house (only "Black market bazaar") |
| a quarter for each trade | 15 | 56 | none by that name |
| guilds and craft corporations | 107 | 0 | craft guilds in 72 |
| temples, shrines, monasteries, pilgrims | 83, 27, 46, 62 | 12, 0, 0, 0 | houses of worship in 135 (shown "House of worship") |
| festivals | 10 | 0 | |
| elephant or cavalry yards | elephants 10, cavalry 27, all on the Economics tab (a demand line) | 0 | stable district in 44; no elephant yard |
| cotton, spices | 5, 66 | 0 | weavers, dyers or fullers in 63 |
| rice | 1 | 3 | no rice good, field or house |
| irrigation, wells and water channels | 9, 140 | 88, 0 | water works in 140 |
| street kitchens | 0 | 93 | none |
| credit and moneylenders, caravans | 76, 69 | 0 | caravanserai only on desert |
| monsoon | 21 (a tradition adjective) | 0 | |
| ghats, arcades, courtyards | 0, 0, 5 | 0 | |

**The goods, read by the engine step's buckets** (`src/data/goodBuckets.js`, ENGINE STEP 5 unit 3; `sa-goods.mjs`).
The goods' table keys 214 goods. Of a South Asian table's own goods it keys spices (luxury), dyes (luxury), gems and
cut gems (luxury), silk cocoons (raw material) and palm sugar (food), and no rice, cotton, pulses, millet, wheat,
ghee, sesame, indigo, pepper, sandalwood, teak, muslin, betel, coconut or jute. It keys grain, flour, bread, ale,
beer and wine as food. So a South Asian town's trade lists can name its spices as a luxury, but its cotton and its
rice only through the demand table's phrases ("Fine cotton and muslin", "Dried rice and provisions",
`demandProfile.js:26, 54`), never as a good the account weighs. Over the 74, the lists that read as another world's:
"Grapes and must" imported in 15 towns (beside a vintner in 40 of 140), "Incense, ritual oil, and vestment
materials" in 12 (and 5 more under a longer name), wool imported in 18 and exported in 16, milled flour exported in 9. Wool was traded in the north and
is soft; grapes, vestments and milled flour are not this table's.

**What appears and sits wrong**, read as a person of that world would read it:
- **The faith reads as Latin Christendom** wherever a writer outside the gate speaks: tithes and sacraments, the
  parish priest, godparents and weekly confession, abbots and abbesses, a stone cathedral with a bell tower over a
  town of tanks and bazaars. A South Asian town's sacred economy was the temple's endowment, gifts and land grants,
  festival patronage and feeding, which is what the profile itself says ("Festival patronage, feeding, waterworks,
  education, and ritual service make sacred institutions civic actors").
- **The table reads as northern Europe**: daily bread from the bakehouse, the miller and his flour, ale for
  households "where water is unsafe", pottage, porridge "and bread of the local grain", cheese and smoked meat.
  The profile says rice, wheat or millet, pulses, dairy, oils and spices; rice prints in one town outside it.
- **The butcher's default line is a respect question.** "Beef, pork, mutton" as the plain meat of a South Asian
  town (50 of 140) sets beef and pork first in a world where many households kept neither. A caricature in the
  other direction would be as wrong; a plain line that names what most of that world's butchers sold (goat,
  mutton, fowl) is what would read true.
- **The government and estate words are a European kingdom's**: Ducal Governorship, the castellan, aldermen, an
  elected reeve, escaped serfs, a noble fief. The culture's own office table already gives Faujdar, Subahdar,
  Sabhapati, Nagarsheth and Senapati; the government's NAME is drawn culture-blind (`rulingStructure.js:127`).
- **European houses of the shared catalogue** print in South Asian towns: brewery or alehouse (58), vintner (40),
  the druid's grove council with "Druidic consultation" and its "Grove-Warden" (32), colosseum and gladiatorial
  school (25), opera house (23), bardic college (43). The owner's scope law keeps the catalogue setting-agnostic,
  so these are generic fantasy rather than another culture's world, except the druid's, which is one religion's.
  They are named for the owner to judge, not counted as leaks.
- **The naming list** (`namingData.js:2997`): the settlement suffix "grad" is Slavic and names 5 of 140 towns
  (Umagrad, Radhagrad, Amargrad, Gangagrad, Indragrad); "Kaur" stands in the shared surname list and prints after a
  man's name in 25 towns, where it is a Sikh woman's name; the title table names the smuggler "Chapri", a modern
  slur, and the templar "Kshatriya", a varna, and names the archmage "Mahapurohit", a high priest. The last three
  printed in none of the 140 (`sa-naming.mjs`), so they are latent, and still defects. The given names are mostly
  modern (Rakesh, Pankaj, Pooja, Sneha) against a description that says "Gupta, Chola and Rajput period"; that is
  plausibility, not a leak, and is the owner's to weigh.

## (4) THE STAPLE AND ITS WORDS, MEASURED AND NOT BUILT

**The mix under the rule as ruled** (E-143 point 5 (B), E-144 point 3; wet ground strict as the staple reader reads
it: a fertile floodplain available, riverside terrain, or coastal terrain with marshlands; `sa-staple.mjs`):

| tier | births | wet: rice .8, bread grain .2 | dry: bread grain (wheat or millet) 1 | wet, wide | food record names grain or mill today |
|---|---|---|---|---|---|
| thorp | 25 | 4 | 21 | 7 | 1 |
| hamlet | 19 | 1 | 18 | 5 | 5 |
| village | 24 | 2 | 22 | 3 | 5 |
| town | 27 | 2 | 25 | 5 | 4 |
| city | 22 | 2 | 20 | 5 | 6 |
| metropolis | 23 | 3 | 20 | 4 | 3 |
| all (74 banked / 66 fresh) | 140 | 14 (4 / 10) | 126 (70 / 56) | 29 | 24 |

By terrain, every riverside birth is wet (13 of 13) and one coastal birth of 22; no plains, hills, forest, mountain or
desert birth is. So under the rule as ruled, nine South Asian towns in ten read wheat or millet. That reads true of
the dry north-west and the Deccan, and the profile's own foodways line names "wheat or millet" beside rice. But the
profile's scope and foodways name tanks and irrigation, and tank-fed paddy is how the dry plains of the south grew
rice. **A QUESTION FOR THE CHAIR, NOT ASSUMED:** whether a South Asian town on plains or coastal ground whose roster
holds a water work, or whose profile line on tanks prints, counts as wet for the mix. Read wide (marshlands
anywhere), 29 of 140 would.

**Today's food words** (`sa-food-words.mjs`, over 140): rice prints in 4 towns, flatbread in 0, millet and wheat and
pulses in 3 each (all three only inside the profile's own sentence), bread in 96, flour in 139, porridge or pottage
in 29, a baker in 65, grain in 140. The food card's composed line is culture-blind (`foodways.js:28-34`): grain is
"bread from the home fields", "the field grain" or "porridge and bread of the local grain"; the mill is "flour from
the mill"; the herds are "cheese and smoked meat". The profile's rice sentence stands beside it only where both
grain and herds feed the town (3 of 140), because it names both; in those 3 it stands beside the composer's bread.

**THE WORD TABLE FOR THE STAPLE BUILDER.** For each starch, the words a South Asian town would print, by surface. Today's
words are cited; the candidates are words of that world in plain English, each the owner's to veto
(`WORDS-RULES.md`), and none is built here.

| surface (writer) | today, in every culture | rice | wheat or millet (as flatbread) | pulses |
|---|---|---|---|---|
| food card, own line (`foodways.js:29, 32`) | "bread from the home fields"; "the field grain"; "porridge and bread of the local grain"; "flour from the mill" | "rice from the home paddies"; "boiled rice"; "rice and its gruel" | "flatbread of the local wheat"; "millet flatbread"; "millet porridge" (millet porridge is of that world; bread porridge is not) | "lentils and other pulses"; "dal" if the word rules admit it |
| food card, profile's sentence (`cultureProfiles.js:426`) | "Rice, wheat or millet, pulses ..." kept only where grain and herds both feed | kept where rice is the staple, without the herds' condition | kept where wheat or millet is | kept beside either |
| daily life, dawn (`dailyLife/dawnWork.js:115-116, 130`) | "The bakers have their ovens lit before first light"; "the first grain goes out to be ground" | "The rice is set to soak and the pounders start before first light" | "The hand-mills are turning in the doorways before first light" | "The pulses are picked over and set to soak" |
| daily life, table (`dailyLife/foodCulture.js:66, 82, 85, 109`) | "Bread is the mainstay of the table"; "fresh bread every day"; "so bread is never wasted"; "the bread is thinner" | "Rice is the mainstay of the table"; "the rice is thinner" | "Flatbread is the mainstay of the table, with whatever else the household can add to it" | "The dal is thin" |
| services (`institutionServices.js:1126, 1474, 714, 1328`) | "Grind grain into flour for bread"; "Daily bread. The staple food of most people."; "Pottage, bread ..."; "from pottage to roasted meats" | "Husked rice. The staple food of most people."; "Rice and whatever the household pot holds" | "Flour for the day's flatbread"; "Griddle bread, baked to order" in a city | "Lentils and pulses, sold by measure" |
| the mill row and its words (`institutionalCatalog.js:610`; `institutionDescVariants.js:50-51`; `institutionServices.js:1775`) | "Must travel to manor/village mill. Home grinding often illegal."; "the manor's or the village's must serve" | the rice huller (STAPLE BUILD 1's U5); "Paddy husked at home or by the village's pounders" | "Grain ground at home on the hand-mill; a water mill where the hills give a stream" (home grinding was the rule, not forbidden) | none |
| houses and faces (`faceHonorifics.js:73`; catalogue "Bakers (5-15)", "Mills (2-5)") | "Master Miller"; "Bakers"; "Mills" | "rice merchant"; "the husker" | "flatbread bakers" in a city of Indo-Persian court; "the grinder" | "pulse dealer" |
| NPC secrets (`titleSecretsPresentations.js:59, 343-347`) | loaves under weight; sawdust in the loaves; chalk in the flour | "Wets the rice before it is weighed"; "Mixes broken grains and grit into the best rice" | "Mixes chaff into the flour when it is dear" | "Short-measures the lentils" |
| famine and history (`stressTypes.js`, the food band's lines) | "The grain harvest failed this year"; "bread is short" | "The rice harvest failed" | "The wheat (millet) harvest failed" | |
| arrival (`narrativeData.js:80`) | "woodsmoke and bread and livestock" | "woodsmoke and boiling rice and cattle" | "woodsmoke and griddle bread and cattle" | |

The staple builder's words should key the staple (rice, bread grain, maize) AND, for bread grain, the culture: the
same grain is a loaf in a Germanic town and a flatbread in a South Asian one. The mill is the sharpest case: under (B)
the mill scales with the bread-grain share, and nine South Asian towns in ten are all bread grain, so they keep a
miller and his mill, where that world ground at home on a hand-mill and kept water mills in the hills. Whether the
mill row stands as the house, or as its face changes, is the chair's to rule with the staple builder's U5 and U6.

## (5) THE PROPOSAL: A BUILDER'S UNITS, IN ORDER

Each unit red first (the test shown red at the base), cured, a plant that reds it, the plant taken out and the
file's sha256 shown equal. Each is a print-time reading where it can be: the stored line stays, the reader shows the
culture's line, old towns are read and not rewritten, and nothing stored moves. Each changes visible words, so each
goes old beside new into its STATE for the owner's veto, and each runs the page census's walker by name before its
push. "Over the 720" names the banked births a unit moves: the five non-European cultures are 338 of 720 (arabic 60,
east_asian 67, mesoamerican 55, south_asian 74, steppe 82, by `sa-corpus-scan.mjs`).

1. **U1, THE CHURCH WORDS' REMAINING WRITERS.** Widen the existing gate (`churchWordCultures.js :: churchWordsHeld`)
   to every writer in the church rows above, each reading the town's culture at print, as `chainNeedShown.js` and
   `institutionDescShown.js` already do; the print's tag reads the same gate. The abbot and abbess take the plain
   word the chair names (the display seam's own collision guard applies). Moves: printed lines only, in the five
   non-European cultures' towns: in the South Asian 74, 70 towns and 619 lines today; the other four are not
   measured here and are measured in the unit. No stored field. Touches `institutionServices.js`, `npcData.js`,
   `rulingStructure.js`, `faithReading.js`, `crisisCast.js`, `stressTypes.js`, `structuralValidator.js`,
   `safetyProfile.js`, `servicesGenerator.js`, `factionDynamics.js`, `governanceNarrative.js`,
   `factionStanding.js`, `economicState.js`, `faceHonorifics.js`, `src/pdf/sections/Institutions.jsx`. Several of
   these lines are stored at birth, so the reading must sit where they print; where a line has no print-time home,
   the unit names it and stops for the chair. The look's lanes own visitor words: every changed line goes to them.
2. **U2, THE MEAT LINE.** "Fresh meat: Beef, pork, mutton" read by culture at print (`institutionServices.js:599,
   1882`): a South Asian butcher's line that names goat, mutton and fowl. The Arabic culture has the same question of
   pork and is named for the chair. Moves: 29 of the 74, one line each.
3. **U3, THE ESTATE AND GOVERNMENT WORDS.** The government's name (`rulingStructure.js:127`, "Ducal Governorship",
   "Noble Governorship"; `governanceNarrative.js:59`, "Elected Reeve") read through the culture's office table at
   print, the way `officeTitleIn` reads a holder's title; the castellan, the alderman, the noble fief and the
   escaped serfs given the culture's plain word. Moves: 43 of the 74, printed lines only. The government's name is
   stored in the power structure, so this is a display reading, never a rename of the stored name, which readers
   match on (the display seam's own rule).
4. **U4, THE NAMING LIST.** Three defects in `namingData.js` south_asian: the suffix "grad" replaced in place by a
   South Asian one (the list keeps 30 entries, so only the births that drew it move: 5 of 140 here; a saved town keeps
   its name); "Kaur" kept to women; the titles "Chapri", "Kshatriya" and "Mahapurohit" (archmage) replaced. This moves
   stored names of new births only, so it is the one unit whose figures are the owner's to sign (COMMON point 8):
   the names and census rows it moves are listed old beside new and nothing is re-recorded.
5. **U5, THE PROFILE'S PROMISES.** (a) The dead bias: the profile's `temple` keyword reaches no catalogue name; read
   it against the houses of worship's family (and Mesoamerican's the same). This moves rosters, a little, in the 74
   South Asian and 55 Mesoamerican births, named red. (b) The tank and the bazaar as faces of houses a town already
   holds: a water work beside a house of worship shows as a temple tank, a market as a bazaar, in a South Asian
   town, at print, by the display seam's facet idiom. No new house, no new stored field. Words for the owner.
   (c) One plain line for each silent profile surface (sacred life, defence, details), with no house claimed. New
   visitor words for the owner.
6. **U6, THE FOOD WORDS.** Not before STAPLE BUILD 1's word unit (its U6) and never on its lane. Its words key the
   staple; this unit adds the culture for bread grain (the word table above) and the South Asian lines of the food
   card, daily life, services, the mill row and the secrets. Moves: in the 74 every town today prints bread or mill
   words (2,775 lines); the unit measures its exact move once U6's reader exists.

**What is NOT proposed:** no new catalogue house (a tank, a bazaar or an elephant yard as a house would be a new
stored shape, the owner's to grant); no change to the shared catalogue's European houses (brewery, colosseum,
opera, the grove council), which the owner's scope law keeps setting-agnostic and which are named for his judging;
no climate field; no change to the staple rule, which waits on the chair's answer to the one question in (4).

## APPENDIX: THE TOOLS AND THEIR OUTPUT

- `tools/sa-corpus-scan.mjs <out.json>`: the banked plan's cultures (about two minutes).
- `tools/sa-render.mjs <plan.json> <outDir> 4` with `tools/sa-render.census.jsx`: the 140 dossiers and their print
  (about five minutes with four workers). The plan is the scan's South Asian rows plus the fresh rows named above.
- `tools/sa-parity.mjs`: question (1), the tables by count.
- `tools/sa-bias-reach.mjs`: question (1), the bias keywords against the catalogue.
- `tools/sa-leaks.mjs <outDir> --cluster [--prefix=r2]`: question (2).
- `tools/sa-promises.mjs <outDir>`: question (3).
- `tools/sa-naming.mjs <outDir>`: questions (2) and (3), the naming list's defects and the European houses.
- `tools/sa-staple.mjs <plan.json>`: question (4), the mix (about one minute).
- `tools/sa-food-words.mjs <outDir>`: question (4), today's food words.
- `tools/sa-goods.mjs <outDir>`: question (3), the goods by the buckets and the banked 74's trade lists.

Two runs of the render (before and after the print was added) gave byte-equal dossier views in 140 of 140 files: the births are deterministic. The
outputs follow, the long tables cut to their heads.

### `sa-parity.mjs`

Per culture (same order):

| measure | germanic | latin | celtic | arabic | norse | slavic | east_asian | mesoamerican | south_asian | steppe | greek |
|---|---|---|---|---|---|---|---|---|---|---|---|
| cultureProfiles.js builtForm lines | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| cultureProfiles.js builtForm lines with no needs (print anywhere) | 2 | 1 | 2 | 2 | 1 | 2 | 2 | 1 | 1 | 2 | 0 |
| cultureProfiles.js civicPattern lines | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| cultureProfiles.js civicPattern lines with no needs (print anywhere) | 1 | 1 | 2 | 1 | 1 | 2 | 2 | 1 | 2 | 1 | 1 |
| cultureProfiles.js exchangePattern lines | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| cultureProfiles.js exchangePattern lines with no needs (print anywhere) | 2 | 1 | 2 | 2 | 1 | 1 | 2 | 2 | 1 | 0 | 1 |
| cultureProfiles.js foodways lines | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| cultureProfiles.js foodways lines with no needs (print anywhere) | 2 | 1 | 2 | 2 | 2 | 1 | 2 | 1 | 1 | 2 | 1 |
| cultureProfiles.js sacredLife lines | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| cultureProfiles.js sacredLife lines with no needs (print anywhere) | 0 | 1 | 1 | 0 | 2 | 1 | 2 | 1 | 0 | 2 | 2 |
| cultureProfiles.js defensePattern lines | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| cultureProfiles.js defensePattern lines with no needs (print anywhere) | 2 | 1 | 1 | 0 | 1 | 1 | 2 | 1 | 0 | 0 | 2 |
| cultureProfiles.js socialTexture lines | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| cultureProfiles.js socialTexture lines with no needs (print anywhere) | 2 | 2 | 1 | 2 | 2 | 2 | 2 | 2 | 2 | 1 | 1 |
| cultureProfiles.js architecturalDetails lines | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| cultureProfiles.js architecturalDetails lines with no needs (print anywhere) | 2 | 0 | 3 | 1 | 0 | 1 | 1 | 1 | 0 | 3 | 1 |
| cultureProfiles.js institutionBias categories | 2 | 3 | 3 | 2 | 2 | 2 | 3 | 3 | 4 | 2 | 3 |
| cultureProfiles.js institutionBias keywords | 4 | 4 | 4 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| cultureProfiles.js lines with a twin | 1 | 3 | 0 | 2 | 1 | 1 | 2 | 2 | 3 | 0 | 4 |
| namingData.js settlementPrefixes | 30 | 30 | 30 | 30 | 30 | 30 | 30 | 30 | 30 | 30 | 30 |
| namingData.js settlementSuffixes | 30 | 30 | 30 | 30 | 30 | 30 | 30 | 30 | 30 | 30 | 30 |
| namingData.js maleNames | 119 | 111 | 94 | 111 | 100 | 110 | 110 | 81 | 100 | 90 | 89 |
| namingData.js femaleNames | 103 | 85 | 80 | 87 | 86 | 89 | 84 | 73 | 90 | 68 | 82 |
| namingData.js surnames | 96 | 84 | 88 | 68 | 67 | 91 | 84 | 67 | 82 | 62 | 68 |
| namingData.js titles | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 |
| cultureOfficeTitles.js families | 6 | 7 | 5 | 7 | 6 | 7 | 6 | 5 | 9 | 6 | 6 |
| cultureOfficeTitles.js filled cells at thorp | 2 | 1 | 2 | 2 | 0 | 3 | 1 | 2 | 2 | 1 | 1 |
| cultureOfficeTitles.js filled cells at hamlet | 2 | 1 | 2 | 2 | 0 | 3 | 1 | 2 | 2 | 1 | 1 |
| cultureOfficeTitles.js filled cells at village | 2 | 3 | 3 | 4 | 5 | 4 | 3 | 3 | 4 | 3 | 1 |
| cultureOfficeTitles.js filled cells at town | 5 | 7 | 5 | 6 | 5 | 7 | 6 | 5 | 8 | 6 | 6 |
| cultureOfficeTitles.js filled cells at city | 6 | 7 | 3 | 7 | 6 | 7 | 6 | 3 | 6 | 6 | 6 |
| cultureOfficeTitles.js filled cells at metropolis | 6 | 7 | 3 | 7 | 6 | 7 | 5 | 3 | 6 | 6 | 5 |
| cultureOfficeTitles.js distinct title words | 11 | 16 | 7 | 9 | 6 | 10 | 8 | 6 | 11 | 6 | 7 |
| faceHonorifics.js roles styled | 1 | 5 | 4 | 9 | 5 | 8 | 1 | 3 | 4 | 4 | 3 |
| arrivalProse.js ARRIVAL_PEOPLE lines | 7 | 7 | 7 | 8 | 8 | 8 | 8 | 8 | 8 | 8 | 8 |
| traditionCorpus.js adjectives | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| traditionCorpus.js entries | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| demandProfile.js faction tables keyed | 6 | 6 | 6 | 6 | 6 | 6 | 6 | 6 | 6 | 6 | 6 |
| demandProfile.js goods named | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 |
| settlementQuickGuide.js keyed entries | 1 | 1 | 1 | 1 | 3 | 2 | 1 | 2 | 2 | 1 | 3 |

### `sa-bias-reach.mjs`

catalogue names read: 282

| culture | keyword | weight | catalogue names reached | examples |
|---|---|---|---|---|
| germanic | guild | 1.12 | 18 | Merchant guilds (3-8); Merchant guilds (15-40); Merchant guilds (50-100+); Carriers' guild |
| germanic | hall | 1.08 | 7 | Carriers' hiring hall; City hall; Town hall; Free company hall |
| germanic | smith | 1.08 | 3 | Blacksmiths (3-10); Resident smith (part-time); Blacksmith |
| germanic | brewery | 1.06 | 1 | Brewery |
| latin | council | 1.1 | 3 | Elder Grove Council; Town council; Mayor and council |
| latin | court | 1.08 | 3 | Courthouse; Multiple courthouses; Multiple court buildings |
| latin | bath | 1.12 | 1 | Public bathhouse |
| latin | market | 1.06 | 12 | Fish market; Weekly market; Periodic market; Daily markets |
| celtic | grove | 1.14 | 1 | Elder Grove Council |
| celtic | bard | 1.16 | 1 | Bardic college |
| celtic | earthwork | 1.12 | 1 | Palisade or earthworks |
| celtic | livestock | 1.06 | 0 |  |
| arabic | caravan | 1.16 | 3 | Caravanserai; Caravan masters' exchange; Caravaneer's post |
| arabic | market | 1.08 | 12 | Fish market; Weekly market; Periodic market; Daily markets |
| arabic | water | 1.12 | 4 | Water source; Multiple water sources; Aqueduct or water system; Advanced water infrastructure |
| arabic | bath | 1.08 | 1 | Public bathhouse |
| arabic | library | 1.06 | 1 | Great library |
| norse | ship | 1.16 | 2 | Shipyard; Airship docking (high magic) |
| norse | dock | 1.1 | 2 | Docks/port facilities; Airship docking (high magic) |
| norse | hall | 1.12 | 7 | Carriers' hiring hall; City hall; Town hall; Free company hall |
| norse | fish | 1.08 | 4 | Fisher's landing; Fishing community; Fishmonger; Fish market |
| norse | militia | 1.06 | 1 | Citizen militia |
| slavic | timber | 1.1 | 0 |  |
| slavic | bath | 1.14 | 1 | Public bathhouse |
| slavic | river | 1.08 | 3 | River ferry; River boatyard; Barge and river transport company |
| slavic | granary | 1.08 | 2 | Town granary; State granary complex |
| slavic | communal | 1.08 | 1 | Communal root cellar |
| east_asian | granary | 1.12 | 2 | Town granary; State granary complex |
| east_asian | guild | 1.08 | 18 | Merchant guilds (3-8); Merchant guilds (15-40); Merchant guilds (50-100+); Carriers' guild |
| east_asian | school | 1.08 | 1 | Gladiatorial school |
| east_asian | canal | 1.12 | 0 |  |
| east_asian | garden | 1.08 | 0 |  |
| mesoamerican | market | 1.1 | 12 | Fish market; Weekly market; Periodic market; Daily markets |
| mesoamerican | temple | 1.1 | 0 |  |
| mesoamerican | garden | 1.08 | 0 |  |
| mesoamerican | causeway | 1.12 | 0 |  |
| mesoamerican | reservoir | 1.1 | 0 |  |
| south_asian | market | 1.08 | 12 | Fish market; Weekly market; Periodic market; Daily markets |
| south_asian | textile | 1.12 | 1 | Weavers/Textile workers |
| south_asian | water | 1.1 | 4 | Water source; Multiple water sources; Aqueduct or water system; Advanced water infrastructure |
| south_asian | temple | 1.08 | 0 |  |
| south_asian | caravan | 1.06 | 3 | Caravanserai; Caravan masters' exchange; Caravaneer's post |
| steppe | stable | 1.16 | 3 | Stable district; Stable yard; Stable master |
| steppe | horse | 1.16 | 0 |  |
| steppe | caravan | 1.14 | 3 | Caravanserai; Caravan masters' exchange; Caravaneer's post |
| steppe | pasture | 1.12 | 0 |  |
| steppe | market | 1.05 | 12 | Fish market; Weekly market; Periodic market; Daily markets |
| greek | council | 1.08 | 3 | Elder Grove Council; Town council; Mayor and council |
| greek | market | 1.08 | 12 | Fish market; Weekly market; Periodic market; Daily markets |
| greek | theater | 1.12 | 2 | Theaters; Multiple theaters |
| greek | dock | 1.08 | 2 | Docks/port facilities; Airship docking (high magic) |
| greek | academy | 1.06 | 1 | Academy of magic |

### `sa-leaks.mjs <outDir> --cluster` (all 140; the distinct lines cut to the first 60)

## sa-leaks over 140 South Asian dossiers (/tmp/claude-0/s/090394702247/scratchpad/render)

| family | towns with one or more | by tier | printed lines (with repeats across views) | distinct lines (digits masked) |
|---|---|---|---|---|
| church | 134 of 140 | {"city":22,"hamlet":19,"metropolis":23,"thorp":19,"town":27,"village":24} | 1210 | 367 |
| bread | 140 of 140 | {"city":22,"hamlet":19,"metropolis":23,"thorp":25,"town":27,"village":24} | 5252 | 894 |
| meat | 71 of 140 | {"city":21,"hamlet":4,"metropolis":23,"town":19,"village":3,"thorp":1} | 268 | 27 |
| title | 3 of 140 | {"village":3} | 6 | 2 |
| estate | 75 of 140 | {"city":15,"metropolis":20,"thorp":25,"town":7,"village":8} | 1294 | 573 |
| name | 0 of 140 | {} | 0 | 0 |

### by surface (group/tab), printed lines

- bread: Print/Institutions 1056; Systems/Services 826; World/NPCs 741; Systems/Institutions 573; World/Relationships 365; Print/Services 349; Print/Notable NPCs 231; Systems/Economics 214; Systems/Power 207; Print/NPC Quick Reference 200; Print/Economics & Trade 157; Print/Identity & Daily Life 59; Print/Relationships 51; Print/Resources & Production 45; World/Daily Life 42; Print/Tonight 17; Systems/Resources 11; World/History 10; Summary/Crisis 10; Summary/Overview 7; Summary/Plot Hooks 7; Print/Plot Hooks & Quests 7; World/Traditions 6; Systems/Magic 6; Print/58 5; Print/38 5; Systems/Outlook 4; Print/4 4; Print/30 4; Print/70 3; Print/46 3; Print/18 2; Print/15 2; Print/11 2; Print/Struggling 2; Print/60 2; Print/16 2; Print/5 2; Print/40 1; Print/65 1; Print/Viability Assessment 1; Print/158 1; Print/42 1; Print/43 1; Print/455 1; Print/Wealthy 1; Print/Poor 1; Print/55 1; Print/50 1; Print/448 1; Print/57 1
- church: Print/Institutions 307; World/Relationships 142; Print/Economics & Trade 94; Systems/Power 79; Systems/Institutions 48; Systems/Economics 47; World/NPCs 47; World/Faith 47; Print/NPC Quick Reference 46; Print/Notable NPCs 46; Summary/Overview 43; Print/Relationships 39; Systems/Services 36; Print/Tonight 31; Summary/Crisis 26; Print/Identity & Daily Life 20; World/Traditions 13; Summary/Plot Hooks 12; Print/Plot Hooks & Quests 12; Print/58 9; Print/40 7; Print/30 6; Systems/Defense 5; Print/18 5; Print/65 4; Print/50 4; Print/0 4; Print/2 3; Print/4 3; Print/53 2; World/History 2; Print/35 2; Print/41 2; Print/19 2; Print/80 1; Print/47 1; Print/85 1; Print/67 1; Print/46 1; Print/17 1; Print/15 1; Print/16 1; Print/36 1; Print/88 1; Print/68 1; Print/37 1; Print/38 1; Print/Overview 1; Print/57 1
- meat: Systems/Services 104; Print/Institutions 104; Print/Economics & Trade 26; Print/Services 25; Systems/Resources 5; Print/Resources & Production 4
- estate: World/NPCs 340; Systems/Power 187; World/Relationships 140; Print/Institutions 106; Print/Notable NPCs 101; Systems/Institutions 50; Print/NPC Quick Reference 40; Print/Tonight 28; Summary/Overview 27; Print/Identity & Daily Life 25; Summary/Plot Hooks 19; Print/Plot Hooks & Quests 19; World/Traditions 18; Print/30 16; Print/Relationships 15; Print/Overview 15; Print/0 15; Print/58 14; World/Daily Life 13; Print/17 12; Summary/Crisis 11; Print/Power Structure 10; Print/88 9; Print/19 9; World/History 8; Print/73 8; Print/50 8; Print/18 7; Print/Dangerous - Plague Unrest - Plague Condi 2; Print/Moderate 1; Print/Safe 1; Print/703 1; Print/65 1; Print/85 1; Print/199 1; Print/31 1; Print/11 1; Print/Dangerous - Monster Threat 1; Print/35 1; Print/403 1; Print/41 1; Print/Very Safe 1; Print/Volatile - Political Fracture 1; Print/238 1; Print/214 1; Print/Dangerous - Famine Conditions 1; Print/77 1; Print/Quarantined - Plague Conditions 1; Print/Suspicious - Religious Upheaval 1; Print/5 1; Print/2 1
- title: Systems/Institutions 3; World/NPCs 3

### by word (lower case), towns and printed lines

| family | word | towns | lines | surfaces |
|---|---|---|---|---|
| bread | mill | 129 | 638 | Systems/Institutions; Print/Institutions; World/NPCs; Systems/Services; Systems/Power; Systems/Economics; Print/Economics & Trade; Print/Services; Print/Notable NPCs; World/Daily Life; Print/Identity & Daily Life; Summary/Crisis; Summary/Plot Hooks; Print/Tonight; Print/Plot Hooks & Quests; Systems/Resources; Print/Resources & Production; World/History; Print/158; Print/455; Print/448 |
| bread | milling | 110 | 512 | Systems/Institutions; Systems/Services; Print/Services; Print/Institutions; Systems/Resources; Print/Resources & Production |
| bread | flour | 103 | 321 | Systems/Services; Print/Institutions; World/NPCs; Print/Economics & Trade; Systems/Economics; Print/Resources & Production; Print/Services; Summary/Overview; Print/Struggling; Print/Wealthy; Print/Poor; Print/Identity & Daily Life; Systems/Institutions; Systems/Resources; Print/Notable NPCs |
| bread | miller | 96 | 701 | Systems/Institutions; World/NPCs; World/Relationships; Print/NPC Quick Reference; Print/Notable NPCs; Print/Relationships; World/History; Print/Tonight; Systems/Power; Print/38; Print/18; Print/4; Print/43; Print/55; Print/58; Print/50; Print/57; Print/40; Print/65; Print/46; Print/42; Print/70; Print/15; Print/30; Print/16; Print/11; World/Traditions; Summary/Crisis; Print/5 |
| bread | ale | 82 | 723 | Systems/Institutions; Print/Institutions; Systems/Services; Print/Services; Systems/Economics; World/NPCs; Print/Economics & Trade; Systems/Power; Print/Notable NPCs; World/Daily Life; Print/Identity & Daily Life |
| bread | bread | 79 | 460 | Systems/Services; World/Daily Life; Print/Identity & Daily Life; Print/Services; Print/Institutions; World/NPCs; Systems/Institutions; Systems/Economics; Print/Notable NPCs; Summary/Overview; Systems/Resources; Print/Resources & Production; Summary/Plot Hooks; Print/Tonight; Print/Plot Hooks & Quests; Systems/Magic |
| bread | mills | 73 | 414 | Systems/Services; Systems/Power; Print/Institutions; Systems/Economics; Print/Economics & Trade; World/NPCs; World/Daily Life; Print/Identity & Daily Life; Print/Services; Systems/Outlook; Print/11; Print/30; Print/46; Print/5; Print/Viability Assessment; Print/Notable NPCs; Summary/Overview; Summary/Crisis; Print/Tonight |
| bread | baker | 52 | 333 | Systems/Institutions; World/NPCs; World/Relationships; Print/NPC Quick Reference; Print/Notable NPCs; Systems/Power; Print/70; Print/Relationships; Summary/Crisis; Print/18; Print/60 |
| bread | brewer | 52 | 348 | Systems/Institutions; World/NPCs; World/Relationships; Print/Relationships; Print/NPC Quick Reference; Print/Notable NPCs; World/History; Systems/Power; Print/58; Systems/Services; Print/Institutions |
| bread | bakers | 52 | 264 | Systems/Services; Systems/Power; Print/Institutions; Print/Economics & Trade; Systems/Economics; World/NPCs; Print/70; Systems/Institutions; Print/Services; World/Daily Life; Print/Identity & Daily Life; Print/60; Summary/Crisis; Print/Tonight; Summary/Overview |
| bread | brewery | 48 | 291 | Systems/Services; Print/Institutions; Print/Economics & Trade; Systems/Economics; Systems/Power; World/NPCs; Print/Services; Print/58; Systems/Institutions |
| bread | bakehouses | 39 | 78 | Systems/Institutions; Print/Institutions |
| bread | loaves | 32 | 32 | World/NPCs |
| bread | pottage | 21 | 42 | Systems/Services; Print/Institutions |
| bread | beer | 16 | 24 | Print/Economics & Trade; Systems/Economics |
| bread | porridge | 9 | 18 | Systems/Economics; Print/Identity & Daily Life |
| bread | barley | 3 | 24 | Systems/Institutions; Print/Institutions; Systems/Services; Print/Services |
| bread | brewers | 3 | 3 | World/NPCs |
| bread | alehouses | 2 | 4 | Systems/Services; Print/Institutions |
| bread | alehouse | 2 | 21 | Systems/Services; Systems/Economics; Systems/Power; Print/Institutions; Print/Economics & Trade; World/NPCs; Print/Notable NPCs; Print/Tonight; Print/Services; World/Daily Life; Print/Identity & Daily Life |
| bread | oats | 1 | 1 | World/NPCs |
| church | church | 134 | 403 | Systems/Power; Print/53; Print/Institutions; Print/65; Print/58; Print/80; Print/40; Print/30; Print/35; Print/41; Print/88; Print/18; Print/50; Print/19; Summary/Overview; Print/Tonight; Systems/Services; Systems/Defense; Print/38; Print/2; Print/4; Print/0; Summary/Crisis; World/NPCs; Print/47; Print/85; Print/Identity & Daily Life; Print/67; Print/46; Print/17; Print/15; Print/16; Print/36; Print/68; Print/37; Print/57 |
| church | tithes | 58 | 212 | Systems/Economics; World/Faith; Print/Economics & Trade; Systems/Power; Print/Institutions |
| church | parish | 38 | 69 | Systems/Services; Print/Institutions |
| church | cathedral | 27 | 50 | Summary/Overview; Print/Institutions |
| church | abbess | 26 | 191 | Systems/Institutions; Systems/Power; World/NPCs; World/Relationships; World/Traditions; Print/NPC Quick Reference; Print/Notable NPCs; World/History; Print/Relationships; Print/Tonight; Print/0 |
| church | tithe | 21 | 28 | Print/Institutions; Summary/Crisis; Print/Tonight; Print/Overview |
| church | abbot | 20 | 165 | Systems/Institutions; World/NPCs; World/Relationships; Print/NPC Quick Reference; Print/Notable NPCs; Systems/Power; World/Traditions; Print/Relationships; World/History; Print/65; Print/2 |
| church | godparent | 18 | 36 | World/Relationships; Print/Relationships |
| church | parishes | 18 | 18 | Print/Institutions |
| church | parishioner | 7 | 14 | Summary/Plot Hooks; Print/Plot Hooks & Quests |
| church | bishop | 7 | 7 | Print/Institutions |
| church | churches | 5 | 5 | Systems/Power |
| church | confession | 3 | 6 | World/Relationships; Print/Relationships; Summary/Plot Hooks; Print/Plot Hooks & Quests |
| church | chaplain | 3 | 6 | Summary/Plot Hooks; Print/Plot Hooks & Quests |
| estate | castellan | 30 | 187 | World/Relationships; Print/Relationships; Print/NPC Quick Reference; Print/Notable NPCs; Systems/Power; Print/58; World/History; Print/35; Systems/Institutions; Print/50; Print/5 |
| estate | manor | 26 | 52 | Systems/Institutions; Print/Institutions |
| estate | duke | 12 | 30 | Systems/Institutions; Print/Institutions; Systems/Power; Print/58; Print/73; Print/30; Print/17; Print/88; Print/18; Print/0; Print/19 |
| estate | ducal | 9 | 823 | Summary/Overview; Summary/Plot Hooks; Print/Overview; Print/Tonight; Print/Plot Hooks & Quests; Systems/Institutions; Print/Institutions; Systems/Power; Print/58; Print/Moderate; Print/NPC Quick Reference; Print/Notable NPCs; Print/Safe; Print/73; Print/Dangerous - Plague Unrest - Plague Condi; Print/30; Print/17; Print/Very Safe; Print/88; Print/Volatile - Political Fracture; Print/18; Print/Dangerous - Famine Conditions; Print/0; Print/Quarantined - Plague Conditions; Print/19; World/NPCs; World/Relationships; World/Daily Life; Print/Identity & Daily Life; World/Traditions; Print/Power Structure; World/History; Print/703; Summary/Crisis; Print/403 |
| estate | castle | 7 | 7 | Print/Identity & Daily Life |
| estate | alderman | 5 | 53 | Systems/Institutions; Systems/Power; Print/65; World/NPCs; Print/Notable NPCs; World/Relationships; Print/Tonight; Print/85; Print/11; Print/41; Print/2 |
| estate | serfs | 5 | 20 | World/Traditions; World/History; Print/Identity & Daily Life; Print/199; Print/31; Print/238; Print/214; Print/77 |
| estate | reeve | 3 | 120 | Summary/Overview; Summary/Crisis; Print/Tonight; Systems/Institutions; Systems/Power; Print/30; Print/Dangerous - Monster Threat; Print/Institutions; Print/NPC Quick Reference; Print/Notable NPCs; Print/Suspicious - Religious Upheaval; Print/50; World/NPCs; World/Relationships; World/Daily Life; Print/Identity & Daily Life; World/Traditions; Print/Power Structure; Summary/Plot Hooks; Print/Plot Hooks & Quests |
| estate | aldermen | 1 | 2 | Systems/Power; Print/0 |
| meat | beef | 50 | 100 | Systems/Services; Print/Institutions |
| meat | pig | 49 | 150 | Systems/Services; Print/Institutions; Print/Services; Print/Economics & Trade; Systems/Resources; Print/Resources & Production |
| meat | boar | 9 | 18 | Systems/Services; Print/Institutions |
| title | archdruid | 3 | 6 | Systems/Institutions; World/NPCs |

### distinct lines, most towns first

| family | word | towns | surfaces | line (one seed) |
|---|---|---|---|---|
| church | Church | 134 | Print/Institutions | Church (r2r-city-10) |
| bread | Miller | 96 | World/NPCs | Master Miller (r2r-city-10) |
| bread | miller | 96 | Print/NPC Quick Reference; Print/Notable NPCs | the miller (r2r-city-10) |
| bread | Miller | 92 | Systems/Institutions | Connection: Master Miller Hari Sarkar (r2r-city-10) |
| bread | Mills | 72 | Systems/Services; Systems/Power; Print/Institutions; Systems/Economics; Print/Economics & Trade | Mills (r2r-city-10) |
| bread | miller | 71 | Print/Notable NPCs | · the miller (r2r-city-10) |
| bread | flour | 67 | Systems/Services | Grind grain into flour for bread and other foods. (r2r-city-10) |
| bread | flour | 67 | Print/Institutions | : Grind grain into flour for bread and other foods. (r2r-city-10) |
| bread | Baker | 52 | Systems/Institutions | Connection: Baker Rajani Sinha (r2r-city-10) |
| bread | Brewer | 52 | Systems/Institutions | Connection: Master Brewer Nalayani Upadhyay (r2r-city-10) |
| bread | Bakers | 52 | Systems/Services; Systems/Power; Print/Institutions; Print/Economics & Trade; Systems/Economics | Bakers (r2r-city-10) |
| bread | Brewer | 52 | World/NPCs | Master Brewer (r2r-city-10) |
| bread | Baker | 52 | World/NPCs | Baker (r2r-city-10) |
| bread | bread | 52 | Print/Services; Print/Institutions; Systems/Services | Fresh bread (r2r-city-10) |
| bread | brewer | 52 | Print/NPC Quick Reference; Print/Notable NPCs | the brewer (r2r-city-10) |
| bread | baker | 52 | Print/NPC Quick Reference; Print/Notable NPCs | the master baker (r2r-city-10) |
| bread | baker | 51 | Print/Notable NPCs | · the master baker (r2r-city-10) |
| bread | brewer | 50 | Print/Notable NPCs | · the brewer (r2r-city-10) |
| meat | Beef | 50 | Systems/Services | Beef, pork, mutton. Slaughtered and dressed on premises or nearby. (r2r-city-10) |
| meat | Beef | 50 | Print/Institutions | : Beef, pork, mutton. Slaughtered and dressed on premises or nearby. (r2r-city-10) |
| bread | Ale | 48 | Systems/Services; Print/Services; Print/Institutions | Ale production (r2r-city-10) |
| bread | Brewery | 48 | Systems/Services; Print/Institutions; Print/Economics & Trade; Systems/Economics; Systems/Power; World/NPCs | Brewery (r2r-city-10) |
| bread | bread | 48 | Systems/Services | Daily bread. The staple food of most people. Quality and price vary. (r2r-city-10) |
| bread | bread | 48 | Print/Institutions | : Daily bread. The staple food of most people. Quality and price vary. (r2r-city-10) |
| bread | ale | 47 | Systems/Economics | Meals, ale and lodging here depend on grain brought in. (r2r-city-10) |
| bread | milling | 45 | Systems/Services; Print/Services; Print/Institutions | Lumber milling (r2r-city-10) |
| bread | ale | 44 | Systems/Services | Bulk ale for taverns and households. Staple beverage where water is unsafe. (r2r-city-10) |
| bread | Bakers | 44 | World/NPCs | Bakers · member of Merchant Guild Council (r2r-city-10) |
| bread | ale | 44 | Print/Institutions | : Bulk ale for taverns and households. Staple beverage where water is unsafe. (r2r-city-10) |
| bread | ale | 44 | Systems/Services | Watertight barrels for ale, wine, salted meat, and fish. Essential packaging for trade. (r2r-city-11) |
| bread | ale | 44 | Print/Institutions | : Watertight barrels for ale, wine, salted meat, and fish. Essential packaging for trade. (r2r-city-11) |
| bread | milling | 44 | Systems/Services; Print/Institutions; Print/Services | Grain milling (a day away) (r2r-hamlet-24) |
| bread | mill | 44 | Systems/Services; Systems/Power; Print/Institutions; Systems/Economics; Print/Economics & Trade | Access to external mill (r2r-hamlet-24) |
| church | Tithes | 43 | Systems/Economics | Temple Tithes Tithes, offerings, and fees for burial and sacramental services collected by resident clergy. (r2r-city-10) |
| church | Tithes | 43 | Print/Economics & Trade | Temple Tithes (r2r-city-10) |
| church | Tithes | 43 | Print/Economics & Trade | Tithes, offerings, and fees for burial and sacramental services collected by resident clergy. (r2r-city-10) |
| bread | milling | 42 | Systems/Institutions | ServicesLumber milling (r2r-city-10) |
| bread | bread | 42 | Systems/Services | Fresh bread Vulnerable (r2r-city-10) |
| bread | Mills | 40 | World/NPCs | Mills · member of Merchant Guild Council (r2r-city-13) |
| meat | pig | 40 | Systems/Services | Smelt raw ore into pig iron and refined ingots ready for smithing. (r2r-city-10) |
| meat | pig | 40 | Print/Institutions | : Smelt raw ore into pig iron and refined ingots ready for smithing. (r2r-city-10) |
| bread | Brewery | 34 | World/NPCs | Brewery · member of Merchant Guilds (r2r-city-10) |
| bread | milling | 33 | Systems/Institutions | ServicesGrain milling (a day away) (r2r-hamlet-33) |
| bread | mill | 31 | Systems/Services | Grain carted to a mill outside the settlement and brought back as flour. (r2r-hamlet-33) |
| bread | mill | 31 | Print/Institutions | : Grain carted to a mill outside the settlement and brought back as flour. (r2r-hamlet-33) |
| bread | Bread | 30 | Print/Services | Grain & Bread (r2r-city-29) |
| estate | castellan | 30 | Print/NPC Quick Reference; Print/Notable NPCs | the castellan (r2r-city-11) |
| estate | castellan | 29 | Print/Notable NPCs | · the castellan (r2r-city-11) |
| bread | mill | 28 | World/NPCs | How they deal Talks freely about the harvest and who brought what to the mill; it is a good place to hear who is short this year. (r2r-city-32) |
| bread | Ale | 27 | Systems/Services | Ale, wine, and spirits across multiple establishments. (r2r-town-18) |
| bread | Ale | 27 | Print/Institutions | : Ale, wine, and spirits across multiple establishments. (r2r-town-18) |
| church | Abbess | 26 | Systems/Institutions | Connection: Abbess Padmini Shrivastava (r2r-city-10) |
| church | Abbess | 26 | World/NPCs | Abbess (r2r-city-10) |
| bread | Flour | 25 | Print/Economics & Trade; Print/Resources & Production | Flour (r2r-city-29) |
| meat | Pig | 25 | Print/Economics & Trade | Pig iron (r2r-metropolis-1) |
| bread | mill | 24 | World/NPCs | Secret: Sets the mill's toll by who is asking, and charges the families who owe money far more than the rest (r2r-city-13) |
| bread | milling | 24 | Systems/Services; Print/Services; Print/Institutions | Grain milling (r2r-village-1) |
| bread | Mill | 24 | Systems/Services; Systems/Economics; Print/Institutions; Print/Economics & Trade; Systems/Power | Mill (r2r-village-1) |
| church | abbess | 23 | Print/NPC Quick Reference | the senior abbess (r2r-city-10) |
| church | abbess | 23 | Print/Notable NPCs | · the senior abbess (r2r-city-10) |
| bread | bread | 22 | Systems/Institutions | ServicesFresh bread (r2r-city-13) |

### `sa-leaks.mjs <outDir> --cluster --prefix=r2` (the banked 74; tables only)

## sa-leaks over 74 South Asian dossiers (/tmp/claude-0/s/090394702247/scratchpad/render)

| family | towns with one or more | by tier | printed lines (with repeats across views) | distinct lines (digits masked) |
|---|---|---|---|---|
| church | 70 of 74 | {"city":11,"hamlet":8,"metropolis":12,"thorp":10,"town":16,"village":13} | 619 | 215 |
| bread | 74 of 74 | {"city":11,"hamlet":8,"metropolis":12,"thorp":14,"town":16,"village":13} | 2775 | 566 |
| meat | 37 of 74 | {"city":11,"hamlet":1,"metropolis":12,"town":12,"village":1} | 147 | 20 |
| title | 1 of 74 | {"village":1} | 2 | 2 |
| estate | 43 of 74 | {"city":8,"metropolis":12,"thorp":14,"town":5,"village":4} | 649 | 360 |
| name | 0 of 74 | {} | 0 | 0 |

### by surface (group/tab), printed lines

- bread: Print/Institutions 567; Systems/Services 444; World/NPCs 399; Systems/Institutions 312; World/Relationships 200; Print/Services 172; Print/Notable NPCs 125; Systems/Power 109; Print/NPC Quick Reference 109; Systems/Economics 98; Print/Economics & Trade 69; Print/Identity & Daily Life 33; Print/Relationships 31; World/Daily Life 26; Print/Resources & Production 21; World/History 7; Print/Tonight 7; Print/58 4; Summary/Overview 4; Systems/Resources 4; Print/30 4; Print/38 3; Print/70 2; Systems/Outlook 2; Print/18 2; Print/15 2; Summary/Crisis 2; Summary/Plot Hooks 2; Print/Plot Hooks & Quests 2; Print/11 2; Print/Struggling 2; Print/40 1; Print/65 1; Print/4 1; Print/Viability Assessment 1; Print/46 1; Print/158 1; Print/42 1; World/Traditions 1; Print/43 1
- church: Print/Institutions 163; World/Relationships 65; Print/Economics & Trade 52; Systems/Power 41; Systems/Economics 26; World/Faith 26; Summary/Overview 25; World/NPCs 24; Systems/Institutions 23; Print/NPC Quick Reference 23; Print/Notable NPCs 23; Systems/Services 22; Print/Relationships 17; Print/Identity & Daily Life 11; Summary/Plot Hooks 9; Print/Tonight 9; Print/Plot Hooks & Quests 9; Summary/Crisis 8; Print/40 6; World/Traditions 4; Systems/Defense 4; Print/30 4; Print/65 3; Print/58 3; Print/18 3; Print/53 2; World/History 2; Print/35 2; Print/41 2; Print/80 1; Print/47 1; Print/85 1; Print/67 1; Print/46 1; Print/17 1; Print/15 1; Print/16 1
- meat: Systems/Services 55; Print/Institutions 55; Print/Economics & Trade 17; Print/Services 16; Systems/Resources 2; Print/Resources & Production 2
- estate: World/NPCs 153; Systems/Power 96; World/Relationships 82; Print/Institutions 55; Print/Notable NPCs 49; Systems/Institutions 29; Print/NPC Quick Reference 20; Print/30 16; Summary/Overview 15; Print/58 14; Print/Identity & Daily Life 12; Print/17 12; Print/Tonight 11; Print/Relationships 10; World/Traditions 9; Print/Overview 9; Print/73 8; Summary/Plot Hooks 7; Print/Plot Hooks & Quests 7; World/Daily Life 6; Print/Power Structure 5; World/History 5; Summary/Crisis 5; Print/Dangerous - Plague Unrest - Plague Condi 2; Print/Moderate 1; Print/Safe 1; Print/703 1; Print/65 1; Print/85 1; Print/199 1; Print/31 1; Print/11 1; Print/Dangerous - Monster Threat 1; Print/35 1; Print/403 1; Print/41 1
- title: Systems/Institutions 1; World/NPCs 1

### by word (lower case), towns and printed lines

| family | word | towns | lines | surfaces |
|---|---|---|---|---|
| bread | mill | 68 | 335 | Systems/Institutions; Print/Institutions; World/NPCs; Systems/Services; Systems/Power; Systems/Economics; Print/Economics & Trade; Print/Services; Print/Notable NPCs; World/Daily Life; Print/Identity & Daily Life; Summary/Crisis; Summary/Plot Hooks; Print/Tonight; Print/Plot Hooks & Quests; Systems/Resources; Print/Resources & Production; World/History; Print/158 |
| bread | milling | 60 | 272 | Systems/Institutions; Systems/Services; Print/Services; Print/Institutions; Systems/Resources; Print/Resources & Production |
| bread | flour | 54 | 167 | Systems/Services; Print/Institutions; World/NPCs; Print/Economics & Trade; Print/Resources & Production; Systems/Economics; Print/Services; Summary/Overview; Print/Struggling; Print/Identity & Daily Life |
| bread | miller | 52 | 379 | Systems/Institutions; World/NPCs; World/Relationships; Print/NPC Quick Reference; Print/Notable NPCs; Print/Relationships; World/History; Print/Tonight; Systems/Power; Print/38; Print/18; Print/4; Print/43; Print/40; Print/65; Print/46; Print/42; Print/58; Print/15; Print/30; Print/11; World/Traditions |
| bread | bread | 44 | 252 | Systems/Services; World/Daily Life; Print/Identity & Daily Life; Print/Services; Print/Institutions; World/NPCs; Systems/Institutions; Systems/Economics; Print/Notable NPCs; Summary/Overview; Systems/Resources; Print/Resources & Production; Summary/Plot Hooks; Print/Tonight; Print/Plot Hooks & Quests |
| bread | ale | 43 | 372 | Systems/Institutions; Print/Institutions; Systems/Services; Print/Services; Systems/Economics; World/NPCs; Print/Economics & Trade; Systems/Power; Print/Notable NPCs |
| bread | mills | 39 | 217 | Systems/Services; Systems/Power; Print/Institutions; Systems/Economics; Print/Economics & Trade; World/NPCs; World/Daily Life; Print/Identity & Daily Life; Print/Services; Systems/Outlook; Print/11; Print/30; Print/Viability Assessment; Print/Notable NPCs |
| bread | baker | 29 | 194 | Systems/Institutions; World/NPCs; World/Relationships; Print/NPC Quick Reference; Print/Notable NPCs; Systems/Power; Print/70; Print/Relationships; Summary/Crisis; Print/18 |
| bread | bakers | 29 | 132 | Systems/Services; Systems/Power; Print/Institutions; Print/Economics & Trade; World/NPCs; Print/70; Systems/Institutions; Systems/Economics; Print/Services; World/Daily Life; Print/Identity & Daily Life |
| bread | brewer | 28 | 194 | Systems/Institutions; World/NPCs; World/Relationships; Print/Relationships; Print/NPC Quick Reference; Print/Notable NPCs; World/History; Systems/Power; Print/58; Systems/Services; Print/Institutions |
| bread | brewery | 25 | 155 | Systems/Services; Print/Institutions; Print/Economics & Trade; Systems/Economics; Systems/Power; World/NPCs; Print/Services; Print/58; Systems/Institutions |
| bread | bakehouses | 19 | 38 | Systems/Institutions; Print/Institutions |
| bread | loaves | 17 | 17 | World/NPCs |
| bread | pottage | 12 | 24 | Systems/Services; Print/Institutions |
| bread | porridge | 4 | 8 | Systems/Economics; Print/Identity & Daily Life |
| bread | beer | 4 | 7 | Print/Economics & Trade; Systems/Economics |
| bread | alehouses | 1 | 2 | Systems/Services; Print/Institutions |
| bread | oats | 1 | 1 | World/NPCs |
| bread | barley | 1 | 8 | Systems/Institutions; Print/Institutions; Systems/Services; Print/Services |
| bread | brewers | 1 | 1 | World/NPCs |
| church | church | 70 | 205 | Systems/Power; Print/53; Print/Institutions; Print/65; Print/58; Print/80; Print/40; Print/30; Print/35; Print/41; Summary/Overview; Print/Tonight; Systems/Services; Systems/Defense; Print/18; Summary/Crisis; World/NPCs; Print/47; Print/85; Print/Identity & Daily Life; Print/67; Print/46; Print/17; Print/15; Print/16 |
| church | tithes | 32 | 117 | Systems/Economics; World/Faith; Print/Economics & Trade; Systems/Power; Print/Institutions |
| church | parish | 21 | 39 | Systems/Services; Print/Institutions |
| church | cathedral | 16 | 30 | Summary/Overview; Print/Institutions |
| church | abbot | 12 | 88 | Systems/Institutions; World/NPCs; World/Relationships; Print/NPC Quick Reference; Print/Notable NPCs; Systems/Power; World/Traditions; Print/Relationships; World/History |
| church | abbess | 11 | 73 | Systems/Institutions; Systems/Power; World/NPCs; World/Relationships; World/Traditions; Print/NPC Quick Reference; Print/Notable NPCs; World/History; Print/Relationships |
| church | godparent | 10 | 20 | World/Relationships; Print/Relationships |
| church | parishes | 10 | 10 | Print/Institutions |
| church | tithe | 9 | 9 | Print/Institutions |
| church | parishioner | 5 | 10 | Summary/Plot Hooks; Print/Plot Hooks & Quests |
| church | bishop | 4 | 4 | Print/Institutions |
| church | churches | 4 | 4 | Systems/Power |
| church | chaplain | 3 | 6 | Summary/Plot Hooks; Print/Plot Hooks & Quests |
| church | confession | 2 | 4 | World/Relationships; Print/Relationships; Summary/Plot Hooks; Print/Plot Hooks & Quests |
| estate | castellan | 15 | 101 | World/Relationships; Print/Relationships; Print/NPC Quick Reference; Print/Notable NPCs; Systems/Power; Print/58; World/History; Print/35 |
| estate | manor | 15 | 30 | Systems/Institutions; Print/Institutions |
| estate | duke | 7 | 18 | Systems/Institutions; Print/Institutions; Systems/Power; Print/58; Print/73; Print/30; Print/17 |
| estate | ducal | 5 | 392 | Summary/Overview; Summary/Plot Hooks; Print/Overview; Print/Tonight; Print/Plot Hooks & Quests; Systems/Institutions; Print/Institutions; Systems/Power; Print/58; Print/Moderate; Print/NPC Quick Reference; Print/Notable NPCs; Print/Safe; Print/73; Print/Dangerous - Plague Unrest - Plague Condi; Print/30; Print/17; World/NPCs; World/Relationships; World/Daily Life; Print/Identity & Daily Life; World/Traditions; Print/Power Structure; World/History; Print/703; Summary/Crisis; Print/403 |
| estate | castle | 4 | 4 | Print/Identity & Daily Life |
| estate | alderman | 4 | 43 | Systems/Institutions; Systems/Power; Print/65; World/NPCs; Print/Notable NPCs; World/Relationships; Print/Tonight; Print/85; Print/11; Print/41 |
| estate | serfs | 2 | 8 | World/Traditions; World/History; Print/Identity & Daily Life; Print/199; Print/31 |
| estate | reeve | 1 | 53 | Summary/Overview; Summary/Crisis; Print/Tonight; Systems/Institutions; Systems/Power; Print/30; Print/Dangerous - Monster Threat; Print/Institutions; Print/NPC Quick Reference; Print/Notable NPCs; World/NPCs; World/Relationships; World/Daily Life; Print/Identity & Daily Life; World/Traditions; Print/Power Structure |
| meat | beef | 29 | 58 | Systems/Services; Print/Institutions |
| meat | pig | 26 | 85 | Systems/Services; Print/Institutions; Print/Services; Print/Economics & Trade; Systems/Resources; Print/Resources & Production |
| meat | boar | 2 | 4 | Systems/Services; Print/Institutions |
| title | archdruid | 1 | 2 | Systems/Institutions; World/NPCs |


### `sa-promises.mjs`

## sa-promises over 140 South Asian dossiers

| promise | towns printing it outside the profile's own sentences | printed lines (outside) | towns printing it only in the profile's own sentences | top surfaces (outside) |
|---|---|---|---|---|
| tank (temple or water tank) | 3 | 3 | 137 | Summary/Overview 3 |
| bazaar | 39 | 183 | 40 | Summary/Overview 25; Print/Services 23; Print/Identity & Daily Life 22 |
| guild / craft corporation | 107 | 13544 | 0 | World/NPCs 3258; Print/Institutions 1814; Systems/Power 1200 |
| quarter by trade (occupational quarter) | 15 | 31 | 56 | Summary/Overview 16; Print/Identity & Daily Life 15 |
| temple | 83 | 887 | 12 | Systems/Economics 125; World/NPCs 121; Systems/Institutions 110 |
| shrine | 27 | 154 | 47 | Print/Institutions 19; Summary/Plot Hooks 17; Print/Plot Hooks & Quests 17 |
| monastery | 46 | 479 | 14 | Print/Institutions 101; Systems/Economics 63; World/NPCs 52 |
| pilgrim / pilgrimage | 63 | 622 | 16 | Print/Institutions 137; Systems/Services 124; Print/Services 72 |
| festival | 10 | 24 | 30 | Print/Institutions 11; Systems/Institutions 8; Systems/Services 3 |
| elephant | 10 | 20 | 23 | Systems/Economics 10; Print/Economics & Trade 10 |
| cavalry / horse yard | 27 | 90 | 14 | Print/Economics & Trade 33; Systems/Economics 30; Print/Services 27 |
| cotton / muslin | 9 | 14 | 0 | Print/Economics & Trade 9; Systems/Economics 5 |
| spice | 67 | 326 | 0 | Systems/Economics 97; Print/Economics & Trade 71; Print/Services 60 |
| indigo | 46 | 92 | 0 | Systems/Services 46; Print/Institutions 46 |
| sandalwood / teak | 18 | 21 | 0 | Print/Economics & Trade 18; Systems/Economics 3 |
| rice | 1 | 2 | 3 | Systems/Economics 1; Print/Economics & Trade 1 |
| irrigation / channel | 19 | 27 | 85 | Print/Identity & Daily Life 18; Summary/Overview 9 |
| well (step-well) | 140 | 1178 | 0 | World/NPCs 267; Print/Institutions 117; Systems/Institutions 116 |
| street kitchen | 0 | 0 | 93 |  |
| credit / moneylender | 76 | 711 | 5 | Print/Institutions 142; World/NPCs 134; Systems/Institutions 106 |
| caravan | 71 | 629 | 6 | Print/Institutions 154; Print/Services 103; Systems/Institutions 89 |
| monsoon | 21 | 22 | 0 | World/Traditions 22 |
| ghat / river steps | 0 | 0 | 0 |  |
| courtyard | 20 | 25 | 50 | Print/Identity & Daily Life 20; Summary/Overview 5 |
| arcade | 0 | 0 | 37 |  |
| ritual food rules / feeding | 43 | 99 | 53 | World/NPCs 30; Summary/Plot Hooks 16; Print/Plot Hooks & Quests 16 |

| roster family (stored names) | towns holding one |
|---|---|
| market (any) | 80 |
| temple / house of worship (any) | 135 |
| parish church family (prints as house of worship) | 134 |
| cathedral (prints as great/grand temple) | 27 |
| monastery | 46 |
| wayside shrine | 11 |
| craft guilds | 72 |
| textile (weavers, dyer, fuller) | 63 |
| water works (multiple water sources, aqueduct, cistern) | 140 |
| walls or citadel | 72 |
| stable district / cavalry | 44 |
| caravanserai / caravan | 26 |
| mills (prints as Mills) | 140 |
| bakers | 52 |
| brewery / alehouse / maltster | 58 |
| vintner | 40 |
| colosseum / gladiatorial school | 25 |
| opera house / theaters | 42 |
| druid circle / elder grove | 32 |
| bardic college | 35 |

### `sa-naming.mjs`

## sa-naming over 140 South Asian dossiers

| what | towns | printed lines |
|---|---|---|
| town name ending -grad | 5 | 286 |
| Kaur after a man's given name | 25 | 639 |
| Chapri | 0 | 0 |
| Kshatriya | 0 | 0 |
| druidic words (druid, Grove-Warden) | 32 | 303 |
| colosseum or gladiator | 25 | 590 |
| opera | 23 | 121 |
| bard or bardic | 43 | 331 |

### `sa-staple.mjs`

## sa-staple over 140 South Asian births (74 banked, 66 fresh)

| tier | births | wet, strict: rice .8, bread grain .2 | dry: bread grain (wheat or millet) 1 | wet, wide | food record names grain or mill today | grain land available |
|---|---|---|---|---|---|---|
| thorp | 25 | 4 | 21 | 7 | 1 | 1 |
| hamlet | 19 | 1 | 18 | 5 | 5 | 5 |
| village | 24 | 2 | 22 | 3 | 5 | 5 |
| town | 27 | 2 | 25 | 5 | 4 | 3 |
| city | 22 | 2 | 20 | 5 | 6 | 6 |
| metropolis | 23 | 3 | 20 | 4 | 3 | 3 |
| all | 140 | 14 | 126 | 29 | 24 | 23 |

| terrain | births | wet, strict | dry |
|---|---|---|---|
| coastal | 22 | 1 | 21 |
| desert | 14 | 0 | 14 |
| forest | 15 | 0 | 15 |
| hills | 26 | 0 | 26 |
| mountain | 19 | 0 | 19 |
| plains | 31 | 0 | 31 |
| riverside | 13 | 13 | 0 |

| banked or fresh | births | wet, strict | dry |
|---|---|---|---|
| banked (r2) | 74 | 4 | 70 |
| fresh (sa1) | 66 | 10 | 56 |

food sources named today (births naming each): {"livestock":23,"grain":23,"fish":38,"game":13,"mill":2}; naming none: 58

### `sa-food-words.mjs`

## sa-food-words over 140 South Asian dossiers

- foodways line found on the Economics tab: 140; not found: 0 ()
- the profile's "Rice, wheat or millet, pulses..." beside it: 3; "Irrigation, tanks, street kitchens..." beside it: 93
- the line names bread, porridge or flour AND the profile's rice sentence in the same line: 3

| source phrase (foodways.js SOURCE_PHRASES) | towns printing it |
|---|---|
| bread from the home fields | 5 |
| the field grain | 7 |
| porridge and bread of the local grain | 9 |
| meat and milk from the herds | 11 |
| cheese and smoked meat from the grazing herds | 3 |
| the herds' milk and mutton | 7 |
| fish from the local waters | 12 |
| the day's catch | 5 |
| salted fish | 10 |
| flour from the mill | 2 |
| the mill's flour | 0 |
| game from the woods | 3 |
| the hunters' game | 10 |

| starch word | towns printing it anywhere | printed lines | on the Economics tab | elsewhere (top surfaces) |
|---|---|---|---|---|
| bread | 96 | 649 | 27 | Print/Institutions 196; Systems/Services 179; Print/Services 82; Systems/Institutions 43 |
| loaf | 39 | 58 | 0 | World/NPCs 32; Systems/Institutions 13; Print/Institutions 13 |
| flour | 139 | 450 | 15 | Systems/Services 138; Print/Institutions 138; World/NPCs 65; Print/Economics & Trade 43 |
| porridge/pottage | 29 | 60 | 9 | Systems/Services 21; Print/Institutions 21; Print/Identity & Daily Life 9 |
| bakers/bakehouse/baking | 65 | 824 | 59 | World/NPCs 151; Systems/Institutions 104; World/Relationships 100; Print/Institutions 97 |
| rice | 4 | 8 | 4 | Print/Identity & Daily Life 3; Print/Economics & Trade 1 |
| flatbread/roti/chapati | 0 | 0 | 0 |  |
| millet | 3 | 6 | 3 | Print/Identity & Daily Life 3 |
| wheat | 3 | 6 | 3 | Print/Identity & Daily Life 3 |
| pulses/lentils/dal | 3 | 6 | 3 | Print/Identity & Daily Life 3 |
| grain | 140 | 3084 | 364 | Print/Institutions 678; Systems/Services 511; Print/Services 336; World/NPCs 241 |

### `sa-goods.mjs`

The goods' table keys 214 goods.

| a South Asian table's word | goods keyed (bucket) |
|---|---|
| rice | none |
| cotton | none |
| pulse | none |
| lentil | none |
| millet | none |
| wheat | none |
| ghee | none |
| sesame | none |
| spice | spices (luxury) |
| indigo | none |
| sugar | palm_sugar (food) |
| pepper | none |
| sandal | none |
| teak | none |
| muslin | none |
| silk | silk_cocoons (raw_material) |
| dye | dyes (luxury) |
| gem | gems (luxury); cut_gems (luxury) |
| elephant | none |
| betel | none |
| coconut | none |
| jute | none |
| grain | grain (food) |
| flour | flour (food) |
| bread | bread (food) |
| ale | ale (food) |
| beer | beer (food) |
| wine | wine (food) |

### the banked 74: primary imports, the 20 most common

Salt 38; Grain 29; Clay and raw materials 29; Medicinal herbs 21; Iron 20; Incense and votive candles 20; Wool 18; Timber 16; Grapes and must 15; Paper materials 15; Raw hides and animal products 13; Iron ore (local iron mines exhausted) 13; Precious metals 12; Luxury textiles and exotic goods 12; Incense, ritual oil, and vestment materials 12; Paper 11; Livestock and dairy (local grazing land depleted) 9; Sandalwood and camphor 9; Warehousing and logistics services 9; Luxury materials 8

entries of another world's reading: Wool 18; Grapes and must 15; Incense, ritual oil, and vestment materials 12; Incense, ritual oil, sacred texts, and vestment cloth (bulk) 5

### the banked 74: primary exports, the 20 most common

Sacred wood 30; Ritual components 30; Legal services (contracts, notarial) 28; Cultural tourism revenue 18; Scholarly services (research access, rare texts) 18; Military contract services 18; Financial services (letters of credit) 17; Pilgrimage & religious tourism 17; Raw wool 16; Wild honey 15; Coal 14; Spellcasting (minor) 13; Medicinal herbs 12; Magical identification 12; Arcane services (identification, enchanting) 12; Toll revenue 11; Quality tools and weapons 11; Transit trade 10; Rare spices and exotic dyes 10; Livestock 10

entries of another world's reading: Raw wool 16; Milled flour 9; Camel wool 3
