# Round 1: Houses, land, water, founding, feasts and old events

Each class: the rule that failed, where, its members, the cure that was proposed, and the chair's word. How to work: ORDER.md beside this file.

## 1. A hook names a punishment the place cannot give, and an old event's hook in the present (must)

- Rule: A plain-string hook of a tension or event names an act of law without asking for court, gaol or power over life, and an 'is about to' hook stays in the present for thirty years.
- Where: src/data/historyData.js:1370 (infiltration_fear, plain string, no needs); src/domain/display/historyBesideItself.js:109 HOOKS_TOLD_LATER, threshold LAST_CENTURY (30 years); src/domain/facts hookTruth.js :: hookTruthViolations, which has no check for court, gaol or execution.
- Members:
  - src/data/historyData.js:1370 'An innocent person has been identified as a spy and is about to be executed.'
  - src/domain/display/historyBesideItself.js:107-111 'a forged document is about to be introduced as evidence', the same threshold of thirty years
  - src/data/historyData.js:1554, heresy evidence, supposes a trial
  - src/data/npcData.js:1057 'could be put on trial', no court asked
- Cure proposed: Turn 1370 into {text, needs:['court or gaol']} with the twin 'An innocent person has been named as a spy, and there are people who mean to kill them for it.' Give the 'is about to' rows of HOOKS_TOLD_LATER a threshold of one year instead of thirty. Add one check to hookTruthViolations: executed, trial, evidence, arrested or gaol asks for the court, gaol or force of the record. A lynching needs no bench, so the twin is true everywhere.

## 2. A house's standing description tells how the place is ruled, and the ruling denies it (must)

- Rule: A catalogue description states a fact of power (who hunts whom, whether a lord stands here, who sets prices) that the record decides elsewhere, and the variant's needs do not ask the record.
- Where: src/data/institutionalCatalog.js:1499 and :1035; src/data/institutionDescVariants.js:210-211, 693, 720, 1311-1312. The ties are written at src/generators/factionDynamics.js:337 (crime) and :743 (prices).
- Members:
  - institutionalCatalog.js:1499 'A criminal syndicate the city has never rooted out, for fear of the gang war that would follow.' (06, beside 'hunting Organized Crime in earnest')
  - institutionDescVariants.js:1311 'The criminal syndicate the city has never rooted out, for fear that open gang war would be worse.'
  - institutionDescVariants.js:1312 'An underworld power the city has never rooted out, the alternative being the bloodshed of rival gangs.'
  - institutionalCatalog.js:1035 'A free hamlet with no lord's representative.'
  - institutionDescVariants.js:210 'A free hamlet, with no lord's man set over it'
  - institutionDescVariants.js:211 'No lord's representative stands here. The hamlet is free...' (10, beside a Manor and its Jarl)
  - institutionDescVariants.js:720 'They set the standard of work, the prices, and the terms of apprenticeship.' (beside 'The Merchants ... set the prices', 14)
  - institutionDescVariants.js:693 'Bread baked for sale, with the guild setting the price.'
  - institutionDescVariants.js:1208 'whether licensed or just tolerated', and :895 'Prostitution, tolerated or licensed.' (weaker: these say nothing of the rulers' hunt)
- Cure proposed: Put the fact into the needs table: the 'never rooted out' lines not at the adversarial rung, and the free hamlet lines only where no Manor is on the roster. Drop 'set the prices' from the tie: 'The Merchants buy the materials and sell the goods; the Artisans only make them'.

## 3. An old event's hook told as happening now (must)

- Rule: A past event keeps the hooks written for the event while it runs: at more than 30 years a frame of old papers is laid before the unchanged present-tense sentence, and from 10 to 30 years nothing is done at all.
- Where: src/data/historyData.js, HISTORICAL_EVENTS_DATA hooks (infiltration_fear l.1369); framed in src/generators/historyGenerator.js l.285-330 (ECHO_PREFIXES l.313-318); reworded only by the hand list HOOKS_TOLD_LATER in src/domain/display/historyBesideItself.js, eventHookBeside (12 rows)
- Members:
  - Pool: all hooks in src/data/historyData.js HISTORICAL_EVENTS_DATA; a probe at 75 years found only ten reworded. Uncured among them:
  - src/data/historyData.js, popular_uprising: 'Somebody outside paid for the uprising, and has come back to collect'; 'Something won in the revolt is being taken back bit by bit'
  - src/data/historyData.js, religious_tension: 'The miracles on one side are staged, and whoever is paying for them has not been named'; 'The reformist leader is being blackmailed into silence'
  - src/data/historyData.js, infiltration_fear: 'The agents' handler is someone the town trusts'
  - src/data/historyData.js, external_threat: 'The threat has an agent already inside the settlement'; 'The war party is hiding a way to talk to the enemy'
  - src/data/historyData.js, guild_conflict: 'Someone is sabotaging both guilds to destabilize the market for a third party'
  - src/data/historyData.js, crime_wave: 'One of the watch is on the payroll'; 'The vigilantes have begun to punish innocent people'
  - src/data/historyData.js, corruption_scandal: 'The investigator has received a death threat'
  - src/data/historyData.js, resource_scarcity: 'A store of the scarce goods is being kept off the market on purpose'
  - src/data/historyData.js, occupation_legacy: 'A former occupier officer has returned under a false identity' (impossible at 75 years)
  - src/data/historyData.js, outside_debt: 'A creditor's agent is here, finding out'
  - src/data/historyData.js, population_friction: 'Whatever the newcomers fled from has sent agents after them'; 'Newcomers keep having accidents'
  - src/data/historyData.js, leadership_vacuum (all three hooks), legitimacy_crisis, demographic_pressure, trade_dispute, economic_disparity, magical_controversy, plague_years, heresy_trial: hooks in the present tense
- Cure proposed: Give every hook of an event a later form beside it in the data (a paper, an heir, a grudge, a grave), and have the generator take that form whenever the event is more than about ten years old. Drop ECHO_PREFIXES for any hook that has one. A test should walk every template and refuse a present-tense hook without a later form; HOOKS_TOLD_LATER then goes.

## 4. Help said to live here that comes from 'access to' a house elsewhere (should)

- Rule: The reliance sentences assume the giver lives in the place, though the only supplier on record may be a row 'Access to ...', which is a neighbour's house.
- Where: src/data/dossierStateProse/defense.generated.js l.9287, pool 'magicDependency true' (four variants), drawn by src/components/new/magicDeskRead.js through magicRelianceDeskSettlement (src/domain/display/dossierViewModel.js, about l.781 and l.957)
- Members:
  - src/data/dossierStateProse/defense.generated.js:9287 vid 1 'it needs those who give that help to stay, and to stay willing'
  - same pool vid 2 'Some at {settlement} do work that nobody else there can do'
  - same pool vid 3 'leans on the people who give it help beyond ordinary work. If they fell sick or fell out, the town would soon feel it.'
  - same pool vid 4 'A visitor to {settlement} soon learns how much the town leans on help beyond ordinary work.' (true either way)
  - Other printers of 'Access to' rows already read ACCESS_ONLY (src/domain/facts/institutions.js): src/domain/display/chainHouses.js:73, chainStateShown.js:18-41, tradeListDisplay.js:337-340 and clergyHouse.js. This desk is the one that does not.
- Cure proposed: Where every supplier in the reliance is ACCESS_ONLY, draw from a twin pool that places the help elsewhere ('{settlement} sends out for help beyond ordinary work, and must keep on good terms with those who give it').

## 5. The scene and the talk take a trade for the town's life by its mere name (must)

- Rule: The arrival scene's 'dominant' pool opens when a trade's word stands anywhere in the exports or the income list, with no threshold of share and no look at the route, and daily life picks its own 'talk comes round to' without seeing that choice.
- Where: src/generators/narrative/arrivalScene.js, chooseSense l.163 (anyAtWordStart (sense.trade, tradeWords)); src/data/arrivalProse.js dominant pools (fish l.196, pilgrims l.265); src/data/dailyLife/outsiderImpressions.js l.75 P14
- Members:
  - src/data/arrivalProse.js:196 'Whatever people in {n} are talking about, they end up talking about fish.' and its twin 'Sooner or later people in {n} talk about fish, and lately about how few there are.'
  - src/data/arrivalProse.js, about l.190 'Half of {n} seems to be gutting, salting or selling fish.' and twin 'Half of {n} has worked with fish all its life'
  - src/data/arrivalProse.js, about l.198 'Even the dogs here smell of fish.'; 'A gutting knife hangs by more than one doorway'
  - src/data/arrivalProse.js, about l.221 'Nearly every shutter in {n} has a loom going behind it.'
  - src/data/arrivalProse.js, about l.244 'Drovers push their herds along the road, and the pens stink.'; 'The lowing of penned cattle carries across {n} at every hour.'
  - src/data/arrivalProse.js:265 'Pilgrims crowd the road in, and every second stall sells candles, tokens or someone's blessing.' (needs only 'market'; no exclusion for an isolated place, which the cloth lines have)
  - src/data/arrivalProse.js:267 'Pilgrims in travel-stained cloaks queue patiently for their turn at the holy places.'
  - src/data/arrivalProse.js:268 the siege twin 'Pilgrims caught here by the siege crowd the stalls'
  - src/data/arrivalProse.js, mine pool: 'Laden carts from the workings, one behind another'
  - src/data/arrivalProse.js:412 'People in the lanes of {n} talk about spells as plainly as about the weather.'; 'Magic is a trade in {n} like any other'
  - src/data/dailyLife/outsiderImpressions.js:75 'Talk here keeps coming round to {power}.'
- Cure proposed: In chooseSense, open the dominant pool only when that trade's share of income is large (a tenth or more, or the first or second line), else use the sense's plain lines. Ask an open route of the pilgrims' crowd. Refuse P14 when the stored arrival line is itself a 'what people talk about' line.

## 6. A feast that honours what the founding never had (should)

- Rule: The thing a founding feast honours (a charter, the first landing, standing stones) is weighed against the culture and the water route, and never asked of the founding on record.
- Where: src/data/traditionCorpus.js, TRADITION_ELEMENTS (charter: foundingFit with no needs; stone: no needs; first-landing: needs navigable only); drawn in src/domain/traditions/genesis.js, foundingElementWeight and deriveFoundingTraditions; glosses in src/data/traditionDescriptionTable.js ELEMENT_GLOSS l.131, l.133 and the stone row
- Members:
  - src/data/traditionDescriptionTable.js:133 'honours the charter', 'marks the granting of the charter', 'remembers the charter'
  - src/data/traditionDescriptionTable.js:131 'honours the first boats to come ashore', 'marks the first landing', 'remembers the first landing'
  - src/data/traditionDescriptionTable.js, stone row: 'honours the standing stones', 'honours the old standing stones' (no page knows any stones)
  - src/data/traditionCorpus.js TRADITION_EPITHETS 'older than any charter kept here'
  - src/data/traditionCorpus.js TRADITION_TRAPPINGS 'the toll-gate thrown open', 'the guild ovens working' (check that the gate and the guild stand)
- Cure proposed: Give the three elements needs in the corpus: charter wants a founding by grant or authority, or a chartered market; first-landing wants a founding reason of harbour, fishing or landing; stone wants a holy place, ruin or stones on record. Read them against history.founding in foundingElementWeight. The remaining elements (first house, first harvest, the dead, the field) fit every founding.

## 7. Two reasons for one founding (should)

- Rule: Founders whose line carries a purpose of its own are matched to the origin only by kind (trade admits a mining camp), while the purpose is checked for five founders alone.
- Where: src/generators/narrative/foundingRowAdmits.js, ORIGIN_AGENT_KINDS l.40-62 (mining camp admits 'trade', l.52) and FOUNDER_PURPOSE, about l.338; founders in src/generators/narrativeGenerator.js FOUNDERS_BY_TIER, about l.318-362; origins in src/data/narrativeData.js l.150-200
- Members:
  - src/generators/narrativeGenerator.js FOUNDERS_BY_TIER 'a merchant consortium that needed a stopping place of its own' against mining camp, herders, stronghold, shrine, mill
  - same table 'refugees from war or persecution, who thought the place could be defended' against a crossroads, a fair, a ford
  - same table 'three or four families who agreed to try wintering together' against a toll post or a stronghold
  - same table 'a retired tradesperson whose skills other people came for' against a toll post
  - same table 'a powerful noble house that wanted to trade' against a shrine or a mine
  - same table 'a dynasty that chose this crossroads' against any origin that is not a crossroads
  - same table 'an alliance of merchants too large for the city' against a fishing village
  - same table, religious authorities 'as a centre for the region' against a mill settlement
- Cure proposed: Fill FOUNDER_PURPOSE for every founder whose line has a clause of purpose ('that', 'who thought', 'to try'), naming the origins it admits. A test should refuse a founder with such a clause and no entry.

## 8. The road of today printed as the origin (small)

- Rule: A sentence on why the place lives where it does, drawn from today's trade route, stands under the heading 'Settlement origin', and some of its rows claim how the place began.
- Where: src/generators/narrative/settlementOriginProse.js, ORIGIN_POOLS (road l.98-110); heading in src/components/dossier/proseFieldLabels.js:30, src/pdf/sections/Overview.jsx:251, src/foundry/journalPages.js:137, src/components/admin/usage/valueNames.js:29
- Members:
  - settlementOriginProse.js road[1] 'The road was here first. The settlement grew along its verge'
  - settlementOriginProse.js road[4] 'Sited on a route that was already worn deep before anyone built here.'
  - settlementOriginProse.js:106 'A road settlement, where some of the people passing through stop for a meal.'
  - settlementOriginProse.js crossroads[4] (claims the crossing came first)
  - settlementOriginProse.js river[3] 'Sited at the water's edge, where the river was the only road worth having.'
  - settlementOriginProse.js port.riverside[3] 'founded where the water runs deep'
  - settlementOriginProse.js port.coastal[2] and [3]
  - settlementOriginProse.js ground[1] 'The first families built' and ground[3] 'Founded ...'
- Cure proposed: Ruling E23 kept the heading, so either ask for a new ruling ('Where it stands'), or let the rows that claim a beginning be drawn only when founding.reason is of the same kind (road, crossing, river, harbour). The rest already speak of today only.

## 9. The river spoken of where the water is the sea (should)

- Rule: Water is asked for as any water: a ferry and a boatyard may stand at any port and a sea-fishing chain may draw on a river, while the words that follow name one kind.
- Where: src/data/institutionalCatalog.js:452 River ferry (tradeRouteRequired ['river','port']); src/data/people/titleSecretsPresentations.js:966; src/data/supplyChainData.js, fishing chain about l.170-180 (outputs 'Smoked seafood', resourceSubstitutes ['River fisheries']) and l.360
- Members:
  - src/data/institutionalCatalog.js:452 the house's name 'River ferry' (its description already has a twin, 'The water is crossed here')
  - src/data/people/titleSecretsPresentations.js:966 'Talks about the river and the people who cross it; knows who comes and goes.' and l.962 'told the family it was the river'
  - src/data/people/dealingTwins.js:30 'Talks about the river and the people who have crossed it.'
  - src/data/people/titleSecretsPresentations.js:1613 'Has a story for every lock and landing on the river.'
  - src/data/people/titleSecretsPresentations.js:330 'poison the stream below the smelter'; 340 'not about the workers or the stream'; 463 'Pours the dye vats into the stream at night'; 703 and 913 the tanner's stream (a small stream can run anywhere, so weaker)
  - src/data/supplyChainData.js:360 'Boatbuilding & River Transport' on a coast; src/generators/computeActiveChains.js:703 'River craft', 706 'River barges'
  - src/data/supplyChainData.js:172 'Smoked seafood', and the chain name 'Fishing and seafood' on a river; src/generators/computeActiveChains.js:764
  - src/data/resourceData.js:20 'Smoked seafood' (asks for the coast, sound)
  - Already gated and sound: titleSecretsPresentations.js:2318 and 2366 (needs river), institutionDescVariants.js:2263-2273
- Cure proposed: Use the existing atom 'river' and its opposite. On the coast print the house as 'Ferry' and the ferryman's lines as 'the water', as the description already does. Give the two chains a labelsByResource and an output name by water, as computeActiveChains.js already allows: 'Smoked fish' where the source is River fisheries, 'Boatbuilding and water transport' and 'Barges' where no river runs.

## 10. The usual house's words kept when another house carries the work (small)

- Rule: A chain's label or a service's text names the provider it was first written for, and is printed unchanged under another provider.
- Where: src/data/institutionServices.js l.1750, 1753, 1761 (Lodging, one text for town, city and metropolis housing); src/data/supplyChainData.js:1026 labelOtherwise 'Almshouse Care', resolved in src/generators/computeActiveChains.js l.50-59
- Members:
  - src/data/supplyChainData.js:1026 'Almshouse Care' where the house is a Foundling home
  - src/data/supplyChainData.js:921 'Standing Watch' (the second labelOtherwise; check it where a hired company or a militia runs the chain)
  - src/data/institutionServices.js:1753 and 1761 'A room let in a private house, by the night or the week.' under 'Buildings of several storeys, let by the room to the poor'
  - src/data/institutionServices.js:655 'Raw salt from evaporation, boiling, or mining, for keeping food.' at evaporation pans, brine works and mines alike
- Cure proposed: Name the chain by the work, not the house: 'Care of the poor' (or 'Care of foundlings' where only that house stands). Name the service by what is sold: 'A room by the night or the week.'; 'Raw salt, for keeping food.'

## 11. 'Tavern' read as any inn (should)

- Rule: The fact 'tavern' is true for any inn or alehouse, and lines that ask for it then say 'tavern', and one supposes several to choose from.
- Where: src/domain/facts/institutions.js:41 (tavern: /\btavern|\binns?\b|\bale ?house/i); src/generators/servicesGenerator.js:15, chosen at l.86
- Members:
  - src/generators/servicesGenerator.js:15 'Ask at the right tavern, and someone will move goods for you without questions.'
  - src/data/institutionDescVariants.js:661, 1015, 1016, 2498-2514 the brewery 'for the taverns' and 'the town's taverns'
  - src/data/npcData.js:2258 '{r}'s people know which taverns {s} uses.'
  - src/data/people/titleSecretsPresentations.js:276 'passes on what the taverns are saying' (gated by the same wide atom, l.2417-2419)
  - src/data/people/linesSaidBefore.js:20 'charges the taverns for full strength'
  - src/data/institutionServices.js:1842 'Bulk supply to alehouses.'; 1850 'Bulk purchase by taverns, institutions, and inland traders.'
  - src/data/dossierStateProse/stressors.generated.js:2121 'read aloud in the taverns' (no gate seen)
  - src/data/dossierCausalProse.generated.js:1625 'the rumour ran its course in the taverns' (no gate seen)
  - src/data/placeLines.js 'has moved to two different taverns' (already gated by tier)
- Cure proposed: Keep the wide fact for 'a house where people drink' and add a narrow one for a house that prints as a tavern, alehouse or wine house, one or many. Lines that say 'the taverns' or 'the right tavern' ask for the narrow plural; the others say 'the inn'. For the fence, the existing twin 'Ask around, but not loudly' takes the rest.

## 12. The catalogue speaks of such houses in general (small)

- Rule: A house's general entry, with its range or its 'or', is printed as this place's own description.
- Where: src/domain/display/institutionDescPlain.js:139 and the pairs in src/data/institutionDescVariants.js; the door for such cures already stands: src/data/placeLines.js PLACE_LINES
- Members:
  - src/domain/display/institutionDescPlain.js:139 'The home of a great spellcaster. A city may have several.'; siblings in institutionDescVariants.js 'A city may hold more than one.' and 'Several may stand in a single city.'
  - Customs house, four forms: 'Run by royal or municipal officials.' and 'Royal or municipal officers run it.'
  - Town crier, five forms: 'Employed by the city or a guild.'; 'Town or guild pays the wage.'
  - Palace: 'from which the metropolis or the state is ruled'; 'Where the metropolis or the state governs from'
  - Noble governor: 'A royal or ducal appointee governs'
  - Weekly market: 'A charter from crown or lord is required.'
  - Mill: 'A watermill or a windmill'; 'water or wind powered'
  - Access to external mill: 'The manor's or the village's must serve'
  - Elder Grove Council, three forms: 'They may keep a grove hidden beneath the streets, hold the line ... or advise its rulers'
  - Public bathhouse: 'In some cultures a social hub; in others suspect as a venue for vice.' and 'Some mistrust it as a haunt of vice'
  - Village scribe: 'Often the priest's assistant or a monastery-educated lay person.'; Caravanserai: 'Any desert settlement on a caravan route does most of its trade in one.'
  - Plain sizes such as 'Scores of parishes, from fifty to a hundred', 'Five to ten great houses' and '50 to 100 beds' are loose but true of the place, and not faults
- Cure proposed: Extend PLACE_LINES, as was done for 'crown or town' and 'the lord or municipality': drop the sentence that speaks of other cities, and settle each 'or' from the record (ruler: lord or crown, else 'sworn officials' or 'those who govern'). A test should refuse 'a city may', 'royal or', 'or a guild' and 'some cultures' in a printed description.

## 13. Two distances to one neighbour (should)

- Rule: Each 'access to' row carries its own fixed distance to the nearest village, without one shared neighbour or a look at how cut off the place is.
- Where: src/data/institutionalCatalog.js:942-943 (worship, 'a few miles') and src/data/institutionServices.js:1778 'Grain milling (a day away)'
- Members:
  - src/data/institutionalCatalog.js:942 'A walk of a few miles to the village house of worship for services.'
  - src/data/institutionalCatalog.js:943 'usually a few miles off'
  - src/data/institutionDescVariants.js:58, 59, 202, 203 (the four variants)
  - src/domain/display/institutionVocabulary.js:317 'the faithful walk a few miles to the nearest village for the rites'
  - src/data/institutionServices.js:1778 'Grain milling (a day away)' (the key also stands in crisisServices.js:416 and 1044, serviceKinds.js:397, crisisDependence.js:467, serviceCategoryTables.js:657)
  - No other 'access to' row exists, and no other fixed distance to a neighbour was found in src/data.
- Cure proposed: Print the service as 'Grain milling (elsewhere)' through the display label and keep the stored key; its text already says 'a mill outside the settlement'. On an isolated site, let the worship line say 'the long walk to the nearest village' in place of the miles.

## 14. A town's lanes and strangers in a place of five houses (small)

- Rule: The small-place forms of the culture's sight and of the newcomer line stop at 'village or smaller', so a thorp or hamlet of a few households gets close-built lanes, courts and a stranger who can go unseen.
- Where: src/data/cultureProfiles.js, CULTURE_LINE_SIBLINGS l.650-757 (twins at tier <= village); src/generators/narrativeGenerator.js, SMALL_PLACE_TIER_LINES l.761-767, smallPlaceLineFor
- Members:
  - src/data/cultureProfiles.js:692 'covered lanes run between the houses, through shaded gateways'
  - src/data/cultureProfiles.js:700 'gates and low walls divide the planted courts from the lane'
  - src/data/cultureProfiles.js, same table: 'tiled houses with closed yards stand close together'
  - same table: 'Stone and plaster houses with whitewashed courts stand close together.'
  - same table: 'a straight lane runs between the houses to the oldest courtyard'
  - same table: 'the houses are grouped round shared wells and water channels'
  - same table: 'a raised path and a water channel run between the house compounds'
  - same table: 'plastered house platforms face one another across a swept open yard'
  - same table: 'latticed windows look out on the lane between the houses'
  - src/generators/narrativeGenerator.js:766 'A newcomer is noticed by the second day here, and asked what work they mean to do.'
  - src/data/dossierStateProse/general.generated.js:1939 'It is usually the second day in {settlement} before anyone tells you that ...' (sound in a town)
  - src/data/readyLines/origin.js:186 'A newcomer can go unnoticed here for a year' (check its size gate)
- Cure proposed: Add a third step to the siblings, 'tier: <= hamlet', that shows a few houses and their yard and names no building stuff the houses' own line denies. Reword l.766 to 'A newcomer is asked by the first evening what work they mean to do.'

## 15. The culture's phrase told of the whole place (should)

- Rule: The culture's scope phrase joins two separate features into one claim ('built in timber compounds on common land'), and one of five frames then says 'The whole place is' of it.
- Where: src/domain/summary/settlementQuickGuide.js:859 SCOPE_PHRASE.slavic, put into the frame at l.242 (SCOPE_LINE_FRAMES 'newcomer')
- Members:
  - src/domain/summary/settlementQuickGuide.js:859 'built in timber compounds on common land, between river and forest' (the profile, src/data/cultureProfiles.js:276, says 'Timber compounds and common land')
  - settlementQuickGuide.js SCOPE_PHRASE.latin 'built in masonry around a civic square' and germanic 'built in timber and stone', both under 'The whole place is' (known from slips 44, 95, 141, 159 and 206)
  - settlementQuickGuide.js SCOPE_PHRASE.steppe 'built for a herding life half settled and half on the move' (already struck in towns by scopeAgainstRecord)
  - settlementQuickGuide.js SCOPE_PHRASE.greek 'on hillside ground' on a flat site (check the terrain in scopeAgainstRecord)
  - settlementQuickGuide.js:242 the frame 'The whole place is ...', and l.232-240 '{label} throughout, ...'
- Cure proposed: Say what the profile says: 'built in timber compounds beside common land'. Change the frame 'The whole place is' to 'The place is', which cures every culture's phrase at once.

## 16. The land forgotten: woods and timber in a desert (should)

- Rule: A line about food or building stuff reads one resource or none, and not the terrain, the place's own foods or its imports.
- Where: src/domain/foodways.js, huntersGameOf about l.305 (WOODLAND_RESOURCES includes ancient_grove; SOURCE_PHRASES knows only grain, livestock, fish, mill and game); src/data/historyData.js:1498 great_fire byMemory.unanchored (sides, description, hooks)
- Members:
  - src/domain/foodways.js:305 'game from the woods' in a desert, drawn from one ancient grove; the clause 'beyond that its food is' also leaves out dates and dairy that the same page lists
  - src/data/historyData.js:1498 'Those who want timber and thatch forbidden | Households who cannot afford to build in anything else'
  - src/data/historyData.js, same block, hook 'A rule against thatch is being pressed'
  - src/data/tensionSideMeanings.js:236 the meanings of those sides
  - src/data/institutionalCatalog.js, Dwellings of hamlet and village: 'Timber-frame with thatched roofs.', 'Timber construction with stone foundations.' in desert, steppe and tundra (placeLines.js HOUSES_BY_CULTURE changes them for four cultures only)
  - src/data/narrativeData.js:95 'timber is stacked to season along the approach' is already gated by 'timber at hand' and shows the right rule
- Cure proposed: Ask the existing atom 'timber at hand' of the fire tension, with a twin that names no stuff ('Those who want the houses set further apart | Households who cannot afford to rebuild'), and of the catalogue's timber houses. In foodways, let 'the woods' ask for a forest terrain or real woodland, else say 'game', and add dates, dairy and orchard to the sources before 'beyond that its food is' is said.

## 17. Sixteen years called a generation (small)

- Rule: The span's word is cut at fifteen years, so everything from 16 to 39 years ago is 'a generation'.
- Where: src/domain/display/stateProse/generalStateProse.js, yearBand l.453, used at l.480, 491, 641 and 676
- Members:
  - src/domain/display/stateProse/generalStateProse.js:480 and 491 'since' and predicate forms 'a generation ago'
  - src/domain/display/stateProse/generalStateProse.js:641 and 676 attributive 'is a generation old'
  - Printed even where the event lies only sixteen years back
  - src/data/dossierStateProse/general.generated.js:5761 'a generation and more ago'
- Cure proposed: Ruling B set the cut at fifteen, so ask for it to move: 16 to 22 years 'some twenty years', and 'a generation' from 23 to 39.

## 18. Monks in a house of nuns (should)

- Rule: The lines on the monastic house have the fixed word 'monks' and ask only that a monastery stands, not who heads it.
- Where: src/data/dossierStateProse/general.generated.js l.11781, 11794, 11805, chosen in src/domain/display/stateProse/generalStateProse.js (DS-GEN-17's great house lens, hasMonastery)
- Members:
  - src/data/dossierStateProse/general.generated.js:11781 'The monks keep their own hours, and the rest of {settlement} leaves them to it.'
  - src/data/dossierStateProse/general.generated.js:11794 'Anyone new to {settlement} who needs a meal or a bed is sent to the monks.'
  - src/data/dossierStateProse/general.generated.js:11805 'The monks answer to their own order before they answer to whoever governs {settlement}.'
  - src/data/dossierStateProse/general.generated.js:11770 'Robed monks and nuns are a common sight' (sound)
  - src/domain/display/institutionVocabulary.js:327 'A religious community of monks or friars' (Compendium)
- Cure proposed: Say 'the monastery' or 'those in the monastery' in the three lines: true for either sex, and for a city with several houses.

## 19. The only reader in a place where many write (small)

- Rule: A general saying about a kind of house was turned into a statement about this place by the word 'here'.
- Where: src/data/institutionDescVariants.js:438, src/domain/display/institutionDescChurchTwins.js:72, src/domain/display/institutionDescPlain.js:162
- Members:
  - src/data/institutionDescVariants.js:438 'Administers the sacraments and gathers the tithe. Frequently the sole person here who can read.'
  - src/domain/display/institutionDescChurchTwins.js:72 'Performs the rites and gathers the offerings. Frequently the sole person here who can read.'
  - src/domain/display/institutionDescPlain.js:162 '... Often the only person here who can read'
  - src/data/institutionDescVariants.js:418 'One of the few here who can read and write' (allows others; safe)
  - src/data/institutionDescVariants.js:347 'Milling here is a monopoly ... Whoever holds it is usually the wealthiest villager' (beside another named the richest)
  - src/domain/display/institutionDescPlain.js:53 'The miller is often the wealthiest and most resented figure in the village.'
- Cure proposed: In the three places: 'One of the few here who can read.' The words are already used at :418.

## 20. Monks in the house of a Head Nun (small)

- Rule: The overview's sentences on the monastery take the house to be of men without reading its head, though the title of the head is told by sex.
- Where: src/data/dossierStateProse/general.generated.js:11761-11810, pool 'GREAT HOUSE: monastery' (generated: the source of the pool is where to change it)
- Members:
  - general.generated.js:11781 'The monks keep their own hours, and the rest of {settlement} leaves them to it.'
  - general.generated.js:11794 'Anyone new to {settlement} who needs a meal or a bed is sent to the monks.'
  - general.generated.js:11805 'The monks answer to their own order before they answer to whoever governs {settlement}.'
  - general.generated.js:11770 'Robed monks and nuns are a common sight ...' (safe)
  - src/domain/display/institutionVocabulary.js:327 'A religious community of monks or friars ...' (the general word for the house)
- Cure proposed: In the three sentences say 'the brothers and sisters' or 'the monastery' for 'the monks' ('is sent to the monastery', 'The monastery answers to its own order'); no reading of the record is needed.
